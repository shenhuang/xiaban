// One illustrative loop per gesture. Draw the real costumes and scenery from
// the current run, without changing the live race or playing sounds.
import {lessonGesture} from './gestures.js?v=night120';
import {swimDemo} from './swim-lesson.js?v=night120';
import {drawTetheredBuddy} from './companion.js?v=night100';
import {spritePrefix} from './assets.js?v=night75';
import {foeArt} from './sea-assets.js?v=night100';
import {beachLight} from './tide.js?v=night99';
import {runningLine,trackTop} from './lane.js?v=night71';
import {drawRiver,roseRail} from './scenery.js?v=night102';
import {drawStadium} from './stadium.js?v=night74';
import {drawPlayland} from './playland.js?v=night74';
import {drawCoast} from './coast.js?v=night72';
import {drawSnowHall} from './snow-hall.js?v=night74';
import {drawBoarder} from './boarder-art.js?v=night97';
import {drawRail} from './snow-park.js?v=night100';
import {selfKind} from './self-runner.js?v=night101';
import {drawSeal} from './seal-art.js?v=night55';
import {drawDiver} from './diver-art.js?v=night56';
import {swimPose} from './challenge.js?v=night99';
import {drawCouple} from './couple.js?v=night71';
import {drawBarrier} from './chase.js?v=night74';
import {drawHurdle} from './hurdles.js?v=night31';
import {drawDrink} from './drinks.js?v=night32';

import {sportsDemo} from './lesson-sports.js?v=night120';
import {landDemo,landScroll} from './lesson-land.js?v=night120';
import {seaDemo,seaScroll,seaMagicWet} from './lesson-sea.js?v=night120';
import {runDemo,runScroll} from './lesson-run.js?v=night120';

const w=320,h=136,floor=113,u=48,x=111,line=runningLine(floor,u);
const phase=t=>Math.max(0,Math.min(1,t));
const arc=p=>4*p*(1-p);
const ease=p=>p*p*(3-2*p);
const runSpeed=146,railSpeed=106;
// Travel is measured in foreground pixels. Only the distant scenery lags.
function backdrop(c,s,art,wet,night,px,t) {
  const {scene}=s,step=w*.27,scroll=px/step;
  c.save();
  if (s.board) drawSnowHall(c,w,h,floor,44,t,scroll,step);
  else if (scene==='stadium') drawStadium(c,w,h,line,scroll,step,t,s.course.duel?.seed);
  else if (scene==='playland') drawPlayland(c,w,h,wet?floor:line,u,t,wet?px/(u*.87):scroll,wet,step,x);
  else if (scene==='beach') drawCoast(c,w,h,floor,u,t,scroll,wet,step,night==null?beachLight(s):{night:Number(night)});
  else {
    const top=trackTop(h,line),snow=scene==='christmas',love=scene==='romance';
    // Pan within the current district without advancing the route.
    const extra=92;
    c.save();
    c.translate(-Math.round(extra*(1-Math.exp(-px/1200))),0);
    drawRiver(c,art.ferry,w+extra,top+1,t,s.meters,u,s.course.target===null,scene==='tokyo',
      s.course.target,scene==='festival',snow,t,love?{menu:true,qixi:s.qixi,show:0,elapsed:0}:null);
    c.restore();
    const tile=(img,top,height,offset)=>{
      const span=Math.max(1,Math.round(img.width*height/img.height));
      for(let left=-Math.round(offset)%span;left<w;left+=span) c.drawImage(img,left,top,span,height);
    };
    const rail=snow?art['xmas-embankment']:love?roseRail(art.embankment):art.embankment;
    tile(rail,top-17,18,scroll*u*.68);
    tile(snow?art['xmas-track']:art.track,top,h-top,px);
  }
  c.fillStyle='#16144038';
  c.fillRect(0,0,w,h);
  c.restore();
}

