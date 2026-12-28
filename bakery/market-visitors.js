(() => {
  'use strict';
  const branches=['original','garden','seaside','orchard','alpine'];
  const roster=['axolotl','redpanda','duck','frog','hedgehog','penguin','koala','capybara','pip','otter','mochi','deer','raccoon','corgi','lamb','panda','fox','miso','bean'];
  const walks=[
    [[246,352],[502,341],[826,363]],
    [[842,372],[536,350],[129,379]],
    [[780,351],[432,364],[83,333]],
    [[92,349],[424,333],[817,380]],
    [[73,391],[403,370],[824,386]]
  ];
  const laneEdge=(left,y)=>[left?-60:960,y];
  // Each shelf route starts and ends at the clear junction between the displays.
  const hub=[460,311],streetDoor=[682,307],marketDoor=[460,480];
  const shelves=[
    {item:'apples',route:[[205,311],[205,294]]},
    {item:'flour',route:[[488,311],[488,294]]},
    {item:'milk',route:[[344,311],[344,430],[205,430]]},
    {item:'a planter',route:[[608,311],[608,433],[728,433]]}
  ];
  const worlds=new Map();
  function itinerary(i,trip,diverted=false){
    const stages=[];
    function go(stage,at,caption=''){stages.push({stage,at,caption});}
    function wait(stage,seconds,caption){stages.push({stage,seconds,caption});}
    function browse(shelf){
      for(const at of shelf.route)go('shop',at);
      stages.push({stage:'pick',seconds:2.7,caption:'Picking '+shelf.item,item:shelf.item});
      for(const at of shelf.route.slice(0,-1).reverse())go('shop',at);
      go('shop',hub);
    }
    const route=trip%2?[...walks[i]].reverse():walks[i];
    if(diverted){
      go('approach',[75,322+i*7],'Visiting the bakery');
      go('approach',[209+i*5,350+i*5],'Checking the line');
      wait('fullLine',2.8,'Full today! Market instead?');
      go('pastBakery',[353,355+i*7],'Off to Clover Market');
    }else{
      for(const at of route){go('stroll',at);wait('stroll',.9,'');}
    }
    const leavesLeft=route.at(-1)[0]<450;
    function depart(){
      go('depart',laneEdge(leavesLeft,350+i*8));
      stages.push({stage:'away',scene:'away',spawn:laneEdge(leavesLeft,350+i*8)});
      wait('away',2.4+i*.6,'');
    }
    if(!diverted&&(i===4||((trip+i)%4===3&&trip>0))){
      depart();return stages;
    }
    go('toMarket',[665,344],'Off to the market');
    go('toMarket',streetDoor,'');
    stages.push({stage:'enter',scene:'market',spawn:marketDoor});
    go('shop',hub,'Shopping');
    browse(shelves[(i+trip)%4]);browse(shelves[(i+trip+1)%4]);
    go('checkout',[632+i*10,284+i*7]);
    stages.push({stage:'queue',seconds:.45,caption:'Waiting to pay'});
    go('checkout',[773,259],'Checkout');
    wait('pay',2.7,'Paying Pippa');
    go('leave',[665,307],'Thank you!');
    go('leave',hub);go('leave',marketDoor);
    stages.push({stage:'exit',scene:'street',spawn:streetDoor});
    go('home',[652,358],'Heading home');
    go('home',[leavesLeft?292:813,374-i*5]);
    if(diverted)go('depart',laneEdge(false,350+i*8));else depart();
    return stages;
  }
  function residents(place){
    if(worlds.has(place))return worlds.get(place);
    const block=Math.max(0,branches.indexOf(place)),world={place,cashier:null,people:[],diverted:new Map(),nextArrival:(block*3+4)%roster.length};
    world.people=walks.map((walk,i)=>{
      const key=roster[(block*3+([0,1,2,8,11][i]))%roster.length],plan=itinerary(i,0);
      const v={id:'neighbor-'+i,key,name:window.BakeryCharacters.guests[key].name,variant:1+(block+i)%5,
        scene:'street',x:walk[0][0],y:walk[0][1],stage:'stroll',item:null,caption:'',paid:false,moving:false,facing:'right',
        trip:0,slot:i,index:0,wait:null,plan,age:i*3,quietUntil:0,conversation:0};
      if(i===1){v.index=plan.findIndex(s=>s.stage==='toMarket');v.x=608;v.y=345;}
      if(i===3){
        v.scene='market';v.index=plan.findIndex(s=>s.stage==='pick');[v.x,v.y]=plan[v.index-1].at;
        v.stage='pick';v.caption=plan[v.index].caption;
      }
      if(i===4){v.index=plan.findIndex(s=>s.stage==='depart');v.x=819;v.y=382;}
      return v;
    });
    worlds.set(place,world);return world;
  }
  function arrive(world,v){
    // Reuse the simulation slot only after the departing animal is beyond the frame.
    let key;
    do{key=roster[world.nextArrival++%roster.length];}
    while(world.people.some(other=>other.key===key));
    v.key=key;v.name=window.BakeryCharacters.guests[key].name;
    v.variant=1+(v.variant+v.slot%3)%5;
    v.trip++;v.plan=itinerary(v.slot,v.trip);v.index=0;
    const fromLeft=v.plan[0].at[0]<450;
    [v.x,v.y]=laneEdge(fromLeft,342+v.slot*10);
    v.scene='street';v.stage='stroll';v.item=null;v.paid=false;
    v.age=0;v.quietUntil=0;v.conversation=0;v.wait=null;
    v.facing=fromLeft?'right':'left';
  }
  function advancePerson(world,v,dt,held){
    v.moving=false;v.age+=dt;
    if(held||dt<=0)return;
    let remaining=dt;
    while(remaining>0){
      if(v.index===v.plan.length){
        if(v.diverted){v.scene='away';world.diverted.delete(v.id);return;}
        arrive(world,v);
      }
      const step=v.plan[v.index];v.stage=step.stage;v.caption=step.caption||'';
      if(step.spawn){
        if(!v.diverted&&step.scene==='market'&&world.people.filter(other=>other.scene==='market').length>=2){
          v.index=0;continue;
        }
        v.scene=step.scene;[v.x,v.y]=step.spawn;
        if(v.scene==='market'){v.item=null;v.paid=false;}
        v.index++;continue;
      }
      if(step.at){
        if(!v.path){
          const [x,y]=step.at;
          v.path=v.scene==='street'?BakeryStreetGeometry.geometry(world.place,true).route(v,{x,y}):[{x,y}];
          if(!v.path.length){v.path=null;v.index++;continue;}
        }
        const {x,y}=v.path[0],dx=x-v.x,dy=y-v.y,d=Math.hypot(dx,dy);
        const pace=v.scene==='market'?83:v.stage==='stroll'?57:76;
        if(d>0){
          const stride=Math.min(d,remaining*pace);
          v.x+=dx*stride/d;v.y+=dy*stride/d;if(Math.abs(dx)>1)v.facing=dx<0?'left':'right';
          v.moving=true;remaining=Math.max(0,remaining-stride/pace);
          if(stride<d)return;
        }
        v.x=x;v.y=y;v.path.shift();
        if(!v.path.length){v.path=null;v.index++;}
        continue;
      }
      if(step.stage==='queue'&&world.cashier&&world.cashier!==v.id)return;
      if(step.stage==='queue')world.cashier=v.id;
      v.wait??=step.seconds;
      const elapsed=Math.min(remaining,v.wait);remaining-=elapsed;v.wait-=elapsed;v.moving=false;
      if(v.wait>0)return;
      if(step.stage==='pick')v.item=step.item;
      if(step.stage==='pay'){v.paid=true;world.cashier=null;}
      v.wait=null;v.index++;
    }
  }
  function divert(place,person){
    const world=residents(place),id='overflow:'+person.id;
    if(world.diverted.has(id))return;
    const seed=Array.from(id).reduce((n,c)=>(31*n+c.charCodeAt(0))>>>0,0);
    const slot=seed%3,trip=(seed>>>2)%4;
    world.diverted.set(id,{id,diverted:true,key:person.key,name:person.name,variant:1+seed%5,
      scene:'street',x:-60,y:322+slot*7,stage:'approach',caption:'Visiting the bakery',item:null,paid:false,
      moving:false,facing:'right',age:0,trip,slot,index:0,wait:null,plan:itinerary(slot,trip,true)});
  }
  function advance(place,dt,pausedId=null){
    const world=residents(place);
    for(const v of world.people)advancePerson(world,v,dt,v.id===pausedId);
    for(const v of world.diverted.values())advancePerson(world,v,dt,false);
    return world.diverted.size?[...world.people,...world.diverted.values()]:world.people;
  }
  function advanceBackground(seconds,visiblePlace=null){
    if(!Number.isFinite(seconds)||seconds<=0)return;
    for(const world of worlds.values()){
      if(world.place===visiblePlace||!world.diverted.size)continue;
      // Move regular shoppers too, so a resident who holds the till can finish paying.
      for(let remaining=seconds;remaining>0&&world.diverted.size;remaining-=1){
        advance(world.place,Math.min(remaining,1));
      }
    }
  }
  window.BakeryMarketVisitors={advance,divert,advanceBackground};
})();
