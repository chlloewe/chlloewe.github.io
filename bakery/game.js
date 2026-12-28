'use strict';
const $ = selector => document.querySelector(selector);
const icons = {
 sun:'<circle cx="12" cy="12" r="4.5" fill="#f9d68c"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 coin:'<circle cx="12" cy="12" r="9" fill="#f6d889"/><circle cx="12" cy="12" r="6.8" fill="none" opacity=".55"/><path d="m12 8 1.1 2.4 2.6.4-1.9 1.8.5 2.6-2.3-1.2-2.3 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#f9e5a9" stroke-width="1.1"/>',
 sound:'<path d="M4 9h4l5-4v14l-5-4H4zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.1 1.9q-1.6 1.1-1.6 2.6m0 2.7v.1"/>',
 ticket:'<path d="M4 5h16v4a3 3 0 0 0 0 6v4H4v-4a3 3 0 0 0 0-6zM14 7v2m0 2v2m0 2v2"/>',
 whisk:'<path d="M8 15 3.8 20a1.5 1.5 0 0 0 2.3 1.9l4.1-5M8 15C4 9 14 1 19 4c5 3-1 15-9 13zM9 15c2-5 5-8 10-11m-9 12c4-2 7-6 9-12"/>',
 undo:'<path d="M4 10h9a6 6 0 1 1 0 12" transform="translate(0 -3)"/><path d="m8 3-4 4 4 4"/>',
 cloche:'<path d="M3 17a9 9 0 0 1 18 0zM2 20h20m-12-15h4m-2 0v3"/><path d="M7 14q1-3 4-4" opacity=".7"/>',
 hand:'<path d="M8 12V5a2 2 0 0 1 4 0v6-2a1.5 1.5 0 0 1 3 0v2a1.4 1.4 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v3q0 7-6 7h-2q-3 0-5-3l-4-6q-1-3 2-2l2 2z"/>',
 store:'<path d="M4 10v10h16V10M3 5h18l1 5q-2 4-5 0-2.5 4-5 0-2.5 4-5 0-3 4-5 0zM7 5l-1 5m6-5v5m5-5 1 5M7 15h4v5m3-6h3v3h-3z"/>',
 flame:'<path d="M13 2c1 6 6 6 5 11q2-1 2-3c5 8-3 13-9 11C4 20 3 14 7 8q0 4 3 4c-1-4 3-7 3-10z" fill="#f8cfae"/>',
 star:'<path d="m12 2.5 2.8 5.9 6.5 1-4.7 4.6 1.1 6.5-5.7-3.1-5.7 3.1 1.1-6.5-4.7-4.6 6.5-1z" fill="currentColor"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const categories={base:['vanilla','chocolate','strawberry','matcha'],frosting:['rose','cream','lilac','cocoa'],topping:['berries','cherries','bows','stars']};
const cakeUpgrades=["blueberry","lemon","pistachio","redvelvet","honey","earlGrey","apricot","ube","blackSesame","pandan","guava","chestnut","praline"];
const names={pandan:'Pandan chiffon',guava:'Pink guava',chestnut:'Roasted chestnut',praline:'Hazelnut praline',earlGrey:'Earl Grey',apricot:'Apricot almond',ube:'Violet ube',blackSesame:'Black sesame',pistachio:"Pistachio",redvelvet:"Red velvet",honey:"Honey",blueberry:'Blueberry',lemon:'Lemon',vanilla:'Vanilla',chocolate:'Chocolate',strawberry:'Strawberry',matcha:'Matcha',rose:'Rose',cream:'Vanilla cream',lilac:'Lilac',cocoa:'Cocoa',berries:'Strawberries',cherries:'Cherries',bows:'Sugar bows',stars:'Sugar stars'};
const fullName=(cat,key)=>names[key]+(cat==='base'?' sponge':cat==='frosting' && key!=='cream'?' frosting':'');
const guests=BakeryCharacters.guests;
const freshCake=()=>({base:'vanilla',frosting:'rose',topping:'berries'});
const storageKey='buttercup-bakery-save-v1';
const serviceCapacity=5;
const shiftGoal=day=>day+4;
const difficultyLevels={
 cozy:{name:'Cozy',percent:100,arrival:15,patience:120,repairCycle:137},
 steady:{name:'Steady',percent:75,arrival:12,patience:90,repairCycle:105},
 expert:{name:'Expert',percent:50,arrival:9,patience:60,repairCycle:77}
};
function newGame(){return {difficulty:'cozy',avatar:null,phase:"take",inKitchen:false,owned:[],place:"original",drink:null,dessert:null,day:1,index:0,coins:0,streak:0,perfects:0,earnings:0,cake:freshCake(),served:false,sound:false};}
function load(){
 try{const saved=JSON.parse(localStorage.getItem(storageKey));
 if(saved && Number.isInteger(saved.day)&&saved.day>0 && Number.isInteger(saved.index)&&saved.index>=0&&saved.index<shiftGoal(saved.day) && Object.entries(categories).every(([c,list])=>(list.includes(saved.cake?.[c]) || (c==="base" && cakeUpgrades.includes(saved.cake?.base) && saved.owned?.includes(saved.cake.base)))) && ['coins','streak','perfects','earnings'].every(k=>Number.isInteger(saved[k])&&saved[k]>=0))return {...newGame(),...saved};
 }catch{} return newGame();
}
let state=load(),active='base',history=[],audioCtx,enteringFromStreet=false,returningFromMarket=false,fromBuilding=null;
if(!Object.hasOwn(difficultyLevels,state.difficulty))state.difficulty='cozy';
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}}
const branchNames={original:'Buttercup Bakery',garden:'Garden Bakery',seaside:'Seaside Bakery',orchard:'Orchard Bakery',alpine:'Alpine Bakery'};
const shiftNumber=()=>(state.day-1)*(state.day+8)/2+state.index;
const branches=()=>Object.keys(branchNames).filter(id=>id==='original'||id===state.place||state.owned.includes(id));
const ticketFields=['errandConsidered','errandOffered','errandAccepted','serviceSlot','phase','ticket','cake','drink','dessert','clearedMishap','repair','mishapStep','serviceNumber'];
const serviceKeys=[...ticketFields,'pendingTickets','nextTicketNumber'];
BakeryRoom.inventory(state);
for(const worker of state.staff||[])worker.hiredAt??=worker.place;
state.serviceNumber??=state.ticket?.number??shiftNumber();
state.branchOrders??={};state.queues??={};state.decorByPlace??={};
BakeryEvents.migrate(state);
function queueFor(id){return state.queues[id]??={extra:0,seconds:0};}
const customerLimit=15, outdoorLineLimit=9;
function nextArrival(q,id){
 const number=q.arrivalNumber++;
 const key=guestAt(number+6+Object.keys(branchNames).indexOf(id)*3);
 return {id:id+'-arrival-'+number,key,name:guests[key].name};
}
function receiveArrival(q,id,capacity){
 const person=nextArrival(q,id);
 if(q.line.length>=capacity){
   BakeryMarketVisitors.divert(id,person);
   return;
 }
 q.line.push(person);q.extra++;
}
function guestLine(id){
 const q=queueFor(id),capacity=indoorSlots(id)+outdoorLineLimit;
 if(!q.line){
   q.line=[];q.arrivalNumber=0;
   const count=Math.max(0,q.extra)+2;
   q.extra-=Math.max(0,count-capacity);
   for(let n=0;n<Math.min(count,capacity);n++)q.line.push(nextArrival(q,id));
 }else if(q.line.length>capacity){
   q.extra-=q.line.length-capacity;
   q.line.length=capacity;
 }
 return q.line;
}
function indoorSlots(id){
 const q=queueFor(id);
 const branch=id===state.place?state:state.branchOrders[id];
 const tickets=branch?allTickets(branch).length:1;
 const present=id===state.place&&!state.outside&&!state.inKitchen?BakeryLobby.occupancy():null;
 // Carry the last observed number of diners to the street while this room is out of view.
 if(Number.isFinite(present))q.otherGuests=Math.max(0,present-tickets);
 return Math.max(0,customerLimit-tickets-(q.otherGuests??3));
}
function peopleOnStreet(){
 const place=state.place;
 return {line:guestLine(place).slice(indoorSlots(place)),workers:BakeryStaff.visitorsOnBreak(state,place,'street')};
}
function talkOnBreak(person,destination){
 if(!BakeryStaff.visitorsOnBreak(state,state.place,destination).some(w=>w.id===person.id))return;
 const plans={street:'I’m stretching my paws before I head back to the bakery.',library:'I’ve got one more chapter to read before I head back.',florist:'I’m picking out something for my windowsill.',market:'I’m choosing a snack for later.'};
 showModal('<canvas data-mini="'+person.key+'" aria-hidden="true"></canvas><h2 id="dialog-title"></h2><p>It’s not my shift yet! '+plans[destination]+'</p>','See you later',()=>modal.close());
 modal.querySelector('h2').textContent=person.name;
}

