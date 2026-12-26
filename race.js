import {fillChase} from './chase.js?v=night74';
import {drinksFor,boostExtra} from './drinks.js?v=night32';

// Distance targets use meters. The timed goal uses active seconds, stored
// as milliseconds in the challenge's unsigned 32-bit elapsed time field.
export const maxMinutes=Math.floor(0xffffffff/60000);
export function durationLabel(seconds) {
  const whole=Math.floor(seconds/60), rest=seconds%60;
  return !rest ? whole+' 分钟' : (whole?whole+' 分 ':'')+rest+' 秒';
}
export const sprintAllowed=id=>id!=='chase' && id!=='power' && id!=='duo' && id!=='flight' && id!=='seal' && id!=='diver' && id!=='mermaid';
// Keep a knockout just before the buzzer distinct from a full-length run.
export function timedSeconds(elapsed,limit) {
  return elapsed>=limit ? limit : Math.min(limit-1,Math.round(elapsed));
}
export const presets = [
  {id:'warmup', sport:false, energy:false, name:'热身', target:1000, pace:'slow', food:'none', weights:'few', wells:false, coffee:false},
  {id:'timed', sport:true, energy:true, name:'限时', target:null, timeLimit:60, pace:'medium', food:'few', weights:'many', wells:false, coffee:true},
  {id:'sprint', name:'竞速', scene:'stadium', hurdles:false, target:null, timeLimit:60, pace:'medium', food:'none', weights:'none', wells:false, coffee:false, sport:true, energy:true},
  {id:'beginner', sport:false, energy:false, name:'小白', target:5000, pace:'slow', food:'none', weights:'few', wells:false, coffee:false},
  {id:'easy', sport:true, energy:false, name:'简单', target:10000, pace:'slow', food:'few', weights:'few', wells:false, coffee:true},
  {id:'medium', sport:true, energy:true, name:'中等', target:21097.5, pace:'medium', food:'normal', weights:'normal', wells:false, coffee:true},
  {id:'hard', sport:true, energy:true, name:'困难', target:42195, pace:'fast', food:'many', weights:'many', wells:true, coffee:true},
  {id:'endless', sport:true, energy:true, name:'无尽', target:null, pace:'slow', food:'few', weights:'few', wells:false, coffee:true},
  {id:'custom', sport:false, energy:false, name:'自定义', target:5000, pace:'medium', food:'few', weights:'many', wells:false, coffee:false}
];
// These goals belong to the riverfront. Keep the order and contents of the
// ordinary presets independent of the map selected in the menu.
export const romancePresets = [
  {id:'love214', name:'怦然心动', scene:'romance', target:2140, pace:'slow', food:'few', weights:'few', wells:false, coffee:true, sport:false, energy:false},
  {id:'love520', name:'浪漫告白', scene:'romance', target:5200, pace:'slow', food:'few', weights:'few', wells:false, coffee:true, sport:true, energy:false},
  {id:'love770', name:'鹊桥相会', scene:'romance', target:7700, pace:'medium', food:'normal', weights:'normal', wells:false, coffee:true, sport:true, energy:true},
  {id:'love1314', name:'一生一世', scene:'romance', target:13140, pace:'fast', food:'many', weights:'many', wells:true, coffee:true, sport:true, energy:true}
];
export const allPresets=[...presets,...romancePresets];

