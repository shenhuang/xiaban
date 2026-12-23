// Board physics runs on the same 120 Hz clock as the runners. Horizontal
// positions use course units, heights use body lengths. Neither depends on DPR.
import {isSelf} from './self-runner.js?v=night101';
import {courseRandom,canSnow} from './race.js?v=night102';

export const snowCourse={id:'snowboard',name:'单板滑雪',scene:'snow',target:null,timeLimit:90,
  pace:'medium',food:'none',weights:'none',coffee:false,wells:false,sport:false,energy:false};
export const snowName=runner=>runner.self && runner.id!=='self-male'?'双板滑雪':'单板滑雪';
export const edgePoints=10, edgeFraction=.20;
// A grab earns points immediately. Only reaching a new threshold calls
// the announcer. B recognises the third grab without changing its value.
const thresholds=[3,5,7,10,15];
export const grades=['','B','A','S','SS','SSS'];
const awards=[50,50,75,100,150,250];
export function trickTier(chain) {
  for (let i=thresholds.length-1;i>=0;i--) if (chain>=thresholds[i]) return i+1;
  return 0;
}
export const isRankUp=chain=>thresholds.includes(chain);
export const trickPoints=chain=>chain>0?awards[trickTier(chain)]:0;
export const snowTip='轻点跳，长按转圈，亮圈松手做动作 +50。连招依次为 3 连 B、5 连 A +75、7 连 S +100、10 连 SS +150、15 连起 SSS +250。落雪断连。滑上障碍提速，斜纹起跳 +10。摔倒扣心不扣分。';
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
// A resumed run still competes with records from the rules it started
// under. Distance runs predate versioned keys.
export const goalKey=(c,b)=>'snow-best-'+(b?.legacy?'':b?.scoreVersion===2?'v2-':'v3-')+(c.timeLimit?'t'+c.timeLimit:'m'+c.target);
export const goalName=c=>c.timeLimit?c.timeLimit+' 秒':c.target+' 米';

