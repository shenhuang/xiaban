import {drawNatatorium,drawPoolSurface} from './natatorium.js?v=night102';
import {drawButterfly} from './butterfly-art.js?v=night102';
import {pickerBack} from './picker-header.js?v=night71';
import {swimCourse} from './swim.js?v=night102';

const {sin,cos,PI,round,min,max,floor}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const navy='#10183c',gold='#ffdd53',mint='#80ffef',white='#fffdf0',red='#ff7868';
const pad=n=>String(n).padStart(2,'0');
export const swimKey=course=>'swim-best-'+course.target;
export function swimTime(seconds) {
  const n=round(seconds*100);
  return pad(floor(n/6000))+':'+pad(floor(n/100)%60)+'.'+pad(n%100);
}

export function createSwimPicker(done) {
  const modal=document.createElement('dialog');
  modal.id='swimPicker';
  modal.setAttribute('aria-labelledby','swimTitle');
  const levels=['easy','medium','hard'].map(swimCourse);
  modal.innerHTML=`
    <div class="chase-panel choicePanel">
      <header><h2 id="swimTitle">蝶泳</h2></header>
      <div id="swimOptions">
        <div role="group" aria-label="游泳难度">${levels.map(c=>`
          <button type="button" class="choiceTile" data-level="${c.level}">${c.name}
            <b>${c.target} 米</b><small>${c.target/50} 趟</small>
          </button>`).join('')}</div>
        <div id="swimTips">
          <p><b>跳发</b> 枪响后按住游泳</p>
          <p><b>换气</b> 氧气条进黄区就松手</p>
          <p><b>蹬壁</b> 两圈重合再按下</p>
        </div>
      </div>
      <button type="button" class="action" id="swimSave"><span>确认模式</span></button>
    </div>`;
  document.body.append(modal);
  const buttons=modal.querySelectorAll('[data-level]');
  let choice;
  function select(level) {
    choice=levels.find(c=>c.level===level);
    for (const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.level===level));
  }
  function close(value) {modal.close();done(value);}
  pickerBack(modal.querySelector('h2'),'swimBack',()=>close());
  for (const b of buttons) b.onclick=()=>select(b.dataset.level);
  modal.querySelector('#swimSave').onclick=()=>close(choice);
  modal.onkeydown=e=>e.stopPropagation();
  modal.oncancel=e=>{e.preventDefault();close();};
  return {open(course){
    select(course.level);
    modal.showModal();
    modal.querySelector('#swimOptions').scrollTop=0;
  }};
}

// Sound follows each action once. The game's effects bus owns volume and pause.
export function swimSound(kind,b,tone,sweep) {
  if (kind==='set') tone(495,495,.16,0,'sine',.12);
  if (kind==='start') {
    sweep(4800,540,.25,0,.002,.33);
    tone(235,54,.23,0,'triangle',.2);
    tone(1130,1100,.23,.018,'square',.045);
  }
  if (kind==='stroke' || kind==='kick' || kind==='false' || kind==='choke') {
    const d=kind==='false'?.47:0,light=kind==='stroke';
    sweep(1500,370,.34,d,.013,light?.08:.22);
    sweep(390,2400,.36,d+.04,.055,light?.035:.11);
    if (!light) for(let i=0;i<6;i++) {
      const f=330+i*95%240;
      tone(f,f*1.72,.075,d+.09+i*.056,'sine',.055);
    }
  }
  if (kind==='false' || kind==='choke') tone(261,78,.35,0,'triangle',.12);
  if (kind==='breath') sweep(560,3200,.32,0,.11,.105);
  if (kind==='wall') {
    tone(660,660,.14,0,'sine',.13);
    tone(880,880,.13,.13,'sine',.13);
  }
  if (kind==='turn') tone(178,65,.16,0,'triangle',.17);
  if (kind==='tap' || kind==='breath' || kind==='dive') {
    if (b.result==='PERFECT') {
      for(const [i,f] of (kind==='breath'?[988,1318]:[784,988,1175,1568]).entries())
        tone(f,f,.18,.04+i*.05,'sine',.085);
    } else if (kind==='tap') tone(640,440,.14,0,'triangle',.09);
  }
}

function box(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)));
}
function words(c,text,x,y,size,color=white,limit) {
  c.font=round(size)+'px Arcade, sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  c.lineJoin='round';
  c.lineWidth=max(3,round(size*.18));
  c.strokeStyle=navy;
  c.fillStyle=color;
  c.strokeText(text,round(x),round(y+1),limit);
  c.fillText(text,round(x),round(y),limit);
}

