let stockNoticeSignature='',marketDestination=null;
function shortages(){
 return branches().flatMap(id=>Object.entries(state.stockouts?.[id]||{}).filter(([key])=>BakeryPantry.stock(state,id)[key]===0).map(([key,stamp])=>({id,key,stamp})));
}
function displayStockouts(force=false){
 const list=shortages(),box=$('#stock-popup');
 const sig=list.map(x=>x.id+x.key+x.stamp.time).join('/');
 if(!force&&sig===stockNoticeSignature)return;
 stockNoticeSignature=sig;
 box.hidden=!list.length;
 if(list.length)box.querySelector('p').textContent=list.map(x=>branchNames[x.id]+' ran out of '+BakeryPantry.goods[x.key].name.toLowerCase()+' on day '+x.stamp.day+' at '+new Date(x.stamp.time).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'.').join(' ')+' Buy supplies at the street supermarket.';
}
function groceryDialog(){
 const id=branches().includes(marketDestination)?marketDestination:state.place;
 const options=branches().map(key=>'<option value="'+key+'" '+(key===id?'selected':'')+'>'+branchNames[key]+'</option>').join('');
 const rows=Object.entries(BakeryPantry.goods).map(([key,g])=>'<li><span>'+g.icon+' '+g.name+' <small>('+BakeryPantry.stock(state,id)[key]+' left)</small></span></li>').join('');
 showModal('<h2 id="dialog-title">Bakery pantries</h2><p>Visit Clover Market to buy groceries.</p><label>Bakery <select id="grocery-branch">'+options+'</select></label><ul class="groceries">'+rows+'</ul>','Done',()=>modal.close());
 $('#grocery-branch').onchange=e=>{marketDestination=e.target.value;groceryDialog();};
}
function shelve(step){
 const list=['Milk','Flour','Fruit'],target=list[step];
 showModal('<h2 id="dialog-title">Help stock Clover Market</h2><p>Put the '+target.toLowerCase()+' on the matching shelf.</p><div class="market-shelves">'+['Flour','Fruit','Milk'].map(x=>'<button data-shelf="'+x+'">'+x+'</button>').join('')+'</div><p id="shelf-hint" role="status"></p>','Back to groceries',()=>modal.close());
 for(const b of document.querySelectorAll('[data-shelf]'))b.onclick=()=>{
   if(b.dataset.shelf!==target){$('#shelf-hint').textContent='Look for the '+target.toLowerCase()+' shelf.';return;}
   if(step<2)shelve(step+1);
   else{state.coins+=10;save();render();modal.close();BakeryMarketCounter.refresh('Thanks for stocking the shelves! You earned 10 coins.');}
 };
}
