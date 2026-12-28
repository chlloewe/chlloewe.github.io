(() => {
  'use strict';
  const fixtures=[
    {id:'fruit',label:'Fresh produce',type:'produce',x:91,y:216,w:204,h:56},
    {id:'pantry',label:'Baking pantry',type:'pantry',x:395,y:216,w:204,h:56},
    {id:'till',label:'Pippa · Checkout',type:'checkout',x:696,y:180,w:154,h:58},
    {id:'dairy',label:'Dairy & eggs',type:'dairy',x:112,y:355,w:196,h:48},
    {id:'decor',label:'Home & décor',type:'decor',x:624,y:350,w:201,h:55}
  ];
  const displays=[
    {type:'tea',x:24,y:464,w:138,h:24}, {type:'preserves',x:192,y:464,w:132,h:24},
    {type:'pasta',x:576,y:464,w:132,h:24}, {type:'biscuits',x:738,y:464,w:138,h:24}
  ];
  const obstacles=[...fixtures,...displays];
  const destinations=fixtures.map(f=>({id:f.id,name:f.label,x:f.x+f.w/2,y:f.y+f.h+21,tab:f.type}));
  destinations.push({id:'door',name:'Exit to Buttercup Lane',x:460,y:480});
  const dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
  const bounds={left:20,right:880,top:160,bottom:500};
  const held=new Set(),visitors=new Map();
  let basket,cashierBubble;
  let view,board,player,sprite,avatarKey,prompt,opts,pos,path=[],target,near,frame,last;
  const inDialog=()=>!!document.querySelector('dialog[open]');
  function walkable(x,y){
    return x>=bounds.left&&x<=bounds.right&&y>=bounds.top&&y<=bounds.bottom&&!obstacles.some(f=>x>f.x-9&&x<f.x+f.w+9&&y>f.y-7&&y<f.y+f.h+7);
  }
  function nearestGrid(x,y){
    let best=null,distance=Infinity;
    for(let row=160;row<=500;row+=20)for(let col=20;col<=880;col+=20){
      const d=(col-x)**2+(row-y)**2;
      if(d<distance&&walkable(col,row)){distance=d;best={x:col,y:row};}
    }
    return best;
  }
  function pathBetween(from,x,y){
    const result=[];
    const first=nearestGrid(from.x,from.y),goal=nearestGrid(x,y),key=p=>p.x+','+p.y;
    const queue=[first],parents=new Map([[key(first),null]]);
    for(let i=0;i<queue.length;i++){
      const p=queue[i];
      if(p.x===goal.x&&p.y===goal.y){
        for(let step=p;step;step=parents.get(key(step)))result.unshift(step);
        if(walkable(x,y))result.push({x,y});
        return result;
      }
      for(const [dx,dy] of [[20,0],[-20,0],[0,20],[0,-20]]){
        const next={x:p.x+dx,y:p.y+dy};
        if(!walkable(next.x,next.y)||parents.has(key(next)))continue;
        parents.set(key(next),p);queue.push(next);
      }
    }
    return result;
  }
  function route(x,y,id){
    held.clear();path=pathBetween(pos,x,y);target=path.length?id:null;
  }
  function backdrop(){
    const bank=(x,color)=>`<g transform="translate(${x} 62)"><rect width="149" height="86" rx="7" fill="#dae8dd"/>${[5,53,101].map((n,i)=>`<g transform="translate(${n} 5)"><rect width="42" height="72" rx="3" fill="#bed9d8"/><path d="M2 27h38M2 51h38" stroke="#fff2da" stroke-width="3"/>${[0,1].map(r=>[0,1,2].map((v)=>`<rect x="${4+v*12}" y="${9+r*24}" width="8" height="15" rx="2" fill="${(r+i)%2?color:'#ffebc7'}" stroke-width="1"/>`).join('')).join('')}<path d="M35 31v12" stroke="#fff3d9" stroke-width="3"/></g>`).join('')}</g>`;
    return `<svg viewBox="0 0 900 520" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="cm-wall" width="25" height="10" patternUnits="userSpaceOnUse"><rect width="25" height="10" fill="#d2e1cb"/><rect width="7" height="10" fill="#e0e9d5"/></pattern><pattern id="cm-tiles" width="72" height="72" patternUnits="userSpaceOnUse"><rect width="72" height="72" fill="#fbedd8"/><path d="M0 0h36v36H0zm36 36h36v36H36z" fill="#eedcc8"/><path d="M0 0h72v72M0 36h72M36 0v72" fill="none" stroke="#e1cbbb" stroke-width="1"/></pattern></defs>
    <rect width="900" height="153" fill="url(#cm-wall)"/><rect y="153" width="900" height="367" fill="url(#cm-tiles)"/>
    <g stroke="#978277" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 148h900v9H0Z" fill="#d2ad90"/>
    ${bank(27,'#d6b3bd')}${bank(194,'#b9c796')}${bank(561,'#d5b0a4')}${bank(728,'#b0b8cc')}
    <path d="M374 145V68q0-11 11-11h134q11 0 11 11v77Z" fill="#c2dcde"/><path d="M451 61v81M377 102h149" stroke="#fff2db" stroke-width="6"/><path d="M385 130l31-35m61 30 30-35" stroke="#e4f1eb" stroke-width="5"/>
    <rect x="303" y="8" width="295" height="49" rx="21" fill="#fff7df"/><text x="450" y="40" text-anchor="middle" stroke="none" fill="#547962" font-family="Georgia,serif" font-weight="bold" font-size="26">✤ Clover Market ✤</text>
    ${[81,248,648,816].map(x=>`<path d="M${x} 0v22"/><path d="M${x-18} 34q1-15 18-15q17 0 18 15Z" fill="#f2ce98"/><ellipse cx="${x}" cy="34" rx="18" ry="3" fill="#fff2c7"/>`).join('')}
    <rect x="385" y="449" width="151" height="58" rx="12" fill="#c6cec0"/><rect x="391" y="455" width="139" height="46" rx="8" fill="none" stroke="#f4eedc" stroke-dasharray="5 4"/>
    <path d="M444 474l16 13 16-13" fill="none" stroke="#fff7e8" stroke-width="5"/></g></svg>`;
  }
  function stock(kind,x,y,i){
    const hues=['#df9ba3','#a4bd8d','#f1ca88','#d1b9d8'];
    const color=hues[i%4];
    let art='';
    if(kind==='produce'){
      art=`<ellipse cx="0" cy="-6" rx="10" ry="8" fill="${color}"/><path d="M0-13q2-6 7-5q-1 5-7 5Z" fill="#8baa80"/>`;
    }else if(kind==='pantry'){
      art=`<path d="M-8-23H8L6-17q5 7 4 16q-10 3-20 0q-1-9 4-16Z" fill="${color}"/><rect x="-6" y="-13" width="12" height="7" rx="2" fill="#fff2d6"/>`;
    }else if(kind==='dairy'){
      art=i%3===0?'<path d="M-11-2l1-9H11l1 9Z" fill="#c1c9ab"/><ellipse cx="-4" cy="-11" rx="4" ry="6" fill="#fff5dd"/><ellipse cx="4" cy="-12" rx="4" ry="6" fill="#f3d7bb"/>':`<path d="M-8-1v-19l4-7h9l4 7v19Z" fill="#fff5de"/><path d="M-7-18H8v7H-7Z" fill="${color}"/>`;
    }else{
      art=['<path d="M-11-12h22l-3 12H-8Z" fill="#deb39f"/><path d="M0-13q-14-15-14-21q12 0 14 16q0-15 11-21q6 10-11 26Z" fill="#aac397"/>','<path d="M-11-16l7-14h9l7 14Z" fill="#e2b2c2"/><path d="M0-16v14m-6 1H6"/>','<path d="M-10-4q-2-6 5-13l-1-6H6l-1 6q8 10 6 13q-7 6-21 0Z" fill="#b5cbd1"/>'][i%3];
    }
    return '<g transform="translate('+x+' '+y+')">'+art+'</g>';
  }
  function furniture(f){
    const w=f.w,h=f.h;
    let art='';
    if(f.type==='checkout'){
      art=`<rect x="1" y="41" width="${w-2}" height="${h-4}" rx="8" fill="#c6d5ae"/><rect x="1" y="37" width="${w-2}" height="15" rx="5" fill="#e5cab0"/><rect x="27" y="17" width="43" height="23" rx="4" fill="#bacabd"/><rect x="34" y="20" width="25" height="12" rx="2" fill="#6e8d83"/><path d="M84 37l3-26h16l3 26Z" fill="#dabd98"/><path d="M91 13q0-11 7-3" fill="none"/><circle cx="119" cy="37" r="5" fill="#f3c982"/>`;
    }else{
      art=`<path d="M8 31h${w-16}l7 60H1Z" fill="#d7b999"/><rect x="2" y="82" width="${w-4}" height="${h-35}" rx="4" fill="#cdaa8d"/>`;
      for(const y of [41,75]){
        for(let i=0;i<7;i++)art+=stock(f.type,17+i*(w-34)/6,y,i+(y===41?2:0));
        art+=`<rect x="1" y="${y}" width="${w-2}" height="7" rx="2" fill="#efe0bf"/>`;
      }
    }
    return `<svg viewBox="0 0 ${w} ${h+49}" preserveAspectRatio="none" aria-hidden="true"><g stroke="#957e70" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
  }
  function displayArt(f){
    const palettes={tea:['#98bda6','#efc3ba','#bbcaa0'],preserves:['#c17e93','#df9d71','#b59cc1'],pasta:['#f3d48b','#e9c289','#dbb18c'],biscuits:['#bec7dc','#d2b3c5','#edc38e']};
    const colors=palettes[f.type],w=f.w,stock=[];
    for(const y of [24,43]){
      for(let i=0;i<7;i++){
        const x=6+i*(w-19)/7,c=colors[(i+(y===24?1:0))%3];
        const item=f.type==='preserves'
          ? `<rect x="1" y="3" width="13" height="13" rx="4" fill="${c}"/><rect x="1" y="1" width="13" height="4" rx="1" fill="#efe4ca"/><path d="M4 10h7" stroke="#fff4d6"/>`
          : f.type==='pasta'
          ? `<path d="M3 0h10l2 15H1Z" fill="${c}"/><rect x="4" y="5" width="7" height="7" rx="2" fill="#fff0bd"/><path d="m6 6 1 5m1-5 1 5" stroke="#d9b466"/>`
          : f.type==='tea'
          ? `<path d="M1 3 4 0h10v15H1Z" fill="${c}"/><path d="M4 7q8-6 7 0-1 5-7 0Z" fill="#fdf5db"/>`
          : `<rect x="1" y="1" width="14" height="14" rx="3" fill="${c}"/><circle cx="8" cy="8" r="4" fill="#f7d09f"/><path d="m7 7 1 1m2 1 .5.5" stroke="#a17b63"/>`;
        stock.push(`<g transform="translate(${x} ${y-16})">${item}</g>`);
      }
      stock.push(`<rect x="1" y="${y}" width="${w-2}" height="4" rx="1" fill="#e8d1af"/>`);
    }
    return `<svg viewBox="0 0 ${w} 54" preserveAspectRatio="none" aria-hidden="true"><g stroke="#977d70" stroke-width="1" stroke-linejoin="round"><rect x="1" y="8" width="${w-2}" height="44" rx="4" fill="#ccab91"/>${stock.join('')}<path d="M5 49h${w-10}" stroke="#b38f78"/></g></svg>`;
  }
  function act(point){
    if(!opts||!point||inDialog())return;
    path=[];target=null;held.clear();
    if(point.worker){
      const current=opts.breakWorkers?.().find(w=>String(w.id)===String(point.worker.id));
      if(current)opts.onBreakTalk?.(current);else staffRefresh=0;
      return;
    }
    if(point.id==='door')opts.onExit();else opts.onShop(point.tab);
  }
  function paint(){
    player.style.left=pos.x/9+'%';player.style.top=pos.y/5.2+'%';player.style.zIndex=Math.round(pos.y);
    let point=destinations.find(p=>Math.hypot(p.x-pos.x,p.y-pos.y)<45);
    if(point?.id!=='till'&&point?.id!=='door'){
      let shortest=point?Math.hypot(pos.x-point.x,pos.y-point.y):45;
      for(const worker of staffBrowsers.values()){
        const d=Math.hypot(worker.x-pos.x,worker.y-pos.y);
        if(d<shortest){point=worker;shortest=d;}
      }
    }
    if(point!==near){
      near=point;prompt.disabled=!near;prompt.textContent=near?'E · '+near.name:'Walk up to a display';
    }
  }
  const staffBrowsers=new Map();
  const browsingSpots=[
    [125,295,'Choosing fruit'],[550,296,'Reading flour labels'],[147,427,'Checking the dairy case'],
    [642,430,'Looking at planters'],[292,444,'Browsing the preserves'],[589,445,'Picking out pasta']
  ];
  let staffRefresh=0;
  function syncStaff(){
    const current=opts.breakWorkers?.()||[],ids=new Set(current.map(w=>String(w.id)));
    for(const [id,p] of staffBrowsers){
      if(ids.has(id))continue;
      if(target===p){path=[];target=null;}
      p.holder.remove();staffBrowsers.delete(id);
    }
    current.forEach((person,i)=>{
      const id=String(person.id),existing=staffBrowsers.get(id);
      if(existing){existing.worker=person;return;}
      const offset=Array.from(id).reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,i);
      const step=(offset+i)%browsingSpots.length,[x,y]=browsingSpots[step];
      const holder=document.createElement('button');holder.type='button';holder.className='cm-staff-browser';
      holder.setAttribute('aria-label','Talk to '+person.name+' on break');
      const actor=window.BakeryStreetActors.create(person.key,1+offset%5),note=document.createElement('span');note.className='cm-staff-note';
      note.textContent=person.name+' · On break';holder.append(actor,note);board.append(holder);
      const p={id:'staff:'+id,worker:person,name:'Talk to '+person.name,x,y,step,holder,actor,wait:1+i*.3,path:[]};
      holder.addEventListener('click',()=>{
        if(!opts||inDialog())return;
        route(p.x,p.y,p);board.focus({preventScroll:true});
      });
      staffBrowsers.set(id,p);
    });
  }
  function paintStaff(dt,elapsed){
    staffRefresh-=elapsed;if(staffRefresh<=0){syncStaff();staffRefresh=.85;}
    for(const p of staffBrowsers.values()){
      let moving=false;
      if(dt&&target!==p&&Math.hypot(pos.x-p.x,pos.y-p.y)>30){
        if(!p.path.length){
          p.wait-=dt;
          if(p.wait<=0){
            p.step=(p.step+1)%browsingSpots.length;
            const [x,y]=browsingSpots[p.step];p.path=pathBetween(p,x,y);p.wait=3.3;
          }
        }
        let stride=dt*44;
        while(p.path.length&&stride>0){
          const next=p.path[0],dx=next.x-p.x,dy=next.y-p.y,d=Math.hypot(dx,dy);
          if(d>.01){
            const n=Math.min(d,stride);p.x+=n*dx/d;p.y+=n*dy/d;stride-=n;moving=true;
            if(Math.abs(dx)>1)p.actor.dataset.facing=dx<0?'left':'right';
            if(n<d)break;
          }
          p.path.shift();
        }
      }
      p.holder.style.left=p.x/9+'%';p.holder.style.top=p.y/5.2+'%';p.holder.style.zIndex=Math.round(p.y);
      p.actor.classList.toggle('walking',moving);
      p.holder.title=p.path.length?p.worker.name+' is browsing':browsingSpots[p.step][2];
    }
  }
  function paintShoppers(dt){
    const people=window.BakeryMarketVisitors?.advance(opts.state.place,dt)||[];
    let paying=false;
    const active=new Set(people.map(p=>p.id));
    for(const [id,entry] of visitors)if(!active.has(id)){entry.holder.remove();visitors.delete(id);}
    for(const visitor of people){
      let entry=visitors.get(visitor.id);
      if(visitor.scene!=='market'){
        if(entry)entry.holder.hidden=true;
        continue;
      }
      if(!entry){
        const holder=document.createElement('div');holder.className='cm-shopper';
        const actor=window.BakeryStreetActors.create(visitor.key,visitor.variant);
        const bag=document.createElement('span');bag.className='cm-bag';bag.setAttribute('aria-hidden','true');
        const caption=document.createElement('span');caption.className='cm-speech';
        holder.append(actor,bag,caption);board.append(holder);
        entry={holder,actor,bag,caption,key:visitor.key,variant:visitor.variant};visitors.set(visitor.id,entry);
      }else if(entry.key!==visitor.key||entry.variant!==visitor.variant){
        const replacement=window.BakeryStreetActors.create(visitor.key,visitor.variant);
        entry.actor.replaceWith(replacement);entry.actor=replacement;
        entry.key=visitor.key;entry.variant=visitor.variant;
      }
      const {holder,actor,bag,caption}=entry;
      holder.hidden=false;
      holder.style.left=visitor.x/9+'%';holder.style.top=visitor.y/5.2+'%';holder.style.zIndex=Math.round(visitor.y);
      actor.classList.toggle('walking',visitor.moving&&dt>0);actor.dataset.facing=visitor.facing;
      bag.hidden=!visitor.item;
      const line=visitor.caption||'';
      if(caption.textContent!==line)caption.textContent=line;
      caption.hidden=!line;holder.setAttribute('aria-label',visitor.name+(line?' · '+line:''));
      paying||=visitor.stage==='pay';
    }
    cashierBubble.hidden=!paying;
  }
  function tick(now){
    if(!opts)return;
    const dt=Math.min(.055,(now-(last||now))/1000);last=now;
    let dx=0,dy=0,moving=false;
    const paused=inDialog();paintShoppers(paused?0:dt);paintStaff(paused?0:dt,dt);
    if(paused){path=[];target=null;held.clear();}
    else{
      for(const key of held){dx+=dirs[key][0];dy+=dirs[key][1];}
      if(dx||dy){path=[];target=null;}
      else if(path.length){
        const next=path[0];dx=next.x-pos.x;dy=next.y-pos.y;
        if(Math.hypot(dx,dy)<=Math.max(1,dt*205)){
          pos={...next};path.shift();dx=dy=0;paint();
          if(!path.length&&target){const point=target;target=null;act(point);if(!opts)return;}
        }
      }
      const length=Math.hypot(dx,dy);
      if(length){
        const speed=205*dt/length;
        const x=pos.x+dx*speed,y=pos.y+dy*speed;
        if(walkable(x,pos.y)){moving ||= pos.x!==x;pos.x=x;}
        if(walkable(pos.x,y)){moving ||= pos.y!==y;pos.y=y;}
        if(dx)sprite.dataset.facing=dx<0?'left':'right';
        paint();
      }
    }
    paint();sprite.classList.toggle('walking',moving);frame=requestAnimationFrame(tick);
  }
  function attachPoint(button,p){
    button.type='button';button.dataset.marketPoint=p.id;button.setAttribute('aria-label',p.name);
    button.addEventListener('click',()=>{if(opts&&!inDialog())route(p.x,p.y,p);});
    board.append(button);
  }
  function mount(){
    view=document.createElement('section');view.className='cm-view';view.hidden=true;
    view.innerHTML='<div class="cm-heading"><h1>Clover Market</h1><p>Walk with WASD or arrows. Tap a shelf or press E to browse.</p><div class="cm-basket" role="status"></div></div><div class="cm-board" tabindex="0" aria-label="Walkable supermarket"><div class="cm-back"></div><div class="cm-player"></div></div><div class="cm-controls"><button type="button"></button></div>';
    document.querySelector('.shell').append(view);
    board=view.querySelector('.cm-board');player=view.querySelector('.cm-player');prompt=view.querySelector('.cm-controls button');
    basket=view.querySelector('.cm-basket');
    board.querySelector('.cm-back').innerHTML=backdrop();
    const cashier=document.createElement('div');cashier.className='cm-cashier';cashier.setAttribute('aria-label','Pippa the rabbit, cashier');
    cashierBubble=document.createElement('span');cashierBubble.className='cm-speech';cashierBubble.textContent='Thank you!';cashierBubble.hidden=true;
    cashier.append(window.BakeryStreetActors.create('pip',0),cashierBubble);board.append(cashier);
    cashier.addEventListener('click',e=>{
      if(!opts||inDialog())return;
      e.stopPropagation();const till=destinations.find(p=>p.id==='till');route(till.x,till.y,till);
    });
    for(const shelf of displays){
      const row=document.createElement('div');row.className='cm-display';row.setAttribute('aria-hidden','true');
      Object.assign(row.style,{left:shelf.x/9+'%',top:(shelf.y-28)/5.2+'%',width:shelf.w/9+'%',height:(shelf.h+28)/5.2+'%',zIndex:shelf.y+shelf.h});
      row.innerHTML=displayArt(shelf);board.append(row);
    }
    fixtures.forEach((f,i)=>{
      const b=document.createElement('button');b.className='cm-fixture';
      Object.assign(b.style,{left:f.x/9+'%',top:(f.y-49)/5.2+'%',width:f.w/9+'%',height:(f.h+49)/5.2+'%',zIndex:f.y+f.h});
      b.innerHTML=furniture(f)+'<span>'+f.label+'</span>';attachPoint(b,destinations[i]);
    });
    const exit=document.createElement('button');exit.className='cm-exit';exit.textContent='Street';attachPoint(exit,destinations.at(-1));
    prompt.addEventListener('click',()=>act(near));
    board.addEventListener('click',e=>{
      if(!opts||inDialog()||e.target.closest('button'))return;
      const r=board.getBoundingClientRect();route((e.clientX-r.left)*900/r.width,(e.clientY-r.top)*520/r.height,null);board.focus({preventScroll:true});
    });
    window.addEventListener('keydown',e=>{
      if(!opts||inDialog()||e.altKey||e.ctrlKey||e.metaKey)return;
      const k=e.key.toLowerCase();
      if(dirs[k]){e.preventDefault();held.add(k);}
      else if(k==='e'&&!e.repeat&&near){e.preventDefault();act(near);}
    });
    window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
    window.addEventListener('blur',()=>held.clear());
  }
  function show(options){
    if(!view)mount();
    const fresh=!opts;
    opts=options;view.hidden=false;document.body.classList.add('on-clover-market');
    const count=opts.basketCount||0;
    basket.textContent='Basket · '+count+(count===1?' item':' items')+' · '+(opts.basketTotal||0)+' coins';
    if(!sprite||avatarKey!==opts.state.avatar){
      avatarKey=opts.state.avatar;sprite=window.BakeryStreetActors.create(avatarKey||'miso');player.replaceChildren(sprite);
    }
    if(fresh){
      for(const {holder} of visitors.values()){holder.remove();}visitors.clear();
      for(const p of staffBrowsers.values())p.holder.remove();staffBrowsers.clear();staffRefresh=0;
      pos={x:460,y:467};near=null;last=0;path=[];target=null;held.clear();paint();
      board.focus({preventScroll:true});frame=requestAnimationFrame(tick);
    }
  }
  function hide(){
    opts=null;path=[];target=null;held.clear();cancelAnimationFrame(frame);if(view)view.hidden=true;
    document.body.classList.remove('on-clover-market');
  }
  window.BakeryMarketRoom={show,hide};
})();
