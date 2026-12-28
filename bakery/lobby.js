(() => {
  'use strict';
  const {animals,guests}=window.BakeryCharacters;
  const furnishings=window.BakeryRoom.furnishings;
  let decorating=false, editDecor=null, draft={x:.5,y:.5}, decorPage=0;
  let root, walk, current, selecting=false, nearby=null, nearbyNumber=null, locationSignature='', shownPlace=null;
  function makeFloor() {
    root=document.createElement('section');
    root.className='lobby';
    root.setAttribute('aria-label','Bakery floor');
    root.innerHTML='<div class="lobby-title"><h1>Bakery floor <span aria-hidden="true">✦</span></h1><div class="lobby-tools"><button type="button" class="lobby-shop">Shop</button><button type="button" class="lobby-staff">Staff</button><button type="button" class="lobby-decor-toggle" aria-expanded="false" aria-controls="lobby-decor">Decorate</button></div></div><section id="lobby-decor" aria-label="Decorations" hidden></section><div class="lobby-columns"><div class="lobby-scene"><div class="lobby-map"><canvas id="lobby-floor" width="900" height="540" tabindex="0" aria-label="Walkable bakery. Tap a spot or use the arrow keys to walk."></canvas><button class="lobby-interact" type="button" hidden></button></div><div class="lobby-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>  / arrows</span><span><kbd>E</kbd> interact</span><span>Tap to walk</span></div></div><div class="lobby-rail"><aside class="lobby-side" aria-label="Bakery service"></aside><section class="lobby-locations" aria-label="Bakery locations"><h2>Your bakeries</h2><div class="lobby-stops"></div><p class="lobby-alert" role="status" hidden></p></section></div></div>';
    document.querySelector('.shell').append(root);
    root.querySelector('.lobby-interact').onclick=()=>{if(nearby)walk?.act();};
    root.querySelector('.lobby-stops').onclick=e=>{
      const stop=e.target.closest('[data-place]');
      if(stop&&stop.getAttribute('aria-current')!=='location')current.onTravel?.(stop.dataset.place);
    };
    root.querySelector('.lobby-staff').onclick=()=>current.onStaff();
    root.querySelector('.lobby-decor-toggle').onclick=()=>{
      decorating=!decorating;if(decorating)decorPage=0;editDecor=null;walk?.update({editDecor});paintDecor();paintRoute();
    };
    root.querySelector('.lobby-shop').onclick=()=>document.querySelector('.shop-trigger')?.click();
  }
  function editOptions(){
    const copy=editDecor&&BakeryRoom.inventory(current.state).find(c=>c.id===editDecor);
    return {editDecor,editKey:copy?.key,editPoint:draft};
  }
  function setEditing(key){
    editDecor=key;
    if(key){const placed=current.placements?.find(copy=>copy.id===key);draft=placed?{x:placed.x,y:placed.y}:{x:.5,y:.5};}
    walk?.update(editOptions());
    paintDecor();paintRoute();
  }
  function acceptPosition(){
    if(!editDecor)return;
    const key=editDecor;
    setEditing(null);
    current.onDecor(key,{...draft});
  }
  function paintDecor(){
    const pane=root.querySelector('#lobby-decor');
    pane.hidden=!decorating;
    root.querySelector('.lobby-decor-toggle').setAttribute('aria-expanded',String(decorating));
    if(!decorating){pane.replaceChildren();return;}
    const owned=BakeryRoom.inventory(current.state);
    if(editDecor){
      const copy=owned.find(c=>c.id===editDecor);
      pane.innerHTML='<div class="decor-placement"><div><strong></strong><small>Tap or drag on the floor. Use arrow keys for small adjustments.</small></div><div class="decor-actions"><button type="button" class="decor-save">Place here</button><button type="button" class="decor-cancel">Cancel</button></div></div>';
      pane.querySelector('strong').textContent=furnishings[copy.key];
      pane.querySelector('.decor-save').onclick=acceptPosition;
      pane.querySelector('.decor-cancel').onclick=()=>setEditing(null);
    }else{
      const pageSize=4,pages=Math.max(1,Math.ceil(owned.length/pageSize));
      decorPage=Math.min(decorPage,pages-1);
      pane.innerHTML='<div class="decor-placement"><strong>My decorations</strong><div class="decor-pager"><button type="button" aria-label="Previous decorations">‹</button><span aria-live="polite"></span><button type="button" aria-label="Next decorations">›</button></div><button class="decor-done" type="button">Done</button></div><div class="decor-items"></div>';
      pane.querySelector('.decor-done').onclick=()=>root.querySelector('.lobby-decor-toggle').click();
      const pager=pane.querySelector('.decor-pager');
      pager.hidden=pages<2;
      pager.querySelector('span').textContent=(decorPage+1)+' / '+pages;
      const [prev,next]=pager.querySelectorAll('button');
      prev.disabled=!decorPage;next.disabled=decorPage===pages-1;
      function turn(amount){
        decorPage+=amount;paintDecor();
        const buttons=pane.querySelectorAll('.decor-pager button');
        const preferred=amount>0?buttons[1]:buttons[0];
        (preferred.disabled?pane.querySelector('.decor-pager button:not(:disabled)'):preferred).focus();
      }
      prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
      const list=pane.querySelector('.decor-items');
      if(!owned.length)list.textContent='Find decorations at Clover Market, outside the bakery’s front doors.';
      const totals={};
      const stored=[],placed=[];
      for(const copy of owned){
        const number=totals[copy.key]=(totals[copy.key]||0)+1;
        (copy.place?placed:stored).push({copy,number});
      }
      let firstSeen=false;
      const sorted=stored.reverse().concat(placed.reverse());
      sorted.slice(decorPage*pageSize,(decorPage+1)*pageSize).forEach(({copy,number})=>{
        const {key,id,place}=copy;
        const name=furnishings[key]+(totals[key]>1?' #'+number:'');
        const local=place===current.state.place;
        const location=place?current.locations.find(location=>location.id===place)?.name||place:'In storage';
        const action=local?'Move':place?'Move here':'Place';
        const row=document.createElement('div');row.className='decor-item';
        row.innerHTML='<canvas width="144" height="84" aria-hidden="true"></canvas><div class="decor-caption"><strong></strong><small></small></div><div class="decor-actions"><button type="button" class="decor-move"></button>'+(local?'<button type="button" class="decor-stow">Store</button>':'')+'</div>';
        BakeryRoom.thumbnail(row.querySelector('canvas'),key,current.state.place);
        row.querySelector('strong').textContent=name;row.querySelector('small').textContent=location;
        if(copy.newInCollection){
          delete copy.newInCollection;
          copy.newUntil=Date.now()+30000;
          firstSeen=true;
        }
        const remaining=copy.newUntil-Date.now();
        if(remaining>0){
          const bubble=document.createElement('span');bubble.className='decor-new';bubble.textContent='New';
          bubble.style.animationDelay=Math.max(0,remaining-400)+'ms';
          bubble.addEventListener('animationend',()=>bubble.remove(),{once:true});row.append(bubble);
        }
        const move=row.querySelector('.decor-move');move.textContent=action;
        move.setAttribute('aria-label',action+' '+name);
        move.onclick=()=>{setEditing(id);root.querySelector('#lobby-floor').focus({preventScroll:true});};
        if(local){const stow=row.querySelector('.decor-stow');stow.setAttribute('aria-label','Store '+name);stow.onclick=()=>current.onDecor(id,null);}
        list.append(row);
      });
      if(firstSeen)save();
    }
  }
  function mini(key){return '<canvas data-lobby-animal="'+key+'" aria-hidden="true"></canvas>';}
  function paintSide(){
    const box=root.querySelector('.lobby-side'),{state,guest,orderNumber,phase}=current,choosing=!state.served&&(selecting||!animals[state.avatar]);
    root.classList.toggle('picking',choosing);
    if(choosing){
      box.innerHTML='<div class="lobby-slip"><h2>Choose your baker</h2></div><div class="lobby-picks">'+Object.entries(animals).map(([key,name])=>'<button type="button" data-pick="'+key+'" aria-label="Play as '+name+'" aria-pressed="'+(state.avatar===key)+'">'+mini(key)+'<span>'+name+'</span></button>').join('')+'</div>';
      const picker=box.querySelector('.lobby-picks');
      picker.style.maxHeight='min(49vh, 390px)';
      picker.style.overflowY='auto';
      box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
        selecting=false;current.onAvatar(b.dataset.pick);
        root.querySelector('#lobby-floor').focus({preventScroll:true});
      });
    }else{
      const guestName=current.guestName||guests[guest]?.name||'Guest';
      const goal=phase==='take'?'Take the order':phase==='bake'?'Head to the kitchen':'Deliver the order';
      const seat=window.BakeryRoom.seatLabel(state.place,current.serviceSlot??orderNumber);
      const copy=phase==='take'?'Meet '+guestName+' at '+seat+'.':phase==='bake'?'Enter the kitchen with E.':'Find '+guestName+' at '+seat+'.';
      box.innerHTML='<div class="lobby-slip"><h2>Service ticket</h2><small>'+({take:'Waiting',bake:'In kitchen',deliver:'Packed'}[phase])+'</small></div><div class="lobby-quest"><div class="lobby-guest">'+mini(guest)+'<div><small>CUSTOMER</small><h3>'+guestName+'</h3></div></div><h4>'+goal+'</h4><p>'+copy+'</p><div class="lobby-steps" aria-label="Order progress">'+['Take','Bake','Deliver'].map((s,i)=>'<span class="'+(i===['take','bake','deliver'].indexOf(phase)?'active':'')+'">'+s+'</span>').join('')+'</div></div><div class="lobby-baker">'+mini(state.avatar||'miso')+'<div><small>YOUR BAKER</small><strong>'+(animals[state.avatar]||'Calico cat')+'</strong></div><button type="button" class="lobby-change">Change</button></div>';
      const task=current.workerTasks?current.workerTasks.find(t=>t.number===orderNumber):current.workerTask;
      const assigned=current.workers?.find(w=>w.id===task?.workerId);
      if(current.serviceTickets?.length){
        const tickets=current.serviceTickets,ready=tickets.filter(t=>t.phase==='deliver').length;
        const strip=document.createElement('label');
        strip.style.cssText='display:grid;gap:4px;padding:8px 11px;background:#fff6e9;border-bottom:1px dashed var(--border);font-size:12px;font-weight:700';
        strip.textContent=tickets.length+' open '+(tickets.length===1?'ticket':'tickets')+' · '+ready+' ready';
        const select=document.createElement('select');
        select.setAttribute('aria-label','Select service ticket');
        select.style.cssText='width:100%;padding:6px;border-radius:7px;border:1px solid var(--border);background:#fffaf2;color:var(--ink);font:inherit';
        for(const t of tickets){
          const option=document.createElement('option');option.value=t.number;
          option.textContent=t.guestName+' · '+({take:'Waiting',bake:'In kitchen',deliver:'Packed'}[t.phase]);
          option.selected=t.number===orderNumber;select.append(option);
        }
        select.onchange=()=>{current.onSelectTicket?.(Number(select.value));root.querySelector('#lobby-floor').focus({preventScroll:true});};
        strip.append(select);
        box.querySelector('.lobby-slip').after(strip);
      }
      if(assigned){
        const action={take:'Taking the order',bake:'Baking the cake',deliver:'Delivering the cake'}[phase];
        box.querySelector('.lobby-quest h4').textContent=action;
        box.querySelector('.lobby-quest p').textContent=assigned.name+' is serving '+guestName+'.';
      }
      box.querySelector('.lobby-change').onclick=()=>{selecting=true;paintSide();box.querySelector('[data-pick]').focus();};
      if(current.orderSummary&&phase!=='take'){
        const summary=document.createElement('p');summary.className='lobby-order-summary';summary.textContent=current.orderSummary;
        box.querySelector('.lobby-steps').before(summary);
      }
    }
    paintRoute();
    box.querySelectorAll('[data-lobby-animal]').forEach(c=>drawMini(c,c.dataset.lobbyAnimal));
  }
  function paintRoute(){
    const button=root.querySelector('.lobby-interact');
    const interaction=current.serviceTickets?.find(t=>t.number===nearbyNumber);
    const quest=nearby==='guest'&&current.questFor?.(nearbyNumber);
    const who=interaction||current.questVisitors?.find(t=>t.number===nearbyNumber);
    const action=nearby==='kitchen'?'Enter kitchen':nearby==='street'?'Go outside':nearby==='guest'?
      (quest?(quest==='Can you help me?'||quest==='About my favor'?'Talk':quest):{take:'Take order',deliver:'Hand over order'}[interaction?.phase??current.phase]):null;
    button.hidden=!action||editDecor!==null||selecting||!animals[current.state.avatar];
    if(!button.hidden)button.innerHTML='<kbd>E</kbd> '+action+(nearby==='guest'&&who?' · '+who.guestName:'');
  }
  function traffic(locations=[],crowd=0,indoorQueue){
    if(!root||root.hidden)return;
    if(indoorQueue!==undefined){current.indoorQueue=indoorQueue;walk?.update({indoorQueue});}
    current.crowd=crowd;current.locations=locations;
    const section=root.querySelector('.lobby-locations'),stops=root.querySelector('.lobby-stops');
    section.hidden=!locations.length;
    const signature=locations.map(place=>place.id).join('|');
    if(locationSignature!==signature){
      locationSignature=signature;
      stops.replaceChildren(...locations.map(place=>{
        const button=document.createElement('button');button.type='button';button.dataset.place=place.id;
        button.innerHTML='<span class="lobby-pin" aria-hidden="true"></span><span><strong></strong><small></small></span>';
        button.querySelector('.lobby-pin').textContent=({garden:'🌷',seaside:'🐚',orchard:'🍎',alpine:'🏔️'})[place.id]||'🏡';
        button.querySelector('strong').textContent=place.name;
        return button;
      }));
    }
    locations.forEach((place,i)=>{
      const button=stops.children[i],count=button.querySelector('small');
      button.setAttribute('aria-current',place.current?'location':'false');button.classList.toggle('angry',!!place.angry);
      const outside=place.outside>0?' · '+place.outside+' outside':'';
      const label=(place.current?'Here · ':'')+place.waiting+' waiting'+outside;
      if(count.textContent!==label)count.textContent=label;
      button.setAttribute('aria-label',(place.current?'At ':'Travel to ')+place.name+', '+place.waiting+' waiting'+outside);
    });
    const urgent=locations.filter(place=>!place.current&&place.angry);
    const alert=section.querySelector('.lobby-alert'),message=urgent.map(place=>'Guests at '+place.name+' are getting impatient.').join(' ');
    alert.hidden=!message;if(alert.textContent!==message)alert.textContent=message;
  }
  function show(data){
    if(shownPlace!==data.state.place){editDecor=null;shownPlace=data.state.place;}
    current=data;if(!root)makeFloor();
    root.hidden=false;document.body.classList.add('on-bakery-floor');paintSide();paintDecor();
    const opts={enteringFromStreet:data.enteringFromStreet,place:data.state.place,avatar:data.state.avatar||'miso',guest:data.guest,waitingGuest:data.waitingGuest,guestName:data.guestName,waitingName:data.waitingName,orderNumber:data.orderNumber,phase:data.phase,owned:data.state.owned,indoorQueue:data.indoorQueue||[],placements:data.placements||[],workers:data.workers||[],questFor:data.questFor,questVisitors:data.questVisitors,workerTask:data.workerTask,workerTasks:data.workerTasks,bakeSpeed:data.bakeSpeed,serviceTickets:data.serviceTickets,onWorkerDone:data.onWorkerDone,...editOptions(),serviceSlot:data.serviceSlot,onPreview:(x,y)=>{draft={x,y};},onPlace:acceptPosition,onCancel:()=>setEditing(null),
      onAction:(target,number)=>{if(!editDecor&&!selecting&&animals[current.state.avatar])current.onAction(target,number);},
      onNear:(target,number)=>{nearby=target;nearbyNumber=number;paintRoute();}};
    if(walk)walk.update(opts);else walk=BakeryWalk.mount(root.querySelector('#lobby-floor'),opts);
    traffic(data.locations,data.crowd);
  }
  function hide(){
    if(walk){walk.destroy();walk=null;}nearby=null;selecting=false;editDecor=null;decorating=false;
    if(root)root.hidden=true;document.body.classList.remove('on-bakery-floor');
  }
  window.BakeryLobby={show,hide,traffic,occupancy(){return root&&!root.hidden&&walk?walk.occupancy():null;}};
})();
