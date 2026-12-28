'use strict';

// Measurements in percentages of the original illustration. The first number
// locates the hip, the next two trace a tail or wing beside the legs, and the
// remaining numbers divide the feet at the hip and at the toe.
const legProfiles={
  courier:{
    bunny:[79,0,0,52,53], cat:[80,22,18,56,55], fox:[79,28,24,59,59],
    deer:[75,0,0,30,33,57,58], frog:[78,0,0,47,43], panda:[79,29,25,60,60],
    'bunny-back':[80,0,0,44,43], 'cat-back':[78,29,24,53,52],
    'fox-back':[81,31,24,55,54], 'deer-back':[77,0,0,45,46],
    'frog-back':[76,0,0,46,46], 'panda-back':[81,29,23,53,54]
  },
  walker:{
    cob:[77,24,19,57,56], fern:[81,0,0,49,52], flake:[80,24,22,51,52],
    foam:[76,0,0,47,51], hedgehog:[80,22,18,52,50], lark:[77,30,27,57,59],
    moss:[77,0,0,46,46], otter:[83,31,22,53,51], sheep:[84,0,0,48,47],
    skip:[79,30,18,49,49], sprig:[84,0,0,50,52], tide:[86,0,0,47,49]
  },
  resident:{
    bruno:[74,0,0,54,55], clover:[84,0,0,51,58], coral:[82,27,19,47,50],
    cricket:[79,29,25,56,63], dot:[76,29,26,60,61], fenn:[79,0,0,51,53],
    finn:[85,0,0,49,51], gulliver:[83,28,23,53,57], kit:[81,38,34,61,64],
    lou:[75,32,29,59,60], lumi:[83,32,26,52,54], marina:[85,36,30,60,60],
    miso:[81,25,21,54,54], nell:[80,0,0,45,49], nori:[79,0,0,53,54],
    peaches:[81,0,0,55,59], pearl:[88,32,24,59,60], pip:[81,0,0,55,56],
    polar:[73,0,0,49,51], rye:[77,31,28,60,62], shelly:[86,0,0,50,51],
    thistle:[81,0,0,48,51], wren:[76,0,0,52,52], yuki:[77,0,0,50,54]
  }
};
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const poseCache=new Map();
const strideFrames=16, spriteHeight=176, frameWidth=224, frameHeight=182;

function loadWalkPose(role,id){
  const key=role+'-'+id;
  if(poseCache.has(key)){
    const cached=poseCache.get(key);
    poseCache.delete(key);poseCache.set(key,cached);
    return cached;
  }
  if(poseCache.size>=12)poseCache.delete(poseCache.keys().next().value);
  const img=new Image();
  img.src=key+'.png';
  poseCache.set(key,{img,profile:legProfiles[role][id],frames:[]});
  return poseCache.get(key);
}

function canvasOf(width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  return canvas;
}

