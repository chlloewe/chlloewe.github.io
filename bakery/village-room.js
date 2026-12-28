const BakeryVillageRoom=(()=>{
 const names={library:'Lending Library',florist:'Florist',studio:'Artist’s Studio'};
 const colors=['#b2c99f','#e4aaa1','#b7add0','#ecc581','#93bfc0','#ce98a1'];
 const activities={
   studio:[
     ['Paint at the easel','The sunny easel',''],
     ['Mix pigments','The mixing table',''],
     ['View the gallery','The gallery wall','']
   ],
   library:[
     ['Browse the shelves','In the Margins','A mouse has penciled tiny stars beside every recipe that calls for cinnamon. On the last page, a different paw has added, “Tried them all.”'],
     ['Read at the window','The Last Ferry','A fox hurried down the pier with a birthday cake. The ferry had already left, but a lantern bobbed on the water. Someone had turned the boat around.'],
     ['Open the cookbook','The Buttercup Recipe Book','Today’s page is speckled with cocoa. Someone drew a little mountain of cherries in the margin and wrote, “One for the cake, one for the baker.”']
   ],
   florist:[
     ['Visit the cutting garden','The cutting garden','The florist lets you rub a mint leaf between your paws. It smells like the cool side of the greenhouse.'],
     ['Browse the flower buckets','Fresh from the greenhouse','Sweet peas curl around bamboo stems. Beside them, bunches of daisies wait in blue enamel buckets.'],
     ['Arrange a bouquet','The wrapping table','Pick three stems for a little bouquet.']
   ]
 };
 const layout={
   studio:[['easel',237,281,147,157],['paints',666,357,178,100],['gallery',450,214,159,105]],
   library:[['shelf',183,260,220,119],['armchair',673,304,133,118],['desk',396,393,178,92]],
   florist:[['planter',208,290,188,115],['buckets',688,275,193,118],['wrap',584,401,176,92]]
 };
 const positions={
   garden:{library:[[690,239],[218,328],[552,415]],florist:[[582,229],[211,359],[613,407]]},
   seaside:{library:[[270,254],[640,340],[422,390]],florist:[[715,232],[277,264],[532,404]]},
   orchard:{library:[[665,293],[277,242],[196,354]],florist:[[180,240],[731,317],[384,336]]},
   alpine:{library:[[257,250],[652,379],[422,315]],florist:[[679,238],[229,345],[530,320]]}
 };
 let currentLayout=[],activePlace=null;
 function stations(kind,place){
   const locations=positions[place]?.[kind];
   return layout[kind].map(([type,x,y,w,h],i)=>[type,...(locations?.[i]||[x,y]),w,h]);
 }
 const directions={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
 let root,board,actor,visual,action,room,id,avatar,exit,near,route=[],destination,position,raf=0,previous=0;
 let people=[],breakOptions,nextWorkerIndex=7,nextRosterCheck=0;
 const keys=new Set(),door={x:445,y:475,index:-1};
 function shelfArt(w,h){
   let rows='';
   for(let row=0;row<3;row++){
     const base=17+(row+1)*(h-26)/3;
     for(let i=0;i<Math.floor((w-16)/15);i++){
       const tall=16+(row*7+i*3)%12,x=9+i*15;
       rows+=`<g transform="translate(${x} ${base-tall})"><rect width="11" height="${tall}" rx="2" fill="${colors[(i+row*2)%6]}"/><path d="M2 4h7m-6 ${tall-10}h5" stroke="#fff1cf" stroke-width="2"/></g>`;
     }
     rows+=`<path d="M4 ${base+1}h${w-8}" stroke="#957254" stroke-width="4"/>`;
   }
   return `<rect x="2" y="5" width="${w-4}" height="${h-7}" rx="6" fill="#c5a17c"/><rect x="6" y="9" width="${w-12}" height="${h-19}" rx="3" fill="#b89977"/>${rows}<rect x="0" y="0" width="${w}" height="8" rx="3" fill="#ddbd95"/>`;
 }
 function stem(x,y,c,size=1){
   return `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0 0q3-17-2-34M0-12q-15-1-14-12 12 1 14 12m0-6q9-12 15-10-1 7-15 10" fill="#99b697" stroke="#789277"/>${[0,60,120,180,240,300].map(a=>`<ellipse transform="rotate(${a} -2 -34)" cx="-2" cy="-39" rx="4" ry="6" fill="${c}" stroke="none"/>`).join('')}<circle cx="-2" cy="-34" r="4" fill="#e7c26b" stroke="none"/></g>`;
 }
 function flowers(x,y,size,style){
   let out='';for(let i=0;i<7;i++)out+=stem(x+(i-3)*7*size,y+(i%3)*4*size,['#e9a0b3','#f4df9e','#d4b3d9'][i%3],size*(1+(i%2)*.2));
   return out+`<path d="M${x-25*size} ${y-1}l${5*size} ${25*size}q${20*size} ${8*size} ${40*size} 0l${5*size} -${25*size}Z" fill="${style}"/>`;
 }
 function furniture(type,w,h){
   if(type==='shelf')return shelfArt(w,h);
   if(type==='armchair')return '<ellipse cx="68" cy="110" rx="62" ry="7" fill="#947565" opacity=".14" stroke="none"/><path d="M19 94v16m92-16v16" stroke-width="6"/><rect x="18" y="9" width="96" height="77" rx="26" fill="#bba9ca"/><rect x="24" y="61" width="83" height="34" rx="12" fill="#d6c6dc"/><rect x="7" y="51" width="22" height="45" rx="10" fill="#bdaacb"/><rect x="104" y="51" width="22" height="45" rx="10" fill="#bdaacb"/><path d="m40 28 26 6-6 23-25-5Z" fill="#f3cfad"/><path d="m42 34 15 4m-16 3 14 4" stroke="#d99a9e"/>';
   if(type==='planter')return `${flowers(52,62,1.4,'#d7ad92')}${flowers(128,55,1.25,'#e7c49f')}<rect x="12" y="89" width="166" height="18" rx="4" fill="#c9a37f"/>`;
   if(type==='buckets')return flowers(35,78,1,'#a9cbd2')+flowers(96,64,1.3,'#bbcebd')+flowers(157,79,1,'#c6bbd2');
   if(type==='easel')return '<g stroke-width="4" stroke="#a18065"><path d="M69 16L30 151M79 16l39 135M74 16v108" fill="none"/></g><path d="M17 24h114v95H17Z" fill="#c5a37e"/><svg x="22" y="29" width="104" height="84" viewBox="0 0 260 160">'+artwork(studioData().picture)+'</svg><path d="M12 119h124v7H12Z" fill="#d8b896"/>';
   if(type==='gallery')return '<path d="M14 3h130v89H14Z" fill="#ac977b"/><path d="M18 7h122v80H18Z" fill="#fbecd2"/><svg x="22" y="12" width="114" height="70" viewBox="0 0 260 160">'+artwork(studioData().pinned||blankPicture)+'</svg><path d="M25 91v11m107-11v11" stroke-width="5"/>';
   const top='<path d="M17 52v33m140-33v33" fill="none" stroke-width="8"/><rect x="4" y="33" width="165" height="27" rx="5" fill="#cea882"/><rect x="0" y="27" width="175" height="18" rx="7" fill="#eed4b0"/>';
   if(type==='paints')return top+'<path d="M17 29l-2-16h15l-2 16Z" fill="#abc3bd"/><path d="M18 14L14 1m8 13 4-13m-3 13 9-11" fill="none" stroke-width="3"/>'+Object.values(paints).map((color,i)=>'<g transform="translate('+(47+i*19)+' 19)"><rect x="-5" y="0" width="13" height="11" rx="3" fill="'+color+'"/><rect x="-6" y="-3" width="15" height="5" rx="2" fill="#e1cda9"/></g>').join('');
   if(type==='desk')return top+'<path d="M28 16q15-5 30 4 15-9 31-4v17q-18-3-31 3-17-6-30-3Z" fill="#fff0cf"/><path d="M58 20v15m-24-13 16 3m15-2 15-2" fill="none"/><path d="M130 28V11m-9 18h18" stroke-width="4"/><path d="m113 12 6-12h20l6 12Z" fill="#98b89d"/>';
   return top+'<path d="m27 21 42-8 15 22-43 4Z" fill="#f1c8c3"/><path d="m106 32 35-21m-34 20 23-20" stroke="#7b987b" stroke-width="3"/>'+stem(114,32,'#dfa1ba',.65)+'<ellipse cx="144" cy="19" rx="10" ry="5" fill="#d6adda"/>';
 }
 function art(content,w,h){return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><g stroke="#937a6d" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${content}</g></svg>`;}
 function background(kind,place){
   const library=kind==='library',studio=kind==='studio';
   const region=BakeryVillageDecor.palette(place);
   const wall=studio?'#eed5c5':region.wall[library?0:1],floor=studio?'#e6dfc9':region.floor;
   const views={
     garden:'<path d="M4 92q13-29 30-19 25-39 52 9v30H4Z" fill="#a8c69e" stroke="none"/><path d="M8 109q-3-34 17-51m-4 8-11-3 5 10m4-9 9-10" stroke="#8ba785" stroke-width="3" fill="none"/><g fill="#e6b4c7" stroke="none"><circle cx="12" cy="82" r="4"/><circle cx="24" cy="57" r="3"/><circle cx="16" cy="72" r="3"/></g>',
     seaside:'<path d="M4 83q36-5 82-1v31H4Z" fill="#93c3c8" stroke="none"/><path d="M9 96q11-4 21-1m14 6q16-4 28-1" fill="none" stroke="#e1ece4"/><path d="M23 86V60l-14 24Z" fill="#f9e9c8" stroke="none"/><path d="M25 84V67l11 17Z" fill="#e0a9a4" stroke="none"/><path d="M8 87h30l-6 5H15Z" fill="#af9582" stroke="none"/>',
     orchard:'<path d="M4 97q20-32 42-13q21-30 41-9v38H4Z" fill="#bcc992" stroke="none"/><g stroke="none"><path d="M56 98v-24h5v24Z" fill="#a48c70"/><ellipse cx="59" cy="69" rx="17" ry="19" fill="#a1b985"/><g fill="#db9b93"><circle cx="49" cy="69" r="3"/><circle cx="61" cy="61" r="3"/><circle cx="66" cy="76" r="3"/></g></g>',
     alpine:'<path d="M4 94l24-36 17 21 20-38 22 35v37H4Z" fill="#a9b9c6" stroke="none"/><path d="m18 73 10-15 9 12-8-4-4 5zm35-10 12-22 11 17-8-5-4 8-3-5Z" fill="#f6f1e9" stroke="none"/>'
   };
   const view=!studio&&views[place]||'<path d="M4 96q20-30 34-14 27-45 49 3v26H4Z" fill="#adcaab" stroke="none"/>';
   const windowAt=x=>`<g transform="translate(${x} 21)"><path d="M0 116V47a45 45 0 0190 0v69Z" fill="#b9dadd" stroke="#f7ead3" stroke-width="7"/>${view}<path d="M45 3v110M3 57h84" stroke="#fff2dd" stroke-width="5"/><rect x="-7" y="113" width="104" height="6" rx="3" fill="#e6c5a1"/></g>`;
   const shelving=studio?[39,118,190,668,743,810].map((x,i)=>'<g transform="translate('+x+' '+(47+i%2*21)+')"><path d="M1 0l15-11 15 11" fill="none"/><rect width="37" height="46" fill="#c3a380"/><rect x="4" y="4" width="29" height="38" fill="'+colors[i]+'"/><path d="M6 35l9-16 6 7 7-10 3 21Z" fill="#fff1ce" stroke="none"/></g>').join(''):library?`<g transform="translate(25 26)">${shelfArt(169,116)}</g><g transform="translate(673 26)">${shelfArt(200,116)}</g>`:`<path d="M0 22q125 77 224-2m409-1q145 88 267 8" stroke="#8aa27f" stroke-width="4" fill="none"/>${[35,88,155,693,753,823,868].map((x,i)=>`<path d="M${x} 0v${44+i%3*10}" stroke="#aa977e"/>`+flowers(x,85+i%3*9,.8,'#e9c8a0')).join('')}`;
   const boards=Array.from({length:10},(_,i)=>`<path d="M0 ${169+i*41}h900m-${70+(i*127)%540} 0v40" stroke="#a88c75" opacity=".24" fill="none"/>`).join('');
   return art(`<rect width="900" height="162" fill="${wall}"/><rect y="161" width="900" height="359" fill="${floor}"/>${boards}<path d="M0 152h900v10H0z" fill="#c9ae91"/>${windowAt(271)}${windowAt(518)}${shelving}<ellipse cx="443" cy="340" rx="196" ry="67" fill="${studio?'#b5c8a6':region.rug}"/><ellipse cx="443" cy="340" rx="184" ry="59" fill="none" stroke="#fff0dc" stroke-width="3" stroke-dasharray="8 5"/><rect x="386" y="452" width="120" height="54" rx="13" fill="#d5b49b"/><rect x="391" y="457" width="110" height="44" rx="9" fill="none" stroke="#fff2d7"/>${BakeryVillageDecor.wall(kind,place)}`,900,520);
 }
 const paints={Rose:'#dc92a3',Marigold:'#edc36e',Sage:'#9db795',Bluebell:'#93aecb',Lilac:'#b29dcb',Clay:'#cc997e'};
 const areas=['Wall','Cloth','Vase','Petals'];
 const blankPicture=['#f5dfce','#cbd8bc','#b6c8d8','#eea9b1'];
 function artwork(picture,interactive=false){
   const part=(i,shapes)=>`<g fill="${picture[i]}" ${interactive?'data-area="'+i+'"':''}>${shapes}</g>`;
   const petals=Array.from({length:6},(_,i)=>`<ellipse cx="0" cy="-11" rx="6" ry="9" transform="rotate(${i*60})"/>`).join('');
   return `<svg viewBox="0 0 260 160" class="atelier-picture" aria-label="A still life of daisies in a vase"><g stroke="#826f68" stroke-width="1.6" stroke-linejoin="round">
   ${part(0,'<rect x="1" y="1" width="258" height="158" rx="4"/>')}
   ${part(1,'<path d="M1 111q68-8 135 1q74 8 123-2v49H1Z"/>')}
   <ellipse cx="143" cy="140" rx="52" ry="5" fill="#7e766f35" stroke="none"/>
   <path d="M125 104Q104 70 98 52m33 51q2-40 9-65m-5 67q23-24 35-44" stroke="#799477" stroke-width="3" fill="none"/>
   <path d="M126 91q-25-2-25-17q20 0 25 17m12-12q13-21 27-17q-5 16-27 17" fill="#96b292" stroke="none"/>
   ${part(3,[[98,49,.84],[141,35,1],[169,59,.7]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${petals}<circle r="5" fill="#e5bd68"/></g>`).join(''))}
   ${part(2,'<path d="M112 95h34l-3 9q-1 5 10 15q12 20-14 23h-20q-26-3-11-24q12-13 9-16Z"/>')}
   <path d="M115 126q0-6 5-10" fill="none" stroke="#fff4d2" stroke-width="3" pointer-events="none"/></g></svg>`;
 }
 function studioData(){
   state.artistStudio??={};
   return state.artistStudio[state.place]??={picture:[...blankPicture],mix:null,pinned:null};
 }
 function atStudio(index,title){
   const data=studioData();
   function refreshDisplay(i){
     const [type,,,w,h]=layout.studio[i],b=board.querySelector('[data-object="'+i+'"]');
     b.innerHTML=art(furniture(type,w,h),w,h)+'<span>'+activities.studio[i][0]+'</span>';
   }
   if(index===1){
     let previous=null;
     showModal('<h2 id="dialog-title">'+title+'</h2><p>Choose two pigments for a new easel color.</p><div class="atelier-palette"></div><div class="atelier-mix" role="status"></div>','Back to the studio',()=>modal.close());
     const palette=modal.querySelector('.atelier-palette'),sample=modal.querySelector('.atelier-mix');
     function swatch(color,message){sample.style.setProperty('--paint',color);sample.textContent=message;}
     swatch(data.mix||'#f1dfc9',data.mix?'Your last mix is ready at the easel.':'The mixing dish is clean.');
     for(const [name,color] of Object.entries(paints)){
       const b=document.createElement('button');b.style.setProperty('--paint',color);b.textContent=name;
       b.onclick=()=>{
         if(!previous){previous={name,color};swatch(color,'Add a second pigment to '+name.toLowerCase()+'.');return;}
         const channels=[1,3,5].map(i=>Math.round((parseInt(previous.color.slice(i,i+2),16)+parseInt(color.slice(i,i+2),16))/2));
         data.mix='#'+channels.map(n=>n.toString(16).padStart(2,'0')).join('');save();
         swatch(data.mix,previous.name+' + '+name+' · ready at the easel.');previous=null;
       };palette.append(b);
     }
     return;
   }
   if(index===2){
     showModal('<h2 id="dialog-title">'+title+'</h2><div class="atelier-frame">'+artwork(data.pinned||blankPicture)+'</div><p>'+(data.pinned?'Your signed still life hangs in the studio.':'The artist’s sample hangs here. Pin your own still life from the easel.')+'</p>','Back to the studio',()=>modal.close());return;
   }
   const swatches={...paints};if(data.mix)swatches['My mix']=data.mix;
   let paint=Object.values(swatches)[0];
   showModal('<h2 id="dialog-title">'+title+'</h2><p>Pick a paint, then color the picture or choose a part below.</p><div class="atelier-frame"></div><div class="atelier-palette"></div><div class="atelier-parts"></div><button type="button" class="atelier-pin">Pin to gallery</button><p class="atelier-status" role="status"></p>','Put down brush',()=>modal.close());
   const frame=modal.querySelector('.atelier-frame'),palette=modal.querySelector('.atelier-palette'),parts=modal.querySelector('.atelier-parts'),status=modal.querySelector('.atelier-status');
   const draw=()=>{frame.innerHTML=artwork(data.picture,true);};draw();
   function fill(i){if(i<0||i>=areas.length)return;data.picture[i]=paint;draw();refreshDisplay(0);save();status.textContent=areas[i]+' painted.';}
   frame.onclick=e=>{const a=e.target.closest('[data-area]');if(a)fill(Number(a.dataset.area));};
   for(const [name,color] of Object.entries(swatches)){
     const b=document.createElement('button');b.textContent=name;b.style.setProperty('--paint',color);b.setAttribute('aria-pressed',String(color===paint));
     b.onclick=()=>{paint=color;for(const btn of palette.children)btn.setAttribute('aria-pressed',String(btn===b));};palette.append(b);
   }
   areas.forEach((area,i)=>{const b=document.createElement('button');b.textContent=area;b.onclick=()=>fill(i);parts.append(b);});
   modal.querySelector('.atelier-pin').onclick=()=>{data.pinned=[...data.picture];refreshDisplay(2);save();status.textContent='Pinned to the gallery wall.';};
 }
 function refreshWorkers(initial=false){
   if(!id||id==='studio')return;
   const workers=breakOptions?.workers?.()||[];
   BakeryVillageNeighbors.syncWorkers(people,board,room,id,workers,()=>nextWorkerIndex++,initial);
   if(destination>=3&&!people.some(p=>p.index===destination)){destination=null;route=[];}
 }
 function interact(index){
   if(!id||document.querySelector('dialog[open]'))return;
   if(index===-1){exit();return;}
   if(index>=3){
     refreshWorkers();
     const person=people.find(p=>p.index===index);
     if(person?.worker)breakOptions?.onTalk?.(person.worker);
     else if(person)BakeryVillageNeighbors.talk(person);
     return;
   }
   const [label,title,line]=activities[id][index];
   if(id==='studio'){atStudio(index,title);return;}
   if(id==='florist'&&index===2){
     const stems=[];
     const bloom={Daisy:'🌼',Tulip:'🌷',Sunflower:'🌻'};
     showModal('<h2 id="dialog-title">'+title+'</h2><p>'+line+'</p><div class="village-stems">'+Object.keys(bloom).map(k=>'<button data-stem="'+k+'">'+bloom[k]+' '+k+'</button>').join('')+'</div><p role="status" id="village-bouquet"></p>','Back to the shop',()=>modal.close());
     for(const b of modal.querySelectorAll('[data-stem]'))b.onclick=()=>{
       stems.push(b.dataset.stem);const ready=stems.length===3;
       modal.querySelector('#village-bouquet').textContent=stems.map(k=>bloom[k]).join(' ')+(ready?' · Tied with a lilac ribbon.':'');
       if(ready)modal.querySelectorAll('[data-stem]').forEach(el=>el.disabled=true);
     };
   }else showModal('<h2 id="dialog-title">'+title+'</h2><p>'+line+'</p>',id==='library'?'Close the book':'Back to the flowers',()=>modal.close());
 }
 function points(){return [...currentLayout.map(([,x,y],index)=>({x,y:y+20,index})),door,...people.map(({x,y,index})=>({x,y,index}))];}
 function nearPoint(){return points().sort((a,b)=>Math.hypot(position.x-a.x,position.y-a.y)-Math.hypot(position.x-b.x,position.y-b.y)).find(p=>Math.hypot(position.x-p.x,position.y-p.y)<48&&room.clear(position,p));}
 function beginRoute(to,index){
   keys.clear();route=room.route(position,to);destination=index;
   if(index>=3&&route.length){
     const end=route.at(-1),previous=route.at(-2)||position;
     const dx=previous.x-end.x,dy=previous.y-end.y,d=Math.hypot(dx,dy);
     if(d>0){const step=Math.min(31,d);route[route.length-1]={x:end.x+step*dx/d,y:end.y+step*dy/d};}
   }
 }
 function tick(now){
   if(!id)return;
   if(now>=nextRosterCheck){refreshWorkers();nextRosterCheck=now+450;}
   const dt=Math.min(.05,(now-previous)/1000);previous=now;
   let dx=0,dy=0;
   if(document.querySelector('dialog[open]')){keys.clear();route=[];destination=null;}
   else if(keys.size){
     for(const key of keys){dx+=directions[key][0];dy+=directions[key][1];}
     const length=Math.hypot(dx,dy);if(length)room.move(position,dx*205*dt/length,dy*205*dt/length);
   }else if(route.length){
     const p=route[0],distance=Math.hypot(p.x-position.x,p.y-position.y);
     dx=p.x-position.x;dy=p.y-position.y;
     if(distance<=dt*205){position={...p};route.shift();}else{position.x+=dx/distance*dt*205;position.y+=dy/distance*dt*205;}
     if(!route.length&&destination!=null){const index=destination;destination=null;const target=points().find(p=>p.index===index);if(target&&Math.hypot(position.x-target.x,position.y-target.y)<48&&room.clear(position,target))interact(index);if(!id)return;}
   }
   if(!document.querySelector('dialog[open]'))BakeryVillageNeighbors.update(people,room,dt,destination,position);
   actor.style.left=position.x/9+'%';actor.style.top=position.y/5.2+'%';actor.style.zIndex=Math.round(position.y);
   visual.classList.toggle('walking',Boolean(dx||dy));if(dx)visual.dataset.facing=dx<0?'left':'right';
   const point=nearPoint();near=point?.index;
   action.disabled=near==null;action.textContent=near==null?'Walk up to a display':near===-1?'E · Outside':near>=3?'E · Talk to '+people.find(p=>p.index===near).name:'E · '+activities[id][near][0];
   raf=requestAnimationFrame(tick);
 }
 function mount(){
   root=document.createElement('section');root.className='village-room';root.innerHTML='<div class="village-heading"><h1></h1><p>Walk with WASD or arrows. Tap a neighbor or display, or walk up and press E.</p></div><div class="village-board" tabindex="0" aria-label="Walkable interior"></div><button class="village-act"></button>';document.querySelector('.shell').append(root);
   board=root.querySelector('.village-board');action=root.querySelector('.village-act');action.onclick=()=>near!=null&&interact(near);
   board.onclick=e=>{
     const b=e.target.closest('[data-object]');if(b){const i=Number(b.dataset.object);beginRoute(points().find(p=>p.index===i),i);return;}
     const r=board.getBoundingClientRect();beginRoute({x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*520/r.height},null);
   };
   window.addEventListener('keydown',e=>{
     if(!id||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
     const k=e.key.toLowerCase();if(directions[k]){e.preventDefault();route=[];destination=null;keys.add(k);}else if(k==='e'&&!e.repeat&&near!=null){e.preventDefault();interact(near);}
   });
   window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
 }
 function show(key,animal,onExit,options){
   exit=onExit;
   if(id===key&&avatar===animal&&activePlace===state.place){breakOptions=options;refreshWorkers();return;}
   if(!root)mount();hide();id=key;breakOptions=options;nextWorkerIndex=7;nextRosterCheck=0;avatar=animal;activePlace=state.place;currentLayout=stations(id,activePlace);root.hidden=false;document.body.classList.add('in-village-room');
   root.querySelector('h1').textContent=names[id];board.innerHTML='<div class="village-back">'+background(id,activePlace)+'</div>';
   const solids=[];
   currentLayout.forEach(([type,x,y,w,h],i)=>{
     const b=document.createElement('button');b.type='button';b.className='village-object';b.dataset.object=i;b.setAttribute('aria-label',activities[id][i][0]);b.innerHTML=art(furniture(type,w,h),w,h)+'<span>'+activities[id][i][0]+'</span>';
     Object.assign(b.style,{left:((x-w/2)/9)+'%',top:(y-h)/5.2+'%',width:w/9+'%',height:h/5.2+'%',zIndex:Math.round(y)});
     board.append(b);solids.push([x-w/2-4,y-35,x+w/2+4,y+7]);
   });
   const decorPieces=BakeryVillageDecor.pieces(id,activePlace);
   for(const {x,y,w,h,svg,footprint} of decorPieces){
     const el=document.createElement('div');el.className='village-prop';el.setAttribute('aria-hidden','true');
     Object.assign(el.style,{left:(x-w/2)/9+'%',top:(y-h)/5.2+'%',width:w/9+'%',height:h/5.2+'%',zIndex:Math.round(y)});
     el.innerHTML=art(svg,w,h);board.append(el);if(footprint)solids.push(footprint);
   }
   const out=document.createElement('button');out.className='village-door';out.dataset.object='-1';out.textContent='Outside';board.append(out);
   actor=document.createElement('div');actor.className='village-player';visual=BakeryStreetActors.create(animal);actor.append(visual);board.append(actor);
   room=BakeryStreetGeometry.createRoom(solids,{left:28,right:872,top:172,bottom:501});position={...door};people=BakeryVillageNeighbors.populate(id,board,room,state.place,currentLayout,decorPieces);refreshWorkers(true);previous=performance.now();near=-1;
   board.focus({preventScroll:true});raf=requestAnimationFrame(tick);
 }
 function hide(){id=null;breakOptions=null;people=[];keys.clear();route=[];destination=null;near=null;cancelAnimationFrame(raf);if(root)root.hidden=true;document.body.classList.remove('in-village-room');}
 return {names,show,hide};
})();
