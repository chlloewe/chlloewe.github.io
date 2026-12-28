(() => {
  'use strict';

  const cakeColors = {
    pandan:['#b7d698','#90b775','#698755'],
    guava:['#f0a69f','#dd8a87','#ad626a'],
    chestnut:['#c49c81','#a27b69','#775a54'],
    praline:['#e5b878','#cb975c','#996b49'],
    earlGrey:['#d8c6b2','#b7a38f','#887568'],
    apricot:['#f4c3a1','#e6a278','#b7785b'],
    ube:['#c5a1da','#a57bbf','#735787'],
    blackSesame:['#aca6aa','#89828b','#675f6a'],
    honey:['#f5cf82','#dfac60','#ac7d4a'],
    pistachio:['#bbd6a4','#99b67c','#718e65'],
    redvelvet:['#dc928d','#bc726e','#965659'],
    blueberry: ['#d9c7ed', '#ac91ce', '#806799'],
    lemon: ['#fff097', '#e8d571', '#bb9c4c'],
    vanilla: ['#ffe4a3', '#f2bf78', '#be844e'],
    chocolate: ['#aa715b', '#895442', '#634334'],
    strawberry: ['#ffb9bf', '#ea8e9c', '#b66d76'],
    matcha: ['#d5dfa6', '#b3ca85', '#86966b'],
    logo: ['#ffe0a1', '#f4bb76', '#ac794d']
  };
  const icingColors = {
    rose: ['#ffd4db', '#f3a1b3', '#c07b92'],
    cream: ['#fff4dc', '#efcfad', '#b89579'],
    lilac: ['#e9d9fa', '#c5a8e1', '#997fae'],
    cocoa: ['#c69a80', '#a07a65', '#795849']
  };

  function art(ctx) {
    function shape(d, fill, stroke, width = 2) {
      const path = new Path2D(d);
      if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path); }
    }
    function oval(x,y,rx,ry,fill,stroke,width = 2,angle = 0) {
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
      if (fill) {ctx.fillStyle=fill; ctx.fill();}
      if (stroke) {ctx.strokeStyle=stroke; ctx.lineWidth=width; ctx.stroke();}
    }
    function place(x,y,s,rot,fn) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(rot);
      ctx.scale(s,s);
      fn();
      ctx.restore();
    }
    function strawberry() {
      shape('M-14 -7 C-16 -17 -7 -20 0 -16 C8 -21 18 -14 16 -5 C15 4 8 15 2 19 Q-2 22 -7 15 C-11 10 -14 0 -14 -7Z','#f17680','#a8525d',1.7);
      shape('M-11 -15 Q-7 -19 -2 -17 Q-6 -24 -3 -24 Q1 -23 3 -18 Q10 -24 13 -21 L9 -16 Q16 -17 17 -13 Q10 -11 5 -13 Q4 -8 1 -8 L-2 -14 Q-9 -10 -11 -12Z','#83ac76','#63835f',1.3);
      oval(-7,-6,3,4,'#ffadb0',null,1,.4);
      [[-4,2],[4,-6],[9,-1],[3,6],[-7,-1],[-2,12]].forEach(([x,y])=>oval(x,y,.8,1.6,'#fff0bc',null,1,.25));
    }
    function star(x,y,r,fill,stroke) {
      let d='';
      for(let i=0;i<10;i++){
        const a = Math.PI*i/5-Math.PI/2;
        const radius = i%2 ? r*.52 : r;
        d+=(i?'L':'M')+(x+Math.cos(a)*radius)+' '+(y+Math.sin(a)*radius)+' ';
      }
      shape(d+'Z',fill,stroke,2.5);
    }
    function cake(key) {
      const [light,side,edge]=cakeColors[key];
      const logo = key === 'logo';
      oval(51,80,37,5,'rgba(133,78,60,.10)');
      // Exposed sponge on the cut face and the rounded outer crust.
      shape('M12 39 Q27 22 55 21 L89 51 L89 74 Q89 77 85 77 L14 57 Q11 56 11 53Z',side,edge,2);
      shape('M12 39 L86 56 L86 76 L15 57 Q12 56 12 53Z',light,edge,1.7);
      shape('M12 44 L86 63 L89 60 L89 66 L86 69 L12 50Z','#fff1d9',edge,1.2);
      shape('M13 46 C20 48 22 46 28 49 S35 52 41 53 S52 57 57 56 S68 62 72 60 Q79 61 86 64 L86 66 L13 48Z',logo?'#ed9292':side);
      [[19,53],[26,53],[38,57],[49,61],[56,61],[69,67],[75,69],[80,71],[21,43],[40,49],[58,52],[73,59]].forEach(([x,y],i)=>oval(x,y,i%2?1:.65,.8,edge));
      shape('M12 37 Q27 21 55 20 Q57 20 60 23 L88 48 Q92 52 87 55 L85 57 Q84 59 80 57 L17 41 Q10 40 12 37Z',light,edge,2);
      shape('M14 36 Q29 22 54 22 L87 50 Q89 52 85 54 L18 38Z','#fff1d9');
      shape('M18 36 Q32 24 52 24 L80 49Z',light);
      if(key==='blackSesame'||key==='earlGrey'){
        for(const [x,y] of [[34,31],[44,27],[51,35],[63,39],[46,36],[57,33]])oval(x,y,1.8,.7,key==='blackSesame'?'#554955':'#94816d',null,0,-.5);
      }
      if (logo) {
        place(49,26,.64,.15,strawberry);
        oval(36,53,1.7,2.4,'#725045'); oval(62,60,1.7,2.4,'#725045');
        oval(32,55,2.5,1.4,'#ed9e98'); oval(66,62,2.5,1.4,'#ed9e98');
        shape('M46 57 Q48 61 51 58',null,'#725045',1.5);
      } else {
        [[32,33],[42,29],[48,34],[56,37],[34,35],[65,43]].forEach(([x,y])=>oval(x,y,1,.65,side));
        shape('M20 35 Q28 28 36 26',null,'#fff8dc',1.6);
      }
    }
    function frosting(key) {
      const [light,shade,line]=icingColors[key];
      oval(50,81,32,5,'rgba(133,78,60,.10)');
      shape('M17 68 Q15 60 28 52 Q22 45 40 36 Q34 31 46 24 Q54 19 53 12 Q67 17 65 29 Q76 34 72 43 Q85 51 79 59 Q89 68 77 75 Q57 88 30 78 Q16 76 17 68Z',light,line,2.3);
      shape('M18 69 Q22 78 39 76 Q58 75 73 66 Q83 60 79 56 Q87 63 80 70 Q69 85 39 82 Q19 80 18 69Z',shade);
      shape('M24 60 Q29 67 48 63 Q72 59 77 47 Q83 55 72 61 Q39 78 24 65Z',shade);
      shape('M32 46 Q33 48 39 47 Q64 44 71 34 Q75 42 63 47 Q39 57 32 50Z',shade);
      shape('M43 33 Q59 30 64 23 Q67 28 59 33 Q51 37 41 37Z',shade);
      shape('M27 57 Q30 62 42 60 M37 43 Q44 46 53 42 M22 69 Q25 72 29 72',null,'#fff7ed',2.5);
    }
    function cherry(x,y,flip) {
      place(x,y,flip?.9:1,flip?-.1:.16,()=>{
        shape('M0 -9 C-7 -15 -18 -9 -17 3 C-15 16 -5 22 2 20 C12 20 20 10 18 0 C16 -11 7 -13 0 -9Z','#ed8596','#a45467',2);
        shape('M-5 -8 Q1 -2 7 -9',null,'#ba6373',1.5);
        oval(-9,-2,3,4.5,'#ffc1c5',null,1,.55);
      });
    }
    function topping(key) {
      if (key === 'berries') {
        place(39,53,1.4,-.42,strawberry);
        place(64,59,1.13,.45,strawberry);
      } else if(key==='cherries') {
        shape('M30 53 Q38 24 59 14 Q63 12 65 15 Q59 22 62 57',null,'#71926b',3.7);
        shape('M58 18 Q41 19 39 10 Q54 7 58 18Z','#93b582','#69866a',1.5);
        cherry(33,57,false); cherry(65,62,true);
      } else if(key==='stars') {
        star(37,53,24,'#ffdb83','#bc934e');
        star(68,62,15,'#ffcdd1','#c68c93');
        star(61,32,10,'#e4d2f5','#aa91ba');
        shape('M23 49 L34 46 L37 37 M60 60 L65 58',null,'#fff4d1',2);
      } else {
        shape('M46 52 Q36 69 25 72 L32 79 L41 77 Q52 62 52 52 M56 50 Q66 63 77 66 L75 76 L65 74 Q56 64 51 52Z','#eaa0b7','#a66d85',2);
        shape('M48 43 Q28 24 14 31 Q7 44 12 62 Q22 72 48 54 M54 43 Q74 23 86 31 Q94 44 87 62 Q78 70 54 54Z','#f4b8cb','#a66d85',2.4);
        shape('M17 38 Q24 35 38 43 M69 43 Q79 36 85 38',null,'#ffe4eb',3);
        shape('M24 54 Q35 49 45 49 M57 50 Q67 48 80 54',null,'#cf879f',2.4);
        shape('M44 43 Q48 40 55 42 Q60 47 57 55 Q52 59 46 56 Q41 52 44 43Z','#e798b1','#a66d85',2);
      }
    }
    function customer(key) {
      const cat = key==='miso'||key==='mochi';
      const bunny = key==='pip';
      const fox=key==='fox', panda=key==='panda', deer=key==='deer', otter=key==='otter';
      const specialtyFur={beaver:'#bf8e71',bat:'#b5a1bc',alpaca:'#f2dcba',badger:'#aaa9ac',mouse:'#c4b1ba',seal:'#c9d4d3',owl:'#b99583',tiger:'#ecb278',frog:'#aed09f',axolotl:'#f7cad9',duck:'#f7d785',penguin:'#83939e',hedgehog:'#e7c1a2',redpanda:'#d99473',koala:'#bdc1c7',capybara:'#ba9778'};
      const fur = specialtyFur[key] || (key==='lamb'?'#fff3e6':key==='raccoon'?'#a9a5a0':key==='corgi'?'#e4b27e':deer?'#dbac83':otter?'#b88c71':fox?'#ecab79':panda?'#fff9eb':key==='miso'?'#fff0d4':key==='mochi'?'#fff9f0':bunny?'#ebbe98':'#cf9d7d');
      const ink='#846457', dark='#624940';
      const scarf = deer?'#b3c6a3':otter?'#a4c5db':key==='miso'?'#9ccfd3':key==='mochi'?'#ccb7df':bunny?'#c0cf93':'#f0afbe';
      shape('M22 97 Q22 74 36 69 Q49 65 65 70 Q80 76 80 97Z',fur,ink,2.3);
      if(key==='beaver'){
        oval(23,36,9,10,fur,ink);oval(76,36,9,10,fur,ink);
        shape('M15 55q0-28 34-28q32-1 36 25q12 29-32 31Q8 82 15 55Z',fur,ink,2.2);
        oval(39,63,12,9,'#e9bd90');oval(59,63,12,9,'#e9bd90');
        shape('M44 66h12l-1 10-5 1-5-1Z','#fff3d5',ink,1.2);shape('M50 66v10',null,ink,1);
      }else if(key==='bat'){
        shape('M15 62L4 40q8 1 13 7l-2-36q15 3 24 20q10-6 23 0q12-17 25-20l-4 36q9-7 15-7l-11 23q-8 25-39 19q-23 1-33-20Z',fur,ink,2.3);
        shape('M21 19l11 13-10 7Zm59 1-11 13 10 7Z','#ddbecd');
        shape('M38 66l5 6 2-7m10 0 2 7 5-7','#fff2d7',ink,1);
      }else if(key==='alpaca'){
        oval(30,25,8,17,fur,ink,2,-.22);oval(69,25,8,17,fur,ink,2,.22);
        oval(30,24,3,10,'#dbb9ad');oval(69,24,3,10,'#dbb9ad');
        shape('M21 49q-4-18 16-21q16-9 31 2q17 3 13 21l-8 22q-7 12-23 11q-18 0-24-13Z',fur,ink,2.3);
        for(const [x,y] of [[30,36],[39,29],[49,28],[58,30],[67,35]])oval(x,y,8,7,'#f7e8cf',ink,1);
        oval(50,65,16,10,'#fff0d5');
      }else if(key==='badger'){
        oval(23,33,10,11,fur,ink);oval(76,33,10,11,fur,ink);
        shape('M13 56q0-28 35-29q34-1 39 28q3 14-16 20L52 84 32 77Q12 72 13 56Z','#eee6d7',ink,2.3);
        shape('M21 39q9-9 20-10q-1 13-6 22q-4 11 8 18q-12 3-22-8q-8-10 0-22Zm59 0q-9-9-20-10q1 13 6 22q4 11-8 18q12 3 22-8q8-10 0-22Z','#817b83');
      }else if(key==='mouse'){
        oval(23,32,18,20,fur,ink,2);oval(77,32,18,20,fur,ink,2);
        oval(23,32,12,14,'#eac1cb');oval(77,32,12,14,'#eac1cb');
        shape('M16 56Q16 29 48 29Q79 24 85 54Q90 66 66 75L51 82L34 76Q12 71 16 56Z',fur,ink,2.3);
        shape('M28 62l-21-6m20 10L8 69m64-7 20-5m-20 10 20 2',null,ink,1.4);
        oval(49,66,12,7,'#f9e6df');
      }else if(key==='seal'){
        shape('M11 62Q14 25 49 24Q83 22 89 61Q98 76 80 77Q61 87 34 81Q7 82 11 62Z',fur,ink,2.4);
        oval(41,64,12,9,'#f6eee2');oval(59,64,12,9,'#f6eee2');
        shape('M29 61L7 55m23 10L6 66m63-4 24-7m-23 11 23 1',null,ink,1.4);
        for(const x of [33,37,62,67])oval(x,63+x%3,1,1,ink);
      }else if(key==='owl'){
        shape('M15 55Q16 39 16 20Q26 19 37 30Q48 26 63 30Q76 19 85 19Q83 38 86 51Q94 82 52 82Q9 83 15 55Z',fur,ink,2.3);
        oval(33,53,16,19,'#f9e6be',ink,1.4);oval(67,53,16,19,'#f9e6be',ink,1.4);
        shape('M20 39q12-12 25 1m12-1q12-12 24 0',null,'#82655a',3);
        shape('M37 72l4 3 4-3m9 0 4 3 4-3',null,'#e4c3a0',2);
      }else if(key==='tiger'){
        for(const x of [23,77]){oval(x,30,12,13,fur,ink);oval(x,30,6,7,'#d59f99');}
        oval(50,55,37,29,fur,ink,2.3);
        shape('M33 29l6 13 5-15m4-1 3 14 5-14m4 2 3 13 6-11M15 47l13 5-14 2m1 5 12 2-10 5m67-18-13 5 14 2m0 5-13 2 10 5','#8e6653');
        oval(42,66,11,8,'#fff0d6');oval(58,66,11,8,'#fff0d6');
      }else if(key==='frog'){
        oval(29,34,15,17,fur,ink);oval(71,34,15,17,fur,ink);
        oval(29,33,8,9,'#f3eac3');oval(71,33,8,9,'#f3eac3');
        shape('M14 48Q16 30 36 33Q50 37 63 33Q84 30 88 49Q96 74 65 80Q41 86 19 74Q8 66 14 48Z',fur,ink,2.4);
        shape('M19 62Q42 76 82 60Q78 80 50 80Q25 80 19 62Z','#dce8b4');
        for(const x of [18,21,77,81])oval(x,51+(x%3)*2,2,2,'#8eb388');
      }else if(key==='axolotl'){
        for(const s of [-1,1])place(50+s*30,47,1,0,()=>{
          ctx.scale(s,1);
          shape('M0 -3Q7 -22 15 -26Q18 -24 15 -18L10 -9Q22 -20 24 -11Q24 -8 11 -2Q25 -6 25 0Q24 6 9 8Q22 11 20 16Q16 21 0 12Z','#ecacc5',ink,1.7);
          shape('M2 2L14 -16 M3 5L18 -1 M4 8L14 13',null,'#c880a4',1.3);
        });
        oval(50,53,34,27,fur,ink,2.2);oval(49,68,22,8,'#ffe9e2');
        for(const x of [23,28,72,77])oval(x,56+x%3,1.3,1.3,'#dc98b0');
      }else if(key==='duck'){
        shape('M18 54Q15 28 39 27Q34 21 37 16Q43 16 49 25Q49 17 56 15Q60 19 55 26Q81 26 85 53Q92 76 65 80Q39 86 20 73Q13 66 18 54Z',fur,ink,2.4);
        oval(50,65,23,12,'#fff0bc');
      }else if(key==='penguin'){
        shape('M17 56Q17 25 44 22Q40 16 42 13Q50 14 53 22Q77 20 84 49L88 65Q84 84 49 82Q13 83 13 66Z',fur,ink,2.4);
        shape('M23 56Q21 35 36 34Q45 34 50 45Q56 32 66 34Q79 37 78 58Q79 75 62 79Q42 86 26 75Q20 70 23 56Z','#fff7e5');
      }else if(key==='hedgehog'){
        shape('M12 61L4 54L12 43L7 35L20 32L18 22L32 21L34 11L46 17L53 7L60 18L72 13L73 25L87 22L84 35L95 38L88 49L97 55L87 62L91 70L78 74Q52 93 23 76L10 74Z','#ad887a',ink,2.4);
        shape('M16 57Q16 37 30 32Q42 29 50 45Q56 31 68 32Q84 35 85 58Q85 80 53 81Q20 82 16 62Z',fur,ink,1.6);
        shape('M24 29l3 -5 M61 23l3 -5 M79 41l4 -3',null,'#e2b99c',2);
      }else if(key==='redpanda'){
        shape('M17 45Q9 28 12 17Q16 9 36 25Q53 19 66 26Q84 11 88 18Q90 25 83 44Q95 58 84 71Q72 82 50 82Q23 82 14 70Q7 58 17 45Z',fur,ink,2.2);
        shape('M17 18Q21 18 31 25L21 32Z M83 19Q81 18 70 26L80 32Z','#fff1d4');
        shape('M16 55Q27 54 38 44L43 46Q38 62 21 68Z M83 55Q71 53 62 44L57 46Q62 63 79 68Z','#fff2d8');
        oval(50,65,15,9,'#fff0dc');oval(33,41,5,2.5,'#fff1db');oval(68,41,5,2.5,'#fff1db');
      }else if(key==='koala'){
        for(const x of [17,83]){
          oval(x,39,16,17,fur,ink);oval(x,40,10,12,'#e9c1c5');
        }
        shape('M18 52Q18 26 42 25L46 19L50 23L56 18L57 25Q81 26 84 50Q90 80 54 82Q19 83 16 64Z',fur,ink,2.3);
        oval(50,65,16,9,'#e9e4df');
      }else if(key==='capybara'){
        oval(27,33,8,9,fur,ink);oval(70,34,8,8,fur,ink);
        shape('M17 57Q18 28 45 28Q68 26 79 44Q91 49 88 66Q87 81 58 81L38 81Q11 79 17 57Z',fur,ink,2.3);
        oval(54,64,23,12,'#d4ae84');
        oval(52,24,10,8,'#f7b562',ink,1.5);
        shape('M52 17Q57 9 63 12Q62 18 53 19Z','#91af78',ink,1.2);
      }else if(key==='lamb'){
        oval(17,49,12,8,'#e7bcb1',ink);oval(83,49,12,8,'#e7bcb1',ink);
        oval(50,52,35,30,'#f3dac2',ink);
        for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;oval(50+29*Math.cos(a),42+15*Math.sin(a),9,9,fur,ink,1);}
        oval(50,38,22,8,fur);
      }else if(key==='raccoon'||key==='corgi'){
        shape('M16 43L14 12Q15 7 20 11L38 28Q50 22 63 28L81 10Q86 7 87 14L84 45Q94 80 52 82Q9 81 16 43Z',fur,ink,2.5);
        shape('M20 17l13 12-13 7Z M82 17l-12 12 12 7Z','#e9b8a8');
        if(key==='raccoon')shape('M16 46Q34 35 49 48Q65 35 85 45Q82 64 65 64L50 56L38 64Q22 66 16 46Z','#716c70');
        else shape('M45 29Q48 25 53 28L57 48Q59 55 71 59Q83 72 64 78Q48 86 30 75Q18 67 30 60Q42 56 43 47Z','#fff1d9');
      }else if(fox) {
        shape('M15 47 L12 14 Q13 8 19 12 L38 28 Q48 23 62 28 L81 12 Q88 8 87 16 L84 47 L90 55 Q82 70 52 81 Q48 83 44 80 Q19 72 10 56Z',fur,ink,2.5);
        shape('M15 16 L24 21 L17 29Z M84 15 L82 29 L76 21Z','#654a49');
        shape('M13 55 Q30 54 47 68 Q52 70 55 66 Q69 54 87 54 Q75 70 51 79 Q32 73 13 55Z','#fff1d5');
      } else if(deer) {
        shape('M34 31 Q22 25 27 12 M27 21 Q18 21 17 14 M65 31 Q78 24 73 11 M74 21 Q84 21 85 13',null,ink,4);
        shape('M31 36 Q20 19 5 26 Q11 43 29 43 M68 36 Q80 18 96 25 Q91 43 71 43Z',fur,ink,2);
        shape('M29 38 Q19 28 12 29 Q17 38 29 40 M72 38 Q82 28 89 28 Q83 39 72 40Z','#e6ab9c');
        shape('M17 53 Q17 27 47 26 Q76 22 83 49 Q86 69 64 79 Q52 86 38 80 Q14 71 17 53Z',fur,ink,2.5);
        [[35,39],[42,34],[58,34],[65,39]].forEach(([x,y])=>oval(x,y,2.3,3.5,'#fff1db'));
        oval(50,65,13,9,'#fae1bd');
      } else if(otter) {
        oval(20,42,9,8,fur,ink,2);oval(80,42,9,8,fur,ink,2);
        shape('M12 56 Q16 28 49 29 Q81 27 88 55 Q94 81 53 82 Q12 84 12 56Z',fur,ink,2.5);
        oval(41,63,12,8,'#f2d4b5');oval(58,63,12,8,'#f2d4b5');
        shape('M26 60 L8 56 M26 65 L7 66 M74 60 L92 56 M74 65 L93 66',null,ink,1.6);
      } else if(cat) {
        shape('M16 43 Q13 26 16 12 Q17 8 22 11 L39 23 Q48 20 61 23 L78 11 Q83 8 85 15 L85 43 Q92 55 86 67 Q81 80 51 81 Q21 81 14 68 Q8 56 16 43Z',fur,ink,2.5);
        if(key==='miso'){
          shape('M17 39 Q15 23 17 14 Q17 11 21 13 L39 25 Q42 28 39 33 Q34 40 25 40 L16 47Z','#dfa17a');
          shape('M64 25 L80 13 Q84 12 83 20 L83 40 Q76 42 71 38 Q63 34 64 25Z','#a3a09d');
          shape('M57 23 Q62 23 65 25 Q64 36 56 38 Q58 32 57 23Z','#e9ad84');
        }
        shape('M20 17 L32 26 Q25 28 20 34Z M79 17 L79 34 Q74 29 68 27Z','#edb3af');
        shape('M17 56 L8 54 M17 62 L8 63 M83 56 L92 53 M83 62 L92 63',null,ink,1.5);
      } else if(bunny) {
        shape('M27 36 Q19 29 15 32 Q5 40 9 62 Q12 77 20 67 L33 43 M64 33 Q73 21 81 27 Q92 39 91 63 Q88 76 81 68 L66 47Z',fur,ink,2.4);
        shape('M14 43 Q12 55 16 61 M83 40 Q89 55 85 62',null,'#e6a6a0',3.7);
        shape('M17 50 Q18 28 41 25 Q65 21 78 37 Q92 58 79 72 Q66 86 39 79 Q14 76 17 50Z',fur,ink,2.5);
      } else {
        oval(24,31,13,14,panda?dark:fur,ink,2.4); oval(76,31,13,14,panda?dark:fur,ink,2.4);
        oval(24,31,7,8,'#dfae96'); oval(76,31,7,8,'#dfae96');
        shape('M14 55 Q12 26 44 23 Q81 18 87 49 Q95 79 56 82 Q15 84 14 55Z',fur,ink,2.5);
        if(panda){oval(33,53,9,12,'#736468',null,1,.55);oval(66,53,9,12,'#736468',null,1,-.55);}
        else oval(50,64,12,9,'#f3d5b1');
      }
      const eyeY=key==='frog'?33:cat?51:54;
      oval(33,eyeY,2.7,3.7,dark); oval(66,eyeY,2.7,3.7,dark);
      oval(32.4,eyeY-1.2,.75,.85,'#fff9ef'); oval(65.4,eyeY-1.2,.75,.85,'#fff9ef');
      oval(25,eyeY+8,6,3.2,'#efaead'); oval(75,eyeY+8,6,3.2,'#efaead');
      if(key==='owl'){
        shape('M44 59q6-5 12 0l-6 9Z','#eeb76f',ink,1.5);
      }else if(key==='duck'||key==='penguin'){
        shape('M41 61Q44 56 50 57Q56 56 60 60Q56 66 51 67Q44 66 41 61Z','#eca96b',ink,1.4);
      }else if(key==='frog'){
        shape('M34 58Q49 67 65 57',null,dark,1.8);
      }else if(key==='koala'){
        oval(50,58,5,8,dark);shape('M50 66Q53 69 57 65',null,dark,1.5);
      }else{
      shape('M46 58 Q50 56 54 58 Q54 60 50 62 Q46 60 46 58Z',cat||bunny?'#c58b86':dark);
      shape('M50 62 Q48 67 44 64 M50 62 Q53 67 56 63',null,dark,1.65);
      }
      shape('M27 75 Q49 87 74 75 L72 82 Q49 94 29 82Z',scarf,ink,1.9);
      shape('M49 86 Q47 94 53 99 L61 95 L54 85Z',scarf,ink,1.8);
      shape('M48 85 Q43 88 40 95 L48 96 L53 85Z',scarf,ink,1.6);
      shape('M46 84 Q49 81 54 83 L55 87 Q52 91 47 88Z',scarf,ink,1.4);
      shape('M31 91 L30 96 M70 91 L71 96',null,ink,1.4);
    }
    return {cake,frosting,topping,customer};
  }
  window.drawMini = function drawMini(canvas,key) {
    const rect = canvas.getBoundingClientRect();
    const width=rect.width||canvas.clientWidth||100, height=rect.height||canvas.clientHeight||100;
    const ratio=Math.min(window.devicePixelRatio||1,3);
    canvas.width=Math.max(1,Math.round(width*ratio));
    canvas.height=Math.max(1,Math.round(height*ratio));
    const ctx=canvas.getContext('2d');
    const unit=Math.min(canvas.width,canvas.height)/100;
    ctx.setTransform(unit,0,0,unit,(canvas.width-100*unit)/2,(canvas.height-100*unit)/2);
    ctx.lineJoin='round';
    ctx.lineCap='round';
    const paint=art(ctx);
    if (cakeColors[key]) paint.cake(key);
    else if (icingColors[key]) paint.frosting(key);
    else if(['berries','cherries','stars','bows'].includes(key)) paint.topping(key);
    else if(window.BakeryCharacters?.guests[key]) paint.customer(key);
  };
})();
