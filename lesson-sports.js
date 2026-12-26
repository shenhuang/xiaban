// Replay a fixed set of rails without advancing the race.
import {drawPark} from './snow-park.js?v=night100';
import {drawBoarder} from './boarder-art.js?v=night97';
import {grades,trickTier,trickPoints,stepSnow,jumpSnow,freezeTicks} from './snowboard.js?v=night92';
import {selfKind} from './self-runner.js?v=night101';

const gold='#ffdf58',mint='#8affee',coral='#ff8e8f',ink='#151637',dt=1/120,step=44;
const quiet=()=>{};
function label(c,text,x,y,color=gold,size=20) {
  c.font=size+'px Arcade, sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  c.lineJoin='round';
  c.lineWidth=4;
  c.strokeStyle=ink;
  c.fillStyle=color;
  c.strokeText(text,x,y+1);
  c.fillText(text,x,y);
}

// A montage of five poses at the five thresholds. Each number is the
// reward on that grab, never the cumulative score.
function combo(c,head,profile,t,background) {
  // Hold the rider and the whole hall together at each grab's apex.
  const i=Math.min(4,Math.floor(t)),chain=[3,5,7,10,15][i];
  const hold=freezeTicks*dt,air=1-hold,offset=t-i;
  const p=(offset-Math.min(hold,Math.max(0,offset-air/2)))/air;
  const clock=(i+p)*air;
  background(clock*106,clock);
  const tier=trickTier(chain),age=Math.max(0,p-.69);
  const y=Math.round(105-13*(1-(2*p-1)**2));
  drawBoarder(c,head,95,y,54,clock,{...profile,pose:'air',turns:3,trick:i+1,
    stage:tier>=3?1:0,chain,age,gold:1},false,p);
  label(c,chain+' 连 '+grades[tier],213,54,tier<2?mint:tier===2?coral:gold,22);
  label(c,'+'+trickPoints(chain),213,87,gold,30);
  return '定格';
}

function snow(c,s,art,photo,key,t,background) {
  const profile={kind:selfKind(s.runner.id),photo};
  if (key==='snowCombo') return combo(c,art.ziwei,profile,t,background);
  const speed=key==='snowSpeed',fall=key==='snowFall';
  const rail=(x,width,kind)=>({x,width,kind,height:.34,passed:x<=0});
  const rails=speed?[rail(1.5,3,0)]:fall?[rail(-.2,3.5,2)]:[rail(-1,2,1),rail(1.92,2.6,2)];
  const b={rails,done:true,ticks:0,down:0,turns:0,grinds:0,railKmh:0,streakTime:0,glow:0,
    edgeFlash:0,railFrom:rails[0].x,railEnd:speed?0:rails[0].x+rails[0].width,
    slid:0,launch:0,chain:speed?0:3};
  const demo={board:b,course:{},time:0,score:150,jumps:0,falls:0,lives:4,air:speed?0:.34,
    leap:-1,distance:0,queued:0};
  let tapAt=speed?0:-Infinity;
  if (speed) jumpSnow(demo,quiet);
  const ticks=Math.round(t*(speed?.57:fall?1:.8)/dt);
  for (let i=0;i<ticks;i++) {
    if (!fall && b.railEnd && demo.distance>b.railEnd-(speed?.25:.64)) {
      jumpSnow(demo,quiet);
      tapAt=i;
    }
    stepSnow(demo,dt,quiet);
  }
  const tapping=(ticks-tapAt)*dt<.32;
  // drawPark positions every rail at x+(rail.x-demo.distance)*step.
  background(demo.distance*step,demo.time);
  drawPark(c,art.ziwei,demo,320,113,44,speed?90:106,step,demo.time,'paused',false,quiet,profile);
  if (speed) {
    label(c,'+'+b.railKmh.toFixed(1)+' km/h',249,57,gold,20);
    label(c,'滑行 '+Math.round(b.slid)+' 米',249,81,mint,17);
    return tapping?'轻点跳':b.perfects?'压线加速':b.railEnd?'滑行提速':'跳过去';
  }
  if (fall) {
    for(let i=0;i<4;i++) c.drawImage(art[i<demo.lives?'heart':'heart-empty'],54+21*i,10,20,20);
    label(c,b.chain+' 连',224,52,b.chain?mint:coral);
    label(c,demo.score+' 分',224,79);
    return b.down?'扣一心':demo.falls?'分数保留':'漏跳';
  }
  label(c,b.chain+' 连',211,61,b.chain?gold:coral,24);
  return tapping?'轻点跳':!b.chain?'落雪断连':b.grinds?'接轨保连':b.railEnd?'滑行':'跳过去';
}

export function sportsDemo(c,s,art,photo,key,t,background) {
  c.save();
  const cue=snow(c,s,art,photo,key,t,background);
  c.restore();
  return cue;
}
