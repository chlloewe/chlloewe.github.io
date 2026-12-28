(() => {
  'use strict';
  const stock = [
    {id:'caramel',name:'Caramel latte',art:'☕',price:35,group:'Drinks'},
    {id:'peach',name:'Peach iced tea',art:'🍑',price:75,group:'Drinks',place:'garden'},
    {id:'lavender',name:'Lavender latte',art:'🪻',price:60,group:'Drinks'},
    {id:'appleCider',name:'Apple cider',art:'🍎',price:115,group:'Drinks',place:'orchard'},
    {id:'hotCocoa',name:'Marshmallow cocoa',art:'🍫',price:140,group:'Drinks',place:'alpine'},
    {id:'lemon',name:'Lemon sponge',art:'🍋',price:45,group:'Cakes'},
    {id:'blueberry',name:'Blueberry sponge',art:'🫐',price:80,group:'Cakes',place:'garden'},
    {id:'honey',name:'Honey sponge',art:'🍯',price:65,group:'Cakes'},
    {id:'pistachio',name:'Pistachio sponge',art:'🌿',price:90,group:'Cakes',place:'garden'},
    {id:'redvelvet',name:'Red velvet sponge',art:'🍰',price:125,group:'Cakes',place:'orchard'},
    {id:'cookie',name:'Chocolate chip cookie',art:'🍪',price:30,group:'Desserts'},
    {id:'tart',name:'Berry tart',art:'🥧',price:100,group:'Desserts',place:'seaside'},
    {id:'macaron',name:'Rose macaron',art:'🌸',price:55,group:'Desserts'},
    {id:'pudding',name:'Caramel pudding',art:'🍮',price:70,group:'Desserts'},
    {id:'applePie',name:'Apple hand pie',art:'🥧',price:95,group:'Desserts',place:'orchard'},
    {id:'lamb',name:'Poppy the lamb',art:'🐑',price:55,group:'Customers'},
    {id:'raccoon',name:'Maple the raccoon',art:'🦝',price:90,group:'Customers',place:'garden'},
    {id:'corgi',name:'Biscuit the corgi',art:'🐶',price:120,group:'Customers',place:'orchard'},
    {id:'fox',name:'Clover the fox',art:'🦊',price:50,group:'Customers'},
    {id:'panda',name:'Bao the panda',art:'🐼',price:100,group:'Customers',place:'seaside'},
    {id:'ubeLatte',name:'Ube coconut latte',art:'🥥',price:260,day:5,group:'Drinks'},
    {id:'sesameShake',name:'Black sesame milkshake',art:'🧋',price:420,day:7,group:'Drinks'},
    {id:'pistachioMocha',name:'Pistachio white mocha',art:'☕',price:680,day:9,group:'Drinks'},
    {id:'saffronMilk',name:'Saffron rose milk',art:'🌹',price:995,day:12,group:'Drinks'},
    {id:'earlGrey',name:'Earl Grey sponge',art:'🫖',price:280,day:5,group:'Cakes'},
    {id:'apricot',name:'Apricot almond sponge',art:'🍑',price:465,day:7,group:'Cakes'},
    {id:'ube',name:'Violet ube sponge',art:'🍠',price:725,day:9,group:'Cakes'},
    {id:'blackSesame',name:'Black sesame sponge',art:'🍰',price:1050,day:12,group:'Cakes'},
    {id:'madeleine',name:'Lemon shell madeleine',art:'🐚',price:240,day:5,group:'Desserts'},
    {id:'eclair',name:'Raspberry éclair',art:'🫐',price:400,day:7,group:'Desserts'},
    {id:'mochiTrio',name:'Three-color mochi skewer',art:'🍡',price:630,day:9,group:'Desserts'},
    {id:'operaSlice',name:'Chocolate opera slice',art:'🍫',price:925,day:12,group:'Desserts'},
    {id:'mouse',name:'Fig the mouse',art:'🐭',price:300,day:5,group:'Customers'},
    {id:'seal',name:'Pearl the seal',art:'🦭',price:495,day:7,group:'Customers'},
    {id:'owl',name:'Oona the owl',art:'🦉',price:760,day:9,group:'Customers'},
    {id:'tiger',name:'Suki the tiger',art:'🐯',price:1100,day:12,group:'Customers'},
    {id:'honeycombLatte',name:'Honeycomb cream latte',art:'🍯',price:1280,day:14,group:'Drinks'},
    {id:'cherryFloat',name:'Cherry cream float',art:'🍒',price:1790,day:17,group:'Drinks'},
    {id:'taroBoba',name:'Taro pearl milk',art:'🧋',price:2440,day:20,group:'Drinks'},
    {id:'horchata',name:'Cinnamon horchata',art:'🥛',price:3250,day:24,group:'Drinks'},
    {id:'pandan',name:'Pandan chiffon sponge',art:'🌿',price:1350,day:14,group:'Cakes'},
    {id:'guava',name:'Pink guava sponge',art:'🍑',price:1880,day:17,group:'Cakes'},
    {id:'chestnut',name:'Roasted chestnut sponge',art:'🌰',price:2550,day:20,group:'Cakes'},
    {id:'praline',name:'Hazelnut praline sponge',art:'🍰',price:3400,day:24,group:'Cakes'},
    {id:'canele',name:'Vanilla canelé',art:'🍮',price:1210,day:14,group:'Desserts'},
    {id:'jamRoll',name:'Strawberry roll cake',art:'🍥',price:1720,day:17,group:'Desserts'},
    {id:'taiyaki',name:'Custard taiyaki',art:'🐟',price:2300,day:20,group:'Desserts'},
    {id:'milleFeuille',name:'Pear mille-feuille',art:'🍐',price:3120,day:24,group:'Desserts'},
    {id:'beaver',name:'Cedar the beaver',art:'🦫',price:1420,day:14,group:'Customers'},
    {id:'bat',name:'Luna the bat',art:'🦇',price:1990,day:17,group:'Customers'},
    {id:'alpaca',name:'Floss the alpaca',art:'🦙',price:2680,day:20,group:'Customers'},
    {id:'badger',name:'Basil the badger',art:'🦡',price:3550,day:24,group:'Customers'}
  ];
  const places = [
    {id:'original',name:'Buttercup Bakery',art:'🏠',price:0,group:'Locations',detail:'Your first shop, home to the original baking counter.'},
    {id:'garden',name:'Garden bakery',art:'🌷',price:150,day:2,group:'Locations',detail:'Opens peach iced tea and blueberry sponge upgrades. Earn 5 extra coins per order.'},
    {id:'seaside',name:'Seaside bakery',art:'🐚',price:320,day:4,place:'garden',group:'Locations',detail:'Opens berry tart and panda upgrades. Earn 12 extra coins per order.'},
    {id:'orchard',name:'Orchard bakery',art:'🍎',price:420,day:5,place:'garden',group:'Locations',detail:'Bake beneath apple trees and unlock orchard recipes. Earn 18 extra coins per order.'},
    {id:'alpine',name:'Alpine bakery',art:'🏔️',price:580,day:7,place:'seaside',group:'Locations',detail:'Open a snowy mountain café with marshmallow cocoa. Earn 25 extra coins per order.'}
  ];
  const groups=['Drinks','Cakes','Desserts','Customers','Locations'];
  let current, dialog, trigger, group='Drinks', feedback='';
  function owns(id){return id==='original'||current.owned.includes(id) || current.place===id;}
  function requirements(item){
    const reasons=[];
    if(item.day && current.day<item.day)reasons.push('Reach day '+item.day);
    if(item.place && !owns(item.place))reasons.push('Unlock '+places.find(p=>p.id===item.place).name);
    if(current.coins<item.price)reasons.push('Earn '+(item.price-current.coins)+' more coins');
    return reasons;
  }
  function cards(){
    const inventory=group==='Locations'?places:stock.filter(s=>s.group===group);
    return inventory.map(item=>{
      const unlocked=owns(item.id), blockers=unlocked?[]:requirements(item);
      const notes=blockers;
      const detail=item.detail || (item.group==='Customers'?'Joins the customer queue.':'Adds this recipe to future orders.');
      return '<article class="shop-card"><span class="shop-art" aria-hidden="true">'+item.art+'</span><div><h3>'+item.name+'</h3><p>'+detail+'</p>'+(notes.length?'<small>'+notes.join(' · ')+'</small>':'')+'</div><button data-buy="'+item.id+'" aria-label="'+(unlocked?'Unlocked ': 'Unlock ')+item.name+' for '+item.price+' coins" '+(unlocked||blockers.length?'disabled':'')+'>'+(unlocked?'✓ Owned':item.price+' coins')+'</button></article>';
    }).join('');
  }
  function paint(){
    dialog.querySelector('.shop-balance').textContent=current.coins+' coins';
    dialog.querySelector('.shop-stock').innerHTML=cards();
    dialog.querySelector('.shop-feedback').textContent=feedback;
    dialog.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(group===b.dataset.group)));
  }
  function buy(id){
    const item=[...stock,...places].find(i=>i.id===id);
    if(!item||owns(id)||requirements(item).length)return;
    current.coins-=item.price;
    current.owned.push(id);

    feedback=item.name+(item.group==='Locations'?' unlocked. Its furniture collection is now at Clover Market.' :' unlocked!');
    save();render();paint();
    dialog.querySelector('[data-group][aria-pressed="true"]').focus();
  }
  function init(){
    trigger=document.createElement('button');
    trigger.className='help shop-trigger';
    trigger.innerHTML='<i data-icon="store">'+icon('store')+'</i>Bakery shop';
    trigger.setAttribute('aria-haspopup','dialog');
    document.querySelector('#help').before(trigger);
    dialog=document.createElement('dialog'); dialog.className='bakery-shop';
    dialog.setAttribute('aria-labelledby','shop-title');
    dialog.innerHTML='<div class="shop-header"><span class="shop-emblem" aria-hidden="true">🛍️</span><h2 id="shop-title">Bakery shop</h2><button class="shop-close" aria-label="Close shop">×</button></div><div class="shop-summary">Your balance <strong class="shop-balance"></strong></div><div class="shop-tabs" aria-label="Shop departments" role="group">'+groups.map(g=>'<button data-group="'+g+'">'+g+'</button>').join('')+'</div><div class="shop-stock"></div><div class="shop-feedback" role="status"></div>';
    document.body.append(dialog);
    trigger.onclick=()=>{feedback='';paint();dialog.showModal();};
    dialog.querySelector('.shop-close').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{
      const department=e.target.closest('[data-group]'),product=e.target.closest('[data-buy]');
      if(department){group=department.dataset.group;feedback='';paint();}
      if(product)buy(product.dataset.buy);
    });
  }
  window.BakeryShop={render(state){
    current=state;
    if(!Array.isArray(current.owned))current.owned=[];
    if(!trigger)init();
    document.body.dataset.bakery=current.place||'original';
    const place=places.find(p=>p.id===current.place);
    if(place){const label=document.querySelector('.live-label');if(label)label.textContent=place.art+' '+place.name;}
    if(dialog.open)paint();
  }};
})();
