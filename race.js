// Targets are in meters. Timeouts and recovery are always in active game seconds.
export const presets = [
  {id:'beginner', name:'小白', target:5000, pace:'slow', food:'none', weights:'few', wells:false, coffee:false},
  {id:'easy', name:'简单', target:10000, pace:'slow', food:'few', weights:'few', wells:false, coffee:false},
  {id:'medium', name:'中等', target:21097.5, pace:'medium', food:'normal', weights:'normal', wells:false, coffee:false},
  {id:'hard', name:'困难', target:42195, pace:'fast', food:'many', weights:'many', wells:true, coffee:true},
  {id:'endless', name:'无尽', target:null, pace:'slow', food:'few', weights:'few', wells:false, coffee:false},
  {id:'custom', name:'自定义', target:5000, pace:'medium', food:'few', weights:'many', wells:false, coffee:false}
];

const tiers = {slow:0, medium:1, fast:2};
const familiar = ['skewers','boba','tanghulu','squid','cake'];
const extra = ['chicken','burger','ramen'];
export const liftPoints = 10;
export const comboSteps = [
  {count:5, multiplier:1.1},
  {count:10, multiplier:1.2},
  {count:25, multiplier:1.5},
  {count:50, multiplier:2},
  {count:100, multiplier:3}
];
export const secondsPerTier = 10;
export const stopTime = 1.95;
export const paceScale = 300/36;
export const metersPerUnit = 1000/148.5;

function ramp(meters, from) {
  return Math.max(0,Math.min(1,(meters-from)/2000));
}
export function courseTier(course, meters) {
  if (course.id !== 'endless') return tiers[course.pace];
  return ramp(meters,8000) + ramp(meters,18000);
}
function speed(tier) {
  return 2.475 + .825*tier;
}
export function refreshPace(s) {
  const top = courseTier(s.course,s.meters);
  const limit = Math.floor((s.recovery+1e-7) / secondsPerTier);
  s.tier = Math.min(top,limit);
  s.velocity = speed(s.tier);
  s.nextGear = top > limit ? Math.ceil((limit+1)*secondsPerTier-s.recovery-1e-7) : 0;
}

export function comboLimit(s) {
  if (s.course.id==='endless') return s.meters < 10000 ? 10 : 5;
  return s.course.pace==='slow' ? 10 : 5;
}
export function resetCombo(s) {
  s.streak = 0;
  s.multiplier = 1;
  s.comboRemaining = 0;
}
export function addLift(s) {
  s.lifts++;
  s.streak++;
  // The pickup that reaches a threshold earns the new rate. Earlier points stay put.
  const step = comboSteps.find(tier => tier.count === s.streak);
  if (step) s.multiplier = step.multiplier;
  s.score += liftPoints * s.multiplier;
  s.topCombo = Math.max(s.topCombo,s.streak);
  s.comboDuration = comboLimit(s);
  s.comboRemaining = s.comboDuration;
}

export function startCourse(s,course) {
  Object.assign(s, {
    course, meters:0, skipped:0, recovery:Infinity, pit:0, fall:null, falls:0, coffeeCount:0,
    score:0, topCombo:0, calories:0, sweets:0, finished:false,
    nextWell:180+Math.random()*100, nextCoffee:350+Math.random()*150,
    nextFood:0, group:0, lastFood:-Infinity, lastWeight:-Infinity
  });
  resetCombo(s);
  refreshPace(s);
  s.nextX = s.velocity*.53;
  s.foes = [];
  s.weights = [];
  fillCourse(s);
}

function interval(tier,density) {
  const seconds = density < 1 ? 3.65 - 1.94*density : 1.71 - .45*(density-1);
  // Even an immediate fall back to slow speed must leave the next pickup in reach.
  return Math.min(9.8, speed(tier)*seconds*(.94+Math.random()*.12));
}

