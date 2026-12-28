(() => {
  'use strict';
  const match=(hint,pairs)=>({type:'match',hint,pairs});
  const search=(hint,covers,find)=>({type:'search',hint,covers,find});
  const trace=(hint,prop,points,free=false)=>({type:'trace',hint,prop,points,free});
  const courses={
    original:{
      mailbox:[
        match('Arrange the address and stamp on the postcard.',[
          ['Address label','🏷️','Address lines','📝'],['Flower stamp','🌸','Stamp corner','▧']]),
        match('Slide the finished postcard through the mailbox slot.',[['Postcard','💌','Mail slot','📮']])],
      garden:[
        match('Fill your watering can at the pump.',[['Watering can','🪣','Water pump','🚰']]),
        match('Give each dry daisy a drink. Select the full can, then a flower bed.',[
          ['Full can','💧','Sunny bed','🥀','🌼'],['Full can','💧','Stone border','🥀','🌼'],['Full can','💧','Shady bed','🥀','🌼']])],
      fountain:[
        search('Lift the objects by the fountain and look for the missing ribbon.',['🍃','🪨','🍂','🌿'],['🎀','ribbon']),
        match('Dry the damp ribbon, then put it somewhere safe.',[['Wet ribbon','🎀','Dry towel','▧']]),
        match('Tuck the ribbon into its keepsake box.',[['Dry ribbon','🎀','Keepsake box','🎁']])]
    },
    garden:{
      mailbox:[
        match('Match each seed packet to the drawing on its drawer.',[
          ['Sweet pea seeds','🫛','Pea drawer','🫛'],['Sunflower seeds','🌻','Sunflower drawer','🌻'],['Daisy seeds','🌼','Daisy drawer','🌼']])],
      garden:[
        match('Prepare a fresh butterfly feeder.',[['Nectar','🍯','Nectar cup','🥣'],['Cotton wick','🧵','Cup lid','⚪']]),
        trace('Loop the hanging cord around the greenhouse hook. Follow the numbered knots.','🪝',[[28,66],[39,32],[62,23],[76,42],[58,61]]),
        match('Hang the prepared nectar cup from the loop.',[['Nectar cup','🥣','Cord loop','🪢','🦋']])],
      fountain:[
        trace('Fold the paper frog along the creases in order.','📄',[[21,67],[50,24],[79,67],[33,46],[67,46]]),
        match('Launch the folded frog from the lily pad.',[['Paper frog','🐸','Launch pad','🪷']]),
        trace('Guide the frog across the pond using the stepping stones.','🐸',[[19,68],[36,36],[57,61],[77,34]])]
    },
    seaside:{
      mailbox:[
        match('Pack the sailor’s envelope for its sea voyage.',[['Letter','📝','Envelope','✉️'],['Wax seal','🔴','Envelope flap','💌']]),
        match('Sort the outgoing mail aboard the boat by its delivery flag.',[
          ['Anchor letter','⚓','Anchor bag','⚓'],['Shell letter','🐚','Shell bag','🐚']])],
      garden:[
        search('Look under the seaweed, driftwood, and stones for a pink scallop.',['🌿','🪵','🪨','🌱'],['🐚','pink scallop']),
        match('Wash away the sand before lining the display box.',[['Sandy scallop','🐚','Rinsing bowl','💧']]),
        match('Nestle the clean shell in the padded box.',[['Clean scallop','🐚','Display box','🎁']])],
      fountain:[
        match('Dampen the polishing cloth in the fresh water.',[['Soft cloth','🧣','Water basin','💧']]),
        trace('Wipe away every cloudy patch. Drag over the patches, or select each one.','🪞',[[28,40],[48,26],[68,41],[34,65],[59,68]],true)]
    },
    orchard:{
      mailbox:[
        match('Load the ripe apples into the wooden press.',[['Blush apple','🍎','Press basket','🧺'],['Green apple','🍏','Press basket','🧺']]),
        trace('Turn the handle clockwise around the press to squeeze the apples.','⚙️',[[50,19],[71,32],[73,60],[50,76],[27,60],[29,32],[50,45]]),
        match('Catch the fresh cider under the spout.',[['Empty jug','🏺','Cider spout','🍹']])],
      garden:[
        search('Part the leafy branches. Find the golden apple among the green fruit.',['🌿','🍃','🌿','🍂'],['goldenApple','golden apple']),
        trace('Twist the apple gently along the stem so the branch stays healthy.','🍏',[[24,60],[34,35],[54,25],[70,43]]),
        match('Lower the golden apple into the padded basket.',[['Golden apple','goldenApple','Picking basket','🧺']])],
      fountain:[
        match('Carry each jar to the shelf with its matching fruit sign.',[
          ['Strawberry jam','🍓','Strawberry shelf','🍓'],['Apple jelly','🍎','Apple shelf','🍎'],['Cherry jam','🍒','Cherry shelf','🍒']])]
    },
    alpine:{
      mailbox:[
        match('Take the bright scarf to the post marking the trail fork.',[['Trail marker','🧣','Fork sign','🪧']]),
        trace('Thread the marker around the post and pull the knot snug.','🧣',[[23,39],[53,23],[72,44],[43,64],[30,48],[66,72]])],
      garden:[
        match('Fill the pail from the mulch pile.',[['Garden pail','🪣','Mulch mound','🍂']]),
        match('Spread a ring of mulch around the roots. Keep the trunk clear.',[
          ['Mulch scoop','🍂','Left roots','🌱','🍂'],['Mulch scoop','🍂','Far roots','🌲','🍂'],['Mulch scoop','🍂','Right roots','🌱','🍂']])],
      fountain:[
        search('Lift the gear at the ski rack and find the missing striped pole.',['🥾','🧤','🎒','🧣'],['🎿','striped pole']),
        match('Pair the poles by their band patterns.',[
          ['Striped pole','▤','Striped pair','▤'],['Dotted pole','⠿','Dotted pair','⠿'],['Diamond pole','❖','Diamond pair','❖']])]
    }
  };
  const searchArt={
    original:'<ellipse cx="142" cy="75" rx="103" ry="35" fill="#c7b9c5"/><ellipse cx="142" cy="68" rx="98" ry="26" fill="#a8d2cd"/><path d="M133 59l5-22h10l7 22q-12 7-22 0Z" fill="#d5c5c9"/><path d="M112 27q0 17 31 19q27-2 31-19Z" fill="#beaebb"/><ellipse cx="143" cy="27" rx="31" ry="7" fill="#b6d9d3"/><path d="M141 26q-6-31-18-18m20 18q4-27 17-19" fill="none" stroke="#88b6be"/>',
    seaside:'<path d="M0 0h300v61q-47 22-88 5Q159 41 96 67Q40 86 0 66Z" fill="#a4ced0"/><path d="M0 66q42 19 96 1q61-25 115-1q42 16 89-5" fill="none" stroke="#fff3db" stroke-width="8"/><g fill="#d7bba1" stroke="none"><ellipse cx="45" cy="84" rx="6" ry="3"/><ellipse cx="203" cy="109" rx="5" ry="2"/><ellipse cx="162" cy="80" rx="8" ry="3"/></g>',
    orchard:'<path d="M118 140q23-64 8-114l21-6q14 54 7 120Z" fill="#b69174"/><path d="M132 84q-43-33-91-36l-1-8q56 0 96 29m9-5q40-27 102-34l2 7q-55 12-98 44" fill="#bf9977"/><path d="M0 0h300v34q-15 16-46 7q-20 24-49 8q-28 14-52-2q-28 15-53-1q-24 15-54-1q-30 11-46-5Z" fill="#9ebc8e"/>',
    alpine:'<path d="M0 65l59-39 41 25 49-42 68 42 43-30 40 30v89H0Z" fill="#d7e3e3"/><path d="M39 128V43h8v85m208 0V43h8v85" fill="#ba9e86"/><path d="M31 52h240v10H31Zm0 45h240v9H31Z" fill="#c6a78c"/><path d="M64 119l32-84q4-6 8-3l-32 89Z" fill="#a8b7cc"/><path d="M207 122l-15-91q0-6 7-6l17 96Z" fill="#c7aabe"/>'
  };
  const themes={
    original:['#f2cbd0','#c8dba7','☁','🌼'],garden:['#c1dbc0','#b9d3a7','🦋','🌿'],
    seaside:['#b8dce4','#ecd1ac','☁','🐚'],orchard:['#f2ccac','#c5d29c','🍃','🍎'],alpine:['#cfcbe4','#e2e9e3','❄','🌲']
  };
  const coverNames={'🍃':'Leaf','🪨':'Stone','🍂':'Dry leaves','🌿':'Leafy sprig','🪵':'Driftwood','🌱':'Sea grass','🥾':'Boots','🧤':'Mittens','🎒':'Backpack','🧣':'Scarf'};
  function hash(text){let n=0;for(const letter of text)n=(n*31+letter.charCodeAt(0))>>>0;return n;}
  function start(host,{place,key,id,progress,onProgress,onComplete}){
    const steps=courses[place]?.[key];if(!steps)throw new Error('Unknown bakery favor');
    const p=progress&&Number.isInteger(progress.step)&&progress.step>=0&&progress.step<steps.length?{...progress}: {step:0};
    p.done=Array.isArray(p.done)?[...new Set(p.done.filter(Number.isInteger))]:[];
    let selected=null,finished=false,dragging=false,lastStroke=null;
    const seed=hash(String(id??place+key)),theme=themes[place];
    host.innerHTML='<section class="quest-work"><div class="qg-top"><span class="qg-count"></span><span class="qg-progress"></span></div><p class="qg-hint"></p><div class="qg-board"></div><p class="qg-message" aria-live="polite"></p></section>';
    const box=host.querySelector('.quest-work'),board=box.querySelector('.qg-board'),feedback=box.querySelector('.qg-message');
    box.style.setProperty('--qg-top',theme[0]);box.style.setProperty('--qg-ground',theme[1]);
    const stage=()=>steps[p.step];
    function save(){onProgress?.({step:p.step,done:[...p.done]});}
    function advance(){
      selected=null;dragging=false;lastStroke=null;
      if(p.step===steps.length-1){finished=true;onComplete();return;}
      p.step++;p.done=[];save();render();
      const first=board.querySelector('button');first?.focus({preventScroll:true});
    }
    function remember(n){if(!p.done.includes(n))p.done.push(n);save();}
    function button(slot,n,icon,label,attrs=''){
      const symbol=icon==='goldenApple'?'<svg viewBox="0 0 50 50"><g stroke="#99774c" stroke-width="2"><path d="M25 16q-17-11-21 3q-3 17 11 25q6 3 10-1q8 5 15-4q11-13 5-22q-7-9-20-1Z" fill="#efc365"/><path d="M25 16q1-12 12-12q-1 9-12 12Z" fill="#99b678"/></g><path d="M11 22q1-5 6-5" fill="none" stroke="#fff1ba" stroke-width="3"/></svg>':icon;
      return '<button type="button" class="qg-piece" data-qg="'+slot+'" data-n="'+n+'" '+attrs+'><span class="qg-icon" aria-hidden="true">'+symbol+'</span><span class="qg-label">'+label+'</span></button>';
    }
    function render(){
      if(finished)return;
      const step=stage();
      box.querySelector('.qg-count').textContent='Step '+(p.step+1)+' of '+steps.length;
      box.querySelector('.qg-progress').textContent='●'.repeat(p.step+1)+'○'.repeat(steps.length-p.step-1);
      box.querySelector('.qg-hint').textContent=step.hint;feedback.textContent='';
      board.className='qg-board qg-'+step.type;
      board.dataset.sky=theme[2];board.dataset.ground=theme[3];
      if(step.type==='match'){
        const src=[...new Set(step.pairs.map(row=>row[0]))],dst=[...new Set(step.pairs.map(row=>row[2]))];
        const tokens=src.map((name,i)=>{
          const row=step.pairs.find(r=>r[0]===name);
          const used=step.pairs.every((r,n)=>r[0]!==name||p.done.includes(n));
          return button('source',i,row[1],name,(used?'disabled ':'')+'aria-pressed="'+(selected===name)+'"');
        });
        const targets=dst.map((name,i)=>{
          const row=step.pairs.find(r=>r[2]===name),full=step.pairs.every((r,n)=>r[2]!==name||p.done.includes(n));
          return button('target',i,full?(row[4]||'✓'):row[3],name,full?'disabled':'');
        });
        if(targets.length>1)targets.push(targets.shift());
        board.innerHTML='<div class="qg-destinations">'+targets.join('')+'</div><div class="qg-tray">'+tokens.join('')+'</div>';
      }else if(step.type==='search'){
        const solution=seed%step.covers.length;
        board.innerHTML='<svg class="qg-search-art" viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true"><g stroke="#a28c7e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+searchArt[place]+'</g></svg>'+step.covers.map((cover,i)=>{
          const open=p.done.includes(i),found=open&&i===solution;
          return button(found?'collect':'cover',i,found?step.find[0]:open?'·':cover,found?'Collect '+step.find[1]:open?'Clear':coverNames[cover],open&&!found?'disabled':'');
        }).join('');
      }else{
        const points=step.points,dots=points.map(([x,y],i)=>'<button type="button" class="qg-dot" data-qg="point" data-n="'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+(step.free?'Clean patch ':'Trace point ')+(i+1)+'" '+(p.done.includes(i)?'disabled':'')+'>'+(step.free?'≈':i+1)+'</button>').join('');
        const line=points.map(x=>x.join(',')).join(' '),traced=points.slice(0,p.done.length).map(x=>x.join(',')).join(' ');
        board.innerHTML='<span class="qg-prop" aria-hidden="true">'+step.prop+'</span>'+(!step.free?'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="guide" points="'+line+'"/><polyline class="traced" points="'+traced+'"/></svg>':'')+dots;
        board.classList.toggle('qg-wipe',step.free);
      }
    }
    function selectSource(n){
      const names=[...new Set(stage().pairs.map(r=>r[0]))];selected=names[n];
      board.querySelectorAll('[data-qg="source"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.n)===n)));
      feedback.textContent=selected+' selected. Choose its destination.';
    }
    function drop(n){
      const step=stage(),name=[...new Set(step.pairs.map(r=>r[2]))][n];
      if(!selected){feedback.textContent='Choose something from the tray first.';return;}
      const i=step.pairs.findIndex((r,index)=>r[0]===selected&&r[2]===name&&!p.done.includes(index));
      if(i<0){feedback.textContent='Try a different spot for '+selected.toLowerCase()+'.';return;}
      selected=null;
      if(p.done.length+1===step.pairs.length){advance();return;}
      remember(i);render();feedback.textContent='Placed at '+name.toLowerCase()+'.';
      board.querySelector('[data-qg="source"]:not(:disabled)')?.focus({preventScroll:true});
    }
    function hitPoint(n){
      const step=stage();if(step.type!=='trace'||p.done.includes(n))return;
      if(!step.free&&n!==p.done.length){feedback.textContent='Follow point '+(p.done.length+1)+' next.';return;}
      if(p.done.length+1===step.points.length){advance();return;}
      remember(n);const b=board.querySelector('[data-qg="point"][data-n="'+n+'"]');b.disabled=true;
      if(!step.free)board.querySelector('.traced').setAttribute('points',step.points.slice(0,p.done.length).map(x=>x.join(',')).join(' '));
      feedback.textContent=step.free?(step.points.length-p.done.length)+' patches left.':'Next point · '+(p.done.length+1);
      if(!dragging)board.querySelector('[data-qg="point"]:not(:disabled)')?.focus({preventScroll:true});
    }
    function activate(b){
      if(!b||b.disabled||finished)return;
      const n=Number(b.dataset.n);
      switch(b.dataset.qg){
        case 'source':selectSource(n);break;
        case 'target':drop(n);break;
        case 'point':hitPoint(n);break;
        case 'cover':{
          remember(n);render();
          const found=board.querySelector('[data-qg="collect"]');
          feedback.textContent=found?'There it is! Pick it up.':'Nothing here. Try another spot.';
          (found||board.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});break;
        }
        case 'collect':advance();break;
      }
    }
    board.onclick=e=>activate(e.target.closest('[data-qg]'));
    board.onpointerdown=e=>{
      const b=e.target.closest('[data-qg]');if(!b||b.disabled||e.button!==0)return;
      if(b.dataset.qg==='source'){selectSource(Number(b.dataset.n));dragging=true;}
      else if(b.dataset.qg==='point'){dragging=true;lastStroke=Number(b.dataset.n);hitPoint(lastStroke);}
      if(dragging)board.setPointerCapture?.(e.pointerId);
    };
    board.onpointermove=e=>{
      if(!dragging||finished||stage().type!=='trace')return;
      const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-qg="point"]');
      if(b&&board.contains(b)&&Number(b.dataset.n)!==lastStroke){lastStroke=Number(b.dataset.n);hitPoint(lastStroke);}
    };
    board.onpointerup=e=>{
      if(!dragging)return;
      dragging=false;lastStroke=null;
      const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-qg="target"]');
      if(b&&board.contains(b)&&!b.disabled&&stage().type==='match')drop(Number(b.dataset.n));
    };
    board.onpointercancel=()=>{dragging=false;lastStroke=null;};
    render();
  }
  window.BakeryQuestGames={start};
})();