// Local x is always forward. Short white fans mark hand entry, long submerged
// bubbles stream back from the cap and feet through the dolphin kicks.
function spray(c,u,y,pose,p,t) {
  const kick=pose==='kick',stroke=pose==='fly'||pose==='breath';
  const sink=pose==='choke'||pose==='false',push=pose==='turn';
  const pixel=max(1,round(u/56));
  const dot=(x,v,k,color)=>box(c,x*u,v*u,pixel*k,pixel*(k>2?1.6:k),color);
  if (kick || sink || stroke || push) {
    for (let i=0;i<(kick?36:sink?14:9);i++) {
      const q=(t*(.85+i%4*.18)+i*.618)%1;
      const x=sink?.28-q*.22+sin(i*2.7)*.16:
        (i%3===0?.39:-.45)-q*(kick?1.45:.68);
      const v=y/u+(sink?-.16:0)+sin(i*7+t*4)*.11-q*(sink?.44:.18);
      if (v<0) continue;
      dot(x,v,1+i%3,i%2?'#e3ffffc9':'#8ffcffb8');
      if (i%3===2) dot(x+.014,v+.01,1,'#47bbeb');
    }
  }
  if (stroke || sink || push || kick && (p<.36||p>.82)) {
    const amount=kick?max(0,1-p*3,p*5-4):sink||push?1:.54+.46*cos(p*4*PI);
    for (let i=0;i<22;i++) {
      const q=(t*2.7+i*.381)%1;
      const x=(i%3===0?.51:-.44)+q*(i%3===0?.21:-.45)+sin(i*23)*.09;
      const v=-4*q*(1-q)*(.04+.21*amount)*(1+i%4)/4;
      dot(x,v,i%3+1,i%2?'#eaffff':'#b7ffffc9');
      dot(x,.018+sin(i*33+t*4)*.018,3,'#eeffffbb');
    }
  }
}
export function poolPortrait(avatar) {
  const canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=176;
  drawButterfly(canvas.getContext('2d'),avatar,126,169,156,'block',.45,.1,true);
  return canvas;
}
function swimmer(c,avatar,x,line,u,dir,dy,pose,p,t,reduced,left=0,right=c.canvas.width) {
  c.save();
  c.translate(round(x),line);
  c.scale(dir,1);
  drawButterfly(c,avatar,0,u*dy,u,pose,pose==='kick'?(p*3.5)%1:p,t,reduced,0);
  if (!reduced) {
    // Bubbles and spray stop at the two walls.
    c.beginPath();
    c.rect((left-x)*dir,-u,(right-left)*dir,3*u);
    c.clip();
    spray(c,u,u*dy,pose,p,t);
  }
  c.restore();
}
export function drawPoolPreview(c,w,h,avatar,t,reduced,show=true,style='map') {
  const home=style==='home',report=style==='report';
  const line=round(h*(home?.69:.62)),u=min(w*(home?.272:.36),h*(home?.224:report?.62:.46));
  const ppm=max(.39*u,.06*w),left=-ppm*22;
  if (reduced) t=.36;
  drawNatatorium(c,w,h,line,u,left,ppm,t,reduced);
  if (show) {
    const breath=report || floor(t)%4===3;
    swimmer(c,avatar,w*(home?.215:.45),line,u,1,0,breath?'breath':'fly',report?.4:t%1,t,reduced);
  }
  drawPoolSurface(c,w,h,line,u,left,ppm,t,reduced);
}

// Hold the camera still at either wall while the swimmer turns, then let
// the swimmer move across the lane before the camera follows again.
function frame(b,w,u,ppm) {
  let {phase:pose,p,lengths}=b;
  const t=b.clock;
  if (pose==='block' || pose==='set' || pose==='start' || pose==='false') {
    const x=w*.28;
    if (pose==='false') return {origin:x,x:x+u*(-.09+1.08*ease(p*1.6)),dir:1,dy:-.76+1.21*ease(p*1.85),pose,p};
    return {origin:x,x,dir:1,dy:-.36,pose:pose==='start'?'set':pose,p};
  }
  const end=pose==='turn'||pose==='finish';
  if (end) lengths--;
  let dir=lengths%2?-1:1;
  const m=b.meters-lengths*b.poolLength,span=ppm*b.poolLength;
  let path=m*ppm+u*(.56-1.28*ease(m/b.poolLength)),dy=0;
  if (pose==='dive') {
    path=m*ppm+u*(-.18+.74*p);
    dy=-.77+1.01*p-1.96*p*(1-p);
  } else if (pose==='kick') {
    dy=(lengths?.20:.24)*(1-p)+.36*sin(PI*p)+.026*sin(p*7*PI);
  } else if (pose==='turn') {
    path=span-u*(p<.5?.72-.92*p:.26+.60*(p-.5));
    dy=.20*p;
  } else if (pose==='choke') dy=.55*sin(PI*p)+.025*sin(PI*p*8);
  else if (pose==='wall'||pose==='finish'||b.target-b.meters<.75) pose='reach';
  else if (pose==='drift') p=t%1;
  const camera=end?w*.84-span:min((lengths?.16:.28)*w,max(w*.84-span,w*(.4+.2*ease((m-9)/32))-path));
  const origin=dir===1?camera:w-camera-span;
  const x=dir===1?camera+path:w-camera-path;
  if (pose==='turn' && p>=.5) dir=-dir;
  return {origin,x,dir,dy,pose,p};
}