// One encounter per road position: a ground jump, a high pass underneath, or
// open road. Each reward trail occupies the clear lane for that encounter.
function placeGroup(s) {
  const course=s.course;
  const x=s.nextX;
  const at=(x-s.skipped)*metersPerUnit;
  const tier=courseTier(course,at);
  const ramping=course.id==='endless';
  let density = 0;
  if (ramping) density=tier;
  else if (course.food==='many' || course.weights==='many') density=2;
  else if (course.food==='normal') density=1;
  const gap=interval(tier,density);
  s.nextX += gap;
  const first=s.group++ === 0;
  const clearFinish = course.target !== null && course.target-at < 22;
  const nearTurn = course.target === null && Math.abs(at - Math.round(at/50000)*50000)<25;
  const mayPlace = !clearFinish && !nearTurn;
  const hasWells = ramping ? tier>1 && Math.random()<tier-1 : course.wells;
  const hasCoffee = ramping ? tier>1 && Math.random()<tier-1 : course.coffee;
  const well = mayPlace && hasWells && at>=s.nextWell;
  const wantFood = course.food!=='none' && (ramping || course.food!=='few' || x-s.lastFood>=speed(tier)*2.55);
  let high = false;
  if (well) {
    s.foes.push({kind:'well',x,air:false});
    s.nextWell = at + 450 + Math.random()*340;
  } else if (mayPlace && wantFood) {
    const variety = ramping ? Math.min(1,tier) : Number(course.food !== 'few');
    let kind = familiar[s.nextFood%familiar.length];
    if (!first && Math.random()<.45*variety) kind = extra[s.nextFood%extra.length];
    const flying = ramping ? Math.max(0,tier-1) : Number(course.food==='many');
    high = !first && Math.random()<flying*.31;
    s.foes.push({kind,x,air:high});
    s.nextFood++;
    s.lastFood=x;
  }

  const sparse = !ramping && course.weights==='few' && density===2;
  const hasWeights = !sparse || s.group%2===1 || x-s.lastWeight+gap>10.6;
  const wantsCoffee = hasCoffee && at>=s.nextCoffee && !well && !clearFinish && !nearTurn;
  const overhead = !high && (first || well || wantFood || Math.random() < .62);
  if (hasWeights && clearFinish) {
    // Keep the combo alive on the clear home stretch, even at recovery speed.
    s.weights.push({x, y:.48, phase:0});
    s.lastWeight=x;
  } else if (hasWeights) {
    let count = density<.5 ? 1 : density<1.5 ? 3 : 4;
    if (sparse) count=1;
    if (first && count>1) count=3;
    for (let i=0; i<count; i++) {
      const offset = (i-(count-1)/2)*.37;
      const y = overhead ? 1.68-.48*Math.abs(offset) : .48;
      const position = first ? x*(.37+i*.225) : x+offset;
      s.weights.push({x:position, y:first ? 1.08+i*.20 : y, phase:i*1.2});
    }
    s.lastWeight=x;
  }
  if (wantsCoffee) {
    // A coffee is an extra reward, never a replacement for the last dumbbell.
    const offset = hasWeights ? .95 : 0;
    s.weights.push({x:x+offset, y:overhead ? 1.31 : .48, phase:x, coffee:true});
    s.nextCoffee = at+680+Math.random()*440;
  }
}
export function fillCourse(s) {
  while (s.nextX < s.distance+5.5 && (s.course.target===null || (s.nextX-s.skipped)*metersPerUnit<s.course.target)) {
    placeGroup(s);
  }
}

// Distance, reported time and calories all integrate the same running segments.
export function advanceRun(s,dt) {
  refreshPace(s);
  const remaining = s.course.target===null ? Infinity : s.course.target - s.meters;
  const traveled = Math.min(dt*s.velocity*metersPerUnit, remaining);
  const seconds = traveled/(s.velocity*metersPerUnit);
  s.meters += traveled;
  s.distance = s.meters/metersPerUnit + s.skipped;
  s.time += seconds;
  s.recovery += seconds;
  s.calories += traveled*(.052+.010*s.tier);
  if (traveled>=remaining) {
    s.meters=s.course.target;
    s.finished=true;
  }
}
