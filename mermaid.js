// This pickup has its own schedule. It must not move shared food, dumbbells,
// obstacles or drinks, even when a different runner accepts the challenge.
import {courseRandom,layoutSpeed} from './race.js?v=night124';
import {newCrush,afterRunning} from './sophia.js?v=night71';

export function startMagic(s,locked) {
  if (s.runner.id==='sophia' && s.scene==='beach' && locked)
    s.secretBottle={index:0,bottle:null};
  if (!s.runner.mermaid || s.scene==='playland') return;
  s.crush=newCrush();
  s.magic={value:s.sea?0:100,count:0,index:0,bottle:null,crossing:false};
}

export function magicTip(scene) {
  return scene==='beach'?'按住上浮，松开下潜。水下每秒回 4% 魔法，满了就想他，上岸跑到魔法耗尽。':
    scene==='playland'?'跟着浪花进出球池，按住上浮，松开下潜。不耗魔法，也不想他。':
    '接住药水，想他也能补心和魔法。魔法耗尽就结束！';
}

// Only the secret unlock runs on the encounter clock. An in-flight
// bottle (including one from an older save) keeps its position.
export function scheduleBottle(s,round) {
  const track=s.secretBottle;
  if (!round || !track || track.bottle) return;
  track.index=round;
  const roll={layoutRng:((s.course.duel?.seed||0)^Math.imul(round,0x91e10da5))>>>0};
  if (courseRandom(roll)<.85) track.bottle={x:s.distance+4.8,y:.48};
}

function placeBottle(s,track) {
  const n=track.index++;
  const roll={layoutRng:((s.course.duel?.seed||0)^Math.imul(n+1,0x91e10da5))>>>0};
  const delay=4.7+courseRandom(roll)*1.4;
  track.bottle={x:s.distance+delay*layoutSpeed(s,s.meters),y:n%2===0 ? 1.83 : .48};
}

// Wait until the lane has been generated before choosing a clear spot.
// Prefer the intended height, then the opposite lane. Never move a hazard.
function clearSlot(s,b) {
  let best=Infinity, x=b.x, y=b.y;
  for (const y1 of [b.y,2.31-b.y]) {
    for (const step of [0,1,-1,2,-2,3,-3]) {
      const x1=b.x+step*.36;
      let cost=Math.abs(step)+(y1===b.y?0:5);
      for (const f of s.foes) if (Math.abs(f.x-x1)<.78) {
        if (f.kind==='well' || f.kind==='hurdle' || f.kind==='urchin' || f.kind==='crab') cost+=y1<1?100:4;
        else if ((y1>1)===!!f.air) cost+=30;
      }
      for (const w of s.weights) if (Math.abs(w.x-x1)<.56 && Math.abs(y1-w.y)<.55) cost+=w.drink || w.heal?20:7;
      if (cost<best) {best=cost;x=x1;y=y1;}
    }
  }
  b.x=x;b.y=y;b.placed=true;
}

export function collectMagic(s,projection=1,travel=0) {
  const track=s.magic || s.secretBottle;
  if (!track || (s.sea?.wet && s.crush.phase!=='waiting')) return;
  if (s.magic && !track.bottle) placeBottle(s,track);
  const b=track.bottle;
  if (!b) return;
  if (!b.placed && b.x-s.distance<4.25) clearSlot(s,b);
  const dx=(b.x-s.distance)*projection;
  if (dx<-.5) track.bottle=null;
  // Same screen space as the other pickups, including a whole-lane skip
  // in a single tick on a wide screen with an active speed boost.
  if (dx>.49 || dx+travel<-.35 || Math.abs(b.y-s.air-.5)>.61) return;
  track.bottle=null;
  if (s.secretBottle) {
    delete s.secretBottle;
    return 'unlock';
  }
  track.value=Math.min(100,track.value+25);
  track.count++;
  return 'refill';
}

export const swimRefill=4;
export function advanceMagic(s,dt,scale,tone) {
  const m=s.magic, wet=s.sea?.wet;
  if (s.crush.phase==='waiting') {
    const before=m.value;
    m.value=wet ? Math.min(100,before+swimRefill*dt) : Math.max(0,before-dt*(s.sea ? 6.25 : 4.5));
    if (m.value<1e-7) {
      m.value=0;
      if (!s.sea) return 'empty';
      m.crossing=true;
      return;
    }
    if (!wet && before>20 && m.value<=20) tone(880,440,.19,0,'triangle',.14);
    if (wet && m.value>100-1e-7) {
      m.value=100;
      m.bottle=null;
      s.crush.wait=0;
    }
  }
  // Only the full, submerged form dreams on the beach. Away from water,
  // the normal 15–25 s wait applies even if only magic is missing.
  const wantsLove=s.sea ? wet && m.value===100 : m.value<100 || s.lives<s.runner.maxLives;
  afterRunning(s,dt,scale,tone,wantsLove);
}

export function endDream(s) {
  if (!s.magic) return;
  if (s.sea) s.magic.crossing=true;
  else s.magic.value=Math.min(100,s.magic.value+25);
}
