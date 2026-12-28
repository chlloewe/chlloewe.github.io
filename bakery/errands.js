const errandSites={
 original:{
   mailbox:['Pink mailbox','Mail the postcard','💌','Could you mail my postcard while the frosting sets?','Your postcard is on its way!','The next pickup is this afternoon.'],
   garden:['Flower garden','Water the daisies','🌼','Could you water the daisies in my little garden?','The daisies have been watered!','Bees bob between the daisies.'],
   fountain:['Fountain','Collect the ribbon','🎀','I left my ribbon at the fountain. Could you pick it up for me?','You found the missing ribbon!','Copper coins sparkle beneath the water.']
 },
 garden:{
   mailbox:['Seed library','Return the seed packets','🌱','Could you put my sweet pea seeds back in the seed library?','The seeds are ready for the next gardener!','Little paper packets fill the drawers.'],
   garden:['Butterfly house','Hang the nectar cup','🦋','Would you hang this fresh nectar cup in the butterfly house?','The butterflies found their nectar!','Butterflies rest on the warm glass.'],
   fountain:['Lily pond','Float the paper frog','🐸','I folded a paper frog for my sister. Could you float it on the lily pond?','The little frog is sailing!','Tiny ripples spread around the lily pads.']
 },
 seaside:{
   mailbox:['Harbor post','Post the sailor’s letter','✉️','Could you drop off my letter before the mail boat sails?','The letter is aboard the mail boat!','Salt air rustles the envelopes.'],
   garden:['Shell cove','Find a scallop shell','🐚','Would you find a pink scallop shell for my cake display?','The pink scallop shell is yours!','Sea glass glints among the shells.'],
   fountain:['Lighthouse','Polish the signal mirror','🪞','The lighthouse mirror is cloudy. Would you give it a polish?','The mirror catches the sunlight again!','A lamp shines through the salt-streaked glass.']
 },
 orchard:{
   mailbox:['Cider press','Press the cider apples','🍎','Would you press this basket of apples for our cider tasting?','A jug of fresh cider is ready!','The wooden press smells of cinnamon and apples.'],
   garden:['Apple grove','Pick the golden apple','🍏','There’s a golden apple on the low branch. Could you pick it for my tart?','The golden apple is ready for the tart!','Golden fruit hangs beneath the leaves.'],
   fountain:['Farm stand','Deliver the jam jars','🍯','Could you bring my jam jars to the farm stand before lunch?','The jam jars are on the shelf!','Handwritten prices hang from little jars.']
 },
 alpine:{
   mailbox:['Trail sign','Tie the trail marker','🧣','Would you tie this bright trail marker where the path forks?','The trail is easier to follow!','Boot prints wind away from the trail sign.'],
   garden:['Pine nursery','Mulch the pine sapling','🌲','Could you tuck a little mulch around my pine sapling?','The little pine is tucked in!','Young pines shelter from the snow.'],
   fountain:['Ski rack','Pair the missing poles','🎿','My ski poles got mixed up. Could you pair the striped ones at the rack?','The striped ski poles are together!','Bright skis stand in tidy pairs.']
 }
};
const errandKeys=['mailbox','garden','fountain'];
const errandLimit=3;
function errandSite(place,key){
 const row=errandSites[place]?.[key];if(!row)return null;
 const [label,task,item,request,finish,description]=row;
 return {label,task,item,request,finish,description};
}
function taskOwner(q,jobs){
 const duplicate=jobs.some(other=>other.id!==q.id&&other.name===q.name&&other.key===q.key&&other.place===q.place);
 return duplicate?q.name+' · Nº '+(Number(q.id.split('/')[1])+1):q.name;
}
const returnedItems={
 'original/fountain':'ribbon','seaside/garden':'scallop shell','orchard/mailbox':'cider jug','orchard/garden':'golden apple'
};
function returnItem(q){return returnedItems[q.place+'/'+q.key];}
function acceptedErrands(){
 const jobs=state.errands??=[];
 let migrated=false;
 if(state.errand){
   const legacy=state.errand;
   if(!jobs.some(q=>q.id===legacy.id)){
     const origin=legacy.place||legacy.id?.split('/')[0];
     jobs.push({...legacy,place:errandSites[origin]?origin:state.place});
   }
   delete state.errand;migrated=true;
 }
 for(const q of jobs){
   if(q.stage&&q.guest&&Number.isInteger(q.number))continue;
   q.stage??='activity';q.number??=Number(q.id.split('/')[1]);
   q.guest??=Object.keys(guests).find(key=>guests[key].name===q.name)||guestAt(q.number);
   migrated=true;
 }
 if(migrated)save();
 return jobs;
}
const offerLifetime=3*60*1000;
const jobId=(number,place=state.place)=>place+'/'+number;
const favorCooldown=5*60*1000;
function customerGap(){return 12+Math.floor(Math.random()*7);}
function registerErrands(branch,place){
 if(!state.avatar||place!==state.place||state.outside||state.inKitchen)return;
 const arrivals=allTickets(branch).filter(t=>t.ticket&&!t.errandConsidered&&!t.errandOffered&&!t.errandAccepted);
 if(!arrivals.length)return;
 const now=Date.now();
 state.pendingErrands??={};
 const schedule=state.favorSchedule??={remaining:customerGap(),nextTime:now+favorCooldown};
 const pinned=acceptedErrands();
 for(const record of arrivals){
   record.errandConsidered=true;
   schedule.remaining=Math.max(0,schedule.remaining-1);
   if(schedule.remaining||now<schedule.nextTime||pinned.length>=errandLimit)continue;
   if(Object.values(state.pendingErrands).some(o=>now<o.expiresAt))continue;
   const number=record.serviceNumber,id=jobId(number,place);
   if(pinned.some(q=>q.id===id))continue;
   const key=errandKeys[Math.floor(Math.random()*errandKeys.length)];
   state.pendingErrands[id]={id,place,number,key,guest:record.ticket.guest,expiresAt:now+offerLifetime};
   record.errandOffered=true;schedule.remaining=customerGap();schedule.nextTime=now+favorCooldown;
 }
 save();
}
function pendingOffer(number){
 const offer=state.pendingErrands?.[jobId(number)];
 return offer&&Date.now()<offer.expiresAt?offer:null;
}
function acceptedFor(number){return acceptedErrands().find(q=>q.id===jobId(number));}
function questFor(number){
 const q=acceptedFor(number);
 if(q?.stage==='return')return returnItem(q)?'Hand over '+returnItem(q):'Report back';
 return q?'About my favor':pendingOffer(number)?'Can you help me?':null;
}
function questVisitors(){
 const active=acceptedErrands().filter(q=>q.place===state.place);
 const offered=Object.values(state.pendingErrands||{}).filter(o=>o.place===state.place&&Date.now()<o.expiresAt);
 return [...active,...offered].map(o=>({number:o.number,guest:o.guest,guestName:guests[o.guest].name,phase:'favor'}));
}
function expireOffers(now=Date.now()){
 let changed=false;
 for(const [id,offer] of Object.entries(state.pendingErrands||{})){
   // Older saves identify the bakery and customer in the offer’s map key.
   if(!offer.place||!offer.id||offer.number==null){
     const [place,number]=id.split('/');
     offer.id??=id;offer.place??=place;offer.number??=Number(number);changed=true;
   }
   if(now<offer.expiresAt)continue;
   delete state.pendingErrands[id];changed=true;
   if(modal.open&&modal.querySelector('[data-offer-id]')?.dataset.offerId===id)modal.close();
 }
 return changed;
}
function syncNotebook(){
 const note=$('#errand-note'),jobs=acceptedErrands();
 if(!jobs.length&&note.hidePopover&&note.matches(':popover-open'))note.hidePopover();
 note.hidden=!jobs.length;
 if(!jobs.length){delete note.dataset.task;return;}
 const signature=JSON.stringify(jobs);
 if(note.dataset.task===signature)return;
 note.querySelector('strong').textContent='Pinned favors · '+jobs.length+'/'+errandLimit;
 const list=note.querySelector('ul');list.replaceChildren();
 for(const q of jobs){
   const e=errandSite(q.place,q.key);if(!e)continue;
   const row=document.createElement('li'),title=document.createElement('b'),details=document.createElement('span');
   const ready=q.stage==='return';
   title.textContent=e.item+' '+(ready?'Return to '+taskOwner(q,jobs):e.task);
   details.textContent=ready?branchNames[q.place]+' · '+(returnItem(q)?'Bring the '+returnItem(q):'Report back')+' · 18 coins':taskOwner(q,jobs)+' · '+branchNames[q.place]+' · '+e.label;
   row.append(title,details);list.append(row);
 }
 note.dataset.task=signature;
 if(note.showPopover&&!note.matches(':popover-open'))note.showPopover();
}
// Keep the assignment legible above shop and customer dialogs as well as on the floor.
document.addEventListener('toggle',event=>{
 const note=$('#errand-note');
 if(event.target.tagName==='DIALOG'&&event.target.open&&!note.hidden&&note.showPopover){
   if(note.matches(':popover-open'))note.hidePopover();
   note.showPopover();
 }
},true);
function offerErrand(number){
 const offer=pendingOffer(number);if(!offer)return;
 const guest=guests[offer.guest],errand=errandSite(offer.place,offer.key);
 const ticket=allTickets(state).find(t=>t.serviceNumber===number);
 const service=ticket?.phase==='take'?'Take order':ticket?.phase==='deliver'?'Deliver order':null;
 const full=acceptedErrands().length>=errandLimit;
 const accept=full?'<p>You have three pinned favors. Finish one to make room.</p>':'<button type="button" id="accept-errand">Help '+guest.name+'</button>';
 showModal('<div data-offer-id="'+offer.id+'"><canvas data-mini="'+offer.guest+'"></canvas><h2 id="dialog-title">'+guest.name+' has a favor</h2><p>“'+errand.request+'”</p><p>'+branchNames[offer.place]+' · '+errand.label+' · 18 coins</p>'+accept+' <button type="button" id="decline-errand">Decline favor</button></div>',service||'Maybe later',()=>{
   modal.close();if(service)floorAction('guest',number,true);
 });
 function resolve(accept){
   if(!pendingOffer(number)){expireOffers();modal.close();save();render();return;}
   if(accept){
     const jobs=acceptedErrands();if(jobs.length>=errandLimit)return;
     jobs.push({key:offer.key,name:guest.name,id:offer.id,place:offer.place,number:offer.number,guest:offer.guest,stage:'activity'});
   }
   delete state.pendingErrands[offer.id];modal.close();save();render();
 }
 if(!full)$('#accept-errand').onclick=()=>resolve(true);
 $('#decline-errand').onclick=()=>resolve(false);
}
function talkAboutFavor(number){
 const q=acceptedFor(number);if(!q)return;
 const e=errandSite(q.place,q.key),item=returnItem(q),ready=q.stage==='return';
 const record=allTickets(state).find(t=>t.serviceNumber===number);
 const service={take:'Take order',deliver:'Deliver order'}[record?.phase];
 const serviceButton=service?'<button type="button" id="errand-service">'+service+'</button>':'';
 const message=ready?(item?'You brought my '+item+'!':'How did it go at the '+e.label.toLowerCase()+'?'):e.request;
 showModal('<canvas data-mini="'+q.guest+'"></canvas><h2 id="dialog-title">'+q.name+'’s favor</h2><p>“'+message+'”</p><p>'+e.item+' '+(ready?'Reward · 18 coins':branchNames[q.place]+' · '+e.label)+'</p>'+serviceButton,
   ready?(item?'Hand over '+item:'Report back'):'See you soon',()=>{
     if(!ready){modal.close();return;}
     const jobs=acceptedErrands(),index=jobs.findIndex(job=>job.id===q.id&&job.stage==='return');
     if(index===-1||q.place!==state.place||state.outside||state.inKitchen)return;
     jobs.splice(index,1);state.coins+=18;save();render();
     showModal('<canvas data-mini="'+q.guest+'"></canvas><h2 id="dialog-title">'+q.name+' thanks you</h2><p>“'+(item?'That’s exactly what I needed!':'I knew I could count on you!')+' Here are your 18 coins.”</p>','Back to the bakery',()=>modal.close());
   });
 if(service)$('#errand-service').onclick=()=>{modal.close();floorAction('guest',number,true);};
}
function visitLandmark(key){
 const origin=state.place,e=errandSite(origin,key);if(!e)return;
 const matching=acceptedErrands().filter(q=>q.place===origin&&q.key===key&&q.stage==='activity');
 if(!matching.length){
   const done=acceptedErrands().filter(q=>q.place===origin&&q.key===key&&q.stage==='return');
   const message=done.length?'The work here is finished. Return to '+done.map(q=>q.name).join(' and ')+' inside '+branchNames[origin]+'.':e.description;
   showModal('<h2 id="dialog-title">'+e.item+' '+e.label+'</h2><p>'+message+'</p>','Keep exploring',()=>modal.close());return;
 }
 function showTask(q){
   showModal('<h2 id="dialog-title">'+e.item+' '+e.task+'</h2><div id="errand-activity"></div>','Leave activity',()=>modal.close());
   const container=$('#errand-activity');
   function active(){return modal.open&&container.isConnected&&state.outside&&state.place===origin&&q.stage==='activity'&&acceptedErrands().includes(q);}
   BakeryQuestGames.start(container,{place:origin,key,id:q.id,progress:q.progress,
     onProgress(progress){if(active()){q.progress=progress;save();}},
     onComplete(){
       if(!active())return;
       q.stage='return';delete q.progress;save();render();
       showModal('<h2 id="dialog-title">'+e.finish+'</h2><p>Return to '+q.name+' inside '+branchNames[origin]+' to '+(returnItem(q)?'hand over the '+returnItem(q):'report back')+' and collect 18 coins.</p>','Back to the street',()=>modal.close());
     }
   });
 }
 if(matching.length===1){showTask(matching[0]);return;}
 showModal('<h2 id="dialog-title">'+e.item+' '+e.label+'</h2><p>Choose a favor to work on here.</p><div class="errand-choices"></div>','Keep exploring',()=>modal.close());
 const choices=modal.querySelector('.errand-choices');
 for(const q of matching){
   const button=document.createElement('button');button.type='button';
   button.textContent=taskOwner(q,matching)+' · '+e.task;button.onclick=()=>showTask(q);choices.append(button);
 }
}
