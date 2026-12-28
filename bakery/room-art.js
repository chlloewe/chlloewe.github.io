/* The café floor is painted once per location, then reused while guests walk. */
(() => {
  const cache=new Map();
  const themed=window.BakeryThemedDecor;
  const furnishings=Object.freeze({
    ...Object.fromEntries((themed?.items||[]).map(item=>[item.id,item.name])),
    bunting:'Pastel bunting',seat:'Bistro seating',sign:'Chalkboard sign',flowers:'Flower planters',lanterns:'Fairy lanterns',
    berryRug:'Strawberry rug',ginghamRunner:'Gingham runner',teaTable:'Scalloped tea table',booth:'Velvet booth',
    bookshelf:'Recipe bookshelf',cakeCart:'Daisy cake cart',lemonTree:'Potted lemon tree'
  });
  const decorations=Object.keys(furnishings);
  const textileKeys=new Set(['berryRug','ginghamRunner']);
  // Positions use floor coordinates in the 900-by-540 room, including character feet.
  const plans={
    original:{door:470,counter:28,entry:340,trolley:858,tables:[[670,230,'the upper table'],[710,395,'the lower table'],[119,452,'the corner table']]},
    garden:{door:218,counter:550,entry:396,trolley:34,tables:[[225,257,'the greenhouse table'],[435,402,'the flower table'],[744,464,'the planter table']]},
    seaside:{door:660,counter:100,entry:755,trolley:851,tables:[[693,243,'the harbor table'],[142,414,'the pier table'],[430,346,'the boardwalk table']]},
    orchard:{door:491,counter:557,entry:270,trolley:32,tables:[[152,231,'the apple tree table'],[371,355,'the picnic table'],[699,449,'the orchard table']]},
    alpine:{door:150,counter:324,entry:712,trolley:851,tables:[[152,317,'the lodge table'],[723,230,'the mountain table'],[475,452,'the fireside table']]}
  };
  function layout(place){return plans[place]||plans.original;}
  const defaults={seat:[251,455],sign:[392,51],flowers:[559,99],lanterns:[696,30],bunting:[177,20],berryRug:[420,320],ginghamRunner:[410,369],teaTable:[310,325],booth:[715,325],bookshelf:[854,343],cakeCart:[342,440],lemonTree:[45,446]};
  function addCopy(state,key){
    if(!Object.hasOwn(furnishings,key))return null;
    const copies=inventory(state);
    const copy={id:'decor-'+(copies.length+1),key,place:null,x:.5,y:.5};
    copies.push(copy);return copy;
  }
  function inventory(state){
    if(Array.isArray(state.decorCopies))return state.decorCopies;
    state.decorCopies=[];
    const branches=Object.keys(plans).filter(id=>id==='original'||id===state.place||state.owned?.includes(id));
    for(const key of decorations){
      if(!state.owned?.includes(key))continue;
      const count=state.decorCopies.length;
      for(const place of branches){
        const saved=state.decorByPlace?.[place]?.[key];
        if(saved===null||(saved===undefined&&state.storedDecor?.includes(key)))continue;
        const copy=addCopy(state,key);copy.place=place;
        copy.x=saved?.x??(defaults[key]?.[0]??450)/900;copy.y=saved?.y??(defaults[key]?.[1]??270)/540;
      }
      if(state.decorCopies.length===count)addCopy(state,key);
    }
    return state.decorCopies;
  }
  function placements(state,place){
    return inventory(state).filter(copy=>copy.place===place);
  }
  function placeCopy(state,id,place,position){
    if(!Object.hasOwn(plans,place)||!(place==='original'||place===state.place||state.owned?.includes(place)))return false;
    const copy=inventory(state).find(entry=>entry.id===id);
    if(!copy)return false;
    if(position===null){
      if(copy.place!==place)return false;
      copy.place=null;return true;
    }
    if(!Number.isFinite(position.x)||!Number.isFinite(position.y))return false;
    copy.place=place;copy.x=Math.max(0,Math.min(1,position.x));copy.y=Math.max(0,Math.min(1,position.y));return true;
  }
  window.BakeryRoom={furnishings,layout,inventory,addCopy,placeCopy,placements,seatLabel(place,n){const table=[-1,0,-1,1,2][n%5];return table>=0?layout(place).tables[table][2]:'the counter';}};
  function paint(c,place,item){
    const plan=layout(place);
    const garden=place==='garden',sea=place==='seaside',orchard=place==='orchard',alpine=place==='alpine', ink='#936d66', cream='#fff4df';
    const accent=sea?'#a9ced2':garden?'#baceaa':orchard?'#e5b793':alpine?'#b7bad1':'#e7b3ba', deep=sea?'#799fa8':garden?'#97ab82':orchard?'#bb896b':alpine?'#8b94ad':'#c88d97';
    c.lineJoin='round';c.lineCap='round';
    function fill(color){c.fillStyle=color;c.fill();}
    function stroke(color,w=2){if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke();}}
    function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
    function box(x,y,w,h,r,color,edge,lw=2){c.beginPath();c.roundRect(x,y,w,h,r);fill(color);stroke(edge,lw);}
    function oval(x,y,rx,ry,color,edge,lw=2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);fill(color);stroke(edge,lw);}
    function path(d,color,edge,w=2){const p=new Path2D(d);if(color){c.fillStyle=color;c.fill(p);}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p);}}
    function line(x,y,x2,y2,color,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);stroke(color,w);}
    function at(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore();}
    function flower(x,y,s,col){at(x,y,s,()=>{for(let i=0;i<5;i++){const a=i*Math.PI*.4;oval(Math.cos(a)*4,Math.sin(a)*4,3.5,3.5,col);}oval(0,0,2.6,2.6,'#f4c571');});}
    function leaves(x,y,s){at(x,y,s,()=>{path('M0 0 Q-28 -21 -17 -41 Q-2 -34 0 -5 Q-6 -39 7 -46 Q18 -27 4 -5 Q18 -31 29 -26 Q31 -11 3 -1Z','#a7bd91','#839b76',1.6);path('M-14 -33L0 0M8 -34L2 -3M22 -20L4 -3',null,'#d3dbb3',1.3);});}
    function planter(x,y,s){at(x,y,s,()=>{oval(0,2,20,5,'#8d6b6733');leaves(0,-16,.85);box(-16,-24,32,8,2,'#e9bda4',ink);path('M-14 -17H14L10 0Q0 4 -10 0Z','#dca98f',ink);});}
    function berry(x,y,s){at(x,y,s,()=>{path('M-5 -3Q-8 0 -2 7Q1 11 5 3Q9 -5 2 -5Z','#de8386','#a7676c',1.1);path('M-5 -4L-2 -6L0 -9L2 -6L6 -6L2 -3Z','#81a07b');oval(0,2,.8,1.3,'#ffe2a9');});}
    if(item){if(!themed?.draw(c,item))decoration(item);return;}
    // Glazed tiles, a paneled baseboard, and a softly staggered checker floor.
    rect(0,0,900,540,'#f8e8d5');
    rect(0,0,900,107,sea?'#dae6df':garden?'#e8ead7':'#f4d7d2');
    for(let row=0;row<5;row++){
      for(let x=-45+(row%2)*27;x<900;x+=54){
        box(x,row*24,52,22,2,row%2===0?'#fff5e53c':'#fff8ee30');
        line(x+3,row*24+2,x+48,row*24+2,'#fff7e868',1.5);
      }
    }
    for(let row=0;row<13;row++){
      const y=106+row*36;
      for(let col=-1;col<21;col++){
        const x=col*48;
        rect(x,y,48,36,(col+row)%2===0?'#f4e2d2':'#ffefdf');
        rect(x,y,48,1,'#ebd6c5');rect(x,y,1,36,'#e8d4c3');
        if((row*3+col*7)%7===0){line(x+6,y+7,x+14,y+7,'#fff8e9',1);}
      }
    }
    rect(0,94,900,12,'#d5af9b');rect(0,93,900,3,'#f8e1c7');rect(0,104,900,3,'#b68e80');rect(0,107,900,6,'#af807a18');
    function windowPane(x,width){
      c.save();c.translate(x,0);
      box(0,-13,width,94,9,'#edceb3',ink,2);
      box(6,-9,width-12,83,6,'#cbe1d8','#caaf98');
      c.save();c.beginPath();c.roundRect(8,0,width-16,72,4);c.clip();
      oval(27,25,13,5,'#faf5df');oval(34,19,9,8,'#faf5df');oval(40,24,12,5,'#faf5df');
      if(sea){rect(5,52,width,20,'#a6d1cf');path('M7 60q12 -3 24 0m24 5q12 -3 21 -1',null,'#e8f3e5');}
      else {oval(width*.62,81,width*.68,35,'#c5d7aa');oval(18,82,50,27,'#aec8a1');}
      for(let i=0;i<width;i+=32){path('M'+i+' 55l37 -47',null,'#ffffff42',5);}
      c.restore();rect(width/2-2,0,5,73,'#f9e8d0');rect(6,37,width-12,4,'#f8e8d3');
      box(-5,75,width+10,8,3,'#f1d4b4',ink,1.7);
      // Cafe curtain with alternating stripes and a scalloped valance.
      for(let i=0;i<width;i+=16){const col=(i/16)%2?cream:accent;rect(i,0,16,10,col);oval(i+8,9,8,7,col);}
      c.restore();
    }
    if(place==='original'){
      windowPane(44,128);windowPane(620,160);
    }else{
      // A landscape opens right onto the bakery terrace.
      rect(0,0,900,106,alpine?'#d6dfea':'#cce4dc');
      for(const x of [48,217,568,790]){oval(x,18,24,6,cream);oval(x+13,12,13,9,cream);oval(x+29,19,18,5,cream);}
      if(sea){
        rect(0,40,900,58,'#98cbcc');rect(0,69,900,25,'#b6ddcf');
        for(let i=0;i<24;i++){const x=i*39,y=48+(i*17)%37;path('M'+x+' '+y+'q10 3 21 -1',null,'#eff7e8',2);}
        at(647,53,.8,()=>{path('M-21 1H20L13 8H-13Z','#b68a79',ink);path('M0 -32V-2H-20Z',cream,ink,1);path('M3 -28V-2H17Z',accent,ink,1);});
        for(const x of [40,362,548,861]){box(x,75,7,32,2,'#bd9b81',ink,1);oval(x+3,74,5,3,'#f1d5ad');}
        path('M0 80Q16 91 43 81Q180 110 365 81Q456 105 551 81Q700 107 864 81Q882 87 900 80',null,'#c5a183',3);
      }else if(alpine){
        path('M0 72L73 11L119 58L161 19L241 81L305 32L369 77L446 19L520 69L590 12L661 74L735 24L813 78L853 22L900 63V106H0Z','#a5b6c7');
        for(const [x,y] of [[73,11],[161,19],[446,19],[590,12],[735,24],[853,22]])path('M'+(x-18)+' '+(y+17)+'l18 -17 20 18 -11 -4 -6 3 -6 -6Z','#fff8ec');
        for(let i=0;i<27;i++){const x=i*35,h=24+i%3*9;path('M'+x+' 89l13 -'+h+' 13 '+h+'Z',i%2?'#8ea89a':'#aec1aa');}
        rect(0,92,900,15,'#eaf1e5');
      }else{
        oval(188,108,234,60,'#c4d7ac');oval(635,106,352,62,'#b7cca3');rect(0,84,900,23,'#a8c695');
        for(let i=0;i<11;i++){const x=15+i*91;
          if(orchard){box(x-4,52,8,44,3,'#af9178');oval(x,47,32,28,'#96b38c');oval(x+12,39,23,23,'#aac49a');for(let j=0;j<5;j++)oval(x-17+j*9,38+(j*13)%26,4,5,'#dc9190');}
          else{leaves(x,96,.74);for(let j=0;j<4;j++)flower(x-14+j*9,75+(j*7)%14,.62,j%2?'#eab7bf':'#f2cf92');}
        }
        if(garden){for(let x=0;x<=900;x+=90){line(x,-14,x+56,15,'#aac4ab',4);line(x+56,15,x+56,104,'#b3cbb6',4);}line(0,15,900,15,'#e8efde',4);}
      }
      // The floor itself changes material at each address.
      for(let row=0;row<13;row++){const y=108+row*35;
        if(sea||alpine){rect(0,y,900,35,alpine?(row%2?'#d7c1b1':'#e5cec0'):(row%2?'#efd5b6':'#f5dfc5'));line(0,y,900,y,'#c6ae98',1.5);
          for(let x=(row%2)*73;x<900;x+=146){line(x,y,x,y+35,'#c5ad95',1);line(x+8,y+6,x+30,y+6,'#ffffff48',2);}}
        else{rect(0,y,900,35,garden?'#ccddae':'#e6d6af');for(let x=-50+(row%2)*46;x<900;x+=94)box(x,y+2,89,31,8,garden?'#e8e9c8':'#f0dfbd',garden?'#bbcba4':'#dbcaa6',1);}
      }
      box(7,100,886,7,2,alpine?'#ab8877':'#c6a68d',ink,1);
    }
    // Arched kitchen entrance with a banded wood frame and mint swing doors.
    at(plan.door,0,1,()=>{
      path('M-53 106V45C-53 -11 53 -11 53 45V106Z','#dab79d',ink,2.5);
      path('M-46 106V45C-46 -2 46 -2 46 45V106Z','#9b7c78',ink,2);
      path('M-45 106V61Q-25 47 -2 61V106Z','#b4cdbc',ink,1.8);
      path('M2 106V61Q26 47 45 61V106Z','#b4cdbc',ink,1.8);
      for(const x of [-38,9])box(x,66,29,30,4,'#caddce','#96b1a0',1.5);
      oval(-9,70,2,2,'#be9765');oval(9,70,2,2,'#be9765');
      box(-35,23,70,20,6,cream,'#b7957f',1.5);c.fillStyle='#765651';c.font='bold 11px Georgia';c.textAlign='center';c.fillText('KITCHEN',0,37);
      box(-49,106,98,7,2,'#d8b69d','#ba9581',1);
    });
    // Brass pendant lights.
    function pendant(x,y){line(x,0,x,y,'#9d8474',2);oval(x,y+11,14,5,'#ffe8a5');path('M'+(x-17)+' '+(y+10)+'Q'+(x-14)+' '+(y-3)+' '+x+' '+(y-4)+'Q'+(x+13)+' '+(y-4)+' '+(x+17)+' '+(y+10)+'Z','#e4b67c','#a48565',1.7);}
    c.save();c.translate(plan.counter-28,0);
    pendant(214,28);pendant(343,28);
    // Menu board and little cups on the back wall.
    box(248,15,69,54,5,'#ddbc98',ink);box(253,20,59,44,3,'#80918a');
    for(let j=0;j<3;j++){oval(263,33+j*9,2,2,'#fae7d1');line(270,33+j*9,295-(j%2)*8,33+j*9,'#eedec6',1.7);}
    c.restore();
    at(826,84,.85,()=>{leaves(14,-12,.8);box(1,-15,27,18,4,'#d3ab95',ink);});
    // Counter-front panels and brass trim.
    c.save();c.translate(plan.counter-28,0);
    oval(178,184,158,9,'#9e777828');
    box(31,129,290,51,7,deep,ink);box(31,130,290,44,6,accent,ink);
    for(let i=0;i<4;i++){box(40+i*70,137,62,29,5,'#fff1df52',deep,1.8);oval(70+i*70,141,3,2,'#c7a16c');}
    box(25,123,302,10,5,'#d9b394',ink,2);box(25,116,302,12,6,'#ffeacd',ink,2);
    // A curved glass pastry case and three serving trays.
    path('M44 114V86Q47 68 62 68H210Q223 69 226 85V114Z','#d9e6de',ink,2);
    for(let i=0;i<3;i++){const x=74+i*55;oval(x,107,22,5,'#fff1d8','#c6ac96',1.4);
      if(i===0){for(let k=0;k<3;k++){oval(x-11+k*10,101-Math.abs(k-1)*2,8,5,'#e6b379','#ad805d',1.4);line(x-12+k*10,99,x-10+k*10,102,'#fce1a8',1.6);}}
      else {box(x-16,93,32,11,3,i===1?'#edbf9f':'#c68e78','#ad8477',1.3);box(x-16,91,32,5,2,i===1?'#fce3d7':'#e7c3ae');berry(x,88,.9);}}
    path('M52 99L70 75M73 103L93 75M168 85L176 75',null,'#ffffff86',3);
    box(42,111,186,6,2,'#c9ad92',ink,1.4);
    at(264,116,1,()=>{box(-15,-3,48,5,2,'#c1a18e',ink,1.5);box(-9,-30,36,26,4,'#c9d7c6',ink,1.6);box(-4,-26,25,11,2,'#778b80');for(let i=0;i<5;i++)rect(-4+i*5,-10,3,2,cream);});
    c.restore();
    // Each café table has a single cushioned chair ready for its guest.
    function table(x,y){
      at(x,y,1,()=>{
        oval(10,25,54,11,'#9b787120');oval(85,19,23,6,'#9b787124');
        box(69,3,5,18,2,'#ccab8a',ink,1.3);box(97,3,5,18,2,'#ccab8a',ink,1.3);
        box(69,-27,34,28,8,'#dcb79b',ink,1.7);box(73,-23,26,17,5,accent,deep,1.3);
        oval(86,2,22,9,'#ddba9e',ink,1.8);oval(86,-1,20,7,accent,deep,1.2);
        box(-6,0,12,23,4,'#d1af91',ink,1.7);oval(0,24,16,4,'#d9b89c',ink,1.4);
        oval(0,-3,48,24,'#dab498',ink,2);oval(0,-8,48,23,'#fff2d9',ink,2);
        path('M-33 -13q30 -17 59 -1',null,'#f4ddbc',1.5);
        oval(-12,-8,9,4,'#dfcbc0');box(-18,-16,12,8,3,'#f7d7d7',ink,1.1);oval(-12,-16,6,2,'#aa7f68');
        box(6,-21,12,15,4,'#b9d9d2',ink,1.2);line(12,-20,11,-32,'#879d72');flower(11,-32,.8,accent);flower(16,-29,.52,'#e9bd89');
      });
    }
    function stool(x,y){
      box(x-13,y,5,14,2,'#caa989',ink,1.3);box(x+9,y,5,14,2,'#caa989',ink,1.3);
      oval(x,y,20,8,'#d9b99c',ink,1.5);oval(x,y-3,18,6,accent,deep,1.3);
    }
    function rug(x,y,w,h){
      box(x,y,w,h,20,'#ddada566');box(x+5,y+4,w-10,h-8,17,'#f7dfc6','#dbb8a6',1);
      for(let i=x+14;i<x+w-14;i+=15){line(i,y+9,i+4,y+9,'#d6ac9c',2);line(i,y+h-9,i+4,y+h-9,'#d6ac9c',2);}
    }
    for(const [x,y] of plan.tables){
      rug(x-100,y-36,215,77);table(x,y);stool(x-82,y);
    }
    // Espresso trolley, chalkboard specials and a bowl of wrapped candies.
    at(plan.trolley,300,.8,()=>{
      oval(0,9,46,8,'#9e797133');box(-40,-28,79,31,5,'#cda88a',ink);
      box(-44,-38,87,13,4,cream,ink);box(-34,-68,33,30,5,accent,ink);
      box(-30,-58,23,7,3,'#819389');box(-26,-49,14,10,3,cream,ink,1);
      for(let j=0;j<3;j++)box(10+j*6,-48-j*2,13,10,3,'#ebd5ca',ink,1);
      for(const x of [-27,27])oval(x,7,6,6,'#b79481',ink,1.2);
    });
    at(20,332,.66,()=>{box(-17,-49,35,46,3,'#c9a47e',ink);box(-13,-46,27,34,3,'#80948b');flower(0,-32,.8,'#efcf99');line(-13,-4,-16,5,ink,3);line(13,-4,16,5,ink,3);});
    for(const [x,y] of [[568,145],[871,510],[22,510]])planter(x,y,.82);
    if(sea){for(const x of [46,850])at(x,121,.8,()=>{oval(0,0,15,15,cream,'#c48b82',5);oval(0,0,8,8,'#b9d7cc');});}
    if(alpine){at(850,113,.76,()=>{box(-29,-40,56,46,8,'#ad9990',ink);box(-19,-22,37,24,5,'#655751');path('M-10 1q-8 -9 2 -15q1 8 8 -7q12 12 5 22Z','#e9b773');});}
    if(orchard){at(44,513,.82,()=>{box(-24,-19,48,23,4,'#cfa981',ink);for(let j=0;j<6;j++)oval(-17+j*7,-18-j%2*4,6,6,'#d79387',ink,1);});}
    function decoration(key){
      if(key==='berryRug'){
        const tuft='M0 -20C-26 -38 -85 -22 -71 0C-56 24 -18 39 0 44C20 39 58 23 72 0C83 -21 27 -37 0 -20Z';
        path(tuft,'#e2a0a6','#bc7e88',3);
        path('M-57 -5Q-68 -15 -44 -19M-51 7Q-35 22 -17 28',null,'#f5c8c5',3);
        for(const [x,y] of [[-41,-7],[-17,-8],[12,-7],[39,-9],[-31,3],[-6,4],[22,4],[-14,16],[13,16],[0,27]])line(x,y,x-2,y+3,'#fff0c5',3);
        path('M0 -18Q-12 -34 -30 -30L-19 -18L-39 -19Q-23 -6 -4 -14L0 -4L7 -15Q28 -10 38 -21L17 -22L30 -32Q11 -31 4 -21Z','#a7be91','#839d7e',1.6);
      }
      if(key==='ginghamRunner'){
        box(-82,-21,164,42,5,'#fff4dc','#c99b9e',1.5);
        for(let x=-79;x<79;x+=14)rect(x,-19,7,38,'#cf9bbc88');
        for(let y=-19;y<19;y+=12)rect(-80,y,160,6,'#d799b388');
        for(let y=-17;y<20;y+=5){line(-82,y,-87,y+1,'#dbb5b6',2);line(82,y,87,y-1,'#dbb5b6',2);}
      }
      if(key==='teaTable'){
        stool(-60,0);stool(60,0);
        oval(2,13,40,8,'#95746526');
        for(const x of [-26,24]){path('M'+x+' -10q3 17 -4 25h8q7 -13 5 -25Z','#c9a084',ink,1.6);}
        oval(0,-15,43,18,'#dab098',ink,2);
        for(let j=0;j<9;j++){const t=Math.PI*j/8;oval(38*Math.cos(t),-15+13*Math.sin(t),6,5,'#f6d8d5','#bc8f95',1.2);}
        oval(0,-18,43,16,'#ffecef','#c7979c',1.6);
        oval(-12,-17,11,4,'#d4e4d9',ink,1);box(-19,-23,12,6,2,'#fff3d7',ink,1);oval(-13,-23,6,2,'#b78b73',ink,1);
        box(10,-26,9,9,3,'#b9d5c5',ink,1);flower(15,-31,.8,'#efb8be');
      }
      if(key==='booth'){
        oval(0,14,55,8,'#9574652b');
        for(const x of [-42,35])box(x,2,6,13,2,'#c19d82',ink,1.4);
        box(-50,-43,100,43,12,'#d79ba3',ink,2);
        box(-43,-37,86,29,8,'#edb5bb','#c98e99',1.4);
        for(const x of [-28,-8,12,32]){path('M'+(x-5)+' -29l5 5 5 -5',null,'#dd9eab',1.4);oval(x,-24,2,1.8,'#ba838e');}
        box(-53,-13,106,19,7,'#e6adb2',ink,1.8);box(-50,-16,100,12,6,'#f6c7c8','#c78d95',1.4);
        for(const x of [-55,45])box(x,-24,11,27,4,'#deb197',ink,1.6);
      }
      if(key==='bookshelf'){
        oval(0,6,36,6,'#95746526');box(-31,-70,62,73,5,'#c49e84',ink,2);
        box(-26,-64,52,59,2,'#a88375',ink,1.4);
        const spines=['#c3d4ab','#e5b1b6','#c2d8d5','#e7c691','#d0bbd9'];
        for(const [row,end] of [[0,-37],[1,-7]]){
          for(let i=0;i<6;i++){const x=-24+i*8,h=16+(i*7+row*3)%9;box(x,end-h,7,h,1,spines[(i+row)%5],'#947b74',1);line(x+2,end-h+4,x+5,end-h+4,'#fff4dd',1);}
          box(-29,end,58,4,1,'#dfbd9d',ink,1);
        }
        box(-34,-72,68,6,2,'#e6c6a6',ink,1.6);at(14,-72,.45,()=>planter(0,0,1));
      }
      if(key==='cakeCart'){
        oval(0,12,43,7,'#95746526');for(const x of [-27,27]){oval(x,6,6,7,'#a7aa9f',ink,1.7);oval(x,6,2.5,3,cream);}
        box(-37,-22,74,23,5,'#bfd6ce',ink,1.7);box(-41,-27,82,8,3,'#ffeace',ink,1.8);flower(0,-10,.8,'#fff0d2');
        for(const x of [-34,34])line(x,-27,x,-57,ink,2.5);
        path('M-42 -51Q-35 -65 0 -65Q34 -65 42 -51Z','#efd6a1',ink,1.8);
        for(let i=0;i<7;i++)oval(-36+i*12,-51,6,4,i%2?'#fff2dc':'#efcba9',ink,1);
        for(const x of [-20,0,20]){oval(x,-28,9,2.6,cream);box(x-7,-36,14,8,2,'#e6b99a',ink,1);box(x-7,-37,14,3,1,'#fbdadb');berry(x,-40,.42);}
      }
      if(key==='lemonTree'){
        oval(0,9,23,6,'#95746526');path('M-17 -13H17L11 7Q0 11 -11 7Z','#dcab8d',ink,1.8);
        box(-19,-18,38,7,2,'#edc3a5',ink,1.7);path('M0 -16Q-2 -35 5 -54M0 -32l-11 -14',null,'#a48369',5);
        for(const [x,y,r] of [[-14,-51,17],[6,-63,20],[18,-48,16],[-3,-42,18]])oval(x,y,r,r*.86,'#abc49a','#8fa887',1.5);
        for(const [x,y] of [[-18,-51],[2,-62],[19,-49],[-3,-41]]){oval(x,y,4.7,6,'#f4d77c','#b9a267',1.1);line(x-3,y-5,x-6,y-8,'#819a76',1.7);}
      }
      if(key==='seat'){stool(-14,-7);stool(17,15);}
      if(key==='sign'){box(-19,-17,38,34,4,'#d4b18b',ink);box(-16,-14,32,27,3,'#9fb7a4');flower(0,0,1.3,'#ffdaa2');line(-15,15,-18,23,ink,3);line(15,15,18,23,ink,3);}
      if(key==='flowers')for(let i=0;i<6;i++){planter(-30+i*12,11,.45);flower(-30+i*12,-11,.7,i%2?'#ef9fae':'#f3d891');}
      if(key==='lanterns')for(const x of [-48,0,48]){line(x,-24,x,-3,ink);box(x-8,-3,16,21,4,'#ffdaa1',ink);box(x-10,-6,20,5,2,'#b28d71',ink,1);}
      if(key==='bunting'){
        path('M-74 -12q74 37 148 0',null,ink,2);
        for(let j=1;j<10;j++){const t=j/10,x=-74+148*t,y=-12+74*t*(1-t);path('M'+(x-6)+' '+y+'l6 11 6 -11Z',j%2?accent:'#efd598',ink,1);}
      }
    }
    // Woven welcome mat just inside the entrance, kept flush to the walking plane.
    c.save();c.translate(plan.entry-340,0);
    box(278,489,125,44,9,'#ddbaaa','#c4a28e',1.6);box(283,493,115,36,7,'#f7e4c3','#d6b99e',1.4);
    for(let x=290;x<398;x+=11)line(x,499,x,525,'#e6c9a8',1);
    c.fillStyle=ink;c.font='bold 10px Georgia';c.textAlign='center';c.fillText('WELCOME',341,513);
    // A pair of glass doors stand open toward the street at the front threshold.
    box(281,530,120,7,2,'#d1ac91',ink,1.5);
    for(const side of [-1,1]){
      c.save();c.translate(341+side*60,532);c.scale(-side,1);
      path('M0 1V-51L23 -66V-13Z',accent,ink,2.2);
      path('M4 -28V-48L19 -58V-37Z','#d5e6dc',ink,1.3);
      path('M6 -39l9 -13m-5 14l6 -9',null,'#fff7e2',1.5);
      path('M4 -22l15 -10v16L4 -6Z',deep,ink,1.1);
      line(17,-28,17,-22,'#ac865d',3);
      box(-2,-54,4,56,1,'#e1bf9f',ink,1.2);c.restore();
    }
    at(270,530,.47,()=>planter(0,0,1));at(412,530,.47,()=>planter(0,0,1));
    c.restore();
    planter(23,77,1);planter(870,101,1.1);
    if(garden){flower(865,56,1.3,'#e69daa');flower(879,60,.9,'#f2ca79');}
    if(sea){path('M826 45q-10 -14 -14 -3q0 10 14 15q15 -6 15 -15q-6 -10 -15 3Z','#f1c5b4',ink,1.4);}
  }
  // Thumbnails and placement previews share the same illustration as the floor.
  const bounds={bunting:[152,35,3],seat:[78,50,6],sign:[42,44,3],flowers:[88,32,0],lanterns:[119,46,-3],berryRug:[153,80,6],ginghamRunner:[177,44,0],teaTable:[166,59,-8],booth:[116,69,-11],bookshelf:[75,115,-45],cakeCart:[89,90,-24],lemonTree:[71,99,-34]};
  window.BakeryRoom.drawFurnishing=(ctx,key,place)=>paint(ctx,place,key);
  window.BakeryRoom.thumbnail=(canvas,key,place)=>{
    const ctx=canvas.getContext('2d'),[w,h,mid]=bounds[key]||themed.byId[key].bounds;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const scale=Math.min(canvas.width/(w+12),canvas.height/(h+10));
    ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(scale,scale);
    ctx.translate(0,-mid);paint(ctx,place,key);ctx.restore();
  };
  window.drawRoom=(ctx,place='original',owned=[],placements=[])=>{
    const theme=['garden','seaside','orchard','alpine'].includes(place)?place:'original';
    if(!cache.has(theme)){
      const art=document.createElement('canvas');art.width=1800;art.height=1080;
      const c=art.getContext('2d');c.scale(2,2);paint(c,theme);cache.set(theme,art);
    }
    ctx.drawImage(cache.get(theme),0,0,900,540);
    // Keep player-owned items above the permanent floor, mats and scenery.
    // The location cache contains only architecture, never another inventory view.
    for(const textile of [true,false]){
      for(const copy of placements){
        if(textileKeys.has(copy.key)!==textile)continue;
        ctx.save();ctx.translate(900*copy.x,540*copy.y);
        window.BakeryRoom.drawFurnishing(ctx,copy.key,theme);ctx.restore();
      }
    }
  };
})();
