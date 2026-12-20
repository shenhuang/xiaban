// Board physics runs on the same 120 Hz clock as the runners. Horizontal
// positions use course units, heights use body lengths. Neither depends on DPR.
import {courseRandom} from './race.js?v=night74';

export const snowCourse={id:'snowboard',name:'单板滑雪',scene:'snow',target:null,timeLimit:90,
  pace:'medium',food:'none',weights:'none',coffee:false,wells:false,sport:false,energy:false};
export const snowTip='轻点跳，长按转体。亮圈松手抓板加 40 分，普通转体不加分。滑障碍每米 10 分并提速，斜纹起跳再加 25 分和 2 km/h。摔倒扣一心和 20 分，速度重置。';
export const trickPoints=40, edgePoints=25, edgeFraction=.20;
export const lateWindow=.25;
export const fallTime=b=>b.headplant?1.5:b.faceplant?2.2:.9;
const earlyWindow=.10, trickCount=5;
export function onEdge(s) {
  const {railEnd,railFrom}=s.board;
  return railEnd>0 && s.distance<=railEnd &&
    s.distance>=railEnd-(railEnd-railFrom)*edgeFraction;
}
export function snowGoal({target,timeLimit}={}) {
  if (Number.isSafeInteger(target) && target>0 && timeLimit==null) {
    const {timeLimit:unused,...course}=snowCourse;
    return {...course,target};
  }
  if (target==null && Number.isSafeInteger(timeLimit) && timeLimit>0) return {...snowCourse,timeLimit};
  return snowCourse;
}
export const goalKey=c=>c.timeLimit?'snow-best-t'+c.timeLimit:'snow-best-m'+c.target;
export const goalName=c=>c.timeLimit?c.timeLimit+' 秒':c.target+' 米';

