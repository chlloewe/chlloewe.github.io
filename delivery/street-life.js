'use strict';
const maplePassers=[
  {id:'otter',name:'Reed',start:410,end:1830,y:923,seconds:31,line:'If you hear a whistle in three-four time, that’s our band looking for the downbeat.'},
  {id:'sheep',name:'Fleur',start:2470,end:4670,y:856,seconds:43,line:'The library lets me trade a bunch of flowers for the sunny reading table.'},
  {id:'hedgehog',name:'Bramble',start:5100,end:3450,y:945,seconds:36}
];
const pedestrians={
  snow:[
    ['flake','Flake','I leave a thermos by the rink. The last skater always gets the last sip.'],
    ['moss','Moss','You can tell fresh snow by the way it squeaks under your boots.'],
    ['fern','Fern','']
  ],
  farm:[
    ['sprig','Sprig','Those sunflowers are taller than my scarecrow now.'],
    ['cob','Cob','The mill sounds like a snoring giant when the wind drops.'],
    ['lark','Lark','']
  ],
  sea:[
    ['foam','Foam','The sand has little star prints where the gulls danced this morning.'],
    ['skip','Skip','My favorite part of low tide is the extra bit of beach.'],
    ['tide','Tide','']
  ]
};
function localPassers(){
  if(state.street==='maple')return maplePassers;
  return pedestrians[state.street].map(([id,name,line],i)=>({...maplePassers[i],id,name,line}));
}
const passers=[],outings=new Map();
let streetTimer,streetFrame=0,previousTick=0;
function placeWalker(w,x,y){
  w.el.style.left=x/60+'%';w.el.style.top=y/10+'%';
  w.gait.travel(x-w.x,y-w.y);
  w.x=x;w.y=y;
}
let doorstepWalker=null,arrival=null;
function arriveAtDoor(n){
  if(doorstepWalker)doorstepWalker.change(n.id);
  else doorstepWalker=makeWalker(resident,'resident',n.id);
  doorstepWalker.face(-1,0);
  const motion=!motionPreference.matches;
  const x=n.x+(motion?21:0),y=motion?735:770;
  resident.style.left=x/60+'%';resident.style.top=y/10+'%';
  arrival=motion?{el:resident,gait:doorstepWalker,home:n.x,x,y,elapsed:0}:null;
}
function finishArrival(){
  if(!arrival)return;
  resident.style.left=arrival.home/60+'%';resident.style.top='77%';
  doorstepWalker.stand();arrival=null;
}
function walkStreet(now){
  const dt=previousTick?Math.min(.05,(now-previousTick)/1000):0;
  previousTick=now;
  if(view==='route' && !document.hidden && !motionPreference.matches && !$('#dialog').open){
    if(arrival){
      arrival.elapsed+=dt;
      if(resident.hidden||arrival.elapsed>=.48)finishArrival();
      else{
        const t=arrival.elapsed/.48;
        placeWalker(arrival,arrival.home+21*(1-t),735+35*t);
      }
    }
    for(const w of passers){
      if(w.rest>0 || w.el.matches('.speaking,[data-walker]:hover,:focus-visible')){
        w.rest=Math.max(0,w.rest-dt);w.gait.stand();continue;
      }
      const goal=w.towardEnd?w.route.end:w.route.start;
      const remaining=goal-w.x;
      const step=Math.min(Math.abs(remaining),dt*w.speed);
      placeWalker(w,w.x+Math.sign(remaining)*step,w.y);
      if(w.x===goal){w.towardEnd=!w.towardEnd;w.rest=.32;w.gait.stand()}
    }
    for(const w of outings.values()){
      w.elapsed+=dt;
      const half=4.55,rest=.46,t=w.elapsed;
      if(t>=2*half+rest){endOuting(w.id);continue}
      if(t>=half && t<half+rest){
        placeWalker(w,w.home+w.offset,886);w.gait.stand();continue;
      }
      const fraction=t<half?t/half:1-(t-half-rest)/half;
      const x=w.home+w.offset*fraction;
      const y=770+116*Math.sin(fraction*Math.PI/2);
      placeWalker(w,x,y);
      w.el.style.opacity=String(Math.min(1,fraction*24));
    }
  }else{
    finishArrival();
    passers.forEach(w=>w.gait.stand());
    outings.forEach(w=>w.gait.stand());
  }
  streetFrame=requestAnimationFrame(walkStreet);
}
function populateStreet(){
  const layer=$('#street-life');
  layer.replaceChildren();passers.length=0;
  for(const p of localPassers()){
    const el=document.createElement(p.line?'button':'div');
    el.className='passer';
    if(p.line){el.dataset.walker=p.id;el.setAttribute('aria-label','Talk to '+p.name)}
    else el.setAttribute('aria-hidden','true');
    el.innerHTML=(p.line?'<span class="talk-mark">···</span>':'')+'<img alt="" src="walker-'+p.id+'.png">';
    el.style.top=p.y/10+'%';el.style.left=p.start/60+'%';
    layer.append(el);
    const gait=makeWalker(el,'walker',p.id);
    gait.face(p.end-p.start,0);
    passers.push({el,gait,route:p,x:p.start,y:p.y,speed:Math.abs(p.end-p.start)/p.seconds,towardEnd:true,rest:0});
  }
  if(!streetFrame)streetFrame=requestAnimationFrame(walkStreet);
}
function clearStreetLine(){
  clearTimeout(streetTimer);$('#street-line').hidden=true;
  $$('.passer.speaking').forEach(el=>el.classList.remove('speaking'));
}
function sayStreetLine(el){
  clearStreetLine();
  const p=localPassers().find(v=>v.id===el.dataset.walker);
  if(!p?.line)return;
  el.classList.add('speaking');
  const line=$('#street-line');line.textContent=p.name+' · '+p.line;line.hidden=false;
  const x=el.offsetLeft,half=line.offsetWidth/2+10;
  line.style.left=clamp(x,camera*scale+half,(camera+sceneWidth)*scale-half)+'px';
  line.style.top=(p.y/10-19)+'%';
  streetTimer=setTimeout(clearStreetLine,5200);
}
function endOuting(id){
  outings.get(id)?.el.remove();outings.delete(id);
}
function perform(n){
  resident.classList.add('performer');
  const old=resident.querySelector('.music-notes');if(old)old.remove();
  const notes=document.createElement('span');notes.className='music-notes';notes.textContent=n.id==='wren'?'♫  ♪':'♪  ♬';resident.append(notes);
  if(!state.sound)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().catch(()=>{});
    const melody=n.id==='wren'?[523,659,784,659,880,784]:[196,294,247,330,294];
    melody.forEach((hz,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.21;
      o.type=n.id==='bruno'?'triangle':'sine';o.frequency.value=hz;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.016);
      g.gain.exponentialRampToValueAtTime(.0001,t+.19);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.2);
    });
  }catch{}
}
function sendResidentWalking(n){
  endOuting(n.id);
  if(motionPreference.matches)return;
  const el=document.createElement('div');el.className='outing actor';el.dataset.resident=n.id;
  el.innerHTML='<img src="'+portrait(n)+'" alt="'+n.name+' taking a walk">';
  el.style.left=n.x/60+'%';el.style.top='77%';el.style.opacity='0';
  $('#street-life').append(el);
  const offset=n.x>5200?-480:480,gait=makeWalker(el,'resident',n.id);
  gait.face(offset,0);
  outings.set(n.id,{id:n.id,el,gait,home:n.x,offset,x:n.x,y:770,elapsed:0});
}
let lastStroller='';
function neighborhoodWalk(){
  if(view!=='route'||document.hidden||conversation||$('#dialog').open)return;
  const onDuty=customers().map(n=>n.id);
  const visible=streetNeighbors().filter(n=>!onDuty.includes(n.id)&&
    n.x>camera+80&&n.x<camera+sceneWidth-80&&!outings.has(n.id));
  const n=visible.find(n=>n.id!==lastStroller)||visible[0];
  if(n){lastStroller=n.id;sendResidentWalking(n)}
}
setTimeout(neighborhoodWalk,6000);
setInterval(neighborhoodWalk,24000);
