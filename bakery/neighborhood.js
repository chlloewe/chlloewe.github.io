const BakeryPantry=(()=>{
 const goods={
   flour:{name:'Flour',icon:'🌾',start:12,cost:9},butter:{name:'Butter',icon:'🧈',start:10,cost:10},
   milk:{name:'Milk',icon:'🥛',start:9,cost:8},fruit:{name:'Fruit',icon:'🍓',start:7,cost:7}
 };
 function stock(state,id){
   state.pantries??={};
   return state.pantries[id]??=Object.fromEntries(Object.entries(goods).map(([key,g])=>[key,g.start]));
 }
 function ingredients(order){
   const keys=['flour','butter'];
   if(order.drink&&!['tea','peach','appleCider'].includes(order.drink))keys.push('milk');
   if(['berries','cherries'].includes(order.topping)||order.base==='strawberry'||order.drink==='strawberryShake')keys.push('fruit');
   return keys;
 }
 function needed(order,recipe){return [...new Set([...ingredients(order),...(recipe?ingredients(recipe):[])])];}
 function missing(state,id,order,recipe){return needed(order,recipe).filter(key=>stock(state,id)[key]<1);}
 function consume(state,id,order,recipe){
   if(missing(state,id,order,recipe).length)return false;
   const counts=stock(state,id);
   for(const key of needed(order,recipe)){
     if(--counts[key]===0){
       state.stockouts??={};state.stockouts[id]??={};
       state.stockouts[id][key]={day:state.day,time:Date.now()};
     }
   }
   return true;
 }
 function restock(state,id,key,portions){
   if(!goods[key]||!Number.isSafeInteger(portions)||portions<=0)return;
   stock(state,id)[key]+=portions;
   if(state.stockouts?.[id])delete state.stockouts[id][key];
 }
 function buy(state,id,key){
   const g=goods[key];if(!g||state.coins<g.cost)return false;
   restock(state,id,key,6);state.coins-=g.cost;
   return true;
 }
 return {goods,stock,missing,consume,buy,restock};
})();
