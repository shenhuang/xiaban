import {drawNatatorium,drawPoolSurface} from './natatorium.js?v=night103';
import {drawButterfly} from './butterfly-art.js?v=night103';
import {pickerBack} from './picker-header.js?v=night71';
import {swimCourse} from './swim.js?v=night103';

const {sin,cos,PI,round,min,max,floor}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const navy='#10183c',gold='#ffdd53',mint='#80ffef',white='#fffdf0',red='#ff7868';
const pad=n=>String(n).padStart(2,'0');
export const swimKey=b=>(b.version===2?'swim-best-v2-':'swim-best-')+b.target;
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
          <p><b>跳发</b> 枪响后轻点出发</p>
          <p><b>换气</b> 轻点换气，黄区保速</p>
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

const kickCycle=p=>p*(5.2-1.2*p)%1;

// Water particles move in lane coordinates so the wake always points aft.
// The two surface fans follow hand entry and the push past the hips.
function spray(c,u,dy,pose,p,t,cycle,intensity) {
  const kick=pose==='kick',fly=pose==='fly'||pose==='breath'||pose==='glide';
  const sink=pose==='choke'||pose==='false',push=pose==='turn';
  const pixel=max(1,round(u/64));
  const fleck=(x,y,len,color,h=1)=>box(c,x*u,y*u,len*u,pixel*h,color);
  if (kick||fly) {
    const length=kick?2.8:1.7,depth=kick?dy:0;
    for (let i=0;i<(kick?65:40);i++) {
      const q=(t*(1.6+i%5*.22)+i*.618)%1;
      const trail=kick?-.36:i%4?-.28:.48;
      const x=trail-length*q*(.43+.57*intensity);
      const wave=kick?.075*sin(2*PI*(cycle-q*1.4)):.014*sin(i*4+t*14);
      const v=depth+wave+sin(i*7)*(.05+.15*q)-q*(kick?.2:.04);
      if (v<-.04) continue;
      const len=(.023+.19*intensity*(i%5)/4)*(1-q);
      fleck(x,v,len,i%2?'#f2ffffc4':'#acffffb5',1+i%2);
      if (i%3===1) fleck(x-.04,v+.028,.024,'#66f8ffb8');
    }
    if (kick) {
      // Every downbeat sheds a curved trail of bubbles at the soles.
      // Sample the previous kick angles along the trail, so it unrolls
      // behind the swimmer instead of moving up and down as one piece.
      for (let i=0;i<44;i++) {
        const q=(t*2.85+i*.618)%1,s=p-q*.24;
        if (s<0) continue;
        const wave=sin(2*PI*(kickCycle(s)-.62));
        const v=dy+wave*.205*(1-.58*q)+sin(i*3.5)*(.032+.085*q)-q*.12;
        if (v<0) continue;
        const x=-.45-q*(.8+1.24*intensity);
        fleck(x,v,.065*(1-q),'#77efffcf',3);
        fleck(x,v,.042*(1-q),'#f3ffff',1.45);
        if (i%4===0) fleck(x-.16,v-.05,.17*(1-q),'#d1ffffed',1.25);
      }
    } else {
      for (let i=0;i<24;i++) {
        const q=(t*2.4+i*.382)%1;
        const y=-.01-.13*(1-q)*Math.abs(sin(i*5+cycle*PI*2));
        fleck(-.35-q*1.26,y,.13*(1-q),'#d5ffffcc',2);
      }
    }
  }
  if (sink||push) for (let i=0;i<20;i++) {
    const q=(t*(.85+i%4*.18)+i*.618)%1;
    const v=dy+.15+sin(i*7+t*4)*.14-q*.46;
    if (v>0) fleck(.15-q*.22+sin(i*2.7)*.25,v,.012+.02*(i%2),'#d9ffffcf',1+i%2);
  }
  if (fly||sink||push||kick&&(p<.25||p>.8)) {
    for (let i=0;i<34;i++) {
      const entry=i%2===0;
      const q=fly?(cycle+(entry?.025:.52)+1-i%7*.016)%1*2.45:(t*2.7+i*.381)%1;
      if (q>=1) continue;
      const amount=kick?max(0,1-p*4,p*5-4):1;
      const x=(entry?.65:-.3)+q*(entry?.34-i%6*.16:-.37-i%7*.1)+sin(i*23)*.09;
      const v=-4*q*(1-q)*(.09+.24*(1+i%5)/5)*amount;
      fleck(x,v,.016+.01*(i%4),i%3?'#eaffff':'#90f7ff',1+i%2);
      fleck(x,.022*sin(i*33+t*4),.07,'#eeffffb8',2);
    }
  }
}
export function poolPortrait(avatar) {
  const canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=176;
  drawButterfly(canvas.getContext('2d'),avatar,126,169,156,'block',.45,.1,true);
  return canvas;
}
function swimmer(c,avatar,x,line,u,dir,dy,pose,p,t,reduced,left=0,right=c.canvas.width,cycle=p,intensity=1) {
  c.save();
  c.translate(round(x),line);
  c.scale(dir,1);
  if (!reduced) {
    c.save();
    c.beginPath();
    c.rect((left-x)*dir,-u,(right-left)*dir,3*u);
    c.clip();
    spray(c,u,dy,pose,p,t,cycle,intensity);
    c.restore();
  }
  drawButterfly(c,avatar,0,u*dy,u,pose,pose==='kick'?cycle:p,t,reduced,0,cycle);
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

// The wide view covers a longer stretch of water. Keep the wall stationary
// through the turn, including the frame where the swimmer changes direction.
function frame(b,w,u,ppm,reduced) {
  let {phase:pose,p,lengths,stroke:cycle}=b;
  const intensity=clamp(b.speed/5.4);
  if (pose==='block'||pose==='set'||pose==='start'||pose==='false') {
    const x=w*.28;
    if (pose==='false') return {origin:x,x:x+u*(-.09+1.08*ease(p*1.6)),dir:1,dy:-.76+1.21*ease(p*1.85),pose,p};
    return {origin:x,x,dir:1,dy:-.36,pose:pose==='start'?'set':pose,p};
  }
  const end=pose==='turn'||pose==='finish';
  if (end) lengths--;
  let dir=lengths%2?-1:1;
  const m=b.meters-lengths*b.poolLength,span=ppm*b.poolLength;
  const final=(lengths+1)*b.poolLength===b.target;
  let path=m*ppm+u*(.56-1.28*ease(m/b.poolLength)),dy=0,surge=0;
  if (pose==='dive') {
    path=m*ppm+u*(-.18+.74*p);
    dy=-.77+1.01*p-1.96*p*(1-p);
  } else if (pose==='kick') {
    cycle=kickCycle(p);
    const pulse=sin(2*PI*(cycle-.62));
    dy=(lengths?.20:.24)*(1-p)+.47*sin(PI*p)-.084*pulse*sin(PI*p);
    surge=.115*u*pulse*intensity*ease(p*9)*ease((1-p)*6);
  } else if (pose==='wall'||pose==='turn') {
    // Reach with both hands, tuck and plant the feet where the rings meet.
    if (pose==='wall' && p<.34) {
      const q=p/.34;
      path=span-u*(.72+.76*(1-q)**2);
      cycle+=(1-cycle)*ease(q);
      pose='glide';
      p=q;
    } else {
      p=pose==='turn'?.60+.40*ease(p):p<.62?.5*ease((p-.34)/.28):.50+.10*ease((p-.62)/.38);
      pose='turn';
      path=span-u*(p<.5?.72-.92*p:.26+.60*(p-.5));
      dy=.20*p;
    }
  } else {
    if (!final) path+=(2*ppm-.76*u)*ease((m-42)/6);
    if (pose==='choke') dy=.55*sin(PI*p)+.025*sin(PI*p*8);
    else if (pose==='finish'||b.target-b.meters<1.5) {
      pose='glide';
      p=1-clamp((b.target-b.meters)/1.5);
    } else {
      const q=b.breathCycle;
      pose=q!=null&&q>0?'breath':'fly';
      p=pose==='breath'?.18+(q-.18)*ease((b.clock-b.resultAt)/.09):cycle;
      // Accelerate on the pull, then carry the recovery into a second beat.
      const pulse=sin(2*PI*(cycle-.41))+.42*sin(4*PI*(cycle-.48));
      surge=.085*u*pulse*intensity*ease((m-5)/3)*ease((47.9-m)/2);
    }
  }
  if (reduced) surge=0;
  const stop=.81*w-span,focus=w*(.40+.20*ease((m-9)/32));
  const pan=min((lengths?.19:.28)*w,max(stop,focus-path-.42*surge));
  const camera=pan+(stop-pan)*ease((m-(final?48:46))/2);
  const origin=dir===1?camera:w-camera-span;
  const x=dir===1?camera+path+surge:w-camera-path-surge;
  if (pose==='turn' && p>=.5) dir=-dir;
  return {origin,x,dir,dy,pose,p,cycle,intensity};
}
function oxygen(c,b,x,y,w) {
  const h=round(w*.10),left=round(x-w/2),top=round(y-h/2);
  const a=b.goldStart,z=b.goldEnd,n=b.oxygen;
  const tint=n>z?red:n>=a?gold:mint;
  box(c,left-3,top-3,w+6,h+6,navy);
  box(c,left,top,w,h,'#20406a');
  box(c,left+w*a,top,w*(z-a),h,'#c39132');
  if (z<1) box(c,left+w*z,top,w*(1-z),h,'#b34857');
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
function wallCue(c,b,w,h,line,u,x,demo) {
  const center=(b.wallStart+b.wallEnd)/2,early=b.p<b.wallReady;
  const good=b.p>=b.wallStart && b.p<=b.wallEnd;
  const y=line+u*.09;
  const r=demo?min(14,w*.08,h*.108):min(w*.077,h*.104,64);
  const d=max(2,round(r*.145)),size=min(30,max(17,r*.68));
  const moving=r*(1+1.96*(center-b.p));
  const color=good?gold:early?'#bedafc':mint;
  ring(c,x,y,r,navy,d+5);
  ring(c,x,y,r,gold,d+1);
  ring(c,x,y,moving,navy,d+3);
  ring(c,x,y,moving,good?white:color,d);
  if (!demo) {
    const text=b.held?'松手准备蹬壁':good?'蹬壁！':'两圈重合时按下';
    words(c,text,w/2,min(h*.866,line+u*.82),size,color,w*.86);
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
    return hint(phase==='false'?'重新上台':b.held?(go?'先松手，再点一下':'先松手，等枪响'):go?'轻点跳发':'枪响后点一下',color);
  }
  if (phase==='finish') return words(c,'触壁完赛！',center,top,size*1.4,gold);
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
    if (phase!=='breath') {
      const label=b.oxygen>b.goldEnd?'快换气！':b.oxygen>=b.goldStart?'换气！':'氧气';
      words(c,label,bx,y-size*1.38,size*.91,b.oxygen>b.goldEnd?red:b.oxygen>=b.goldStart?gold:white);
      if (!b.breaths && !b.chokes && b.lengths===0) hint('轻点换气，黄区保速',gold);
    }
  }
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
  const {phase,p,lengths,clock}=b;
  const line=round(h*.58),u=min(w*.255,h*.264,260),ppm=reduced?max(u*.45,w*.07):max(u*.88,w*.15);
  const f=frame(b,w,u,ppm,reduced);
  const wall=phase==='wall',turn=phase==='turn';
  const close=wall?ease(p/.52):turn?1-ease(p*.57):phase==='kick'&&lengths?1-ease(.57+p*3):0;
  const zoom=reduced?1:1+.62*close;
  // Scale the entire hall around the outside edge of the wall. The HUD
  // and the fixed aiming ring stay at their native, constant pixel sizes.
  const atLeft=wall?lengths%2===1:lengths%2===0;
  const edge=atLeft?0:w;
  const anchor=edge===0?f.origin:f.origin+b.poolLength*ppm;
  c.save();
  c.imageSmoothingEnabled=false;
  c.save();
  c.translate(edge,line);
  c.scale(zoom,zoom);
  c.translate(-edge,-line);
  drawNatatorium(c,w,h,line,u,f.origin,ppm,clock,reduced);
  swimmer(c,avatar,f.x,line,u,f.dir,f.dy,f.pose,f.p,clock,reduced,f.origin,f.origin+b.poolLength*ppm,f.cycle,f.intensity);
  drawPoolSurface(c,w,h,line,u,f.origin,ppm,clock,reduced);
  c.restore();
  if (wall && b.wallTap===null) wallCue(c,b,w,h,line,u*zoom,edge+(anchor-edge)*zoom,demo);
  else if (demo) {
    if (phase==='fly'||phase==='breath') oxygen(c,b,f.x,line-.73*u,72);
  } else prompt(c,b,w,h,line,u,f.x,reduced);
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
    label=t<1?'等枪响':t<1.42?'轻点':'';
  } else if (id==='breath') {
    const p=clamp((t-1.55)/.45);
    stage(t<1.55||p===1?'fly':'breath',t<1.55||p===1?t%1:p,15+t*4);
    b.oxygen=t<1.55?t*.50:p===1?(t-2)*.50:.775*(1-p);
    label=t<1.55?'自动游':t<1.98?'轻点换气':'';
  } else {
    const p=clamp((t-.5)/1.2);
    if (t<.5) stage('fly',t,46+t*4);
    else if (p<1) stage('wall',p,50-2*(1-p)**2);
    else {
      b.lengths=1;
      if (t<2.18) stage('turn',(t-1.7)/.48,50);
      else stage('kick',(t-2.18)/1.45,50+(t-2.18)*6);
    }
    label=t<.5?'':p<.62?'等两圈重合':t<1.72?'轻点':'';
  }
  b.stroke=(t*1.45)%1;
  b.breathCycle=id==='breath'&&t>=1.55&&t<1.89?b.stroke:null;
  b.resultAt=-1;
  b.speed=5;
  drawSwim(c,w,h,avatar,b,false,true);
  return label;
}
