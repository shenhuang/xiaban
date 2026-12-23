// Only the sky and the menu rotate. The wave, the seal's jumps and Sophia's
// magic still own the actual crossings. Old courses have no tide field.
export const tides=['day','cycle','night'];
export const tideNames={day:'白天',cycle:'轮换',night:'黑夜'};
export const inkSeconds=3.8;
const smooth=n=>n<=0 ? 0 : n>=1 ? 1 : n*n*(3-2*n);
const daylight={night:0,dawn:false,second:false};
export const opensAtNight=(tide,runner)=>tide==='night' || (tide==='cycle' && !!runner.mermaid);
export const seaDanger=c=>!['warmup','beginner'].includes(c.id) && (c.id!=='custom' || c.wells);

// The order is also the v11 challenge encoding. Older courses omit
// seaLevel and retain their original jellyfish and eel schedules.
export const seaLevels=['easy','medium','hard'];
export const seaNames={easy:'简单',medium:'中等',hard:'困难'};
export function presetLevel(course) {
  if (course.id==='custom') return course.seaLevel ?? 'medium';
  if (course.id==='endless') return 'easy';
  return seaLevels.includes(course.id) ? course.id : 'medium';
}
export function diveLevel(course,meters) {
  if (!course.seaLevel || course.id!=='endless') return course.seaLevel;
  return seaLevels[meters>=20000?2:meters>=10000?1:0];
}

// Independent of food, drinks and player input. One roll per dive, also
// reproducible after a checkpoint, in a challenge or after rotating the phone.
function roll(s,key) {
  let n=(s.course.duel?.seed??0)^Math.imul(s.sea.stage+1,0x9e3779b1)^key;
  n=Math.imul(n^(n>>>16),0x21f0aaad);
  n=Math.imul(n^(n>>>15),0x735a2d97);
  return ((n^(n>>>15))>>>0)/4294967296;
}
export function beachLight(s,ahead=0) {
  if (s?.scene!=='beach' || !s.course.tide || s.course.tide==='day') return daylight;
  const a=s.sea, fixed=s.course.tide==='night';
  // Shore, dive, sunset, dive, night run, dive, sunrise, dive.
  const phase=a?.canSwim ? (a.stage+(s.runner.mermaid?5:0))%8 : Math.floor((s.time+ahead)/15)%8;
  const dawn=!fixed && phase===6;
  let night=fixed || phase>=3 && phase<=5 ? 1 : 0;
  if (!fixed && (phase===2 || dawn)) {
    let elapsed=a?.canSwim ? a.clock+ahead : (s.time+ahead)%15;
    // Fast laps must finish rotating before the next wave, even with boosts.
    if (a?.canSwim && a.breakMeters!=null) {
      const distance=s.runner.seal?500:a.shoreLength;
      if (distance>0) elapsed=Math.max(elapsed,9*(1-(a.breakMeters-s.meters)/distance));
    }
    night=smooth(elapsed/8);
    if (dawn) night=1-night;
  }
  const second=fixed ? !!((a?.stage??0)&2) : phase===5;
  return {night,dawn,second};
}

export const deepWater=s=>s.scene==='beach' && s.sea?.wet && beachLight(s).night===1;
// Each normal dive has one set of targets. Long mermaid dives repeat
// every four bonus slots. A drink can defer a jelly to the next free slot.
const jellyTargets={easy:[3],medium:[1,5],hard:[1,3,5]};
export function jellySlot(s,n,meters) {
  const a=s.sea, targets=jellyTargets[diveLevel(s.course,meters)];
  const slot=s.magic?n%8:n;
  if (slot===1) a.jellies=0;
  return slot>=targets[a.jellies??0];
}
export const jellyLane=(s,n)=>roll(s,300+n)<.48;
export const pearlDive=s=>roll(s,113)<.45;
export const octopusLane=s=>roll(s,117)<.5;
// Some dives hold the single octopus for the first eel's other lane.
export const pairedDive=s=>roll(s,118)<.30;
export function clearDive(a) {
  delete a.spray;
  delete a.inkAt;
  delete a.eel;
  delete a.eelCount;
  delete a.jellies;
  delete a.pearlPlaced;
  delete a.octopusPlaced;
}
// The octopus travels with the other fish. It jets away only at close
// range. Its short ink projectile stays on that lane and can miss.
export function startSpray(s,f,dx,cue) {
  f.eaten=true;
  if (s.crush && s.crush.phase!=='waiting') return;
  s.sea.spray={air:f.air,at:s.sea.clock,from:Math.max(.75,dx)};
  cue('ink');
}
export const sprayTravel=.46;
export const peekTime=.83, contactTime=1.28, tailTime=2.15;
function sendOctopus(s,air,delay) {
  s.foes.push({x:s.distance+6,kind:'octopus',air,ambushAt:s.sea.clock+delay});
  s.sea.octopusPlaced=true;
}
export function diveEvents(s,cue,hit) {
  const a=s.sea;
  if (!deepWater(s) || !seaDanger(s.course)) return;
  const {spray,eel,clock}=a;
  if (s.crush && s.crush.phase!=='waiting') {
    delete a.eel;
    delete a.spray;
    return;
  }
  if (spray) {
    const age=clock-spray.at;
    if (!spray.done && age>=sprayTravel) {
      spray.done=true;
      if (Math.abs((spray.air?1.35:0)-s.air)<.67) {
        a.inkAt=clock;
        a.inks=(a.inks||0)+1;
      }
    }
    if (age>sprayTravel*1.4) delete a.spray;
  }
  if (clock-a.inkAt>=inkSeconds) delete a.inkAt;
  // Only the interval changes. Even the third eel has room for its
  // full warning and tail before a normal twelve-second dive ends.
  const count=a.eelCount||0, level=diveLevel(s.course,s.meters);
  const jitter=roll(s,74+count);
  const at=level==='hard' ? 2.05+jitter*.35+count*3.6 :
    level==='medium' ? 3.05+jitter*.65+count*5.55 : 3.85+jitter*1.05+count*7.5;
  if (!eel && clock>=at &&
      (!s.magic || s.magic.value<88) && clock+tailTime<a.duration) {
    // Never redirect an ink jet already in flight.
    const air=a.spray ? !a.spray.air : roll(s,55+count)<.5;
    a.eel={at:clock,air,hit:false};
    if (!count && !a.octopusPlaced && pairedDive(s)) {
      // Startle when the eel lunges. The ink reaches the escape lane
      // between head and tail, even if the player has a speed boost.
      sendOctopus(s,!air,peekTime);
    }
    a.eelCount=count+1;
    cue('eel');
  }
  if (!eel) return;
  const age=clock-eel.at;
  if (!eel.rushed && age>=peekTime && age<contactTime) {
    eel.rushed=true;
    cue('rush');
  }
  if (age>tailTime+.55) {
    delete a.eel;
    if (!a.octopusPlaced && clock+2<a.duration) sendOctopus(s,octopusLane(s),.95);
  } else if (!eel.hit && age>=contactTime && age<=tailTime && (eel.air?s.air>.52:s.air<.88)) {
    eel.hit=true;
    if (!s.invulnerable) {
      a.shocks=(a.shocks||0)+1;
      cue('shock');
      hit('eel');
    }
  }
}
