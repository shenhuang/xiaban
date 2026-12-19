import {roleCard} from './role-card.js?v=night59';
import {drawGymCard} from './gym.js?v=night66';

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-clamp(x))**3;

// The last column is the standing pose. Keep both hands on one long bar
// throughout the press, with the shaft passing behind the head on the way up.
function press(canvas,sheet,step) {
  const c=canvas.getContext('2d'), y=[138,95,57,37][step];
  const left=[60,56,72,84][step], right=[214,214,202,184][step];
  c.clearRect(0,0,256,240);
  c.save();
  c.beginPath();
  c.rect(0,0,256,y-23);
  c.rect(left-11,y-23,22,47);
  c.rect(right-11,y-23,22,47);
  c.rect(0,y+24,256,216-y);
  c.clip();
  c.drawImage(sheet,11*256,step*240,256,240,0,0,256,240);
  c.restore();
  const block=(color,x,dy,w,h)=>{c.fillStyle=color;c.fillRect(x,y+dy,w,h);};
  const ink='#150d29';
  for(const [x,end] of [[10,left-9],[left+9,right-9],[right+9,256]]) {
    block(ink,x,-6,end-x,13);
    block('#99c2f3',x,-3,end-x,6);
    block('#fff5d6',x,-3,end-x,2);
  }
  for(const sign of [-1,1]) {
    const edge=132+sign*101;
    for(const offset of [0,13]) {
      const x=edge+offset*sign, h=offset?18:26;
      block(ink,x-9,-h,18,h*2);
      block('#1673ac',x-6,3-h,12,h*2-6);
      block('#12dacd',x-6,4-h,8,h*2-11);
      block('#fffad5',x-6,7-h,7,6);
    }
  }
  if (step<2) {
    // Exclude the edges of the original dumbbells beside the ears.
    c.save();
    c.beginPath();
    for (const [x,y] of [[86,105],[107,68],[140,63],[164,69],[185,99],[185,137],[162,161],[103,161],[87,139]]) c.lineTo(x,y);
    c.closePath();c.clip();
    c.drawImage(sheet,11*256+87,step*240+65,98,96,87,65,98,96);
    c.restore();
  }
  if (step===3) c.clearRect(201,60,19,9);
}

function fragments(front) {
  const shards=document.createElement('div');
  shards.hidden=true;
  shards.className='shards roleCard';
  const rim=[[0,0],[31,0],[63,0],[100,0],[100,30],[100,61],[100,100],[74,100],[33,100],[0,100],[0,69],[0,25]];
  const pieces=rim.map(([x,y],i)=>{
    const [u,v]=rim[(i+1)%rim.length],piece=front.firstElementChild.cloneNode(true);
    // The runner is already outside the frame. Only the empty card breaks.
    piece.querySelector('canvas').remove();
    piece.style.clipPath='polygon(50% 43%,'+x+'% '+y+'%,'+u+'% '+v+'%)';
    shards.append(piece);
    return {piece,dx:(x+u-100)*1.7,dy:(y+v-86)*1.35,spin:(i%2?-1:1)*(65+i*8)};
  });
  front.after(shards);
  return t=>{
    shards.hidden=false;
    const f=clamp(t/.68),fly=1-(1-f)**2;
    shards.style.opacity=1-clamp((f-.34)/.65);
    for(const {piece,dx,dy,spin} of pieces) {
      piece.style.transform='translate('+dx*fly+'%,'+(dy*fly+f*f*38)+'%) rotate('+spin*f+'deg) scale('+(1-.58*f)+')';
    }
  };
}

