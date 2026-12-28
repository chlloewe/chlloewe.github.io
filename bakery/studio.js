/* Buttercup Bakery's cake counter, drawn in logical illustration coordinates. */
(() => {
  const spongeColors = {
    pandan:['#b7d698','#90b775','#698755','#d5ecc4'],
    guava:['#f0a69f','#dd8a87','#ad626a','#f9c9ba'],
    chestnut:['#c49c81','#a27b69','#775a54','#e4c5a8'],
    praline:['#e5b878','#cb975c','#996b49','#f5d69c'],
    earlGrey:['#d8c6b2','#b7a38f','#887568','#efe3d2'],
    apricot:['#f4c3a1','#e6a278','#b7785b','#ffddbc'],
    ube:['#c5a1da','#a57bbf','#735787','#e2c8ed'],
    blackSesame:['#aca6aa','#89828b','#675f6a','#cbc4ca'],
    honey:['#f4cb82','#deaa60','#aa7c49','#ffe4ab'],
    pistachio:['#bcd8a6','#98b77f','#758f64','#ddedc8'],
    redvelvet:['#df9491','#be7271','#99585a','#efb6b0'],
    blueberry:['#d7c8f0','#b79bd6','#896eac','#f2e4ff'],
    lemon:['#fff29a','#efd362','#c4a34b','#fff9c9'],
    vanilla: ['#ffe8ad', '#f3c37c', '#d99b64', '#fff4cf'],
    chocolate: ['#b77a69', '#986351', '#70463f', '#d59c80'],
    strawberry: ['#ffc1bb', '#ee9d95', '#c47b75', '#ffdfc8'],
    matcha: ['#d8e1a2', '#b7c885', '#8e9e69', '#ecedc5']
  };
  const frostingColors = {
    rose: ['#fff1ec', '#ffd4d9', '#f1abb9', '#bd8286'],
    cream: ['#fffcee', '#fff0cb', '#efd4ac', '#bc957c'],
    lilac: ['#faf0ff', '#e4d0ef', '#cbb4df', '#9b83aa'],
    cocoa: ['#efd2bd', '#c19480', '#ab7d6e', '#876356']
  };

  window.studioStationAt = function(canvas,clientX,clientY,equipment={}){
    const box=canvas.getBoundingClientRect();
    const scale=Math.min(box.width/600,box.height/460);
    if(!scale)return null;
    const x=(clientX-box.left-(box.width-600*scale)/2)/scale;
    const y=(clientY-box.top-(box.height-460*scale)/2)/scale;
    const regions={oven:[15,222,98,280],mixer:[77,220,133,275],espresso:[510,209,585,275]};
    return Object.keys(regions).reverse().find(id=>{
      const [left,top,right,bottom]=regions[id];
      return equipment[id]&&x>=left&&x<=right&&y>=top&&y<=bottom;
    })||null;
  };
  window.drawStudio = function drawStudio(canvas, recipe = {}, place, equipment = {}) {
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 460;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = canvas.getContext('2d');
    if (!c) return;
    const scale = Math.min(w / 600, h / 460);
    c.setTransform(dpr * scale, 0, 0, dpr * scale, (w - 600 * scale) * dpr / 2, (h - 460 * scale) * dpr / 2);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const base = spongeColors[recipe.base] || spongeColors.vanilla;
    const icing = frostingColors[recipe.frosting] || frostingColors.rose;
    const topping = recipe.topping || 'berries';
    const ink = '#97695e';
    function path(d, fill, stroke, lw = 2) {
      const p = new Path2D(d);
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(p); }
    }
    function ellipse(x, y, rx, ry, fill, stroke, lw = 2, rot = 0) {
      c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
    }
    function box(x, y, width, height, radius, color, stroke, line = 2) {
      c.beginPath(); c.roundRect(x, y, width, height, radius);
      if (color) { c.fillStyle = color; c.fill(); }
      if (stroke) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); }
    }
    function rect(x,y,width,height,color) { c.fillStyle = color; c.fillRect(x,y,width,height); }
    function gradient(x1, y1, x2, y2, colors) {
      const g = c.createLinearGradient(x1, y1, x2, y2);
      colors.forEach(([stop, color]) => g.addColorStop(stop, color));
      return g;
    }
    function at(x, y, size, rotation, fn) {
      c.save(); c.translate(x, y); c.rotate(rotation); c.scale(size, size); fn(); c.restore();
    }
    function star(x, y, size) {
      at(x, y, size, 0, () => path('M0 -10 Q1 -2 7 0 Q1 1 0 10 Q-1 2 -7 0 Q-1 -1 0 -10Z', '#fffbe7', '#d8b392', 1.45));
    }
    // Painted tile wall and a sunlit rounded casement window.
    const kitchenMaterials = {
      original:['#f8dbd9','#ffece3','#f1d0cd','#fbdcda','#f3d3cf'],
      garden:['#cee1c1','#eef4df','#c3d3b6','#e7d6b6','#d9c4a6'],
      seaside:['#bedde1','#ecf5f0','#aed0d5','#dbe9e7','#b9d6d8'],
      orchard:['#f1d2b0','#fdf0d9','#e1c3a0','#e7c5a2','#d6b38e'],
      alpine:['#cad9e3','#eef3f5','#b9cbd3','#e5d2bd','#c9bbaa']
    };
    const [tile,light,grout,table,shade]=kitchenMaterials[place]||kitchenMaterials.original;
    rect(-1000, -1000, 2600, 1500, light);
    rect(-1000, 0, 2600, 280, gradient(0, 0, 0, 280, [[0,tile],[.83,light],[1,tile]]));
    for (let y = -8, row = 0; y < 280; y += 38, row++) {
      rect(-1000, y, 2600, 1.8, grout);
      for (let x = -600 + (row % 2) * 38; x < 1050; x += 76) rect(x, y, 1.6, 38, grout);
    }
    const windowShape = 'M52 176 V64 C52 4 86 -24 137 -24 C188 -24 221 6 221 64 V176Z';
    path(windowShape, '#d0e6dd', '#c8a99f', 3);
    c.save(); c.clip(new Path2D(windowShape));
    rect(58,-30,157,204,gradient(0,0,0,176,[[0,'#b9deda'],[1,'#e0efde']]));
    path('M47 81 Q50 69 61 71 Q62 53 80 55 Q91 55 96 65 Q106 64 111 72 Q120 71 125 81Z', '#fff9e7');
    path('M148 33 Q150 24 161 24 Q163 11 174 11 Q189 10 192 25 Q206 22 211 33Z', '#fff8e8');
    path('M56 158 Q88 126 121 148 Q147 113 175 140 Q197 117 218 123 L219 180 H54Z', '#d2e1c5');
    if(place==='seaside'){
      rect(53,117,170,62,'#94d4d7');
      path('M61 145q20 -6 36 0m49 13q21 -5 39 -1m-55 -31q15 -4 29 -1',null,'#d7f3e9',3);
      path('M160 111l15 -26v26z','#fff7dc','#d5b698',1.5);
      path('M156 113h34l-7 7h-19z','#d89991');
    }else if(place==='alpine'){
      path('M52 155L102 67L142 121L174 57L220 145V179H52Z','#b6c9cf');
      path('M82 103L102 67L121 94L111 89L105 97L98 90Z M156 92L174 57L193 93L180 83L175 89L169 82Z','#fffbf3');
      path('M51 159Q100 134 144 152Q188 130 220 139V180H51Z','#edf3ef');
    }else if(place==='orchard'){
      for(const [x,y] of [[72,117],[132,101],[191,123]]){
        rect(x-3,y,6,60,'#ad8b70');ellipse(x,y,23,24,'#a3bd84','#94aa7d',1);
        for(const [dx,dy] of [[-11,4],[7,-8],[12,8]])ellipse(x+dx,y+dy,3,3.5,'#dc8a7a');
      }
    }else if(place==='garden'){
      for(let i=0;i<19;i++){
        const x=54+i*9,y=157+Math.sin(i*8)*11;
        path('M'+x+' 180v-'+(180-y),null,'#85a27e',2);
        for(let j=0;j<5;j++)ellipse(x+Math.cos(j*1.257)*4,y+Math.sin(j*1.257)*4,3,3,'#e8b0bc');
        ellipse(x,y,2,2,'#fff0a7');
      }
    }
    c.restore();
    path('M54 176 V64 C54 5 87 -22 137 -22 C187 -22 219 7 219 64 V176', null, '#f8efd8', 8);
    path('M135 -18 V176 M55 87 H218', null, '#c4b9a7', 8);
    path('M134 -18 V175 M55 85 H218', null, '#fbefd9', 5);
    box(43,173,190,9,4,'#f3dbbd','#c9ad99',2);
    // Softly colored preserve jars on a wooden shelf.
    function jar(x,y,width,height,glass,cap) {
      box(x+2,y+5,width-4,height-4,6,glass,'#bea49a',1.8);
      box(x,y,width,8,3,cap,'#b99a90',1.6);
      for (let dx=5; dx<width-3; dx+=5) path('M'+(x+dx)+' '+(y+2)+'v3',null,'#fff5e3',1.1);
      box(x+width*.2,y+height*.44,width*.6,height*.33,3,'#fff2df','#dfc9b7',1.1);
      ellipse(x+width/2,y+height*.59,2.5,3.2,'#d9aaa6');
      path('M'+(x+6)+' '+(y+12)+'v6',null,'#fff9f0',2.5);
    }
    jar(408,39,29,33,'#efd0ca','#dba7ae');
    jar(446,27,34,45,'#e5dec2','#c0cfba');
    jar(489,35,31,37,'#ead5e5','#ceb9cf');
    path('M531 71 Q532 53 531 41 M532 58 Q540 46 548 44 M532 50 Q525 39 520 37',null,'#a2b19a',2);
    ellipse(542,45,8,3.4,'#b8cbb1',null,0,-.5);
    ellipse(523,39,7,3.4,'#bdcdb1',null,0,.55);
    path('M522 58 H545 L541 72 H526Z','#e4c6b6','#bca295',1.5);
    box(393,72,166,8,3,'#dfbd9f','#b89b8b',2);
    path('M407 81 V90 L421 81 M537 81 V89 L547 81', '#dcc2a9','#bca396',1.5);
    // Hanging spoon and whisk, with small ceramic dishes under the window.
    path('M469 119 H569',null,'#c0a498',4);
    [480,512,543].forEach(x=>ellipse(x,119,3.5,3.5,'#e2c8b2','#b59b8b',1.3));
    at(480,123,.8,.10,()=>{
      box(-2.5,0,5,39,2,'#d9b89a','#b59a86',1.5);
      ellipse(0,44,7,11,'#dfc1a1','#b59a86',1.7);
    });
    at(512,123,.8,-.08,()=>{
      box(-3,0,6,23,2,'#c5d7c7','#a9a99a',1.6);
      path('M0 23 C-2 28 -11 37 -9 45 Q0 58 9 45 C11 37 2 26 0 23Z M0 23 Q-7 45 0 50 Q7 42 0 23',null,'#b5a69e',1.8);
    });
    at(543,123,.8,.05,()=>{
      box(-2.5,0,5,29,2,'#ddbea5','#b59a86',1.5);
      box(-7,26,14,18,4,'#d6bfcb','#b39ba5',1.5);
    });
    rect(-1000,279,2600,1000,gradient(0,279,0,460,[[0,table],[.4,light],[1,shade]]));
    path('M-1000 278 H1600',null,'#cda7a1',3);
    path('M-1000 283 H1600',null,'#fff2e8',4);
    function bowl(x,y,s) {
      at(x,y,s,0,()=>{
        path('M-32 -14 C-31 -2 -22 8 -12 10 H13 C25 7 31 -4 32 -14Z','#d7e1d8','#b6aaa1',1.8);
        ellipse(0,-14,32,5,'#eaf0e2','#b6aaa1',1.8);
        path('M-27 -12 Q0 -5 27 -12',null,'#f8f4e6',2);
      });
    }
    // Appliances are installed on the back counter at the bakery that owns them.
    function trim(tier){return ['','#b19a8c','#c5a468','#b694bc','#73a89d','#c18c61'][tier] || '#b19a8c';}
    if(equipment.oven){
      const tier=equipment.oven, edge=trim(tier);
      at(15,221,.9,0,()=>{
        if(tier>=4)box(3,-2,86,10,3,'#c5dcd1',edge,1.7);
        if(tier===5){ellipse(23,-4,8,4,'#e7bd78',edge,1);ellipse(58,-4,8,4,'#e7bd78',edge,1);}
        box(1,5,92,59,8,'#e8b8a8',edge,2.5);
        box(6,11,79,12,4,'#ffedcf',edge,1.3);
        for(let j=0;j<tier;j++)ellipse(14+j*8,17,2.5,2.5,'#dfa85f');
        ellipse(73,17,4,4,'#b1c6b4',edge,1);
        box(7,28,79,30,5,'#927c79',edge,1.5);
        box(11,32,71,21,4,'#c9a78b');
        ellipse(31,47,11,4,'#f4cc95');ellipse(59,47,10,4,'#edb39a');
        path('M16 36h23 M50 36h11',null,'#ffe6cf',2);
      });
    }else{bowl(38,262,.94);bowl(37,248,.94);}
    if(equipment.mixer){
      const tier=equipment.mixer,edge=trim(tier);
      at(97,272,.84,0,()=>{
        if(tier>=4)box(0,-68,24,9,4,'#e9d1aa',edge,1.4);
        if(tier===5){box(4,-75,16,9,3,'#e5e8d1',edge,1.3);ellipse(12,-75,8,3,'#ddc38d',edge,1);}
        box(-24,-8,67,10,4,'#b5cbb9',edge,2);
        box(23,-57,15,52,6,'#b5cbb9',edge,2);
        box(-17,-61,56,20,9,'#c8dfc7',edge,2);
        path('M-5 -40v6m-5 8q-3 -7 5 -11q9 4 5 11',null,'#a0938d',1.8);
        path('M-24 -27h45q-1 19 -13 20H-9q-12 -1 -15 -20Z','#fff2d5',edge,1.8);
        ellipse(-1,-27,22.5,3,'#e6cfb0',edge,1.4);
        for(let j=0;j<tier;j++)ellipse(8+j*6,-52,2,2,'#e8c57e');
      });
    }
    if(equipment.espresso){
      const tier=equipment.espresso,edge=trim(tier);
      at(513,271,.93,0,()=>{
        if(tier>=4)box(11,-77,21,13,3,'#c4cfc4',edge,1.5);
        if(tier===5)box(43,-77,21,13,3,'#e4c4a6',edge,1.5);
        box(-2,-8,78,10,3,'#b9a9b9',edge,2);
        box(4,-58,68,53,6,'#d2bacf',edge,2);
        box(11,-36,54,29,3,'#a18d95',edge,1.5);
        box(1,-65,73,29,6,'#ead2dd',edge,2);
        for(let j=0;j<tier;j++)ellipse(12+j*8,-52,2.5,2.5,'#ffe2a5');
        ellipse(57,-51,7,7,'#fff2db',edge,1.3);
        path('M57 -51l3 -3M27 -35v5',null,edge,2);
        box(17,-21,19,12,4,'#fff1d6',edge,1.5);
        path('M36 -18q10 -5 6 3q-2 4 -6 3',null,'#fff1d6',2);
      });
    }
    // Low contrast gingham napkin draped across the near-left corner.
    c.save();
    const cloth = new Path2D('M-90 400 L80 343 Q85 341 91 346 L186 437 L62 492 L-90 482Z');
    c.clip(cloth); rect(-100,337,300,165,'#fff2e8');
    for(let i=-130;i<340;i+=22) {
      path('M'+i+' 330 l155 152',null,'#eed0cd',7);
      path('M'+i+' 325 l-57 170',null,'rgba(231,180,182,.44)',8);
    }
    c.restore();
    path('M-90 400 L80 343 Q85 341 91 346 L186 437 L62 492',null,'#d9b9ae',1.8);
    // Sugar motes, then the fluted ceramic cake stand.
    star(102,207,.98); star(503,228,.82); star(472,164,.5); star(135,136,.62);
    ellipse(304,412,150,14,'rgba(162,111,110,.12)');
    path('M273 342 C282 363 279 382 260 388 C249 393 236 395 228 397 Q220 401 227 407 C262 427 337 426 373 406 Q379 400 370 397 C349 391 328 389 324 376 Q320 360 328 342Z',gradient(228,363,373,381,[[0,'#b1d6c7'],[.28,'#d9efe0'],[.62,'#abd3c4'],[1,'#8dbdaf']]),'#8ba396',2.4);
    path('M229 401 C263 416 338 418 372 401',null,'#e3f3df',3.4);
    path('M266 389 Q287 384 285 361',null,'#f2f6e4',3);
    ellipse(300,344,210,40,'#a4c8b9','#8c9e8f',2.3);
    path('M90 336 C90 358 184 377 300 377 C416 377 511 358 510 336 L510 331 H90Z','#b7d9c9','#899d8d',2.4);
    ellipse(300,332,211,38,'#e5f2dc','#94ae98',2.5);
    ellipse(300,333,196,29,'#cee2ce','#b2cbb2',1.5);
    path('M103 344 C172 373 423 378 498 344',null,'#ecf5dc',2.6);
    ellipse(300,333,179,25,'rgba(138,116,92,.16)');
    // Layered sponge and filling follow one elliptical silhouette.
    function layer(top, bottom, color, lineColor = ink) {
      const d = 'M128 '+top+' C132 '+(top+38)+' 465 '+(top+38)+' 472 '+top+' L472 '+bottom+' C465 '+(bottom+43)+' 136 '+(bottom+43)+' 128 '+bottom+'Z';
      path(d,color,lineColor,2.35);
      return new Path2D(d);
    }
    function sponge(top,bottom) {
      const shape = layer(top,bottom,gradient(128,0,472,0,[[0,base[1]],[.24,base[0]],[.67,base[0]],[1,base[1]]]));
      c.save(); c.clip(shape);
      // Deterministic crumbs stay in place when changing ingredients.
      let seed = 947;
      function rnd(){seed=(seed*48271)%2147483647;return seed/2147483647;}
      for(let i=0; i<600; i++) {
        const x=128+rnd()*344, y=top+rnd()*(bottom-top+32), r=.5+rnd()*1.65;
        ellipse(x,y,r,r*.7,i%3?base[2]:base[3],null,0,rnd()*2);
      }
      c.restore();
    }
    sponge(282,320);
    layer(257,285,'#fff2da');
    c.save();
    const creamClip = new Path2D('M128 256 C137 294 461 294 472 256 V285 C465 328 136 328 128 285Z');
    c.clip(creamClip);
    [143,183,237,299,360,415,455].forEach((x,i)=>{
      const bend = 29 * Math.sqrt(Math.max(0,1-((x-300)/178)**2));
      at(x,282+bend,.76+(1-Math.abs(x-300)/175)*.17,(i%3-1)*.08,()=>{
        path('M-20 1 C-19 -10 -7 -30 -1 -31 C6 -31 19 -12 20 0 Q3 7 -20 1Z','#ed9291','#cd8380',1.7);
        path('M-12 0 Q-6 -16 -1 -23 Q5 -19 12 0 Q0 5 -12 0Z','#ffccb9');
        path('M-5 -2 Q-3 -10 -1 -14 Q2 -11 4 -2Z','#ffe5cc');
      });
    });c.restore();
    sponge(223,259);
    // Main frosting cap with glossy, uneven drips on the side.
    const drip = 'M128 218 C128 174 469 174 472 218 L472 237 Q471 247 465 248 Q459 249 457 243 Q455 237 452 240 Q449 243 448 254 Q447 263 440 264 Q432 265 431 253 Q430 248 425 250 Q421 251 419 256 Q415 264 405 261 Q395 259 394 268 Q392 281 384 282 Q375 282 375 271 Q374 264 366 264 Q354 265 352 271 Q347 283 338 276 Q334 272 329 272 Q322 272 322 284 Q321 298 312 299 Q301 300 300 284 Q300 274 289 273 Q281 271 275 278 Q269 285 261 278 Q257 272 249 272 Q240 270 237 278 Q234 286 226 283 Q220 282 220 272 Q219 262 211 261 Q202 260 199 267 Q198 276 190 275 Q182 274 182 261 Q181 253 173 253 Q167 253 164 259 Q159 263 155 258 Q152 256 152 250 Q152 242 146 241 Q141 240 139 244 Q135 250 131 246 Q127 243 128 237Z';
    path(drip,gradient(128,205,451,290,[[0,icing[0]],[.35,icing[1]],[.72,icing[1]],[1,icing[2]]]),icing[3],2.45);
    path('M137 227 Q140 234 145 235 M223 268 Q223 277 227 279 M304 280 Q304 292 310 294 M378 270 Q378 277 382 278',null,icing[0],2.3);
    ellipse(300,218,172,43,icing[1],icing[3],2.4);
    ellipse(301,214,159,34,gradient(280,181,297,249,[[0,icing[2]],[.43,icing[1]],[1,icing[0]]]));
    path('M146 222 Q158 239 209 244 M367 245 Q424 241 451 228',null,icing[0],3.5);

    function creamSwirl(x,y,s,r=0) {
      at(x,y,s,r,()=>{
        ellipse(1,1,20,6,'rgba(131,77,80,.14)');
        const shell = 'M-21 -1 Q-24 -7 -17 -15 Q-21 -18 -13 -25 Q-5 -30 -6 -40 Q3 -36 4 -31 Q14 -29 14 -22 Q23 -18 19 -11 Q25 -4 16 0 Q11 4 6 2 Q-3 6 -10 3 Q-16 4 -21 -1Z';
        path(shell,gradient(-17,-35,13,3,[[0,'#fffdf1'],[.45,icing[0]],[1,icing[1]]]),icing[3],1.9);
        path('M-17 -14 Q-7 -13 1 -25 Q4 -29 -4 -36 M-14 -25 Q-6 -23 -2 -31 M-13 2 Q-3 0 1 -10 Q6 -19 14 -21 M6 1 Q6 -5 15 -13',null,icing[2],2.2);
        path('M-18 -5 Q-14 -11 -8 -14',null,'#fff9ed',2.6);
      });
    }
    function berry(x,y,s,r){
      at(x,y,s,r,()=>{
        ellipse(0,0,17,4,'rgba(147,77,75,.16)');
        const body='M0 0 C-7 0 -25 -21 -24 -33 C-23 -45 -11 -49 -1 -43 C10 -51 24 -44 25 -33 C27 -20 8 -1 0 0Z';
        path(body,gradient(-20,-40,21,-10,[[0,'#ffb0a5'],[.3,'#f98988'],[.77,'#eb6f76'],[1,'#d85b6a']]),'#ad6265',2);
        path('M-18 -27 Q-19 -36 -12 -38',null,'#ffd2bb',3.4);
        [[-14,-26,-.4],[-5,-32,0],[8,-32,.3],[17,-26,.3],[-7,-21,-.3],[4,-24,.1],[11,-17,.35],[-11,-16,-.4],[-1,-14,0],[4,-8,.2]].forEach(([a,b,t])=>ellipse(a,b,1.15,2.1,'#ffedb9',null,0,t));
        path('M0 -42 Q-8 -51 -14 -48 Q-13 -43 -7 -40 Q-17 -41 -21 -35 Q-13 -34 -4 -38 Q-4 -32 0 -30 Q3 -34 4 -39 Q12 -34 19 -37 Q15 -43 7 -43 Q12 -47 11 -50 Q4 -49 0 -42Z','#8eb695','#77967c',1.45);
        path('M1 -42 Q2 -48 6 -52',null,'#72987a',2.7);
      });
    }
    function cherry(x,y,s,r) {
      at(x,y,s,r,()=>{
        path('M-1 -21 Q0 -46 19 -56',null,'#758f72',2.6);
        path('M17 -55 Q5 -62 1 -51 Q9 -47 17 -55Z','#a9c596','#799479',1.3);
        path('M-1 -22 C-16 -31 -23 -17 -18 -7 C-14 4 -5 7 1 4 C12 7 20 -3 19 -14 Q17 -27 6 -24Z',gradient(-15,-25,15,0,[[0,'#f5a1a3'],[.45,'#e26c7e'],[1,'#cb576f']]),'#a85f6d',2);
        ellipse(-10,-15,3,5,'#ffd0c3',null,0,.6);
      });
    }
    function bow(x,y,s,r) {
      at(x,y-9*s,s,r,()=>{
        path('M-1 -7 Q-14 -28 -24 -20 Q-32 -9 -24 0 Q-20 6 -3 -3 L-10 14 L-15 9 L-19 11 L-12 -1 Q-5 -6 0 -7Z',icing[0],icing[3],2);
        path('M0 -8 Q14 -27 23 -20 Q29 -12 25 0 Q19 5 4 -3 L12 12 L17 7 L20 9 L13 -4Z','#f3acc0','#b27486',2);
        path('M-22 -13 Q-14 -14 -5 -8 M7 -8 Q15 -14 22 -12',null,'#cd8da3',2);
        box(-4,-12,10,12,4,'#ec90a8','#b27486',1.6);
      });
    }
    function cookie(x,y,s,r) {
      at(x,y-15*s,s,r,()=>{
        path('M0 -24 Q2 -25 5 -16 L9 -10 L20 -9 Q24 -8 19 -3 L12 4 L14 16 Q14 20 9 17 L0 12 L-11 18 Q-15 20 -14 14 L-12 4 L-20 -3 Q-25 -8 -19 -9 L-8 -11 L-3 -21Z','#ffe3a2','#c69b6d',2.3);
        path('M-15 -6 L-5 -8 L0 -18 M-9 10 L-7 3',null,'#fff3c6',2);
      });
    }
    const decorations={berries:berry,cherries:cherry,bows:bow,stars:cookie};
    const decorate = decorations[topping] || berry;
    // An alternating wreath leaves an open, glossy center.
    creamSwirl(229,196,.75,-.16);
    decorate(273,192,.78,.12);
    creamSwirl(324,191,.83,-.05);
    decorate(374,199,.86,.27);
    creamSwirl(416,216,.85,.20);
    decorate(191,209,.83,-.27);
    creamSwirl(158,224,.89,-.2);
    decorate(223,239,1.01,-.19);
    creamSwirl(281,246,1.01,-.10);
    decorate(340,242,1.03,.20);
    creamSwirl(392,236,.92,.15);
    // Tiny suspended gleams pull the eye to the finished cake.
    star(414,163,.61); star(186,157,.48);
  };
})();