function locations(){
 return branches().map(id=>{
   const extra=queueFor(id).extra;
   const branch=id===state.place?state:state.branchOrders[id];
   const waiting=guestLine(id).length+(branch?allTickets(branch).filter(t=>t.phase==='take').length:1);
   return {id,name:branchNames[id],current:id===state.place,waiting,outside:Math.max(0,guestLine(id).length-indoorSlots(id)),angry:extra>=3};
 });
}
function travelTo(id){
 if(!state.avatar||state.served||id===state.place||!branches().includes(id)||document.querySelector('dialog[open]'))return;
 tickQueues();
 state.branchOrders[state.place]=Object.fromEntries(serviceKeys.filter(k=>state[k]!==undefined).map(k=>[k,state[k]]));
 const destination=state.branchOrders[id];
 const arriving=queueFor(id);arriving.extra=Math.max(0,arriving.extra);delete arriving.grace;
 if(popupBranches.includes(id))closeQueuePopup();
 for(const key of serviceKeys)delete state[key];
 Object.assign(state,destination||{phase:'take',cake:freshCake(),drink:null,dessert:null,serviceNumber:shiftNumber()+Object.keys(branchNames).indexOf(id)*7});
 delete state.branchOrders[id];
 state.place=id;delete state.streetPosition;delete state.visitingBuilding;fromBuilding=null;state.inMarket=false;state.outside=false;state.inKitchen=false;state.receipt=null;history=[];active='base';
 BakeryLobby.hide();save();render();announce('Arrived at '+branchNames[id]+'.');
}
function visitRepairKitchen(id){
 if(!state.avatar||state.served||document.querySelector('dialog[open]')||!branches().includes(id)||!BakeryEvents.pending(state,id))return;
 if(id!==state.place)travelTo(id);
 state.repairVisit=id;delete state.visitingBuilding;delete state.streetPosition;fromBuilding=null;state.outside=false;state.inMarket=false;state.inKitchen=true;save();render();window.scrollTo(0,0);
}
function syncKitchenDisasters(){BakeryEvents.notices(state,branchNames,visitRepairKitchen);}
function kitchenAlert(list){
 const alert=$('#kitchen-alert'),angry=list.filter(b=>b.angry&&!b.current);
 alert.hidden=!angry.length;
 const message=angry.length?'Customers are getting impatient at '+angry.map(b=>b.name+' ('+b.waiting+' waiting)').join(', ')+'.':'';
 if(alert.textContent!==message)alert.textContent=message;
}
let popupBranches=[];
function closeQueuePopup(){popupBranches=[];$('#queue-popup').hidden=true;}
$('#queue-popup .dismiss').addEventListener('click',closeQueuePopup);
$('#queue-popup .visit').addEventListener('click',()=>{if(popupBranches[0])travelTo(popupBranches[0]);});
function queuePopup(ids,departures){
 const box=$('#queue-popup');popupBranches=ids;box.dataset.warning=String(!departures);
 const names=ids.map(id=>branchNames[id]).join(', ');
 box.querySelector('strong').textContent=departures?'Guests left the line':'Your guests are getting impatient';
 box.querySelector('p').textContent=departures?departures+' guests left while waiting at '+names+'.':names+' needs service. Some guests will leave after '+difficultyLevels[state.difficulty].patience+' seconds unless you visit or a worker serves them.';
 box.querySelector('.visit').textContent='Visit '+branchNames[ids[0]];box.hidden=false;
}
function newBranchOrder(id){
 return {phase:'take',cake:freshCake(),drink:null,dessert:null,serviceNumber:shiftNumber()+Object.keys(branchNames).indexOf(id)*7};
}
function prepareTicket(branch,ticket){
 branch.cake={base:ticket.base,frosting:ticket.frosting,topping:ticket.topping};
 branch.drink=ticket.drink;branch.dessert=ticket.dessert;branch.phase='deliver';
}
function ticketSnapshot(record){
 return Object.fromEntries(ticketFields.filter(k=>record[k]!==undefined).map(k=>[k,record[k]]));
}
function applyTicket(branch,record){
 for(const key of ticketFields)delete branch[key];
 Object.assign(branch,record);
 if(branch===state)history=[];
}
function allTickets(branch){return [branch,...(branch.pendingTickets||[])];}
function orderedTickets(branch){return allTickets(branch).sort((a,b)=>a.serviceNumber-b.serviceNumber);}
function freshTicket(n,id){
 const ticket=makeTicket(n,id),next=guestLine(id).shift();
 if(next){ticket.guest=next.key;ticket.queueId=next.id;}
 return {serviceNumber:n,ticket,cake:freshCake(),phase:'take',drink:null,dessert:null};
}
function admit(branch,id,team,limit){
 branch.ticket??=makeTicket(branch.serviceNumber,id);
 branch.pendingTickets??=[];
 const records=allTickets(branch);
 const servers=Math.max(1,team.filter(w=>w.role==='take').length);
 let waiting=records.filter(t=>t.phase==='take').length;
 const slots=new Set();
 for(const t of records){
   let slot=t.serviceSlot??t.serviceNumber%serviceCapacity;
   while(slots.has(slot))slot=(slot+1)%serviceCapacity;
   t.serviceSlot=slot;slots.add(slot);
 }
 let number=branch.nextTicketNumber??Math.max(...records.map(t=>t.serviceNumber))+1;
 while(slots.size<Math.min(serviceCapacity,limit)&&waiting<servers){
   while(slots.has(number%serviceCapacity))number++;
   branch.pendingTickets.push({...freshTicket(number,id),serviceSlot:number%serviceCapacity});slots.add(number%serviceCapacity);number++;waiting++;
 }
 branch.nextTicketNumber=number;
 registerErrands(branch,id);
}
function selectTicket(number){
 if(number===state.serviceNumber)return true;
 const i=state.pendingTickets?.findIndex(t=>t.serviceNumber===number)??-1;
 if(i<0||state.served)return false;
 const other=state.pendingTickets[i];state.pendingTickets[i]=ticketSnapshot(state);applyTicket(state,other);
 return true;
}
function removeTicket(branch,number,id){
 if(branch.serviceNumber!==number){
   branch.pendingTickets=branch.pendingTickets.filter(t=>t.serviceNumber!==number);return;
 }
 const oldest=(branch.pendingTickets||[]).sort((a,b)=>a.serviceNumber-b.serviceNumber).shift();
 if(oldest){applyTicket(branch,oldest);return;}
 const n=branch.nextTicketNumber??number+1;applyTicket(branch,freshTicket(n,id));branch.nextTicketNumber=n+1;
}
function tasksFor(branch,id,team,limit){
 if(limit<=0||!team.length)return [];
 const records=orderedTickets(branch).filter(record=>!(branch===state&&state.inKitchen&&record===state&&record.phase==='bake')).filter(record=>record.phase!=='bake'||(!BakeryEvents.pending(state,id)&&!BakeryPantry.missing(state,id,record.ticket).length));
 const accepted=records.filter(t=>t.phase!=='take');
 const available=new Set([...accepted,...records.filter(t=>t.phase==='take').slice(0,Math.max(0,limit-accepted.length))]);
 // Reserve existing trips first so switching the selected ticket cannot redirect a worker mid-route.
 const assigned=[],busy=new Set(),claimed=new Set();
 function assign(w,t){
   assigned.push({role:t.phase,workerId:w.id,slot:t.serviceSlot,number:t.serviceNumber,guestKey:t.ticket.guest,token:[id,t.serviceNumber,t.phase,w.id].join('/')});
   busy.add(w.id);claimed.add(t.serviceNumber);
 }
 for(const w of team){
   const t=records.find(t=>available.has(t)&&w.role===t.phase&&w.motion.token===[id,t.serviceNumber,t.phase,w.id].join('/'));
   if(t&&!claimed.has(t.serviceNumber))assign(w,t);
 }
 for(const t of available){
   const w=team.find(w=>!w.closing&&w.role===t.phase&&!busy.has(w.id));
   if(w&&!claimed.has(t.serviceNumber))assign(w,t);
 }
 return assigned;
}
function orderPayout(matches,perfect,id,ticket,withStreak){
 const equipment=perfect?BakeryEquipment.bonus(state,id,ticket):0;
 const streak=perfect&&withStreak?Math.min(state.streak,3)*5:0;
 const base=10*matches+locationBonus(id)+equipment+streak;
 return Math.floor(base*difficultyLevels[state.difficulty].percent/100);
}
function evaluateOrder(record,id,withStreak){
 const ticket=record.ticket,extra=BakeryMenu.score(ticket,record);
 const matches=Object.keys(categories).filter(k=>record.cake[k]===ticket[k]).length+extra.matched;
 const perfect=matches===3+extra.total;
 return {perfect,reward:orderPayout(matches,perfect,id,ticket,withStreak)};
}
function payDelivery(record,id,local){
 const {perfect,reward}=evaluateOrder(record,id,local),q=queueFor(id);
 state.coins+=reward;state.earnings+=reward;q.extra=local?Math.max(0,q.extra-1):q.extra-1;
 if(local){state.streak=perfect?state.streak+1:0;if(perfect)state.perfects++;}
 if(q.extra>=3&&q.grace!=null)q.grace=0;else delete q.grace;
 if(popupBranches.includes(id))closeQueuePopup();
 return reward;
}
function completeStaffJob(branch,id,task){
 const t=allTickets(branch).find(t=>t.serviceNumber===task.number&&t.phase===task.role);
 if(!t)return false;
 if(task.role==='take')t.phase='bake';
 else if(task.role==='bake'){
   if(BakeryEvents.pending(state,id))return false;
   if(BakeryEvents.begin(state,id,t)){
     save();syncKitchenDisasters();
     if(id===state.place&&!state.outside)render();
     return false;
   }
   if(!BakeryPantry.consume(state,id,t.ticket))return false;
   prepareTicket(t,t.ticket);displayStockouts();
 }
 else{
   const reward=payDelivery(t,id,branch===state),q=queueFor(id);q.staffServed=(q.staffServed||0)+1;
   state.lastStaffSale={place:id,coins:reward};
   if(branch===state){
     if(state.index+1>=shiftGoal(state.day)){state.day++;state.index=0;state.perfects=0;state.earnings=0;}else state.index++;
     announce(guests[t.ticket.guest].name+' received the order. Earned '+reward+' coins.');
   }
   removeTicket(branch,task.number,id);
 }
 return true;
}
function floorJobs(){
 if(!state.avatar||state.served)return [];
 return tasksFor(state,state.place,BakeryStaff.at(state,state.place),serviceCapacity);
}
function finishFloorTask(token){
 const job=floorJobs().find(t=>t.token===token);
 if(!job||state.inKitchen||state.outside||document.querySelector('dialog[open]'))return;
 if(completeStaffJob(state,state.place,job)){save();render();}
}
function workerService(id){
 const local=id===state.place;
 if(local&&(state.served||document.querySelector('dialog[open]:not(.mishap)')))return null;
 const accepted=state.branchOrders[id] ? allTickets(state.branchOrders[id]).filter(t=>t.phase!=='take').length : 0;
 const limit=local?serviceCapacity:Math.max(accepted,queueFor(id).extra+2,0);
 if(!limit)return null;
 const branch=local?state:(state.branchOrders[id]??=newBranchOrder(id));
 const team=BakeryStaff.at(state,id);
 admit(branch,id,team,limit);
 const tasks=tasksFor(branch,id,team,limit);
 return {number:branch.serviceNumber,tasks,complete(token){
   const task=tasks.find(t=>t.token===token);
   if(!task||(!local&&state.branchOrders[id]!==branch))return;
   if(completeStaffJob(branch,id,task)&&local){save();render();}
 }};
}
function advanceQueues(seconds){
 if(!state.avatar||seconds<=0)return;
 const level=difficultyLevels[state.difficulty];
 const unattended=branches().filter(id=>id!==state.place);
 const beforeCoins=state.coins,allPlaces=branches(),counts=allPlaces.map(id=>queueFor(id).extra);
 const visibleShoppingDistrict=state.outside&&!state.visitingBuilding?state.place:null;
 BakeryMarketVisitors.advanceBackground(seconds,visibleShoppingDistrict);
 for(const id of allPlaces){
   const q=queueFor(id);guestLine(id);q.seconds+=seconds;
   const capacity=indoorSlots(id)+outdoorLineLimit;
   while(q.seconds>=level.arrival){
     receiveArrival(q,id,capacity);
     q.seconds-=level.arrival;
   }
 }
 const signature=()=>BakeryStaff.crew(state,state.place).map(w=>[w.id,w.role,w.off?'off':w.closing?'closing':'on'].join(':')).join(',');
 const prior=lastDutySignature;
 BakeryStaff.clock(state,seconds);
 const dirty=BakeryStaff.tick(state,seconds,(state.inKitchen||state.outside)?[...unattended,state.place]:unattended,workerService);
 const firstWarnings=[],departed=[];let losses=0;
 for(const id of unattended){
   const q=queueFor(id);
   if(q.extra<3){delete q.grace;continue;}
   if(q.grace==null){
     if(!document.querySelector('dialog[open]')){firstWarnings.push(id);q.grace=0;}
   }else{
     q.grace+=seconds;
     if(q.grace>=level.patience){
       const count=Math.min(3,q.extra,q.line.length);q.line.splice(-count,count);q.extra-=count;q.left=(q.left||0)+count;losses+=count;departed.push(id);
       if(q.extra>=3)q.grace=0;else delete q.grace;
     }
   }
 }
 if(firstWarnings.length)queuePopup(firstWarnings,0);
 if(departed.length)queuePopup(departed,losses);
 const changed=counts.some((n,i)=>n!==queueFor(allPlaces[i]).extra);
 if(changed||firstWarnings.length||losses){
   const list=locations();kitchenAlert(list);
 }
 if(!state.outside&&!state.inKitchen&&!state.served){
   BakeryLobby.traffic(locations(),Math.max(0,queueFor(state.place).extra),guestLine(state.place).slice(0,indoorSlots(state.place)));
 }
 if(state.coins!==beforeCoins){$('#coins').textContent=state.coins;$('.coins').setAttribute('aria-label',state.coins+' coins');}
 lastDutySignature=signature();
 if(prior!==lastDutySignature&&!state.inKitchen&&!state.outside&&!state.served)render();
 if(dirty||changed||firstWarnings.length||losses||state.staff?.length)save();
}
let lastTick=Date.now(),lastDutySignature="";
function tickQueues(){
 const now=Date.now(),elapsed=Math.min(5,(now-lastTick)/1000);lastTick=now;
 if(expireOffers(now)){save();render();}
 if(!document.hidden)advanceQueues(elapsed);
}
setInterval(tickQueues,1000);
document.addEventListener('visibilitychange',()=>{lastTick=Date.now();if(document.hidden)save();else if(expireOffers()){save();render();}});
window.addEventListener('pagehide',save);
const openingOrders=[
 ['miso','strawberry','rose','berries'],['pip','matcha','cream','bows'],['bean','chocolate','cocoa','cherries'],['mochi','vanilla','lilac','stars'],['miso','chocolate','rose','bows']
];
function available(category){
 return category==='base'?[...categories.base,...state.owned.filter(key=>cakeUpgrades.includes(key))]:categories[category];
}
function guestAt(n){return BakeryCharacters.guestAt(n,state.owned);}
function makeTicket(n,place=state.place){
 let seed=(n*48271+151)>>>0;
 const pick=list=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return list[Math.floor(seed/4294967296*list.length)];};
 const first=openingOrders[n];
 let [guest,base,frosting,topping]=first||[pick(['pip','bean','miso','mochi']),pick(categories.base),pick(categories.frosting),pick(categories.topping)];
 guest=guestAt(n);
 const sponges=state.owned.filter(k=>cakeUpgrades.includes(k));
 if(sponges.length && n%2===1)base=sponges[Math.floor(n/2)%sponges.length];
 const extras=BakeryMenu.extras(Math.floor(n/5)+1,n%5,state.owned,state,place);
 return {number:n,guest,base,frosting,topping,...extras};
}
function order(){
 if(state.ticket?.number===state.serviceNumber)return state.ticket;
 state.ticket=makeTicket(state.serviceNumber);save();return state.ticket;
}
function locationBonus(id=state.place){return ({garden:5,seaside:12,orchard:18,alpine:25})[id]||0;}
function tone(notes=[420],duration=.09){
 if(!state.sound)return;
 try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();void audioCtx.resume().catch(()=>{});
 notes.forEach((hz,i)=>{const t=audioCtx.currentTime+i*.11,osc=audioCtx.createOscillator(),amp=audioCtx.createGain();osc.type='sine';osc.frequency.value=hz;amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.06,t+.01);amp.gain.exponentialRampToValueAtTime(.001,t+duration);osc.connect(amp);amp.connect(audioCtx.destination);osc.start(t);osc.stop(t+duration+.02);});
 }catch{}
}
function announce(msg){$('#announce').textContent=msg;}
function drawAll(){
 document.querySelectorAll('canvas[data-mini]').forEach(canvas=>window.drawMini(canvas,canvas.dataset.mini));
 const canvas=$('#studio');window.drawStudio(canvas,state.cake,state.place,state.equipment?.[state.place]);
 canvas.setAttribute('aria-label','Your cake with '+Object.entries(state.cake).map(([cat,key])=>fullName(cat,key).toLowerCase()).join(', '));
}
function renderChoices(){
 document.querySelectorAll('[data-cat]').forEach(button=>{const selected=active===button.dataset.cat;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;button.setAttribute('aria-controls','choices');});
 $('#choices').setAttribute('aria-labelledby',active+'-tab');
 $('#choices').innerHTML=available(active).map(key=>'<button class="choice" data-choice="'+key+'" aria-pressed="'+(state.cake[active]===key)+'"><span class="check" aria-hidden="true">✓</span><canvas aria-hidden="true" data-mini="'+key+'"></canvas><span>'+names[key]+'</span></button>').join('');
 $('#undo').disabled=!history.length||state.served;drawAll();
}
function updateSound(){const b=$('#sound');b.innerHTML=icon(state.sound?'sound':'mute');b.setAttribute('aria-label',state.sound?'Turn sound off':'Turn sound on');b.setAttribute('aria-pressed',state.sound);}
function render(){
 const team=BakeryStaff.at(state,state.place);
 if(!state.served)admit(state,state.place,team,serviceCapacity);
 const ticket=order(),guest=guests[ticket.guest];
 $('#day').textContent='Day '+state.day;$('#coins').textContent=state.coins;$('.coins').setAttribute('aria-label',state.coins+' coins');
 $('#customer-name').textContent=guest.name;$('#portrait').dataset.mini=ticket.guest;$('#portrait').setAttribute('aria-label',guest.name+' the '+guest.species);
 $('#ticket-number').textContent='Nº '+String(state.serviceNumber+1).padStart(3,'0');
 const ask=Object.keys(categories).map(c=>fullName(c,ticket[c]).toLowerCase());
 $('#quote').textContent='“'+guest.line+' '+ask[0][0].toUpperCase()+ask[0].slice(1)+', '+ask[1]+', and '+ask[2]+'.”';
 $('#requests').innerHTML=Object.keys(categories).map(c=>'<li><canvas aria-hidden="true" data-mini="'+ticket[c]+'"></canvas>'+fullName(c,ticket[c])+'</li>').join('');
 $('#reward').textContent='+'+orderPayout(3+BakeryMenu.score(ticket,state).total,true,state.place,ticket,true);
 $('#difficulty').textContent='Difficulty · '+difficultyLevels[state.difficulty].name;
 const count=state.index+(state.served?1:0);
 $('#day-goal').textContent=count+' / '+shiftGoal(state.day)+' served';
 $('#shift-status').textContent=count+' of '+shiftGoal(state.day)+' orders served';$('#streak').textContent=state.streak+' streak';
 $('#progress').style.setProperty('--shift-progress',(100*count/shiftGoal(state.day))+'%');
 updateSound();BakeryShop.render(state);syncNotebook();displayStockouts();syncKitchenDisasters();
 if(state.outside&&state.avatar){
   BakeryLobby.hide();
   if(BakeryVillageRoom.names[state.visitingBuilding]){
     BakeryStreet.hide();BakeryMarketRoom.hide();
     BakeryVillageRoom.show(state.visitingBuilding,state.avatar,()=>{
       fromBuilding=state.visitingBuilding;delete state.visitingBuilding;save();render();
     },{workers:()=>BakeryStaff.visitorsOnBreak(state,state.place,state.visitingBuilding),onTalk:w=>talkOnBreak(w,state.visitingBuilding)});
     return;
   }
   BakeryVillageRoom.hide();
   if(state.inMarket){
     BakeryStreet.hide();
     BakeryMarketRoom.show({state,breakWorkers:()=>BakeryStaff.visitorsOnBreak(state,state.place,'market'),onBreakTalk:w=>talkOnBreak(w,'market'),basketCount:BakeryMarketCounter.count(),basketTotal:BakeryMarketCounter.total(),onShop:tab=>BakeryMarketCounter.open(tab),onExit:()=>{
       state.inMarket=false;returningFromMarket=true;save();render();announce('Back on Buttercup Lane.');
     }});
     return;
   }
   BakeryMarketRoom.hide();
   BakeryStreet.show({state,streetPeople:peopleOnStreet,onBreakTalk:w=>talkOnBreak(w,'street'),fromBuilding,streetPosition:state.streetPosition,fromMarket:returningFromMarket,
     onStreetPosition:position=>{state.streetPosition=position;save();},
     onBuilding:id=>{
       if(!BakeryVillageRoom.names[id])return;
       state.visitingBuilding=id;save();render();announce('Entered '+BakeryVillageRoom.names[id]+'.');
     },branchName:branchNames[state.place],onMarket:()=>{
     state.inMarket=true;save();render();announce('Entered Clover Market.');
   },onTalk:BakeryConversation.open,onLandmark:visitLandmark,onReturn:()=>{
     state.outside=false;enteringFromStreet=true;save();render();announce('Back inside '+branchNames[state.place]+'.');
   }});
   returningFromMarket=false;fromBuilding=null;return;
 }
 BakeryVillageRoom.hide();BakeryMarketRoom.hide();BakeryStreet.hide();
 if(state.inKitchen && state.avatar && !state.served){
   BakeryLobby.hide();
   const baking=state.phase==='bake';
   document.querySelector('main').classList.toggle('idle-kitchen',!baking);
   $('#kitchen-location').textContent=branchNames[state.place];
   $('#kitchen-notice').hidden=baking;
   $('#kitchen-notice').textContent=state.phase==='deliver'?'Your order is packed. Return to the café floor to deliver it.':'The counter is ready. Take a customer’s order on the café floor to start baking.';
   const missingStock=baking?BakeryPantry.missing(state,state.place,ticket):[];
   if(missingStock.length){$('#kitchen-notice').hidden=false;$('#kitchen-notice').textContent='Restock '+missingStock.map(k=>BakeryPantry.goods[k].name.toLowerCase()).join(' and ')+' at Clover Market before packing this order.';}
   const select=$('#kitchen-tickets'),bakes=orderedTickets(state).filter(t=>t.phase==='bake');
   select.replaceChildren(...bakes.map(t=>new Option(guests[t.ticket.guest].name,t.serviceNumber,false,t===state)));
   if(!baking&&bakes.length)select.prepend(new Option('Choose an order','',true,true));
   select.parentElement.hidden=bakes.length<(baking?2:1);
   BakeryEquipment.render(state,()=>{save();render();});
   kitchenAlert(locations());renderChoices();BakeryMenu.render(ticket,state);BakeryEvents.render(state);
 }else{
   const waitingGuest=guestAt(state.nextTicketNumber??ticket.number+1);
   BakeryLobby.show({state,indoorQueue:guestLine(state.place).slice(0,indoorSlots(state.place)),questFor,questVisitors:questVisitors(),enteringFromStreet,guest:ticket.guest,guestName:guest.name,waitingGuest,waitingName:guests[waitingGuest].name,
     orderNumber:ticket.number,orderSummary:state.phase==='take'?'':requestItems(ticket).join(' · '),
     serviceSlot:state.serviceSlot,bakeSpeed:1/BakeryEquipment.bakeDuration(state,state.place,1),placements:BakeryRoom.placements(state,state.place),workers:BakeryStaff.crew(state,state.place),workerTasks:floorJobs(),onWorkerDone:finishFloorTask,
     serviceTickets:orderedTickets(state).map(t=>({number:t.serviceNumber,queueId:t.ticket.queueId,slot:t.serviceSlot,guest:t.ticket.guest,guestName:guests[t.ticket.guest].name,phase:t.phase,selected:t===state,orderSummary:t.phase==='take'?'':requestItems(t.ticket).join(' · ')})),
     onSelectTicket:n=>{if(!document.querySelector('dialog[open]')&&selectTicket(n)){save();render();}},
     onStaff:()=>BakeryStaff.open(state,()=>{save();render();}),
     onDecor:(id,position)=>{if(BakeryRoom.placeCopy(state,id,state.place,position)){save();render();}},
     locations:locations(),crowd:queueFor(state.place).extra,onTravel:travelTo,phase:state.phase,onAction:floorAction,onAvatar:key=>{state.avatar=key;save();render();}});
   enteringFromStreet=false;window.drawMini(document.querySelector('.brand canvas'),'logo');
 }
}
function requestItems(ticket){
 return [...Object.keys(categories).map(key=>fullName(key,ticket[key])),...[ticket.drink,ticket.dessert].filter(Boolean).map(key=>BakeryMenu.names[key])];
}
function floorAction(target,number,skipQuest=false){
 if(!state.avatar || state.served || state.inKitchen || document.querySelector('dialog[open]'))return;
 if(target==='street'){
   delete state.streetPosition;delete state.visitingBuilding;state.outside=true;save();render();window.scrollTo(0,0);return;
 }
 if(target==='guest'&&!skipQuest&&acceptedFor(number)){talkAboutFavor(number);return;}
 if(target==='guest'&&!skipQuest&&pendingOffer(number)){offerErrand(number);return;}
 if(target==='guest'&&number!=null&&!selectTicket(number))return;
 if(target==='kitchen'&&state.phase!=='bake'){
   const next=orderedTickets(state).find(t=>t.phase==='bake');if(next)selectTicket(next.serviceNumber);
 }
 const ticket=order(),guest=guests[ticket.guest];
 if(state.phase==='take' && target==='guest'){
   state.phase='bake';save();render();
   showModal('<canvas data-mini="'+ticket.guest+'" aria-hidden="true"></canvas><h2 id="dialog-title">'+guest.name+'’s order</h2><p>“'+guest.line+'”</p><ul class="result-lines">'+requestItems(ticket).map(x=>'<li>'+x+'</li>').join('')+'</ul>','Got the ticket',()=>modal.close());
 }else if(target==='kitchen'){
   state.inKitchen=true;save();render();window.scrollTo(0,0);announce('Entered the kitchen.');
 }else if(state.phase==='deliver' && target==='guest'){
   deliverOrder();
 }
}
$('#kitchen-tickets').addEventListener('change',e=>{if(selectTicket(Number(e.target.value))){save();render();}});
$('#leave-kitchen').addEventListener('click',()=>{
 if(!state.inKitchen||document.querySelector('dialog[open]'))return;
 state.inKitchen=false;save();render();window.scrollTo(0,0);
});
function changeTab(category){active=category;renderChoices();}
document.querySelector('.tabs').addEventListener('click',e=>{const tab=e.target.closest('[data-cat]');if(tab)changeTab(tab.dataset.cat);});
document.querySelector('.tabs').addEventListener('keydown',e=>{
 const keys=Object.keys(categories);let pos=keys.indexOf(active);
 if(e.key==='ArrowRight')pos=(pos+1)%3;else if(e.key==='ArrowLeft')pos=(pos+2)%3;else if(e.key==='Home')pos=0;else if(e.key==='End')pos=2;else return;
 e.preventDefault();changeTab(keys[pos]);$('#'+active+'-tab').focus();
});
$('#choices').addEventListener('click',e=>{
 const b=e.target.closest('[data-choice]');if(!b||state.served)return;const k=b.dataset.choice;
 if(state.cake[active]===k)return;
 history.push({...state.cake});state.cake={...state.cake,[active]:k};save();tone([400+categories[active].indexOf(k)*65]);renderChoices();
 document.querySelector('[data-choice="'+k+'"]').focus({preventScroll:true});announce(fullName(active,k)+' added.');
});
$('#undo').addEventListener('click',()=>{
 if(!history.length||state.served)return;const last=history.pop();active=Object.keys(categories).find(c=>last[c]!==state.cake[c])||active;state.cake=last;save();renderChoices();tone([330]);announce('Last change undone.');
});
$('#sound').addEventListener('click',()=>{state.sound=!state.sound;save();updateSound();tone([392,523]);});
const modal=$('#modal');
function showModal(content,action,callback){
 $('#modal-body').innerHTML=content+'<button id="dialog-action">'+action+'</button>';
 if(!modal.open)modal.showModal();$('#dialog-action').focus();
 const art=modal.querySelector('[data-mini]');if(art)window.drawMini(art,art.dataset.mini);
 modal.setAttribute('aria-labelledby','dialog-title');$('#dialog-action').onclick=callback;
}
function switchDifficulty(id){
 const previous=difficultyLevels[state.difficulty],next=difficultyLevels[id];
 for(const q of Object.values(state.queues)){
   q.seconds=q.seconds/previous.arrival*next.arrival;
   if(q.grace!=null)q.grace=q.grace/previous.patience*next.patience;
 }
 state.difficulty=id;
 if(popupBranches.length&&$('#queue-popup').dataset.warning==='true')queuePopup(popupBranches,0);
 save();
}
$('#difficulty').addEventListener('click',()=>{
 const options=Object.entries(difficultyLevels).map(([id,level])=>
   '<button type="button" class="difficulty-choice" data-level="'+id+'" aria-pressed="'+(state.difficulty===id)+'"><strong>'+level.name+'</strong><span>'+level.percent+'% order pay</span><span>Arrival every '+level.arrival+'s · '+level.patience+'s queue patience</span><span>Kitchen mishap about every '+Math.round(level.repairCycle/7)+' orders</span></button>'
 ).join('');
 showModal('<h2 id="dialog-title">Bakery difficulty</h2><p>Choose the pace for all your bakeries. Queue patience starts when an unattended bakery sends a warning.</p><div class="difficulty-options">'+options+'</div>','Back to the bakery',()=>modal.close());
 modal.querySelectorAll('[data-level]').forEach(button=>{button.onclick=()=>{
   switchDifficulty(button.dataset.level);modal.close();render();
   announce(difficultyLevels[state.difficulty].name+' difficulty selected.');
 };});
});
$('#help').addEventListener('click',()=>showModal('<canvas data-mini="logo" aria-hidden="true"></canvas><h2 id="dialog-title">How to bake</h2><ol><li>Read your customer’s order ticket.</li><li>Pick a sponge, frosting, and topping in the ingredient tray. Check your cake as you go.</li><li>Prepare the drink and any dessert on the ticket, then pack the order and walk it back to your customer. Before difficulty adjustments, each match earns 10 coins and a perfect streak earns up to 15 extra.</li></ol><p>Serve five customers on day one. Each new shift adds one more order.</p><p><strong>Animal favors.</strong> Talk to a guest with a speech bubble, do the activity at their street landmark, then return to that guest and press E to collect your reward.</p><p><strong>Kitchen disasters.</strong> Check the bakery named in the alert. Its bakers can start again when you finish the repair.</p>','Let’s bake',()=>modal.close()));
modal.addEventListener('cancel',e=>{if(state.served)e.preventDefault();});
function matches(){const ticket=order();return Object.keys(categories).filter(c=>state.cake[c]===ticket[c]).length;}
function showResult(){
 const ticket=order(),extra=BakeryMenu.score(ticket,state),total=3+extra.total,n=matches()+extra.matched,guest=guests[ticket.guest],reward=state.receipt??evaluateOrder(state,state.place,true).reward;
 const lines=Object.keys(categories).map(c=>'<li><span>'+fullName(c,ticket[c])+'</span><small>'+(ticket[c]===state.cake[c]?'✓ Matched':'Used '+names[state.cake[c]])+'</small></li>').join('');
 const stars=Array.from({length:total},(_,i)=>i).map(i=>'<i data-icon="star" class="'+(i>=n?'empty':'')+'">'+icon('star')+'</i>').join('');
 showModal('<canvas data-mini="'+ticket.guest+'" aria-hidden="true"></canvas><div class="result-stars" aria-label="'+n+' of '+total+' matches">'+stars+'</div><h2 id="dialog-title">'+(n===total?'A perfect order!':n===total-1?'Almost perfect!':n===1?'One sweet match':'Order served')+'</h2><p>'+guest.name+' says, “'+(n===total?'You got every detail. Thank you!':n===total-1?'So close to what I pictured!':n===1?'One of my favorites made it in!':'I had something else in mind today.')+'”</p><ul class="result-lines">'+lines+extra.lines+'</ul><p class="result-reward">+'+reward+' coins</p>',state.index+1>=shiftGoal(state.day)?'Finish shift':'Next customer',state.index+1>=shiftGoal(state.day)?showShift:nextOrder);
}
$('#serve').addEventListener('click',()=>{
 if(state.served||!state.inKitchen||state.phase!=='bake'||document.querySelector('dialog[open]'))return;
 if(BakeryEvents.begin(state,state.place,state)){BakeryEvents.render(state);return;}
 const ingredients={...state.cake,drink:state.drink},missing=BakeryPantry.missing(state,state.place,ingredients,order());
 if(missing.length){
   showModal('<h2 id="dialog-title">Time to restock</h2><p>'+branchNames[state.place]+' needs '+missing.map(key=>BakeryPantry.goods[key].name.toLowerCase()).join(' and ')+'. Your order is saved. Leave by the front doors and visit the supermarket.</p>','Return to café floor',()=>{modal.close();state.inKitchen=false;save();render();});return;
 }
 BakeryPantry.consume(state,state.place,ingredients,order());
 state.phase='deliver';state.inKitchen=false;save();render();window.scrollTo(0,0);announce('Order packed. Deliver it to '+guests[order().guest].name+'.');
});
function creditDelivery(){
 state.receipt=payDelivery(state,state.place,true);state.served=true;return state.receipt;
}
function deliverOrder(){
 if(state.served||state.phase!=='deliver')return;
 creditDelivery();save();render();tone(state.streak?[523,659,784]:[440,554],.2);showResult();
}
function nextOrder(){state.index++;startOrder();}
function resetOrder(){
 removeTicket(state,state.serviceNumber,state.place);state.inKitchen=false;state.receipt=null;state.served=false;history=[];active='base';
}
function startOrder(){resetOrder();save();modal.close();render();announce('New order from '+guests[order().guest].name);}
function showShift(){
 showModal('<canvas data-mini="logo" aria-hidden="true"></canvas><h2 id="dialog-title">Shift complete!</h2><p>You served '+shiftGoal(state.day)+' orders on day '+state.day+'.</p><ul class="result-lines"><li>Perfect orders <b>'+state.perfects+' / '+shiftGoal(state.day)+'</b></li><li>Coins earned <b>'+state.earnings+'</b></li></ul>','Open for day '+(state.day+1),()=>{state.day++;state.index=0;state.perfects=0;state.earnings=0;startOrder();});
}
let redraw=0;window.addEventListener('resize',()=>{cancelAnimationFrame(redraw);redraw=requestAnimationFrame(drawAll);});
$('#stock-popup button').onclick=()=>{$('#stock-popup').hidden=true;};
$('#pantry-button').onclick=()=>{marketDestination=state.place;groceryDialog();};
if(expireOffers())save();
render();if(state.served)showResult();