const initialSpeed=2.15,acceleration=.009,speedGain=.48;
const airTime=.86, peak=1.05, turnDistance=.35*initialSpeed;
export const metresPerStep=4.5,glowDuration=.74;
export const turnSeconds=s=>turnDistance/s.velocity;
const freezeTicks=15,kmhPerUnit=metresPerStep*3.6,topKmh=57;
const railGain=.1,edgeGain=2;
function speed(b,ahead=0) {
  const base=initialSpeed+Math.min(speedGain,acceleration*((b.streakTime||0)+ahead));
  return Math.min(topKmh/kmhPerUnit,base+(b.railKmh||0)/kmhPerUnit);
}
function gainSpeed(s,kmh) {
  const b=s.board;
  b.railKmh=Math.min(topKmh-initialSpeed*kmhPerUnit,(b.railKmh||0)+kmh);
  s.velocity=speed(b);
}
export function startSnow(s) {
  s.board={rails:[],next:6.3,index:0,down:0,turns:0,spins:0,grinds:0,railKmh:0,perfects:0,streakTime:0,glow:0,
    label:'',fade:0,railEnd:0,slid:0,railStart:0,faceplant:false,launch:0,hang:0,freeze:0,trick:0};
  fillRails(s);
}
function fillRails(s) {
  const b=s.board;
  while (!b.done && b.next<s.distance+7) {
    const index=b.index++, kind=index===0?0:1+Math.floor(courseRandom(s)*3);
    const height=[.31,.42,.36,.50][kind];
    const width=[2.9,2.42,3.12,2.68][kind];
    if (s.course.target && (b.next+width+.5)*metresPerStep>=s.course.target) {
      b.next=s.course.target/metresPerStep;
      b.done=true;
      break;
    }
    b.rails.push({x:b.next,width,height,kind});
    b.next+=width+4.3+courseRandom(s)*2.45;
  }
  if (b.rails[0]?.x+b.rails[0]?.width<s.distance-3) b.rails.shift();
}
export function jumpSnow(s,play) {
  const b=s.board;
  if (b.down || !s.lives) return;
  if (s.leap>=0) {
    if (s.leap>airTime-.135) s.queued=.15;
    return;
  }
  b.launch=s.air;
  const perfect=onEdge(s);
  if (perfect) {
    b.perfects=(b.perfects||0)+1;
    s.score+=edgePoints;
    gainSpeed(s,edgeGain);
    b.label='压线 +'+edgePoints;
    b.fade=.9;
  } else if (b.railEnd) {
    b.label='滑行 +'+(s.score-b.railStart);
    b.fade=.85;
  }
  b.turns=b.hang=b.railEnd=s.queued=0;
  b.cue=b.armed=b.diving=b.headplant=false;
  b.wait=null;
  s.leap=0;
  s.jumps++;
  play(perfect?'perfect':'jump');
}
function land(s,rail,play) {
  const b=s.board;
  b.turns=0;
  b.cue=b.armed=false;
  b.wait=null;
  s.air=rail?.height || 0;
  s.leap=-1;
  if (rail) {
    rail.passed=true;
    b.grinds++;
    b.railEnd=rail.x+rail.width;
    b.railFrom=rail.x;
    b.railStart=s.score;
    b.fade=0;
  } else play('powder');
  if (s.queued>0) jumpSnow(s,play);
}
function fall(s,faceplant,play,headplant=false) {
  const b=s.board;
  s.falls++;
  s.lives--;
  s.score=Math.max(0,s.score-20);
  b.faceplant=faceplant;
  b.headplant=headplant;
  b.down=fallTime(b);
  b.cue=b.armed=b.diving=false;
  b.wait=null;
  b.glow=b.streakTime=s.velocity=b.railKmh=b.turns=b.railEnd=s.air=s.queued=0;
  s.leap=-1;
  b.fade=b.down;
  b.label=(headplant?'倒栽葱':faceplant?'吃雪':'坐倒')+' −20';
  play(faceplant?'faceplant':'impact');
}
function celebrate(s,play) {
  // Pick once per triple, independently of the rail layout. Skip the last pose.
  const b=s.board,previous=b.trick||0;
  const random=courseRandom({layoutRng:(s.course.duel.seed^Math.imul(s.jumps,0x746b82a1))>>>0});
  const choice=1+Math.floor(random*(trickCount-(previous?1:0)));
  b.trick=previous && choice>=previous?choice+1:choice;
  b.cue=b.armed=false;
  b.wait=null;
  b.freeze=freezeTicks;
  b.glow=glowDuration;
  s.score+=trickPoints;
  play('fullSpin');
}
// Use the same capped speed ramp for the prompt and the next twelve ticks.
function readyToRelease(s) {
  const b=s.board;
  let left=(3-b.turns)*turnDistance;
  for (let i=1;i<=earlyWindow*120;i++) left-=speed(b,i/120)/120;
  return left<=1e-9;
}
// Only a real pointer/key release can bank the trick. A pause, cancelled
// touch or restored checkpoint without an input must not award it.
export function releaseSnow(s,play) {
  const b=s.board;
  if (!b.cue || s.input==null || b.diving || b.down || b.freeze) return;
  if (b.wait!=null) celebrate(s,play);
  else b.armed=true;
}
export function stepSnow(s,dt,play) {
  const b=s.board;
  if (b.freeze>0) {
    b.freeze--;
    return;
  }
  s.time+=dt;
  b.fade=Math.max(0,b.fade-dt);
  b.glow=Math.max(0,(b.glow||0)-dt);
  if (b.down) {
    b.down=b.down>dt+1e-8?b.down-dt:0;
    s.velocity=0;
    return;
  }
  s.queued=Math.max(0,s.queued-dt);
  // Older checkpoints only recorded total time. Falls restart the ramp
  // without affecting the countdown, distance or previous trick points.
  b.streakTime=Math.min(speedGain/acceleration,(b.streakTime??(s.falls?0:s.time-dt))+dt);
  s.velocity=speed(b);
  const old=s.distance;
  s.distance+=s.velocity*dt;
  s.meters=s.distance*metresPerStep;
  if (s.course.target && s.meters>=s.course.target) {
    s.meters=s.course.target;
    s.distance=s.meters/metresPerStep;
    s.finished=true;
    return;
  }
  fillRails(s);
  const before=s.air;
  if (s.leap>=0) {
    if (b.wait!=null) {
      if (s.input!=null) {
        b.wait+=dt;
        if (b.wait<=lateWindow+1e-8) return;
        b.diving=true;
        play('tumble');
      }
      b.wait=null;
      b.cue=false;
    }
    // Hold near the apex to add a turn. On release finish the current
    // rotation during descent so the board is level before contact.
    const hold=(s.input!=null || b.armed) && s.leap>=.23 && s.leap<.44 && b.turns<3;
    if (hold) {
      if (!b.hang) play('turn');
      b.hang+=dt;
    }
    // A missed release pitches the rider down in 0.16 s. Only the
    // descent accelerates, leaving the clock and horizontal travel alone.
    if (!hold || s.leap<.38) s.leap+=dt*(b.diving?3:1);
    if (b.hang>0 && b.turns<3) {
      // Integrate travel, including speed earned on the previous rail.
      // A released button finishes only the turn already under way.
      const limit=hold?3:Math.ceil(b.turns);
      const previous=Math.floor(b.turns);
      b.turns=Math.min(limit,b.turns+(s.distance-old)/turnDistance);
      if (hold && b.turns>2 && !b.cue && readyToRelease(s)) {
        b.cue=true;
        play('release');
      }
      if (!hold) b.cue=false;
      if (Math.floor(b.turns)>previous) {
        b.spins++;
        if (previous===2) {
          if (b.armed) celebrate(s,play);
          else if (hold) b.wait=0;
        } else {
          play('spin');
          if (hold) play('turn');
        }
      }
    }
    const p=Math.min(1,s.leap/airTime);
    s.air=(b.launch+4*peak*p)*(1-p);
    if (b.diving) {
      // Missed tricks end in the snow, never in a grind or a second hit.
      for (const rail of b.rails) {
        if (!rail.passed && rail.x<=s.distance+.12 && rail.x+rail.width>=s.distance && s.air<=rail.height) {
          rail.passed=rail.hit=true;
        }
      }
      if (s.leap>=airTime) fall(s,true,play,true);
      return;
    }
  } else if (b.railEnd) {
    // Both speed and score follow distance on the box, excluding lip tolerance.
    const beforePoints=Math.floor(b.slid*10);
    const travelled=Math.max(0,Math.min(s.distance,b.railEnd)-Math.max(old,b.railFrom))*metresPerStep;
    b.slid+=travelled;
    gainSpeed(s,travelled*railGain);
    s.score+=Math.floor(b.slid*10)-beforePoints;
    // About a board nose of tolerance for a tap right at the lip.
    if (s.distance>=b.railEnd+.19) fall(s,true,play);
    return;
  }
  for (const rail of b.rails) {
    if (rail.passed || rail.x>s.distance+.12) continue;
    const end=rail.x+rail.width;
    if (s.distance>end-.24) {rail.passed=true;continue;}
    if (s.air>rail.height) continue;
    if (s.leap>=0 && before>=rail.height) {
      land(s,rail,play);
      return;
    }
    if (s.distance<rail.x) continue;
    rail.passed=true;
    rail.hit=true;
    fall(s,false,play);
    return;
  }
  if (s.leap>=airTime) land(s,null,play);
}
const nonnegative=n=>Number.isFinite(n) && n>=0;
export function validSnow(s,c,runner,day) {
  const b=s.board,goal=snowGoal(c);
  if (!b) return false;
  const valid=v=>v && ['id','scene','name','timeLimit','target','sport','energy','coffee','food','weights','wells','pace']
    .every(k=>v[k]===goal[k]) && v.duel?.ownerId==='ziwei' && !v.duel.locked &&
      v.duel.scene==='snow' && v.duel.day===day && v.duel.seed===c.duel?.seed;
  return runner.id==='ziwei' && s.scene==='snow' && valid(c) && valid(s.course) &&
    Number.isSafeInteger(c.duel.seed) && Number.isSafeInteger(s.layoutRng) && !s.sea && !s.chase && !s.boost &&
    Number.isInteger(s.lives) && s.lives>=1 && s.lives<=4 && Number.isFinite(Date.parse(s.startedAt)) &&
    [s.time,s.meters,s.distance,s.air,s.queued,s.velocity,b.down,b.turns,b.railKmh??0,b.slid,b.railStart,b.railFrom??0,b.railEnd,b.hang,b.launch,b.fade,b.streakTime??0,b.glow??0].every(nonnegative) &&
    (c.timeLimit?s.time<c.timeLimit:s.meters<c.target) && Math.abs(s.meters-s.distance*metresPerStep)<.001 &&
    [s.score,s.jumps,s.falls,b.index,b.spins,b.grinds,b.perfects??0].every(n=>nonnegative(n)&&Number.isSafeInteger(n)) &&
    Number.isInteger(b.freeze??0) && (b.freeze??0)>=0 && (b.freeze??0)<=freezeTicks &&
    Number.isInteger(b.trick??0) && (b.trick??0)>=0 && (b.trick??0)<=trickCount &&
    (!b.freeze || (b.trick && b.turns===3 && b.glow===glowDuration)) &&
    (b.wait==null || (nonnegative(b.wait) && b.wait<=lateWindow+1e-8 && b.turns===3 && b.cue)) &&
    (!b.armed || (b.cue && b.turns>2 && b.turns<3)) && (!b.diving || (b.turns===3 && s.leap>=0)) &&
    Number.isFinite(s.leap) && s.leap>=-1 && s.leap<=airTime && b.down<=fallTime(b) && b.turns<=3 &&
    (b.railKmh??0)<=topKmh-initialSpeed*kmhPerUnit && nonnegative(b.next) && b.next>=s.distance && b.next<s.distance+20 &&
    typeof b.label==='string' && Array.isArray(b.rails) && b.rails.length<=4 &&
    b.rails.every(r=>[r.x,r.height,r.width].every(nonnegative) && [0,1,2,3].includes(r.kind));
}