function oxygen(c,b,x,y,w) {
  const h=round(w*.10),left=round(x-w/2),top=round(y-h/2);
  const a=b.goldStart,z=b.goldEnd,n=b.oxygen;
  const tint=n>z?red:n>=a?gold:mint;
  box(c,left-3,top-3,w+6,h+6,navy);
  box(c,left,top,w,h,'#20406a');
  box(c,left+w*a,top,w*(z-a),h,'#c39132');
  box(c,left+w*z,top,w*(1-z),h,'#b34857');
  if (n>0) {
    box(c,left,top,w*min(n,a),h,mint);
    if(n>a) box(c,left+w*a,top,w*(min(z,n)-a),h,gold);
    if(n>z) box(c,left+w*z,top,w*(n-z),h,red);
  }
  box(c,left,top,w,h*.23,'#ffffff59');
  box(c,left+w*a-1,top-1,2,h+2,gold);
  box(c,left+w*z-1,top-1,2,h+2,navy);
  box(c,left+n*w-2,top-5,4,h+10,navy);
  box(c,left+n*w-1,top-4,2,h+8,white);
  for (let i=0;i<3;i++) box(c,left+n*w-4+i,top-10+i*2,8-i*2,2,tint);
}
function ring(c,x,y,r,color,d) {
  // Pixel-stepped circles keep the target crisp even at a low pixel ratio.
  const size=max(1,round(r/15));
  for (let i=0;i<112;i++) {
    const a=2*PI*i/112;
    box(c,x+round(cos(a)*r/size)*size-d/2,y+round(sin(a)*r/size)*size-d/2,d,d,color);
  }
}
function wallCue(c,b,w,h,line,u,demo) {
  const center=(b.wallStart+b.wallEnd)/2,early=b.p<b.wallReady;
  const good=b.p>=b.wallStart && b.p<=b.wallEnd;
  const x=w*.5,y=demo?h*.34:line-u*.58;
  const r=demo?14:min(w*.084,h*.084,50),size=demo?12:min(30,max(17,r*.68));
  const target=r*max(.42,1+1.35*(center-b.p));
  const color=good?gold:early?'#bedafc':mint;
  ring(c,x,y,r,navy,10);ring(c,x,y,r,gold,6);
  ring(c,x,y,target,navy,7);ring(c,x,y,target,color,4);
  if (!demo) {
    const label=b.held?'松手':early?'准备':'按下';
    words(c,label,x,y,size*.85,color);
    words(c,b.held?'松手准备蹬壁':good?'蹬壁！':'两圈重合时按下',x,line+u*.69,size,color,w*.86);
  }
}

