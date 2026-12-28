'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icons = {
  map:'<path d="m2 5 6-3 8 3 6-3v16l-6 3-8-3-6 3Zm6-3v16m8-13v16"/>',
  book:'<path d="M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2Zm0 0v14"/>',
  stamp:'<path d="M4 3h16v3a2 2 0 0 0 0 4v4a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4v-4a2 2 0 0 0 0-4Z"/><path d="m12 8 1.4 2.5 2.8.5-2 2 .3 2.7-2.5-1.2-2.5 1.2.3-2.7-2-2 2.8-.5Z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.8 2.8 0 1 1 4.3 2.4q-1.6.8-1.6 2.6m0 2.5v.1"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  pin:'<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  basket:'<path d="m3 10 3 11h12l3-11ZM2 10h20M6 10l4-7m8 7-4-7m-5 11 1 4m5-4-1 4"/>',
  clipboard:'<rect x="5" y="5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1.5" fill="#fff5e3"/><path d="m8 12 1 1 2-2m2 1h3m-8 5h8"/>',
  heart:'<path d="M12 21C8 17 2 13 2 8c0-6 8-7 10-2 2-5 10-4 10 2 0 5-6 9-10 13Z"/>'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const menu=[
  {id:'cake',name:'Strawberry slice',desc:'Vanilla sponge, whipped cream, and a layer of strawberry jam.',tip:15},
  {id:'croissant',name:'Butter croissant',desc:'Folded butter dough baked until golden, with a soft, flaky center.',tip:12},
  {id:'macaron',name:'Berry macaron',desc:'Lavender almond shells with a swirl of blueberry buttercream.',tip:14},
  {id:'bun',name:'Bunny bun',desc:'A pillowy milk bun with two little ears and a vanilla custard filling.',tip:13},
  {id:'lemon',name:'Lemon tart',desc:'Lemon curd in a little golden shell with a twist of zest.',tip:15},
  {id:'swirl',name:'Cinnamon swirl',desc:'A ribbon of cinnamon sugar rolled through soft brioche.',tip:12},
  {id:'turnover',name:'Cherry turnover',desc:'Flaky pastry folded around a pocket of tart cherry jam.',tip:14},
  {id:'eclair',name:'Pistachio éclair',desc:'A choux shell filled with pistachio cream and finished with green glaze.',tip:16},
  {id:'honey',name:'Honey cruller',desc:'A twisted ring with a light wildflower honey glaze.',tip:20,price:28},
  {id:'danish',name:'Peach Danish',desc:'Flaky layers around a fan of peaches and vanilla cream.',tip:22,price:38},
  {id:'roll',name:'Chocolate roll',desc:'Cocoa sponge wrapped around a spiral of chocolate cream.',tip:24,price:48},
  {id:'flake-cookie',name:'Snowflake shortbread',desc:'A buttery six-pointed biscuit with fine white icing.',tip:16,district:'snow'},
  {id:'cocoa-bun',name:'Cocoa cream bun',desc:'Dark chocolate dough around a soft cocoa cream center.',tip:16,district:'snow'},
  {id:'berry-braid',name:'Lingonberry braid',desc:'Tart red berries tucked between ribbons of flaky pastry.',tip:17,district:'snow'},
  {id:'apple-pie',name:'Apple hand pie',desc:'Orchard apples folded into a small golden pie.',tip:16,district:'farm'},
  {id:'oat-scone',name:'Honey oat scone',desc:'Toasted oats and meadow honey in a crumbly scone.',tip:15,district:'farm'},
  {id:'corn-muffin',name:'Sweet corn muffin',desc:'A sunny little muffin baked with sweet corn.',tip:15,district:'farm'},
  {id:'salt-financier',name:'Sea-salt financier',desc:'A small brown-butter almond cake finished with sea salt.',tip:17,district:'sea'},
  {id:'shell-cake',name:'Shell madeleine',desc:'A shell-shaped sponge with golden ridges and a lemon crumb.',tip:16,district:'sea'},
  {id:'citrus-wheel',name:'Citrus pinwheel',desc:'Orange curd swirled through a crisp pastry pinwheel.',tip:16,district:'sea'}
];
const couriers=[{id:'bunny',name:'Bunny'},{id:'fox',name:'Fox'},{id:'cat',name:'Cat'},{id:'deer',name:'Fawn',price:35},{id:'frog',name:'Frog',price:45},{id:'panda',name:'Red panda',price:55}];
function customers(){
  const first=state.legacyRoute?1:state.day%2;
  return [first,first+2,first+4].map(i=>streetNeighbors()[i]);
}
function portrait(n){return 'resident-'+n.id+'.png'}
const storageKey='butterpost-route-v1';
function emptyRoute(){return {done:[false,false,false],mistakes:0,parcel:[],dailyTips:0,legacyRoute:false,tickets:null}}
function routeSnapshot(s){
  const validTickets=Array.isArray(s.tickets)&&s.tickets.length===3&&s.tickets.every(row=>Array.isArray(row)&&row.length>0&&row.length<=4&&row.every(i=>Number.isInteger(i)&&menu[i]));
  return {done:[...s.done],mistakes:s.mistakes||0,parcel:[...s.parcel],dailyTips:s.dailyTips||0,legacyRoute:!!s.legacyRoute,tickets:validTickets?s.tickets:null};
}
function fresh(){return {...emptyRoute(),day:1,coins:0,edition:5,owned:[],street:'maple',routes:{},todayRecipes:[],queuedRecipes:[],specials:[],memories:{},deliveryMemories:{},gifts:[],sound:false,stamps:[],total:0,courier:'bunny',x:185,y:855}}
function read(){
  try{
    const s=JSON.parse(localStorage.getItem(storageKey));
    if(!s||!Number.isSafeInteger(s.day)||s.day<1||!Number.isInteger(s.coins)||s.coins<0||!Array.isArray(s.done)||s.done.length!==3||!s.done.every(v=>typeof v==='boolean')||!Array.isArray(s.stamps))return fresh();
    const carryOrders=!s.edition && s.done.some(Boolean);
    const loaded={...fresh(),...s,edition:5,
      legacyRoute:s.legacyRoute===true||(!s.courier&&s.done.some(Boolean)),
      courier:couriers.some(c=>c.id===s.courier)?s.courier:"bunny",
      owned:Array.isArray(s.owned)?[...new Set(s.owned.filter(id=>typeof id==='string'))]:[],
      todayRecipes:Array.isArray(s.todayRecipes)?s.todayRecipes.filter(id=>menu.some(p=>p.price&&p.id===id)&&s.owned?.includes(id)):[],
      queuedRecipes:Array.isArray(s.queuedRecipes)?s.queuedRecipes.filter(id=>menu.some(p=>p.price&&p.id===id)&&s.owned?.includes(id)):[],
      specials:Array.isArray(s.specials)?s.specials.filter(id=>menu.some(p=>p.price&&p.id===id)&&s.owned?.includes(id)):[],
      street:streets.some(v=>v.id===s.street&&(!v.price||s.owned?.includes(v.id)))?s.street:'maple',
      x:Number.isFinite(s.x)?Math.min(5960,Math.max(40,(s.edition||0)<4&&s.x>=2000?s.x+2000:s.x)):185,
      y:Number.isFinite(s.y)?Math.min(975,Math.max(755,s.y)):855,
      parcel:Array.isArray(s.parcel)?s.parcel.filter(i=>Number.isInteger(i)&&menu[i]).slice(0,8):[],
      memories:s.memories&&typeof s.memories==='object'?s.memories:{},
      deliveryMemories:s.deliveryMemories&&typeof s.deliveryMemories==='object'?s.deliveryMemories:{},
      gifts:Array.isArray(s.gifts)?s.gifts.filter(id=>allNeighbors.some(n=>n.id===id)):[],
      dailyTips:Number.isSafeInteger(s.dailyTips)?s.dailyTips:0
    };
    loaded.routes={};
    for(const street of streets){
      const stored=s.routes?.[street.id];
      if(stored&&Array.isArray(stored.done)&&stored.done.length===3&&stored.done.every(d=>typeof d==='boolean')&&Array.isArray(stored.parcel)){
        loaded.routes[street.id]=routeSnapshot(stored);
      }
    }
    if(s.edition!==5){
      // The older streets all delivered to Maple residents. Keep those tickets with their owners.
      loaded.tickets=(loaded.done.some(Boolean)||loaded.parcel.length)?oldTickets(loaded,carryOrders||s.classicOrders===true):null;
      if(loaded.street!=='maple'){
        loaded.routes.maple=routeSnapshot(loaded);Object.assign(loaded,emptyRoute());
      }
    }
    return loaded;
  }catch{return fresh()}
}
let state=read(),view='route',noticeTimer,audio;
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}};
const completed=()=>state.done.filter(Boolean).length;
function oldTickets(s,classic){
  const d=s.day-1;
  if(classic)return [0,1,2].map(i=>[(d+(Math.floor(d/4)%2?2-i:i))%4]);
  const available=menu.map((_,i)=>i).filter(i=>!menu[i].district&&(!menu[i].price||s.todayRecipes.includes(menu[i].id)));
  const p=offset=>available[(d*3+offset)%available.length];
  const tickets=[[p(0),p(4)],[p(5)],d%2?[p(6),p(2)]:[p(6),p(6),p(2)]];
  s.specials.slice(0,3).forEach((id,i)=>{tickets[i][0]=menu.findIndex(p=>p.id===id)});
  return tickets;
}
function orders(){
  if(state.tickets)return state.tickets;
  const available=menu.map((_,i)=>i).filter(i=>(!menu[i].district||menu[i].district===state.street)&&(!menu[i].price||state.todayRecipes.includes(menu[i].id)));
  const favorites=customers().map(n=>menu.findIndex(p=>p.id===n.favorite));
  const extra=(i)=>available[(state.day*3+i)%available.length];
  const tickets=[[favorites[0],extra(1)],[favorites[1]],[favorites[2],extra(5)]];
  if(state.day%2)tickets[2].unshift(favorites[2]);
  state.specials.slice(0,3).forEach((id,i)=>{
    const special=menu.findIndex(p=>p.id===id);
    if(tickets[i].length===1)tickets[i].push(special);
    else tickets[i][tickets[i].length-1]=special;
  });
  return tickets;
}
function visitStreet(id){
  state.routes[state.street]=routeSnapshot(state);
  Object.assign(state,state.routes[id]||emptyRoute());
  delete state.routes[id];state.street=id;state.x=185;state.y=855;
  save();showView('route');resetStreet();render();
  notify('Welcome to '+currentStreet().name+'! Today’s deliveries are for '+customers().map(n=>n.name).join(', ')+'.');
}
function groups(items){
  const counts=new Map();
  for(const item of items)counts.set(item,(counts.get(item)||0)+1);
  return [...counts.entries()];
}
function stock(item){return orders().flatMap((order,i)=>state.done[i]?[]:order).filter(p=>p===item).length}
function packed(item){return state.parcel.filter(p=>p===item).length}
function matches(i){
  const order=orders()[i];
  return !!order&&order.length===state.parcel.length&&groups(order).every(([p,q])=>packed(p)===q);
}
function orderText(items){return groups(items).map(([p,q])=>(q>1?q+' × ':'')+menu[p].name).join(' + ')}
function reward(i){return orders()[i].reduce((sum,p)=>sum+menu[p].tip,0)}
const souvenirs=Object.fromEntries(allNeighbors.map(n=>[n.id,n.gift]));
function unique(id){if(!state.stamps.includes(id))state.stamps.push(id)}
const stamps=[
  ...allNeighbors.map(n=>({id:n.id,name:n.name+'’s stamp',desc:n.role+' · Loves '+menu.find(p=>p.id===n.favorite).name.toLowerCase()+'.',src:portrait(n),street:n.street})),
  {id:'perfect',name:'First-class delivery',desc:'Finish a route without a mix-up.',src:'logo.svg'},
  {id:'regular',name:'Street regular',desc:'Complete three delivery days.',src:'croissant.png'},
  {id:'club',name:'The pastry club',desc:'Make fifteen deliveries.',src:'bun.png'}
];
function play(success=true){
  if(!state.sound)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().catch(()=>{});
    const notes=success?[523,659,784]:[330,294];
    notes.forEach((hz,i)=>{const t=audio.currentTime+i*.085,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.24)});
  }catch{}
}
function notify(message){clearTimeout(noticeTimer);$('#toast').textContent=message;$('#toast').classList.add('show');noticeTimer=setTimeout(()=>$('#toast').classList.remove('show'),3400)}
function render(){
  $('#day').textContent='Day '+String(state.day).padStart(2,'0');
  $('#coins').textContent=state.coins;$('.coins').ariaLabel=state.coins+' coins';
  $('#sound').innerHTML=icon(state.sound?'sound':'mute');
  $('#sound').title=$('#sound').ariaLabel=state.sound?'Turn sound off':'Turn sound on';
  $('#sound').setAttribute('aria-pressed',state.sound);
  const count=completed();
  $('#avatars').innerHTML=couriers.filter(owns).map(c=>`<button class="avatar-pick" data-courier="${c.id}" aria-label="Play as ${c.name}" aria-pressed="${state.courier===c.id}"><img src="courier-${c.id}.png" alt=""><strong>${c.name}</strong></button>`).join('');
  renderBasket();
  $('#progress-num').textContent=count+' / 3';
  $('#progress').innerHTML=state.done.map((_,i)=>'<span class="'+(i<count?'filled':'')+'"></span>').join('');
  $('#orders').innerHTML=customers().map((n,i)=>{
    const clue=i===0?'No. '+n.number+' '+currentStreet().name:n.clue;
    const items=groups(orders()[i]).map(([p,q])=>`<div class="ticket-item"><img src="${menu[p].id}.png" alt=""><span>${menu[p].name}</span><b>×${q}</b></div>`).join('');
    return `<article class="order n${i}"><div class="order-top"><img class="portrait" src="${portrait(n)}" alt=""><div><h3>${n.name}</h3><div class="address">${clue}</div></div><span class="order-no">#${String((state.day-1)*3+i+1).padStart(3,'0')}</span></div><div class="ticket-items">${items}</div><div class="ticket-total"><span class="favorite">♥ ${menu.find(p=>p.id===n.favorite).name}</span>${state.done[i]?'<span class="delivered">✓ Delivered</span>':'<span class="reward"><span class="coin">★</span> '+reward(i)+'</span>'}</div></article>`;

  }).join('');
  $('#goal').innerHTML=count===3?'<button class="next-route" id="summary">View day summary</button>':(3-count)+' '+(count===2?'delivery':'deliveries')+' left today';
  if(view!=='route')renderCollection();
}
function renderBasket(){
  const locked=$('#route').classList.contains('chatting')&&!$('#route').classList.contains('packing');
  const remaining=orders().flatMap((order,i)=>state.done[i]?[]:order).length;
  $('#basket-count').textContent=remaining+' '+(remaining===1?'pastry':'pastries')+' to deliver';
  const onMenu=[...new Set(orders().flat())].sort((a,b)=>a-b);
  $('#pastries').innerHTML=onMenu.map(i=>{
    const p=menu[i],available=stock(i)-packed(i);
    return `<button ${available<=0||locked?'disabled':''} class="pastry ${packed(i)?'selected ':''}${stock(i)===0?'empty':''}" data-pastry="${i}" aria-label="Pack ${p.name}"><span class="keycap">${i<9?i+1:'＋'}</span><span class="qty">×${available}</span><img src="${p.id}.png" alt=""><strong>${p.name}</strong></button>`;
  }).join('');
  $('#parcel').innerHTML=state.parcel.length?groups(state.parcel).map(([p,q])=>`<button ${locked?'disabled':''} data-unpack="${p}" aria-label="Remove one ${menu[p].name}">${menu[p].name} ×${q} <span aria-hidden="true">−</span></button>`).join(''):'<span class="empty-parcel">Empty</span>';
}
function visibleStamps(){return stamps.filter(s=>!s.street||s.street==='maple'||state.owned.includes(s.street))}
function renderCollection(){
  if(view==='market'){renderMarket();return}
  if(view==='recipes')$('#collection').innerHTML='<div class="gallery">'+menu.filter(owns).map(p=>'<article class="collect-card frame"><img src="'+p.id+'.png" alt=""><h2>'+p.name+'</h2><p>'+p.desc+'</p><span class="seal">'+p.tip+' coins per delivery</span></article>').join('')+'</div>';
  else $('#collection').innerHTML='<div class="gallery">'+visibleStamps().map(s=>{const earned=state.stamps.includes(s.id);return '<article class="collect-card frame"><img class="'+(s.street?'portrait ':'')+(earned?'':'locked')+'" src="'+s.src+'" alt=""><h2>'+s.name+'</h2><p>'+s.desc+'</p><span class="seal">'+(earned?'✓ Collected':'Uncollected')+'</span></article>'}).join('')+'</div>';
  if(view==='album' && state.gifts.length){
    $('#collection').insertAdjacentHTML('beforeend','<section class="keepsakes frame"><h2>Gifts from the lane</h2><div>'+state.gifts.map(id=>{
      const n=allNeighbors.find(n=>n.id===id);
      return `<article><img src="${portrait(n)}" alt=""><span><strong>${souvenirs[id]}</strong><small>From ${n.name}</small></span></article>`;
    }).join('')+'</div></section>');
  }
}
function showView(v){
  view=v;const route=v==='route';$('#route').hidden=!route;$('#collection').hidden=route;
  $('#page-title').textContent={route:currentStreet().name,market:'Lane shop',recipes:'Recipe book',album:'Stamp album'}[v];
  $('#subtitle').textContent={route:currentStreet().id==='maple'?'Follow the address clues, knock on doors, and deliver your pastries.':currentStreet().note,market:'Spend delivery coins on new routes, couriers, and bakes.',recipes:'A peek inside the Butterpost recipe box.',album:state.stamps.length+' of '+visibleStamps().length+' neighborhood stamps collected.'}[v];
  $$('.tab').forEach(el=>{el.classList.toggle('active',el.dataset.tab===v);el.setAttribute('aria-current',el.dataset.tab===v?'page':'false')});if(!route)renderCollection();
}
function select(i){
  if(!menu[i]||stock(i)<=packed(i))return;
  state.parcel.push(i);save();renderBasket();
}
function unpack(i){
  const at=state.parcel.indexOf(i);
  if(at>=0){state.parcel.splice(at,1);save();renderBasket()}
}
function handOver(i,tip,gift){
  if(i<0 || state.done[i] || !matches(i))return false;
  state.done[i]=true;
  state.coins+=reward(i)+tip;state.dailyTips+=tip;
  if(gift&&!state.gifts.includes(gift))state.gifts.push(gift);
  state.parcel=[];
  state.total++;
  unique(customers()[i].id);
  if(completed()===3){
    if(!state.mistakes){state.coins+=10;unique('perfect')}
    if(state.day>=3)unique('regular');
    if(state.total>=15)unique('club');
  }
  save();render();play();
  return true;
}
function modal(content){$('#dialog-content').innerHTML=content;if(!$('#dialog').open)$('#dialog').showModal()}
function summary(){if(completed()!==3)return;const bonus=state.mistakes?0:10,base=orders().reduce((sum,_,i)=>sum+reward(i),0);
  modal('<img src="logo.svg" alt=""><h2>Route complete!</h2><p>All three neighbors received their pastries.</p><p><b>'+base+' delivery coins</b>'+(state.dailyTips?' + '+state.dailyTips+' in tips':'')+(bonus?' + <b>10 perfect-route coins</b>':'')+'</p><button class="action" id="next">Start day '+(state.day+1)+'</button>')}
