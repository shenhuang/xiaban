import {poolFrame,kickCycle,diveContact} from './swim-camera.js?v=night119';
import {words,wallCue,breathCue,diveCue,gradeInk,approachCue} from './swim-qte.js?v=night119';
import {drawNatatorium,drawPoolSurface} from './natatorium.js?v=night118';
import {drawButterfly} from './butterfly-art.js?v=night118';
import {drawDolphin} from './dolphin.js?v=night119';
import {pickerBack} from './picker-header.js?v=night71';
import {poolLimits,swimCourse,diveAngle,breathTarget,swimTempo,newSwim,stepSwim,pressSwim,releaseSwim,swimEnd} from './swim.js?v=night119';

const {sin,PI,round,min,max,floor}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const navy='#10183c',gold='#ffdd53',mint='#80ffef',white='#fffdf0',red='#ff7868';
const pad=n=>String(n).padStart(2,'0');
export const swimKey=b=>(b.version?'swim-best-v'+b.version+'-':'swim-best-')+(b.target??'endless');
export function swimTime(seconds) {
  const n=round(seconds*100);
  return pad(floor(n/6000))+':'+pad(floor(n/100)%60)+'.'+pad(n%100);
}

export function createSwimPicker(done) {
  const modal=document.createElement('dialog');
  modal.id='swimPicker';
  modal.setAttribute('aria-labelledby','swimTitle');
  const {min:shortest,max:longest,step}=poolLimits;
  modal.innerHTML=`
    <div class="chase-panel choicePanel">
      <header><h2 id="swimTitle">蝶泳</h2></header>
      <div id="swimOptions">
        <div class="choiceGroup" role="group" aria-label="游泳距离">
          <button type="button" id="swimMinus"><span></span></button>
          <div>
            <output id="swimAmount" aria-label="游泳距离"></output><span id="swimUnit"> 米</span>
            <small><span id="swimLengths"></span> 趟 × ${step} 米</small>
            <small id="swimUnbounded">每趟 ${step} 米</small>
          </div>
          <button type="button" id="swimPlus"><span></span><small>无限</small></button>
        </div>
        <div id="swimTips">
          <p><b>跳发</b> 指针一次，红区轻点</p>
          <p><b>换气</b> 黄区准备，红区轻点</p>
          <p id="swimTurnTip"><b>蹬壁</b> 两圈重合再按下</p>
          <p id="swimFinishTip"><b>终点</b> 触壁停表</p>
          <p id="swimEndlessTip"><b>无限</b> 暂停可选触壁结束</p>
        </div>
      </div>
      <button type="button" class="action" id="swimSave"><span>确认模式</span></button>
    </div>`;
  document.body.append(modal);
  const minus=modal.querySelector('#swimMinus'),plus=modal.querySelector('#swimPlus');
  const amount=modal.querySelector('#swimAmount'),lengths=modal.querySelector('#swimLengths');
  const turn=modal.querySelector('#swimTurnTip'),finish=modal.querySelector('#swimFinishTip');
  let metres;
  function select(target) {
    metres=target;
    const endless=metres===null;
    amount.value=metres??'无限';
    modal.querySelector('#swimUnit').hidden=endless;
    lengths.textContent=endless?'':metres/step;
    lengths.parentElement.hidden=endless;
    modal.querySelector('#swimUnbounded').hidden=!endless;
    modal.querySelector('#swimEndlessTip').hidden=!endless;
    turn.hidden=metres===step;
    finish.hidden=!turn.hidden;
    // Disabling a focused button can send the next arrow key outside the dialog.
    if ((metres===shortest && document.activeElement===minus) ||
        (endless && document.activeElement===plus)) modal.focus();
    minus.disabled=metres===shortest;
    plus.disabled=endless;
    plus.querySelector('small').hidden=metres!==longest;
    minus.setAttribute('aria-label',endless?'选择 '+longest+' 米':'减少 '+step+' 米');
    plus.setAttribute('aria-label',metres===longest?'选择无限':'增加 '+step+' 米');
  }
  function close(value) {modal.close();done(value);}
  pickerBack(modal.querySelector('h2'),'swimBack',()=>close());
  minus.onclick=()=>select(metres===null?longest:metres-step);
  plus.onclick=()=>select(metres===longest?null:metres+step);
  modal.querySelector('#swimSave').onclick=()=>close(swimCourse(metres??'endless'));
  modal.onkeydown=e=>{
    e.stopPropagation();
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      (e.key==='ArrowLeft'?minus:plus).click();
    }
  };
  modal.oncancel=e=>{e.preventDefault();close();};
  return {open(course){
    select(course.target);
    modal.showModal();
    modal.querySelector('#swimOptions').scrollTop=0;
  }};
}