const tiers = {slow:0, medium:1, fast:2};
const familiar = ['skewers','boba','tanghulu','squid','cake'];
export const tokyoFood=['sushi','dango','ramen','onigiri','takoyaki'];
const festivalFood=['jiaozi','boba','tangyuan','fish','chicken','orange','icecream','niangao','durian','tanghulu'];
const christmasMeals=['gingerbread','cocoa','candy-cane','roast-turkey','xmas-pudding','xmas-cake'];
export const christmasFood=[...christmasMeals,'mulled-wine'];
const romanceMeals=['love-chocolate','love-cake','love-macarons','love-sundae','love-tea'];
export const romanceFood=[...romanceMeals,'mulled-wine'];
export const wineDuration=3;
export const isHoliday=scene=>scene==='festival'||scene==='christmas'||scene==='romance';
// Collectibles and meals are independent. The valentine scores points,
// the bouquet heals, and CY and the seal keep their usual collectibles.
export function pickupKind(scene,runner) {
  if (runner.seal) return 'penguin';
  if (runner.fortune || scene==='festival' || scene==='christmas') return 'coin';
  return scene==='romance' ? 'heart' : scene==='playland' ? 'ticket' : 'dumbbell';
}
export function foodSprite(scene,kind) {
  const items=scene==='festival' ? festivalFood : scene==='romance' ? romanceFood : null;
  return items?.includes(kind) ? 'snack-'+kind : kind;
}
export const scenes=['shanghai','tokyo','festival','christmas','beach','stadium','playland','romance'];
export const isWaterScene=scene=>scene==='beach' || scene==='playland';
export const canSwim=(scene,runner)=>isWaterScene(scene) && Boolean(runner.surf || runner.seal || runner.diver || runner.mermaid);
// A custom stadium run may share the drink layout, but never removes
// character abilities or limits the roster like the competitive preset.
export const isSprint=c=>c.id==='sprint';
export function isDrinkTrack(c) {
  return c.id==='chase' || isSprint(c) || ((c.duel?.scene ?? c.scene)==='stadium' &&
    c.food==='none' && c.weights==='none' && !c.wells && !c.coffee);
}
export const canPool=runner=>runner?.id==='surf';
export const canSnow=runner=>runner?.id==='ziwei' || !!runner?.self;
export function sceneFor(runner,course) {
  if (course.id==='butterfly' && canPool(runner)) return 'pool';
  if (course.id==='snowboard' && canSnow(runner)) return 'snow';
  if (course.duel && scenes.includes(course.duel.scene)) return course.duel.scene;
  if (course.id==='sprint') return 'stadium';
  if (scenes.includes(course.scene)) return course.scene;
  if (runner?.daydream || runner?.id==='sophia') return 'romance';
  if (runner?.diver) return 'playland';
  return runner?.surf || runner?.seal || runner?.mermaid ? 'beach':runner?.fortune?'festival':runner?.tokyo?'tokyo':'shanghai';
}
// Only the layout generator advances this serializable Mulberry32 stream.
// Effects, user input, speech, and visitor rolls never draw from it.
export function courseRandom(s) {
  if (s?.layoutRng==null) return Math.random();
  let value=s.layoutRng=(s.layoutRng+0x6d2b79f5)>>>0;
  value=Math.imul(value^(value>>>15),value|1);
  value^=value+Math.imul(value^(value>>>7),value|61);
  return ((value^(value>>>14))>>>0)/4294967296;
}
function fortuneRoute(runner,course) {
  // Preserve the old stadium layouts. The newly selectable standard
  // distances use CY's ordinary meal spacing on every map.
  if (isSprint(course) || (course.id==='custom' && sceneFor(runner,course)==='stadium')) return false;
  return course.duel?.ownerId ? course.duel.ownerId==='cy' : runner?.fortune;
}
function layoutFactor(s) {
  if (isSprint(s.course)) return 1;
  // Use the nominal lane speed for swimmers even if Chen hosted the run.
  if (canSwim(s.scene,s.runner)) return 1;
  return s.course.duel?.ownerId ? (['chen','chase'].includes(s.course.duel.ownerId)?1.2:1) : s.speedFactor;
}
export function layoutSpeed(s,meters) {
  return speed(courseTier(s.course,meters))*layoutFactor(s);
}
export function foodFor(runner,course,day=new Date().getDay()) {
  day=course.duel?.day ?? day;
  const scene=sceneFor(runner,course);
  if (course.id==='chase' || (course.id==='custom' && course.food==='none')) return [];
  if (scene==='christmas') return christmasFood;
  if (course.food==='none' && !fortuneRoute(runner,course) && !isHoliday(scene)) return [];
  if (scene==='festival') return festivalFood;
  if (scene==='romance') return romanceFood;
  if (scene==='tokyo') return tokyoFood;
  const meals=course.food==='few' && course.id!=='endless' ? familiar : [...familiar,...extra];
  return scene==='shanghai' && day===4 ? [...meals,'kfc-bucket'] : meals;
}
const extra = ['chicken','burger','ramen'];
export const punchInterval = 1;
export const punchCapacity = 3;
export const liftPoints = 10;
export const comboSteps = [
  {count:5, multiplier:1.1},
  {count:10, multiplier:1.2},
  {count:25, multiplier:1.5},
  {count:50, multiplier:2},
  {count:100, multiplier:3}
];
export const secondsPerTier = 10;
export const mealInterval = 10;
export const richInterval = 15;
export function mealSeconds(scene,rich=false) {
  return (rich ? richInterval : mealInterval)+(scene==='christmas' ? 5 : 0);
}
export function recoveryStep(runner) {
  return secondsPerTier / (runner?.recoveryRate || 1);
}
export const stopTime = 1.95;
// One slow kilometer takes 30 seconds to play and 8:20 on the running report.
// Keep scrolling, jump timing and recovery on the unscaled game clock.
const slowKmSeconds = 30;
export const paceScale = 500/slowKmSeconds;
export const metersPerUnit = 1000/(speed(0)*slowKmSeconds);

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
  const step = isSprint(s.course)?secondsPerTier:recoveryStep(s.runner);
  const limit = Math.floor((s.recovery+1e-7) / step);
  s.tier = Math.min(top,limit);
  s.velocity = speed(s.tier)*s.speedFactor;
  s.nextGear = top > limit ? Math.ceil((limit+1)*step-s.recovery-1e-7) : 0;
  if (s.dizzy>0 && !s.runner.steadyPace) {
    s.tier=0;
    s.velocity=speed(0)*.76*s.speedFactor;
  }
  if (s.boost) s.velocity*=1+boostExtra(s.boost,drinksFor(s.course));
}
export function drinkWine(s) {
  s.dizzy=wineDuration;
  if (!s.runner.steadyPace) s.boost=null;
  if (!s.runner.steadyPace) {s.recovery=0;s.slowed=true;}
  refreshPace(s);
}

