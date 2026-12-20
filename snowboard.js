// Board physics runs on the same 120 Hz clock as the runners. Horizontal
// positions use course units, heights use body lengths. Neither depends on DPR.
import {courseRandom} from './race.js?v=night74';

export const snowCourse={id:'snowboard',name:'单板滑雪',scene:'snow',target:null,timeLimit:90,
  pace:'medium',food:'none',weights:'none',coffee:false,wells:false,sport:false,energy:false};
export const snowTip='长按转体，三圈依次加 5、10、25 分。滑上障碍每米 10 分，斜纹处起跳再加 25 分。撞倒或吃雪扣 20 分和一颗心，速度重置。';
export const turnPoints=[5,10,25], edgePoints=25, edgeFraction=.20;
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
const airTime=.86, peak=1.05, turnDistance=.35*initialSpeed, slideTime=2;
export const metresPerStep=4.5,glowDuration=.74;
export const turnSeconds=s=>turnDistance/s.velocity;
const crashTime=.9,freezeTicks=15;
export function startSnow(s) {
  s.board={rails:[],next:6.3,index:0,down:0,turns:0,spins:0,grinds:0,boost:0,perfects:0,streakTime:0,glow:0,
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
    b.label='压线 +'+edgePoints;
    b.fade=.9;
  } else if (b.railEnd) {
    b.label='滑行 +'+(s.score-b.railStart);
    b.fade=.85;
  }
  b.turns=b.hang=b.railEnd=s.queued=0;
  s.leap=0;
  s.jumps++;
  play(perfect?'perfect':'jump');
}
function land(s,rail,play) {
  const b=s.board;
  b.turns=0;
  s.air=rail?.height || 0;
  s.leap=-1;
  if (rail) {
    rail.passed=true;
    b.grinds++;
    b.railEnd=rail.x+rail.width;
    b.railFrom=rail.x;
    b.boost=slideTime;
    b.railStart=s.score;
    b.fade=0;
  } else play('powder');
  if (s.queued>0) jumpSnow(s,play);
}
function fall(s,faceplant,play) {
  const b=s.board;
  s.falls++;
  s.lives--;
  s.score=Math.max(0,s.score-20);
  b.down=crashTime;
  b.faceplant=faceplant;
  b.glow=b.streakTime=s.velocity=b.boost=b.turns=b.railEnd=s.air=s.queued=0;
  s.leap=-1;
  b.fade=crashTime;
  b.label=(faceplant?'吃雪':'坐倒')+' −20';
  play(faceplant?'faceplant':'impact');
}
function celebrate(s) {
  // Pick once per triple, independently of the rail layout. Skip the last pose.
  const b=s.board,previous=b.trick||0;
  const random=courseRandom({layoutRng:(s.course.duel.seed^Math.imul(s.jumps,0x746b82a1))>>>0});
  const choice=1+Math.floor(random*(previous?2:3));
  b.trick=previous && choice>=previous?choice+1:choice;
  b.freeze=freezeTicks;
  b.glow=glowDuration;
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
    b.down=Math.max(0,b.down-dt);
    s.velocity=0;
    return;
  }
  s.queued=Math.max(0,s.queued-dt);
  b.boost=Math.max(0,b.boost-dt);
  // Older checkpoints only recorded total time. Falls restart the ramp
  // without affecting the countdown, distance or previous trick points.
  b.streakTime=Math.min(speedGain/acceleration,(b.streakTime??(s.falls?0:s.time-dt))+dt);
  s.velocity=(initialSpeed+acceleration*b.streakTime)*(b.boost?1.35:1);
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
    // Hold near the apex to add a turn. On release finish the current
    // rotation during descent so the board is level before contact.
    const hold=s.input!=null && s.leap>=.23 && s.leap<.44 && b.turns<3;
    if (hold) {
      if (!b.hang) play('turn');
      b.hang+=dt;
    }
    if (!hold || s.leap<.38) s.leap+=dt;
    if (b.hang>0 && b.turns<3) {
      // Integrate distance, including any boost or mid-air boost expiry.
      // A released button finishes only the turn already under way.
      const limit=hold?3:Math.ceil(b.turns);
      const previous=Math.floor(b.turns);
      b.turns=Math.min(limit,b.turns+(s.distance-old)/turnDistance);
      if (Math.floor(b.turns)>previous) {
        b.spins++;
        s.score+=turnPoints[previous];
        if (previous===2) {
          celebrate(s);
          play('fullSpin');
        } else {
          play('spin');
          if (hold) play('turn');
        }
      }
    }
    const p=Math.min(1,s.leap/airTime);
    s.air=(b.launch+4*peak*p)*(1-p);
  } else if (b.railEnd) {
    // Carry fractional metres across all rails. A boost changes the distance
    // covered per tick, never the number of points awarded for a metre.
    const beforePoints=Math.floor(b.slid*10);
    b.slid+=Math.max(0,Math.min(s.distance,b.railEnd)-Math.max(old,b.railFrom))*metresPerStep;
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
    [s.time,s.meters,s.distance,s.air,s.queued,s.velocity,b.down,b.turns,b.boost,b.slid,b.railStart,b.railFrom??0,b.railEnd,b.hang,b.launch,b.fade,b.streakTime??0,b.glow??0].every(nonnegative) &&
    (c.timeLimit?s.time<c.timeLimit:s.meters<c.target) && Math.abs(s.meters-s.distance*metresPerStep)<.001 &&
    [s.score,s.jumps,s.falls,b.index,b.spins,b.grinds,b.perfects??0].every(n=>nonnegative(n)&&Number.isSafeInteger(n)) &&
    Number.isInteger(b.freeze??0) && (b.freeze??0)>=0 && (b.freeze??0)<=freezeTicks &&
    [0,1,2,3].includes(b.trick??0) && (!b.freeze || (b.trick && b.turns===3 && b.glow===glowDuration)) &&
    Number.isFinite(s.leap) && s.leap>=-1 && s.leap<=airTime && b.down<=crashTime && b.turns<=3 &&
    b.boost<=slideTime && nonnegative(b.next) && b.next>=s.distance && b.next<s.distance+20 &&
    typeof b.label==='string' && Array.isArray(b.rails) && b.rails.length<=4 &&
    b.rails.every(r=>[r.x,r.height,r.width].every(nonnegative) && [0,1,2,3].includes(r.kind));
}