function box(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)));
}
// Water particles move in lane coordinates so the wake always points aft.
// The two surface fans follow hand entry and the push past the hips.
function spray(c,u,dy,pose,p,t,cycle,intensity,beats) {
  const kick=pose==='kick',fly=pose==='fly'||pose==='breath'||pose==='glide';
  const sink=pose==='choke'||pose==='false',push=pose==='turn',splash=pose==='splash';
  const pixel=max(1,round(u/64));
  const fleck=(x,y,len,color,h=1)=>box(c,x*u,y*u,len*u,pixel*h,color);
  if ((kick||fly)&&intensity>.1) {
    // A broken crest and a pair of bubbly jets follow the previous path
    // of the swimmer. The newest water stays at the heels while the
    // earlier beats unroll behind them, even when the camera pans.
    c.save();
    c.globalAlpha=intensity*(pose==='glide'?1-p:1);
    for(let i=0;i<58;i++) {
      const q=(i*.618+t*3.45)%1;
      const lag=q*(kick?.153:.275),s=p-lag;
      if(kick&&s<0)continue;
      const a=2*PI*((kick?kickCycle(s,beats):cycle-lag)-.62);
      const crest=kick?.56*(sin(PI*s)-sin(PI*p))+.21*sin(a):.046*sin(a*2);
      const x=-.39-(kick?2.45:1.98)*q*(.28+.72*intensity);
      const v=(kick?dy+.1*q:.015)+crest*(1-.25*q);
      const spread=(.035+q*.17)*sin(i*67);
      fleck(x,v+spread,.15*(1-q)+.05,'#73eaff9e',3);
      fleck(x,v+spread,.113*(1-q)+.017,'#f1fffe',1.25);
      if(i%3===0) fleck(x-.15,v+spread*1.7,.20*(1-q),'#c7ffffbe');
    }
    c.restore();
  }
  if (kick||fly) {
    c.globalAlpha=.12+.88*intensity;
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
    if (!kick) {
      for (let i=0;i<24;i++) {
        const q=(t*2.4+i*.382)%1;
        const y=-.01-.13*(1-q)*Math.abs(sin(i*5+cycle*PI*2));
        fleck(-.35-q*(.28+.98*intensity),y,.13*(1-q),'#d5ffffcc',2);
      }
    }
  }
  if (sink||push||splash) for (let i=0;i<20;i++) {
    const q=(t*(.85+i%4*.18)+i*.618)%1;
    const v=dy+.15+sin(i*7+t*4)*.14-q*.46;
    if (v>0) fleck(.15-q*.22+sin(i*2.7)*.25,v,.012+.02*(i%2),'#d9ffffcf',1+i%2);
  }
  if (splash) {
    // The belly hits all at once. A broad fan collapses into two ripples.
    for (let i=0;i<72;i++) {
      const q=(p-.006*(i%13))*(1.77+.11*(i%9));
      if (q<0||q>1) continue;
      const x=.19+(i%2?1:-1)*(.1+q*(.44+.13*(i%7)))+.09*sin(i*39);
      const y=-4*q*(1-q)*(.14+.072*(i%10));
      fleck(x,y,.038+.019*(i%5),i%3?'#edffff':'#77eaff',1+i%4);
    }
    for(let i=0;i<24;i++) {
      const x=.18+(i%2?1:-1)*p*(.95+.09*(i%8));
      fleck(x,.038*sin(i*13+p*8),.33*(1-p),'#ebffffca',2);
    }
  }
  if (fly||sink||push||kick&&(p<.25||p>.8)) {
    for (let i=0;i<34;i++) {
      const entry=i%2===0;
      const q=fly?(cycle+(entry?.025:.52)+1-i%7*.016)%1*2.45:(t*2.7+i*.381)%1;
      if (q>=1) continue;
      const amount=kick?max(0,1-p*4,p*5-4):fly?(.32+.68*intensity):1;
      const x=(entry?.65:-.3)+q*(entry?.11-i%6*.24:-.63-i%7*.14)+sin(i*23)*.09;
      const v=-4*q*(1-q)*(.09+.32*(1+i%5)/5)*amount;
      fleck(x,v,.027+.016*(i%4),i%3?'#eaffff':'#90f7ff',1+i%2);
      fleck(x,.022*sin(i*33+t*4),.07,'#eeffffb8',2);
    }
  }
}
// Follow the entry point from fingertips to heels. A flat entry fans
// out across the surface, a steep one throws up a narrow plume.
function entrySpray(c,b,f) {
  const {x,u,line,dy,pitch}=f;
  const shallow=b.angle<diveAngle(.5);
  const spread=shallow?1.25:.56;
  const height=(shallow?.32:.62)*(1.28-b.drive);
  const front=clamp(.5-dy/Math.max(.18,sin(pitch)));
  const t=b.phase==='kick'?1+b.phaseTime*2:b.p;
  const contact=diveContact(b);
  const amount=ease((t-contact)/min(.14,1-contact))*(1-ease((t-1)*6));
  if(!amount)return;
  for(let i=0;i<38;i++) {
    const q=(t*3+i*.618)%1;
    const side=i%2?1:-1;
    const offset=(front-.5)*Math.cos(pitch)+q*(side*spread*(.35+(i%7)/10)-.54);
    const wave=4*q*(1-q)*height*(.25+i%9*.10);
    const d=max(1,round(u/66));
    box(c,x+u*offset,line-u*wave*amount,d*(2+i%3),d*(1+i%2),i%3?'#edffff':'#6adeff');
  }
}
export function poolPortrait(avatar) {
  const canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=176;
  drawButterfly(canvas.getContext('2d'),avatar,126,169,156,'block',.45,.1,true);
  return canvas;
}
function swimmer(c,avatar,x,line,u,dir,dy,pose,p,t,reduced,left=0,right=c.canvas.width,cycle=p,intensity=1,power=1,beats=4,underlay=null,pitch) {
  c.save();
  c.translate(x,line);
  c.scale(dir,1);
  if (!reduced) {
    c.save();
    c.beginPath();
    c.rect((left-x)*dir,-u,(right-left)*dir,3*u);
    c.clip();
    spray(c,u,dy,pose,p,t,cycle,intensity,beats);
    c.restore();
  }
  drawButterfly(c,avatar,0,u*dy,u,pose,p,t,reduced,0,cycle,power,underlay,pitch);
  c.restore();
}
export function drawPoolPreview(c,w,h,avatar,t,reduced,show=true,style='map',farEnd=false) {
  // The result card freezes the same grip as the end of the race.
  if (style==='report' && show) {
    const line=round(h*.43),u=min(.85*h,.68*w),dir=farEnd?1:-1,ppm=.4*u;
    const wall=round(w*.5+dir*.24*u),left=farEnd?wall-50*ppm:wall;
    drawNatatorium(c,w,h,line,u,left,ppm,t,true);
    swimmer(c,avatar,wall-dir*.72*u,line,u,dir,0,'hang',1,0,true);
    drawPoolSurface(c,w,h,line,u,left,ppm,t,true);
    return;
  }
  const report=style==='report';
  const line=round(h*.62),u=min(w*.36,h*(report?.62:.46));
  const ppm=max(.39*u,.06*w),left=-ppm*22;
  if (reduced) t=.36;
  drawNatatorium(c,w,h,line,u,left,ppm,t,reduced);
  if (show) {
    const breath=floor(t)%4===3;
    swimmer(c,avatar,w*.45,line,u,1,0,breath?'breath':'fly',t%1,t,reduced);
  }
  drawPoolSurface(c,w,h,line,u,left,ppm,t,reduced);
}