function nextDay(){if(completed()!==3)return;state.day++;state.todayRecipes=menu.filter(p=>p.price&&owns(p)).map(p=>p.id);state.specials=state.queuedRecipes.splice(0,3);state.routes={};Object.assign(state,emptyRoute());state.x=185;state.y=855;save();$('#dialog').close();render();notify('Fresh pastries packed for day '+state.day+'.')}
function help(){
  modal('<img src="logo.svg" alt=""><h2>How to play</h2><ol><li>Choose a courier and pack one parcel with every pastry and quantity on a ticket. Tap a packed item to take it out.</li><li>Read the order board. Six houses line your street, but only three have orders today.</li><li>Walk with WASD or the arrow keys, or tap a spot on the street. Approach a numbered door and press E or Knock.</li><li>Listen to the neighbor’s request, or tap Hint for a hand. If your answer bothers them, they’ll still accept their correct parcel and pay the delivery fee. A thoughtful visit may earn a tip, a gift, or a little show. Look for speech marks over walkers to hear a line.</li></ol><button class="action" id="got-it">Back to the street</button>');
}
document.addEventListener('click',e=>{
  const tab=e.target.closest('[data-tab]');
  if(tab){
    if(conversation && tab.dataset.tab==='market'){notify('Finish your visit before shopping.');return}
    showView(tab.dataset.tab);return
  }
  if(e.target.closest('.brand')){e.preventDefault();showView('route');return}
  const p=e.target.closest('[data-pastry]');
  if(p){if(!conversation||conversation.phase==='packing')select(+p.dataset.pastry);return}
  const remove=e.target.closest('[data-unpack]');
  if(remove){if(!conversation||conversation.phase==='packing')unpack(+remove.dataset.unpack);return}
  const courier=e.target.closest('[data-courier]');
  if(courier && !conversation){
    state.courier=courier.dataset.courier;save();render();
    updateCourier();
    if($('#dialog').open)$('#dialog').close();
    notify('You’re delivering as '+courier.textContent.trim()+'.');
  }
  if(e.target.closest('#sound')){state.sound=!state.sound;save();render();play()}
  if(e.target.closest('#help'))help();
  if(e.target.closest('#next')){nextDay();resetStreet()}
  if(e.target.closest('#summary'))summary();
  if(e.target.closest('#got-it'))$('#dialog').close();
});
render();