const initialSpeed=2.15,acceleration=.009,speedGain=.48;
const airTime=.86, peak=1.05, turnDistance=.35*initialSpeed;
export const metresPerStep=4.5,glowDuration=.74;
export const turnSeconds=s=>turnDistance/s.velocity;
export const freezeTicks=15;
export const kmhPerUnit=metresPerStep*3.6,topKmh=65;
export const atTopSpeed=s=>s.velocity>=topKmh/kmhPerUnit;
const railGain=.1,edgeGain=2;
const nose=.12,lip=.24,boardNose=.62;
// After a grab the extended nose can touch first. Do not award any
// sliding distance until the binding centre actually crosses the lip.
const reach=b=>b.turns===3 && b.glow>0 && !b.diving?boardNose:nose;
function speed(b,ahead=0) {
  const base=initialSpeed+Math.min(speedGain,acceleration*((b.streakTime||0)+ahead));
  return Math.min(topKmh/kmhPerUnit,base+(b.railKmh||0)/kmhPerUnit);
}
function gainSpeed(s,kmh) {
  const b=s.board;
  b.railKmh=Math.min(topKmh-initialSpeed*kmhPerUnit,(b.railKmh||0)+kmh);
  s.velocity=speed(b);
}
// Descending root of (launch + 4 * peak * p) * (1 - p) = height.
function deckTime(launch,height) {
  const offset=launch/(4*peak);
  return airTime*(1-offset+Math.sqrt((1+offset)**2-height/peak))/2;
}
// Choose the gap once, before the next feature comes into view.
// Released jumps never retarget a feature.
function railGap(s,width) {
  const b=s.board,roll=courseRandom(s),v=speed(b);
  if (v<2.6) return 4.3+2.45*roll;
  const triple=turnDistance*3;
  // This rail is queued seven units ahead. Allow for both its own
  // speed gains and the previous rail if its exit is still ahead.
  const previous=b.rails[b.rails.length-1];
  const pending=previous && previous.x+previous.width>=s.distance;
  const gain=(width+(pending?previous.width:0))*metresPerStep*railGain+(pending?2:1)*edgeGain;
  const approach=(b.next+width-s.distance)/v;
  if (speed(b,approach)*kmhPerUnit+gain>=topKmh) {
    // At the cap, 4.61–4.69 covers both ends of the release window:
    // a nose catch off the first stripe, or time to jump off the next rail.
    const launch=Math.min(topKmh/kmhPerUnit,v+edgeGain/kmhPerUnit);
    return triple+.58*launch+.03+.07*roll;
  }
  if (roll<.55) return triple+.58*v-.16+.30*(roll/.55);
  // A late release can use 0.96 s of travel in addition to the spins.
  // Allow for speed earned before take-off and a further 0.42 s on snow.
  const takeoff=Math.min(topKmh/kmhPerUnit,v+.29);
  return triple+1.38*takeoff+.85*((roll-.55)/.45);
}
// Wind into a boardslide only on a descending contact. Project at most
// 150 ms at the same 120 Hz speed ramp and lip tolerances as stepSnow.
export function railApproach(s) {
  const b=s.board;
  if (!b || b.down || b.diving || b.railEnd || s.leap<.44) return 0;
  for (const rail of b.rails) {
    if (rail.passed || s.air<rail.height) continue;
    const time=deckTime(b.launch,rail.height)-s.leap;
    const ticks=Math.ceil(time*120);
    if (ticks<1 || ticks>18) continue;
    let x=s.distance;
    for (let i=1;i<=ticks;i++) x+=speed(b,i/120)/120;
    if (rail.x<=x+reach(b) && x<=rail.x+rail.width-lip)
      return (19-ticks)/18*crossBoard(x-rail.x);
  }
  return 0;
}
// A nose-first contact pivots across the box as the bindings arrive.
export const crossBoard=offset=>Math.max(0,Math.min(1,1+offset/boardNose));
const trickStats=()=>({grabs:0,grabScore:0,chain:0,bestChain:0,edgeFlash:0,lastAward:0});
// An old save contains points already banked but no count of successful
// grabs. Carry the total forward once, without replaying a bonus or a voice.
export function restoreSnow(s) {
  const b=s.board;
  if (b.ticks===undefined) {
    // Old checkpoints lack the first part of the input stream.
    b.ticks=Math.round(s.time*120);
    b.samples=[];
    b.stride=Math.max(120,b.ticks+1);
  } else if (Array.isArray(b.inputs)) cancelSnow(s);
  if (b.grabs!==undefined) {
    b.scoreVersion??=b.legacy?1:2;
    // Only night86 lacks lastAward. Recover the value it actually paid
    // without recalculating past grabs under today's thresholds.
    b.lastAward??=[0,50,75,100][Math.min(b.chain,3)];
    return;
  }
  Object.assign(b,trickStats(),{scoreVersion:1,legacy:{score:s.score,perfects:b.perfects??0}});
  if (b.label?.startsWith('压线 ')) b.edgeFlash=b.fade;
  delete b.railStart;
  delete b.label;
  delete b.fade;
}
export function startSnow(s,record=true) {
  s.lives=4;
  s.board={ticks:0,...(record?{inputs:[],samples:[],stride:120}:{}),scoreVersion:3,rails:[],next:6.3,index:0,down:0,turns:0,spins:0,grinds:0,railKmh:0,perfects:0,streakTime:0,glow:0,
    ...trickStats(),railEnd:0,slid:0,faceplant:false,launch:0,hang:0,freeze:0,trick:0};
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
    const gap=railGap(s,width);
    b.rails.push({x:b.next,width,height,kind});
    b.next+=width+gap;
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
  if (b.inputs) {
    if (b.inputs.length>=150) b.inputs=null;
    else b.inputs.push([b.ticks,s.input==null?0:null]);
  }
  b.launch=s.air;
  const perfect=onEdge(s);
  if (perfect) {
    b.perfects=(b.perfects||0)+1;
    s.score+=edgePoints;
    gainSpeed(s,edgeGain);
  }
  b.edgeFlash=perfect?.9:0;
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
    b.edgeFlash=0;
  } else {
    // A plain hop between boxes preserves the chain. Even a buffered
    // take-off from snow breaks it before the next jump starts.
    b.chain=b.glow=0;
    play('powder');
  }
  if (s.queued>0) jumpSnow(s,play);
}
function fall(s,faceplant,play,headplant=false) {
  const b=s.board;
  s.falls++;
  s.lives--;
  b.faceplant=faceplant;
  b.headplant=headplant;
  b.down=fallTime(b);
  b.cue=b.armed=b.diving=false;
  b.wait=null;
  b.glow=b.streakTime=s.velocity=b.railKmh=b.turns=b.railEnd=s.air=s.queued=0;
  s.leap=-1;
  b.edgeFlash=b.chain=0;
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
  b.grabs++;
  b.chain++;
  b.bestChain=Math.max(b.bestChain,b.chain);
  const points=trickPoints(b.chain);
  b.lastAward=points;
  b.grabScore+=points;
  s.score+=points;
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
function stopHold(b,sign) {
  const jump=b.inputs?.[b.inputs.length-1];
  if (Array.isArray(jump) && jump[1]===null) jump[1]=sign*(b.ticks-jump[0]+1);
}
export function cancelSnow(s) {stopHold(s.board,-1);}
export function releaseSnow(s,play) {
  stopHold(s.board,1);
  const b=s.board;
  if (!b.cue || s.input==null || b.diving || b.down || b.freeze) return;
  if (b.wait!=null) celebrate(s,play);
  else b.armed=true;
}
// Keep a bounded second track for very long custom games. Uniformly thin
// samples as the run grows so even an oversized trace covers the finish.
function sampleSnow(s) {
  const b=s.board;
  if (!b.samples || b.ticks%b.stride) return;
  const pose=b.down?(b.headplant?3:b.faceplant?2:1):b.railEnd?4:s.leap<0?0:
    b.turns===3 && b.glow>.42?5+b.trick:5;
  b.samples.push([s.meters,Math.min(15,Math.round(s.air*10))*16+pose]);
  if (b.samples.length===100) {
    b.samples=b.samples.filter((_,i)=>i%2);
    b.stride*=2;
  }
}

export function advanceStage(s,dt) {
  if (s.runner?.id!=='self-bag' && s.runner?.id!=='self-heli') return;
  const b=s.board;
  b.stage=Math.min(1,Math.max(0,(b.stage||0)+(trickTier(b.chain)>=3?dt/.85:-dt/.55)));
}

export function stepSnow(s,dt,play) {
  advanceSnow(s,dt,play);
  sampleSnow(s);
}
function advanceSnow(s,dt,play) {
  const b=s.board;
  b.ticks++;
  if (b.freeze>0) {
    b.freeze--;
    return;
  }
  s.time+=dt;
  advanceStage(s,dt);
  b.edgeFlash=Math.max(0,b.edgeFlash-dt);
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
        if (!rail.passed && rail.x<=s.distance+nose && rail.x+rail.width>=s.distance && s.air<=rail.height) {
          rail.passed=rail.hit=true;
        }
      }
      if (s.leap>=airTime) fall(s,true,play,true);
      return;
    }
  } else if (b.railEnd) {
    // Distance on the box earns speed only. Exclude the lip tolerance.
    const travelled=Math.max(0,Math.min(s.distance,b.railEnd)-Math.max(old,b.railFrom))*metresPerStep;
    b.slid+=travelled;
    gainSpeed(s,travelled*railGain);
    // About a board nose of tolerance for a tap right at the lip.
    if (s.distance>=b.railEnd+.19) fall(s,true,play);
    return;
  }
  for (const rail of b.rails) {
    if (rail.passed || rail.x>s.distance+reach(b)) continue;
    const end=rail.x+rail.width;
    if (s.distance>end-lip) {rail.passed=true;continue;}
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
  if (!b || !Number.isSafeInteger(b.ticks) || b.ticks<0 || b.ticks>Math.ceil(s.time*120)+(b.grabs||0)*freezeTicks+1 ||
      !Number.isSafeInteger(b.stride) || b.stride<120 || !Array.isArray(b.samples) || b.samples.length>=100 ||
      b.samples.length!==Math.floor(b.ticks/b.stride) || b.samples.some(r=>!Array.isArray(r)||!nonnegative(r[0])||!Number.isInteger(r[1])) ||
      (b.inputs!=null && (!Array.isArray(b.inputs) || b.inputs.length>150 || b.inputs.some(r=>!Array.isArray(r) ||
        !Number.isSafeInteger(r[0]) || r[0]<0 || r[0]>b.ticks || (r[1]!==null && !Number.isSafeInteger(r[1])))))) return false;
  const valid=v=>v && ['id','scene','name','timeLimit','target','sport','energy','coffee','food','weights','wells','pace']
    .every(k=>v[k]===goal[k]) && v.duel && v.duel.scene==='snow' && v.duel.day===day &&
    ['seed','ownerId','locked','code'].every(k=>v.duel[k]===c.duel?.[k]) &&
    (v.duel.locked===true ? typeof v.duel.code==='string' && (v.duel.ownerId==='ziwei'||isSelf(v.duel.ownerId))
      : v.duel.locked===undefined && v.duel.code===undefined && v.duel.ownerId===runner.id);
  return canSnow(runner) && s.scene==='snow' && nonnegative(b.stage??0) && (b.stage??0)<=1 && valid(c) && valid(s.course) &&
    Number.isSafeInteger(c.duel.seed) && Number.isSafeInteger(s.layoutRng) && !s.sea && !s.chase && !s.boost &&
    Number.isInteger(s.lives) && s.lives>=1 && s.lives<=4 && Number.isFinite(Date.parse(s.startedAt)) &&
    [s.time,s.meters,s.distance,s.air,s.queued,s.velocity,b.down,b.turns,b.railKmh??0,b.slid,b.railFrom??0,b.railEnd,b.hang,b.launch,b.edgeFlash,b.streakTime??0,b.glow??0].every(nonnegative) &&
    (c.timeLimit?s.time<c.timeLimit:s.meters<c.target) && Math.abs(s.meters-s.distance*metresPerStep)<.001 &&
    [s.score,s.jumps,s.falls,b.index,b.spins,b.grinds,b.perfects??0,b.grabs,b.grabScore,b.chain,b.bestChain].every(n=>nonnegative(n)&&Number.isSafeInteger(n)) &&
    Number.isInteger(b.freeze??0) && (b.freeze??0)>=0 && (b.freeze??0)<=freezeTicks &&
    Number.isInteger(b.trick??0) && (b.trick??0)>=0 && (b.trick??0)<=trickCount &&
    (!b.freeze || (b.trick && b.turns===3 && b.glow===glowDuration)) &&
    (b.wait==null || (nonnegative(b.wait) && b.wait<=lateWindow+1e-8 && b.turns===3 && b.cue)) &&
    (!b.armed || (b.cue && b.turns>2 && b.turns<3)) && (!b.diving || (b.turns===3 && s.leap>=0)) &&
    Number.isFinite(s.leap) && s.leap>=-1 && s.leap<=airTime && b.down<=fallTime(b) && b.turns<=3 &&
    (b.railKmh??0)<=topKmh-initialSpeed*kmhPerUnit && nonnegative(b.next) && b.next>=s.distance && b.next<s.distance+20 &&
    (b.legacy?b.scoreVersion===1:b.scoreVersion===2 || b.scoreVersion===3) &&
    (b.lastAward===0 || awards.includes(b.lastAward) || (b.scoreVersion<3 && b.lastAward===200)) &&
    b.chain<=b.bestChain && b.bestChain<=b.grabs && b.grabs<=s.jumps && b.edgeFlash<=.9 &&
    (!b.legacy || (Number.isSafeInteger(b.legacy.score) && nonnegative(b.legacy.score) &&
      Number.isSafeInteger(b.legacy.perfects) && nonnegative(b.legacy.perfects) && b.legacy.perfects<=(b.perfects??0))) &&
    Array.isArray(b.rails) && b.rails.length<=4 &&
    b.rails.every(r=>[r.x,r.height,r.width].every(nonnegative) && [0,1,2,3].includes(r.kind));
}
