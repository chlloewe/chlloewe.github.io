(() => {
  'use strict';
  const events = [
    {offset:2, kind:'butter', title:'Butter puddle!', icon:'🧈', story:'The AC was off all night. The butter is melting in the summer heat!', task:'Crank the cooling fan clockwise three times to chill the butter.', unit:'quarter turns', goal:12, fee:12},
    {offset:8, kind:'flour', title:'Flour flurry!', icon:'🌾', story:'A sack tipped over and dusted the whole counter in flour.', task:'Press and sweep your cloth across every patch until the wood shows through.', unit:'patches clean', goal:15, fee:14},
    {offset:13, kind:'berries', title:'Berry bandits!', icon:'🍓', story:'Ants got into the strawberry crate. Salvage the three clean, ripe berries.', task:'Drag each red berry to the basket. Leave the green and ant-covered fruit behind.', unit:'berries rescued', goal:3, fee:16},
    {offset:19, kind:'milk', title:'Sold out of milk!', icon:'🥛', story:'One giant shake order emptied the fridge. The refill delivery just arrived!', task:'Drag the whole, oat, and soy cartons onto their matching fridge shelves.', unit:'cartons stocked', goal:3, fee:18},
    {kind:'valves', title:'Steam in the proofing drawer!', icon:'♨️', story:'The steam hose came loose. Three elbows are pointing away from their outlets.', task:'Turn each elbow until its arrow points toward the marked outlet.', unit:'elbows aligned', goal:3},
    {kind:'oven', title:'The oven runs cold!', icon:'🌡️', story:'A power flicker scrambled the oven presets just before the trays went in.', task:'Use the oven dial to set the temperature on each recipe card, then test the heat.', unit:'presets restored', goal:3},
    {kind:'scale', title:'A wobbly pastry scale!', icon:'⚖️', story:'The pastry scale lost its calibration. The bakers need exact weights for the next batch.', task:'Load the brass weights until their total matches each calibration card, then check the scale.', unit:'weights checked', goal:3}
  ];
  const berryItems=[['🍓','Ripe'],['🍓🐜','Ants'],['🍓','Ripe'],['🟢','Green'],['🍓','Ripe'],['🍓🐜','Ants']];
  const milks=['Whole','Oat','Soy'];
  const point=(el,x,y)=>{el.style.left=x+'%';el.style.top=y+'%';};
  let panel,notice,noticeSignature='',collapsed=false;
  function pending(s,id){return s.kitchenDisasters?.[id];}
  function begin(s,id,record,legacy=false){
    const existing=pending(s,id);
    if(existing)return existing;
    if(!record||(!legacy&&record.phase!=='bake'))return null;
    const order=record.serviceNumber;
    const oldOrder=record.repair?.order??((s.day-1)*5+s.index);
    // Keep repairs already started in older saves on their original activity.
    const offsets=[15,34,51,70,89,107,126];
    const cycle=(difficultyLevels[s.difficulty]||difficultyLevels.cozy).repairCycle;
    const event=legacy?events.find(e=>e.offset===oldOrder%23):
      events[offsets.findIndex(offset=>Math.round(offset*cycle/137)===order%cycle)];
    if(!event||record.clearedMishap===order)return null;
    const steps=Number.isInteger(record.mishapStep)?Math.max(0,Math.min(2,record.mishapStep)):0;
    const completed=Math.floor(steps*event.goal/3);
    const pieces=event.kind==='berries'?[0,2,4]:Array.from({length:event.goal},(_,i)=>i);
    const repair=record.repair||{done:pieces.slice(0,completed),turns:completed};
    repair.order=order;
    s.kitchenDisasters??={};
    s.kitchenDisasters[id]={order,kind:event.kind,repair};
    delete record.repair;
    return s.kitchenDisasters[id];
  }
  function migrate(s){
    for(const [id,branch] of [[s.place,s],...Object.entries(s.branchOrders||{})]){
      for(const record of [branch,...(branch.pendingTickets||[])]){
        if(record.repair||record.mishapStep!=null)begin(s,id,record,true);
      }
    }
  }
  function notices(s,names,visit){
    const incidents=Object.entries(s.kitchenDisasters||{}).filter(([id])=>names[id]&&!(s.place===id&&s.inKitchen&&!s.outside));
    if(!notice&&!incidents.length)return;
    if(!notice){
      notice=document.createElement('aside');notice.className='kitchen-call';notice.setAttribute('aria-label','Kitchen repair alerts');
      notice.innerHTML='<button type="button" class="kitchen-call-toggle" aria-expanded="true"></button><div class="kitchen-call-list"></div>';
      notice.querySelector('.kitchen-call-toggle').onclick=()=>{collapsed=!collapsed;noticeSignature='';notices(s,names,visit);};
      notice.addEventListener('click',e=>{const b=e.target.closest('[data-repair-place]');if(b&&!document.querySelector('dialog[open]'))visit(b.dataset.repairPlace);});
      document.body.append(notice);
    }
    const signature=incidents.map(([id,i])=>id+'/'+i.order).join('|');
    if(signature!==notice.dataset.incidents){collapsed=false;notice.dataset.incidents=signature;}
    const display=signature+'|'+collapsed;
    if(display===noticeSignature)return;
    noticeSignature=display;notice.hidden=!incidents.length;
    const toggle=notice.querySelector('.kitchen-call-toggle'),list=notice.querySelector('.kitchen-call-list');
    toggle.textContent='🔔 Kitchen repair'+(incidents.length>1?'s':'')+' ('+incidents.length+') '+(collapsed?'▸':'▾');
    toggle.setAttribute('aria-expanded',String(!collapsed));list.hidden=collapsed;
    list.replaceChildren(...incidents.map(([id,incident])=>{
      const el=document.createElement('div');const event=events.find(e=>e.kind===incident.kind);
      const label=document.createElement('strong');label.textContent=names[id];
      const details=document.createElement('p');details.textContent=(event?.title||'Kitchen disaster')+' Baking is paused.';
      const button=document.createElement('button');button.type='button';button.dataset.repairPlace=id;button.textContent='Go to kitchen';button.setAttribute('aria-label','Repair '+names[id]);
      el.append(label,details,button);return el;
    }));
  }
  function present(s){
    if(!s.inKitchen||s.outside||s.served||document.querySelector('dialog[open]'))return;
    const id=s.place,incident=begin(s,id,s);
    if(!incident)return;
    const {order,kind,repair:data}=incident,event=events.find(e=>e.kind===kind);
    panel?.remove();panel=document.createElement('dialog');panel.className='mishap';
    panel.setAttribute('aria-labelledby','mishap-title');
    panel.innerHTML='<header><span aria-hidden="true">'+event.icon+'</span><h2 id="mishap-title">'+event.title+'</h2></header><p><b>'+branchNames[id]+'</b> · Baking is paused.</p><p>'+event.story+'</p><p class="repair-task">'+event.task+'</p><div class="repair-board '+event.kind+'" tabindex="0" role="group" aria-label="'+event.task+'" aria-describedby="repair-keys"></div><div class="repair-meter"><progress max="'+event.goal+'" value="0" aria-label="Repair progress"></progress><strong></strong></div><div class="repair-note" role="status"></div><small id="repair-keys"></small><button type="button" class="mishap-pause">Save repair and return to café</button>';
    document.body.append(panel);panel.showModal();
    function pause(){if(!panel.open)return;panel.close();delete s.repairVisit;s.inKitchen=false;save();render();}
    panel.oncancel=e=>{e.preventDefault();pause();};
    panel.querySelector('.mishap-pause').onclick=pause;
    const board=panel.querySelector('.repair-board'),note=panel.querySelector('.repair-note'),hint=panel.querySelector('small');
    function finish(){
      if(!panel.open||pending(s,id)!==incident)return;
      const record=[s,...(s.pendingTickets||[])].find(t=>t.serviceNumber===order);
      if(record){record.clearedMishap=order;delete record.repair;delete record.mishapStep;}
      if(s.repairVisit===id){delete s.repairVisit;s.inKitchen=false;}
      delete s.kitchenDisasters[id];save();panel.close();render();
      document.getElementById('announce').textContent=branchNames[id]+' is repaired. Baking can resume.';
    }
    function progress(){
      const n=event.kind==='butter'?data.turns:data.done.length;
      panel.querySelector('progress').value=n;
      panel.querySelector('.repair-meter strong').textContent=n+' / '+event.goal+' '+event.unit;
      save();if(n===event.goal)finish();
    }
    function make(css,html,label){
      const el=document.createElement('div');el.className=css;el.innerHTML=html;
      if(label)el.setAttribute('aria-label',label);
      board.append(el);return el;
    }
    if(event.kind==='butter'){
      const fan=make('cooling-fan','✤'),knob=make('crank-knob','●');
      make('butter-dish','🧈');let accumulated=0,last=null,pointer=null;
      function angle(e){const r=fan.getBoundingClientRect();const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)<r.width*.17)return null;return Math.atan2(y,x);}
      function paint(){const a=data.turns*Math.PI/2+accumulated;fan.style.transform='rotate('+a+'rad)';knob.style.transform='rotate('+a+'rad)';}
      function advance(){data.turns++;paint();progress();}
      board.onpointerdown=e=>{if(pointer!==null)return;pointer=e.pointerId;last=angle(e);board.setPointerCapture(pointer);};
      board.onpointermove=e=>{
        if(pointer!==e.pointerId)return;const a=angle(e);
        if(a!==null&&last!==null){const d=Math.atan2(Math.sin(a-last),Math.cos(a-last));if(Math.abs(d)<Math.PI*.65)accumulated=Math.max(0,accumulated+d);
          if(accumulated>=Math.PI/2){accumulated-=Math.PI/2;advance();}paint();}
        last=a;
      };
      board.onpointerup=board.onpointercancel=e=>{if(pointer===e.pointerId){last=null;pointer=null;}};
      const keys=['ArrowDown','ArrowLeft','ArrowUp','ArrowRight'];
      function keyHint(){hint.textContent='Keyboard crank · press '+keys[data.turns%4].replace('Arrow','')+' next.';}
      board.onkeydown=e=>{if(!keys.includes(e.key))return;e.preventDefault();if(!e.repeat&&keys[data.turns%4]===e.key){accumulated=0;advance();keyHint();}};
      paint();keyHint();
    }else if(event.kind==='flour'){
      const cloth=make('repair-cloth','🧽');let cursor=0,pointer=null;
      const positions=Array.from({length:15},(_,i)=>[10+(i%5)*20,21+Math.floor(i/5)*30]);
      const patches=positions.map(([x,y],i)=>{const el=make('flour-patch','');point(el,x,y);el.hidden=data.done.includes(i);return el;});
      function sweep(x,y){
        point(cloth,x,y);const index=positions.findIndex(([px,py])=>Math.hypot((px-x)/9,(py-y)/13)<1);
        if(index>=0&&!data.done.includes(index)){data.done.push(index);patches[index].hidden=true;progress();}
      }
      function drag(e){const r=board.getBoundingClientRect();sweep(Math.max(0,Math.min(100,100*(e.clientX-r.left)/r.width)),Math.max(0,Math.min(100,100*(e.clientY-r.top)/r.height)));}
      board.onpointerdown=e=>{pointer=e.pointerId;board.setPointerCapture(pointer);drag(e);};
      board.onpointermove=e=>{if(pointer===e.pointerId)drag(e);};board.onpointerup=board.onpointercancel=()=>{pointer=null;};
      board.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;e.preventDefault();
        const x=cursor%5,y=Math.floor(cursor/5);cursor=Math.min(4,Math.max(0,x+(e.key==='ArrowRight')-(e.key==='ArrowLeft')))+5*Math.min(2,Math.max(0,y+(e.key==='ArrowDown')-(e.key==='ArrowUp')));sweep(...positions[cursor]);};
      point(cloth,...positions[0]);hint.textContent='Keyboard · use arrow keys to sweep. Space wipes the current spot.';
    }else if(['valves','oven','scale'].includes(event.kind)){
      board.classList.add('calibration-board');
      const heading=make('repair-card',''),controls=make('repair-controls','');
      function button(text,action){
        const el=document.createElement('button');el.type='button';el.textContent=text;el.onclick=action;controls.append(el);return el;
      }
      function clearStep(){
        data.done.push(data.done.length);delete data.setting;
        note.textContent='That matches!';progress();
        if(panel.open)draw();
      }
      function draw(){
        controls.replaceChildren();
        const step=data.done.length;
        if(event.kind==='valves'){
          const directions=['↑','→','↓','←'],targets=[1,3,2];
          data.angles??=[3,0,0];
          heading.textContent='Proofing drawer · Steam outlets';
          targets.forEach((target,i)=>{
            const fixed=data.done.includes(i);
            const el=button('',()=>{
              data.angles[i]=(data.angles[i]+1)%4;
              if(data.angles[i]===target){data.done.push(i);note.textContent='Hose '+(i+1)+' is sealed.';}
              else note.textContent='Keep turning hose '+(i+1)+'.';
              progress();if(panel.open){draw();(controls.children[i].disabled?controls.querySelector('button:not(:disabled)'):controls.children[i])?.focus();}
            });
            el.textContent='Hose '+(i+1)+' · '+directions[data.angles[i]]+' / '+directions[target]+(fixed?' ✓':'');
            el.disabled=fixed;
          });
        }else if(event.kind==='oven'){
          const targets=[175,190,160],recipes=['Sponge cake','Fruit tart','Macarons'];
          data.setting??=150;
          heading.textContent=recipes[step]+' · '+targets[step]+' °C';
          const adjust=delta=>{data.setting=Math.max(120,Math.min(220,data.setting+delta));save();dial.textContent=data.setting+' °C';};
          button('− 5 °C',()=>adjust(-5));const dial=document.createElement('strong');dial.textContent=data.setting+' °C';controls.append(dial);
          button('+ 5 °C',()=>adjust(5));
          button('Test heat',()=>{if(data.setting===targets[step])clearStep();else note.textContent=data.setting<targets[step]?'Still too cool.':'Too hot for this recipe.';});
        }else{
          const targets=[35,65,80];data.setting??=0;
          heading.textContent='Calibration card · '+targets[step]+' g';
          const dial=document.createElement('strong');controls.append(dial);
          const weigh=()=>{dial.textContent='On the scale · '+data.setting+' g';save();};weigh();
          for(const weight of [5,20,50])button('+ '+weight+' g',()=>{data.setting=Math.min(250,data.setting+weight);weigh();});
          button('Empty pan',()=>{data.setting=0;weigh();});
          button('Check scale',()=>{if(data.setting===targets[step])clearStep();else note.textContent=data.setting<targets[step]?'The pan is too light.':'Too heavy. Empty the pan and weigh again.';});
        }
      }
      hint.textContent='Keyboard · Tab to a control and press Enter or Space.';draw();
    }else{
      const berry=event.kind==='berries',items=berry?berryItems:milks.map(name=>['🥛',name]);
      const targets=(berry?['Basket']:['Soy','Whole','Oat']).map((name,i)=>{
        const zone=make('repair-target',berry?'🧺 Basket':name+' shelf');zone.dataset.slot=name;
        zone.style.left=berry?'5%':(2+i*33)+'%';return zone;
      });
      const pieces=[];let held=null,pointer=null,slot=0;
      function home(i){return [berry?18+(i%3)*32:18+i*32,berry?22+Math.floor(i/3)*27:35];}
      function release(target){
        if(held===null)return;
        const i=held,el=pieces[i],name=items[i][1];held=null;pointer=null;el.classList.remove('held');
        targets.forEach(t=>t.classList.remove('aim'));point(el,...home(i));el.setAttribute('aria-pressed','false');
        if(target&&(berry?name==='Ripe':name===target.dataset.slot)){
          data.done.push(i);el.hidden=true;note.textContent=berry?'Clean berry rescued!':name+' milk stocked!';progress();
          if(panel.open)pieces.find(p=>p&&!p.hidden)?.focus({preventScroll:true});
        }else if(target)note.textContent=berry?'Leave that fruit in the crate.':'Check the carton label and try its matching shelf.';
      }
      function pick(i){if(data.done.includes(i))return;if(held!==null)release(null);held=i;pieces[i].classList.add('held');pieces[i].setAttribute('aria-pressed','true');}
      items.forEach(([icon,name],i)=>{
        const el=document.createElement('button');el.type='button';el.className='repair-piece';el.innerHTML='<span>'+icon+'</span>'+name;el.setAttribute('aria-label',name+(berry?' berry':' milk carton'));el.setAttribute('aria-pressed','false');
        board.append(el);pieces.push(el);point(el,...home(i));el.hidden=data.done.includes(i);
        el.onpointerdown=e=>{if(pointer!==null)return;pick(i);pointer=e.pointerId;el.setPointerCapture(pointer);};
        el.onpointermove=e=>{if(held!==i||pointer!==e.pointerId)return;const r=board.getBoundingClientRect();point(el,(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height);};
        el.onpointerup=e=>{if(held!==i||pointer!==e.pointerId)return;release(targets.find(t=>{const r=t.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;}));};
        el.onpointercancel=()=>release(null);
        el.onkeydown=e=>{if(![' ','Enter','ArrowLeft','ArrowRight','Escape','Tab'].includes(e.key))return;
          if(e.key==='Tab'){release(null);return;}e.preventDefault();if(e.repeat)return;
          if(e.key==='Escape'){release(null);return;}
          if(e.key===' '||e.key==='Enter'){if(held===i){release(targets[slot]);return;}pick(i);slot=0;}
          else if(held===i)slot=(slot+targets.length+(e.key==='ArrowRight'?1:-1))%targets.length;else return;
          targets.forEach((t,j)=>t.classList.toggle('aim',slot===j));note.textContent='Holding '+name+' · destination '+targets[slot].dataset.slot;
        };
      });
      hint.textContent=berry?'Keyboard · Tab to a berry. Space picks it up and drops it in the basket.':'Keyboard · Tab to a carton. Space picks up and drops. Left and Right choose a shelf.';
    }
    progress();board.focus();
  }
  window.BakeryEvents={render:present,pending,begin,migrate,notices};
})();