function arrow(c,left,top,up) {
  c.save();
  c.translate(Math.round(left),Math.round(top));
  c.scale(1,up?1:-1);
  for (const pad of [2,0]) {
    c.fillStyle=pad?'#212041':'#ffe55d';
    c.fillRect(-3-pad,-2,6+pad*2,12+pad);
    for (let i=0;i<5;i++) c.fillRect(-2*i-1-pad,2*i-10-pad,4*i+2+2*pad,2+2*pad);
  }
  c.restore();
}
// Share poses between the input lessons and individual rule scenes.
function drawActor(c,s,art,t,x,y=floor,{jump=-1,wet=false,charge=0,strike,hover=false,sit=false,buddy=true,swimSpeed=0}={}) {
  const r=s.runner,prefix=s.chase?'chen-':spritePrefix(r,s.scene);
  if (r.seal) return drawSeal(c,art['seal-faces'],x,y,u,t,{wet,jump,charge,hurt:sit});
  if (r.diver) return drawDiver(c,x,y,u,t,{wet,avatar:art['bao-avatar'],jump:jump>=0,seated:sit,swimSpeed});
  if (wet) return c.drawImage(art[r.mermaid?'mermaid-swim':'surf-swim'],Math.floor(t*10)%8*256,0,256,176,...swimPose(x,y,u,x,1));
  if (strike!=null) return c.drawImage(art[prefix+'punch'],Math.min(5,Math.floor(strike*6))*256,240,256,240,x-48,y-85,96,90);
  if (hover) return c.drawImage(art['flight-flight'],Math.floor(t*9)%4*256,0,256,176,x-40,y-52,80,55);
  if (sit) return c.drawImage(art[r.surf?'surf-sit':prefix+'cry'],Math.floor(t*6)%4*192,0,192,176,x-29,y-48,58,53);
  const col=jump<0?Math.floor(t*10)%8:jump<.36?8:jump<.63?9:10;
  const size=r.power?60:u;
  c.drawImage(art[prefix+'jogger'],col*192,0,192,176,x-size*.6,y-size*1.05+2,size*1.2,size*1.1);
  if (r.duo && buddy) drawTetheredBuddy(c,art,{runner:r,time:t,leap:jump},x,y,col,-1,u,1);
}
function swimmer(c,s,art,t) {
  const p=t%3.4,up=p<1.7;
  const y=119-61*ease(phase((up?p:3.4-p)/1.42));
  drawActor(c,s,art,t,x,y,{wet:true,swimSpeed:up?1:-1});
  arrow(c,x+68,y-u/2,up);
  return up?'按住':'松手';
}
function spinClock(t) {
  return t-Math.floor(t/3.5)*.33-Math.min(.33,Math.max(0,t%3.5-1.96));
}
function snow(c,s,art,photo,id,t,clock) {
  const kind=selfKind(s.runner.id),size=44;
  let y=line,pose='ride',turns=0,trick=0,gold=0,cue='';
  if (id==='rail') {
    const p=t%3.8,first=phase((p-.4)/1.08),second=phase((p-2.46)/1.15);
    const riding=p>=1.48 && p<=2.46;
    const height=16*(first-second)+41*(arc(first)+arc(second));
    y-=height;
    pose=riding?'rail':height>0?'air':'ride';
    const left=x+(1.38-p)*railSpeed;
    drawRail(c,left,line-16,128,16,size,0,riding,p>=2.34 && p<=2.56);
    if (p>=2.46 && p<2.87) gold=1;
    if (p>=.4 && p<.91 || p>=2.46 && p<2.97) cue='轻点';
    else if (riding) cue='滑行';
  } else {
    const p=t%3.5;
    // Slow down the release window so the halo and the freeze are readable.
    const jump=phase((p-.38)/1.26)*.55+phase((p-2.29)/.83)*.45;
    turns=3*phase((p-.38)/1.47);
    y-=46*arc(jump);
    if (y<line) pose='air';
    if (p>=.38 && p<1.7) cue='按住';
    if (p>=1.7 && p<2.28) {
      cue='松手！';
      c.beginPath();c.arc(x,y-size*.53,size*.67,0,Math.PI*2);
      c.lineWidth=6;c.strokeStyle='#322145';c.stroke();
      c.lineWidth=3;c.strokeStyle=kind==='bag'?'#baffff':kind==='heli'?'#ff8e42':'#ffe644';c.stroke();
    }
    if (p>=1.96 && p<2.6) trick=1;
  }
  drawBoarder(c,art.ziwei,x,y,size,clock,{kind,photo,pose,turns,air:(line-y)/size,trick,gold});
  return cue;
}

function prop(c,s,art,target,left,base,t) {
  if (target==='hurdle') return drawHurdle(c,left,base,u);
  if (target==='barrier') return drawBarrier(c,left,base,u,t);
  if (target==='couple') return drawCouple(c,left,base,u,t,true);
  if (target==='well') return c.drawImage(art.well,left-23,base-36,46,46);
  const sprite=art[foeArt(s.scene,target)];
  if (!sprite) return;
  const frame=s.scene==='playland'?0:Math.floor(t*9)%4;
  c.drawImage(sprite,frame*64,0,64,64,Math.round(left)-17,Math.round(base)-32,34,34);
}

