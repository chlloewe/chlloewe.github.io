(() => {
  'use strict';
  const W=900,H=540,step=12;
  const guestName=t=>t.guestName||window.BakeryCharacters.guests[t.guest]?.name||'Guest';
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function navigation(furniture){
    const accessible=(x,y)=>x>=22&&x<=878&&y>=117&&y<=515&&!furniture.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
    const cells=[];
    for(let row=0;row<34;row++)for(let col=0;col<72;col++){
      const x=24+col*step,y=119+row*step;
      if(accessible(x,y))cells.push({x,y,id:row*72+col});
    }
    const byId=new Map(cells.map(c=>[c.id,c]));
    const closest=p=>cells.reduce((a,b)=>distance(p,a)<distance(p,b)?a:b);
    function route(from,to){
      const start=closest(from),end=closest(to),queue=[start],back=new Map([[start.id,null]]);
      for(let i=0;i<queue.length;i++){
        const c=queue[i];if(c===end)break;
        for(const offset of [-72,72,-1,1]){
          const n=byId.get(c.id+offset);
          if(!n||Math.abs(c.x-n.x)>step||back.has(n.id))continue;
          back.set(n.id,c);queue.push(n);
        }
      }
      if(!back.has(end.id))return [];
      const points=[];for(let p=end;p;p=back.get(p.id))points.push(p);
      points.reverse();if(accessible(to.x,to.y))points.push(to);
      // Remove intermediate cells on straight stretches.
      return points.filter((p,i)=>i===0||i===points.length-1||
        !((points[i-1].x===p.x&&p.x===points[i+1].x)||(points[i-1].y===p.y&&p.y===points[i+1].y)));
    }
    return {route,accessible,closest};
  }
  function travel(actor,path,speed){
    let moved=false;
    while(path.length&&speed>0){
      const next=path[0],d=distance(actor,next);
      if(d<.01){path.shift();continue;}
      const n=Math.min(speed,d);actor.x+=(next.x-actor.x)*n/d;actor.y+=(next.y-actor.y)*n/d;
      moved=true;speed-=n;if(n===d)path.shift();
    }
    return moved;
  }
  const layouts=new Map();
  function roomLayout(place){
    if(layouts.has(place))return layouts.get(place);
    const plan=window.BakeryRoom.layout(place);
    const counter={x:plan.counter+112,y:230};
    const door={x:plan.door,y:125},entry={x:plan.entry,y:508},line={x:counter.x+6,y:300};
    const spots=[counter,{x:plan.tables[0][0]+86,y:plan.tables[0][1]},{x:counter.x+108,y:counter.y},{x:plan.tables[1][0]+86,y:plan.tables[1][1]},{x:plan.tables[2][0]+86,y:plan.tables[2][1]}];
    const blocks=[[plan.counter-6,85,plan.counter+307,199],[plan.trolley-36,268,plan.trolley+36,307],
      ...plan.tables.map(([x,y])=>[x-52,y-25,x+52,y+22])];
    const {accessible,closest,route}=navigation(blocks);
    const candidates=[];
    for(let y=248;y<493;y+=59)for(let x=54;x<855;x+=61){
      if(accessible(x,y)&&plan.tables.every(([tx,ty])=>Math.abs(x-tx)>122||Math.abs(y-ty)>56)&&distance({x,y},line)>43)candidates.push({x,y});
    }
    const crowdSlots=[line,...candidates.filter(p=>distance(p,line)>42).sort((a,b)=>distance(a,line)-distance(b,line))];
    const room={plan,door,entry,line,spots,accessible,closest,route,crowdSlots};
    layouts.set(place,room);return room;
  }
  const roleNames={take:'Server',bake:'Baker',deliver:'Delivery'};
  function jobStops(role,room,orderNumber){
    const {plan,closest,door,spots}=room,spot=spots[orderNumber%spots.length];
    const rail=closest({x:plan.counter+243,y:212});
    const customer=closest({x:spot.x+(spot===spots[0]?48:12),y:spot.y+36});
    if(role==='take')return [
      {to:customer,hold:1.3,label:'Taking order',waitForGuest:true},
      {to:rail,hold:.7,label:'Posting ticket',carry:true}
    ];
    if(role==='bake')return [
      {to:door,hold:3.3,label:'Baking…'},
      {to:rail,hold:.9,label:'Packing cake',carry:true}
    ];
    return [
      {to:rail,hold:1,label:'Picking up cake'},
      {to:customer,hold:1.2,label:'Serving cake',carry:true,waitForGuest:true}
    ];
  }
  function advanceCrew(place,workers,taskOrTasks,orderNumber,dt,guestReady=true,bakeSpeed=1){
    const tasks=Array.isArray(taskOrTasks)?taskOrTasks:taskOrTasks?[taskOrTasks]:[];
    const room=roomLayout(place),{entry,plan,door,closest,route}=room;
    const visible=[];
    const completions=[];
    for(const [index,worker] of workers.entries()){
      if(!roleNames[worker.role])continue;
      const id=String(worker.id??worker.name??index);
      // This object belongs to the saved employee, independent of the floor canvas.
      const a=worker.motion;
      if(worker.off){
        if(a.place!==place||a.away)continue;
        if(!a.leaving){a.leaving=true;a.path=route(a,entry);a.token=null;a.carrying=false;}
        a.working=false;a.moving=travel(a,a.path,dt*122);
        if(!a.path.length){a.away=true;continue;}
        visible.push([worker.key,a,a.moving,roleNames[worker.role]]);continue;
      }
      if(a.away||a.leaving){a.away=false;a.leaving=false;a.path=[];a.token=null;a.role=null;a.quiet=0;}
      if(a.place!==place||!Number.isFinite(a.x)){
        const station={take:{x:plan.counter+160,y:225},bake:door,deliver:{x:plan.counter+243,y:213}}[worker.role];
        const spawn=worker.firstEntrance&&!a.place?entry:station;
        Object.assign(a,closest({x:spawn.x+10*(index%3),y:spawn.y}),{
          place,path:[],idle:0,lane:index,patrol:0,token:null,role:null
        });
      }
      const task=tasks.find(job=>String(job.workerId)===id&&job.role===worker.role);
      const jobNumber=task?.number??orderNumber;
      const active=Boolean(task);a.quiet=active?0:(a.quiet||0)+dt;
      const token=active?task.token:null;
      if(a.token!==token||a.role!==worker.role){
        a.role=worker.role;a.token=token;a.stops=active?jobStops(worker.role,room,task.slot??jobNumber):null;
        a.waitingAtStation=false;a.stage=0;a.started=false;a.done=false;a.path=[];a.idle=0;a.carrying=false;
      }
      a.moving=false;a.working=false;a.caption=roleNames[worker.role];
      if(active&&!a.done){
        const stop=a.stops[a.stage];
        if(!a.started){
          a.path=route(a,stop.to);a.hold=stop.hold;a.started=true;a.carrying=!!stop.carry;
        }
        if(dt>0){
          a.moving=travel(a,a.path,dt*128);
          if(!a.path.length&&(!stop.waitForGuest||(typeof guestReady==='function'?guestReady(jobNumber):guestReady))){
            a.caption=stop.label;a.working=true;
            const speed=worker.role==='bake'&&Number.isFinite(bakeSpeed)?Math.max(1,bakeSpeed):1;
            a.hold-=dt*speed;
            if(a.hold<=0){
              a.stage++;a.started=false;
              if(a.stage>=a.stops.length){
                a.done=true;a.carrying=false;
                completions.push(token);
              }
            }
          }
        }
      }else if(!active&&dt>0){
        if(!a.waitingAtStation){
          const x=worker.role==='take'?plan.counter+118:worker.role==='bake'?door.x:plan.counter+243;
          a.path=route(a,closest({x:x+(a.lane%2)*24,y:237+(a.lane%3)*12}));
          a.waitingAtStation=true;
        }
        a.moving=travel(a,a.path,dt*86);
      }
      visible.push([worker.key,a,a.moving,roleNames[worker.role]]);
    }
    return {visible,completions,completed:completions[0]??null};
  }
  const customerLimit=15;
  const diningRooms=new Map();
  function mount(canvas,options){
    const decorSignature=o=>JSON.stringify([o.owned||[],o.placements||[],o.editDecor]);
    let opts={...options},decorKey=decorSignature(opts),lastNear,frame=0,prev=0,live=true,background=null;
    const ctx=canvas.getContext('2d'),images=new Map(),keys=new Set(),motion=matchMedia('(prefers-reduced-motion: reduce)');
    let door,entry,line,spots,plan,accessible,closest,route,crowdSlots;
    function loadLayout(){
      ({plan,door,entry,line,spots,accessible,closest,route,crowdSlots}=roomLayout(opts.place));
    }
    loadLayout();
    const me=opts.enteringFromStreet?{...entry}:opts.phase==='deliver'?{...door}:{...closest({x:entry.x+45,y:356})};
    let preview=opts.editPoint?{x:opts.editPoint.x*W,y:opts.editPoint.y*H}:null;
    let dragPointer=null;
    let playerPath=[];
    const visitors=new Map(),departures=[],queueActors=new Map();
    let queuePlaces;
    function tickets(){
      return opts.serviceTickets??[{number:opts.orderNumber,guest:opts.guest,guestName:opts.guestName,phase:opts.phase}];
    }
    function tasks(){return opts.workerTasks??(opts.workerTask?[opts.workerTask]:[]);}
    function syncVisitors(){
      const jobs=tickets().slice(0,customerLimit),jobNumbers=new Set(jobs.map(t=>t.number));
      const staying=(opts.questVisitors||[]).filter(t=>!jobNumbers.has(t.number)).slice(0,customerLimit-jobs.length);
      const liveTickets=[...jobs,...staying],ids=new Set(liveTickets.map(ticket=>ticket.number));
      for(const [number,v] of visitors){
        if(ids.has(number))continue;
        departures.push({...v,path:route(v,entry)});visitors.delete(number);
      }
      for(const ticket of liveTickets){
        let v=visitors.get(ticket.number);
        // A newly registered favor can restore the same guest during their exit.
        const returning=v?-1:departures.findIndex(d=>d.ticket.number===ticket.number);
        if(returning>=0){
          v=departures.splice(returning,1)[0];visitors.set(ticket.number,v);
          v.waitX=null;v.waitY=null;
          if(ticket.phase!=='favor'){v.waitForSeat=null;v.path=route(v,spots[ticket.slot??ticket.number%spots.length]);}
        }
        if(ticket.phase==='favor'){
          if(v)v.waitForSeat=null;
          const i=staying.indexOf(ticket),wait=closest({x:210+(i%6)*93,y:352+Math.floor(i/6)%3*47});
          if(!v){v={...wait,path:[],moving:false};visitors.set(ticket.number,v);}
          else if(v.ticket.phase!=='favor'||v.waitX!==wait.x||v.waitY!==wait.y)v.path=route(v,wait);
          v.waitX=wait.x;v.waitY=wait.y;
        }else if(!v){
          const seat=spots[ticket.slot??ticket.number%spots.length],walking=ticket.phase==='take'&&!motion.matches;
          const waitForSeat=[...departures,...visitors.values()].some(other=>distance(other,seat)<28);
          const queued=queueActors.get(ticket.queueId);
          const start=queued||((walking||waitForSeat)?closest({x:entry.x+((ticket.slot??ticket.number%spots.length)-1)*20,y:entry.y}):seat);
          v={x:start.x,y:start.y,path:(queued||walking)&&!waitForSeat?route(start,seat):[],moving:false,waitForSeat:waitForSeat?seat:null};
          if(queued)queueActors.delete(ticket.queueId);
          visitors.set(ticket.number,v);
        }
        v.ticket=ticket;
      }
    }
    syncVisitors();
    function sprite(key){
      if(!images.has(key)){const thumb=document.createElement('canvas');window.drawMini(thumb,key);images.set(key,thumb);}
      return images.get(key);
    }
    function oval(x,y,rx,ry,color){
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    }
    function box(x,y,w,h,r,fill,stroke){
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=1.6;ctx.strokeStyle=stroke;ctx.stroke();}
    }
    function label(s,x,y,active=false,tail=false){
      ctx.font='bold '+(active?'15':'12')+'px "Trebuchet MS", sans-serif';const width=ctx.measureText(s).width+20;
      box(x-width/2,y-20,width,25,11,active?'#fff8e2':'#fffaf0',active?'#bd8694':'#c8b29d');
      if(tail){ctx.beginPath();ctx.moveTo(x-5,y+4);ctx.lineTo(x,y+10);ctx.lineTo(x+6,y+4);ctx.fillStyle='#fff8e2';ctx.fill();ctx.strokeStyle='#bd8694';ctx.stroke();}
      ctx.textAlign='center';ctx.fillStyle='#634952';ctx.fillText(s,x,y-3);
    }
    const wardrobe=[
      ['#9bb9be','#f5dfad'],['#c6accf','#fff1da'],['#e6a48f','#964f5e'],
      ['#acc391','#f4e2aa'],['#a8b9dc','#fff1de'],['#e6b1c3','#99719f']
    ];
    function outfit(variant){
      const [fabric,accent]=wardrobe[variant];
      box(-18,-22,36,18,6,fabric,'#937878');
      if(variant===0){ // Sailor collar and tie.
        ctx.beginPath();ctx.moveTo(-15,-21);ctx.lineTo(0,-11);ctx.lineTo(15,-21);ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.stroke();
        box(-2,-13,5,8,2,accent);oval(6,-63,13,4,accent,'#92756c');
      }else if(variant===1){ // Pinafore and daisy hair clip.
        box(-9,-22,18,15,3,accent);box(-10,-25,4,9,2,accent);box(6,-25,4,9,2,accent);
        for(let i=0;i<5;i++)oval(17+Math.cos(i*1.257)*5,-60+Math.sin(i*1.257)*5,4,4,'#fff3d8');
        oval(17,-60,3,3,'#efbd6d');
      }else if(variant===2){ // Cable scarf and a tilted berry beret.
        box(-19,-25,38,7,3,accent);box(5,-24,7,17,3,accent);
        oval(-7,-65,15,5,accent);oval(-10,-69,2,3,'#78555a');
      }else if(variant===3){ // Button-up cardigan with bow tie.
        box(-1,-21,2,16,1,accent);for(const y of [-17,-11,-6])oval(1,y,1.4,1.4,'#786e60');
        oval(-4,-23,5,3.4,accent);oval(4,-23,5,3.4,accent);oval(0,-23,2,2,'#bf8a77');
      }else if(variant===4){ // Striped sweater with matching knit cap.
        for(const y of [-17,-10])box(-16,y,32,3,1,accent);
        oval(-4,-66,12,6,fabric);box(-17,-65,27,4,2,accent);oval(-4,-73,4,4,accent);
      }else{ // Polka-dot dress and ribbon.
        ctx.beginPath();ctx.moveTo(-12,-19);ctx.lineTo(12,-19);ctx.lineTo(21,-3);ctx.lineTo(-21,-3);ctx.closePath();ctx.fillStyle=fabric;ctx.fill();
        for(const x of [-10,0,10])oval(x,-8,1.6,1.6,accent);
        oval(-19,-62,5,4,accent);oval(-10,-63,5,4,accent);oval(-14,-62,2.4,2.4,'#f9e1c5');
      }
    }
    function actor(key,a,time,moving,role,variant=0){
      const you=role==='player',size=you?68:63;
      const bob=motion.matches?0:moving?Math.sin(time/70)*2:Math.sin(time/650+a.x)*.6;
      const seated=!moving&&!a.path?.length&&(a.stop?.kind==='seat'||a.ticket&&a.ticket.phase!=='favor'&&!a.waitForSeat&&[1,3,4].includes(a.ticket.slot??a.ticket.number%spots.length));
      const foot=moving&&!motion.matches?Math.sin(time/90)*2.6:0;
      ctx.save();ctx.translate(a.x,a.y);oval(0,2,25,7, '#765b5733');
      if(you){ctx.beginPath();ctx.ellipse(0,2,29,9,0,0,Math.PI*2);ctx.strokeStyle='#c26585';ctx.lineWidth=2;ctx.stroke();}
      oval(seated?-14:-10,foot-2,8,4,'#816963');oval(seated?14:10,-foot-2,8,4,'#816963');
      ctx.translate(0,bob+(seated?6:0));
      box(-18,-25,36,22,8,you?'#d9839a':'#afbfac','#967f73');
      ctx.drawImage(sprite(key),-size/2,-size-11,size,size);
      if(['guest','waiting','diner','leaving'].includes(role))outfit(variant%wardrobe.length);
      if(you){
        box(-14,-21,28,14,4,'#fff2db','#cfad9d');box(-7,-17,14,7,3,'#f5c4cc');
        const ready=tickets().filter(ticket=>ticket.phase==='deliver'&&
          !tasks().some(task=>task.role==='deliver'&&(task.number??opts.orderNumber)===ticket.number));
        for(let i=0;i<ready.length;i++){
          const y=-29-i*11,x=6+(i%2)*2;
          box(x,y,31,13,3,'#ffe1a7','#ba8b75');box(x-1,y-2,33,5,2,i%2?'#f8d0d5':'#fbebc5','#ba8b75');
          ctx.fillStyle='#d48aa0';ctx.fillRect(x+13,y-2,4,16);
        }
      }
      if(a.stop?.remark&&!a.path?.length&&a.hold>.6){
        const action=a.stop.remark[1];
        if(action==='book'){
          box(-17,-23,17,13,2,'#ffdbaa','#967364');box(0,-23,17,13,2,'#fff2cd','#967364');
          box(Math.round(Math.sin(time/560)*5)-1,-22,2,12,1,'#c3a677');
          for(const x of [-13,4])for(const y of [-19,-15])box(x,y,8,1,0,'#b99b82');
        }
        else if(action==='taste'){
          const lift=motion.matches?0:Math.max(0,Math.sin(time/500))*5;
          oval(8,-19,13,3,'#eff3df');box(0,-26,15,7,2,'#e6b185');box(0,-28,15,3,1,'#f7c1d3');
          box(17,-23-lift,2,12,1,'#8f9491');oval(18,-25-lift,4,2,'#d9af8b');
        }
        else if(action==='flower'){
          ctx.save();ctx.translate(16,-22);ctx.rotate(-.28);
          box(-1,-11,2,14,1,'#729770');for(let i=0;i<5;i++)oval(Math.cos(i*1.257)*4,-13+Math.sin(i*1.257)*4,3,3,'#e9a6ba');oval(0,-13,2,2,'#eac173');ctx.restore();
        }
        else if(action==='cup'){ctx.save();ctx.translate(0,motion.matches?0:-Math.max(0,Math.sin(time/550))*5);oval(14,-19,5,5,'#e9b1c5');box(0,-24,14,12,4,'#f9deeb','#bc90a0');oval(7,-23,6,2,'#977a63');ctx.restore();}
        else{
          ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ad6580';
          ctx.fillText(action==='flower'?'✿':action==='step'?'♫':'♡',23,-55);
        }
      }
      if(['Server','Baker','Delivery'].includes(role)){
        box(-13,-23,26,14,4,'#eff5dd','#9eaf97');
        if(role==='Baker'){box(-15,-size-9,30,8,3,'#fff8e6','#bca893');for(const x of [-10,0,10])oval(x,-size-9,7,6,'#fff8e6');}
        if((role==='Delivery'||role==='Baker')&&a.carrying){box(6,-28,25,17,3,'#ffe6ab','#bc947c');box(5,-30,27,5,2,'#ffc7cf','#bc947c');}
      }
      if(role==='Server'&&a.carrying){box(8,-33,17,21,2,'#fff7d8','#a18671');box(11,-28,9,2,1,'#b69786');box(11,-23,7,2,1,'#b69786');}
      if(role==='Baker'&&a.working){oval(12,-25,12,5,'#c1d6c3');box(10,-34,3,11,1,'#ab896d');}
      ctx.restore();
      if(you)label('YOU',a.x,a.y-size-22);
    }
    const roleColors={Server:['#def3eb','#245545'],Baker:['#ffe9c9','#734020'],Delivery:['#e8e3ff','#483765']};
    function crewBadges(actors){
      const occupied=[];
      const size=Math.min(23,Math.max(16,13*W/canvas.clientWidth));
      for(const [,worker,,role] of actors){
        if(!Object.hasOwn(roleColors,role))continue;
        const [fill,ink]=roleColors[role],title=role.toUpperCase();
        ctx.font='900 '+size+'px "Trebuchet MS", sans-serif';
        const width=ctx.measureText(title).width+18;
        const working=worker.working&&worker.caption!==role&&distance(worker,me)<85;
        const height=size+8+(working?24:0);
        const x=Math.max(width/2,Math.min(W-width/2,worker.x));
        let y=Math.min(H-height-2,worker.y+1);
        for(const other of occupied.slice().sort((a,b)=>b.y-a.y)){
          if(Math.abs(x-other.x)<(width+other.width)/2+3&&y<other.y+other.height+3&&y+height>other.y-3)y=other.y-height-3;
        }
        y=Math.max(2,y);occupied.push({x,y,width,height});
        if(y<worker.y-8){
          ctx.beginPath();ctx.moveTo(worker.x,worker.y);ctx.lineTo(x,y+height);ctx.lineWidth=1.5;ctx.strokeStyle=ink;ctx.stroke();
        }
        box(x-width/2,y,width,size+8,8,fill,ink);
        ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText(title,x,y+size);
        if(working)label(worker.caption,x,y+size+28);
      }
    }
    function walkCrew(dt){
      const result=advanceCrew(opts.place,opts.workers||[],tasks(),opts.orderNumber,dt,
        number=>visitors.has(number)&&!visitors.get(number).waitForSeat&&!visitors.get(number).path.length,opts.bakeSpeed);
      for(const token of result.completions)opts.onWorkerDone?.(token);
      return result.visible;
    }
    function near(){
      if(opts.editDecor)return null;
      if(distance(me,door)<73)return 'kitchen';
      if(distance(me,entry)<48)return 'street';
      let closestGuest=null,limit=90;
      for(const v of visitors.values()){
        if(v.waitForSeat||v.path.length||(v.ticket.phase==='bake'&&!opts.questFor?.(v.ticket.number)))continue;
        const d=distance(me,v);
        if(d<limit){limit=d;closestGuest=v.ticket.number;}
      }
      return closestGuest;
    }
    function targetArgs(target){return typeof target==='number'?['guest',target]:[target];}
    function act(){const target=near();if(target!==null){playerPath=[];opts.onAction?.(...targetArgs(target));}}
    function pointAt(e){
      const r=canvas.getBoundingClientRect();
      return {x:Math.max(0,Math.min(W,(e.clientX-r.left)*W/r.width)),y:Math.max(0,Math.min(H,(e.clientY-r.top)*H/r.height))};
    }
    function movePreview(p){
      preview=p;opts.onPreview?.(p.x/W,p.y/H);
    }
    function startDrag(e){
      if(!opts.editDecor||dragPointer!==null||e.button!==0)return;
      dragPointer=e.pointerId;
      canvas.setPointerCapture?.(e.pointerId);canvas.focus({preventScroll:true});
      movePreview(pointAt(e));
    }
    function aim(e){if(opts.editDecor&&dragPointer===e.pointerId)movePreview(pointAt(e));}
    function cancelDrag(){dragPointer=null;}
    function click(e){
      const p=pointAt(e);
      canvas.focus({preventScroll:true});keys.clear();
      if(opts.editDecor){if(e.pointerId===dragPointer)movePreview(p);cancelDrag();return;}
      playerPath=route(me,p);
    }
    function keyDown(e){
      if(!live||document.querySelector('dialog[open]')||!canvas.getClientRects().length||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
      const k=e.key.toLowerCase();
      if(opts.editDecor){
        if(e.target!==canvas)return;
        preview??={x:W/2,y:H/2};
        const dirs={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
        if(dirs[k]){e.preventDefault();movePreview({x:Math.max(0,Math.min(W,preview.x+dirs[k][0]*6)),y:Math.max(0,Math.min(H,preview.y+dirs[k][1]*6))});}
        if(k==='escape'){e.preventDefault();opts.onCancel?.();}
        if(k==='enter'&&!e.repeat){e.preventDefault();opts.onPlace?.();}
        return;
      }
      if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(k)){
        e.preventDefault();keys.add(k);playerPath=[];
      }else if((k==='e'||(k===' '&&(e.target===canvas||e.target===document.body)))&&!e.repeat){e.preventDefault();act();}
    }
    function keyUp(e){keys.delete(e.key.toLowerCase());}
    function blur(){keys.clear();}
    const remarks={
      bookshelf:['A new recipe!','book'],berryRug:['Berry cute!','step'],ginghamRunner:['Soft on my paws!','step'],
      flowers:['Smells so sweet!','flower'],lemonTree:['Little lemons!','flower'],bunting:['Love the colors!','heart'],
      lanterns:['So sparkly!','heart'],sign:['Ooh, today’s special!','heart'],teaTable:['Tea time!','cup'],
      booth:['So cozy!','cup'],seat:['A seat for me!','cup'],cakeCart:['A taste of today’s cake!','taste']
    };
    let dining,seats=[],exhibits=[];
    function loadDining(){
      if(!diningRooms.has(opts.place))diningRooms.set(opts.place,{patrons:[],used:new Map(),turn:0});
      dining=diningRooms.get(opts.place);
    }
    function refreshPlaces(){
      queuePlaces=null;seats=[];exhibits=[];
      const furnishings=(opts.placements||[]).filter(copy=>copy.id!==opts.editDecor);
      const reserved=[door,entry,line,...spots,...[...visitors.values()].filter(v=>v.waitX!=null).map(v=>({x:v.waitX,y:v.waitY}))];
      const seatingOffsets={seat:[[-14,-7],[17,15]],booth:[[-24,4],[24,4]],teaTable:[[-60,0],[60,0]]};
      function addSeat(id,x,y,remark){
        const at={x,y};
        if(!accessible(x,y)||reserved.some(p=>distance(p,at)<38)||seats.some(s=>distance(s.at,at)<34))return;
        seats.push({id,at,kind:'seat',remark});
      }
      for(const [i,[x,y]] of plan.tables.entries())addSeat('table-'+i,x-82,y,['Tea and cake!','cup']);
      for(const copy of furnishings){
        const item=window.BakeryThemedDecor?.byId[copy.key];
        const x=copy.x*W,y=copy.y*H,offsets=seatingOffsets[copy.key]||item?.seats,remark=remarks[copy.key]||item?.remark||['So pretty!','heart'];
        if(offsets){
          offsets.forEach(([dx,dy],i)=>addSeat(copy.id+'-'+i,x+dx,y+dy,remark));
        }else{
          const at=closest({x:x+20,y:y+24});
          if(distance(at,{x,y})<92&&reserved.every(p=>distance(p,at)>34))exhibits.push({id:copy.id,at,kind:'visit',remark});
        }
      }
      const choices=[...seats,...exhibits];
      for(const p of dining.patrons){
        if(!p.stop||p.stop.kind==='exit')continue;
        const next=choices.find(s=>s.id===p.stop.id);
        if(!next||distance(next.at,p.stop.at)>1){p.stop=null;p.path=[];}
      }
    }
    const dinerKeys=['deer','otter','bean','fox','mochi','pip','miso','frog','hedgehog'];
    function nextActivity(p){
      const others=dining.patrons.filter(other=>other!==p);
      const available=list=>list.filter(s=>!others.some(other=>other.stop?.id===s.id||
        distance(other,s.at)<32||(other.stop&&distance(other.stop.at,s.at)<32))&&
        ![...visitors.values(),...departures].some(v=>distance(v,s.at)<32))
        .sort((a,b)=>(dining.used.get(a.id)||0)-(dining.used.get(b.id)||0));
      const preferVisit=(p.visit+p.index)%2===1&&exhibits.length>0;
      const primary=available(preferVisit?exhibits:seats),secondary=available(preferVisit?seats:exhibits);
      const stop=p.visit<4&&(primary[0]||secondary[0]);
      if(!stop){p.stop={id:'exit',kind:'exit',at:entry};p.path=route(p,entry);return;}
      p.stop=stop;dining.used.set(stop.id,++dining.turn);
      p.hold=stop.kind==='seat'?8+(p.index*3+p.visit)%8:4+(p.index+p.visit)%3;
      p.path=route(p,stop.at);p.visit++;
      if(motion.matches){Object.assign(p,stop.at);p.path=[];}
    }
    function occupancy(){
      return visitors.size+departures.length+dining.patrons.filter(p=>!p.outside).length;
    }
    function advanceQueue(dt,seed=false){
      const servedIds=new Set([...visitors.values(),...departures].map(v=>v.ticket.queueId));
      const waiting=[],ids=new Set(),space=customerLimit-occupancy();
      for(const guest of opts.indoorQueue||[]){
        if(waiting.length>=space)break;
        if(servedIds.has(guest.id)||ids.has(guest.id))continue;
        waiting.push(guest);ids.add(guest.id);
      }
      for(const id of queueActors.keys())if(!ids.has(id))queueActors.delete(id);
      if(!waiting.length)return;
      if(!queuePlaces){
        const reserved=[...seats.map(s=>s.at),...spots,...[...visitors.values()].filter(v=>v.waitX!=null).map(v=>({x:v.waitX,y:v.waitY}))];
        const free=[],fallback=[];
        for(const at of crowdSlots)(reserved.some(p=>distance(p,at)<37)?fallback:free).push(at);
        queuePlaces=[...free,...fallback];
      }
      let arrivals=0;
      waiting.forEach((guest,i)=>{
        const at=queuePlaces[i];
        let a=queueActors.get(guest.id);
        if(!a){
          const offset=arrivals++,start=seed||motion.matches?at:closest({x:entry.x+[0,-22,22,-42,42][offset%5],y:entry.y-Math.floor(offset/5)*9});
          const variant=Array.from(String(guest.id)).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
          a={x:start.x,y:start.y,key:guest.key,name:guest.name,variant,path:[],at:null};queueActors.set(guest.id,a);
        }
        if(!a.at||distance(a.at,at)>.01){
          a.at=at;
          if(motion.matches){Object.assign(a,at);a.path=[];}
          else a.path=distance(a,at)<.01?[]:route(a,at);
        }
        a.moving=travel(a,a.path,dt*130);
      });
    }
    function fitCustomers(){
      // Ticket and favor guests keep their places. Departures normally walk to the door.
      const available=customerLimit-visitors.size;
      if(departures.length>available)departures.splice(0,departures.length-available);
      let space=available-departures.length;
      for(const p of dining.patrons){
        if(p.outside)continue;
        if(space>0){space--;continue;}
        Object.assign(p,entry,{outside:3,path:[],stop:null,visit:0,moving:false});
      }
    }
    function stroll(dt){
      const patrons=dining.patrons,goal=Math.min(3,seats.length+exhibits.length);
      const admitted=opts.indoorQueue?.length||0;
      while(patrons.length<goal&&occupancy()+admitted<customerLimit){
        const index=patrons.length,start=closest({x:entry.x-36+index*12,y:entry.y-index*4});
        const p={...start,index,appearance:index,visit:0,path:[],stop:null,hold:0,moving:false};
        patrons.push(p);nextActivity(p);
        // Seed the first table guests when the bakery floor first opens.
        if(p.stop.kind==='seat'&&index<3){Object.assign(p,p.stop.at);p.path=[];}
      }
      for(const p of patrons){
        if(p.outside>0){
          if(p.index>=goal||occupancy()+admitted>=customerLimit)continue;
          p.outside=Math.max(0,p.outside-dt);if(p.outside)continue;
        }
        if(!p.stop)nextActivity(p);
        p.moving=travel(p,p.path,dt*122);
        if(p.path.length)continue;
        if(p.stop.kind==='exit'){
          p.appearance=(p.appearance+patrons.length)%dinerKeys.length;
          p.visit=0;p.stop=null;p.hold=0;p.outside=2.5+p.index*.6;
        }else{
          p.hold-=dt;
          if(p.hold<=0){p.stop=null;p.path=[];}
        }
      }
    }
    function chatter(){
      const guests=dining.patrons.filter(p=>p.stop?.remark&&!p.path.length&&p.hold>.6);
      const speaker=guests.find(p=>p.stop.remark[1]==='book')||guests.find(p=>p.stop.kind==='visit')||guests.find(p=>p.hold<4);
      if(!speaker)return;
      let who=speaker,words=speaker.stop.remark[0];
      if(speaker.stop.kind==='seat'){
        const partner=guests.find(p=>p!==speaker&&p.stop.kind==='seat'&&distance(p,speaker)<145)||
          [...visitors.values()].find(v=>!v.path.length&&!v.waitForSeat&&v.ticket.phase!=='favor'&&
            !opts.questFor?.(v.ticket.number)&&distance(v,speaker)<178);
        if(partner){const reply=speaker.hold<2;who=reply?partner:speaker;words=reply?'Save me a bite!':'Sharing a slice?';}
      }
      label(words,Math.max(75,Math.min(W-75,who.x)),Math.max(34,who.y-78),false,true);
    }
    function favorBubbles(lines){
      const placed=[];
      const size=Math.min(43,Math.max(23,17*W/canvas.clientWidth));
      for(const {text,x,y,active} of lines){
        ctx.font='bold '+size+'px "Trebuchet MS", sans-serif';
        const width=ctx.measureText(text).width+43,height=size+15;
        const cx=Math.max(width/2+5,Math.min(W-width/2-5,x));
        let top=Math.max(6,y-87-height);
        for(let i=0;i<=placed.length;i++){
          if(!placed.some(b=>Math.abs(cx-b.x)<(width+b.width)/2+3&&Math.abs(top-b.top)<height+2))break;
          top=top-height-4<4?top+2*(height+4):top-height-4;
        }
        top=Math.max(3,Math.min(H-height-5,top));placed.push({x:cx,top,width});
        const edge=active?'#743658':'#99668b';
        ctx.beginPath();ctx.moveTo(cx-6,top+height-1);ctx.lineTo(Math.max(cx-19,Math.min(cx+19,x)),top+height+7);ctx.lineTo(cx+6,top+height-1);ctx.fillStyle='#fbe9f4';ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke();
        box(cx-width/2,top,width,height,13,'#fff1f8',edge);
        oval(cx-width/2+16,top+height/2,10,10,'#a4517c');
        ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.fillStyle='#fff4cf';ctx.fillText('✦',cx-width/2+16,top+height/2+5);
        ctx.font='bold '+size+'px "Trebuchet MS", sans-serif';ctx.fillStyle='#65304d';ctx.fillText(text,cx+12,top+height/2+size*.33);
      }
    }
    loadDining();refreshPlaces();fitCustomers();stroll(0);advanceQueue(0,true);
    function render(t){
      if(!live)return;
      frame=requestAnimationFrame(render);
      const dt=Math.min(.045,(t-(prev||t))/1000);prev=t;
      if(!canvas.clientWidth||!canvas.clientHeight)return;
      const paused=!!document.querySelector('dialog[open]');
      if(paused)keys.clear();
      const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
      const dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
      let walking=false;
      if(dx||dy){const stride=235*dt/Math.hypot(dx,dy);if(accessible(me.x+dx*stride,me.y))me.x+=dx*stride;if(accessible(me.x,me.y+dy*stride))me.y+=dy*stride;walking=true;}
      else if(!paused)walking=travel(me,playerPath,dt*285);
      for(const v of visitors.values()){
        if(!paused&&v.waitForSeat){
          const seat=v.waitForSeat;
          const occupied=[...departures,...visitors.values()].some(other=>other!==v&&distance(other,seat)<28);
          if(!occupied){v.waitForSeat=null;v.path=route(v,seat);}
        }
        v.moving=!paused&&travel(v,v.path,dt*215);
      }
      if(!paused)for(let i=departures.length-1;i>=0;i--){
        const v=departures[i];travel(v,v.path,dt*205);
        if(!v.path.length)departures.splice(i,1);
      }
      const target=near();
      if(target!==lastNear){lastNear=target;opts.onNear?.(...targetArgs(target));}
      const ratio=Math.min(window.devicePixelRatio||1,2),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;background=null;}
      if(!background){background=document.createElement('canvas');background.width=w;background.height=h;const b=background.getContext('2d');b.scale(w/W,h/H);window.drawRoom(b,opts.place,opts.owned||[],(opts.placements||[]).filter(c=>c.id!==opts.editDecor));}
      ctx.setTransform(w/W,0,0,h/H,0,0);ctx.drawImage(background,0,0,W,H);
      if(playerPath.length){const end=playerPath.at(-1);oval(end.x,end.y,9,4,'#bf7d8d55');}
      // A runner may complete a sale and synchronously change the visitor roster.
      const crew=walkCrew(paused?0:dt);
      if(!live)return;
      if(!paused)stroll(dt);
      const list=[[opts.avatar,me,walking,'player'],...crew];
      for(const p of dining.patrons)if(!p.outside)list.push([dinerKeys[p.appearance],p,p.moving,'diner',p.appearance]);
      for(const v of visitors.values())list.push([v.ticket.guest,v,v.moving,'guest',v.ticket.number]);
      advanceQueue(paused?0:dt);
      for(const a of queueActors.values())list.push([a.key,a,a.moving,'waiting',a.variant]);
      for(const v of departures)list.push([v.ticket.guest,v,true,'leaving',v.ticket.number]);
      for(let i=0;i<list.length;i++)if(list[i][4]===undefined)list[i][4]=i+2;
      list.sort((a,b)=>a[1].y-b[1].y).forEach(([key,a,v,role,variant])=>actor(key,a,t,v,role,variant));
      if(!opts.editDecor&&target==null&&tickets().length<3)chatter();
      const favors=[];
      for(const v of visitors.values()){
        const ticket=v.ticket;
        if(ticket.number===target||ticket.number===opts.orderNumber)label(guestName(ticket),v.x,v.y+22);
        const quest=opts.questFor?.(ticket.number);
        if(quest&&!v.path.length&&(quest!=='About my favor'||target===ticket.number)){
          favors.push({text:(target===ticket.number?'E · ':'')+quest,x:v.x,y:v.y,active:target===ticket.number});
          continue;
        }
        if(!v.path.length&&['take','deliver'].includes(ticket.phase)&&(ticket.number===opts.orderNumber||ticket.number===target)){
          const phrase=ticket.phase==='deliver'?'My order!':[1,3,4].includes(ticket.slot??ticket.number%spots.length)?'Table service?':'Ready to order!';
          label((target===ticket.number?'E · ':'')+phrase,v.x,v.y-91,true,true);
        }
      }
      if(opts.editDecor){
        const p=preview||{x:W/2,y:H/2};
        ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=.67;
        BakeryRoom.drawFurnishing(ctx,opts.editKey,opts.place);
        ctx.restore();
        ctx.save();ctx.strokeStyle='#754a67';ctx.lineWidth=1.8;ctx.setLineDash([4,5]);
        ctx.beginPath();ctx.ellipse(p.x,p.y+4,24,8,0,0,Math.PI*2);ctx.stroke();ctx.restore();
      }
      if(target==='kitchen')label('E · Enter kitchen',door.x,door.y-9,true,true);
      if(target==='street')label('E · Go outside',entry.x,entry.y-43,true,true);
      if(!opts.editDecor){
        crewBadges(list);
        favorBubbles(favors);
      }
    }
    canvas.tabIndex=0;canvas.style.touchAction='manipulation';
    canvas.addEventListener('pointerdown',startDrag);canvas.addEventListener('pointercancel',cancelDrag);canvas.addEventListener('pointermove',aim);canvas.addEventListener('pointerup',click);window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',blur);
    frame=requestAnimationFrame(render);
    return {
      act,occupancy,
      update(next){
        const old=opts;opts={...opts,...next};
        const nextDecor=decorSignature(opts);
        if(old.editDecor!==opts.editDecor){preview=opts.editPoint?{x:opts.editPoint.x*W,y:opts.editPoint.y*H}:null;cancelDrag();playerPath=[];keys.clear();canvas.style.touchAction=opts.editDecor?'none':'manipulation';canvas.style.cursor=opts.editDecor?'crosshair':'';lastNear=undefined;}
        const relocated=opts.place!==old.place;
        if(relocated||nextDecor!==decorKey){background=null;decorKey=nextDecor;}
        if(relocated){loadLayout();loadDining();Object.assign(me,entry);visitors.clear();departures.length=0;queueActors.clear();playerPath=[];keys.clear();}
        if(relocated||next.questVisitors||next.serviceTickets||next.orderNumber!==undefined){syncVisitors();fitCustomers();}
        if(relocated||next.placements||next.questVisitors||Object.hasOwn(next,'editDecor'))refreshPlaces();
        if(relocated){stroll(0);advanceQueue(0,true);}
        if(relocated||next.phase!==undefined||next.serviceTickets)lastNear=undefined;
      },
      destroy(){live=false;cancelAnimationFrame(frame);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',blur);canvas.removeEventListener('pointerdown',startDrag);canvas.removeEventListener('pointercancel',cancelDrag);canvas.removeEventListener('pointermove',aim);canvas.removeEventListener('pointerup',click);}
    };
  }
  window.BakeryWalk={mount,advanceCrew};
})();