// Keep the coat and torso painted as one piece. Below the hips each limb
// bends independently, with a planted half-stride and a lifted swing back.
function strideFrame(pose,index,depth){
  const slot=index+(depth?strideFrames:0);
  if(pose.frames[slot])return pose.frames[slot];
  const {img,profile}=pose;
  const canvas=canvasOf(frameWidth,frameHeight),ctx=canvas.getContext('2d');
  const w=Math.round(spriteHeight*img.naturalWidth/img.naturalHeight),h=spriteHeight;
  if(!pose.source){
    pose.source=canvasOf(w,h);
    const sourceContext=pose.source.getContext('2d');
    sourceContext.imageSmoothingQuality='high';
    sourceContext.drawImage(img,0,0,w,h);
  }
  const src=pose.source, hip=Math.round(h*profile[0]/100), length=h-hip;
  const phase=index/strideFrames*Math.PI*2;
  const rise=(1-Math.cos(2*phase))*.007*h;
  const x0=(frameWidth-w)/2,y0=frameHeight-h-rise;
  ctx.drawImage(src,0,0,w,hip,x0,y0,w,hip);
  const boundaries=[];
  for(let i=1;i<profile.length;i+=2)boundaries.push([profile[i]*w/100,profile[i+1]*w/100]);
  boundaries.push([w,w]);
  const edge=(leg,t)=>boundaries[leg][0]+(boundaries[leg][1]-boundaries[leg][0])*t;
  for(let leg=boundaries.length-2;leg>=-1;leg--){
    if(leg===-1 && !profile[1] && !profile[2])continue;
    // On a three-legged silhouette the far hoof is a half beat behind.
    const angle=phase+(leg===2?Math.PI*.36:leg*Math.PI);
    const stride=depth ? .022*h : Math.min(.108*h,.48*length);
    const swing=Math.max(0,-Math.sin(angle));
    const fore=leg<0?0:Math.cos(angle)*stride;
    const lift=leg<0 ? 0 : swing*swing*Math.min((depth ? .092 : .062)*h,.39*length);
    const sole=leg<0?0:rise-lift;
    // Short overlapping strips keep the watercolor texture joined at the knee.
    for(let row=0;row<length;row++){
      const next=row+1,t=row/length,t2=next/length;
      const left=leg<0?0:Math.round(edge(leg,t));
      const right=Math.round(edge(leg+1,t));
      if(right<=left)continue;
      // Bend through the shin, then carry the shoe as a single shape.
      const shin=Math.min(1,t/.77),shin2=Math.min(1,t2/.77);
      const shift=shin*shin*(3-2*shin),shift2=shin2*shin2*(3-2*shin2);
      const knee=leg<0?0:Math.sin(shin*Math.PI)*swing*(depth ? .005 : .018)*h;
      const y=y0+hip+row+sole*shift, y2=y0+hip+next+sole*shift2;
      ctx.drawImage(src,left,hip+row,right-left,next-row,x0+left+fore*shift+knee,y,right-left,y2-y+.48);
    }
  }
  pose.frames[slot]=canvas;
  return canvas;
}

function makeWalker(el,role,id){
  const idle=el.querySelector('img'),canvas=canvasOf(frameWidth,frameHeight);
  canvas.className='stride';canvas.setAttribute('aria-hidden','true');
  el.append(canvas);
  const ctx=canvas.getContext('2d');
  let back=false,left=false,phase=0,lastFrame=null,pose;
  function selectPose(){
    pose=loadWalkPose(role,id+(back?'-back':''));
    idle.src=pose.img.src;
    lastFrame=null;
  }
  function stand(){el.classList.remove('stepping');lastFrame=null}
  function face(dx,dy){
    if(dx)left=dx<0;
    el.classList.toggle('mirrored',left);
    const away=role==='courier' && dy<0 && -dy>=Math.abs(dx)*.65;
    if(away!==back){back=away;selectPose();stand()}
  }
  function travel(dx,dy){
    const distance=Math.hypot(dx,dy);
    if(distance<.001){stand();return}
    face(dx,dy);
    const depth=Math.abs(dy)>Math.abs(dx)*1.3;
    const cycle=role==='courier'?(depth?172:237):role==='walker'?67:106;
    phase=(phase+distance/cycle)%1;
    if(motionPreference.matches||!pose.img.complete||!pose.img.naturalWidth){stand();return}
    const frame=Math.floor(phase*strideFrames);
    const key=frame+(depth?strideFrames:0);
    if(lastFrame!==key){
      const image=strideFrame(pose,frame,depth);
      ctx.clearRect(0,0,frameWidth,frameHeight);
      ctx.drawImage(image,0,0);lastFrame=key;
    }
    el.classList.add('stepping');
  }
  function change(next){
    id=next;back=false;left=false;phase=0;
    el.classList.remove('mirrored');stand();selectPose();
    if(role==='courier')loadWalkPose(role,id+'-back');
  }
  change(id);
  return {face,travel,stand,change};
}
