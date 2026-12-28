'use strict';
let department='streets',obstacles=[],lastHazardNotice=0,lastTick=0,terrainFrame=0;
const departments={streets:'Streets',animals:'Couriers',bakes:'Pastries'};
function shopInventory(){return department==='streets'?streets:department==='animals'?couriers:menu.filter(p=>p.price)}
function renderMarket(){
  const cards=shopInventory().map(item=>{
    const owned=owns(item),street=department==='streets',animal=department==='animals';
    const inUse=street?state.street===item.id:animal?state.courier===item.id:false;
    const src=street?item.art:animal?'courier-'+item.id+'.png':item.id+'.png';
    const canBuy=state.coins>=item.price;
    const caption=street?item.note:animal?'A playable delivery courier.':item.desc;
    const cast=street?neighborsByStreet[item.id]:[];
    const preview=street?`<div class="cast-preview">${cast.slice(0,3).map(n=>`<img src="${portrait(n)}" alt="${n.name}">`).join('')}<span>Meet ${cast[0].name}, ${cast[1].name} &amp; four more</span></div>`:'';
    const action=!owned?(canBuy?(street?'Unlock & visit · ':'Unlock · ')+item.price+' coins':item.price+' coins · '+(item.price-state.coins)+' to go'):street?(inUse?'Current street':'Visit street'):animal?(inUse?'Current courier':'Choose courier'):'Recipe unlocked';
    const disabled=owned?(inUse||(!street&&!animal)):!canBuy;
    return `<article class="shop-card frame ${street?'street-card':''}"><div class="shop-art"><img src="${src}" alt="${item.name}"></div><div class="shop-body"><h2>${item.name}</h2><p>${caption}</p>${preview}<button class="action" data-product="${item.id}" ${disabled?'disabled':''}>${action}</button></div></article>`;
  }).join('');
  $('#collection').innerHTML='<div class="shop-departments">'+Object.entries(departments).map(([id,label])=>`<button data-department="${id}" aria-pressed="${id===department}">${label}</button>`).join('')+'</div>'+(department==='bakes'?'<p class="shop-note">New recipes go into the next day’s bake and appear on delivery tickets.</p>':'')+'<div class="shop-grid">'+cards+'</div>';
}
function useProduct(id){
  const item=shopInventory().find(p=>p.id===id);
  if(!item || conversation)return;
  if(!owns(item)){
    if(state.coins<item.price)return;
    state.coins-=item.price;state.owned.push(id);
    if(department==='bakes')state.queuedRecipes.push(id);
    if(department==='streets'){visitStreet(id);return}
    save();render();notify(item.name+' unlocked'+(department==='bakes'?' for the next baking day.':'.'));
    return;
  }
  if(department==='streets'&&id!==state.street){
    visitStreet(id);
  }else if(department==='animals'&&state.courier!==id){
    state.courier=id;save();updateCourier();render();notify('You’re delivering as '+item.name+'.');
  }
}
function visitVenue(i){
  if(view!=='route'||conversation||$('#dialog').open)return;
  stopWalking();
  const place=venues[i];
  if(place.id==='library'){
    const street=currentStreet(),neighbors=streetNeighbors().map(n=>`<div class="almanac-person"><img src="${portrait(n)}" alt=""><span><b>No. ${n.number} · ${n.name}</b><small>${n.role} · Loves ${menu.find(p=>p.id===n.favorite).name.toLowerCase()}</small></span></div>`).join('');
    modal('<h2>The lane library</h2><p><b>Neighborhood almanac</b></p><p>'+street.name+' · '+street.note+'</p><div class="directory">'+neighbors+'</div><button class="action" id="got-it">Close the almanac</button>');
  }else{
    if(place.id==='grocery'){
      const produce=['lemons, cherries, and butter','pistachios, peaches, and honey','berries, cinnamon, and cream'][state.day%3];
      modal('<h2>Greenbasket Market</h2><p>Today’s bakery supply crate holds '+produce+'. The recipe stall has the next day’s specials.</p><button class="action" data-venue-shop="bakes">Browse the recipe stall</button>');
    }else{
      modal('<h2>Butterpost Bakery</h2><p>The recipe box is on the counter. The delivery club keeps its route passes here, too.</p><button class="action" data-venue-shop="bakes">Shop recipes</button> <button class="action" data-venue-shop="streets">Browse streets</button>');
    }
  }
}
const terrain={
  snow:{art:'snowbank',hint:'Snowbank ahead. Walk around its edge.'},
  farm:{art:'haycart',hint:'A hay cart is crossing. Go around or wait for a gap.'},
  sea:{art:'tidepool',hint:'High tide. Head up the beach or wait for the water to recede.'}
};
function dressStreet(){
  const street=currentStreet();
  $('.block-art.west').src=street.art;$('.block-art.east').src=street.east||street.art;
  $('.block-art.middle').src=street.id==='maple'?'market-lane.webp':street.id+'-market.webp';
  viewport.setAttribute('aria-label',street.name+'. Move with WASD or arrow keys. Press E to visit a nearby door.');
  $('.play-frame').setAttribute('aria-label','Walkable '+street.name);
  viewport.dataset.district=street.id;$('#page-title').textContent=street.name;
  clearStreetLine();
  for(const id of outings.keys())endOuting(id);
  populateStreet();
  const config=terrain[street.id];
  obstacles=config?[745,1390,2220,3830,4735,5335].map((x,i)=>({x,i,width:street.id==='sea'?260:178,height:street.id==='farm'?99:139,y:0,active:true})): [];
  $('#hazards').innerHTML=obstacles.map(o=>`<img alt="" src="${config.art}.png" style="left:${o.x/60}%;width:${o.width/60}%;height:${o.height/10}%">`).join('');
  obstacles.forEach((o,i)=>o.el=$('#hazards').children[i]);
  updateTerrain(performance.now());
  cancelAnimationFrame(terrainFrame);if(obstacles.length)terrainFrame=requestAnimationFrame(terrainTick);
}
function updateTerrain(now){
  obstacles.forEach(o=>{
    const t=now/1000+o.i*1.7;
    if(state.street==='snow'){o.y=o.i%2?920:787}
    if(state.street==='farm'){o.y=865+88*Math.sin(t*.85)}
    if(state.street==='sea'){
      const tide=(Math.sin(t*.95)+1)/2;
      o.height=20+tide*155;o.y=975-o.height/2;o.active=tide>.22;
      o.el.style.height=o.height/10+'%';o.el.style.opacity=.32+tide*.68;
    }
    o.el.style.top=o.y/10+'%';
  });
}
function terrainTick(t){
  if(!document.hidden&&view==='route'&&obstacles.length&&t-lastTick>55){lastTick=t;updateTerrain(t)}
  terrainFrame=requestAnimationFrame(terrainTick);
}
function blockingObstacle(x,y){
  for(const o of obstacles){
    if(!o.active)continue;
    const hit=(px,py)=>Math.abs(px-o.x)<o.width*.48 && Math.abs(py-o.y)<o.height*.44;
    // A moving cart or rising tide may reach a stationary courier. Let them step out.
    if(hit(x,y)&&!hit(state.x,state.y))return o;
  }
  return null;
}
function explainObstacle(){
  const now=performance.now();
  if(now-lastHazardNotice>2500||lastHazardNotice===0){lastHazardNotice=now;notify(terrain[state.street].hint)}
}
document.addEventListener('click',e=>{
  const stall=e.target.closest('[data-venue-shop]');
  if(stall){department=stall.dataset.venueShop;$('#dialog').close();showView('market');return}
  const tab=e.target.closest('[data-department]');if(tab){department=tab.dataset.department;renderMarket();return}
  const product=e.target.closest('[data-product]');if(product)useProduct(product.dataset.product);
});
// A second open game tab may spend coins or finish a ticket. Resume from its save.
window.addEventListener('storage',event=>{
  if(event.key!==storageKey||!event.newValue)return;
  positionDirty=false;stopWalking();state=read();
  if($('#dialog').open)$('#dialog').close();
  resetStreet();render();showView(view);
});
dressStreet();showView('route');
