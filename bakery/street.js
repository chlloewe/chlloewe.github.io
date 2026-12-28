(() => {
  'use strict';
  const lanePoints={
    bakery:{x:196,y:322,label:'Enter bakery'},market:{x:682,y:322,label:'Shop for groceries'},
    square:{x:877,y:363,label:'Walk to the square'},
    fountain:{x:449,y:388,label:'Visit fountain'},mailbox:{x:96,y:400,label:'Check mailbox'},garden:{x:772,y:393,label:'Visit garden'}
  };
  const squarePoints={lane:{x:23,y:363,label:'Return to the bakery lane'},library:{x:239,y:322,label:'Enter library'},florist:{x:635,y:322,label:'Enter florist'},studio:{x:821,y:306,label:'Enter artist’s studio'}};
  let points=lanePoints,block='lane',lastReported='',buildingArrival='';
  const streetGeometry=()=>BakeryStreetGeometry.geometry(artPlace,false,block);
  const directions={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
  const palette={original:['#f2bdc7','#d58c9f'],garden:['#c3d4a2','#8eb28e'],seaside:['#b2d9dc','#7cb4c4'],orchard:['#efc5a2','#d59a83'],alpine:['#ccc3e5','#a396c2']};
  const keys=new Set();
  let root,board,avatar,action,context,pos,goal,frame,last,near,artPlace,avatarKey,playerArt,cast,neighbors=[],marketArrival=false;
  function shop(x,w,wall,awning,isMarket){
    const door=isMarket?108:104;
    return `<g transform="translate(${x} 0)"><ellipse cx="${w/2}" cy="304" rx="${w/2+12}" ry="12" fill="#ac918b" opacity=".22"/>
      <rect x="1" y="111" width="${w}" height="193" rx="8" fill="${wall}"/>
      <path d="M40 83V49h17v34Z" fill="${wall}"/><rect x="37" y="47" width="23" height="7" rx="2" fill="${awning}"/>
      <path d="M-11 124l26-52h${w-26}l28 52z" fill="${awning}"/>
      <path d="M5 114h${w-9}M14 98h${w-31}M23 83h${w-48}" stroke="#fff5dd" opacity=".47"/>
      <g fill="#fff0cf"><path d="M${w/2-26} 106l26-29 26 29z"/><rect x="${w/2-17}" y="103" width="34" height="15" rx="2"/></g>
      <path d="M${w/2-10} 116v-11q10-15 20 0v11z" fill="#bddbd9"/><path d="M${w/2} 101v15" stroke="#fff4da" stroke-width="3"/>
      <path d="M8 129h${w-16}" stroke="#ad8579" opacity=".4" stroke-width="4"/>
      <rect x="15" y="130" width="${w-30}" height="44" rx="16" fill="#fff4d9"/>
      <text x="${w/2}" y="159" class="street-sign" text-anchor="middle" stroke="none">${isMarket?'Clover Market':'Bakery'}</text>
      <rect x="12" y="207" width="79" height="71" rx="7" fill="#adcfd5"/>
      <path d="M52 209v66M15 245h73" stroke="#fff0d6" stroke-width="5"/>
      <rect x="${door}" y="199" width="58" height="101" rx="8" fill="${awning}"/>
      <rect x="${door+7}" y="208" width="44" height="50" rx="5" fill="#c4e0e0"/>
      <path d="M${door+12} 241l24-25m-16 29 19-19" stroke="#e4f1e7" stroke-width="2"/>
      <path d="M${door+19} 234l9-7 10 7" fill="none" stroke="#af9787" stroke-width="1"/><rect x="${door+17}" y="234" width="23" height="10" rx="2" fill="#fff0d4" stroke-width="1.3"/>
      <text x="${door+28.5}" y="241" text-anchor="middle" font-family="Georgia,serif" font-size="6.5" fill="#815e5b" stroke="none">OPEN</text>
      <circle cx="${door+46}" cy="275" r="3" fill="#ffde88"/>
      <rect x="177" y="205" width="${w-189}" height="73" rx="6" fill="#b6d6db"/>
      <path d="M182 253h${w-197}m-${(w-197)/2} -45v40" stroke="#fcebcf" stroke-width="3"/>
      <path d="M187 228l13-12m5 17 19-18" stroke="#e4f0e8" fill="none" stroke-width="3"/>
      ${isMarket?
        [190,213,237].map((v,i)=>`<g transform="translate(${v} 270)" fill="${['#edc48c','#a7c18f','#d69789'][i]}" stroke-width="1.3"><path d="M-5-15h10v3l3 3v8q-8 3-16 0v-8l3-3Z"/><path d="M-5-13H5" stroke="#fff2d7"/><rect x="-5" y="-8" width="10" height="5" rx="1" fill="#fff2ce"/></g>`).join(''):
        [191,214,237].map((v,i)=>`<g transform="translate(${v} 269)" stroke-width="1.3"><path d="M0-1v4m-7 1H7" fill="none"/><ellipse rx="10" ry="2" fill="#ffedcf"/><rect x="-8" y="-9" width="16" height="8" rx="2" fill="#d6a880"/><path d="M-8-8q0-6 4-6q4-6 7 0q6 0 6 6Z" fill="${['#efbaca','#f8e0a7','#d4bedc'][i]}"/><circle cy="-15" r="2" fill="#c98285"/></g>`).join('')}
      <path d="M-5 197l12-20h${w-13}l12 20v9q-6 13-15 0q-9 14-18 0${'q-9 14-18 0'.repeat(Math.floor((w-22)/18))}v-9Z" fill="#fff1d8"/>
      ${Array.from({length:Math.floor(w/35)},(_,i)=>`<path d="M${11+i*35} 178h17l2 22q-8 12-17 0Z" fill="${awning}" stroke="none"/>`).join('')}
      <path d="M${door-5} 301h68" stroke="#ac9492" stroke-width="5"/>
      ${isMarket?'<g fill="#ccad80"><rect x="13" y="267" width="74" height="25" rx="4"/><path d="M15 278h70"/></g>'+[22,36,50,64,78].map((v,i)=>`<circle cx="${v}" cy="268" r="8" fill="${i%2?'#a9bc84':'#df968b'}"/>`).join(''):'<rect x="14" y="265" width="74" height="15" rx="3" fill="#d7a18f"/>'+[24,42,60,77].map(v=>flower(v,265,.6)).join('')}
      </g>`;
  }
  function flower(x,y,scale){
    return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-width="2"><path d="M0 0v-12m0 7q-8 1-8-7q7-1 8 7" fill="#a5bf88"/><g fill="#e8a6b9" stroke="none"><circle cx="0" cy="-17" r="5"/><circle cx="-4" cy="-13" r="4"/><circle cx="4" cy="-13" r="4"/><circle cx="0" cy="-10" r="4"/></g><circle cx="0" cy="-13" r="2.5" fill="#ffdd9b" stroke="none"/></g>`;
  }
  function tree(x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="36" ry="8" fill="#8caa86" opacity=".4" stroke="none"/><path d="M-6-3v-67H8L6-3Z" fill="#c09c82"/><path d="M-12-43q-28 6-29-19q-13-18 4-32q-3-25 22-26q17-23 37-4q25 0 27 24q24 18 7 39q-2 21-29 17Z" fill="#aec89d"/><path d="M-29-90q1-14 16-17m7 44q12 7 20-1" fill="none" stroke="#c9d9ad"/></g>`;
  }
  function townHouse(x,y,w,h,style){
    const walls=['#f4dbae','#d5d2e8','#bcd8ce'],roofs=['#cf9987','#a19cbf','#96b4aa'];
    const mid=w/2,wall=walls[style],roof=roofs[style],rows=Math.floor((h-32)/44);
    function windowBox(cx,cy){
      return `<g transform="translate(${cx} ${cy})"><path d="M-12 13v-18q12-17 24 0v18z" fill="#b7d4de"/><path d="M0-12v25m-11-13h22" stroke="#fff3d8" stroke-width="2.5"/>
        <path d="M-18-6h4v19h-4zm32 0h4v19h-4z" fill="${roof}"/><rect x="-14" y="12" width="28" height="5" rx="2" fill="#d8ae94"/>${[-8,1,9].map((n,i)=>flower(n,13,.33+i%2*.06)).join('')}</g>`;
    }
    const cap=style===1?`<path d="M-5 5L6 -19L${mid-8} -25l8-15 8 15 ${mid-6} 7 6 22z" fill="${roof}"/><circle cx="${mid}" cy="-18" r="8" fill="#fff3d6"/><path d="M${mid}-22v4l4 2" fill="none"/>`:
      `<path d="M-5 5L5-16L${mid}-38l${mid-6} 23 12 20Z" fill="${roof}"/><path d="M4 1l${mid-4}-27  ${mid-4} 27" fill="none" stroke="#f7e3ce"/><circle cx="${mid}" cy="-15" r="5.5" fill="#f9e2ba"/>`;
    return `<g transform="translate(${x} ${y})" stroke-width="1.65"><path d="M5-4h${w-10}v${h}H5Z" fill="${wall}"/><rect x="${w-23}" y="-38" width="10" height="26" fill="${wall}"/><rect x="${w-25}" y="-39" width="14" height="5" rx="1" fill="${roof}"/>${cap}
      <path d="M6 11h${w-12}M6 ${h-45}h${w-12}" stroke="#fff3db" stroke-width="4"/>
      ${Array.from({length:rows},(_,r)=>[w*.28,w*.72].map(cx=>windowBox(cx,28+r*44)).join('')).join('')}
      ${style===1?`<g transform="translate(7 ${h-66})"><rect x="0" y="4" width="${w-14}" height="5" rx="2" fill="#bf9ea7"/><path d="M0-4h${w-14}" stroke="#b496a3"/>${Array.from({length:10},(_,i)=>`<path d="M${i*(w-16)/9} -5v10" stroke="#b496a3"/>`).join('')}</g>`:''}
      <path d="M${mid-13} ${h-4}v-25q13-17 26 0v25z" fill="${roof}"/><circle cx="${mid+7}" cy="${h-13}" r="1.6" fill="#ffe6a3" stroke="none"/></g>`;
  }
  function streetLamp(x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="1.8"><ellipse cy="1" rx="10" ry="3" fill="#7d966d" opacity=".25" stroke="none"/><path d="M-5 0l2-7 1-65h4l1 65 3 7z" fill="#8d9e94"/><path d="M-5-71l-4-16H9L5-71Z" fill="#ffeab2"/><path d="M-10-87l8-7h4l8 7z" fill="#a7b6a6"/><path d="M0-92v-4m0 12v11" fill="none"/><path d="M3-53q13-15 21-7" fill="none"/><path d="M16-59v9m10-10l-1 10" fill="none" stroke-width="1"/><path d="M13-52h16l-3 8H16z" fill="#c9998d"/>${[14,20,26].map(v=>flower(v,-49,.48)).join('')}</g>`;
  }
  function patio(x,y){
    return `<g transform="translate(${x} ${y})" stroke-width="1.5"><ellipse cy="2" rx="42" ry="7" fill="#89996f" opacity=".23" stroke="none"/>
      <g fill="#d6a589"><path d="M-32-2l-3-15m13 16l-1-13m43 11l4-14m9 17l1-17" fill="none" stroke-width="2.5"/><path d="M-37-29h5l3 13h13v4h-17zm75 0h-5l-3 13H18v4h17z"/></g>
      <path d="M-3-24v20l-8 5h22L4-4v-20z" fill="#b2c6b2"/><ellipse cy="-22" rx="24" ry="6" fill="#fff0d0"/>
      <rect x="-1.5" y="-61" width="3" height="38" fill="#bf9c7c"/><path d="M-40-53q7-8 35-20q5-4 9 0q25 9 36 20q-6 8-13 1q-7 8-14 0q-7 7-13 0q-7 7-13 0q-8 8-14 0q-8 8-13 1Z" fill="#f2b2aa"/>
      <path d="M-27-52q9-16 23-21m18 21q-4-14-12-21" fill="none" stroke="#fff1c5" stroke-width="3"/><circle cy="-74" r="2.7" fill="#f8d28f"/>
      <path d="M9-27h7v5H9Z" fill="#b8d6c6"/><path d="M16-26q6-1 2 3" fill="none"/></g>`;
  }
  function stringLights(x,y,w,sag){
    const bulbs=Array.from({length:11},(_,i)=>{const t=(i+.5)/11;return `<g transform="translate(${t*w} ${4*sag*t*(1-t)})"><path d="M0 0v4" stroke="#8f857c"/><ellipse cy="7" rx="3" ry="4" fill="${['#ffe5a7','#efc0b9','#d3dfad'][i%3]}" stroke="#a89080" stroke-width=".8"/></g>`;}).join('');
    return `<g transform="translate(${x} ${y})"><path d="M0 0q${w/2} ${sag*2} ${w} 0" fill="none" stroke="#9c8d84" stroke-width="1.4"/>${bulbs}</g>`;
  }
  const districts={
    original:{name:'Buttercup Lane',stops:['Pink mailbox','Fountain','Flower garden'],sky:'#c9e5e5',ground:'#cad6b2',path:'#edcdbe'},
    garden:{name:'Clover Conservatory Walk',stops:['Seed library','Lily pond','Butterfly house'],sky:'#d2e8dc',ground:'#b7d4ae',path:'#edd8c6'},
    seaside:{name:'Shell Harbor',stops:['Harbor post','Lighthouse','Shell cove'],sky:'#c4e4ef',ground:'#f2ddba',path:'#e4c9a9'},
    orchard:{name:'Apple Blossom Lane',stops:['Cider press','Farm stand','Apple grove'],sky:'#f4e3ce',ground:'#ccd09a',path:'#e9c6ac'},
    alpine:{name:'Sugarpine Pass',stops:['Trail sign','Ski rack','Pine nursery'],sky:'#d6e3f2',ground:'#eef0ed',path:'#ddd2df'}
  };
  const localIds=['mailbox','fountain','garden'];
  const pointButtons=new Map();
  const blossom=(x,y,color='#f2c2d0')=>`<g transform="translate(${x} ${y})" stroke="none">${[0,72,144,216,288].map(a=>`<ellipse cy="-3.5" rx="3" ry="3.6" transform="rotate(${a})" fill="${color}"/>`).join('')}<circle r="2" fill="#f8d38e"/></g>`;
  const apple=(x,y,c='#df998c')=>`<g transform="translate(${x} ${y})" stroke-width="1.2"><path d="M0-5q-9-6-10 4q1 11 8 10l3-1q8 3 10-6q2-11-11-7Z" fill="${c}"/><path d="M1-4q0-7 7-7q0 6-7 7Z" fill="#93b58c"/></g>`;
  function spruce(x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4-5v11h8V-5" fill="#b9a18c"/><path d="M0-71l-17 28h9l-17 21h10l-18 22q33 10 66 0L14-22h10L8-43h8Z" fill="#91b5a8"/><path d="M-10-53l10-18 10 18q-6-4-9 0q-8-5-11 0M-20-22l8-9q14 6 24-1l8 10q-20 6-40 0" fill="#f0f2e9" stroke="none"/></g>`;
  }
  function landscape(place){
    if(place==='alpine')return '<path d="M0 189L110 59l51 43 94-90 91 105 67-53 81 78 97-114 58 59 62-78 89 94 48-38 52 61v156H0Z" fill="#a8b9c8"/><path d="M60 117l50-58 33 27-20-5-8 13-10-11-17 16zM196 73l59-61 51 60-32-18-13 19-18-29-23 23zM554 71l37-43 33 32-20-5-13 12-10-14zM659 73l52-64 46 48-29-17-10 16-12-15-24 23z" fill="#fff5eb"/>';
    if(place==='seaside')return '<path d="M0 172q260-15 462 0t438-3v96H0Z" fill="#a9d0d2"/><path d="M0 188q130-6 232 0m93 17q93-10 169-4m190-11q103-9 216-4" fill="none" stroke="#d3e9df" stroke-width="6"/><g fill="none" stroke="#8da8a6" stroke-width="2"><path d="M349 28q5-3 9 2q4-6 10-5m194 17q6-3 10 2q2-5 8-5"/></g>';
    if(place==='orchard')return '<path d="M0 207q179-150 336-64q157-108 309-27q138-101 255 2v137H0Z" fill="#c2c89b"/><path d="M18 190q121-45 195-30m340-30q112-35 192-12" fill="none" stroke="#e8d5ad" stroke-width="7"/>';
    return '';
  }
  // Prop depth uses the same 900 × 520 ground coordinates as the actors’ feet.
  function prop(y,art){return `<g data-ground="${y}">${art}</g>`;}
  function depth(y,order=0){return Math.round(y*10)*4+order;}
  function localLandmarks(place){
    const base='<ellipse cy="5" rx="47" ry="8" fill="#9a9a833e" stroke="none"/>';
    let pieces;
    if(place==='garden'){
      const wings=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0q-16-18-17-6q-1 7 10 10q-11 2-6 8q6 5 13-10q4 16 12 9q4-5-5-8q13-6 10-12q-6-6-17 9Z" fill="${c}" stroke-width="1.1"/><path d="M0-3v9" stroke-width="2"/></g>`;
      pieces=[
        '<path d="M-5-9v15h10V-9" fill="#bb997f"/><rect x="-29" y="-55" width="58" height="46" rx="4" fill="#c1cfa8"/><path d="M-36-53l36-25 36 25z" fill="#dbaaa3"/><path d="M-22-45h43v29h-43Z" fill="#dce6ce"/><path d="M-23-29h45" stroke="#9e957e"/>'+[-16,-3,10].map((x,i)=>`<g transform="translate(${x} -22) rotate(${i*4-4})"><rect x="-4" y="-7" width="10" height="12" rx="1" fill="#f6e4ac"/><path d="M-1 1q0-6 5-6q0 6-5 6Z" fill="#91ad80" stroke="none"/></g>`).join(''),
        '<ellipse cy="-8" rx="60" ry="23" fill="#d4c6ad"/><ellipse cy="-10" rx="55" ry="18" fill="#b1d6cd"/><path d="M-48-8q16-8 31-5m34 9q15-6 25-5" fill="none" stroke="#daece0"/><path d="M-25-11l8 2q-4-12-21-8q-17 8 3 13q13 1 18-5zM22-13l8-4q-20-5-29 5q1 9 20 5q9-2 9-8z" fill="#9db98c"/>'+blossom(10,-18),
        '<rect x="-43" y="-39" width="87" height="41" rx="3" fill="#c6dcd1"/><path d="M-49-38l49-34 49 34Z" fill="#d6e9d9"/><path d="M0-71v71m-22-53v53m46-51v51m-67-22h86" fill="none" stroke="#91afa0"/>'+wings(-16,-29,'#e7aeac')+wings(20,-46,'#edcc87')
      ];
    }else if(place==='seaside'){
      const shell=(x,y,c,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 3q-36-13-27-23q4-8 11-6q1-12 12-10q8-6 13 3q11-2 13 7q14 2 10 13q-7 9-32 16Z" fill="${c}"/><path d="M0 0l-18-22M0 0l-5-29M1 0l8-27m-8 27l20-21" fill="none" stroke="#b38c83" stroke-width="1.2"/></g>`;
      pieces=[
        '<path d="M-9 4v-54h18V4" fill="#b49a83"/><rect x="-32" y="-65" width="64" height="34" rx="6" fill="#a6c8cd"/><path d="M-20-56h40m-24 4h11" stroke="#567e83"/><path d="M-29-32q-14 2-9 14q6 10 14 1" fill="none" stroke="#dbbaa1" stroke-width="4"/><circle cx="22" cy="-61" r="10" fill="#f7edcf"/><circle cx="22" cy="-61" r="5" fill="#a7c4c4"/>',
        '<path d="M-37 4q34-16 74 0" fill="#b5beb1"/><path d="M-19 2l8-70h22l9 70Z" fill="#fff3da"/><path d="M-16-22l3-22h26l3 22z" fill="#d89991"/><path d="M-15-68v-20h30v20Z" fill="#f4d891"/><path d="M-21-87L0-102l21 15zM-21-67h42v6h-42z" fill="#a1b7ba"/><path d="M-6-86v17m12-17v17" fill="none"/><path d="M-5 1v-12q5-8 10 0V1" fill="#9eb9b7"/>',
        '<path d="M-63-8q25-21 63-19q51-4 63 13q-16 19-71 17q-31 0-55-11Z" fill="#f0d8b9"/>'+shell(-15,-1,'#e8b8b7',.84)+shell(27,2,'#eacb9c',.55)+'<path d="m-38-13 3 5 6-1-4 5 2 5-6-2-5 3 1-6-4-4 5-1Z" fill="#cf9c89"/>'
      ];
    }else if(place==='orchard'){
      pieces=[
        '<rect x="-36" y="-60" width="8" height="62" rx="2" fill="#bd9876"/><rect x="26" y="-60" width="8" height="62" rx="2" fill="#bd9876"/><rect x="-40" y="-64" width="79" height="9" rx="2" fill="#d4b18d"/><path d="M0-70v37m-17-37h35" stroke-width="5"/><path d="M-24-35H24l-5 27h-38Z" fill="#d9b181"/><path d="M-12-33l3 21m10-22v24m13-24-3 21" stroke="#b2886b"/><path d="M-29-38h58v7h-58z" fill="#9fada1"/>'+apple(-25,-5),
        '<path d="M-39-54V1m78-55V1" fill="none" stroke="#b58e71" stroke-width="6"/><path d="M-47-50l10-19h75l10 19Z" fill="#e8baa3"/><path d="M-29-51l6-17h13l-3 17zm31 0 1-17h13l3 17z" fill="#fff2d0" stroke="none"/><rect x="-44" y="-23" width="87" height="23" rx="2" fill="#c5a47f"/>'+[-26,-9,9,26].map((x,i)=>apple(x,-26,i%2?'#e4bc87':'#dca29b')).join(''),
        tree(0,1,.78)+[[-20,-67],[24,-62],[-9,-83],[11,-43]].map(([x,y])=>apple(x,y)).join('')
      ];
    }else if(place==='alpine'){
      pieces=[
        '<path d="M-4 4v-83h8V4Z" fill="#b49a87"/><path d="M-35-66h57l12 9-12 9h-57Z" fill="#a9c0b5"/><path d="M31-41h-52l-12 8 12 8h52Z" fill="#d4bbce"/><path d="M-12-54l7-7 8 7m-8-2 3-3M7-32h12" fill="none" stroke="#fff6e5"/>',
        '<path d="M-34-31h69l-4 8h-61Z" fill="#bba68f"/><path d="M-28-32v38m55-38V6" fill="none" stroke-width="5"/>'+[-27,-9,12,31].map((x,i)=>`<g transform="translate(${x} 0) rotate(${i*3-8})"><path d="M0-67q5-8 6 0v63q-3 6-6 0Z" fill="${['#acb9d4','#e9b7c5','#a9c6b6','#ebcf99'][i]}"/><path d="M0-52h6M0-48h6" stroke="#fff1db" stroke-width="1.5"/></g>`).join(''),
        '<path d="M-48-16l46-9 49 9-3 15-43 5-46-8Z" fill="#d0b69f"/>'+spruce(-24,-10,.54)+spruce(0,-13,.74)+spruce(25,-9,.49)
      ];
    }else return '';
    return pieces.map((piece,i)=>prop(444,`<g data-landmark="${localIds[i]}" transform="translate(${[96,449,772][i]} 444)">${base}${piece}</g>`)).join('');
  }
  function illustration(place){
    const [wall,awning]=palette[place]||palette.original,district=districts[place]||districts.original;
    const shrubs=[[40,488],[141,504],[306,489],[340,463],[545,489],[659,501],[824,484]].map(([x,y],i)=>prop(y,`<g transform="translate(${x} ${y})" stroke="#8eac83" stroke-width="1.2"><path d="M-13 0q-5-6 2-10q5-9 11-2q5-13 12-5q9 1 5 9q2 9-12 10Z" fill="${i%2?'#a5c497':'#b6cf9f'}"/>${[[-6,-4],[5,-8],[11,-7]].map(([u,v])=>`<circle cx="${u}" cy="${v}" r="1.8" fill="#f3d598" stroke="none"/>`).join('')}</g>`)).join('');
    const clouds=[[24,43,.85],[203,26,.53],[473,37,.77],[674,25,.56],[851,53,.65]].map(([x,y,k])=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 9q-5-9 10-12q7-25 26-12q12-12 24 3q17-5 21 7q14-1 13 12Z" fill="#fff6e5"/>`).join('');
    return `<svg viewBox="0 0 900 520" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="st-sky" x2="0" y2="1"><stop stop-color="${district.sky}"/><stop offset="1" stop-color="#fbf0db"/></linearGradient><pattern id="st-pavers" width="60" height="34" patternUnits="userSpaceOnUse"><path d="M0 33h60M24 33v-8" fill="none" stroke="#d4aeb0" opacity=".4"/></pattern></defs>
    <rect width="900" height="520" fill="url(#st-sky)"/><circle cx="787" cy="48" r="32" fill="#ffefb9" opacity=".5"/><circle cx="787" cy="48" r="25" fill="#ffdf9e"/>${clouds}
    <path d="M0 180Q138 24 300 159Q484 0 641 151Q791 50 900 140v130H0Z" fill="#ccd8b0"/>
    <path d="M0 192Q138 94 289 183Q437 102 602 190Q760 83 900 165v111H0Z" fill="#b6cfac"/>
    ${landscape(place)}<rect y="248" width="900" height="272" fill="${district.ground}"/>
    <path d="M0 279Q379 293 900 277v157q-180-16-353-12q-58 17-168 5q-168-9-379 15Z" fill="${district.path}"/>
    <path d="M0 283Q379 297 900 281v149q-180-16-353-12q-58 17-168 5q-168-9-379 15Z" fill="url(#st-pavers)"/>
    <path d="M0 442q173-21 378-15q49 6 76 4m29-2q91-20 188-10q122-2 229 14" fill="none" stroke="#d4b29c" stroke-width="5"/>
    <path d="M0 446q173-21 378-15q49 6 76 4m29-2q91-20 188-10q122-2 229 14" fill="none" stroke="#efe2be" stroke-width="3"/>
    ${shrubs}
    <g stroke="#8c7670" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${prop(275,townHouse(-39,118,98,161,0))}${prop(264,townHouse(326,125,102,143,2))}${prop(264,townHouse(425,96,108,172,1))}${prop(274,townHouse(819,130,104,148,0))}
    ${prop(284,tree(22,284,.80))}${prop(282,tree(865,282,.77))}${prop(281,tree(433,281,.56))}
    ${prop(304,shop(62,269,wall,awning,false))}${prop(304,shop(545,269,'#c4d8b9','#91b49e',true))}
    <g data-ground="305"><g transform="translate(312 302)" stroke-width="1.5"><path d="M-9-29h18l8 31h-21z" fill="#bd9b83"/><path d="M-10-27h18L5-1h-19z" fill="#9ab4a6"/><path d="M-10-4l-2 6M6-4l1 6"/><path d="M-5-18q-6-7-8 0q0 4 6 7q7-4 7-8q-1-4-5 1" fill="#f2d6ba" stroke="none"/></g></g>
    <g data-ground="305"><g transform="translate(806 298)" stroke-width="1.6"><path d="M-9-16q-16-18-12-25q12 3 16 18q-6-23 3-35q9 12 4 30q6-23 18-25q3 15-16 36Z" fill="#92b491"/><path d="M-14-17h25l-4 17h-17z" fill="#d89f88"/><rect x="-16" y="-21" width="29" height="6" rx="2" fill="#e3b59a"/></g></g>
    ${prop(305,stringLights(297,81,281,38))}${prop(305,streetLamp(351,304,.73))}${prop(306,streetLamp(528,305,.73))}
    ${place==='original'?`<g data-ground="441"><g transform="translate(447 441)"><ellipse cy="12" rx="66" ry="11" fill="#99ad9c" opacity=".45" stroke="none"/><path d="M-62-9q0 24 61 26q63-1 63-26Z" fill="#d2c2cb"/><ellipse cy="-9" rx="62" ry="16" fill="#c1dfdf"/><path d="M-10-11l5-25h10l7 25q-11 7-22 0Z" fill="#d7c6d0"/><path d="M-27-40q2 18 27 19q23-1 28-19Z" fill="#c9b9ca"/><ellipse cy="-40" rx="27" ry="7" fill="#c0e1df"/><path d="M0-40q-4-39-13-18m14 18q6-34 16-19m-16 18q-1-30 1-35" fill="none" stroke="#8dbbbf" stroke-width="4"/></g></g>
    <g data-ground="444"><g transform="translate(93 444)"><rect x="-3" y="-36" width="8" height="40" rx="2" fill="#c2a58c"/><path d="M-21-36v-22q2-17 16-17h27q10 1 12 15v24Z" fill="#db9eac"/><path d="M-20-57q2-18 13-17q13-1 14 17v20m1-15h18" fill="none"/><path d="M20-46v-20h11v7H20" fill="#efcd8d"/></g></g>
    <g data-ground="452"><g transform="translate(773 452)"><path d="M-68-23q66-24 135 0l-6 23q-61 16-121 0Z" fill="#d4ac94"/><ellipse cy="-23" rx="67" ry="13" fill="#b6cb99"/>${[[-48,-19],[-27,-24],[-1,-20],[24,-24],[46,-20]].map(([x,y])=>flower(x,y,.92)).join('')}</g></g>`:localLandmarks(place)}
    ${prop(478,patio(239,478))}${prop(478,patio(613,478))}${prop(469,streetLamp(150,469,.59))}${prop(464,streetLamp(691,464,.59))}
    ${prop(507,place==='alpine'?spruce(23,507,1.05):tree(23,507,.64))}${prop(510,place==='alpine'?spruce(883,510,1.27):tree(883,510,.77))}${[132,162,266,605,657,819].map((x,i)=>{const y=479+(i%3)*8;return prop(y,flower(x,y,.6));}).join('')}</g></svg>`;
  }
  const squareNames={original:'Primrose Square',garden:'Glasshouse Square',seaside:'Mariner’s Square',orchard:'Harvest Square',alpine:'Pinecone Square'};
  function squareShop(kind){
    const library=kind==='library',x=library?139:535,w=200;
    const wall=library?'#ebd4b6':'#d3dfc3',trim=library?'#a998ae':'#99b997';
    const roof=library?'<path d="M-6 147L100 90l106 57Z" fill="#ab97a7"/><path d="M12 141l88-43 88 43Z" fill="#f5e4c9"/><circle cx="100" cy="123" r="11" fill="#c4d4da"/><path d="M100 114v18m-9-9h18" stroke="#fff2de"/>':
      '<path d="M-7 141l39-52h135l40 52Z" fill="#b5cfbb"/><path d="M12 139l31-47h111l32 47z" fill="#d8e9db"/><path d="M49 139l16-49m33 49V90m27 49-7-49m45 49-22-49" stroke="#9bae9d"/>';
    const window=pos=>`<g transform="translate(${pos} 0)"><path d="M1 271v-58q20-31 40 0v58Z" fill="#b5d2d4"/><path d="M21 201v70M3 233h36" stroke="#f6ead1" stroke-width="3"/>${library?
      [5,12,20,29].map((u,i)=>`<rect x="${u}" y="${253-i%2*4}" width="6" height="${15+i%2*4}" rx="1" fill="${['#c3979a','#b7c497','#a7b8cf','#d6b089'][i]}"/>`).join(''):
      [8,21,33].map((u,i)=>flower(u,267,.65+i%2*.1)).join('')}<path d="M-2 270h46v7H-2Z" fill="${trim}"/></g>`;
    return `<g transform="translate(${x} 0)" stroke-width="2"><rect x="1" y="141" width="${w}" height="158" fill="${wall}"/>${roof}<path d="M-4 146h208v8H-4Z" fill="${trim}"/>
      <rect x="30" y="159" width="142" height="30" rx="12" fill="#fff3dc"/><text x="100" y="180" text-anchor="middle" stroke="none" fill="#675459" font-family="Georgia,serif" font-size="20">${library?'Lending Library':'Florist'}</text>
      ${window(13)}${window(145)}<path d="M75 298v-74q25-31 51 0v74Z" fill="${trim}"/><path d="M82 250v-22q18-25 36 0v22Z" fill="#d5e4d7"/><circle cx="115" cy="263" r="3" fill="#fae4a1"/>
      ${library?'<path d="M60 204h9v90h-9Zm72 0h9v90h-9Z" fill="#f8e9cd"/><path d="M57 201h15v5H57Zm72 0h15v5h-15Z" fill="#cab5a3"/>':
      '<path d="M-4 194h209l-4 11q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0q-7 8-15 0Z" fill="#dfadb4"/>'}
      <path d="M73 299h54" stroke="#b7a69a" stroke-width="5"/></g>`;
  }
  function squareArt(place){
    const d=districts[place]||districts.original;
    const layer=(z,body)=>'<g data-ground="'+z+'">'+body+'</g>';
    const bench=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-27-17h54v6h-54zm-3 10h60v6h-60z" fill="#d2ae92"/><path d="M-23-21v26m46-26v26" stroke="#849a8d" stroke-width="4"/></g>`;
    const cart=`<g transform="translate(468 445)"><circle cx="-18" cy="2" r="6" fill="#bba599"/><circle cx="18" cy="2" r="6" fill="#bba599"/><rect x="-30" y="-22" width="60" height="21" rx="4" fill="#adc4b4"/><path d="M-24-23v-22m48 22v-22M-33-41l10-14h49l8 14q-9 6-17 0q-8 6-16 0q-9 6-17 0q-9 6-17 0Z" fill="#e4b2ba"/>${[-16,-4,8,20].map((u,i)=>place==='orchard'?apple(u,-27):flower(u,-21,.6+i%2*.1)).join('')}</g>`;
    return `<svg viewBox="0 0 900 520" preserveAspectRatio="none" aria-hidden="true"><rect width="900" height="520" fill="${d.sky}"/><circle cx="70" cy="47" r="27" fill="#fff0bd"/><path d="M0 183q140-106 285-45q146-102 307-33q153-71 308-9v159H0Z" fill="#bbcbb2"/>${landscape(place)}<rect y="248" width="900" height="272" fill="${d.ground}"/>
      <path d="M0 283q201-18 423-8q246 11 477-2v159q-213 15-458 1q-245-10-442 12Z" fill="${d.path}"/><path d="M0 441q200-20 442-9q240 16 458-2" fill="none" stroke="#d1b49f" stroke-width="5"/>
      <g stroke="#8e7970" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
      ${layer(282,townHouse(-8,90,135,195,1))}${layer(278,townHouse(350,133,92,149,2))}${layer(281,townHouse(441,112,89,173,0))}${layer(279,townHouse(751,94,141,190,1)+'<g transform="translate(762 232)" stroke-width="1.7"><path d="M0 0h31v6m-24-5v9m18-9v9" fill="none"/><path d="M3 9q12-7 24 0q10 10-1 11q-9-3-7 4q-13 4-17-4q-3-6 1-11Z" fill="#f3d6a7"/><circle cx="7" cy="14" r="2.2" fill="#d997a7"/><circle cx="13" cy="11" r="2.2" fill="#91b4a1"/><circle cx="19" cy="11" r="2.2" fill="#b3a1cc"/><path d="M28 17l8-14" stroke="#a08670" stroke-width="3"/></g>')}${layer(300,squareShop('library'))}${layer(300,squareShop('florist'))}
      ${layer(289,place==='alpine'?spruce(124,289,.8):tree(124,289,.6))}${layer(289,place==='alpine'?spruce(745,289,.8):tree(745,289,.65))}
      ${layer(306,streetLamp(375,306,.85))}${layer(306,streetLamp(507,306,.85))}${stringLights(338,122,199,27)}
      ${layer(455,bench(161,455))}${layer(445,cart)}${layer(460,bench(701,460))}${layer(506,place==='alpine'?spruce(75,506,1.2):tree(75,506,.94))}${layer(510,place==='alpine'?spruce(849,510,1.3):tree(849,510,.99))}
      ${[200,236,285,573,611,651].map((x,i)=>layer(485+i%2*7,flower(x,485+i%2*7,.8))).join('')}</g></svg>`;
  }
  function drawStreet(place){
    const scenery=root.querySelector('.street-scenery');
    scenery.innerHTML=block==='square'?squareArt(place):illustration(place);
    cast.querySelectorAll('.street-prop').forEach(el=>el.remove());
    const layers=document.createDocumentFragment();
    for(const group of scenery.querySelectorAll('[data-ground]')){
      // Keep each SVG small. Its bounding box includes its artwork’s transforms.
      const bounds=group.getBBox(),padding=4;
      const x=bounds.x-padding,y=bounds.y-padding,w=bounds.width+2*padding,h=bounds.height+2*padding;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.classList.add('street-prop');svg.setAttribute('aria-hidden','true');
      svg.setAttribute('viewBox',[x,y,w,h].join(' '));svg.setAttribute('preserveAspectRatio','none');
      svg.style.left=x/9+'%';svg.style.top=y/5.2+'%';
      svg.style.width=w/9+'%';svg.style.height=h/5.2+'%';
      svg.style.zIndex=depth(Number(group.dataset.ground));
      const parent=group.parentElement;
      for(const attr of ['stroke','stroke-width','stroke-linejoin','stroke-linecap']){
        if(parent.hasAttribute(attr))svg.setAttribute(attr,parent.getAttribute(attr));
      }
      svg.append(group);layers.append(svg);
    }
    cast.prepend(layers);
  }
  function blocked(){return !!document.querySelector('dialog[open]');}
  const neighborLines=[
    ['Smell the cinnamon?','I always slow down here. The bakery smells like cinnamon even from the street.'],
    ['Fresh flowers today!','I’m picking a flower for the friend who saved me the last slice of cake.'],
    ['Hello, baker!','I drew both storefronts in my sketchbook. I still need to get the awnings just right!'],
    ['Picnic weather!','My picnic basket is packed. I’m just waiting for the others by the fountain.'],
    ['Seen the market?','The market has the crunchiest apples. I bought an extra one for the walk home.'],
    ['Tea later?','When my shift is over, I’m claiming the window seat and ordering a matcha latte.']
  ];
  const squarePeople=new Map();
  function locals(place){
    if(squarePeople.has(place))return squarePeople.get(place);
    const names={original:['frog','lamb'],garden:['deer','axolotl'],seaside:['otter','penguin'],orchard:['hedgehog','corgi'],alpine:['redpanda','mochi']};
    const residents=(names[place]||names.original).map((key,i)=>({
      id:'square-local-'+i,key,name:BakeryCharacters.guests[key].name,variant:i+2,block:'square',scene:'street',trip:0,
      x:i?633:260,y:i?329:355,facing:i?'left':'right',moving:false,age:i*5,quietUntil:0,conversation:0,slot:i,hold:i,step:0,path:[]
    }));
    squarePeople.set(place,residents);return residents;
  }
  function walkLocals(dt){
    for(const p of locals(artPlace)){
      p.moving=false;p.age+=dt;if(dt<=0||goal?.target===p.id)continue;
      if(p.hold>0){p.hold-=dt;continue;}
      if(!p.path.length){
        const route=p.slot?[[690,397],[830,348],[600,362],[636,322]]:[[270,398],[449,372],[360,320],[238,322]];
        const [x,y]=route[p.step++%route.length];p.path=streetGeometry().route(p,{x,y});
      }
      const end=p.path[0];if(!end)continue;
      const dx=end.x-p.x,dy=end.y-p.y,d=Math.hypot(dx,dy),stride=Math.min(d,dt*42);
      if(d){p.x+=dx*stride/d;p.y+=dy*stride/d;p.moving=stride>0;if(Math.abs(dx)>1)p.facing=dx<0?'left':'right';}
      if(d===stride){p.path.shift();if(!p.path.length)p.hold=1.8;}
    }
  }
  function makeNeighbors(){
    for(const n of neighbors)n.button.remove();
    const block=Math.max(0,Object.keys(palette).indexOf(artPlace));
    neighbors=[...BakeryMarketVisitors.advance(artPlace,0).filter(p=>!p.diverted),...locals(artPlace)].map((person,i)=>{
      const {key,name,variant}=person;
      const button=document.createElement('button');button.type='button';button.className='street-neighbor';
      button.setAttribute('aria-label','Talk to '+name);
      const visual=BakeryStreetActors.create(key,variant),note=document.createElement('span');
      note.className='neighbor-note';note.hidden=true;
      const bag=document.createElement('span');bag.setAttribute('aria-hidden','true');
      bag.style.cssText='position:absolute;right:4%;bottom:7%;width:29%;pointer-events:none';
      bag.innerHTML='<svg viewBox="0 0 28 33"><g stroke="#967d65" stroke-width="1.7" stroke-linejoin="round"><path d="M8 13V9q0-10 6-8q6 0 6 10v3" fill="none"/><path d="M5 11h18l3 19Q15 33 2 29Z" fill="#e6c49b"/><path d="M11 21q3-8 9-6q-1 8-9 6" fill="#9bb686"/></g></svg>';
      button.append(visual,bag,note);cast.append(button);
      const n={id:person.id,key,name,trip:person.trip,person,firstTopic:block+i,greeting:(block+i+person.trip)%neighborLines.length,button,visual,bag,note};
      button.addEventListener('click',()=>{
        if(!context||blocked()||n.button.hidden||n.person.age<n.person.quietUntil)return;
        setGoal(n.person,n.id);
        board.focus({preventScroll:true});
      });
      return n;
    });
  }
  const linePlaces=[[194,338],[158,343],[122,349],[86,355],[50,362],[44,389],[81,394],[119,396],[157,398],[195,399],[233,400],[271,401]];
  const breakWalks=[
    [[345,338],[489,364],[606,337],[456,393]],
    [[522,390],[697,361],[805,390],[644,397]],
    [[307,409],[378,350],[284,362],[346,394]]
  ];
  const outsidePeople=new Map();
  let peoplePlace='',refreshPeople=0,lineBeyond=null;
  function clearStreetPeople(){
    for(const p of outsidePeople.values())p.holder.remove();
    outsidePeople.clear();lineBeyond?.remove();lineBeyond=null;
  }
  function paintStreetPerson(p,moving){
    p.holder.hidden=block!=='lane';
    p.holder.style.left=p.x/9+'%';p.holder.style.top=p.y/5.2+'%';p.holder.style.zIndex=depth(p.y,1);
    p.visual.dataset.facing=p.facing;p.visual.classList.toggle('walking',moving);
  }
  function addStreetPerson(person,role,rank){
    const worker=role==='break',id=role+':'+person.id;
    const holder=document.createElement(worker?'button':'div');
    holder.className=worker?'street-neighbor break-worker':'street-line-guest';
    if(worker)holder.type='button';else holder.setAttribute('role','img');
    const value=Array.from(String(person.id)).reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0);
    const visual=BakeryStreetActors.create(person.key,worker?1+value%5:1+(value+2)%5);
    const note=document.createElement('span');note.className='street-person-note';
    holder.append(visual,note);cast.append(holder);
    const start=Math.floor(rank/breakWalks.length)%4;
    const pad=worker?breakWalks[rank%breakWalks.length][start]:linePlaces[rank];
    const p={id,person,holder,note,visual,rank,role,x:pad[0],y:pad[1],facing:'right',
      walk:rank%breakWalks.length,step:(start+1)%4,hold:.35+rank*.3,path:[]};
    if(worker){
      holder.addEventListener('click',()=>{
        if(!context||blocked()||p.holder.hidden)return;
        setGoal(p,id);board.focus({preventScroll:true});
      });
      note.textContent=person.name+' · On break';holder.setAttribute('aria-label','Talk to '+person.name+' on break');
    }
    outsidePeople.set(id,p);paintStreetPerson(p,false);return p;
  }
  function readStreetPeople(){
    if(!context.streetPeople)return;
    const {workers=[],line=[]}=context.streetPeople()||{};
    const wanted=new Set();
    function sync(people,role){
      people.forEach((person,rank)=>{
        const id=role+':'+person.id;
        wanted.add(id);
        const p=outsidePeople.get(id)||addStreetPerson(person,role,rank);
        p.person=person;
        if(role==='line'){
          const [x,y]=linePlaces[rank];
          if(rank!==p.rank){p.path=BakeryStreetGeometry.geometry(artPlace).route(p,{x,y});p.rank=rank;}
          const label=rank===0?'Bakery line · '+line.length:'';
          if(p.note.textContent!==label)p.note.textContent=label;
          p.note.hidden=rank!==0;
          p.holder.setAttribute('aria-label',person.name+', '+(rank+1)+' of '+line.length+' waiting for the bakery');
        }
      });
    }
    // Keep familiar faces on the street until their next shift starts.
    const visible=workers.filter(w=>outsidePeople.has('break:'+w.id));
    for(const worker of workers){
      if(visible.length>=4)break;
      if(!visible.includes(worker))visible.push(worker);
    }
    sync(visible,'break');sync(line.slice(0,linePlaces.length),'line');
    for(const [id,p] of outsidePeople){
      if(wanted.has(id))continue;
      if(goal?.target===id)goal=null;
      p.holder.remove();outsidePeople.delete(id);
    }
    if(line.length>linePlaces.length&&block==='lane'){
      if(!lineBeyond){
        lineBeyond=document.createElement('span');lineBeyond.className='street-line-more';
        root.querySelector('.street-controls').append(lineBeyond);
      }
      lineBeyond.textContent='+'+(line.length-linePlaces.length)+' more in line';lineBeyond.hidden=false;
    }else if(lineBeyond){lineBeyond.hidden=true;lineBeyond.textContent='';}
  }
  function streetPeopleFrame(dt,elapsed=dt){
    if(!context.streetPeople){if(outsidePeople.size||lineBeyond)clearStreetPeople();return;}
    if(peoplePlace!==artPlace){clearStreetPeople();peoplePlace=artPlace;refreshPeople=0;}
    refreshPeople-=elapsed;
    if(refreshPeople<=0||dt===0&&elapsed===0){readStreetPeople();refreshPeople=.85;}
    if(lineBeyond)lineBeyond.hidden=block!=='lane'||!lineBeyond.textContent;
    for(const p of outsidePeople.values()){
      if(block!=='lane'){p.holder.hidden=true;continue;}
      let moving=false;
      if(dt>0&&p.role==='break'&&p.id!==goal?.target&&!p.path.length){
        p.hold-=dt;
        if(p.hold<=0){
          const walk=breakWalks[p.walk],to=walk[p.step++%walk.length];
          p.path=BakeryStreetGeometry.geometry(artPlace).route(p,{x:to[0],y:to[1]});p.hold=2.3+p.walk;
        }
      }
      if(dt>0&&p.path.length&&goal?.target!==p.id){
        const next=p.path[0],dx=next.x-p.x,dy=next.y-p.y,d=Math.hypot(dx,dy);
        const stride=Math.min(d,dt*(p.role==='line'?72:40));
        if(d){p.x+=dx*stride/d;p.y+=dy*stride/d;moving=stride>0;if(Math.abs(dx)>.2)p.facing=dx<0?'left':'right';}
        if(stride===d)p.path.shift();
      }
      paintStreetPerson(p,moving);
    }
  }
  const passingGuests=new Map();
  function paintPassingGuests(people){
    const present=new Set();
    for(const p of people){
      if(!p.diverted||p.scene!=='street'||block!=='lane')continue;
      const personKey=artPlace+'/'+p.id;present.add(personKey);
      let display=passingGuests.get(personKey);
      if(!display){
        const holder=document.createElement('div');holder.className='street-passing-guest';holder.setAttribute('role','img');holder.setAttribute('aria-label',p.name+' · Walking');
        const visual=BakeryStreetActors.create(p.key,p.variant),note=document.createElement('span'),bag=document.createElement('span');
        note.className='street-person-note';bag.className='street-shopping-bag';bag.setAttribute('aria-hidden','true');
        holder.append(visual,note,bag);cast.append(holder);
        display={holder,visual,note,bag};passingGuests.set(personKey,display);
      }
      const {holder,visual,note,bag}=display;
      holder.style.left=p.x/9+'%';holder.style.top=p.y/5.2+'%';holder.style.zIndex=depth(p.y,1);
      visual.classList.toggle('walking',p.moving);visual.dataset.facing=p.facing;bag.hidden=!p.paid;
      const line=p.stage==='fullLine'?'Bakery full! Clover Market?':p.stage==='pastBakery'?'Off to the market!':'';
      if(note.textContent!==line){note.textContent=line;holder.setAttribute('aria-label',p.name+' · '+(line||p.caption||'Walking'));}
      note.hidden=!line;
    }
    for(const [id,display] of passingGuests)if(!present.has(id)){display.holder.remove();passingGuests.delete(id);}
  }
  function advanceNeighbors(dt){
    streetPeopleFrame(dt);
    paintPassingGuests(BakeryMarketVisitors.advance(artPlace,dt,goal?.target));
    if(block==='square')walkLocals(dt);
    for(const n of neighbors){
      const p=n.person;
      n.button.hidden=block!==(p.block||'lane')||p.scene!=='street';
      if(n.button.hidden)continue;
      if(p.trip!==n.trip){
        n.trip=p.trip;n.key=p.key;n.name=p.name;n.greeting=(n.firstTopic+p.trip)%neighborLines.length;
        n.visual=BakeryStreetActors.create(p.key,p.variant);
        n.button.replaceChildren(n.visual,n.bag,n.note);
        n.button.setAttribute('aria-label','Talk to '+p.name);
      }
      n.bag.hidden=!p.paid;
      n.visual.classList.toggle('walking',p.moving);n.visual.dataset.facing=p.facing;
      n.button.style.left=p.x/9+'%';n.button.style.top=p.y/5.2+'%';n.button.style.zIndex=depth(p.y,1);
      const nearby=near===n.id,speaks=p.age%16<2.4;
      n.button.disabled=p.age<p.quietUntil;
      n.note.hidden=n.button.disabled||!(nearby||speaks);
      if(!n.note.hidden)n.note.textContent=nearby?'E · '+n.name:p.caption||neighborLines[(n.greeting+p.conversation)%neighborLines.length][0];
    }
  }
  function interact(target){
    if(!context||blocked())return;
    keys.clear();goal=null;
    if(target?.startsWith('break:')){
      const p=outsidePeople.get(target);
      if(p&&block==='lane'){
        const current=context.streetPeople?.().workers?.find(w=>String(w.id)===String(p.person.id));
        if(current)context.onBreakTalk?.(current);else refreshPeople=0;
      }
      return;
    }
    const n=neighbors.find(n=>n.id===target);
    if(n){
      const p=n.person;
      if(p.scene!=='street'||p.age<p.quietUntil)return;
      const topic=p.paid?6:(n.greeting+p.conversation)%neighborLines.length;
      const line=p.paid?'I’ve got '+p.item+' in my bag. Pippa packed everything so carefully!':neighborLines[topic][1].replace('the fountain','the '+(districts[artPlace]||districts.original).stops[1].toLowerCase());
      p.quietUntil=p.age+22;p.conversation++;
      context.onTalk?.(n.name,line,n.key,topic);return;
    }
    if(target==='square'||target==='lane'){switchBlock(target,pos.y);return;}
    if(target==='library'||target==='florist'||target==='studio'){reportPosition();context.onBuilding?.(target);return;}
    if(target==='bakery')context.onReturn();
    else if(target==='market')context.onMarket();
    else context.onLandmark(target);
  }
  function update(){
    avatar.style.left=pos.x/9+'%';avatar.style.top=pos.y/5.2+'%';avatar.style.zIndex=depth(pos.y,2);
    // Doors and errand stops keep priority inside their interaction circles.
    let closest=Object.keys(points).find(key=>Math.hypot(pos.x-points[key].x,pos.y-points[key].y)<44&&streetGeometry().clear(pos,points[key]));
    let label=points[closest]?.label;
    if(!closest){
      let range=53;
      for(const p of outsidePeople.values()){
        if(p.role!=='break'||p.holder.hidden)continue;
        const d=Math.hypot(pos.x-p.x,pos.y-p.y);
        if(d<range&&streetGeometry().clear(pos,p)){range=d;closest=p.id;label='Talk to '+p.person.name;}
      }
      for(const n of neighbors){
        const p=n.person;if(n.button.hidden||p.scene!=='street')continue;
        const d=Math.hypot(pos.x-p.x,pos.y-p.y);
        if(p.age>=p.quietUntil&&d<range&&streetGeometry().clear(pos,p)){range=d;closest=n.id;label='Talk to '+n.name;}
      }
    }
    if(near!==closest){near=closest;action.disabled=!near;action.textContent=near?'E · '+label:'Walk near a neighbor or place';}
  }
  function setGoal(point,target=null){
    keys.clear();
    const path=streetGeometry().route(pos,point);
    goal=path.length?{path,target}:null;
  }
  function tick(now){
    if(!context)return;
    const dt=Math.min(.06,(now-(last||now))/1000);last=now;
    let dx=0,dy=0,moving=false;
    if(blocked()){goal=null;keys.clear();streetPeopleFrame(0,dt);}
    else{
      advanceNeighbors(dt);
      for(const key of keys){dx+=directions[key][0];dy+=directions[key][1];}
      const length=Math.hypot(dx,dy);
      if(length){
        goal=null;
        const x=pos.x,y=pos.y,step=205*dt/length;
        streetGeometry().move(pos,dx*step,dy*step);
        moving=x!==pos.x||y!==pos.y;if(dx)playerArt.dataset.facing=dx<0?'left':'right';
        if(pos.y>=309&&pos.y<=422){
          if(block==='lane'&&dx>0&&pos.x>=878)switchBlock('square',pos.y);
          else if(block==='square'&&dx<0&&pos.x<=22)switchBlock('lane',pos.y);
        }
      }else if(goal){
        let stride=205*dt;
        while(stride>0&&goal.path.length){
          const next=goal.path[0],vx=next.x-pos.x,vy=next.y-pos.y,d=Math.hypot(vx,vy);
          if(d>.01){const amount=Math.min(d,stride);pos.x+=vx*amount/d;pos.y+=vy*amount/d;stride-=amount;
            moving=true;if(Math.abs(vx)>1)playerArt.dataset.facing=vx<0?'left':'right';
            if(amount<d)break;
          }
          pos.x=next.x;pos.y=next.y;goal.path.shift();
        }
        if(!goal.path.length){
          const target=goal.target;goal=null;update();
          const neighbor=neighbors.find(n=>n.id===target)?.person;
          const at=points[target]||neighbor||outsidePeople.get(target);
          if(at&&Math.hypot(pos.x-at.x,pos.y-at.y)<54&&streetGeometry().clear(pos,at))interact(target);
          if(!context)return;
        }
      }
      update();
    }
    playerArt.classList.toggle('walking',moving);if(!moving&&!goal)reportPosition();frame=requestAnimationFrame(tick);
  }
  function keydown(e){
    if(!context||blocked()||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(directions[key]){e.preventDefault();keys.add(key);}
    else if(key==='e'&&!e.repeat&&near){e.preventDefault();interact(near);}
  }
  function mount(){
    root=document.createElement('section');root.className='street-view';root.hidden=true;
    root.innerHTML='<header class="street-heading"><div><small></small><h1>Buttercup Lane</h1></div><span>Walk with WASD, arrow keys, or tap the path.</span></header><div class="street-board" tabindex="0" aria-label="Walkable street"><div class="street-scenery"></div><div class="street-cast"><div class="street-avatar" role="img" aria-label="Your baker"></div></div></div><div class="street-controls"><button type="button" class="street-act"></button></div>';
    document.querySelector('.shell').append(root);board=root.querySelector('.street-board');avatar=root.querySelector('.street-avatar');action=root.querySelector('.street-act');cast=root.querySelector('.street-cast');
    for(const [id,p] of Object.entries({...lanePoints,...squarePoints})){
      const b=document.createElement('button');b.type='button';b.className='street-point '+id;b.dataset.point=id;
      b.textContent={bakery:'Bakery',market:'Market',fountain:'Fountain',mailbox:'Post',garden:'Garden',square:'Square →',lane:'← Bakery lane',library:'Library',florist:'Florist',studio:'Art studio'}[id];b.setAttribute('aria-label',p.label);
      b.addEventListener('click',()=>{if(!context||blocked())return;setGoal(p,id);});
      board.append(b);pointButtons.set(id,b);
    }
    board.addEventListener('click',e=>{
      if(!context||e.target.closest('button')||blocked())return;
      const r=board.getBoundingClientRect(),x=900*(e.clientX-r.left)/r.width,y=520*(e.clientY-r.top)/r.height;
      const across=y>=309&&y<=422&&(block==='lane'&&x>=872?'square':block==='square'&&x<=28?'lane':null);
      if(across)setGoal(points[across],across);else setGoal({x,y});
      board.focus({preventScroll:true});
    });
    action.addEventListener('click',()=>near&&interact(near));
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur',()=>{keys.clear();goal=null;reportPosition();});
    window.addEventListener('pagehide',reportPosition);
  }
  function reportPosition(){
    if(!context||!pos)return;
    const snapshot={place:artPlace,block,x:Math.round(pos.x*10)/10,y:Math.round(pos.y*10)/10};
    const signature=JSON.stringify(snapshot);
    if(signature!==lastReported){lastReported=signature;context.onStreetPosition?.(snapshot);}
  }
  function drawBlock(){
    points=block==='lane'?lanePoints:squarePoints;
    const district=districts[artPlace]||districts.original;
    root.querySelector('.street-heading h1').textContent=block==='lane'?district.name:squareNames[artPlace];
    drawStreet(artPlace);
    for(const [id,button] of pointButtons)button.hidden=!points[id];
    localIds.forEach((id,i)=>{
      const name=district.stops[i],button=pointButtons.get(id);
      lanePoints[id].label='Visit '+name;button.textContent=name;button.setAttribute('aria-label',lanePoints[id].label);
    });
  }
  function switchBlock(next,y){
    if(next===block)return;
    block=next;pos={x:next==='square'?58:841,y:Math.max(320,Math.min(415,y))};
    goal=null;near=null;drawBlock();advanceNeighbors(0);update();reportPosition();
  }
  function show(options){
    if(!root)mount();
    const reset=!context||artPlace!==options.state.place;
    context=options;root.hidden=false;document.body.classList.add('on-bakery-street');
    root.querySelector('.street-heading small').textContent=context.branchName;
    const returned=options.fromMarket&&!marketArrival,building=options.fromBuilding;
    const returnedBuilding=squarePoints[building]&&building!=='lane'&&building!==buildingArrival;
    marketArrival=Boolean(options.fromMarket);buildingArrival=building||'';
    if(reset||returned||returnedBuilding){
      artPlace=options.state.place;
      const saved=options.streetPosition||options.state.streetPosition;
      const restore=saved&&saved.place===artPlace&&!options.fromBakery&&!options.fromMarket&&!building;
      block=returnedBuilding?'square':restore&&saved.block==='square'?'square':'lane';
      const home=block==='square'?{x:60,y:363}:{x:196,y:328};
      const candidate=returnedBuilding?squarePoints[building]:options.fromMarket?{x:682,y:329}:restore?saved:home;
      pos=Number.isFinite(candidate.x)&&Number.isFinite(candidate.y)&&streetGeometry().valid(candidate)?{x:candidate.x,y:candidate.y}:home;
      goal=null;near=null;last=0;lastReported='';keys.clear();drawBlock();makeNeighbors();
    }
    if(reset||avatarKey!==context.state.avatar){avatarKey=context.state.avatar;playerArt=BakeryStreetActors.create(avatarKey||'miso');avatar.replaceChildren(playerArt);}
    if(reset||returned||returnedBuilding){
      advanceNeighbors(0);update();reportPosition();board.focus({preventScroll:true});cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);
    }
  }
  function hide(){paintPassingGuests([]);refreshPeople=0;buildingArrival='';marketArrival=false;context=null;goal=null;keys.clear();cancelAnimationFrame(frame);if(root)root.hidden=true;document.body.classList.remove('on-bakery-street');}
  window.BakeryStreet={show,hide};
})();
