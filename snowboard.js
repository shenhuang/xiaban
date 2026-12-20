// Board physics runs on the same 120 Hz clock as the runners. Horizontal
// positions use course units, heights use body lengths. Neither depends on DPR.
import {courseRandom} from './race.js?v=night74';

export const snowCourse={id:'snowboard',name:'单板滑雪',scene:'snow',target:null,timeLimit:90,
  pace:'medium',food:'none',weights:'none',coffee:false,wells:false,sport:false,energy:false};
export const snowTip='轻点跳跃，长按最多转三圈。落上障碍加速 2 秒，每滑 1 米得 10 分。末端再跳！撞倒或吃雪扣 20 分和一颗心。';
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

const airTime=.86, peak=1.05, turnTime=.35, slideTime=2;
export const metresPerStep=4.5;
const crashTime=.9;
export function startSnow(s) {
  s.board={rails:[],next:6.3,index:0,down:0,turns:0,spins:0,grinds:0,boost:0,
    label:'',fade:0,railEnd:0,slid:0,railStart:0,faceplant:false,launch:0,hang:0};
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
  if (b.railEnd) {
    b.label='滑行 +'+(s.score-b.railStart);
    b.fade=.85;
  }
  b.turns=b.hang=b.railEnd=s.queued=0;
  s.leap=0;
  s.jumps++;
  play('jump');
}
function land(s,rail,play) {
  const b=s.board;
  const spins=Math.floor(b.turns+1e-6);
  b.spins+=spins;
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
    play('grind');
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
  b.boost=b.turns=b.railEnd=s.air=s.queued=0;
  s.leap=-1;
  b.fade=crashTime;
  b.label=(faceplant?'吃雪':'坐倒')+' −20';
  play(s.lives?'crash':'knockout');
}
export function stepSnow(s,dt,play) {
  const b=s.board;
  b.fade=Math.max(0,b.fade-dt);
  if (b.down) {
    b.down=Math.max(0,b.down-dt);
    s.velocity=0;
    return;
  }
  s.queued=Math.max(0,s.queued-dt);
  b.boost=Math.max(0,b.boost-dt);
  s.velocity=(2.15+Math.min(.48,s.time*.009))*(b.boost?1.35:1);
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
    const hold=s.input!=null && s.leap>=.23 && s.leap<.44 && b.hang<turnTime*3;
    if (hold) b.hang+=dt;
    if (!hold || s.leap<.38) s.leap+=dt;
    if (b.hang>0 && b.turns<3) {
      const limit=hold?3:Math.ceil(b.hang/turnTime-1e-6);
      const turns=Math.min(3,limit,b.turns+dt/turnTime);
      if (Math.floor(turns)>Math.floor(b.turns)) play('spin');
      b.turns=turns;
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
    [s.time,s.meters,s.distance,s.air,s.queued,s.velocity,b.down,b.turns,b.boost,b.slid,b.railStart,b.railFrom??0,b.railEnd,b.hang,b.launch,b.fade].every(nonnegative) &&
    (c.timeLimit?s.time<c.timeLimit:s.meters<c.target) && Math.abs(s.meters-s.distance*metresPerStep)<.001 &&
    [s.score,s.jumps,s.falls,b.index,b.spins,b.grinds].every(n=>nonnegative(n)&&Number.isSafeInteger(n)) &&
    Number.isFinite(s.leap) && s.leap>=-1 && s.leap<=airTime && b.down<=crashTime && b.turns<=3 &&
    b.boost<=slideTime && nonnegative(b.next) && b.next>=s.distance && b.next<s.distance+20 &&
    typeof b.label==='string' && Array.isArray(b.rails) && b.rails.length<=4 &&
    b.rails.every(r=>[r.x,r.height,r.width].every(nonnegative) && [0,1,2,3].includes(r.kind));
}
