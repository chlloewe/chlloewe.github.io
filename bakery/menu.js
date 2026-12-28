(() => {
  'use strict';
  const names = {
    honeycombLatte:'Honeycomb cream latte', cherryFloat:'Cherry cream float', taroBoba:'Taro pearl milk', horchata:'Cinnamon horchata', canele:'Vanilla canelé', jamRoll:'Strawberry roll cake', taiyaki:'Custard taiyaki', milleFeuille:'Pear mille-feuille',
    ubeLatte:'Ube coconut latte', sesameShake:'Black sesame milkshake', pistachioMocha:'Pistachio white mocha', saffronMilk:'Saffron rose milk', madeleine:'Lemon shell madeleine', eclair:'Raspberry éclair', mochiTrio:'Three-color mochi skewer', operaSlice:'Chocolate opera slice',
    coffee:'Coffee', tea:'Tea', matchaLatte:'Matcha latte',
    strawberryShake:'Strawberry milkshake', chocolateShake:'Chocolate milkshake', vanillaShake:'Vanilla milkshake',
    caramel:'Caramel latte', peach:'Peach iced tea', lavender:'Lavender latte', appleCider:'Apple cider', hotCocoa:'Marshmallow cocoa',
    macaron:'Rose macaron', pudding:'Caramel pudding', applePie:'Apple hand pie', cookie:'Chocolate chip cookie', tart:'Berry tart'
  };
  // Both deferred scripts load before the first ticket is generated.
  function registerSpecialties(){
    for(const item of Object.values(BakeryEquipment.recipes).flat())names[item.key]=item.name;
  }
  const drinks = ['coffee','tea','matchaLatte','strawberryShake','chocolateShake','vanillaShake'];
  const desserts = ['cookie','tart','macaron','pudding','applePie','madeleine','eclair','mochiTrio','operaSlice','canele','jamRoll','taiyaki','milleFeuille'];
  function purchased(owned,key) {
    return Array.isArray(owned) ? owned.includes(key) : owned instanceof Set ? owned.has(key) : !!owned?.[key];
  }
  function stock(owned) {
    return [...drinks,...['caramel','peach','lavender','appleCider','hotCocoa','ubeLatte','sesameShake','pistachioMocha','saffronMilk','honeycombLatte','cherryFloat','taroBoba','horchata'].filter(key=>purchased(owned,key))];
  }
  function extras(day,index,owned,state,place=state?.place) {
    const n=(day-1)*5+index;
    const unlocked=desserts.filter(key=>purchased(owned,key));
    const available=stock(owned);
    const specials=state?BakeryEquipment.specialties(state,place):[];
    // Every third ticket uses the regular menu even in a fully equipped kitchen.
    const menuIndex=specials.length&&n%3===0?Math.floor(n/3):n;
    const sides={drink:available[menuIndex%available.length],dessert:unlocked.length&&menuIndex%2===1?unlocked[Math.floor(menuIndex/2)%unlocked.length]:null};
    if(specials.length && n%3!==0){
      const item=specials[(n-1-Math.floor(n/3))%specials.length];
      sides[item.group]=item.key;
    }
    return sides;
  }
  function score(ticket,state) {
    const items=['drink','dessert'].filter(group=>names[ticket[group]]);
    return {
      total:items.length, matched:items.filter(group=>ticket[group]===state[group]).length,
      lines:items.map(group=>'<li><span>'+names[ticket[group]]+'</span><small>'+(ticket[group]===state[group]?'✓ Matched':names[state[group]]?'Used '+names[state[group]]:'Missing')+'</small></li>').join('')
    };
  }
  function art(canvas,key) {
    const size=Math.max(32,Math.round(canvas.getBoundingClientRect().width || 84));
    canvas.width=canvas.height=Math.ceil(size*Math.min(window.devicePixelRatio||1,3));
    const c=canvas.getContext('2d');
    c.scale(canvas.width/100,canvas.height/100);
    c.lineCap='round';c.lineJoin='round';
    const ink='#916d68';
    function path(d,fill,stroke=ink,w=2) {
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
    }
    function oval(x,y,rx,ry,fill,stroke=null,w=1.5) {
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
    }
    oval(50,83,33,4,'#8656461b');
    if(key==='cardamomKnot'){
      oval(49,76,38,6,'#eee1cf',ink);
      path('M16 55q-5-14 8-18q8-13 23-8q15-10 26 1q16 3 14 18q8 17-9 23q-17 12-35 4q-23 0-27-20Z','#e8b681');
      path('M22 53q7-19 25-15q18 3 25 22m-42 9q18-8 22-22q5-11 14-16m-25 39q18-4 28-21m-43-7q1 11 8 16',null,'#b77e5a',3);
      for(const x of [28,36,51,62,70])oval(x,41+x%9,1.7,1.3,'#fff0d6');return;
    }
    if(key==='chouxRing'){
      oval(50,74,42,6,'#f4e8da',ink);
      oval(50,56,36,17,'#d8a477',ink);oval(50,52,36,15,'#f4d9b8',ink);oval(50,47,38,17,'#eab682',ink);
      oval(50,46,13,5,'#e9d6bf',ink);
      for(const [x,y] of [[25,47],[34,38],[48,35],[62,37],[73,44],[63,53],[44,57],[31,54]])oval(x,y,4,1.6,'#fff0cf');return;
    }
    if(key==='yuzuCheesecake'){
      path('M17 45l37-20 28 13v32L47 82 17 71Z','#ead497');
      path('M17 45l37-20 28 13-35 17Z','#fff0ae');
      path('M17 62l30 11 35-13v10L47 82 17 71Z','#c39c79');
      oval(52,38,7,5,'#edc86d',ink);path('M51 34q4-8 9-6q-1 6-9 6Z','#99b888');return;
    }
    if(key==='montBlanc'){
      oval(50,74,36,8,'#f1dfc5',ink);
      path('M21 67q2-21 18-29q9-6 12-18q11 2 14 14q13 11 15 33q-28 15-59 0Z','#c39a83');
      for(let i=0;i<5;i++)path('M'+(25+i*4)+' '+(64-i*7)+'q'+(26-i*3)+' 11 '+(50-i*8)+' 0',null,'#e4bc9b',2.5);
      oval(51,22,7,5,'#f8f0de',ink);return;
    }
    if(key==='orangeEspresso'||key==='pistachioVienna'){
      const orange=key==='orangeEspresso';
      path('M23 34q28-5 54 0l-6 40q-21 10-41 0Z','#b18671');
      oval(50,34,27,6,'#eee0bd',ink);
      path('M24 34q0-7 9-9q2-6 10-6q8-2 9-9q11 1 10 13q12 1 13 12q-25 11-51-1Z',orange?'#ffe3b0':'#c1d1a5');
      if(orange){path('M62 30q4-16 16-14q4 4 0 11q-7 7-16 3Z','#efb469');path('M67 28l8-8',null,'#ffe4a8',2);}
      else{for(const [x,y] of [[36,27],[48,23],[59,27],[45,32]])path('M'+x+' '+y+'l4-2',null,'#946d5c',2.3);}
      path('M32 43l3 20',null,'#e0c5ac',2);return;
    }
    const pastries={honeyBun:['#e9b66c','#fce0a0'],cherryDanish:['#e5a563','#c96883'],moonCroissant:['#e5a55d','#fad591']};
    if(pastries[key]){
      const [crust,glaze]=pastries[key];
      oval(50,75,41,7,'#f7e9e3',ink);
      if(key==='honeyBun'){
        oval(39,36,7,16,crust,ink);oval(60,36,7,16,crust,ink);oval(50,61,30,20,glaze,ink);
        oval(41,61,2,2,ink);oval(58,61,2,2,ink);oval(50,64,2.5,1.7,'#c98383');
      }else if(key==='cherryDanish'){
        path('M12 60l33-30q4-4 10 0l32 29q3 4-2 7l-34 13q-3 1-6-1L13 65Z',crust);
        oval(50,55,16,10,glaze,ink);oval(47,51,5,2,'#f2bbc1');
      }else{
        path('M15 39q-3 35 35 39q37-2 38-37q-15 23-34 12q-20 10-39-14Z',crust);
        path('M28 50l5 19m9-15 4 20m13-19-4 19m17-24-7 20',null,glaze,4);
      }
      return;
    }
    const cream={berryMousse:'#dba1bf',lemonCloud:'#ead590',peachPavlova:'#efb29c'}[key];
    if(cream){
      oval(50,76,33,7,'#f3e3d8',ink);
      path('M24 47q27 7 52 0l-8 23q-18 13-36 0Z','#e3e9e4');
      path('M23 50q-3-8 7-11q-1-7 11-8q8-2 10-11q11 4 9 13q11-1 13 9q12 6 2 11q-26 8-52-3Z',cream);
      path('M35 40q13 5 24 0M32 47q19 7 34 0',null,'#fff2dd',2);
      return;
    }
    if(key==='canele'){
      oval(49,77,32,5,'#e7ccb5',ink);
      path('M23 68l6-34q19-14 40-2l9 35q-26 19-55 1Z','#b8845e');
      for(const x of [33,43,54,64])path('M'+x+' 64l2-21',null,'#d7a277',3);
      oval(49,34,20,8,'#d7a57a',ink);oval(48,34,7,3,'#9c715a');return;
    }
    if(key==='jamRoll'){
      path('M14 63q-6-34 24-37l23-3q26 0 26 29q0 18-24 22L37 80Z','#eab983');
      oval(38,56,23,23,'#ffebc8',ink);
      path('M24 57q-1-18 15-18q16 2 14 18q-3 13-15 12q-12-2-11-12q1-9 9-10q11 0 9 10q-3 6-8 2',null,'#cf8797',3);
      for(const x of [62,72])path('M'+x+' 29l5 6',null,'#ffe3bb',2);return;
    }
    if(key==='taiyaki'){
      path('M12 56q8-24 34-25q18-1 26 12l15-11-2 17 8 13-21-2q-13 19-35 14Q21 70 12 56Z','#edba79');
      path('M26 43q8 14-1 22m16-22q4 7 8 0m4 0q4 7 8 0m-24 9q4 7 8 0m4 0q4 7 8 0m12-2 12-8m-13 12 14 0',null,'#bf895e',1.8);
      oval(23,52,2,2,ink);return;
    }
    if(key==='milleFeuille'){
      for(const y of [70,59,48]){
        path('M16 '+y+'l45-15 23 9-43 16Z','#d99e69');
        path('M18 '+(y-3)+'l43-14 20 8-40 15Z','#f8e6b6');
      }
      path('M16 42l43-14 26 9-44 16Z','#e5b785');
      path('M41 39q6-14 17-16q1 11-17 16Z','#d5d795',ink,1.4);return;
    }
    if(key==='cherryFloat'||key==='taroBoba'||key==='horchata'){
      const fill={cherryFloat:'#e2a0ae',taroBoba:'#c7afd7',horchata:'#e7c7a6'}[key];
      path('M25 36q25-7 51 0l-6 41q-20 10-39 0Z',fill);
      oval(50,36,25,6,fill,ink);path('M31 45l3 20',null,'#fff6de',2);
      if(key==='cherryFloat'){
        oval(49,31,17,11,'#fff0d0',ink);oval(51,19,5,5,'#cd7887',ink);path('M52 15q2-7 7-8',null,ink,1.5);
      }else if(key==='taroBoba'){
        path('M54 35l7-23 6 1-7 23Z','#c3dfcc');
        for(const [x,y] of [[39,70],[47,74],[55,67],[61,72],[44,60]])oval(x,y,3,3,'#785e70');
      }else{
        path('M56 36l9-23 4 2-8 23Z','#bc8a63');for(const x of [37,46,51])oval(x,35+x%3,1.7,1,'#bf9976');
      }return;
    }
    if(key==='madeleine'){
      path('M25 58q-16-7-10-15q2-5 10-5q-3-13 8-13q5-9 14-5q10-8 17 1q14-3 15 11q13 4 8 16q6 9-8 15L55 79q-5 4-10-1Z','#edbf80');
      path('M24 42l25 28M34 29l16 39m-2-44 5 43m11-40-9 42m21-35L57 71',null,'#d49f65',2);
      return;
    }
    if(key==='eclair'){
      path('M14 64q-7-12 6-22l46-19q17-6 23 7q8 13-9 22L33 74q-13 4-19-10Z','#eabe88');
      path('M17 61q-5-10 8-16l42-19q13-4 19 4q6 9-6 15L34 65q-12 5-17-4Z','#db8ea6');
      path('M25 51l11 7m3-14 11 8m4-15 12 8m3-15 10 6',null,'#fff0da',2.6);return;
    }
    if(key==='mochiTrio'){
      path('M23 79l57-57',null,'#bc9061',3);
      for(const [x,y,fill] of [[34,64,'#b7cf9c'],[49,48,'#fff0d8'],[65,31,'#eab0bd']]){
        oval(x,y,14,13,fill,ink);oval(x-4,y-4,4,2.2,'#fff6e5');
      }return;
    }
    if(key==='operaSlice'){
      path('M19 41l42-14 23 10v33L43 82 19 72Z','#c5a17d');
      path('M19 47l24 10 41-13v5L43 62 19 53zm0 13 24 10 41-13v5L43 75 19 66Z','#836254');
      path('M19 40l42-14 23 10-41 16Z','#846157');
      path('M33 40l27-9m-13 14 25-8',null,'#edc990',1.4);return;
    }
    if(key==='macaron'){
      oval(50,59,31,13,'#dd9aba',ink);oval(50,53,32,11,'#fff3df',ink);
      oval(50,47,33,14,'#efb9cc',ink);oval(43,42,13,3,'#f9d1dd');
      return;
    }
    if(key==='pudding'){
      oval(49,74,39,8,'#f3e7db',ink);
      path('M20 66l8-30q20-12 43 0l9 30q-24 21-60 0Z','#f6d991');
      path('M28 36q20-12 43 0l2 8q-7 7-10 1q-2 9-8 8q-4-7-8-5q-9 6-19-3Z','#c08258');
      oval(50,36,21,6,'#db9d72',ink);return;
    }
    if(key==='applePie'){
      path('M14 62q9-43 48-34q18 3 25 31q-30 33-73 3Z','#e9b580');
      path('M19 60q10-29 37-30q20-1 25 25q-28 26-62 5Z','#f6cb92');
      path('M37 50l6-10m6 11 7-12m4 11 6-9',null,'#b68161',3);
      for(let x=23;x<79;x+=7)oval(x,62+5*Math.sin((x-19)/18),1.6,2,'#c18b68');
      return;
    }
    if(key==='cookie'){
      path('M15 63 Q12 52 23 39 Q35 25 55 27 Q74 26 82 43 Q95 62 77 74 Q58 88 31 79 Q18 74 15 63Z','#dca474');
      path('M16 56 Q20 38 41 31 Q72 21 82 44 Q90 62 69 72 Q51 81 31 73 Q17 68 16 56Z','#f3c68c');
      [[33,49],[54,39],[63,59],[39,65],[72,45],[24,59]].forEach(([x,y])=>path('M'+x+' '+y+'l3-5 5 3-2 4Z','#996652','#805447',1.2));
      return;
    }
    if(key==='tart'){
      path('M12 58 Q48 43 88 58 L81 73 Q51 87 20 73Z','#eaba87');
      for(let i=22;i<=81;i+=9)path('M'+i+' 62l2 10',null,'#c99368',1.6);
      oval(50,57,38,13,'#f9d19d',ink);oval(50,57,32,8,'#fff1ce','#dcad78');
      [[32,56],[51,50],[65,57],[47,62]].forEach(([x,y])=>{
        path('M'+(x-8)+' '+(y-1)+'q0-9 8-6q9-3 9 5q-2 7-8 9q-8-4-9-8Z','#e28496','#af6876',1.3);
        path('M'+(x-5)+' '+(y-6)+'l5 1 2-4 1 4 5 1-7 2Z','#9fb880','#849868',1);
      });return;
    }
    const tall=key.endsWith('Shake')||key==='peach';
    if(tall) {
      const flavor={sesameShake:'#b9aab8',strawberryShake:'#efb1c1',vanillaShake:'#fae7bd',chocolateShake:'#c49886',peach:'#efba86'}[key];
      path('M58 43l9-30 5 1-9 31Z','#f8cad1');
      for(let y=17;y<38;y+=6)path('M'+(67-(y-13)*.3)+' '+y+'l4 3',null,'#cd8194',1.8);
      path('M24 40 Q50 34 76 40 L69 78 Q50 87 32 78Z',flavor);
      path('M29 48l5 24',null,'#fff8ed',2.4);
      oval(50,40,26,6,flavor,ink);
      if(key==='peach'){
        [[37,39],[50,41],[58,37]].forEach(([x,y])=>path('M'+x+' '+y+'l3-5 7 1-1 6-7 1Z','#f8dfb2','#d2ab82',1));
        oval(72,39,7,9,'#edaa81','#c68776');path('M70 31q5-5 9-2q-3 5-9 2Z','#a3be88');
      }else{
        path('M26 38q-1-6 8-9q-3-7 8-10q6-2 9-9q10 4 7 12q13 1 12 11q11 5 1 9q-24 9-45-4Z','#fff4e8');
        path('M38 29q14 5 24-1M34 36q18 6 29 1',null,'#e5c8bb',1.6);
        if(key==='sesameShake')for(const [x,y] of [[37,29],[48,24],[58,31],[44,35],[62,36]])oval(x,y,1.8,1,'#796b79');
        oval(48,15,5,5,'#d87d8c','#a46270');path('M48 11q0-6 5-8',null,'#8f9670',1.3);
      }
    }else{
      const mug={honeycombLatte:'#eed6a2',ubeLatte:'#c9b3d9',pistachioMocha:'#c4d1ae',saffronMilk:'#e6b7a2',mapleLatte:'#e4c3a4',roseMocha:'#dfb4c3',starAffogato:'#b8bfdc',coffee:'#f3c3bf',tea:'#b7d7d8',matchaLatte:'#c1d7aa',caramel:'#edc893',lavender:'#cdb7df',appleCider:'#c4cfa3',hotCocoa:'#d7c0b3'}[key];
      const liquid={honeycombLatte:'#c89773',ubeLatte:'#b9a0ca',pistachioMocha:'#d2c4a4',saffronMilk:'#ebcb88',mapleLatte:'#c49c7d',roseMocha:'#ae8077',starAffogato:'#a8836a',coffee:'#a57662',tea:'#d69f6b',matchaLatte:'#9db87c',caramel:'#d5a077',lavender:'#d5baca',appleCider:'#dfa66a',hotCocoa:'#a97c67'}[key];
      path('M36 29q-7-6-2-12m14 9q6-5 2-12',null,'#caafa5',1.8);
      oval(49,77,37,7,'#f2e3d5',ink,1.5);
      path('M69 44q21-8 19 8q-1 15-23 16l2-7q14-2 15-10q1-5-11 0Z',mug);
      path('M17 40q28-7 58 0l-2 15q-2 22-24 23q-27 2-30-19Z',mug);
      oval(46,40,29,7,'#fff4db',ink);oval(46,40,25,4.5,liquid);
      if(key==='honeycombLatte'){
        path('M44 39l-4-9 7-6 9 4 2 10Z','#edc075',ink,1.2);
        path('M44 33l4-4 5 2-1 5-5 1Z',null,'#c39254',1.1);
      }else if(key==='ubeLatte'){path('M33 39l5 1m5-2 4 2m4-2 6 1',null,'#fff4ec',2);}
      else if(key==='pistachioMocha'){for(const [x,y] of [[36,39],[42,41],[53,39],[58,40]])oval(x,y,2,1.1,'#8caa75');}
      else if(key==='saffronMilk'){for(const x of [37,48,54])oval(x,39+x%3,3,1.4,'#cb7f92');}
      else if(key==='starAffogato'){oval(46,36,11,6,'#f9e5b7',ink,1);}else if(key==='hotCocoa'){oval(37,39,5,2.5,'#fff1e6');oval(51,40,5,2.5,'#f6dce6');}
      else if(key==='appleCider'){path('M57 43l9-20 3 1-8 20Z','#b2805a',ink,1);}
      else if(key==='tea'){path('M61 40q6 2 5 15',null,'#9b7f68',1.3);path('M62 55l5-2 4 3-1 9-8-1Z','#f6dc96');}
      else path('M40 39q2-3 6-1q5-3 7 0q1 2-7 5q-6-1-6-4Z','#fff3d9',null);
      path('M23 49q0 8 5 13',null,'#fff4e8',2.6);
    }
    oval(43,59,1.7,2.2,ink);oval(56,59,1.7,2.2,ink);
    path('M47 62q3 3 6-1',null,ink,1.5);
    oval(38,62,3.2,1.6,'#e69eab');oval(61,62,3.2,1.6,'#e69eab');
  }
  let panel,order,player,prep,workTicket;
  function stations(){
    const box=panel.querySelector('.cafe-stations');
    const items=BakeryEquipment.specialties(player,player.place);
    box.replaceChildren();
    for(const [id,machine] of Object.entries(BakeryEquipment.machines)){
      const available=items.filter(item=>item.machine===id);
      if(!available.length)continue;
      const card=document.createElement('section');card.className='specialty-station';card.dataset.station=id;
      const title=document.createElement('h3');title.textContent=machine.icon+' '+machine.name;card.append(title);
      const list=document.createElement('div');list.className='specialty-choices';
      for(const item of available){
        const button=document.createElement('button');button.type='button';button.dataset.special=item.key;
        const picture=document.createElement('canvas');picture.setAttribute('aria-hidden','true');
        button.append(picture,document.createTextNode((player[item.group]===item.key?'✓ ':'')+item.name));
        art(picture,item.key);
        button.disabled=player.phase!=='bake'||player.served;
        button.setAttribute('aria-pressed',String(prep?.key===item.key));list.append(button);
      }
      card.append(list);
      if(prep&&available.some(item=>item.key===prep.key)){
        const item=available.find(item=>item.key===prep.key);
        const next=document.createElement('button');next.type='button';next.className='specialty-step';next.dataset.step=item.key;
        next.textContent=(prep.step+1)+' / '+item.actions.length+' · '+item.actions[prep.step];
        card.append(next);
      }
      box.append(card);
    }
  }
  const css=`
  .cafe-menu{margin-top:22px;padding:18px 20px 20px;border:1.5px solid var(--border);border-radius:18px;background:#fffaf2;box-shadow:0 4px 0 #ecd5ce80}
  .cafe-menu h2{font:normal 25px var(--serif);letter-spacing:-.7px;margin:0 0 12px}.cafe-menu h3{font-size:15px;margin:16px 0 8px}
  .cafe-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px}
  .cafe-item{position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;border:1.5px solid #dfcabe;border-radius:12px;background:#faf0e4;font-size:14px;line-height:1.2;font-weight:650;padding:5px 4px 9px}
  .cafe-item:nth-child(3n + 2){background:#ecf3eb}.cafe-item:nth-child(3n + 3){background:#f6e9ed}
  .cafe-item canvas{width:68px;height:68px}.cafe-item[aria-pressed=true]{border-color:#b76c83;box-shadow:inset 0 0 0 1px #b76c83;background:#ffe9ec}.cafe-item[aria-pressed=true]:after{content:'✓';background:#b85c75;color:white;font:bold 12px/17px sans-serif;position:absolute;top:5px;right:5px;border-radius:50%;width:17px}
  .ticket li canvas.cafe-mini{width:31px;height:31px}.cafe-grid.dessert{display:flex;flex-wrap:wrap}.dessert .cafe-item{min-width:135px}
  @media(max-width:650px){.cafe-menu{padding:13px;margin-top:16px}.cafe-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.cafe-item canvas{width:54px;height:54px}.cafe-item{font-size:12px}.ticket li canvas.cafe-mini{width:23px;height:23px}}
  `;
  function render(ticket,state) {
    order=ticket;player=state;
    const identity=state.place+'/'+ticket.number;
    if(identity!==workTicket||state.phase!=='bake')prep=null;workTicket=identity;
    if(!panel) {
      const style=document.createElement('style');style.textContent=css;document.head.append(style);
      panel=document.createElement('section');panel.className='cafe-menu';panel.setAttribute('aria-label','Café counter');
      document.querySelector('.workbench').after(panel);
      document.getElementById('studio').addEventListener('click',event=>{
        if(player.phase!=='bake')return;
        const studio=event.currentTarget;
        const station=window.studioStationAt(studio,event.clientX,event.clientY,player.equipment?.[player.place]);
        if(!station)return;
        const button=panel.querySelector('[data-station="'+station+'"] button');
        button?.focus();
      });
      panel.addEventListener('click',e=>{
        if(e.target.closest('.menu-serve')){document.getElementById('serve').click();return;}
        const workstation=e.target.closest('[data-special],[data-step]');
        if(workstation && player.phase==='bake'&&!player.served){
          const key=workstation.dataset.special||workstation.dataset.step;
          const item=BakeryEquipment.specialties(player,player.place).find(item=>item.key===key);
          if(!item)return;
          if(workstation.dataset.special){prep={key,step:0};}
          else if(prep?.key===key){
            if(++prep.step===item.actions.length){
              player[item.group]=key;prep=null;save();updateSelections();
              document.querySelector('#announce').textContent=item.name+' prepared and added to the order.';
            }
          }
          stations();
          const focus=Array.from(panel.querySelectorAll('[data-step],[data-special]')).find(el=>prep?el.dataset.step===key:el.dataset.special===key);
          focus?.focus();
          return;
        }
        const button=e.target.closest('[data-side-item]');
        if(!button||player.served)return;
        const {sideItem:key,group}=button.dataset;
        player[group]=player[group]===key?null:key;
        save();
        updateSelections();stations();
        const message=player[group]?names[key]+' added to the order.':names[key]+' removed.';
        document.querySelector('#announce').textContent=message;
      });
    }
    const groupGrid=(type,keys)=>'<div class="cafe-grid '+type+'" role="group" aria-label="'+(type==='drink'?'Drink choices':'Dessert choices')+'">'+keys.map(key=>'<button class="cafe-item" data-group="'+type+'" data-side-item="'+key+'"><canvas aria-hidden="true"></canvas><span>'+names[key]+'</span></button>').join('')+'</div>';
    const unlocked=desserts.filter(key=>purchased(state.owned,key));
    panel.innerHTML='<div class="cafe-stations"></div><h2>Drink menu</h2>'+groupGrid('drink',stock(state.owned))+(unlocked.length?'<h3>Desserts</h3>'+groupGrid('dessert',unlocked):'')+'<div class="cafe-checkout"><span aria-live="polite"></span><button class="menu-serve serve" type="button">Pack order</button></div>';
    panel.querySelectorAll('[data-side-item]').forEach(button=>art(button.querySelector('canvas'),button.dataset.sideItem));
    updateSelections();stations();
    const request=document.querySelector('#requests');
    request.querySelectorAll('[data-side-line]').forEach(el=>el.remove());
    for(const group of ['drink','dessert']){
      const key=order[group];
      if(!names[key])continue;
      const row=document.createElement('li');row.setAttribute('data-side-line',group);
      const canvas=document.createElement('canvas');canvas.className='cafe-mini';canvas.setAttribute('aria-hidden','true');
      row.append(canvas,document.createTextNode(names[key]));request.append(row);art(canvas,key);
    }
  }
  function updateSelections() {
    const selected=[player.drink,player.dessert].filter(key=>names[key]).map(key=>names[key]);
    panel.querySelector('.cafe-checkout span').textContent=selected.length?'With your cake · '+selected.join(' + '):'Choose a drink for the order.';
    panel.querySelector('.menu-serve').disabled=!!player.served;
    for(const button of panel.querySelectorAll('[data-side-item]')){
      button.setAttribute('aria-pressed',String(player[button.dataset.group]===button.dataset.sideItem));
      button.disabled=!!player.served;
    }
  }
  window.BakeryMenu={names,extras,score,render,art,registerSpecialties};
})();