function prompt(c,b,w,h,f,reduced) {
  const {line,u}=f;
  const phase=b.phase,center=w/2;
  const size=min(36,max(19,min(w,h)*.057));
  const top=max(h*.29,88),bottom=h<460?h*.865:line+min(h*.255,u*1.27);
  const hint=(text,color=white)=>words(c,text,center,bottom,size*.85,color,w*.91);
  if (phase==='slip'||phase==='splash') {
    if (phase==='slip'||b.p<.58) words(c,'脚滑！',center,h<480?bottom:top,size*1.25,red);
    return;
  }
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
  if (phase==='finish') return words(c,'触壁完赛！',center,h<480?h*.90:h*.25,size*1.4,gold);
  if (phase==='choke') {
    words(c,'呛水了！',center,top,size*1.14,red);
    if (h>440) hint('缓一缓，重新加速');
    return;
  }
  if (phase==='fly'||phase==='drift'||phase==='breath') {
    breathCue(c,b,w,h,f,reduced,false);
    if (!b.breaths && !b.chokes && b.lengths===0) hint('进红区，轻点换气',white);
  }
  const age=b.clock-b.resultAt;
  if (b.result && (age<.86 || phase==='turn' || phase==='wall')) {
    const name={start:'跳发',breath:'换气',wall:'蹬壁'}[b.resultKind];
    const color=b.resultKind==='wall'?(b.result==='PERFECT'?gold:b.result==='MISS'?red:mint):gradeInk(b.result);
    const low=h<620 && (b.resultKind==='start'||b.resultKind==='wall');
    const ty=b.resultKind==='breath'||low?bottom:top;
    const label=b.resultKind==='breath' && (b.result==='GOOD'||b.version<7 && b.result==='GREAT')?
      (b.spent<b.goldStart?'换气早了':'换气晚了'):name+' '+b.result;
    const entry=b.resultKind==='start' && b.angle!=null && b.result==='GOOD';
    const pop=reduced?1:1+.33*sin(PI*clamp(age/.22));
    const feedback=entry?(b.angle<diveAngle(.5)?'入水太浅':'入水太深'):label;
    words(c,feedback,center,ty,size*1.16*pop,color,w*.88);
  }
}

