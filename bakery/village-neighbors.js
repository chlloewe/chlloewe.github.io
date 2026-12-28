const BakeryVillageNeighbors=(()=>{
 const shops={
   library:[
     ['Iris','owl',1,'Librarian','I slipped a pressed violet into every staff pick. Look for one between the pages!','A reader just returned the cookbook with a new biscuit recipe tucked inside.',[[395,259],[414,285]]],
     ['Pipkin','hedgehog',3,'','I came for one book. Do you think six will fit in my satchel?','This recipe says “a pinch.” How big is a hedgehog pinch?',[[223,327],[280,310],[302,402]]],
     ['Winnie','lamb',2,'','I always sit by the window for the last chapter.','I am trying to guess who left the cinnamon stars in the margins.',[[701,347],[614,379],[582,268]]],
     ['Jasper','raccoon',4,'','Shh! I think the mouse detective just found a clue.','The librarian saved the next volume for me!',[[310,447],[260,350],[379,279]]]
   ],
   florist:[
     ['Fern','pip',1,'Florist','I cut the stems on a slant so the blooms get a good drink.','Choose three stems at the wrapping table. I’ll lend you a lilac ribbon!',[[481,247],[492,269]]],
     ['Maisie','duck',5,'','Which flowers would you take to a picnic? I like the sunny ones.','I picked daisies. They look like tiny fried eggs!',[[163,348],[339,308],[359,376]]],
     ['Rue','deer',2,'','I can smell the sweet peas all the way from the door.','I’m growing some in a teacup on my windowsill.',[[703,332],[663,366],[550,296]]],
     ['Clement','frog',3,'','I am choosing a lily for my pond. It needs to be excellent for naps.','A broad leaf and a little shade. Absolutely perfect.',[[321,449],[399,408],[374,318]]]
   ],
   studio:[
     ['Palette','fox',4,'Resident artist','I leave a little blue in every shadow. Try it on the vase at the easel.','Mix two colors at my pigment table, then take your new shade to the easel.',[[494,273],[554,247]]],
     ['Lulu','mochi',2,'','I have been sketching that vase. The handle keeps coming out like a tail.','On second thought, I quite like the tail.',[[208,354],[306,330],[370,278]]],
     ['Moss','koala',1,'','Sage and lilac make the loveliest quiet color.','I paint a tiny square on scrap paper before I paint the real thing.',[[710,398],[602,400],[560,331]]],
     ['Dot','panda',5,'','I came to see what’s new on the gallery wall.','That still life would look sweet above a bakery counter.',[[286,430],[434,390],[434,264]]]
   ]
 };
 const regulars={
   garden:{library:['Briar','deer','I keep a notebook of the birds I spot from the reading window.'],florist:['Dew','axolotl','Sweet peas have climbed clear over my garden gate.'],studio:['Petal','duck','I want to sketch my seedlings before they get too tall.']},
   seaside:{library:['Skipper','otter','I am looking up the shells I found at low tide.'],florist:['Coral','penguin','A little sea lavender would look lovely in my beach cottage.'],studio:['Marina','seal','I’m trying to paint the green you see underneath a breaking wave.']},
   orchard:{library:['Russet','hedgehog','This old pie book folds open to the apple page all by itself.'],florist:['Pippin','corgi','I brought apple blossoms for the window display.'],studio:['Cider','beaver','I carved the frame for my painting from a fallen pear branch.']},
   alpine:{library:['Juniper','redpanda','A snowstorm is the best excuse to borrow one more book.'],florist:['Frost','mochi','These little crocuses were the first things poking out of the snow.'],studio:['Pika','alpaca','I’m painting the mountain pink, the way it looks just before sunset.']}
 };
 const tools={
   library:'<path d="M2 7q7-3 13 1 6-4 13-1v15q-7-2-13 1-6-3-13-1Z" fill="#ffebbe"/><path d="M15 8v15m-9-11 6 1m6 0 6-1" fill="none"/>',
   florist:'<path d="m6 25 13-17m-11 14 15-6" fill="none" stroke="#729575" stroke-width="3"/><g fill="#ea99aa"><circle cx="17" cy="7" r="4"/><circle cx="22" cy="6" r="4"/><circle cx="22" cy="11" r="4"/><circle cx="17" cy="12" r="4"/></g><circle cx="20" cy="9" r="3" fill="#fedb86"/>',
   studio:'<ellipse cx="14" cy="17" rx="12" ry="8" fill="#e7bd8c"/><circle cx="8" cy="15" r="2" fill="#95bb9d"/><circle cx="14" cy="12" r="2" fill="#bc98cc"/><path d="m15 23 10-15" stroke="#846451" stroke-width="3"/><path d="m24 9 3-8 1 8Z" fill="#a6c4cf"/>'
 };
 const work={
   shelf:['browse','browsing book spines'],armchair:['read','reading in the armchair'],cushion:['read','reading on a cushion'],
   desk:['write','writing in the reading ledger'],drawers:['stamp','stamping catalog cards'],trolley:['browse','sorting returned books'],globe:['map','looking up a place'],
   planter:['water','watering the flowers'],buckets:['sort','sorting fresh stems'],wrap:['wrap','wrapping a bouquet'],
   flowerCart:['sort','choosing flowers'],seedTray:['water','watering seedlings'],terrarium:['plant','tending the terrarium'],
   watering:['water','filling the watering can'],pottery:['plant','potting a seedling'],ribbons:['wrap','tying ribbons'],
   herbarium:['browse','studying pressed leaves'],orchidCloche:['plant','checking the orchid'],telescope:['map','charting the coastline'],
   shellVases:['sort','sorting stems for shell vases'],recipeStand:['browse','reading a recipe'],blossomCrate:['sort','choosing apple blossoms'],
   tileStove:['browse','reading beside the stove'],wreathRail:['wrap','tying a wreath ribbon']
 };
 const ink='#805f5a';
 const openBook='<path d="M1 10q8-4 16 1q8-5 16-1v16q-9-3-16 1q-8-4-16-1Z" fill="#bb899b"/><path d="M3 8q7-3 14 1q7-4 14-1v15q-8-3-14 1q-7-4-14-1Z" fill="#fff1cc"/><path d="M17 9v15m-11-11 7 1m-7 3 7 1m8-5 7-1m-7 5 7-1" fill="none"/><path class="vn-page" d="M17 9q6-6 12-4l1 15q-7-2-13 4Z" fill="#fff8e6"/>';
 const paper='<path d="m3 19 18-5 9 8-21 5Z" fill="#fff3d9"/><path d="m9 21 9-2m-6 4 10-2" fill="none"/>';
 const sprig='<path d="m9 25 11-19m-9 15q-8-4-5-8q7 1 5 8m3-4q5-8 10-6q0 5-10 6" fill="#8db69b"/><g fill="#efafbc"><ellipse cx="20" cy="5" rx="3" ry="4"/><ellipse cx="24" cy="8" rx="4" ry="3"/><ellipse cx="17" cy="9" rx="4" ry="3"/></g><circle cx="20" cy="8" r="2" fill="#f9d578"/>';
 const actionArt={
   read:openBook,
   browse:'<path d="m5 11 7-3 8 15-7 3Z" fill="#b7d6b6"/><g class="vn-lift"><path d="m15 7 8-2 6 18-8 2Z" fill="#e6a3a8"/><path d="m17 10 6-2m-3 9 5-2" stroke="#fff0cf"/></g>',
   write:paper+'<g class="vn-write"><path d="m14 21 9-16 4 2-11 15Z" fill="#e8bb7c"/><path d="m14 21 1-4 3 2Z" fill="#755c60"/></g>',
   stamp:paper+'<g class="vn-stamp"><path d="M16 16h12v4H16z" fill="#c8a386"/><path d="M19 16v-4q-5-7 3-9q8 1 4 8l-1 5Z" fill="#91b8a4"/></g>',
   map:paper+'<g class="vn-search"><path d="m18 15-6 9" stroke-width="3"/><circle cx="21" cy="10" r="7" fill="#c6e5df"/><path d="m18 8 4-2" stroke="#fff4dd"/></g>',
   water:'<g class="vn-pour"><path d="M7 13q-4-11 5-12q9 0 9 11" fill="none" stroke-width="3"/><path d="M6 11h15l1 11q-8 5-17 0Z" fill="#9dcac6"/><path d="m20 15 8-6 3 2-10 10Z" fill="#9dcac6"/></g><g class="vn-drops" fill="#86bfcd" stroke="none"><ellipse cx="29" cy="20" rx="1.6" ry="2.5"/><ellipse cx="33" cy="24" rx="1.4" ry="2.2"/></g>',
   sort:'<g transform="translate(-4 2)">'+sprig+'</g><g class="vn-lift">'+sprig+'</g>',
   wrap:'<path d="m4 10 15 3 9 3-13 12Z" fill="#ead4b6"/>'+sprig+'<g class="vn-ribbon"><path d="M14 22q-9-8-10-2q2 6 10 2q9-7 11-3q0 5-11 3Z" fill="#c7a9cf"/><path d="m14 22-3 7m4-7 5 5" fill="none" stroke="#b893bc"/></g>',
   plant:'<path d="M8 17h15l-3 10h-9Z" fill="#d6a98c"/><path d="M15 17q-9-4-8-11q7 0 8 8q1-10 9-11q3 7-9 14Z" fill="#9dbd94"/><g class="vn-stamp"><path d="m25 14 6-11" stroke-width="3"/><path d="m24 12 5 3-6 7-3-1Z" fill="#acbfbc"/></g>'
 };
 function workplaces(layout,pieces,geometry){
   const objects=[...layout.map(([type,x,y,w,h])=>({type,x,y,w,h})),...pieces];
   return objects.flatMap(({type,x,y,w,h,footprint},i)=>{
     if(!work[type])return [];
     const [mode,label]=work[type],left=footprint?.[0]??x-w/2-4,right=footprint?.[2]??x+w/2+4,bottom=footprint?.[3]??y+7;
     const offset=mode==='read'?0:Math.min(31,w*.22);
     const candidates=[{x:x-offset,y:bottom+6},{x:x+offset,y:bottom+6},{x:left-12,y},{x:right+12,y}];
     if(type==='desk'||type==='wrap'){
       // Stand alongside the table, with the working paws level with the surface.
       candidates.unshift({x:left-3,y:y-h*.31},{x:right+3,y:y-h*.31});
     }
     const at=candidates.find(p=>geometry.valid(p)&&geometry.route({x:445,y:475},p).length);
     return at?[{id:type+'-'+i,type,mode,label,at,x,y,h}]:[];
   });
 }
 function assignStation(p,people,stations,geometry,initial=false){
   const free=stations.filter(st=>!people.some(other=>other!==p&&(
     Math.hypot(other.x-st.at.x,other.y-st.at.y)<31||
     other.station&&(st.id===other.station.id||Math.hypot(st.at.x-other.station.at.x,st.at.y-other.station.at.y)<42))));
   const priority=p.role?(p.room==='library'?['desk','drawers','trolley','shelf']:['wrap','planter','seedTray','buckets']):[];
   const available=free.filter(st=>st!==p.station||free.length===1);
   if(!available.length)return false;
   available.sort((a,b)=>{
     const rank=st=>p.visited.get(st.id)??(-100+(priority.includes(st.type)?priority.indexOf(st.type):12+(stations.indexOf(st)+p.index*3)%stations.length));
     return rank(a)-rank(b);
   });
   for(const st of available){
     const path=geometry.route(p,st.at);if(!path.length)continue;
     p.station=st;p.visited.set(st.id,++p.turn);p.wait=5+(p.index*3+p.turn)%6;p.path=path;
     if(initial){p.x=st.at.x;p.y=st.at.y;p.path=[];}
     return true;
   }
   return false;
 }
 function createVisitor(board,index,name,key,outfit,badge){
   const element=document.createElement('button');element.type='button';element.className='village-person';element.dataset.object=index;
   element.setAttribute('aria-label','Talk to '+name+(badge?', '+badge:''));
   const sprite=BakeryStreetActors.create(key,outfit),prop=document.createElement('span');
   prop.className='village-work-prop';prop.setAttribute('aria-hidden','true');element.append(sprite,prop);
   if(badge){const label=document.createElement('span');label.className='village-role';label.textContent=badge;element.append(label);}
   board.append(element);return {element,sprite,prop};
 }
 function populate(id,board,geometry,place,layout=[],pieces=[]){
   const people=[],stations=id==='studio'?[]:workplaces(layout,pieces,geometry);
   for(const [index,entry] of shops[id].entries()){
     let [name,species,outfit,role,first,second,stops]=entry;
     if(index===3&&regulars[place]){
       [name,species,first]=regulars[place][id];
       second={library:'I hope they keep this one on the reading list.',florist:'I could spend all afternoon choosing a bunch.',studio:'I might come back tomorrow to try another color.'}[id];
     }
     const {element,sprite,prop}=createVisitor(board,3+index,name,species,outfit,role);
     if(role&&!stations.length)prop.innerHTML='<svg viewBox="0 0 30 30"><g stroke="#876e60" stroke-width="1.2">'+tools[id]+'</g></svg>';
     const tour=stops.map(([x,y])=>geometry.route({x:445,y:475},{x,y}).at(-1)).filter(Boolean);
     const person={...(tour[0]||{x:445,y:475}),tour,room:id,stations,prop,visited:new Map(),turn:0,index:3+index,name,role,first,second,chats:0,stop:0,path:[],wait:5+2*index,element,sprite};
     people.push(person);if(stations.length)assignStation(person,people,stations,geometry,true);paint(person,false);
   }
   return people;
 }
 function syncWorkers(people,board,geometry,id,roster,allocate,initial){
   const wanted=new Map(roster.map(w=>[String(w.id),w]));
   for(let i=people.length-1;i>=0;i--){
     const p=people[i];if(!p.worker)continue;
     const key=String(p.worker.id),next=wanted.get(key);
     if(!next){p.element.remove();people.splice(i,1);continue;}
     if(p.worker.key!==next.key){
       const sprite=BakeryStreetActors.create(next.key,p.outfit);p.sprite.replaceWith(sprite);p.sprite=sprite;
     }
     if(p.name!==next.name){
       p.name=next.name;p.element.querySelector('.village-role').textContent=next.name+' · On break';
       p.element.setAttribute('aria-label','Talk to '+next.name+', on break');
     }
     p.worker=next;wanted.delete(key);
   }
   const stations=people[0]?.stations||[];
   for(const worker of wanted.values()){
     const index=allocate(),outfit=[...String(worker.id)].reduce((n,c)=>n+c.charCodeAt(0),0)%6;
     const art=createVisitor(board,index,worker.name,worker.key,outfit,worker.name+' · On break');
     art.element.classList.add('village-break-worker');
     const p={...art,x:445,y:475,index,name:worker.name,worker,outfit,role:'',room:id,stations,tour:[],visited:new Map(),turn:0,path:[],wait:0};
     people.push(p);
     if(!assignStation(p,people,stations,geometry,initial)){
       // When the displays are busy, carry a book or flowers into a free aisle.
       const others=people.filter(other=>other!==p);
       for(let y=438;y>=230&&!p.station;y-=52)for(let x=104;x<850&&!p.station;x+=78){
         const at={x,y};
         if(!geometry.valid(at)||others.some(o=>Math.hypot((o.station?.at.x??o.x)-x,(o.station?.at.y??o.y)-y)<48))continue;
         const path=geometry.route(p,at);if(!path.length)continue;
         p.station={id:'aisle-'+index,x,y,h:0,at,type:'aisle',mode:id==='library'?'browse':'sort',label:id==='library'?'browsing a book':'choosing flowers'};
         p.path=path;p.wait=4;
         if(initial){p.x=x;p.y=y;p.path=[];}
       }
     }
     paint(p,!!p.path.length);
   }
 }
 function paint(p,moving){
   const active=p.station&&!p.path.length?p.station:null;
   const mode=active?.mode||'';
   if(mode!==(p.element.dataset.activity||'')){
     p.element.dataset.activity=mode;
     p.prop.innerHTML=mode?'<svg viewBox="0 0 36 32"><g stroke="'+ink+'" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">'+actionArt[mode]+'</g></svg>':'';
     p.element.setAttribute('aria-label','Talk to '+p.name+(p.worker?', on break':p.role?', '+p.role:'')+(active?', '+active.label:''));
   }
   const seated=active?.mode==='read';
   // Feet stay on the reachable aisle; the seated figure settles onto its cushion.
   const lift=seated?Math.max(0,Math.min(36,p.y-active.y+active.h*.14)):0;
   Object.assign(p.element.style,{left:p.x/9+'%',top:(p.y-lift)/5.2+'%',zIndex:Math.round(p.y)});
   if(active&&(active.type==='desk'||active.type==='wrap')){
     p.element.dataset.reach=p.x<active.x?'right':'left';
     p.sprite.dataset.facing=p.element.dataset.reach;
   }else delete p.element.dataset.reach;
   p.sprite.classList.toggle('walking',moving);

 }
 function update(people,geometry,dt,selected,player){
   for(const p of people){
     if(p.index===selected||(!p.path.length&&Math.hypot(p.x-player.x,p.y-player.y)<43)){paint(p,false);continue;}
     if(!p.path.length){
       p.wait-=dt;if(p.wait>0)continue;
       if(p.stations.length){
         if(!assignStation(p,people,p.stations,geometry)){p.wait=1;continue;}
       }else{
         if(!p.tour.length)continue;
         p.stop=(p.stop+1)%p.tour.length;p.path=geometry.route(p,p.tour[p.stop]);p.wait=(p.role?10:5)+p.index;
       }
     }
     const next=p.path[0];if(!next)continue;
     const dx=next.x-p.x,dy=next.y-p.y,d=Math.hypot(dx,dy),step=dt*(p.role?29:39);
     if(dx)p.sprite.dataset.facing=dx<0?'left':'right';
     if(d<=step){p.x=next.x;p.y=next.y;p.path.shift();}else{p.x+=dx*step/d;p.y+=dy*step/d;}
     paint(p,!!p.path.length);
   }
 }
 function talk(p){
   const line=p.chats++%2?p.second:p.first;
   showModal('<h2 id="dialog-title">'+p.name+'</h2>'+(p.role?'<p class="village-dialog-role">'+p.role+'</p>':'')+'<p>'+line+'</p>','See you around',()=>modal.close());
 }
 return {populate,update,talk,syncWorkers};
})();
