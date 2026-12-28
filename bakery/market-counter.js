const BakeryMarketCounter=(()=>{
 const decorations=[
    {id:'bunting',name:'Pastel bunting',art:'🎏',price:25,group:'Decorations',detail:'Hang a strand of pastel pennants in your bakeries.'},
    {id:'seat',name:'Bistro seating',art:'🪑',price:70,group:'Decorations',detail:'Set out an extra seat for your guests.'},
    {id:'sign',name:'Chalkboard sign',art:'🪧',price:40,group:'Decorations',detail:'Put a chalkboard on the café floor.'},
    {id:'flowers',name:'Flower planters',art:'🌼',price:45,group:'Decorations',detail:'Plant a cluster of flowers in your bakeries.'},
    {id:'lanterns',name:'Fairy lanterns',art:'🏮',price:85,group:'Decorations',detail:'Hang glowing lanterns around the bakery.'},
    {id:'berryRug',name:'Strawberry rug',art:'🍓',price:35,group:'Decorations',detail:'A soft berry-shaped carpet with stitched seeds.'},
    {id:'ginghamRunner',name:'Gingham runner',art:'🧶',price:40,group:'Decorations',detail:'A long checked rug with rosy fringe.'},
    {id:'teaTable',name:'Scalloped tea table',art:'🫖',price:85,group:'Decorations',detail:'A little pink tea table set with a cup and flowers.'},
    {id:'booth',name:'Velvet booth',art:'🛋️',price:95,group:'Decorations',detail:'A button-tufted rose sofa for a cozy corner.'},
    {id:'bookshelf',name:'Recipe bookshelf',art:'📚',price:65,group:'Decorations',detail:'Two shelves of well-loved pastel cookbooks.'},
    {id:'cakeCart',name:'Daisy cake cart',art:'🍰',price:90,group:'Decorations',detail:'Display tiny cakes beneath a striped canopy.'},
    {id:'lemonTree',name:'Potted lemon tree',art:'🍋',price:55,group:'Decorations',detail:'A leafy lemon tree in a terracotta pot.'},
 ];
 decorations.push(...BakeryThemedDecor.items.map(item=>({...item,group:'Decorations'})));
 const groceries=Object.entries(BakeryPantry.goods).map(([id,g])=>({id,name:g.name,price:g.cost,group:'Ingredients'}));
 const catalog=[...groceries,...decorations];
 const shelves={produce:{name:'Fresh produce',items:['fruit']},pantry:{name:'Baking pantry',items:['flour']},dairy:{name:'Dairy case',items:['milk','butter']},decor:{name:'Home & décor',items:decorations.map(d=>d.id)}};
 let dialog,tab,destination,collection='all';
 const stocked=item=>!item.place||branches().includes(item.place);
 const basket=()=>state.marketBasket??={};
 const entries=()=>Object.entries(basket()).filter(([id,n])=>itemFor(id)&&stocked(itemFor(id))&&Number.isSafeInteger(n)&&n>0);
 const count=()=>entries().reduce((sum,[,n])=>sum+n,0);
 const itemFor=id=>catalog.find(item=>item.id===id);
 const total=()=>entries().reduce((sum,[id,n])=>sum+itemFor(id).price*n,0);
 const drawings={
   flour:'<path fill="#e9c9a4" d="M33 20h42l-3 10 7 44q-25 9-51 0l7-44z"/><path d="M34 26h39"/><rect x="34" y="37" width="40" height="28" rx="6" fill="#fff3d4"/><path d="M54 60V42m0 12q-10 0-9-9 9 2 9 9zm0-5q9 0 9-9-8 2-9 9z" fill="#dda85d"/>',
   butter:'<path d="m20 63 31-17 40 12-30 20z" fill="#e6d7f3"/><path d="m26 47 25-14 34 9-25 15z" fill="#ffed99"/><path d="m26 47 34 10v15L26 62z" fill="#f6cf71"/><path d="m60 57 25-15v15L60 72z" fill="#eebd65"/><path d="m37 46 14-7" stroke="#fff9c8"/>',
   milk:'<path d="m40 16 24 1 5 8 1 5-1 43-34 1-1-44z" fill="#fff9e9"/><path d="m40 16 24 1v6H40z" fill="#ecb3c0"/><path d="M35 31h35v30H35z" fill="#b7dcec"/><path d="M52 36q-13 15-3 18 14 3 3-18z" fill="#fff9e9"/>',
   fruit:'<path d="M38 51q-13-15 0-22 12-5 17 9 3-20 18-15 16 8 2 27z" fill="#e99195"/><path d="m34 30 5-6 5 7m22-7 5-7 4 7" fill="#96b88b"/><path d="m21 52 62-2-6 22-48 2z" fill="#cc9c72"/><path d="m22 56 58-2m-53 12 51-2" stroke="#f8d8a2"/><path d="M30 53q-3-11 4-13 10-3 13 11m7 0q0-15 10-16 12 1 11 15" fill="#e98999"/>'
 };
 function groceryArt(key){return '<svg aria-hidden="true" viewBox="0 0 108 90"><ellipse cx="54" cy="76" rx="33" ry="4" fill="#ccae982b"/><g stroke="#997a71" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+drawings[key]+'</g></svg>';}
 function mount(){
   dialog=document.createElement('dialog');dialog.className='market-counter';dialog.setAttribute('aria-labelledby','market-heading');
   dialog.innerHTML='<div class="market-awning"></div><div class="market-heading"><div><p>Clover Market</p><h2 id="market-heading">Shopping counter</h2></div><button type="button" data-market-back>Back to aisles</button></div><div class="market-workbench"><section class="market-tray"><h3 class="shelf-title">Pick something up</h3><label class="decor-collection" hidden>Collection <select aria-label="Decoration collection"></select></label><div class="market-grid"></div></section><section class="market-ticket"><h3>Your basket</h3><fieldset class="market-delivery" hidden><legend>Where should Pippa send your groceries?</legend><div class="market-branches"></div><div class="market-allocation"></div></fieldset><ul></ul><div class="market-total"></div><button class="market-pay">Check out</button><button class="market-earn" hidden>Help shelve groceries · earn 10 coins</button><p role="status" class="market-feedback"></p></section></div>';
   document.body.append(dialog);
   dialog.addEventListener('keydown',e=>{
     if(e.key.toLowerCase()==='e'&&!e.repeat&&tab==='checkout'&&!e.isComposing){
       e.preventDefault();e.stopPropagation();purchase();
     }
   });
   dialog.addEventListener('change',e=>{
     if(tab==='decor'&&e.target.matches('select')){collection=e.target.value;paint();return;}
     if(tab!=='checkout'||e.target.name!=='grocery-destination'||!validDestination(e.target.value))return;
     destination=e.target.value;paint();
     dialog.querySelector('input[value="'+destination+'"]')?.focus({preventScroll:true});
   });
   dialog.addEventListener('click',e=>{
     const b=e.target.closest('button');if(!b||b.disabled)return;
     if(b.hasAttribute('data-market-back')){dialog.close();return;}
     if(b.classList.contains('market-earn')){shelve(0);return;}
     if(b.classList.contains('market-pay')){purchase();return;}
     const id=b.dataset.add||b.dataset.remove;if(!itemFor(id))return;
     if(b.dataset.add&&(!shelves[tab]?.items.includes(id)||!stocked(itemFor(id))))return;
     const n=(basket()[id]||0)+(b.dataset.add?1:-1);
     if(n>0)basket()[id]=n;else delete basket()[id];
     save();render();paint(itemFor(id).name+(b.dataset.add?' added to your basket.':' removed from your basket.'));dialog.querySelector('[data-'+(b.dataset.add?'add':'remove')+'="'+id+'"]')?.focus({preventScroll:true});
   });
 }
 function validDestination(id){
   return id==='split'?branches().length>1:branches().includes(id);
 }
 function deliveryPlan(groceries,places){
   const rows=places.map(place=>({place,items:[]}));
   const next={...state.marketSplitNext};
   let start=Math.max(0,places.indexOf(next.start));
   for(const [id,packs] of groceries){
     const portions=packs*6,even=Math.floor(portions/places.length),remainder=portions%places.length;
     const previous=places.indexOf(next[id]);
     if(previous>=0)start=previous;
     for(const [i,row] of rows.entries()){
       const offset=(i-start+rows.length)%rows.length;
       row.items.push([id,even+(offset<remainder?1:0)]);
     }
     start=(start+remainder)%places.length;
     next[id]=places[start];
   }
   next.start=places[start];
   return {rows,next};
 }
 function portionList(items){
   return items.map(([id,n])=>n+(n===1?' portion of ':' portions of ')+itemFor(id).name.toLowerCase()).join(', ');
 }
 function deliveryChoices(groceryLines){
   const panel=dialog.querySelector('.market-delivery');
   panel.hidden=tab!=='checkout'||!groceryLines.length;
   if(panel.hidden){destination=null;return;}
   const locations=branches();
   if(!validDestination(destination))destination=null;
   panel.querySelector('.market-branches').innerHTML=locations.map(place=>{
     const stock=BakeryPantry.stock(state,place);
     const items=groceryLines.map(([id])=>{
       const n=stock[id];
       const status=n===0?'Out of stock':n<=3?'Low stock':'In stock';
       return '<small data-stock="'+(n===0?'out':n<=3?'low':'ok')+'">'+itemFor(id).name+' · '+status+' ('+n+')</small>';
     }).join('');
     return '<label class="market-branch"><input type="radio" name="grocery-destination" value="'+place+'"'+(place===destination?' checked':'')+'><span><strong>'+branchNames[place]+'</strong>'+items+'</span></label>';
   }).join('')+(locations.length>1?'<label class="market-branch market-split"><input type="radio" name="grocery-destination" value="split"'+(destination==='split'?' checked':'')+'><span><strong>Split across all '+locations.length+' bakeries</strong><small>Share each ingredient evenly.</small></span></label>':'');
   const allocation=panel.querySelector('.market-allocation');
   allocation.hidden=!destination;
   if(destination){
     const plan=deliveryPlan(groceryLines,destination==='split'?locations:[destination]);
     allocation.innerHTML='<b>Delivery portions</b>'+plan.rows.map(row=>'<p><strong>'+branchNames[row.place]+'</strong> · '+portionList(row.items)+'</p>').join('');
   }
 }
 function paint(message=''){
   const groceryLines=entries().filter(([id])=>itemFor(id).group==='Ingredients');
   deliveryChoices(groceryLines);
   const checkout=tab==='checkout';
   dialog.classList.toggle('at-register',checkout);
   dialog.querySelector('#market-heading').textContent=checkout?'Cashier checkout':shelves[tab].name;
   dialog.querySelector('.market-tray').hidden=checkout;
   const grid=dialog.querySelector('.market-grid');
   const collectionPicker=dialog.querySelector('.decor-collection');
   collectionPicker.hidden=tab!=='decor';
   if(tab==='decor'){
     const options=[['all','All collections'],['classic','Café classics'],...branches().map(place=>[place,branchNames[place]])];
     collectionPicker.querySelector('select').replaceChildren(...options.map(([value,label])=>new Option(label,value,false,value===collection)));
   }
   grid.innerHTML=(shelves[tab]?.items||[]).map(itemFor).filter(item=>stocked(item)&&(tab!=='decor'||collection==='all'||(item.place||'classic')===collection)).map(item=>{
     const decor=item.group==='Decorations';
     const stock=decor?BakeryRoom.inventory(state).filter(c=>c.key===item.id).length+' owned':BakeryPantry.stock(state,state.place)[item.id]+' at '+branchNames[state.place];
     const art=decor?'<canvas aria-hidden="true" width="144" height="84"></canvas>':groceryArt(item.id);
     return '<button type="button" class="market-product" data-add="'+item.id+'" aria-label="Add '+item.name+' to basket for '+item.price+' coins">'+art+'<strong>'+item.name+'</strong><small>'+(decor?(item.place?branchNames[item.place]+' · ':'')+stock:'6 portions · '+stock)+'</small><span>'+item.price+' coins <b aria-hidden="true">+</b></span></button>';
   }).join('');
   grid.querySelectorAll('canvas').forEach(canvas=>BakeryRoom.thumbnail(canvas,canvas.parentElement.dataset.add,state.place));
   const receipt=dialog.querySelector('.market-ticket ul');
   receipt.innerHTML=count()?entries().map(([id,n])=>'<li><span>'+n+' × '+itemFor(id).name+'</span><button data-remove="'+id+'" aria-label="Remove one '+itemFor(id).name+'">−</button></li>').join(''):'<li class="empty-basket">Your basket is empty. Pick something up from a shelf.</li>';
   const cost=total();
   dialog.querySelector('.market-total').textContent='Total · '+cost+' coins';
   const buy=dialog.querySelector('.market-pay');buy.hidden=!checkout;buy.disabled=!cost||cost>state.coins||(groceryLines.length>0&&!destination);
   buy.textContent=groceryLines.length&&destination?'Pay '+cost+' coins · '+(destination==='split'?'Split across all bakeries':'Deliver to '+branchNames[destination])+' · E':'Pay '+cost+' coins · E';
   dialog.querySelector('.market-earn').hidden=!checkout||state.coins>=10;
   dialog.querySelector('.market-feedback').textContent=message||(cost>state.coins?'You need '+(cost-state.coins)+' more coins.':(checkout&&groceryLines.length&&!destination?'Choose a bakery for this delivery.':checkout?'You have '+state.coins+' coins.':'Pay the animal cashier when you’re done.'));
 }
 function purchase(){
   if(tab!=='checkout'||!dialog?.open||!state.outside||!state.inMarket||!count()||total()>state.coins)return;
   const lines=entries(),groceries=lines.filter(([id])=>itemFor(id).group==='Ingredients');
   if(groceries.length&&!validDestination(destination))return;
   const split=destination==='split',paid=total();
   const plan=groceries.length?deliveryPlan(groceries,split?branches():[destination]):null;
   if(plan){
     for(const {place,items} of plan.rows){
       for(const [id,portions] of items)BakeryPantry.restock(state,place,id,portions);
     }
     if(split)state.marketSplitNext=plan.next;
   }
   const decor=lines.filter(([id])=>itemFor(id).group==='Decorations');
   for(const [id,n] of decor)for(let i=0;i<n;i++)BakeryRoom.addCopy(state,id).newInCollection=true;
   state.coins-=paid;state.marketBasket={};destination=null;save();render();
   const receipt=plan?plan.rows.map(row=>branchNames[row.place]+' received '+portionList(row.items)+'.'):[];
   paint(['Paid '+paid+' coins.',...receipt,decor.length?'Decorations are in your collection.':''].filter(Boolean).join('\n'));
 }
 function open(dept){
   if(!state.inMarket||!state.outside)return;
   if(!dialog)mount();
   if(dept!=='checkout'&&!shelves[dept])return;
   tab=dept;destination=null;collection='all';
   paint();dialog.showModal();
   if(tab==='checkout'&&!dialog.querySelector('.market-pay').disabled)dialog.querySelector('.market-pay').focus();
 }
 return {open,count,total,refresh:message=>{if(dialog?.open)paint(message);}};
})();
