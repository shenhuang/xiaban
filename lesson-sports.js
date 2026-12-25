// Short, reproducible examples. Replay only a local swimmer or a fixed set of
// rails. Never advance the race, consume its random sequence or play sounds.
import {stepSwim,pressSwim,releaseSwim,breathTarget,swimTempo} from './swim.js?v=night119';
import {drawSwim,swimTime,swimDemo} from './swim-stage.js?v=night119';
import {drawPark} from './snow-park.js?v=night100';
import {drawBoarder} from './boarder-art.js?v=night97';
import {grades,trickTier,trickPoints,stepSnow,jumpSnow} from './snowboard.js?v=night92';
import {selfKind} from './self-runner.js?v=night101';

const gold='#ffdf58',mint='#8affee',coral='#ff8e8f',ink='#151637',dt=1/120;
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

function pool(c,s,art,key,t) {
  if (key==='poolSlip') return swimDemo(c,320,136,art['surf-avatar'],s.swimmer,key,t);
  const finish=key==='poolFinish',air=key==='poolAir',wall=key==='poolWall';
  const tempo=swimTempo(s.swimmer),pace=(s.swimmer.version>=2?5.4:4.5)*tempo;
  const b={...s.swimmer,perfectFlow:true,flow:1,phase:'fly',p:0,held:false,phaseTime:0,clock:0,time:0,speed:pace,
    lengths:0,meters:8,stroke:0,oxygen:0,breaths:0,chokes:0,result:'',wallTap:null,breathCycle:null};
  delete b.stopAt;
  if (finish) {
    b.target??=s.swimmer.stopAt??(s.swimmer.lengths+1)*b.poolLength;
    b.lengths=b.target/b.poolLength-1;
    b.meters=b.target-8;
  } else if (wall) b.meters=b.poolLength-2-1.76*pace;
  // Show an early tap first, then wait for red. Use the actual oxygen
  // window and wall timing, including the older pace of a resumed race.
  const rate=finish?3.4/pace:1,ticks=Math.round(t*rate/dt);
  for (let i=0;i<ticks && b.phase!=='finish';i++) {
    if (wall && b.phase==='wall' && b.wallTap===null && b.p>=(b.wallStart+b.wallEnd)/2 ||
        key==='poolBreath' && b.phase==='fly' && (b.breaths===0?b.time>=.53:b.oxygen>=breathTarget(b)+.035)) {
      pressSwim(b);
      releaseSwim(b);
    }
    stepSwim(b,dt);
  }
  const finishTime=b.phase==='finish'?Math.max(0,t-b.time/rate):0;
  drawSwim(c,320,136,art['surf-avatar'],b,false,true,finishTime);
  if (finish) {
    const done=b.phase==='finish';
    label(c,Math.floor(b.meters)+' / '+b.target+' m',145,19,done?gold:mint);
    label(c,swimTime((b.target-8)/(5*tempo)+b.time),225,116,done?gold:mint,24);
    return done?'触壁停表':'最后一趟';
  }
  const color=b.phase==='choke' || b.result==='GOOD'?coral:b.result==='PERFECT'?gold:mint;
  c.fillStyle=ink;
  c.fillRect(105,111,123,14);
  c.fillStyle=color;
  const bars=Math.round(13*b.speed/(wall?(b.version>=2?10.56:8.8)*tempo:pace));
  for(let i=0;i<bars;i++) c.fillRect(109+i*9,114,7,8);
  label(c,'速度',74,118,color,16);
  if (wall) {
    if (b.phase==='approach') return '先松手';
    if (b.phase==='wall') return b.p<.5?'等重合':b.wallTap===null?'轻点':'命中';
    return b.phase==='turn'?'转身':b.result?'蹬壁加速':'靠近池壁';
  }
  if (air && b.phase==='fly' && b.oxygen>=breathTarget(b)) return '快换气！';
  if (air) return b.phase==='choke'?'呛水':b.chokes?'重新加速':b.oxygen>=b.goldStart?'准备换气':'自动游';
  if (!b.breaths) return '轻点';
  if (b.clock-b.resultAt<1.2) return b.result==='PERFECT'?'保速':'过早减速';
  return b.oxygen>=breathTarget(b)?'轻点':'等红区';
}

// A montage of five poses at the five thresholds. Each number is the
// reward on that grab, never the cumulative score.
function combo(c,head,profile,t) {
  const i=Math.min(4,Math.floor(t)),p=t-i,chain=[3,5,7,10,15][i];
  const tier=trickTier(chain),age=Math.max(0,p-.69);
  const y=Math.round(105-13*(1-(2*p-1)**2));
  drawBoarder(c,head,95,y,54,t,{...profile,pose:'air',turns:3,trick:i+1,
    stage:tier>=3?1:0,chain,age,gold:1},false,p);
  label(c,chain+' 连 '+grades[tier],213,54,tier<2?mint:tier===2?coral:gold,22);
  label(c,'+'+trickPoints(chain),213,87,gold,30);
  return '定格';
}

function snow(c,s,art,photo,key,t) {
  const profile={kind:selfKind(s.runner.id),photo};
  if (key==='snowCombo') return combo(c,art.ziwei,profile,t);
  const speed=key==='snowSpeed',fall=key==='snowFall';
  const rail=(x,width,kind)=>({x,width,kind,height:.34,passed:x<=0});
  const rails=speed?[rail(1.5,3,0)]:fall?[rail(-.2,3.5,2)]:[rail(-1,2,1),rail(1.92,2.6,2)];
  const b={rails,done:true,ticks:0,down:0,turns:0,grinds:0,railKmh:0,streakTime:0,glow:0,
    edgeFlash:0,railFrom:rails[0].x,railEnd:speed?0:rails[0].x+rails[0].width,
    slid:0,launch:0,chain:speed?0:3};
  const demo={board:b,course:{},time:0,score:150,jumps:0,falls:0,lives:4,air:speed?0:.34,
    leap:-1,distance:0,queued:0};
  if (speed) jumpSnow(demo,quiet);
  const ticks=Math.round(t*(speed?.57:fall?1:.8)/dt);
  for (let i=0;i<ticks;i++) {
    if (!fall && b.railEnd && demo.distance>b.railEnd-(speed?.25:.64)) jumpSnow(demo,quiet);
    stepSnow(demo,dt,quiet);
  }
  drawPark(c,art.ziwei,demo,320,113,44,speed?90:106,44,demo.time,'paused',false,quiet,profile);
  if (speed) {
    label(c,'+'+b.railKmh.toFixed(1)+' km/h',249,57,gold,20);
    label(c,'滑行 '+Math.round(b.slid)+' 米',249,81,mint,17);
    return b.perfects?'压线加速':b.railEnd?'滑行提速':'轻点上轨';
  }
  if (fall) {
    for(let i=0;i<4;i++) c.drawImage(art[i<demo.lives?'heart':'heart-empty'],54+21*i,10,20,20);
    label(c,b.chain+' 连',224,52,b.chain?mint:coral);
    label(c,demo.score+' 分',224,79);
    if (b.down) label(c,'-1',128,57,coral,24);
    return b.down?'扣一心':demo.falls?'分数保留':'漏跳';
  }
  label(c,b.chain+' 连',211,61,b.chain?gold:coral,24);
  return !b.chain?'落雪断连':b.grinds?'接轨保连':'轻点跳';
}

export function sportsDemo(c,s,art,photo,key,t) {
  c.save();
  const cue=s.swimmer?pool(c,s,art,key,t):snow(c,s,art,photo,key,t);
  c.restore();
  return cue;
}