// Water rebounds from the touch pad once, then small ripples carry
// away the wake while the swimmer catches his breath.
function finishWake(c,{wallX,line,u,dir},t) {
  const pixel=max(1,round(u/78));
  c.save();
  c.translate(wallX,line);
  c.scale(-dir,1);
  for(let i=0;i<30;i++) {
    const q=(t-.014*(i%8))*(1.86+.18*(i%7));
    if(q<0||q>=1) continue;
    const x=.07+q*(.34+.105*(i%9));
    const y=-4*q*(1-q)*(.045+.024*(i%6));
    box(c,i%3?'#dfffff':'#78e7ff',x*u,y*u,pixel*(2+i%3),pixel);
  }
  for(let i=0;i<4;i++) {
    const q=(t-i*.175)/1.21;
    if(q<0||q>=1) continue;
    c.globalAlpha=(1-q)**2;
    const x=u*(.12+1.43*q),y=.037*u*sin(i*2+3*q);
    box(c,'#91eeff',x,y,u*.27,pixel*2);
    box(c,white,x,y,u*.15,pixel);
    box(c,white,x+u*.19,y,u*.05,pixel);
  }
  c.restore();
}

export function drawSwim(c,w,h,avatar,b,reduced,demo=false,finishTime=0) {
  const {phase}=b,finish=phase==='finish';
  const clock=b.clock+(finish?finishTime:0);
  const f=poolFrame(b,w,h,reduced,finishTime);
  const {line,u,ppm,origin,zoom,wallX,wallY,targetX,targetY}=f;
  const wall=phase==='wall',turn=phase==='turn';
  c.save();
  c.imageSmoothingEnabled=false;
  c.save();
  if (zoom!==1) {
    c.translate(targetX,targetY);
    c.scale(zoom,zoom);
    c.translate(-wallX,-wallY);
  }
  drawNatatorium(c,w,h,line,u,origin,ppm,clock,reduced,f.rush);
  if (!reduced && f.pitch!=null && (phase==='dive'||b.phaseTime<.09)) entrySpray(c,b,f);
  const halo=!demo && b.flow>0?(ctx,v)=>drawDolphin(ctx,b,f,v,reduced):null;
  const motion=finish?finishTime:clock*swimTempo(b);
  swimmer(c,avatar,f.x,line,u,f.dir,f.dy,f.pose,f.p,motion,reduced,origin,origin+b.poolLength*ppm,f.cycle,f.intensity,f.power,f.beats,halo,f.pitch);
  drawPoolSurface(c,w,h,line,u,origin,ppm,clock,reduced);
  if (finish && !reduced && finishTime<1.75) finishWake(c,f,finishTime);
  c.restore();
  if (phase==='aim'||phase==='ready') diveCue(c,b,w,h,f,reduced,demo);
  if (phase==='approach') approachCue(c,b,w,h,f,reduced,demo,(b.lengths+1)*b.poolLength===swimEnd(b));
  if (wall||turn) wallCue(c,b,w,h,f,reduced,demo);
  if (demo) {
    if (phase==='fly'||phase==='breath') breathCue(c,b,w,h,f,reduced,true);
  } else if (!wall || b.wallTap!=null) prompt(c,b,w,h,f,reduced);
  c.restore();
}

