(() => {
  'use strict';

  const ink='#8c7468',paper='#fff0d5';
  const colors=['#a5bd9f','#dca4a7','#b9adcb','#e6c383','#98bfc1','#c69b82'];
  const outlined=svg=>`<g stroke="${ink}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${svg}</g>`;
  const ellipse=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const path=(d,fill='none',extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
  const group=(transform,svg)=>`<g transform="${transform}">${svg}</g>`;
  const buds=(x,y,color)=>group(`translate(${x} ${y})`,[0,72,144,216,288].map(a=>group('rotate('+a+')',ellipse(0,-4,2.7,4,color))).join('')+ellipse(0,0,2,2,'#efc978'));
  const book=(x,y,w,color)=>rect(x,y,w,7,2,color)+path(`M${x+3} ${y+3.5}h${w-7}`,'none','stroke="#f5e6ce" stroke-width="1.3"');
  const shadow=(x,y,rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="5" fill="#84685828" stroke="none"/>`;
  // Artwork is normalized within each piece. Bounds below describe its contact with the floor.
  function piece(x,y,w,h,body,halfWidth,depth){
    return {x,y,w,h,svg:group(`scale(${w/100} ${h/100})`,outlined(shadow(50,95,42)+body)),footprint:[x-halfWidth,y-depth,x+halfWidth,y+3]};
  }
  function drawers(){
    let front='';
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){
      const x=9+col*28,y=30+row*18;
      front+=rect(x,y,26,16,2,'#d6ad8a')+rect(x+7,y+3,12,4,1,paper)+path('M'+(x+10)+' '+(y+11)+'h6');
    }
    return path('M12 83v9m75-9v9','none','stroke-width="6"')+rect(5,25,90,61,3,'#b99576')+front+
      rect(2,21,96,7,2,'#e3c5a1')+book(10,14,30,colors[2])+book(12,8,24,colors[0])+path('M64 20v-9h16v9Z','#d7b8b8')+
      path('M66 11l-2-8h13l1 8Z',paper);
  }
  function trolley(){
    return ellipse(18,89,6,7,'#a89791')+ellipse(81,89,6,7,'#a89791')+
      path('M8 78V30q0-10 10-10h6M9 41h79v42H9Z','#c2d1bf')+
      [0,1].map(row=>Array.from({length:6},(_,i)=>group(`translate(${17+i*11} ${45+row*21}) rotate(${i===4?8:0})`,rect(0,-12-i%3*2,8,16+i%3*2,1,colors[(i+row)%6])+path('M2-7h4','none','stroke="#f8edd4"'))).join('')).join('')+
      path('M7 51h83v5H7zM7 78h83v6H7z','#d7b593');
  }
  function globe(){
    return path('M43 87q-16 1-19 7h51q-4-6-20-7v-9h-12Z','#b29b79')+
      path('M26 15q-29 38 4 58q16 10 35 1','none','stroke="#ba9b70" stroke-width="6"')+
      group('rotate(-18 50 45)',ellipse(50,45,32,31,'#a9cccd')+path('M24 34l10-9 12-5 9 7-3 7-10-1-4 7-9 1Zm25 10 11-7 12 3 6 8-9 7-5 13-6-3-2-11-6-4Z','#a4bb90')+
      path('M20 44q30 9 61-1m-31-29q-16 27-1 62','none','stroke="#e5e2bf" stroke-width="1.1"'))+
      path('M40 11l-4-6m30 70 3 6','none','stroke-width="3"');
  }
  function lamp(){
    return ellipse(50,92,23,5,'#aa9582')+path('M49 90V42m-8 48h17','none','stroke-width="4"')+
      path('M14 44 31 13q19-5 39 0l17 31q-35 13-73 0Z','#e8c59d')+
      path('M30 44l11-30m13 31-1-31m19 31-10-29','none','stroke="#f5dfb3" stroke-width="3"')+
      ellipse(50,12,3,4,'#bf9e72')+path('M69 47v14')+ellipse(69,63,2,3,'#bba176');
  }
  function cushion(){
    return path('M24 71 20 88m58-17 3 15','none','stroke-width="6"')+
      path('M11 55q13-18 38-18q30-1 43 15l-3 19q-33 17-75 0Z','#c096aa')+
      path('M10 53q7-24 36-25q32-2 45 21q4 11-11 15q-30 8-57 1Q9 62 10 53Z','#e4c3cf')+
      path('M19 54q29 15 65-3','none','stroke="#f4dde1"')+ellipse(48,47,4,2,'#ba92a2');
  }
  function fern(){
    return Array.from({length:7},(_,i)=>group(`rotate(${(i-3)*19} 50 65)`,path('M50 65q-14-28 0-52q12 23 0 52Z',i%2?'#9bb79a':'#b2c69f')+path('M50 64q-4-27 0-45','none','stroke="#829b7b" stroke-width="1"'))).join('')+
      path('M32 64h36l-5 26q-11 7-25 0Z','#cfa68f')+rect(29,60,42,8,2,'#e5bca0');
  }
  function terrarium(){
    return path('M12 84h77l-5 7H18Z','#bc9f80')+path('M10 80V43L48 12l42 31v37Z','#d5e8d9')+
      path('M13 72q23-19 43-4q14-10 32 1v12H13Z','#b7c7a2')+
      [25,46,69].map((x,i)=>group(`translate(${x} ${72-i%2*4})`,path('M0 0q-14-10-12-23q11 5 12 19q2-20 11-24q4 15-11 28Z','#96b39a'))).join('')+
      path('M11 43l39-2 40 2m-40-29v67M16 53l13-13m34 16 12-13','none','stroke="#a4bdae" stroke-width="2"');
  }
  function watering(){
    return path('M24 51q-9-30 16-33q26-5 30 27','none','stroke="#91aba1" stroke-width="7"')+
      path('M23 48q17-8 41-2l8 35q-11 14-45 6Z','#a9c6bd')+
      path('M66 67 83 47l6 3-18 31Z','#aac8be')+ellipse(87,46,6,4,'#d9c5a7')+
      path('M32 53q5-3 10-3','none','stroke="#dce8d1" stroke-width="4"')+
      path('M8 65h13v16q13 1 14 9H8zM32 69h12v15q12 1 13 8H32z','#e3bb84');
  }
  function flowerCart(){
    return ellipse(22,87,9,9,'#cfa98f')+ellipse(78,87,9,9,'#cfa98f')+ellipse(22,87,3,3,paper)+ellipse(78,87,3,3,paper)+
      path('M9 55h80l-4 23H18Z','#bbd0ba')+path('M15 53V28m66 25V28')+
      [20,36,50,66,78].map((x,i)=>path('M'+x+' 56l-2-'+(10+i%2*9),'none','stroke="#8ba681"')+buds(x-2,44-i%2*9,colors[(i+1)%5])).join('')+
      path('M5 27 19 11h60l15 16q-7 9-15 0q-8 10-16 0q-9 10-18 0q-9 9-17 0q-13 9-23 0Z','#e9b7bc');
  }
  function seedTray(){
    return path('M6 63 27 44l67 3-10 32-68 7Z','#bd967b')+path('M10 62l72 4 10-16-63-3Z','#a18e73')+
      [[26,60],[42,61],[58,61],[73,60],[39,51],[55,51],[71,52]].map(([x,y])=>group(`translate(${x} ${y})`,path('M0 0q-6-15-12-11q0 8 11 9q4-13 11-12q0 9-10 12Z','#9dbb8c'))).join('')+
      path('M78 55l4-22','none','stroke-width="3"')+group('rotate(8 84 33)',rect(73,25,21,11,2,paper)+path('M78 30h11'));
  }
  function pottery(){
    const pot=(x,y,s,c)=>group(`translate(${x} ${y}) scale(${s})`,path('M-19-22h38L14 0q-12 6-28-1Z',c)+rect(-21,-27,42,7,2,'#e0b296'));
    return pot(28,90,1,'#ce9b83')+pot(29,71,.88,'#ce9b83')+pot(68,89,1.2,'#d9a88f')+pot(68,66,.98,'#d2a087')+pot(65,48,.75,'#dcae94');
  }
  function ribbons(){
    return path('M12 80h77v6H12zm5-1V38m66 40V38','#c5a183')+path('M11 46h82','none','stroke-width="4"')+
      [21,38,56,73].map((x,i)=>rect(x,34,12,24,4,colors[i])+path(`M${x+2} 55q-2 18 5 20l5-2q-4-11-2-19Z`,colors[i])).join('');
  }
  function prints(){
    const sheet=(x,y,col)=>rect(x,y,22,29,1,paper)+path(`M${x+3} ${y+22}l6-12 5 5 6-10v19Z`,col)+ellipse(x+7,y+8,3,3,'#dfba78');
    return path('M11 92V15m78 77V15','none','stroke-width="5"')+
      [25,59].map((y,i)=>path(`M9 ${y}q40 8 82 0`)+[17,41,65].map((x,j)=>sheet(x,y+3,colors[(i+j)%6])+rect(x+10,y,3,7,1,'#bc9979')).join('')).join('');
  }
  function artCabinet(){
    return rect(8,39,84,46,4,'#b8c7c1')+[48,59,70].map(y=>rect(14,y,72,8,2,'#cbd6cb')+path(`M43 ${y+4}h14`)).join('')+
      path('M15 85v7m69-7v7','none','stroke-width="5"')+path('M7 35h87v8H7Z','#d7b69a')+
      path('M15 35 20 18l40-4 7 16Z',paper)+path('M24 29l8-6 6 2 9-7 8 7Z','#b4b4c7')+rect(72,23,10,13,2,'#d8afa0');
  }
  function mannequin(){
    return ellipse(51,91,21,4,'#c29e7e')+path('M51 89V44','none','stroke-width="3"')+
      path('M45 49 36 61l-4 16m25-27 8 12 10 12M45 32 30 40l-12-9m39 3 13-9 5-14','none','stroke="#b89c7d" stroke-width="7"')+
      [ [36,61],[65,62],[31,40],[70,25] ].map(([x,y])=>ellipse(x,y,3.4,3.4,'#d5b99c')).join('')+
      path('M41 29q10-5 20 0l-4 18H46Z','#dcbfa0')+ellipse(51,50,9,5,'#d8b99b')+ellipse(51,19,7,10,'#e6c9a8');
  }
  function stool(){
    return path('m31 62-9 28m46-28 10 28m-32-28 2 29m-21-11h44','none','stroke="#ac8b71" stroke-width="5"')+
      ellipse(50,59,30,9,'#c7a185')+path('M25 56q16-14 38-4l-5 27-14-5-5 5-3-19Z','#b3b4cf')+
      path('M43 58l2 12m8-13-2 12','none','stroke="#dbd4df"');
  }
  function brushJar(){
    return path('M29 62 16 22m25 40 7-39m7 38 18-37m-9 37 21-24','none','stroke="#b59c7f" stroke-width="4"')+
      path('M15 25q-8-14-2-20q8 7 7 20Zm29-1q1-13 7-16q6 8-1 17Zm24 1q4-11 13-12q-1 11-9 15Z','#9c867f')+
      path('M20 59q24-8 58 0l-5 29q-20 8-46-1Z','#b7cdd1')+ellipse(49,60,29,5,'#cddddd')+path('M29 66l3 15','none','stroke="#e7eee2" stroke-width="3"');
  }
  const piecesByKind={
    library:[
      piece(75,446,93,87,drawers(),44,22),piece(117,353,84,84,trolley(),39,17),piece(506,246,70,85,globe(),22,12),
      piece(798,329,52,109,lamp(),15,9),piece(731,432,76,54,cushion(),32,15),piece(845,227,72,90,fern(),17,12)
    ],
    florist:[
      piece(88,445,102,94,flowerCart(),46,23),piece(409,233,88,83,terrarium(),37,16),piece(790,429,72,66,watering(),30,13),
      piece(433,357,87,54,seedTray(),38,15),piece(820,214,70,61,pottery(),28,15),piece(240,427,89,64,ribbons(),36,12)
    ],
    studio:[
      piece(91,418,94,91,prints(),42,15),piece(772,243,105,81,artCabinet(),48,17),piece(339,389,52,84,mannequin(),12,9),
      piece(157,358,65,53,stool(),25,11),piece(819,438,61,64,brushJar(),20,13),piece(77,221,66,75,fern(),16,11)
    ]
  };
  function libraryWall(){
    const clock=group('translate(448 59)',ellipse(0,0,29,29,'#ba997d')+ellipse(0,0,24,24,paper)+
      [0,30,60,90,120,150,180,210,240,270,300,330].map(a=>group('rotate('+a+')',path('M0-20v3'))).join('')+
      path('M-9-6 0 0l4-13','none','stroke-width="2.6"')+ellipse(0,0,2,2,'#977e6d'));
    return clock+group('translate(395 104)',path('M0 0q53 17 108 0')+[10,31,53,75,98].map((x,i)=>path(`M${x} ${i%2?8:5}l6 12 7-10Z`,colors[i])).join(''))+
      [214,646].map(x=>group(`translate(${x} 69)`,path('M0 42v-17q0-9 8-10')+path('M2 16l5-14h13l6 14Z','#efd9ad')+ellipse(14,18,3,2,paper))).join('');
  }
  function floristWall(){
    return group('translate(407 39)',rect(0,0,83,80,4,'#c5ac90')+rect(5,5,73,70,2,paper)+
      path('M41 64q-1-22-14-38m14 27 17-27m-17 32-15-9','none','stroke="#8ca88b" stroke-width="2"')+
      buds(26,26,'#dca6b2')+buds(58,26,'#c6afd5')+buds(25,48,'#e3c891'))+
      [235,637].map((x,i)=>group(`translate(${x} 4)`,path('M0 0v18m-7 4 7-7 8 9')+
      [-9,0,9].map((u,j)=>group(`translate(${u} 19) rotate(${u*1.5})`,path('M0 0v32','none','stroke="#96a285"')+
      [-2,4,10].map((v,k)=>ellipse(k%2?2:-2,22+v,3,4,colors[(i+j+2)%5])).join(''))).join(''))).join('');
  }
  function studioWall(){
    return group('translate(366 28)',path('M0 0q85 27 170-2')+
      [12,49,88,129].map((x,i)=>group(`translate(${x} ${i===1||i===2?13:6}) rotate(${i%2?4:-5})`,
      rect(0,0,28,35,1,paper)+rect(3,4,22,21,1,colors[i])+path('M4 25l7-10 5 4 8-9v15Z','#eee0c9')+rect(12,-3,3,7,1,'#b99a79'))).join(''))+
      group('translate(398 100)',rect(0,0,104,5,1,'#cfaa89')+
        [11,28,52,75,89].map((x,i)=>rect(x,-10-i%2*4,9,10+i%2*4,2,colors[i])+rect(x,-13-i%2*4,9,4,1,paper)).join(''));
  }
  const types={
    library:['drawers','trolley','globe','lamp','cushion','fern'],
    florist:['flowerCart','terrarium','watering','seedTray','pottery','ribbons'],
    studio:['prints','artCabinet','mannequin','stool','brushJar','fern']
  };
  // Each list locates the six core pieces, then the neighborhood's signature display.
  const arrangements={
    garden:{
      library:[[75,429],[799,409],[465,215],[117,358],[224,433],[835,238],[405,371]],
      florist:[[96,242],[371,214],[808,382],[421,399],[830,226],[130,428],[749,460]]
    },
    seaside:{
      library:[[764,435],[402,250],[138,393],[829,291],[758,355],[60,225],[279,434]],
      florist:[[739,426],[110,227],[79,437],[423,213],[786,333],[256,397],[424,330]]
    },
    orchard:{
      library:[[131,419],[825,223],[78,284],[813,385],[603,436],[444,209],[345,396]],
      florist:[[795,412],[359,239],[93,296],[228,427],[825,193],[506,419],[523,231]]
    },
    alpine:{
      library:[[786,404],[444,235],[90,406],[83,289],[243,383],[821,247],[502,426]],
      florist:[[91,417],[421,223],[801,449],[225,208],[811,337],[572,421],[376,395]]
    }
  };
  const regional={
    original:{wall:['#d8c9d8','#ccdec9'],floor:'#e7d3b6',rug:'#cdafbb'},
    garden:{wall:['#d2dcc3','#c1d9cc'],floor:'#e6dcbc',rug:'#b9c8a7'},
    seaside:{wall:['#cadde4','#c6dfda'],floor:'#eedbc5',rug:'#aabfc9'},
    orchard:{wall:['#f0d4bf','#ebd5b1'],floor:'#e8cdad',rug:'#d2b4a4'},
    alpine:{wall:['#d9d1e2','#ccdadb'],floor:'#d6c4b5',rug:'#b8aec7'}
  };
  function leaf(x,y,angle=0){return group(`translate(${x} ${y}) rotate(${angle})`,path('M0 0Q-17-12-9-22Q5-16 0 0Z','#aac294')+path('M0 0l-8-17','none','stroke="#839b78" stroke-width="1"'));}
  function shell(x,y,scale=1){
    return group(`translate(${x} ${y}) scale(${scale})`,path('M0 0q-23-7-22-17q1-7 8-7q4-9 11-6q7-6 13 1q7-1 9 7q11 7 2 14Z','#edc2b7')+path('M0-2l-14-17m15 16-5-23m5 23 7-23m-6 23 14-15','none','stroke="#c58f88" stroke-width="1.1"'));
  }
  function apple(x,y,s=1){return group(`translate(${x} ${y}) scale(${s})`,path('M0-5q-12-6-13 5q2 14 12 11q13 5 16-11q0-11-15-5Z','#da9b91')+path('M0-5q0-9 10-8q-1 6-10 8Z','#9fb185'));}
  function pine(x,y,s=1){return group(`translate(${x} ${y}) scale(${s})`,path('M-2-4v8h5v-8Z','#b8977f')+path('M0-34l-9 15h4l-9 12h5l-7 9q16 4 32 0l-8-10h5L5-19h4Z','#99b8a8')+path('M-6-23l6-11 5 10-6-2Z',paper,'stroke="none"'));}
  const specialArt={
    garden:{
      library:['herbarium',path('M8 86l8-60 72 3 4 58Z','#b79f82')+path('M14 77l10-42 55 2 6 43Z',paper)+
        leaf(39,67,-14)+leaf(53,62,37)+buds(63,53,'#c8b0cc')+rect(36,72,28,4,1,'#dabfa1')],
      florist:['orchidCloche',ellipse(50,84,41,8,'#b7a189')+path('M12 78V52q0-37 37-38q38 0 39 38v26q-32 14-76 0Z','#dbe7dc')+path('M29 62q2 2 7 15h28l4-15Z','#d6a58d')+
        path('M48 62q0-30 20-35','none','stroke="#849a79"')+leaf(49,61,-22)+buds(58,41,'#d6a1be')+buds(68,30,'#dfbbcd')+path('M21 55q0-18 8-26','none','stroke="#fff6e4" stroke-width="3"')]
    },
    seaside:{
      library:['telescope',path('M48 54 28 90m21-36 24 36m-23-34v34','none','stroke="#b29376" stroke-width="6"')+
        group('rotate(-24 51 42)',rect(15,36,62,15,4,'#9db6b8')+rect(60,31,26,24,4,'#dab982')+ellipse(85,43,4,12,'#bad4d8')+rect(9,39,12,8,2,'#b9a38b'))+ellipse(49,56,5,5,'#c8a574')],
      florist:['shellVases',shell(39,54,1.3)+shell(71,65,.8)+path('M18 65h35l-5 19q-12 5-25 0Z','#adc7c8')+path('M58 71h29l-4 17q-10 4-21 0Z','#d6b0b6')+
        path('M28 65q-2-17-13-28m13 26q2-32 6-41m-1 44q17-26 21-37','none','stroke="#829d87" stroke-width="2.5"')+buds(14,35,'#bea9cc')+buds(35,20,'#bea9cc')+buds(54,29,'#bea9cc')]
    },
    orchard:{
      library:['recipeStand',path('M29 68 15 90m49-24 18 24','none','stroke-width="5"')+path('M13 72 26 26h52l9 44Z','#c4a17e')+path('M17 62l10-34q11-6 25 1q14-7 24-1l7 34q-16-3-30 3q-13-6-36-3Z',paper)+
        path('M52 29v36m-27-9h16m18-15h13m-14 8h14m-14 8h9')+apple(39,43,.58)],
      florist:['blossomCrate',path('M9 57l82-3-4 32-71 3Z','#d0b18d')+path('M17 66h65m-64 10h64','none','stroke="#ae8a6d"')+[-1,0,1].map((i)=>group('translate('+(50+i*25)+' 58)',path('M0 0l-2-34m1 18 11-12','none','stroke="#99816a" stroke-width="2.4"')+buds(-2,-29,'#edbfc4')+buds(7,-22,'#f1d0cb'))).join('')]
    },
    alpine:{
      library:['tileStove',rect(18,27,64,58,5,'#b7c6bd')+rect(14,22,72,9,3,'#cad6ca')+path('M42 21V7h18v14Z','#b7aaa0')+rect(29,45,42,32,7,'#a18b7c')+
        path('M35 70q1-13 8-16q-1 6 4 6l10-14q-1 10 5 14q4 9-4 12Z','#efc586')+path('M24 86v6m53-6v6','none','stroke-width="5"')],
      florist:['wreathRail',path('M12 89 19 30h62l6 59m-73-9h70','none','stroke="#b49378" stroke-width="5"')+
        [34,66].map((x,i)=>group('translate('+x+' '+(57-i*3)+')',ellipse(0,0,14,18,'#8da997')+ellipse(0,0,7,10,'#e6d9bc')+buds(-6,8,'#d9a1aa')+path('M-1 15l-5 11 6-2 3 3 2-13Z','#d7acaf'))).join('')]
    }
  };
  function regionMark(place){
    if(place==='seaside')return shell(0,9,.52);
    if(place==='orchard')return apple(0,0,.72);
    if(place==='alpine')return pine(0,9,.55);
    if(place==='garden')return leaf(4,8,13)+buds(0,-2,'#e9bac5');
    return buds(0,0,'#ecc784');
  }
  function inlay(place){
    return [0,1].map(side=>group('translate('+(side?575:222)+' 119)',rect(-15,-18,30,38,9,'#eee1c4')+regionMark(place))).join('');
  }
  function shifted(p,x,y,type){
    const [left,top,right,bottom]=p.footprint;
    return {...p,x,y,type,footprint:[left+x-p.x,top+y-p.y,right+x-p.x,bottom+y-p.y]};
  }
  const wallByKind={library:libraryWall,florist:floristWall,studio:studioWall};
  window.BakeryVillageDecor={
    wall(kind,place='original'){
      if(!wallByKind[kind])return '';
      return outlined(wallByKind[kind]()+(kind==='studio'?'':inlay(place)));
    },
    palette(place){return regional[place]||regional.original;},
    pieces(kind,place='original'){
      const base=piecesByKind[kind]||[],positions=arrangements[place]?.[kind];
      const result=base.map((p,i)=>shifted(p,...(positions?.[i]||[p.x,p.y]),types[kind][i]));
      if(positions){
        const [x,y]=positions[6],[type,body]=specialArt[place][kind];
        result.push({...piece(x,y,78,81,body,31,16),type});
      }
      return result;
    }
  };
})();