function runner(c,s,art,{id,target},t) {
  const p=t%3.2;
  const charge=id==='charge',hover=id==='hover',punch=id==='punch';
  const start=charge?1.26:.76;
  const hold=hover?Math.min(.82,Math.max(0,p-1.44)):0;
  const jump=punch?0:phase((p-start-hold)/1.36);
  const y=floor-50*arc(jump);
  const strike=punch && p>=1.05 && p<1.65;
  const floating=hover && p>=1.44 && p<2.26;
  const heroX=charge?64+168*jump:x;
  const crawl=target==='crab'?25:0;
  const left=x+(runSpeed+crawl)*(1.44-p);
  c.fillStyle='#27173972';c.fillRect(heroX-18,line-1,36,4);
  if (charge) {
    const amount=phase((p-.28)/.98)*.84;
    if (p<start) {
      for (let i=1;i<=12;i++) {
        const q=i/12;
        c.fillStyle=i===12?'#ffe85c':'#fff9e3';
        c.fillRect(Math.round(heroX+200*amount*q),Math.round(line-60*amount*arc(q))-2,4,4);
      }
    }
    if (target) prop(c,s,art,target,148+crawl*(1.94-p),line,t);
    drawSeal(c,art['seal-faces'],heroX,y,u,t,{charge:p<start?amount:0,jump:jump>0 && jump<1?jump:-1});
    return p<.28?'':p<start?'按住':p<1.86?'松手':'';
  }
  if (target) {
    const hit=punch && p>=1.26 && target!=='couple',travel=hit?p-1.26:0;
    prop(c,s,art,target,left+travel*330,line-travel*270,t);
  } else if (!punch && s.scene==='stadium' && (s.course.energy || s.course.sport) && p<1.38) {
    drawDrink(c,s.course.energy?'energy':'sport',left,45,33,t);
  }
  drawActor(c,s,art,t,x,y,{jump:y===floor?-1:jump,hover:floating,strike:strike?(p-1.05)/.6:null});
  if (hover && p>=start && p<2.83) return p<2.26?'按住':'松手';
  return (punch?strike:p>=start && p<1.29)?'轻点':'';
}

// Let the animation speak for itself when a counter, a pickup or the
// moving track already shows the action. Keep the explanation below it.
const signs=new Map([
  ['安全通过','check'],['避开了','check'],['补一心','+1'],['扣一心','-1'],['扣两心','-2'],
  ['加速','fast'],['减速','slow'],['准备',''],['靠近',''],['跳过去',''],['滑行',''],
  ['拾取',''],['得分',''],['定格',''],['倒计时',''],['计时中','']
]);
function symbol(label) {
  return /^(轻点|按住|松手)/.test(label)?label.slice(0,2):signs.get(label);
}
export const lessonCaption=label=>symbol(label)===undefined?label:'';
function badge(c,art,kind,age,still) {
  if (kind==='轻点'||kind==='按住'||kind==='松手') return lessonGesture(c,kind,age,still);
  c.save();
  c.translate(291,21);
  c.fillStyle='#091337de';c.fillRect(-23,-14,46,28);
  if (kind==='check') {
    c.strokeStyle='#74ffca';c.lineWidth=4;
    c.beginPath();c.moveTo(-10,-1);c.lineTo(-3,6);c.lineTo(10,-7);c.stroke();
  } else if (kind==='fast'||kind==='slow') {
    const fast=kind==='fast';
    c.strokeStyle=fast?'#7effe4':'#ff908d';c.lineWidth=3;
    for (let i=-1;i<=1;i++) {
      const x=i*10;
      c.beginPath();c.moveTo(x-3,-7);c.lineTo(x+3,0);c.lineTo(x-3,7);c.stroke();
    }
    if (!fast) {c.beginPath();c.moveTo(-14,10);c.lineTo(14,-10);c.stroke();}
  } else {
    c.drawImage(art.heart,2,-9,18,18);
    c.fillStyle=kind[0]==='+'?'#7effe4':'#ff908d';
    c.font='16px Arcade, sans-serif';
    c.textAlign='right';c.textBaseline='middle';
    c.fillText(kind,0,1);
  }
  c.restore();
}
export function makeDemo(canvas,s,art,photo,lesson) {
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  c.imageSmoothingEnabled=false;
  const {group,key}=lesson;
  if (s.swimmer) return (t,poster)=>swimDemo(c,art['surf-avatar'],s.swimmer,key||lesson.id,t,poster);
  const wet=lesson.id==='swim' || !!lesson.wet;
  const scene={land:landDemo,sea:seaDemo,run:runDemo}[group];
  const travel={land:landScroll,sea:seaScroll,run:runScroll}[group];
  let last,begin;
  return (t,poster)=>{
    const background=(px,time)=>backdrop(c,s,art,key==='seaMagic'?seaMagicWet(t):wet,lesson.night,px,time);
    c.save();
    let cue;
    if (group==='sports') cue=sportsDemo(c,s,art,photo,key,t,background);
    else {
      const clock=lesson.id==='spin'?spinClock(t):t;
      const px=travel?travel(s,key,t):lesson.id==='swim'?t*95:s.board?clock*railSpeed:lesson.id==='charge'?0:t*runSpeed;
      background(px,clock);
      if (scene) cue=scene(c,s,art,key,t,(x,y,opts)=>drawActor(c,s,art,t,x,y,opts));
      else if (lesson.id==='swim') cue=swimmer(c,s,art,t);
      else if (s.board) cue=snow(c,s,art,photo,lesson.id,t,clock);
      else cue=runner(c,s,art,lesson,t);
    }
    c.restore();
    const kind=symbol(cue);
    if (kind!==last || t<begin) {last=kind;begin=t;}
    if (kind) badge(c,art,kind,t-begin,poster);
    return cue;
  };
}
