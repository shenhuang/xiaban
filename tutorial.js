// One illustrative loop per gesture. Draw the real costumes and scenery from
// the current run, on a separate canvas with no simulation, input or sound.
import {swimDemo} from './swim-stage.js?v=night109';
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

import {sportsDemo} from './lesson-sports.js?v=night109';
import {landDemo} from './lesson-land.js?v=night104';
import {seaDemo} from './lesson-sea.js?v=night104';
import {runDemo} from './lesson-run.js?v=night104';

const w=320,h=136,floor=113,u=48,x=111,line=runningLine(floor,u);
const phase=t=>Math.max(0,Math.min(1,t));
const arc=p=>4*p*(1-p);
const ease=p=>p*p*(3-2*p);
function backdrop(c,s,art,wet,night) {
  const {scene}=s;
  if (s.board) drawSnowHall(c,w,h,floor,u,0,0);
  else if (scene==='stadium') drawStadium(c,w,h,line,0,0);
  else if (scene==='playland') drawPlayland(c,w,h,wet?floor:line,u,0,0,wet);
  else if (scene==='beach') drawCoast(c,w,h,floor,u,0,0,wet,w*.27,night==null?beachLight(s):{night:Number(night)});
  else {
    const top=trackTop(h,line),snow=scene==='christmas',love=scene==='romance';
    drawRiver(c,art.ferry,w,top+1,0,s.meters,u,s.course.target===null,scene==='tokyo',
      s.course.target,scene==='festival',snow,0,love?{menu:true,qixi:s.qixi}:null);
    const rail=snow?art['xmas-embankment']:love?roseRail(art.embankment):art.embankment;
    c.drawImage(rail,0,top-17,w,18);
    c.drawImage(snow?art['xmas-track']:art.track,0,top,w,h-top);
  }
  c.fillStyle='#16144038';
  c.fillRect(0,0,w,h);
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
function snow(c,s,art,photo,id,t) {
  const kind=selfKind(s.runner.id),size=44;
  let y=line,pose='ride',turns=0,trick=0,gold=0,cue='';
  if (id==='rail') {
    const p=t%3.8,first=phase((p-.4)/1.08),second=phase((p-2.46)/1.15);
    const riding=p>=1.48 && p<=2.46;
    const height=16*(first-second)+41*(arc(first)+arc(second));
    y-=height;
    pose=riding?'rail':height>0?'air':'ride';
    const left=x+(1.38-p)*106;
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
  drawBoarder(c,art.ziwei,x,y,size,t,{kind,photo,pose,turns,air:(line-y)/size,trick,gold});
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
  const left=x+146*((charge?1.26:1.44)-p);
  c.fillStyle='#27173972';c.fillRect(x-18,line-1,36,4);
  if (charge) {
    const amount=phase((p-.28)/.98)*.84;
    if (p<start) {
      for (let i=1;i<=12;i++) {
        const q=i/12;
        c.fillStyle=i===12?'#ffe85c':'#fff9e3';
        c.fillRect(Math.round(x+192*amount*q),Math.round(line-60*amount*arc(q))-2,4,4);
      }
    }
    if (target) prop(c,s,art,target,x+84-jump*168,line,t);
    drawSeal(c,art['seal-faces'],x,y,u,t,{charge:p<start?amount:0,jump:jump>0 && jump<1?jump:-1});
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

// Reuse a single still background throughout a lesson. No media downloads,
// hidden canvases running their own timers or changes to the race clock.
export function makeDemo(canvas,s,art,photo,lesson) {
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  c.imageSmoothingEnabled=false;
  const {group,key}=lesson;
  if (s.swimmer && !group) return t=>swimDemo(c,w,h,art['surf-avatar'],s.swimmer,lesson.id,t);
  let bg;
  if (!s.swimmer) {
    bg=document.createElement('canvas');
    bg.width=w;bg.height=h;
    backdrop(bg.getContext('2d'),s,art,lesson.id==='swim' || lesson.wet,lesson.night);
  }
  const scene={land:landDemo,sea:seaDemo,run:runDemo}[group];
  return t=>{
    if (bg) c.drawImage(bg,0,0);
    if (group==='sports') return sportsDemo(c,s,art,photo,key,t);
    if (scene) {
      c.save();
      const cue=scene(c,s,art,key,t,(x,y,opts)=>drawActor(c,s,art,t,x,y,opts));
      c.restore();
      return cue;
    }
    if (lesson.id==='swim') return swimmer(c,s,art,t);
    if (s.board) return snow(c,s,art,photo,lesson.id,t);
    return runner(c,s,art,lesson,t);
  };
}