function prompt(c,b,w,h,line,u,x,reduced) {
  const phase=b.phase,center=w/2;
  const size=min(36,max(19,min(w,h)*.057));
  const top=max(h*.29,88),bottom=h<460?h*.865:line+min(h*.255,u*1.04);
  const hint=(text,color=white)=>words(c,text,center,bottom,size*.85,color,w*.91);
  if (phase==='block' || phase==='set' || phase==='start' || phase==='false') {
    const go=phase==='start';
    if (go && b.time<.13 && !reduced) box(c,0,0,w,h,'#fffbd44a');
    const label=go?'出发！':phase==='false'?'抢跳！':phase==='set'?'各就位':'准备';
    const color=go?mint:phase==='false'?red:gold;
    const tx=w*.7;
    if (phase!=='false') for (let i=-1;i<=1;i++) {
      const d=round(size*.63),left=tx+i*d*1.6-d*.5,y=line-u*.57-size*2.06;
      box(c,left-3,y-3,d+6,d+6,navy);
      box(c,left,y,d,d,phase==='block'?'#5475a3':color);
      box(c,left+2,y+2,d-4,d*.26,'#ffffff96');
    }
    words(c,label,tx,line-u*.58,size*1.5,color,w*.47);
    return hint(phase==='false'?'重新上台':b.held?(go?'先松手，再按住':'先松手，等枪响'):go?'按住跳发':'枪响再按住',color);
  }
  if (phase==='finish') return words(c,'触壁完赛！',center,top,size*1.4,gold);
  if (phase==='wall' && b.wallTap===null) return wallCue(c,b,w,h,line,u,false);
  if (phase==='choke') {
    words(c,'呛水了！',center,top,size*1.14,red);
    if (h>440) hint('缓一缓，重新加速');
    return;
  }
  if (phase==='fly'||phase==='drift'||phase==='breath') {
    const bar=min(w*.34,max(88,u*1.08));
    const bx=max(bar*.55,min(w-bar*.55,x));
    const y=line-u*.72;
    oxygen(c,b,bx,y,bar);
    if (phase==='drift') words(c,'按住游泳',bx,y-size*1.5,size,mint);
    else if (phase==='fly') {
      const label=b.oxygen>b.goldEnd?'快换气！':b.oxygen>=b.goldStart?'松手！':'氧气';
      words(c,label,bx,y-size*1.38,size*.91,b.oxygen>b.goldEnd?red:b.oxygen>=b.goldStart?gold:white);
      if (!b.breaths && !b.chokes && b.lengths===0) hint('进黄区松手换气',gold);
    }
  }
  if (phase==='kick') hint('海豚腿',mint);
  const age=b.clock-b.resultAt;
  if (b.result && (age<.86 || phase==='turn' || phase==='wall')) {
    const name={start:'跳发',breath:'换气',wall:'蹬壁'}[b.resultKind];
    const color=b.result==='PERFECT'?gold:b.result==='MISS'?red:mint;
    const ty=b.resultKind==='breath'||(h<620 && phase==='dive')?bottom:top;
    const label=phase==='breath' && b.result!=='PERFECT'?
      (b.spent<b.goldStart?'换气早了':'换气晚了'):name+' '+b.result;
    words(c,label,center,ty,size*1.16,color,w*.88);
  }
}

export function drawSwim(c,w,h,avatar,b,reduced,demo=false) {
  const line=round(h*.58),u=min(w*.335,h*.31,300),ppm=max(u*.39,w*.07);
  const {origin,x,dir,dy,pose,p}=frame(b,w,u,ppm);
  c.save();
  c.imageSmoothingEnabled=false;
  drawNatatorium(c,w,h,line,u,origin,ppm,b.clock,reduced);
  swimmer(c,avatar,x,line,u,dir,dy,pose,p,b.clock,reduced,origin,origin+b.poolLength*ppm);
  drawPoolSurface(c,w,h,line,u,origin,ppm,b.clock,reduced);
  if (demo) {
    if (b.phase==='wall' && b.wallTap===null) wallCue(c,b,w,h,line,u,true);
    if (pose==='fly'||pose==='breath') oxygen(c,b,x,line-.73*u,72);
  } else prompt(c,b,w,h,line,u,x,reduced);
  c.restore();
}

// The teaching loops are illustrations, not copies of the live timeline.
export function swimDemo(c,w,h,avatar,state,id,elapsed) {
  const b={...state,lengths:0,clock:elapsed,meters:0,wallTap:null};
  const t=elapsed%3,stage=(phase,p,meters)=>Object.assign(b,{phase,p,meters});
  let label;
  if (id==='dive') {
    const p=clamp((t-1)/.68);
    if (t<1) stage('set',t,0);
    else if (p<1) stage('dive',p,4.75*p);
    else stage('kick',(t-1.68)/1.45,4.75+(t-1.68)*5);
    label=t<1?'等枪响':'按住';
  } else if (id==='breath') {
    const p=clamp((t-1.55)/.45);
    stage(t<1.55||p===1?'fly':'breath',t<1.55||p===1?t%1:p,15+t*4);
    b.oxygen=t<1.55?.3+t*.36:p===1?(t-2)*.36:.86*(1-p);
    label=t<1.55||t>=1.85?'按住':'松手';
  } else {
    const p=clamp((t-.5)/1.2);
    if (t<.5) stage('fly',t,46+t*4);
    else if (p<1) stage('wall',p,50-2*(1-p)**2);
    else {
      b.lengths=1;
      if (t<2.18) stage('turn',(t-1.7)/.48,50);
      else stage('kick',(t-2.18)/1.45,50+(t-2.18)*6);
    }
    label=t<.5?'按住':p<.62?'松手准备':'按下';
  }
  drawSwim(c,w,h,avatar,b,false,true);
  return label;
}
