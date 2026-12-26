import {decodeBeach} from './beach-audio.js?v=night124';
import {swanFlight} from './swan-flight.js?v=night97';
import {drawWing} from './swan-wing.js?v=night95';

// Rail contact from ten consecutive successful tricks, starting
// at 13.233 seconds in the arrangement. Duck at the three spoken grades.
const rails=[
  [.608,1.1],[2.467,3.05],[4.442,4.95],[6.35,6.992],[8.375,8.892],
  [10.258,10.842],[12.208,12.792],[14.192,14.833],[16.217,16.742],[18.142,18.783]
];
const $=id=>document.getElementById(id);
const press=$('press'),demo=$('demo'),play=$('play');
const label=document.querySelector('output'),ctx=document.querySelector('canvas').getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let ac,bus,decoded,loop,held=false,automatic=false,pending=false,offset=0;
let bow=0,open=0,depart=-2,request=0,last=0;
function caption(text) {
  if(label.textContent!==text)label.textContent=text;
}
// The interactive arrangement lives on this page only. Both stems have
// identical loop points and start on the same audio clock.
function duet({tracks,start,end},offset) {
  const when=ac.currentTime+.018;
  const levels=tracks.map((track,i)=>{
    const src=ac.createBufferSource(),level=ac.createGain();
    src.buffer=track;src.loop=true;src.loopStart=start;src.loopEnd=end;
    level.gain.value=i?0:1;
    src.connect(level).connect(bus);
    src.start(when,start+offset);
    return {src,level};
  });
  return {
    started:when-offset,duration:end-start,
    setSolo(target) {
      const g=levels[1].level.gain,t=ac.currentTime,from=g.value;
      g.cancelScheduledValues(t);g.setValueAtTime(from,t);
      g.linearRampToValueAtTime(target,t+(target?.018:.012));
    },
    stop(){for(const {src,level} of levels){src.stop();src.disconnect();level.disconnect();}}
  };
}
function gate(gain) {
  if(gain===bow) return;
  bow=gain;
  loop?.setSolo(gain);
  press.classList.toggle('on',gain>0);
}
function demoMode(on) {
  automatic=on;
  demo.setAttribute('aria-pressed',String(on));
  demo.textContent=on?'结束示范':'连招示范';
}
function stop() {
  request++;
  pending=false;
  held=false;
  gate(0);
  if(loop){
    offset=automatic?0:(ac.currentTime-loop.started)%loop.duration;
    loop.stop();loop=null;
  }
  demoMode(false);
  depart=-2;
  play.textContent=offset?'继续播放':'播放伴奏';
  caption('已暂停');
}
async function start() {
  const id=++request;
  pending=true;
  caption('正在准备乐队…');
  play.textContent='暂停';
  try {
    if(!ac){
      ac=new AudioContext();
      bus=ac.createGain();bus.gain.value=.56;bus.connect(ac.destination);
    }
    const resume=ac.resume();
    decoded ||= decodeBeach(ac,['./assets/ice-waltz-main.mp3','./assets/silver-violin.mp3'],new AbortController(),38.35);
    const [,audio]=await Promise.all([resume,decoded]);
    if(id!==request)return;
    pending=false;
    loop=duet(audio,automatic||!offset?13.233:offset);
    update();
  } catch {
    decoded=null;
    if(id!==request)return;
    stop();
    caption('音乐加载失败，点播放重试');
  }
}
function update() {
  if(!loop)return;
  const t=ac.currentTime-loop.started-13.233;
  if(automatic&&t>=19.24){stop();return;}
  const index=automatic?rails.findIndex(([a,b])=>t>=a&&t<b):-1;
  const n=index+7;
  gate(held?.91:index<0?0:.91*([7,10,15].includes(n)?.7:1));
  caption(index>=0?n+' 连 · 提琴入场':held?'滑行 · 提琴入场':automatic?'腾空 · 交响伴奏':'交响伴奏');
  if(automatic)depart=t>=16.742?ac.currentTime-(t-16.742):-2;
}
function down(){
  if(held)return;
  demoMode(false);
  held=true;
  depart=-2;
  if(loop)update();
  else if(!pending)start();
}
function up(){
  if(!held)return;
  if(loop&&open>.45)depart=ac.currentTime;
  held=false;update();
}
play.onclick=()=>loop||pending?stop():start();
demo.onclick=()=>{
  if(automatic){stop();return;}
  if(loop||pending)stop();
  demoMode(true);start();
};
let pointer=null;
press.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return;
  e.preventDefault();pointer=e.pointerId;press.setPointerCapture(pointer);down();
};
press.onlostpointercapture=press.onpointerup=press.onpointercancel=e=>{
  if(e.pointerId===pointer){pointer=null;up();}
};
press.oncontextmenu=e=>e.preventDefault();
window.onkeydown=e=>{
  if(e.code==='Space'){
    e.preventDefault();if(!e.repeat)down();
  }
};
window.onkeyup=e=>{if(e.code==='Space')up();};
window.onblur=up;
document.onvisibilitychange=()=>{if(document.hidden&&(loop||pending))stop();};
window.onpagehide=stop;

function frame(ms){
  const dt=Math.min(.1,(ms-last)/1000);last=ms;
  update();
  const quiet=reduced.matches;
  open+=((bow?1:0)-open)*(quiet?1:1-Math.exp(-dt*19));
  const age=quiet||!loop?2:ac.currentTime-depart+.31;
  ctx.clearRect(0,0,464,254);
  if(age<1.62){
    const opening=Math.max(0,1-(age-.31)/.28);
    swanFlight(ctx,232,153,106+30*opening,{chain:15,glow:1},age,false);
  }
  if(age>1.22){
    for(const side of [-1,1]){
      ctx.save();
      ctx.globalAlpha=Math.min(1,(age-1.22)/.4);
      ctx.translate(232,163);ctx.scale(side*1.94,1.86);ctx.rotate(.2-.22*open);
      drawWing(ctx,side<0,.63+open*.37,quiet?0:ms/1100);
      ctx.restore();
    }
  }
  for(let i=-20;i<=20;i++){
    const beat=quiet?0:Math.cos(i*2.5+ms*.017);
    const h=2+open*(5+5*(1+beat))*Math.cos(i*.07);
    ctx.fillStyle=i<0?'#dbaaff':'#9eeaff';
    ctx.fillRect(230+i*8,230-h,4,h*2);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
