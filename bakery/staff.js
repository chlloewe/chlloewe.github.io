(() => {
  'use strict';
  const price = 70;
  const applicants = {
    pip: ['Clover', 'Rabbit'], mochi: ['Sugar', 'Snow cat'], bean: ['Toffee', 'Bear'],
    otter: ['Pebble', 'Otter'], fox: ['Cinnamon', 'Fox'], lamb: ['Marshmallow', 'Lamb'],
    corgi: ['Waffles', 'Corgi'], raccoon: ['Truffle', 'Raccoon']
  };
  const jobs = {
    take: {name:'Take orders'},
    bake: {name:'Bake cakes'},
    deliver: {name:'Deliver cakes'}
  };
  const bakeryNames = {
    original:'Buttercup Bakery', garden:'Garden Bakery', seaside:'Seaside Bakery',
    orchard:'Orchard Bakery', alpine:'Alpine Bakery'
  };
  let dialog, current, changed;
  function employees(s) {return Array.isArray(s.staff) ? s.staff : [];}
  const capacity=12, floorLimit=6;
  function assigned(s,id){return employees(s).filter(w=>w.place===id);}
  const minimum=4, workScale=5;
  const reliefAnimals=[['pip','Posy'],['bean','Biscuit'],['otter','Ripple'],['lamb','Fleece']];
  function ensureRelief(s,id){
    const pools=s.reliefCrew??={};
    return pools[id]??=reliefAnimals.map(([key,name],i)=>({
      id:'relief-'+id+'-'+i,key,name,place:id,relief:true,role:['take','bake','deliver','take'][i],active:false,motion:{}
    }));
  }
  function migrateShifts(s){
    if(s.staffShiftVersion===2)return;
    const now=s.staffClock||0;
    for(const w of employees(s)){
      if(w.shift&&w.shift.back==null){
        w.shift.until=now+Math.max(0,w.shift.until-now)*workScale;
        if(w.motion?.quiet>0)w.motion.quiet*=workScale;
      }
    }
    s.staffShiftVersion=2;
  }
  function duty(s,w){
    const now=s.staffClock||0;
    return {off:w.shift.back!=null,closing:now>=w.shift.until,
      remaining:Math.ceil(Math.max(0,(w.shift.back??w.shift.until)-now))};
  }
  function crew(s,id,advance=false){
    migrateShifts(s);
    const legacyRoom=!s.reliefCrew?.[id];
    const now=s.staffClock||0,paid=assigned(s,id).slice(0,capacity),relief=ensureRelief(s,id);
    const all=[...paid,...relief];
    const inside=w=>w.motion?.place===id&&!w.motion.away;
    const on=w=>w.relief?w.active:!!w.shift&&w.shift.back==null;
    const count=()=>all.filter(on).length;
    const present=()=>all.filter(w=>on(w)||inside(w)).length;
    const available=w=>!w.motion.token||w.motion.done;
    paid.forEach((w,i)=>{
      w.motion??={};
      w.shift??={until:now+(85-4*i)*workScale,
        back:i<3&&present()<floorLimit?null:now+(i<3?0:18+(i-3)*22)};
    });
    // A legacy save can open with six workers already walking out and nobody on shift.
    // Finish enough of those departures before filling the newly reserved duty places.
    if(legacyRoom){
      const departing=paid.filter(w=>!on(w)&&inside(w)&&available(w));
      while(present()+Math.max(0,minimum-count())>floorLimit&&departing.length){
        const motion=departing.pop().motion;
        motion.away=true;motion.leaving=false;motion.path=[];
      }
    }
    function addRelief(replacing){
      const helper=relief.find(w=>!w.active&&inside(w))||relief.find(w=>!w.active);
      if(!helper||(!inside(helper)&&present()>=floorLimit))return false;
      const others=all.filter(w=>on(w)&&w!==replacing);
      const roles=['take','bake','deliver'];
      const n=role=>others.filter(w=>w.role===role).length;
      helper.role=roles.reduce((best,role)=>n(role)<n(best)?role:best);
      helper.active=true;
      return true;
    }
    while(count()<minimum&&addRelief()){}
    if(advance){
      const returning=paid.filter(w=>w.shift.back!=null&&w.shift.back<=now&&!inside(w))
        .sort((a,b)=>a.shift.back-b.shift.back);
      for(const w of returning){
        if(present()>=floorLimit)break;
        w.shift.back=null;delete w.shift.destination;
        w.shift.until=now+(85+paid.indexOf(w)*9)*workScale;
        w.motion.quiet=0;w.firstEntrance=true;
      }
      paid.forEach((w,i)=>{
        if(!on(w)||!available(w))return;
        if(now<w.shift.until&&(w.motion.quiet||0)<=(18+i*2)*workScale)return;
        if(count()<=minimum&&!addRelief(w))return;
        w.shift.back=now+42+i*5;w.motion.quiet=0;
      });
    }
    const closing=new Set();
    const extras=relief.filter(on).sort((a,b)=>{
      const duplicates=w=>paid.filter(p=>on(p)&&p.role===w.role).length;
      return duplicates(b)-duplicates(a)||Number(available(b))-Number(available(a));
    });
    let excess=count()-minimum;
    for(const helper of extras){
      if(excess<=0)break;
      excess--;
      if(advance&&available(helper))helper.active=false;
      else closing.add(helper);
    }
    return [
      ...paid.map(w=>({...w,...duty(s,w),id:'worker-'+employees(s).indexOf(w)})),
      ...relief.filter(w=>on(w)||inside(w)).map(w=>({...w,off:!w.active,closing:closing.has(w)}))
    ];
  }
  function at(s,id){return crew(s,id).filter(w=>!w.off);}
  function clock(s,seconds){
    migrateShifts(s);
    s.staffClock=(s.staffClock||0)+seconds;
    for(const id of new Set(['original',s.place,...(s.owned||[]),...employees(s).map(w=>w.place)])){
      if(Object.hasOwn(bakeryNames,id))crew(s,id,true);
    }
  }
  const outingNames={library:'Lending Library',florist:'Florist',market:'Clover Market',street:'Bakery street'};
  const breakDestinations=Object.keys(outingNames);
  function breakRoster(s,place){
    const eligible=crew(s,place).filter(w=>!w.relief&&w.off&&(w.motion.place!==place||w.motion.away));
    const occupied=new Set();
    for(const w of eligible){
      if(breakDestinations.includes(w.shift.destination)&&!occupied.has(w.shift.destination))occupied.add(w.shift.destination);
      else delete w.shift.destination;
    }
    for(const w of eligible){
      if(occupied.size===breakDestinations.length)break;
      if(w.shift.destination)continue;
      const next=w.shift.nextOuting??(Number(w.id.slice(7))%breakDestinations.length);
      for(let i=0;i<breakDestinations.length;i++){
        const index=(next+i)%breakDestinations.length,spot=breakDestinations[index];
        if(occupied.has(spot))continue;
        w.shift.destination=spot;w.shift.nextOuting=(index+1)%breakDestinations.length;occupied.add(spot);break;
      }
    }
    return eligible;
  }
  function visitorsOnBreak(s,place,destination){
    return breakRoster(s,place).filter(w=>w.shift.destination===destination).map(({id,name,key})=>({id,name,key}));
  }
  function unlocked() {
    return Object.keys(bakeryNames).filter(id=>id==='original'||id===current.place||current.owned?.includes(id));
  }
  function tick(s,seconds,branches,service){
    if(!Number.isFinite(seconds)||seconds<=0)return false;
    let dirty=false;
    for(const id of branches){
      const team=crew(s,id);
      if(!team.length)continue;
      // The same movement and handoff logic runs here and on the visible floor.
      let remaining=Math.min(seconds,5);
      while(remaining>0.00001){
        const job=service(id),number=job?.number??0;
        const tasks=job?.tasks||[];
        const dt=Math.min(.1,remaining);
        const result=BakeryWalk.advanceCrew(id,team,tasks,number,dt,true,1/BakeryEquipment.bakeDuration(s,id,1));
        for(const token of result.completions||[])job.complete(token);
        remaining-=dt;
      }
      dirty=true;
    }
    if(dialog?.open && s===current)updateStats();
    return dirty;
  }
  function options(select,items,selected) {
    select.replaceChildren(...items.map(([value,name])=>new Option(name,value,false,value===selected)));
  }
  function assignment(labelText,values,selected,callback){
    const label=document.createElement('label');label.append(labelText);
    const select=document.createElement('select');options(select,values,selected);
    label.append(select);select.addEventListener('change',()=>callback(select.value));return label;
  }
  const roleOptions=Object.entries(jobs).map(([id,j])=>[id,j.name]);
  function bakeryOptions(){return unlocked().map(id=>[id,bakeryNames[id]]);}
  function updateStats(){
    dialog.querySelector('.staff-balance').textContent=current.coins+' coins';
    const receipt=dialog.querySelector('.staff-receipt'),sale=current.lastStaffSale;
    receipt.hidden=!sale;
    if(sale)receipt.textContent='Last staff delivery · '+bakeryNames[sale.place]+' · +'+sale.coins+' coins';
    const coverage=dialog.querySelector('.staff-coverage');
    const rows=unlocked().map(place=>{
      const team=at(current,place),helpers=team.filter(w=>w.relief);
      return [bakeryNames[place]+' · '+team.length+' on duty',
        team.filter(w=>!w.relief).length+' hired workers on shift · '+helpers.length+' complimentary',
        helpers.map(w=>w.name+' ('+jobs[w.role].name.toLowerCase()+')').join(', ')];
    });
    const signature=JSON.stringify(rows);
    if(coverage.dataset.summary!==signature){
      coverage.dataset.summary=signature;
      coverage.replaceChildren(...rows.map(([heading,numbers,names])=>{
        const line=document.createElement('section');
        for(const [tag,value] of [['strong',heading],['span',numbers],['small',names]]){
          if(value){const el=document.createElement(tag);el.textContent=value;line.append(el);}
        }
        return line;
      }));
    }
    for(const place of new Set(employees(current).map(w=>w.place)))breakRoster(current,place);
    for(const label of dialog.querySelectorAll('[data-shift]')){
      const w=employees(current)[Number(label.dataset.shift)],all=assigned(current,w.place),slot=all.indexOf(w);
      if(slot>=capacity){label.textContent='Reserve · assign an open bakery';continue;}
      const d=duty(current,w);
      const time=Math.floor(d.remaining/60)+':'+String(d.remaining%60).padStart(2,'0');
      label.textContent=d.off?(d.remaining?'Clocked off · back in '+time:'Clocked off · next available shift'):d.closing?'Finishing last order':'On shift · '+time+' left';
      if(d.off&&w.shift.destination)label.textContent+=' · '+outingNames[w.shift.destination];
    }
    const hire=dialog.querySelector('.staff-hire');
    const site=dialog.querySelector('.staff-site').value;
    const full=assigned(current,site).length>=capacity;
    hire.disabled=full||current.coins<price;
    hire.textContent=full?'Bakery fully staffed · 12/12':hire.disabled?'Need '+(price-current.coins)+' more coins':'Hire for '+price+' coins';
  }
  function updatePortrait(){
    drawMini(dialog.querySelector('.staff-preview'),dialog.querySelector('.staff-applicant').value);
  }
  function paintRoster(){
    const list=dialog.querySelector('.staff-roster');
    list.replaceChildren();
    const team=employees(current);
    dialog.querySelector('.staff-count').textContent='Staff by hiring bakery ('+team.length+')';
    if(!team.length){list.textContent='Your first hire will appear here.';return;}
    const groups=new Map();
    for(const worker of team){
      const origin=worker.hiredAt||worker.place;
      if(!groups.has(origin)){
        const group=document.createElement('section');group.className='staff-group';
        const title=document.createElement('h4');title.textContent=bakeryNames[origin];
        group.append(title);list.append(group);groups.set(origin,group);
      }
      const card=document.createElement('article');card.className='staff-card';
      const avatar=document.createElement('canvas');avatar.setAttribute('aria-hidden','true');
      const profile=document.createElement('div');profile.className='staff-profile';
      const name=document.createElement('h5');name.textContent=worker.name;
      const species=document.createElement('small');species.textContent=applicants[worker.key]?.[1]||'Baker';
      const badge=document.createElement('strong');badge.className='staff-badge '+worker.role;
      badge.textContent={take:'Server',bake:'Baker',deliver:'Delivery'}[worker.role];
      const shift=document.createElement('small');shift.className='staff-shift';shift.dataset.shift=team.indexOf(worker);
      profile.append(name,badge,species,shift);
      const controls=document.createElement('div');controls.className='staff-fields';
      function assign(field,value){
        if(field==='place'?!unlocked().includes(value):!jobs[value])return;
        if(field==='place'&&worker.place!==value){
          if(assigned(current,value).length>=capacity){dialog.querySelector('.staff-message').textContent=bakeryNames[value]+' already has twelve workers.';paintRoster();updateStats();return;}
          delete worker.shift;worker.motion={};worker.firstEntrance=true;
        }
        worker[field]=value;
        if(field==='role'){
          badge.className='staff-badge '+value;
          badge.textContent={take:'Server',bake:'Baker',deliver:'Delivery'}[value];
        }
        dialog.querySelector('.staff-message').textContent=worker.name+' is assigned to '+jobs[worker.role].name.toLowerCase()+' at '+bakeryNames[worker.place]+'.';
        changed();updateStats();
      }
      controls.append(assignment('Assigned bakery',bakeryOptions(),worker.place,value=>assign('place',value)),
        assignment('Job',roleOptions,worker.role,value=>assign('role',value)));
      card.append(avatar,profile,controls);groups.get(origin).append(card);drawMini(avatar,worker.key);
    }
  }
  function hire(){
    const key=dialog.querySelector('.staff-applicant').value;
    const place=dialog.querySelector('.staff-site').value,role=dialog.querySelector('.staff-role').value;
    if(assigned(current,place).length>=capacity||current.coins<price||!applicants[key]||!unlocked().includes(place)||!jobs[role])return;
    const team=employees(current);
    const count=team.filter(worker=>worker.key===key).length;
    const name=applicants[key][0]+(count?' '+(count+1):'');
    current.coins-=price;
    team.push({key,name,place,role,hiredAt:place,firstEntrance:true,motion:{}});current.staff=team;
    changed();paintRoster();updateStats();
    const duty=crew(current,place).find(w=>w.id==='worker-'+(team.length-1));
    dialog.querySelector('.staff-message').textContent=name+' joined '+bakeryNames[place]+(duty.off?' · first shift in '+duty.remaining+'s.':' · now on shift.');
  }
  function open(s,onChange){
    current=s;changed=onChange;
    if(!dialog){
      dialog=document.createElement('dialog');dialog.className='staff-room';
      dialog.setAttribute('aria-labelledby','staff-title');
      dialog.innerHTML='<div class="staff-header"><h2 id="staff-title">Bakery workers</h2><button class="staff-close" aria-label="Close worker roster">×</button></div>'+
        '<div class="staff-body"><div class="staff-intro"><h3>Hire a helper</h3><strong class="staff-balance"></strong></div>'+
        '<p>Servers collect tickets, bakers prepare cakes, and runners carry orders to guests. Hire up to twelve workers per bakery. Complimentary helpers keep at least four workers on duty. Up to six fit inside, including workers leaving for breaks. Workers finish their current job before clocking off. Quiet workers take an early break.</p>'+
        '<div class="staff-candidate"><canvas class="staff-preview" aria-hidden="true"></canvas><label>Helper<select class="staff-applicant"></select></label></div>'+
        '<div class="staff-fields"><label>Bakery<select class="staff-site"></select></label><label>Job<select class="staff-role"></select></label></div>'+
        '<button class="staff-hire" type="button"></button><div class="staff-message" role="status"></div>'+
        '<h3>Shift coverage</h3><div class="staff-coverage"></div><h3 class="staff-count"></h3><p class="staff-receipt" hidden></p><div class="staff-roster"></div></div>';
      document.body.append(dialog);
      dialog.querySelector('.staff-close').onclick=()=>dialog.close();
      dialog.querySelector('.staff-applicant').onchange=updatePortrait;
      dialog.querySelector('.staff-hire').onclick=hire;dialog.querySelector('.staff-site').onchange=updateStats;
    }
    const startKey=Object.keys(applicants)[employees(s).length%Object.keys(applicants).length];
    options(dialog.querySelector('.staff-applicant'),Object.entries(applicants).map(([k,[name,species]])=>[k,name+' · '+species]),startKey);
    options(dialog.querySelector('.staff-site'),bakeryOptions(),s.place);
    const needed=Object.keys(jobs).find(role=>!assigned(s,s.place).some(w=>w.role===role))||'take';
    options(dialog.querySelector('.staff-role'),roleOptions,needed);
    dialog.querySelector('.staff-message').textContent='';
    if(!dialog.open)dialog.showModal();
    updatePortrait();paintRoster();updateStats();
  }
  window.BakeryStaff={open,at,crew,tick,clock,visitorsOnBreak};
})();