export function comboLimit(s) {
  if (s.runner?.seal) return 20;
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

// Distances are in meters. Endless mode follows the same three pace tiers.
function coffeeGap(s,meters,first=false) {
  const course=s.course;
  const tier=course.id==='custom' ? 2 : courseTier(course,meters);
  const spacing=1+1.15*Math.max(0,1-tier)+.65*Math.max(0,2-tier);
  return spacing*(first ? 350+courseRandom(s)*150 : 680+courseRandom(s)*440);
}

// Drinks use a separate seeded sequence. Missing a bottle or changing
// characters must never move later pickups or consume the food RNG.
function drinkJitter(c,i) {
  return courseRandom({layoutRng:(c.duel?.seed^Math.imul(i+1,0x517cc1b7))>>>0})-.5;
}
function trackSeconds(c,i) {
  const jitter=drinkJitter(c,i)*1.55;
  // A full can covers six seconds of normal track. Leave space for
  // another jump after the sprint without moving any shared pickup.
  if (c.energy && !c.legacyDrinks) {
    if (!c.sport) return 4.5+i*6.5+jitter;
    return 4.5+Math.floor(i/2)*12.4+(i%2)*5.7+jitter;
  }
  return 4.5+Math.floor(i/2)*9.8+(i%2)*5.7+jitter;
}
// Alternate standalone hurdles with cans collected at the top of a jump.
// Keep the layout independent of catches and actual speed. In short gaps
// leave out the intermediate hurdle to allow a full landing.
function nextHurdle(s) {
  const c=s.course, pace=speed(tiers[c.pace]);
  if (!s.group) return trackSeconds(c,0)*.55*pace;
  const n=s.group-1, i=2*Math.floor(n/3), gold=trackSeconds(c,i+1);
  if (n%3===0) return (trackSeconds(c,i)+gold)*.5*pace;
  if (n%3===1) return gold*pace;
  const blue=trackSeconds(c,i+2);
  if (blue-gold>=(c.energy && !c.legacyDrinks?4.6:3.6)) return (gold+blue)*.5*pace;
  s.group++;
  return (blue+trackSeconds(c,i+3))*.5*pace;
}
function nextDrink(s) {
  const c=s.course,i=s.drinkIndex;
  if (c.id==='chase' || (!c.sport && !c.energy)) return Infinity;
  if (isDrinkTrack(c)) {
    // Alternate long and short gaps to suit the 5 s bottle and 3 s can.
    // Only the seed and distance decide where a drink sits, even on a miss.
    const seconds=trackSeconds(c,i);
    const at=seconds*speed(tiers[c.pace])*metersPerUnit;
    return at<(c.target??Infinity)-25 ? at : Infinity;
  }
  const jitter=drinkJitter(c,i);
  let at;
  switch (c.id) {
    case 'timed': at=([380,1040,1850][i] ?? Infinity)+jitter*80;break;
    case 'love520':
    case 'easy':
      if (i===2 && jitter<-.15) return Infinity;
      at=([1100,4340,7850][i] ?? Infinity)+jitter*540;
      break;
    case 'love770':
    case 'medium': at=680+i*1360+jitter*390;break;
    case 'love1314':
    case 'hard': at=530+i*1030+jitter*280;break;
    case 'endless':
      at=850+Math.min(i,6)*1600+Math.min(8,Math.max(0,i-6))*1200+Math.max(0,i-14)*980+jitter*300;
      break;
    case 'custom':
      if (c.target===1000) at=([260,625][i] ?? Infinity)+jitter*40;
      else at=365+i*(c.timeLimit?710:1030)+jitter*135;
      break;
    default: return Infinity;
  }
  if (at>=(c.target??Infinity)-95) return Infinity;
  if (!isWaterScene(s.scene)) return at;
  // Reserve the same meter on the shore and reef. Match the swimmer's
  // 15 s / 12 s breaks even for a challenger who stays on the beach.
  let meters=0, seconds=0;
  if (c.id==='endless') {
    while (meters<20000 && meters+speed(courseTier(c,meters))*metersPerUnit<=at) {
      meters+=speed(courseTier(c,meters))*metersPerUnit;
      seconds++;
    }
  }
  const rate=speed(courseTier(c,meters))*metersPerUnit;
  const phase=(seconds+(at-meters)/rate)%27;
  const shift=phase<2 ? 2-phase : phase>25 ? 25-phase :
    phase>13 && phase<15 ? 13-phase : phase>=15 && phase<17 ? 17-phase : 0;
  return Math.min(at+shift*rate,(c.target??Infinity)-95);
}

export function placeDrink(s,x,y=1.65) {
  const {id,sport,energy}=s.course, i=s.drinkIndex;
  const gold=energy && (!sport || (id==='timed' ? i===2 :
    id==='medium' || id==='love770' ? i%4===3 : id==='endless' ? s.drinkAt>=10000 && i%2===1 : i%2===1));
  s.weights.push({x,y,phase:i,drink:gold?'energy':'sport'});
  s.drinkIndex++;
  s.drinkAt=nextDrink(s);
}

// Resolve the same menu preset for the picker and the actual start. This
// step never generates obstacles, advances the seed or edits a saved draft.
export function effectiveCourse(runner,course,scene=sceneFor(runner,course)) {
  // Old locked romance challenges can explicitly have no food.
  const noMeals=course.id==='chase' || (course.food==='none' &&
    (course.id==='custom' || (scene==='romance' && course.duel?.locked)));
  if (isWaterScene(scene) && course.id!=='chase') course={...course,coffee:false,food:!noMeals && course.food==='none'?'few':course.food};
  // Festival meals apply to all runners. Never mutate the saved custom course.
  if (isHoliday(scene) || fortuneRoute(runner,course)) {
    course={...course};
    if (!noMeals && course.food==='none') course.food='few';
    if ((course.id==='beginner' || course.id==='warmup') && (scene!=='romance' || fortuneRoute(runner,course))) course.weights='none';
  }
  return course;
}

export function startCourse(s,course,day=new Date().getDay()) {
  day=course.duel?.day ?? day;
  s.layoutRng=course.duel?.seed;
  s.layoutOffset=0;
  s.scene=sceneFor(s.runner,course);
  s.holiday=isHoliday(s.scene);
  s.coins=!isSprint(course) && !s.runner.chase && pickupKind(s.scene,s.runner)==='coin';
  course=effectiveCourse(s.runner,course,s.scene);
  // CY can still collect coins when joining a no-food course; it would
  // be impossible to refill a hunger timer on that course.
  s.hungry=course.food!=='none' && Boolean(s.holiday || s.coins || s.runner?.seal || isWaterScene(s.scene));
  s.course=course;
  Object.assign(s, {
    meals:0, hungerRemaining:mealInterval, mealCapacity:mealInterval,
    snack:null,snackTime:0,blasts:0,lastBlast:-Infinity,lastHazard:-Infinity,lastGround:-Infinity,
    boost:null, drinkIndex:0, drinkCount:0, hurdleHits:0, hurdlesCleared:0,
    meters:0, skipped:0, recovery:Infinity, pit:0, fall:null, falls:0,
    speedFactor:isSprint(course) ? 1 : s.runner.speedFactor || 1, slowed:false,
    bucketDay:s.scene==='shanghai' && day===4 && course.food!=='none',
    dizzy:0, nextWine:s.scene==='christmas' || s.scene==='romance' ? 3+Math.floor(courseRandom(s)*2) : Infinity,
    score:0, topCombo:0, calories:0, sweets:0, finished:false,
    nextWell:180+courseRandom(s)*100, nextCoffee:coffeeGap(s,0,true),
    nextFood:0, group:0, rewardGroups:0, lastFood:-Infinity, lastWeight:-Infinity
  });
  s.drinkAt=nextDrink(s);
  resetCombo(s);
  refreshPace(s);
  s.nextX = course.hurdles && isDrinkTrack(course) ? nextHurdle(s) : layoutSpeed(s,0)*3 + 3.9;
  if (course.id==='chase') s.nextX=layoutSpeed(s,0)*2.7;
  if (isWaterScene(s.scene) && course.duel?.ownerId==='seal') s.nextX=7.95;
  s.foes = [];
  s.weights = [];
  if (s.scene!=='snow' && s.scene!=='pool') fillCourse(s);
}

function interval(s,tier,density) {
  const seconds = density < 1 ? 3.65 - 1.94*density : 1.71 - .45*(density-1);
  // Even an immediate fall back to slow speed must leave the next pickup in reach.
  return Math.min(9.8, speed(tier)*seconds*(.94+courseRandom(s)*.12));
}

// One encounter per road position: a ground jump, a high pass underneath, or
// open road. Each reward trail occupies the clear lane for that encounter.
function placeGroup(s) {
  const course=s.course;
  const x=s.nextX;
  const at=(course.duel ? x : x-s.skipped)*metersPerUnit;
  const tier=courseTier(course,at);
  const ramping=course.id==='endless';
  let density = 0;
  if (ramping) density=tier;
  else if (course.food==='many' || course.weights==='many') density=2;
  else if (course.food==='normal' || course.weights==='normal') density=1;
  const maxSpeed=speed(ramping ? courseTier(course,at+180) : tier);
  // CY has time to jump for either food or coins, land, and then jump again.
  const feast=s.holiday || fortuneRoute(s.runner,course);
  const minimum=feast ? 2.12 : 0;
  // The companion takes the first meal and may take another every 10 s.
  // Keep room for a second personal meal even around a hazard on sparse routes.
  const shared=s.holiday && (course.duel?.ownerId ? course.duel.ownerId==='duo' : s.runner.duo);
  const gap=shared && course.food==='few' ? maxSpeed*(2.61+courseRandom(s)*.28) :
    Math.max(interval(s,tier,density),maxSpeed*minimum)*layoutFactor(s);
  s.nextX += gap;
  const first=s.group++ === 0;
  const clearFinish = course.target !== null && course.target-at < 3.27*metersPerUnit;
  const nearTurn = course.target === null && Math.abs(at - Math.round(at/50000)*50000)<3.72*metersPerUnit;
  const mayPlace = !clearFinish && !nearTurn;
  const hasWells = ramping ? tier>1 && courseRandom(s)<tier-1 : course.wells;
  const clearLane = !feast && first;
  const extraRoom=!shared || (s.nextFood>=2 && x-s.lastHazard>speed(tier)*6);
  const reach=s.scene==='romance' ? maxSpeed*layoutFactor(s) : speed(tier);
  const room = course.food==='none' || !feast || (extraRoom && x-s.lastHazard>speed(tier)*3.8 && x-s.lastGround<reach*4.1);
  const well = mayPlace && !clearLane && room && hasWells && at>=s.nextWell;
  // Keep hazards separate and always leave a chance to eat after a setback.
  const blast = s.scene==='festival' && !first && !well && mayPlace && room &&
    x>speed(tier)*12 && x-s.lastBlast>speed(tier)*28 && courseRandom(s)<.043;
  // Couples stay behind the running line. A seeded gap keeps dates out of
  // the path of drinks, away from wells, and gives runners time to eat.
  const couple=s.scene==='romance' && !well && mayPlace && room && at<s.drinkAt &&
    x>maxSpeed*6 && x-s.lastHazard>maxSpeed*(14+((course.duel?.seed ?? 0)%7));
  // A bottle gets an open upper lane, never on top of a hazard.
  // Preserve meals even on a regular route: a hungry runner may join it.
  const hurdle=course.hurdles && s.scene==='stadium' && mayPlace && !well && s.group%3===1;
  const bottle=mayPlace && !well && !blast && at>=s.drinkAt;
  const wantFood = !clearLane && course.food!=='none' && (ramping || course.food!=='few' || x-s.lastFood>=speed(tier)*2.55);
  let high = false;
  if (well || blast || couple || hurdle) {
    s.foes.push({kind:well?'well':hurdle?'hurdle':couple?'couple':'firecracker',x:x+s.layoutOffset,air:false});
    s.lastHazard=x;
    if (well) s.nextWell = at + 450 + courseRandom(s)*340;
    else if (blast) s.lastBlast=x;
  } else if (mayPlace && (wantFood || (course.food!=='none' && feast && s.lastHazard>s.lastFood))) {
    const variety = ramping ? Math.min(1,tier) : Number(course.food !== 'few');
    let kind = familiar[s.nextFood%familiar.length];
    if (!first && courseRandom(s)<.45*variety) kind = extra[s.nextFood%extra.length];
    if (s.bucketDay && s.nextFood%7===2) kind='kfc-bucket';
    if (s.scene==='tokyo') kind=tokyoFood[s.nextFood%tokyoFood.length];
    if (s.scene==='festival') kind=festivalFood[s.nextFood%festivalFood.length];
    if (s.scene==='christmas' || s.scene==='romance') {
      const meals=s.scene==='romance' ? romanceMeals : christmasMeals;
      kind=meals[s.nextFood%meals.length];
      // Keep each cup far enough apart to let even a fast runner recover.
      if (s.nextFood>=s.nextWine) {
        kind='mulled-wine';
        s.nextWine=s.nextFood+13+Math.floor(courseRandom(s)*5);
      }
    }
    const flying = ramping ? Math.max(0,tier-1) : Number(course.food==='many');
    high = !bottle && !first && courseRandom(s)<flying*.31;
    if (feast && (s.lastHazard>s.lastFood || x-s.lastGround>speed(tier)*3.5 || (shared && s.nextFood===1))) high=false;
    if (!high) s.lastGround=x;
    s.foes.push({kind,x:x+s.layoutOffset,air:high});
    s.nextFood++;
    s.lastFood=x;
  }

  const sparse=!ramping && course.weights==='few' && density===2;
  const easyCoins=feast && course.id==='easy';
  const safeGap=10.6;
  const hasWeights=course.weights!=='none' && (easyCoins ? s.group%2===1 :
    !sparse || s.group%2===1 || x-s.lastWeight+gap*(feast?1.5:1)>safeGap);
  // A normal runner collects the safe lane. CY eats the snack and then collects
  // coins halfway to the next encounter, with time to land before the next one.
  const finish=course.target===null ? Infinity : course.target/metersPerUnit+(course.duel?0:s.skipped);
  const between=feast || (!hurdle && !first && !high && wantFood && s.rewardGroups%3===2 && !clearFinish);
  const center=between ? x+gap*.5 : x;
  // When shifting a pickup toward the middle of a gap, retain one on the
  // safe arc if the preceding pickup would otherwise be out of combo range.
  const bridge=!feast && between && hasWeights && center-s.lastWeight>safeGap;
  if (bridge) {
    s.weights.push({x:x+s.layoutOffset,y:bottle?1.54:1.68,phase:0});
    s.lastWeight=x;
  }
  const roomForTrail=center<finish;
  const rewardLane=feast ? s.rewardGroups%2===1 : (well || blast || hurdle || (!high && wantFood));
  const overhead=feast ? rewardLane : between ? false : (well || blast || hurdle || wantFood ? rewardLane : !bottle && s.rewardGroups%2===1);
  // Leave a gap between the drink and a trail following the same jump.
  const stacked=bottle && (bridge || (overhead && hasWeights && !between));
  if (bottle) {
    placeDrink(s,x+s.layoutOffset,stacked?2.2:1.65);
    if (!course.legacyDrinks && s.weights.at(-1).drink==='energy') {
      // Space the next few hazards for double speed, even if the host
      // misses this can. Challengers always get exactly the same layout.
      s.energyLaneEnd=x+6*maxSpeed*layoutFactor(s);
    }
  }
  if (x<s.energyLaneEnd) s.nextX=Math.max(s.nextX,x+2.25*maxSpeed*layoutFactor(s));
  const wantsCoffee=!bottle && !couple && course.coffee && at>=s.nextCoffee && !well && !blast && !clearFinish && !nearTurn;
  if (hasWeights && roomForTrail) {
    let count=sparse || density<.5 ? 1 : density<1.5 ? 3 : 4;
    if (clearFinish || finish-center<.8) count=1;
    const spacing=feast ? Math.min(.36,(gap-2.1)/Math.max(1,count-1)) : .37;
    for(let i=0;i<count;i++) {
      const offset=(i-(count-1)/2)*spacing;
      const y=overhead ? (stacked?1.54:1.68)-.48*Math.abs(offset) : .48;
      s.weights.push({x:center+offset+s.layoutOffset, y, phase:i*1.2});
    }
    s.rewardGroups++;
    s.lastWeight=center;
  }
  if (wantsCoffee && roomForTrail) {
    const offset=hasWeights ? Math.min(.95,gap*.27) : 0;
    const coffeeX=between && !feast ? x+.49 : center+offset;
    if (coffeeX<finish-.1) {
      s.weights.push({x:coffeeX+s.layoutOffset, y:overhead || (between && !feast) ? 1.31 : .48, phase:x,
        heal:s.scene==='christmas'?'apple':'coffee'});
      s.nextCoffee = at+coffeeGap(s,at);
    }
  }
}
export function fillCourse(s) {
  if (s.course.id==='chase') return fillChase(s,s.distance+9,layoutSpeed(s,0),courseRandom,metersPerUnit);
  if (isWaterScene(s.scene)) return;
  const ahead=s.distance+(s.course.energy && !s.course.legacyDrinks ? 9 : s.runner?.seal ? 7.5 : 5.5);
  if (isDrinkTrack(s.course)) {
    if (s.course.hurdles) {
      const end=((s.course.target ?? Infinity)-25)/metersPerUnit;
      while (s.nextX<ahead && s.nextX<end) {
        s.foes.push({kind:'hurdle',x:s.nextX,air:false});
        s.group++;
        s.nextX=nextHurdle(s);
      }
    }
    while (s.drinkAt/metersPerUnit<ahead) {
      placeDrink(s,s.drinkAt/metersPerUnit);
    }
    return;
  }
  // On a fall the camera advances, but race meters do not. Keep the layout
  // cursor in race coordinates and translate only the pending objects.
  s.layoutOffset ??= 0; // pre-challenge checkpoint
  if (s.course.duel && s.skipped!==s.layoutOffset) {
    const shift=s.skipped-s.layoutOffset;
    for (const item of [...s.foes,...s.weights]) {
      if (item.x>s.distance && !item.passed && !item.eaten) item.x+=shift;
    }
    s.layoutOffset=s.skipped;
  }
  while (s.nextX+s.layoutOffset < ahead &&
         (s.course.target===null || (s.nextX+s.layoutOffset-s.skipped)*metersPerUnit<s.course.target)) {
    placeGroup(s);
  }
}

// Distance, reported time and calories all integrate the same running segments.
export function advanceRun(s,dt,speedScale=1,jumpVelocity) {
  refreshPace(s);
  if (speedScale<1) s.slowed=true;
  s.velocity=jumpVelocity ?? s.velocity*speedScale;
  // The surfer stops exactly at the wave. CY keeps the entire jump
  // and checks her distance on landing, even when she passes 500 m.
  const target=s.course.target ?? Infinity;
  const wave=s.seal ? Infinity : s.sea?.breakMeters ?? Infinity;
  const end=wave<target-1e-7 ? wave : target;
  const remaining = end-s.meters;
  const stepMeters = dt*s.velocity*metersPerUnit;
  const traveled = remaining-stepMeters<1e-7 ? remaining : stepMeters;
  // A wave starts on the next fixed tick. Keep the full tick on the game
  // clock so every movement remains represented in the 120 Hz recording.
  const seconds = !s.velocity || end<target ? dt : traveled/(s.velocity*metersPerUnit);
  s.meters += traveled;
  s.distance = s.meters/metersPerUnit + s.skipped;
  s.time += seconds;
  if (s.boost) {
    s.boost.elapsed+=seconds;
    if (s.boost.elapsed+1e-7>=drinksFor(s.course)[s.boost.kind].seconds) s.boost=null;
  }
  if (s.dizzy>0) {
    s.dizzy=Math.max(0,s.dizzy-seconds);
    if (s.dizzy<1e-7) {
      s.dizzy=0;
      refreshPace(s);
    }
  } else s.recovery += seconds;
  s.calories += traveled*(.052+.010*s.tier)*s.speedFactor;
  if (traveled>=remaining) {
    s.meters=end;
    s.finished=end===s.course.target;
  }
}