export function showPowerReveal(card,art,heartRow,tone,motion,sprint) {
  const dialog=document.getElementById('powerReveal');
  const stage=dialog.querySelector('.powerStage'),tip=dialog.querySelector('p'),skip=dialog.querySelector('button');
  function face(name,lives) {
    const canvas=document.createElement('canvas');
    const frame=roleCard(canvas,name,true);
    frame.inert=true;
    heartRow(frame.querySelector('.lifePreview'),lives);
    stage.append(frame);
    return {canvas,frame};
  }
  const {canvas:gym,frame:back}=face('璐姐',5);
  const {canvas:lu,frame:front}=face('路飞',3);
  lu.width=256;lu.height=240;
  front.classList.add('beforePunch');
  back.classList.add('afterPunch');
  const scatter=fragments(front);
  const start=performance.now();
  // Measure the settled grid. This reveal replaces its usual entrance.
  for (const a of card.closest('#card').getAnimations()) if (a.animationName==='arrive') a.finish();
  card.style.opacity='0';
  let raf,phase,pose=-1;
  const finish=()=>dialog.close();
  dialog.onclick=finish;
  dialog.onclose=()=>{
    cancelAnimationFrame(raf);
    card.style.opacity='';
    stage.replaceChildren();
    dialog.onclick=dialog.onclose=null;
  };
  dialog.showModal();
  const exit=1.72, impact=2.39;
  let elapsed=0,last=start;
  function paint(now) {
    if (!dialog.open) return;
    const still=motion.matches;
    // Going into the background must not skip over the punch.
    elapsed+=clamp((now-last)/100)*.1;
    last=now;
    if (elapsed>=(still?2.1:4.12)) return finish();
    const t=still?3.52:elapsed,hit=t-impact;
    const next=t<exit?'lift':t<2.18?'exit':hit<0?'windup':hit<.61?'punch':'gym';
    if (phase!==next) {
      phase=dialog.dataset.phase=next;
      tip.textContent=phase==='gym'?'已解锁璐姐！':phase==='lift'?'哑铃集齐啦！':'';
      skip.textContent=phase==='gym'?(sprint?'竞速外可切换形态':'返回选角'):'跳过';
      if (phase==='punch') {
        tone(135,38,.24,0,'sawtooth',.2);
        tone(940,170,.15,.025,'triangle',.12);
      }
      if (phase==='gym') [523,659,784,1047].forEach((n,i)=>tone(n,n,.19,i*.08,'triangle',.13));
    }
    const slide=1-ease(t/.25)+clamp((t-3.87)/.25)**2;
    const shake=hit<0 && hit>-.21?Math.sin(hit*90)*4:0;
    if (slide) {
      const from=card.getBoundingClientRect();
      const dx=from.left+from.width/2-stage.offsetLeft-stage.offsetWidth/2;
      const dy=from.top+from.height/2-stage.offsetTop-stage.offsetHeight/2;
      const zoom=from.width/stage.offsetWidth;
      stage.style.transform='translate('+dx*slide+'px,'+dy*slide+'px) scale('+(1+(zoom-1)*slide)+')';
    } else stage.style.transform='translateX('+shake+'px)';
    dialog.style.setProperty('--scrim',String(1-slide));
    front.hidden=hit>=0;
    back.hidden=hit<0;
    if (phase==='lift') {
      const step=[0,1,2,3,3,2,1,0][Math.floor(Math.max(0,t-.16)/.065)%8];
      if (pose!==step) {
        press(lu,art['dumbbell-lift'],step);
        if (step===3) tone(230,580,.11,0,'triangle',.1);
        pose=step;
      }
    } else if (phase==='exit') {
      const run=(t-exit)/.46,c=lu.getContext('2d');
      c.clearRect(0,0,256,240);
      c.drawImage(art['home-lufei'],Math.floor(run*9)%8*192,0,192,176,32,64,192,176);
      lu.style.transform='translateX('+Math.round(run*(dialog.clientWidth+lu.clientWidth)*.55)+'px)';
      lu.style.opacity=1-clamp((run-.83)/.17);
    } else lu.hidden=true;
    if (hit>=0) {
      if (hit<.72) scatter(hit);
      else stage.querySelector('.shards').hidden=true;
      const strength=ease(hit/.12)*(1-ease((hit-.24)/.45));
      const width=Math.round(160*gym.clientWidth/gym.clientHeight);
      if (gym.width!==width || gym.height!==160) {gym.width=width;gym.height=160;}
      drawGymCard(gym,art,still?1.8:hit+.48,strength);
    }
    raf=requestAnimationFrame(paint);
  }
  paint(start);
}
