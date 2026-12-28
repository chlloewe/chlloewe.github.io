'use strict';
const viewport=$('#viewport'),world=$('#world'),player=$('#player'),resident=$('#resident');
const speech=$('#speech'),chat=$('#chat'),knockButton=$('#knock');
const worldWidth=6000,worldHeight=1000;
const pressed=new Set();
const directions={a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0],w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1]};
let camera=0,sceneWidth=0,scale=1,near=-1,target=null,lastTime=0,frameId=0;
let nearVenue=-1;
let conversation=null,visits=0,positionDirty=false,saveTime=0;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const courierWalker=makeWalker(player,'courier',state.courier);
function updateCourier(){
  const src='courier-'+state.courier+'.png';
  courierWalker.change(state.courier);
  player.querySelector('img').alt=state.courier+' courier';
  $('#switch-courier img').src=src;
}
function locate(){
  const width=viewport.clientWidth,height=viewport.clientHeight;
  if(!height||!width)return;
  scale=height/worldHeight;
  sceneWidth=width/scale;
  world.style.width=worldWidth*scale+'px';
  if(conversation)positionDoor(streetNeighbors()[conversation.home]);
  paint();
}
function paint(){
  camera=clamp(state.x-sceneWidth*.46,0,Math.max(0,worldWidth-sceneWidth));
  world.style.transform='translateX('+(-camera*scale)+'px)';
  player.style.left=100*state.x/worldWidth+'%';
  player.style.top=state.y/10+'%';
  player.style.zIndex=state.y>800?'6':'4';
  $('#map-dot').style.left=100*state.x/worldWidth+'%';
  $('#block-name').textContent=state.x<2000?'West block':state.x<4000?'Market square':'East block';
  let found=-1;
  if(state.y<=899)found=streetNeighbors().findIndex(n=>Math.abs(n.x-state.x)<142);
  if(found!==near){
    near=found;
    $$('.number-plate').forEach((el,i)=>el.classList.toggle('near',i===near));
  }
  nearVenue=state.y<=899?venues.findIndex(v=>Math.abs(v.x-state.x)<145):-1;
  knockButton.disabled=(near<0&&nearVenue<0)||!!conversation;
  knockButton.innerHTML='<kbd>E</kbd> '+(nearVenue>=0?'Visit '+venues[nearVenue].name:near<0?'Knock':('Knock · No. '+streetNeighbors()[near].number));
  if(conversation&&!speech.hidden){
    const speakerX=conversation.phase==='reaction'?state.x:streetNeighbors()[conversation.home].x;
    const half=speech.offsetWidth/2+9;
    const center=clamp((speakerX-camera)*scale,half,viewport.clientWidth-half);
    speech.style.left=(center+camera*scale)+'px';
    speech.style.setProperty('--tail',clamp((speakerX-camera)*scale-center+half,15,half*2-15)+'px');
  }
}
function stopWalking(){
  pressed.clear();target=null;courierWalker.stand();
  if(positionDirty){save();positionDirty=false}
}
function startLoop(){if(!frameId){lastTime=0;frameId=requestAnimationFrame(step)}}
function step(now){
  frameId=0;
  if(conversation||view!=='route'||$('#dialog').open||document.hidden){stopWalking();return}
  const delta=Math.min(.045,(now-(lastTime||now-16))/1000);lastTime=now;
  let dx=0,dy=0;
  for(const key of pressed){dx+=directions[key][0];dy+=directions[key][1]}
  if(target && !pressed.size){dx=target.x-state.x;dy=target.y-state.y;if(Math.hypot(dx,dy)<8){target=null;dx=0;dy=0}}
  const length=Math.hypot(dx,dy);
  if(length){
    const startX=state.x,startY=state.y;
    const distance=target?Math.min(length,delta*515):delta*515;
    const nextX=clamp(state.x+distance*dx/length,40,5960), nextY=clamp(state.y+distance*dy/length,755,975);
    const obstacle=blockingObstacle(nextX,nextY);
    if(obstacle){
      if(!blockingObstacle(state.x,nextY))state.y=nextY;
      if(!blockingObstacle(nextX,state.y))state.x=nextX;
      if(target){target=null}
      explainObstacle(obstacle);
    }else{state.x=nextX;state.y=nextY}
    courierWalker.travel(state.x-startX,state.y-startY);
    if(state.x!==startX||state.y!==startY)positionDirty=true;
    if(now-saveTime>900){save();saveTime=now;positionDirty=false}
    paint();frameId=requestAnimationFrame(step);
  }else stopWalking();
}
function goTo(x,y){if(conversation||view!=='route')return;target={x:clamp(x,40,5960),y:clamp(y,755,975)};startLoop()}
function resetStreet(){
  stopWalking();hideConversation();updateCourier();dressStreet();locate();
}
function drawDoors(){
  $('#doors').innerHTML=streetNeighbors().map((n,i)=>`<button type="button" class="number-plate" data-door="${i}" style="left:${100*n.x/worldWidth}%" aria-label="Walk to door number ${n.number}"><span>№</span> ${n.number}</button>`).join('')+venues.map((v,i)=>`<button class="venue-sign" data-venue="${i}" style="left:${100*v.x/worldWidth}%">${v.name}</button>`).join('');
}
function stopVisit(){
  if(conversation){
    const c=conversation,n=streetNeighbors()[c.home];
    if(c.answers.length&&!c.remembered)rememberVisit(c);
    if(c.phase==='end' && c.warm)sendResidentWalking(n);
  }
  const wasFinished=conversation?.phase==='end'&&conversation.awarded&&completed()===3;
  hideConversation();paint();
  if(wasFinished)summary();
  else viewport.focus({preventScroll:true});
}
function hideConversation(){
  conversation=null;$('#doorway').hidden=true;resident.hidden=true;speech.hidden=true;chat.hidden=true;
  $('#route').classList.remove('chatting','packing');
  resident.classList.remove('performer');
  $('#switch-courier').disabled=false;
  $$('#avatars button').forEach(b=>b.disabled=false);
  renderBasket();
}
function positionDoor(n){
  const door=$('#doorway'),panel=door.firstElementChild;
  door.style.left=100*n.x/worldWidth+'%';
  panel.style.backgroundImage='url('+(n.x<2000?currentStreet().art:(currentStreet().east||currentStreet().art))+')';
  panel.style.backgroundSize=2000*scale+'px '+1000*scale+'px';
  panel.style.backgroundPosition=(-(n.x%2000-58)*scale)+'px '+(-466*scale)+'px';
}
function knock(){
  if(nearVenue>=0&&!conversation){visitVenue(nearVenue);return}
  if(conversation||near<0||view!=='route'||$('#dialog').open)return;
  stopWalking();
  const n=streetNeighbors()[near];
  state.x=clamp(n.x-125,40,5960);state.y=832;save();courierWalker.face(1,0);
  clearStreetLine();endOuting(n.id);
  const ticket=customers().findIndex(customer=>customer.id===n.id);
  const dayPattern=[0,2,1,3,2,0,3,1];
  const count=neighborhoodStories[n.id].length;
  const rotation=count===4?dayPattern[(state.day-1)%dayPattern.length]:state.day-1;
  const topic=(rotation+near)%count;
  const past=historyFor(n.id);
  const lastVisit=past.at(-1),lastDelivery=state.deliveryMemories[n.id];
  const memory=lastVisit?.day===state.day?lastVisit:
    (validMemory(n.id,lastDelivery)&&lastDelivery.day>=(lastVisit?.day||0)?lastDelivery:lastVisit);
  conversation={home:near,ticket,turn:0,phase:'ask',good:0,rude:0,awarded:false,
    topic,story:neighborhoodStories[n.id][topic],answers:[],remembered:false,
    memory,trust:past.slice(-3).reduce((sum,m)=>sum+m.tone,0)};
  visits++;positionDoor(n);$('#doorway').hidden=false;
  resident.querySelector('img').alt=n.name+' outside the door';
  arriveAtDoor(n);resident.hidden=false;
  $('#route').classList.add('chatting');
  $('#switch-courier').disabled=true;
  $$('#avatars button,#pastries button,#parcel button').forEach(b=>b.disabled=true);
  chat.hidden=false;showQuestion();paint();
  if(matchMedia('(max-width:760px)').matches)chat.scrollIntoView({block:'nearest',behavior:'instant'});
}
function bubble(line,speaker){
  speech.textContent=line;speech.hidden=false;
  speech.classList.toggle('player-speech',speaker==='you');
  speech.style.top=speaker==='you'?'59%':'53%';
}
function heading(n,label){
  return `<div class="chat-head"><div class="talk-name"><img src="${portrait(n)}" alt=""><div><small>NO. ${n.number} · ${currentStreet().name.toUpperCase()}</small><h2>${n.name}</h2><span class="resident-role">${n.role}</span></div></div><span class="mood">${label}</span></div>`;
}
function validMemory(id,m){
  return !!m&&[-1,0,1].includes(m.tone)&&Number.isSafeInteger(m.day)&&
    !!neighborhoodStories[id][m.topic]?.rounds[m.turn]?.choices[m.pick];
}
function historyFor(id){
  const items=state.memories[id];
  if(!Array.isArray(items))return [];
  return items.filter(m=>validMemory(id,m));
}
function rememberVisit(c){
  if(c.remembered||!c.answers.length)return;
  const n=streetNeighbors()[c.home];
  const worst=Math.max(...c.answers);
  const turn=worst?c.answers.indexOf(worst):c.answers.length-1;
  const tone=c.good===c.answers.length?1:(c.rude?-1:0);
  const record={day:state.day,topic:c.topic,turn,pick:c.answers[turn],tone};
  // Keep the latest account of each day so repeatedly knocking cannot farm rapport.
  state.memories[n.id]=[...historyFor(n.id).filter(m=>m.day!==state.day).slice(-5),record];
  c.remembered=true;save();
}
function recollection(c,n){
  const m=c.memory;
  if(!m)return '';
  const past=neighborhoodStories[n.id][m.topic];
  const quote=past.rounds[m.turn].choices[m.pick][0];
  const when=m.day===state.day?'Earlier today':'On day '+m.day;
  const dishes=Array.isArray(m.items)&&m.items.every(i=>Number.isInteger(i)&&menu[i])?groups(m.items).map(([i,q])=>{
    const name=menu[i].name.toLowerCase();
    if(q===1)return (/^[aeioué]/.test(name)?'an ':'a ')+name;
    return (q===2?'two':String(q))+' '+name+(name.endsWith('sh')?'es':'s');
  }):[];
  const order=dishes.length?new Intl.ListFormat('en').format(dishes):'';
  const feeling=m.pick===0?'I’m glad you caught that detail.':m.pick===1?'I think we had different things in mind.':'I felt like my preference got lost there.';
  return `${order?when+' you brought me '+order+'. You said':when+', you said'} “${quote}” ${feeling}`;
}
function mood(){
  const c=conversation;
  if(c.answers.length && c.answers.at(-1)!==0)return 'Annoyed';
  if(c.good)return 'Warm';
  return c.trust<0?'Cautious':c.trust>0?'Glad to see you':'Curious';
}
function showQuestion(){
  const c=conversation,n=streetNeighbors()[c.home],round=c.story.rounds[c.turn];
  c.phase='ask';
  const offset=(visits+state.day+c.home+2*c.turn)%3;
  const order=[offset,(offset+1)%3,(offset+2)%3];
  if((c.turn+c.home)%2)order.reverse();
  const memory=c.turn===0?recollection(c,n):'';
  bubble(memory||round.line,n.id);
  chat.innerHTML=heading(n,mood())+`<h3 class="story-title">${c.story.title}</h3>${memory?'<p class="recollection">'+memory+'</p>':''}<div class="dialogue-line" aria-live="polite">${round.line}</div><div class="reply-heading"><b>Your reply</b><button class="hint-btn" data-hint>Hint</button><span>Exchange ${c.turn+1} of ${c.story.rounds.length}</span></div><div class="replies">${order.map((v,i)=>`<button data-reply="${v}"><span>${i+1}</span>${round.choices[v][0]}</button>`).join('')}</div><button class="text-btn" data-leave>Say goodbye</button>`;
  paint();
}
function chooseReply(kind){
  const c=conversation;
  if(!c||c.phase!=='ask')return;
  const n=streetNeighbors()[c.home],round=c.story.rounds[c.turn];
  const [reply,reaction]=round.choices[kind];
  c.answers.push(kind);
  c.phase='reaction';
  if(kind===0)c.good++;
  if(kind===2)c.rude++;
  bubble(reply,'you');
  chat.innerHTML=heading(n,mood())+`<div class="exchange-log" aria-live="polite"><div class="said"><b>You</b><p>${reply}</p></div><div class="heard"><b>${n.name}</b><p>${reaction}</p></div></div><button class="action" data-continue>${c.turn===c.story.rounds.length-1?'Finish visit':'Continue'}</button>`;
  paint();
}
function finishVisit(){
  const c=conversation,n=streetNeighbors()[c.home];
  rememberVisit(c);
  c.phase='end';
  c.warm=c.good===c.story.rounds.length;
  let title,message,receipt='';
  if(c.ticket<0){
    title=c.warm?'Friendly visit':'Annoyed';
    message=c.warm?'It was good catching up! I’m not expecting anything from the bakery today.':'Hmm. I meant something different. Anyway, there’s no order for me today.';
  }else if(state.done[c.ticket]){
    title='Already delivered';message='You already brought my order. Thanks for stopping by again!';
  }else if(!matches(c.ticket)){
    c.phase='packing';$('#route').classList.add('packing');renderBasket();
    message=(c.warm?'Let’s check the bakery ticket together. Mine says ':'Hmm. We got our wires crossed, but I’m still taking my order. The ticket says ')+orderText(orders()[c.ticket])+'.';
    bubble(message,n.id);
    chat.innerHTML=heading(n,'Checking the parcel')+`<div class="dialogue-line">${message}</div><p class="pack-help">Adjust the contents in your basket below.</p><button class="action" id="give-parcel">Hand over parcel</button> <button class="text-btn" data-leave>Come back later</button>`;
    paint();return;
  }else{
    const perfect=c.good===c.story.rounds.length;
    const gift=perfect&&c.trust>=0&&!state.gifts.includes(n.id)&&(c.home%2===1||c.trust>0)?n.id:null;
    const tip=perfect&&!gift?3+(c.trust>0?2:0):0;
    c.awarded=handOver(c.ticket,tip,gift);
    if(c.awarded){
      const memory=historyFor(n.id).at(-1);
      if(memory){
        memory.items=[...orders()[c.ticket]];
        state.deliveryMemories[n.id]={...memory};
      }
    }
    title=c.warm?'Delivered':'Annoyed · Delivered';
    message=!c.warm?grudgingHandoffs[n.id]:gift?'I saved a little something for you. Please take this '+souvenirs[gift].toLowerCase()+'!':tip?'That’s everything! Here’s a little extra for taking the time.':'That’s the whole order. Thank you for taking the time to listen.';
    receipt='Parcel delivered · +'+reward(c.ticket)+' coins'+(tip?' · +'+tip+' tip':'')+(gift?' · Gift added to your stamp album':'');
    $('#route').classList.remove('packing');
  }
  if(c.warm && ['wren','bruno','nori','rye','gulliver'].includes(n.id)){
    const encore=['wren','nori'].includes(n.id)?'Watch this little step I’ve been practicing!':'Stay for a beat? I’ve got a little porch rhythm for you.';
    message+=' '+encore;
    perform(n);
  }
  save();
  bubble(message,n.id);
  chat.innerHTML=heading(n,title)+`<div class="dialogue-line" aria-live="polite">${message}</div>${receipt?'<p class="receipt">'+receipt+'</p>':''}<button class="action" data-leave>${c.awarded&&completed()===3?'Finish route':'Back to the street'}</button>`;
  paint();
}
function advance(){
  const c=conversation;if(!c||c.phase!=='reaction')return;
  if(c.turn===c.story.rounds.length-1)finishVisit();else{c.turn++;showQuestion()}
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-walker]')){if(!conversation)sayStreetLine(e.target.closest('[data-walker]'));return}
  if(e.target.closest('#give-parcel') && conversation?.phase==='packing'){
    if(matches(conversation.ticket))finishVisit();
    else notify('Check the pastry names and quantities on the ticket.');
    return;
  }
  if(e.target.closest('#knock'))return knock();
  if(e.target.closest('#switch-courier')&&!conversation){
    modal('<h2>Choose your courier</h2><div class="avatar-dialog">'+$('#avatars').innerHTML+'</div>');
    return;
  }
  if(e.target.closest('[data-hint]')&&conversation?.phase==='ask'){
    const answer=chat.querySelector('[data-reply="0"]');
    answer.classList.add('hinted');answer.focus({preventScroll:true});
    e.target.closest('[data-hint]').textContent='Thoughtful reply highlighted';
    return;
  }
  const answer=e.target.closest('[data-reply]');
  if(answer)return chooseReply(+answer.dataset.reply);
  if(e.target.closest('[data-continue]'))return advance();
  if(e.target.closest('[data-leave]'))return stopVisit();
  if(conversation)return;
  const venue=e.target.closest('[data-venue]');
  if(venue){goTo(venues[+venue.dataset.venue].x-54,803);return}
  const door=e.target.closest('[data-door]');
  if(door){goTo(streetNeighbors()[+door.dataset.door].x-65,795);return}
  if(e.target.closest('#viewport')){
    const rect=viewport.getBoundingClientRect();
    goTo((e.clientX-rect.left)/scale+camera,(e.clientY-rect.top)/scale);
  }
});
document.addEventListener('keydown',e=>{
  if(view!=='route'||$('#dialog').open||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(conversation){
    if(e.repeat)return;
    if(conversation.phase==='packing' && /^[1-9]$/.test(k)){e.preventDefault();select(+k-1);return}
    if(conversation.phase==='ask' && /^[1-3]$/.test(k)){e.preventDefault();chat.querySelectorAll('[data-reply]')[+k-1].click()}
    if(k==='escape'){e.preventDefault();stopVisit()}
    return;
  }
  if(directions[k]){e.preventDefault();pressed.add(k);target=null;startLoop();return}
  if(e.repeat)return;
  if(k==='e'){e.preventDefault();knock()}
  if(/^[1-9]$/.test(k)){e.preventDefault();select(+k-1)}
});
document.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));
window.addEventListener('blur',stopWalking);
window.addEventListener('pagehide',stopWalking);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWalking()});
new ResizeObserver(locate).observe(viewport);
drawDoors();updateCourier();locate();
