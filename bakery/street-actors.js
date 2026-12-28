(() => {
  'use strict';
  const skins={
    miso:'#f6dbb0',mochi:'#faf1e8',pip:'#e7b992',bean:'#c89c7d',fox:'#e4a070',panda:'#6e6267',deer:'#d5a783',
    otter:'#b68f76',lamb:'#f5e8d6',raccoon:'#aaa3a1',corgi:'#dca877',frog:'#a3c893',axolotl:'#edc4d4',
    duck:'#f1cf83',penguin:'#8b9aa7',hedgehog:'#cda787',redpanda:'#cb896b',koala:'#b8bdc3',capybara:'#ba9778'
  };
  // The portrait is cropped just below the chin so each species keeps its ears, markings and expression.
  function tail(key,fur){
    if(['miso','mochi','otter','axolotl'].includes(key))return '<path d="M52 78Q72 75 65 58Q65 54 69 56Q81 79 59 86L52 84Z" fill="'+fur+'"/>';
    if(['fox','corgi','raccoon','redpanda'].includes(key))return '<path d="M48 81Q53 72 62 70Q70 66 68 59Q82 69 72 81Q66 89 53 87Z" fill="'+fur+'"/>'+
      (['raccoon','redpanda'].includes(key)?'<path d="M60 73q6 3 8 9m-3-13q6 1 8 7" fill="none" stroke="#8a655f" stroke-width="3"/>':'<path d="M65 69q5-6 3-10q8 5 8 12l-4-2-2 3Z" fill="#fff2dc" stroke="none"/>');
    if(key==='pip'||key==='lamb')return '<circle cx="57" cy="81" r="8" fill="#fff2df"/>';
    return '';
  }
  const clothes=[
    ['#d98fa7','#fff0db','<path d="M29 58h20l1 8 5 12q-14 6-32 0l6-12Z" fill="#fff0da"/><path d="M33 68h12v4q-6 5-12 0Z" fill="#f1c2cd"/>'],
    ['#97b4a3','#f5dab7','<path d="M27 56l12 9 12-9m-12 9v14" fill="none"/><g fill="#f6df9d"><circle cx="43" cy="69" r="1.5"/><circle cx="43" cy="74" r="1.5"/></g>'],
    ['#b29fc2','#f7dfb9','<path d="M26 64h25m-27 6h29m-29 6h30" fill="none" stroke="#e7d9ed" stroke-width="3"/>'],
    ['#e5af92','#e9ce91','<path d="M27 60q12 17 26 0m-12 11 11 4" fill="none" stroke="#b28071"/><path d="M40 69h13v9H40Z" fill="#ecc989"/>'],
    ['#93b1bd','#efc1c5','<path d="M29 57v9h16v-9l4 1v8l4 13H24l2-14v-8Z" fill="#688e9b"/><path d="M32 69h10v4q-5 3-10 0Z" fill="#a7c1c6"/>'],
    ['#d6a2b9','#efdeaa','<g fill="#ffefd3" stroke="none"><circle cx="30" cy="66" r="2"/><circle cx="41" cy="70" r="2"/><circle cx="49" cy="65" r="2"/><circle cx="29" cy="76" r="2"/><circle cx="48" cy="76" r="2"/></g>']
  ];
  function create(key,variant=0){
    const actor=document.createElement('span');actor.className='lane-animal';actor.dataset.facing='right';actor.setAttribute('aria-hidden','true');
    const fur=skins[key]||skins.miso,[fabric,trim,detail]=clothes[Math.abs(variant)%clothes.length]||clothes[0];
    const feet=['frog','duck','penguin'].includes(key);
    const footColor=key==='duck'||key==='penguin'?'#e5ae77':fur;
    const leg=(side,x)=>'<g class="lane-leg leg-'+side+'"><path d="M'+x+' 77v9" fill="none" stroke="'+fur+'" stroke-width="8"/>'+
      (feet?'<path d="M'+(x-3)+' 84q-6 1-6 5l3-1 3 2 3-1 3 1q2-5-3-6Z"':'<ellipse cx="'+x+'" cy="87" rx="6" ry="4.4"')+' fill="'+footColor+'"/></g>';
    const wing=key==='duck'||key==='penguin';
    const arm=(side,x)=>'<g class="lane-arm arm-'+side+'"><path d="M'+x+' 60q-7 3-6 12q0 5 5 3l7-9Z" fill="'+(wing?fur:fabric)+'"/>'+
      (wing?'':'<ellipse cx="'+(x-3)+'" cy="73" rx="4" ry="3.3" fill="'+fur+'"/>')+'</g>';
    actor.innerHTML='<i class="lane-shadow"></i><span class="lane-figure"><svg viewBox="0 0 78 96" aria-hidden="true"><g stroke="#846b65" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+tail(key,fur)+leg('l',31)+leg('r',46)+
      '<g class="lane-body"><path d="M28 54q10-6 21 0q7 8 7 23q-5 6-16 6q-13 0-18-5q1-14 6-24Z" fill="'+fabric+'"/>'+detail+
      '<path d="M29 54q9 7 20 0l-2 6q-9 6-16 0Z" fill="'+trim+'"/>'+arm('l',22)+arm('r',56)+'</g></g></svg><span class="lane-head"><canvas></canvas></span></span>';
    window.drawMini(actor.querySelector('canvas'),key);
    return actor;
  }
  window.BakeryStreetActors={create};
})();
