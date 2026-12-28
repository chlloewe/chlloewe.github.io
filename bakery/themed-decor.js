(() => {
  'use strict';
  const items=[];
  function piece(place,id,name,price,bounds,remark,seats,paint){
    items.push({place,id,name,price,bounds,remark,seats,paint});
  }
  const wood='#d0a788',cream='#fff1d8',rose='#e9b1bb',sage='#a4c3a1',gold='#edc774',aqua='#b7d9d7';
  piece('original','buttercupBench','Buttercup bench',75,[110,62,-15],['Buttercup cushions!','cup'],[[-23,1],[23,1]],({box,oval,line,flower})=>{
    box(-47,-38,94,35,10,gold);for(let x=-38;x<=38;x+=12)line(x,-34,x+7,-11,'#d3a35f',2);
    box(-48,-11,96,15,7,cream);box(-43,-13,86,10,6,'#f4d89b');
    for(const x of [-49,41]){box(x,-23,9,30,4,wood);box(x+1,5,6,9,2,wood);}
    flower(0,-24,7,cream);oval(0,-24,3,3,'#d99b59');
  });
  piece('original','cupcakeDome','Cupcake cloche',85,[80,75,-26],['Is that lemon icing?','heart'],null,({box,oval,path,stem})=>{
    stem();path('M-32 -20Q-32 -59 0 -61Q32 -59 32 -20Z','#c4e5df9c');oval(0,-61,5,4,gold);
    for(const x of [-16,2,18]){path('M'+(x-7)+' -29h14l-2 8h-10Z',rose);oval(x,-29,7,4,'#fff2c4');oval(x,-33,4,3,'#f3d1a2');}
    oval(0,-19,35,5,'#d9b39d');path('M-24 -34q2 -12 10 -17',null,'#fff4dc',3);
  });
  piece('original','ribbonLamp','Ribbon floor lamp',95,[55,106,-41],['The bow matches my cake!','heart'],null,({oval,box,path,line})=>{
    oval(0,6,18,5,wood);box(-3,-64,6,68,2,wood);path('M-13 -81h26l11 25q-24 8-48 0Z','#f6d9a4');
    for(const x of [-9,0,9])line(x,-78,x*1.5,-56,'#e4bb8e',1);
    path('M0 -44q-23 -18-17 0q4 6 17 0q14 9 19-6q-6-8-19 6Z',rose);oval(0,-44,4,4,'#cb8795');path('M0-42l-9 15 2-12m9-3l9 13',null,'#c9869a',3);
  });
  piece('garden','petalSwing','Sweet pea swing',125,[95,100,-38],['The vines smell sweet!','cup'],[[0,1]],({box,line,path,flower,oval})=>{
    for(const x of [-39,36])box(x,-77,6,87,3,wood);box(-43,-79,87,7,3,sage);
    for(const x of [-23,23])line(x,-73,x,-4,'#b28d72',2);
    box(-30,-7,60,9,4,'#dab88e');box(-24,-11,48,7,4,rose);
    path('M-35-75q21 12 41 0q19-8 27 7q6 10 2 22',null,'#8dac76',2.5);
    for(const [x,y] of [[-23,-70],[5,-75],[27,-72],[36,-52]]){oval(x-4,y-2,5,3,sage);flower(x,y,4,'#e9bdca');}
  });
  piece('garden','seedCabinet','Seed library cabinet',140,[76,94,-36],['A daisy planting guide!','book'],null,({box,oval,line,leaf})=>{
    box(-30,-66,60,72,4,wood);box(-34,-71,68,7,3,sage);
    for(let y=-58;y<0;y+=20)for(const x of [-25,1]){box(x,y,24,16,2,'#e4c8a1');box(x+5,y+3,14,6,1,cream);oval(x+12,y+12,2,2,'#b58c5c');}
    for(const x of [-17,9]){line(x,-71,x+2,-79,'#809b75',1.5);leaf(x+4,-79,sage);}
  });
  piece('garden','glassTerrarium','Glasshouse terrarium',155,[84,74,-26],['A tiny fern forest!','flower'],null,({box,line,path,leaf})=>{
    path('M-32 -4v-34l32-23 32 23v34Z','#cce4d4');box(-34,-6,68,11,3,wood);
    for(const [x,y] of [[-19,-13],[-7,-19],[9,-13],[19,-18]]){line(x,-6,x,y-9,'#829f7a');leaf(x-3,y,sage);leaf(x+3,y-6,'#98b591');}
    path('M-32 -38H32M0 -60v55m-17-41v39m34-38v37',null,'#90b6a7',2);line(8,-32,15,-37,'#fff5db',2);
  });
  piece('seaside','shellChair','Scallop shell chair',180,[78,79,-26],['A seat by the sea!','cup'],[[0,2]],({box,oval,path,line})=>{
    path('M0 -5q-35-13-33-33q1-12 11-10q0-15 13-13q10-13 19 1q14-4 16 12q14 4 9 17Q31-12 0-5Z','#ecbdba');
    for(const [x,y] of [[-26,-37],[-17,-47],[-5,-55],[7,-55],[19,-45],[27,-34]])line(0,-10,x,y,'#c9929c',1.5);
    oval(0,-4,27,9,'#f4d5ca');for(const x of [-19,16])box(x,3,5,9,2,wood);
  });
  piece('seaside','boatShelf','Little sailboat shelf',200,[63,105,-37],['A logbook from the harbor!','book'],null,({box,oval,path,line})=>{
    path('M-24 6Q-30 -48 0 -82Q30 -48 24 6Z',wood);path('M-18 0Q-23-42 0-71Q23-42 18 0Z',aqua);
    for(const y of [-38,-17])box(y===-38?-13:-18,y,y===-38?26:36,3,1,cream);
    for(const x of [-12,-6,0,6])box(x,-30,5,12,1,x%4?rose:gold);
    oval(0,-46,5,6,cream);line(0,-53,0,-57,'#9a8171',2);box(-27,4,54,7,3,'#9cb7b5');
  });
  piece('seaside','buoyLamp','Harbor beacon lamp',220,[57,101,-35],['I see the harbor light!','heart'],null,({box,oval,path,line})=>{
    oval(0,5,21,6,'#b2c1bc');path('M-17 2l8-50H9L17 2Z',cream);path('M-13-14l2-15h22l2 15Z','#d99591');
    box(-12,-63,24,17,2,'#f5d997');for(const x of [-8,0,8])line(x,-62,x,-47,'#a48f78',1);
    path('M-16-63L0-76l16 13Z',aqua);box(-16,-46,32,5,2,aqua);oval(0,-8,3,4,'#9bb8bd');
  });
  piece('orchard','appleBench','Apple crate bench',255,[112,64,-15],['A picnic in the orchard!','cup'],[[-23,2],[23,2]],({box,line,oval,leaf})=>{
    box(-47,-9,94,19,3,wood);box(-45,-35,90,28,3,'#dab28c');for(const y of [-26,-18,3])line(-43,y,43,y,'#b99170',1.4);
    box(-49,-12,98,11,5,rose);for(let x=-42;x<=40;x+=12)line(x,-10,x,-3,'#fff0d5',2);line(-44,-7,45,-7,'#f7d6c5',2);
    oval(0,-24,7,7,'#d78b80');leaf(4,-31,sage);
  });
  piece('orchard','ciderBarrel','Cider tasting barrel',275,[73,81,-28],['Spiced apple cider!','cup'],null,({box,oval,path,line})=>{
    path('M-24-48q-12 29 0 52q23 9 48 0q11-26 0-52Z','#d5a67d');oval(0,-48,24,7,'#e6c49d');
    for(const x of [-14,0,14])path('M'+x+'-43q-3 25 0 46',null,'#b78b6e',1.4);
    for(const y of [-35,-6])box(-27,y,54,5,2,'#9faaa0');
    box(-4,-27,20,5,2,gold);box(10,-26,5,10,2,gold);oval(-4,-25,5,5,'#c79664');box(7,-10,13,10,2,cream);
  });
  piece('orchard','jamCupboard','Farmstand jam cupboard',295,[82,93,-34],['Cherry jam or apple jelly?','heart'],null,({box,oval,path})=>{
    box(-32,-56,64,61,3,wood);box(-27,-51,54,49,1,'#ad8876');for(const y of [-35,-11])for(const x of [-20,0,19]){
      box(x-5,y-9,11,13,2,x===0?gold:'#c88996');box(x-6,y-11,13,4,1,cream);oval(x,y-2,3,2,cream);}
    for(const y of [-30,-7])box(-28,y,56,3,1,'#e1be97');
    path('M-37-55l9-15h56l10 15Z',cream);for(let x=-30;x<31;x+=16)box(x,-67,8,13,1,rose);
  });
  piece('alpine','lodgeChair','Plaid lodge armchair',330,[84,78,-24],['Warmest seat in the lodge!','cup'],[[0,1]],({box,line})=>{
    box(-27,-55,54,49,11,'#b0becf');box(-21,-49,42,30,5,'#c5bed4');
    for(const x of [-15,-2,12])line(x,-47,x,-21,'#e7d8d8',3);for(const y of [-41,-28])line(-19,y,19,y,'#b09ab1',2);
    box(-30,-17,60,20,7,'#c5bacc');for(const x of [-34,23]){box(x,-27,12,30,5,'#a4b5c8');box(x+4,3,5,9,2,wood);}
  });
  piece('alpine','cocoaHutch','Hot cocoa hutch',350,[83,105,-42],['Extra marshmallows, please!','cup'],null,({box,oval,path})=>{
    box(-32,-75,64,76,4,wood);box(-27,-68,54,40,3,'#b9a598');box(-36,-79,72,6,3,'#a6b6c0');
    for(const x of [-18,0,17]){box(x-5,-53,10,12,3,x===0?rose:cream);path('M'+(x+5)+'-51q10-1 4 8',null,cream,2);}
    box(-34,-38,68,6,2,'#dcc2a0');box(-37,-20,74,7,3,cream);for(const x of [-25,2])box(x,-10,23,13,2,'#c7b6bb');
    oval(-8,-25,9,5,'#c39183');for(const x of [-12,-5,0])oval(x,-29,3,3,cream);
  });
  piece('alpine','snowGlobe','Snowy chalet globe',375,[77,90,-30],['It snowed inside!','heart'],null,({box,oval,path})=>{
    oval(0,-35,31,31,'#cce2e4');oval(0,-16,23,6,'#f8f0e6');box(-10,-33,20,17,2,wood);
    path('M-16-31l16-15 16 15Z','#b4abc6');box(-3,-25,6,9,1,'#eac396');path('M12-18l7-18 7 18Z',sage);
    for(const [x,y] of [[-18,-47],[6,-52],[19,-42],[-23,-29],[3,-38]])oval(x,y,1.8,1.8,cream);
    path('M-24-9h48l5 13h-58Z','#be9ea5');box(-30,3,60,5,2,wood);
  });
  const byId=Object.fromEntries(items.map(item=>[item.id,item]));
  function draw(c,id){
    const item=byId[id];if(!item)return false;
    const ink='#916f68';
    c.save();c.lineCap='round';c.lineJoin='round';
    function finish(color,edge,width){if(color){c.fillStyle=color;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}}
    function box(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);finish(color,ink,1.4);}
    function oval(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);finish(color,ink,1);}
    function path(d,color,edge=ink,w=1.6){const p=new Path2D(d);if(color){c.fillStyle=color;c.fill(p);}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);}}
    function line(x,y,xx,yy,color,w=1.5){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);finish(null,color,w);}
    function flower(x,y,r,color){for(let i=0;i<5;i++)oval(x+Math.cos(i*1.257)*r*.6,y+Math.sin(i*1.257)*r*.6,r*.5,r*.5,color);oval(x,y,r*.3,r*.3,gold);}
    function leaf(x,y,color){path('M'+(x-4)+' '+(y+2)+'q1-9 10-7q-1 7-10 7Z',color);}
    function stem(){box(-3,-20,6,21,2,wood);oval(0,2,16,4,wood);}
    item.paint({box,oval,line,path,flower,leaf,stem});c.restore();return true;
  }
  window.BakeryThemedDecor={items,byId,draw};
})();
