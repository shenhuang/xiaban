import {runningLine,trackTop} from './lane.js?v=night71';
import {drawRiver,drawRiverTrack} from './scenery.js?v=night124';
import {drawBarrier} from './chase.js?v=night74';
import {lessonGesture} from './gestures.js?v=night120';
import {newHound,stepHound,pressHound,releaseHound,houndNear,houndReady,
  houndHazard,houndSpacing,chargeStart,fullCharge,biteRange,jumpHeight,leapSeconds,rollSeconds,pivotSeconds} from './hound-game.js?v=night126';

export const houndImages=['hound','home-chen','chase-hurt','chicken','embankment','track'];
const {sin,cos,PI,round,min,max,floor}=Math;
const navy='#15143c',paper='#fff9dc',mint='#83ffe0',gold='#ffd352',pink='#ff8e98';
const jumpCue=.69;
const unit=x=>max(0,min(1,x)),arc=x=>4*x*(1-x);
function box(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function panel(c,x,y,w,h,color,k=2) {
  box(c,x+k,y,w-2*k,h,color);
  box(c,x,y+k,w,h-2*k,color);
}
function text(c,value,x,y,size,color,limit) {
  c.font=round(size)+'px Arcade,"PingFang SC",sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=color;c.fillText(value,round(x),round(y),limit);
}
function spark(c,x,y,k,color) {
  box(c,x-2*k,y,5*k,k,color);
  box(c,x,y-2*k,k,5*k,color);
}
function shadow(c,x,y,u) {
  box(c,x-u*.36,y-u*.03,u*.72,max(2,u*.07),'#260d3588');
  box(c,x-u*.24,y-u*.056,u*.48,max(3,u*.088),'#32143966');
}
function cheer(c,x,y,w,size,value,color) {
  const width=round(size*(value.length+1)),h=round(size*1.64);
  x=max(width*.5+3,min(w-width*.5-3,x));
  panel(c,x-width/2-2,y-h-2,width+4,h+4,navy);
  panel(c,x-width/2,y-h,width,h,color);
  box(c,x-4,y,8,5,navy);
  box(c,x-2,y-1,4,4,color);
  text(c,value,x+1,y-h/2,size,navy,width-6);
}

// Three different spectators share a ground position. The outer two move
// aside for Chen and close in behind him, leaving a single low obstacle.
function crowd(c,x,y,u,part,t) {
  const scale=u/64;
  c.save();
  c.translate(round(x),round(y));c.scale(scale,scale);
  const colors=['#66f4dd','#f677a2','#ffc954'];
  for (const i of [-1,1,0]) {
    const h=i===0?0:4;
    const a=i*(14+part*10);
    c.save();c.translate(a,h-6);
    const b=(l,r,w,k,color)=>box(c,l,r,w,k,color);
    b(-10,-14,20,13,navy);b(-8,-3,6,8,navy);b(2,-3,6,8,navy);
    b(-7,-12,14,8,colors[i+1]);b(-5,-3,3,6,'#5167c5');b(3,-3,3,6,'#5167c5');
    const wave=round(1.5*sin(t*8+i*3));
    b(-11,-26,22,13,navy);b(-8,-29,16,18,navy);
    b(-8,-22,16,8,'#ffbd8a');b(-5,-15,10,3,'#ffbd8a');
    b(-6,-21,2,4,navy);b(3,-21,2,4,navy);b(-2,-16,4,2,'#ad3d63');
    b(-8,-26,16,4,colors[i+1]);b(-10,-24,8,3,colors[i+1]);
    b(7,-16+wave,6,9,navy);b(8,-14+wave,4,4,'#ffbd8a');
    b(-5,-10,8,3,paper);
    c.restore();
  }
  c.restore();
}
function meal(c,art,x,y,u,t,throwing) {
  const size=round(u*.56);
  c.save();c.translate(round(x),round(y));
  if (throwing) c.rotate(throwing*PI*2);
  c.drawImage(art.chicken,64*(floor(t*8)%4),0,64,64,-size/2,-size/2,size,size);
  c.restore();
}
function hazard(c,art,kind,x,line,u,t,eta,chen,part) {
  if (kind==='barrier') return drawBarrier(c,x,line,u,t);
  if (kind==='crowd') return crowd(c,x,line,u,part,t);
  if (eta>1.54) return;
  const p=unit((1.54-eta)/1.10);
  const throwX=chen-u*.26;
  const y=line-u*(.27+(1-p)*.41+arc(p)*.83);
  const left=throwX*(1-p)+x*p;
  if (p<1) spark(c,left+u*.22,y-u*.23,max(1,round(u*.026)),gold);
  meal(c,art,left,y,u,t,p<1?p:0);
}
function drawChen(c,art,x,y,u,s,hop,cut,part,t) {
  const caught=s.result==='win';
  const turn=sin(PI*cut);
  const air=caught?0:hop;
  const height=round(1.15*u),width=round(height*192/176);
  const stride=floor(t*(caught?10:15))%8;
  const col=caught?stride:air>.25?0:stride;
  shadow(c,x,y,u);
  c.save();
  c.translate(round(x),round(y-air*u));
  if (turn>.35) c.scale(-1,1);
  if (part) c.rotate(.27*part);
  c.drawImage(art[caught?'chase-hurt':'home-chen'],col*192,0,192,176,-round(width/2),-round(height*165/176),width,height);
  c.restore();
}
function houndPose(s,reduced) {
  const flight=unit(s.age/leapSeconds),roll=unit(s.age/rollSeconds);
  const a=s.age;
  if (s.result==='win') return [0,.15,5];
  switch (s.mode) {
    case 'jump': return [jumpHeight(a),reduced?0:.38*(a-.43),1];
    case 'fly': return [.44*arc(flight),reduced?0:.5*(flight-.5),0];
    case 'roll': return [.36*arc((roll*2)%1),reduced?0:roll*4*PI,4];
    case 'bump': return [.26*arc(unit(a/.48)),reduced?0:-.49*sin(a/.75*PI),5];
    case 'eat': return [0,.24+.08*sin(22*a),5];
  }
  return [0,0,floor(s.road*22)%12];
}
function drawDog(c,art,s,x,line,u,t,reduced) {
  const [air,angle,col]=houndPose(s,reduced);
  const k=u/103,face=round(116*k),high=round(76*k);
  const won=s.result==='win',charge=s.held?s.charge/fullCharge:0;
  const jaw=won?0:s.mode==='fly'||houndReady(s)?4:round(2+2*sin(t*15));
  const y=line-air*u;
  shadow(c,x,line,u);
  const burst=s.close>0 || s.mode==='fly';
  if (!reduced && burst) {
    for (let i=0;i<6;i++) {
      const r=((t*3.8+i*.27)%1);
      box(c,x-u*(.4+r*.46),y-u*(.13+i*.08),u*(.18+.24*r),max(1,k*2),i%2?mint:gold);
    }
  }
  c.save();
  c.translate(round(x),round(y-33*k+charge*5*k));
  c.rotate(angle+charge*.09);
  c.drawImage(art.hound,116*col,jaw*76,116,76,-round(face*.5),-round(38*k),face,high);
  c.restore();
  if (s.mode==='eat') meal(c,art,x+.35*u,line-.20*u,u*.65,t,0);
  if (won || s.mode==='bump' || s.mode==='roll') {
    for (let i=0;i<4;i++) {
      const a=i*PI/2+(reduced?0:t*4);
      spark(c,x+u*(.4+.26*cos(a)),y-u*(.51+.21*sin(a)),max(1,round(k*2)),i%2?paper:gold);
    }
  }
}
export function houndPrompt(s) {
  if (s.result) return s.result==='win'?'咬住啦！':'小陈跑了！';
  if (s.mode==='fly') return '飞扑！';
  if (s.mode==='roll' || s.mode==='bump' || s.mode==='eat') return s.feedback;
  if (s.turn) return '小心变向！';
  if (s.mode==='jump') return s.flash?s.feedback:'跳！';
  if (s.at-s.road<=jumpCue) return '轻点跳！';
  if (houndReady(s)) return '松手！';
  if (s.held) return houndNear(s)?'按住蓄力':s.gap>biteRange?'还太远！':'小心障碍！';
  if (houndNear(s)) return '按住蓄力';
  if (s.flash) return s.feedback;
  const kind=houndHazard(s);
  if (s.at-s.road<1.6) return kind==='chicken'?'别吃鸡腿！':kind==='barrier'?'前方路障':'前方人群';
  return s.gap<=biteRange?'等机会！':'追到 '+biteRange+' 米内';
}
function controls(c,s,w,h,line,u,demo) {
  const ready=houndReady(s),near=houndNear(s);
  const size=demo?max(10,min(h*.092,w*.05)):min(30,max(14,min(h*.05,w*.055)));
  const span=round(min(w*.93,16.7*size)),height=round(size*(demo?1.86:2.28));
  const x=round((w-span)/2),y=round(min(h-height-3,line+(h-line-height)*.5));
  const cue=houndPrompt(s);
  const color=ready?gold:s.mode==='roll'||s.mode==='bump'||s.mode==='eat'||s.turn?pink:mint;
  panel(c,x-2,y-2,span+4,height+4,navy);
  panel(c,x,y,span,height,color);
  panel(c,x+2,y+2,span-4,height-4,'#18234b');
  const div=round(x+span*.40);
  box(c,div,y+4,2,height-8,'#435680');
  const middle=y+height*(demo?.44:.42);
  text(c,(s.result==='win'?'0.0':s.gap.toFixed(1))+' 米',x+span*.2,middle,size,near?gold:paper,span*.34);
  text(c,cue,x+span*.7,middle,size,color,span*.55);
  const ratio=1-unit((s.gap-biteRange)/(8.2-biteRange));
  const left=round(x+size*.5),bottom=y+height-(demo?5:round(size*.5));
  const bw=round(span*.34),bh=demo?2:max(3,round(size*.2));
  box(c,left,bottom,bw,bh,'#56648d');
  box(c,left,bottom,round(bw*(s.result==='win'?1:ratio)),bh,near?gold:mint);
  if (s.held) {
    box(c,div+6,bottom,span*.6-12,bh,'#56648d');
    box(c,div+6,bottom,(span*.6-12)*s.charge/fullCharge,bh,ready?gold:mint);
  }
}
function draw(c,art,s,w,h,reduced,demo,gesture) {
  c.save();
  c.imageSmoothingEnabled=false;
  const u=min(w*.216,h*(demo?.26:.205),218),floorY=round(h*(demo?.735:.723));
  const line=runningLine(floorY,u),top=trackTop(h,line);
  const t=s.time+s.after,eta=s.at-s.road,kind=houndHazard(s);
  const speed=min(w*.55,max(u*2.74,w*.42));
  const scroll=s.road*speed;
  drawRiver(c,art.ferry,w,top+1,t,s.road*34,u);
  drawRiverTrack(c,art,'shanghai',w,top,h-top,round(min(u*.6,h*.11)),scroll*.68,scroll);
  const anchor=max(.69*u,w*.18);
  const cut=s.turn?1-s.turn/pivotSeconds:0;
  const room=w*.80-anchor-.80*u;
  const chen=anchor+.80*u+room*s.gap/8.2;
  const x=anchor+eta*speed;
  const pass=(x-chen)/speed;
  const hop=!s.hit && kind==='barrier'?arc(unit(.5-pass/.91))*.93:0;
  const crowdPass=!s.hit && kind==='crowd'?arc(unit(.5-pass/.86)):0;
  const cx=chen+(reduced?0:.35*u*sin(cut*2*PI));
  drawChen(c,art,cx,line,u,s,hop,cut,crowdPass,t);
  if (s.index) {
    const prev=eta-houndSpacing(s),last=houndHazard({...s,index:s.index-1});
    if (prev*speed+anchor>-u && !(last==='chicken' && s.mode==='eat'))
      hazard(c,art,last,anchor+prev*speed,line,u,t,prev,cx,0);
  }
  if (x<w+u || kind==='chicken') hazard(c,art,kind,x,line,u,t,eta,cx,crowdPass);
  let dog=anchor;
  const contact=chen-.58*u;
  if (s.mode==='fly') {
    const reach=s.hit?contact-anchor:min((contact-anchor)*.85,u*(.48+s.launch*.98));
    dog+=reach*unit(s.age/leapSeconds);
  } else if (s.mode==='roll') {
    dog+=min((contact-anchor)*.85,u*(.48+s.launch*.98))*(1-unit(s.age/rollSeconds));
  }
  drawDog(c,art,s,dog,line,u,t,reduced);
  const ready=houndReady(s),jump=s.mode==='run' && eta<=jumpCue;
  if (!demo) {
    const size=min(29,max(14,min(w*.046,h*.05)));
    const talk=s.result==='win'?'松口啊！':s.turn?'嘿！':kind==='chicken' && eta>1.08 && eta<1.87?'吃鸡腿？':'';
    if (talk) cheer(c,cx,line-u*(1.2+hop),w,size,talk,paper);
    if (jump || ready || houndNear(s) && s.mode==='run' && !s.held)
      cheer(c,anchor,line-.88*u,w,size,jump?'跳！':ready?'松手！':'按住',ready?gold:mint);
  }
  controls(c,s,w,h,line,u,demo);
  if (gesture) {
    const scale=min(h/133,w/224);
    c.translate(w-scale*320,0);c.scale(scale,scale);
    lessonGesture(c,gesture[0],gesture[1],reduced);
  }
  c.restore();
}

export function drawHoundGame(ctx,art,s,w,h,reduced) {
  draw(ctx,art,s,w,h,reduced,false);
}

// Replay a self-contained successful chase, or the exact same course with
// an early pounce. Seeking a poster must never advance the player's race.
export const houndLessons=[
  {title:'跳路障',tip:'靠近路障时轻点跳过，落地前就能拉近距离。'},
  {title:'躲鸡腿',tip:'跳过小陈丢的鸡腿。贪吃会停下，越追越远。'},
  {title:'穿人群',tip:'轻点跳过人群。小陈突然变向时先别扑。'},
  {title:'咬裤腿',tip:'追到 3.2 米内按住蓄力，看到「松手！」就飞扑。'},
  {title:'扑空',tip:'离得太远或没蓄满就扑，会滚两圈。60 秒内越快咬到越好。'}
];
const clips=[
  [0,2.39],[3.22,2.32],[6.26,2.09],[7.94,2.61],[0,2.34]
];
const jumps=[[2.02,2.12],[5.14,5.24],[8.03,8.13],[9.76,10.54]];
const fail=[[1.08,1.80]];
let preview;
export function drawHoundDemo(ctx,art,t,w,h,reduced,lesson=0) {
  const [start,key]=clips[lesson] || clips[0];
  const target=round((start+(reduced?key:t%5))*120);
  const inputs=lesson===4?fail:jumps;
  if (!preview || preview.inputs!==inputs || preview.frame>target)
    preview={frame:0,state:newHound(123),inputs};
  const s=preview.state;
  for (;preview.frame<target;preview.frame++) {
    for (const [down,up] of inputs) {
      if (preview.frame===round(down*120)) pressHound(s);
      if (preview.frame===round(up*120)) releaseHound(s);
    }
    stepHound(s,1/120);
  }
  let gesture;
  for (const [down,up] of inputs) {
    const age=target/120-down;
    if (age<0 || target/120>up+.55) continue;
    gesture=up-down<chargeStart?['轻点',age]:target/120<up?['按住',age]:['松手',target/120-up];
  }
  draw(ctx,art,s,w,h,reduced,true,gesture);
}