// The teaching loops are illustrations, not copies of the live timeline.
export function swimDemo(c,w,h,avatar,state,id,elapsed) {
  if (state.version>=12 && id==='wall') {
    const b={...newSwim(swimCourse()),phase:'fly',meters:42,speed:4.05,flow:1,perfectFlow:true};
    for(let i=0;i<round(elapsed%5*120);i++) {
      if (b.phase==='wall' && b.wallTap===null && b.p>=(b.wallStart+b.wallEnd)/2) {
        pressSwim(b);
        releaseSwim(b);
      }
      stepSwim(b,1/120);
    }
    drawSwim(c,w,h,avatar,b,false,true);
    return b.phase==='approach'?'准备':b.phase==='wall'?'等两圈重合':b.phase==='turn'?'轻点':'';
  }
  if (state.version>=11 && (id==='dive'||id==='poolSlip')) {
    // Both demonstrations play the real, single-pass launch from the
    // same stance. Only the successful one receives a tap.
    const b=newSwim(swimCourse()),steps=round((elapsed%5)*120);
    for(let i=0;i<steps;i++) {
      if(id==='dive' && b.phase==='aim' && b.p>=.5-1e-9) {
        pressSwim(b);
        releaseSwim(b);
      }
      stepSwim(b,1/120);
    }
    drawSwim(c,w,h,avatar,b,false,true);
    if (b.phase==='ready') return '准备';
    if (id==='poolSlip') return b.phase==='aim'?'没点':b.phase==='fly'?'重新加速':'脚滑！';
    return b.phase==='aim'&&b.p<.38?'看红区':b.time<.36?'轻点跳发':'';
  }
  const b={...state,perfectFlow:true,flow:1,lengths:0,clock:elapsed,meters:0,wallTap:null};
  // Leave the pointer and the wall rings on their original clocks.
  const tempo=swimTempo(b),start=id==='dive'?1:id==='breath'?0:1.469;
  const loop=elapsed%(start+(3-start)/tempo);
  const t=loop<=start?loop:start+(loop-start)*tempo;
  const stage=(phase,p,meters)=>Object.assign(b,{phase,p,meters});
  let label;
  if (id==='dive') {
    const p=clamp((t-1)/.68);
    const aim=b.version>=6;
    if (aim) {
      b.angle=t<1?null:diveAngle(.5);
      b.drive=1;
      b.phaseTime=t-1.68;
    }
    if (t<1) stage(aim?'aim':'set',aim?.5*t:t,0);
    else if (p<1) stage('dive',p,4.75*p);
    else stage('kick',(t-1.68)/1.45,4.75+(t-1.68)*5);
    label=t<1?(aim?'看红区':'等枪响'):t<1.42?'轻点':'';
  } else if (id==='breath') {
    const p=clamp((t-1.55)/.45);
    stage(t<1.55||p===1?'fly':'breath',t<1.55||p===1?t%1:p,15+t*4);
    const aim=breathTarget(b)+.035;
    b.oxygen=t<1.55?aim*t/1.55:p===1?(t-2)*.50:aim*(1-p);
    label=t<1.55?(b.oxygen>=b.goldStart?'看红区':'自动游'):t<1.98?'轻点换气':'';
  } else {
    const p=clamp((t-.5)/1.2);
    if (t<.5) stage('fly',t,46+t*4);
    else if (p<.62) stage('wall',p,50-2*(1-p)**2);
    else {
      b.lengths=1;
      b.wallTap=.62;
      if (t<1.469) stage('turn',(t-1.244)/.225,50);
      else if (t<2.919) stage('kick',(t-1.469)/1.45,50+(t-1.469)*6);
      else stage('fly',0,50+(t-1.469)*6);
    }
    label=t<.5?'':p<.62?'等两圈重合':t<1.72?'轻点':'';
  }
  b.stroke=(t*1.45)%1;
  b.breathCycle=id==='breath'&&t>=1.55&&t<1.89?b.stroke:null;
  b.resultAt=b.wallTap==null?-1:elapsed-loop+1.244;
  b.result='PERFECT';b.held=false;
  b.speed=5*tempo;
  drawSwim(c,w,h,avatar,b,false,true);
  return label;
}
