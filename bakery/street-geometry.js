(() => {
  'use strict';
  // Coordinates refer to the actor's feet. Footprints include clearance for paws.
  const common=[
    [-43,100,59,279],[326,96,428,268],[423,73,539,268],[819,98,930,279],
    [56,70,168,310],[168,70,222,300],[222,70,336,310],
    [539,70,652,310],[652,70,711,300],[711,70,819,310],
    [9,264,37,292],[851,262,880,290],[423,265,444,288],
    [294,282,329,309],[789,277,825,307],[343,288,360,309],[520,288,536,310],
    [140,451,160,474],[681,447,704,470],[190,454,286,485],[565,454,660,485],
    [8,489,38,511],[869,490,897,514],
    ...[[40,488],[141,504],[306,489],[340,463],[545,489],[659,501],[824,484]].map(([x,y])=>[x-16,y-9,x+18,y+4])
  ];
  const local={
    original:[[70,426,127,452],[379,419,515,462],[698,426,848,460]],
    garden:[[62,426,132,451],[382,414,516,460],[722,424,821,452]],
    seaside:[[60,427,133,452],[420,424,480,456],[705,421,841,454]],
    orchard:[[52,421,138,452],[396,422,500,451],[752,426,790,451]],
    alpine:[[78,425,111,454],[408,426,491,455],[719,420,824,455]]
  };
  const cache=new Map();
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function geometry(place,npc=false,block='lane'){
    const key=place+'/'+npc+'/'+block;
    if(cache.has(key))return cache.get(key);
    const solids=block==='square'?[
      [-10,60,132,286],[134,85,344,305],[346,94,443,283],[437,82,532,286],[530,87,741,305],[747,65,898,285],
      [112,277,136,296],[733,277,758,296],[365,288,386,312],[497,288,517,312],
      [123,434,199,464],[429,418,507,455],[662,439,740,468],[60,485,90,514],[834,488,865,515]
    ]:common.concat(local[place]||local.original);
    const left=npc?-60:21,right=npc?960:879,top=257,bottom=502;
    const room=createRoom(solids,{left,right,top,bottom});
    cache.set(key,room);return room;
  }
  function createRoom(solids,{left,right,top,bottom}){
    const inside=p=>p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom;
    function valid(p){return inside(p)&&!solids.some(([l,t,r,b])=>p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b);}
    function clear(a,b){
      if(!inside(a)||!inside(b))return false;
      const dx=b.x-a.x,dy=b.y-a.y;
      for(const [l,t,r,bt] of solids){
        if(Math.max(a.x,b.x)<l||Math.min(a.x,b.x)>r||Math.max(a.y,b.y)<t||Math.min(a.y,b.y)>bt)continue;
        // Clip the segment against the rectangle's two slabs.
        const ax=dx?(l-a.x)/dx:-Infinity,bx=dx?(r-a.x)/dx:Infinity;
        const ay=dy?(t-a.y)/dy:-Infinity,by=dy?(bt-a.y)/dy:Infinity;
        if(Math.max(0,Math.min(ax,bx),Math.min(ay,by))<=Math.min(1,Math.max(ax,bx),Math.max(ay,by)))return false;
      }
      return true;
    }
    const cells=[],map=new Map(),spacing=12;
    for(let y=top+1,row=0;y<=bottom;y+=spacing,row++)for(let x=left+1,col=0;x<=right;x+=spacing,col++){
      const c={x,y,id:row*100+col};
      if(valid(c)){cells.push(c);map.set(c.id,c);}
    }
    function closest(p,canUse=()=>true){
      let best=null,d=Infinity;
      for(const c of cells){
        const ds=(p.x-c.x)**2+(p.y-c.y)**2;
        if(ds<d&&canUse(c)){best=c;d=ds;}
      }
      return best;
    }
    function route(from,destination){
      const point={x:clamp(destination.x,left,right),y:clamp(destination.y,top,bottom)};
      const end=valid(point)?point:closest(point);
      if(clear(from,end))return [end];
      const start=closest(from,c=>clear(from,c)),finish=closest(end,c=>clear(end,c));
      if(!start||!finish)return [];
      const queue=[start],back=new Map([[start.id,null]]);
      for(let i=0;i<queue.length;i++){
        const c=queue[i];if(c.id===finish.id)break;
        for(const offset of [1,-1,100,-100,99,101,-99,-101]){
          const next=map.get(c.id+offset);
          if(!next||back.has(next.id)||Math.abs(c.x-next.x)>spacing||!clear(c,next))continue;
          back.set(next.id,c);queue.push(next);
        }
      }
      if(!back.has(finish.id))return [];
      const raw=[end];
      for(let c=finish;c;c=back.get(c.id))raw.push(c);
      raw.reverse();
      const result=[];let anchor=from;
      for(let i=0;i<raw.length;){
        let j=i;while(j+1<raw.length&&clear(anchor,raw[j+1]))j++;
        const next=raw[j];if(dist(anchor,next)>.01)result.push(next);
        anchor=next;i=j+1;
      }
      return result.length?result:[end];
    }
    function move(p,dx,dy){
      const next={x:clamp(p.x+dx,left,right),y:clamp(p.y+dy,top,bottom)};
      if(clear(p,next)){Object.assign(p,next);return;}
      if(clear(p,{x:next.x,y:p.y}))p.x=next.x;
      if(clear(p,{x:p.x,y:next.y}))p.y=next.y;
    }
    return {route,move,valid,clear};
  }
  window.BakeryStreetGeometry={geometry,createRoom};
})();
