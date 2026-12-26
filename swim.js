// Pool physics uses metres and seconds throughout. The animation clock
// advances on the block. Start the clock on push-off or loss of footing.
const poolLength=50, approach=2, diveDistance=4.75, maxPush=8.8;
export const poolLimits={min:poolLength,max:800,step:poolLength};
export const swimCentis=seconds=>Math.round(seconds*100);
const pad=n=>String(n).padStart(2,'0');
export function swimTime(seconds) {
  const n=swimCentis(seconds);
  return pad(Math.floor(n/6000))+':'+pad(Math.floor(n/100)%60)+'.'+pad(n%100);
}
const wallReady=.20, wallStart=.50, wallEnd=.74;
// Keep the pace, oxygen window and record category of in-progress night102 races.
const original={speed:4.5,accel:.8,kick:1,stroke:.24,goldStart:.74,goldEnd:.93,great:.92,good:.76};
const current={speed:5.4,accel:.58,kick:1.2,stroke:.20,goldStart:.72,goldEnd:1,great:.95,good:.88};
// The two saved boundaries mark the yellow band. Widen the final red
// window without changing the oxygen budget or the first yellow tick.
const reserve=1.08;
const extended={goldStart:current.goldStart/reserve,goldEnd:1/reserve};
const wider={...extended,goldEnd:.88};
// A mistimed breath breaks momentum until the next clean tap.
const cruise={...current,speed:3.65,great:.82,good:.68};
const recovery={...cruise,great:.95};
const rules=b=>b.version>=4 && !b.perfectFlow?(b.version>=7?recovery:cruise):b.version>=2?current:original;
// Keep the stopwatch and timing cues in real time. Scale the moving
// phases together to preserve distance and oxygen spent per stroke.
export const swimTempo=b=>b.version>=10 ? .75 : b.version===9 ? .9 : 1;
const seconds={ready:.65,slip:.6,splash:1.05,block:.75,false:1.2,dive:.68,kick:1.45,breath:.45,choke:1.5,wall:1.2,turn:.48};
export const wallDuration=b=>b.version>=12?1.6:seconds.wall;
// Older races used the entire window followed by a 480 ms turn.
function durationOf(b) {
  if (b.phase==='set') return b.delay;
  if (b.phase==='wall') return wallDuration(b);
  if (b.phase==='turn' && b.version>=3) return .225;
  if (b.phase==='dive'||b.phase==='kick'||b.phase==='breath') return seconds[b.phase]/swimTempo(b);
  return seconds[b.phase];
}
const stages=['ready','aim','slip','splash','block','set','false','start','dive','kick','fly','breath','drift','choke','approach','wall','turn'];
const idle=()=>{};
const setDelay=()=>1.35+Math.random()*1.2;

// Use the same sweep, angles and colour boundaries for input and drawing.
const diveGauge={sweep:1.2,shallow:12,deep:60};
const oldBands={perfectStart:.40,perfectEnd:.60,greatStart:.24,greatEnd:.76};
const bands={perfectStart:.38,perfectEnd:.62,greatStart:.22,greatEnd:.78};
export const diveBands=version=>version>=8?bands:oldBands;
export const diveAngle=p=>diveGauge.shallow+(diveGauge.deep-diveGauge.shallow)*p;
export function diveGrade(p,version=8) {
  const {perfectStart,perfectEnd,greatStart,greatEnd}=diveBands(version);
  return p>=perfectStart-1e-9 && p<=perfectEnd+1e-9?'PERFECT':
    p>=greatStart-1e-9 && p<=greatEnd+1e-9?'GREAT':'GOOD';
}
// Old saves keep the original scoring interval, even though its
// presentation now shares the same red target as the launch gauge.
export function breathGrade(b) {
  const {goldStart:a,goldEnd:z,oxygen:n}=b;
  if (b.version>=7) return n>=z?'PERFECT':n>=a?'GREAT':'GOOD';
  const error=Math.max(a-n,n-z);
  return error<=0?'PERFECT':error*(b.version>=5?reserve:1)<=.06+1e-9?'GREAT':'GOOD';
}
export const breathTarget=b=>b.version>=7?b.goldEnd:b.goldStart;
const sweepAt=t=>1-Math.abs(1-(t/diveGauge.sweep)%2);
// Keep the exact angle for the pose, splash and report. Each colour now
// has one launch distance and impulse, including on the reverse sweep.
const lossByGrade={PERFECT:0,GREAT:.36,GOOD:1};
function launchLoss(b) {
  if (b.version<8) return Math.abs(b.angle-diveAngle(.5))/(diveGauge.deep-diveAngle(.5));
  const p=(b.angle-diveGauge.shallow)/(diveGauge.deep-diveGauge.shallow);
  return lossByGrade[diveGrade(p,b.version)];
}
const flight=b=>b.version>=6?diveDistance-2.25*launchLoss(b):diveDistance;

const presets={easy:['简单',200],medium:['中等',400],hard:['困难',800]};
export function swimCourse(id=200) {
  const meters=Object.hasOwn(presets,id)?presets[id][1]:Number(id);
  const target=id==='endless'?null:meters>=poolLimits.min && meters<=poolLimits.max && meters%poolLength===0?meters:200;
  return {id:'butterfly',scene:'pool',level:target??'endless',target,name:target?target+' 米':'无限',weights:'none',food:'none',pace:'medium',
    sport:false,energy:false,coffee:false,wells:false};
}

export const swimEnd=b=>b.target??b.stopAt??Infinity;
// Once the turn has begun, the wall in front of the swimmer is the
// other end. Tell the player the exact finish mark before resuming.
export const nextFinish=b=>(b.lengths+(b.phase==='wall'?2:1))*poolLength;

export function newSwim(course) {
  const {goldStart,goldEnd}=wider;
  return {version:12,perfectFlow:false,flow:0,phase:'ready',phaseTime:0,clock:0,time:0,p:0,stroke:0,held:false,
    ...(course.target===null?{}:{inputs:[],splits:[]}),
    angle:null,delay:0,falseStarts:0,reaction:null,drive:0,speed:0,meters:0,lengths:0,
    target:course.target,poolLength,oxygen:0,spent:0,goldStart,goldEnd,
    wallReady,wallStart,wallEnd,wallTap:null,result:'',resultKind:'',resultAt:0,
    breaths:0,perfectBreaths:0,chokes:0,turns:0,perfectTurns:0,perfects:0};
}

// Only accepted taps matter. The first tick marks the actual launch (or
// the automatic slip), so the opponent can start on the same stopwatch.
export const swimTicks=seconds=>Math.round(seconds*120);
function recordTap(b) {
  if (b.version===12) b.inputs?.push(swimTicks(b.clock));
}
function touchWall(b) {
  b.lengths++;
  if (b.version===12) b.splits?.push(swimCentis(b.time));
}

function enter(b,phase,cue) {
  b.phase=phase;
  b.phaseTime=0;
  b.p=phase==='fly'||phase==='approach'?b.stroke:0;
  cue(phase);
}
function feedback(b,kind,grade) {
  b.resultKind=kind;
  b.result=grade;
  b.resultAt=b.clock;
  if (grade==='PERFECT') b.perfects++;
  if (b.version>=4) b.perfectFlow=grade==='PERFECT';
}

export function pressSwim(b,cue=idle) {
  if (b.held || b.phase==='finish') return;
  b.held=true;
  if (b.phase==='aim') {
    recordTap(b);
    b.angle=diveAngle(b.p);
    b.drive=1-.84*launchLoss(b);
    b.speed=flight(b)*swimTempo(b)/seconds.dive;
    feedback(b,'start',diveGrade(b.p,b.version));
    enter(b,'dive',cue);
  } else if (b.phase==='block'||b.phase==='set') {
    b.falseStarts++;
    enter(b,'false',cue);
  } else if (b.phase==='start') {
    b.reaction=b.time;
    b.drive=Math.max(.35,1-.8*b.time);
    feedback(b,'start',b.time<=.2+1e-9?'PERFECT':b.time<=.35+1e-9?'GREAT':'GOOD');
    b.speed=diveDistance/seconds.dive;
    enter(b,'dive',cue);
  } else if (b.phase==='fly' || b.phase==='drift') {
    recordTap(b);
    b.breaths++;
    // Score immediately, then breathe on the next pull. Never restart the
    // arm cycle just because a finger landed during recovery.
    b.breathCycle=b.stroke<=.42?b.stroke:b.stroke-1;
    b.spent=b.oxygen;
    const grade=breathGrade(b);
    if (grade==='PERFECT') b.perfectBreaths++;
    feedback(b,'breath',grade);
    if (grade!=='PERFECT') b.speed*=grade==='GREAT'?rules(b).great:rules(b).good;
    enter(b,'breath',cue);
  } else if (b.phase==='wall' && b.p>=wallReady && b.wallTap===null) {
    recordTap(b);
    // A held finger from the previous stroke never counts. Lock the first
    // down edge in the window, even if it was too early for a good push.
    b.wallTap=b.p;
    const error=Math.max(wallStart-b.p,b.p-wallEnd);
    const grade=error<=1e-9?'PERFECT':error<=.14?'GREAT':'GOOD';
    // The rings meet halfway through the gold window. Their separation
    // sets the impulse continuously, even between taps with the same grade.
    const center=(wallStart+wallEnd)/2;
    b.drive=b.version>=2 ? 1-2.3*Math.abs(b.p-center)
      : grade==='PERFECT'?1:grade==='GREAT'?.72:.38;
    feedback(b,'wall',grade);
    cue('tap');
  }
}

export function releaseSwim(b) {
  b.held=false;
}

function surface(b,cue) {
  b.oxygen=0;
  b.spent=0;
  enter(b,'fly',cue);
}
function kickSpeed(b) {
  // The underwater burst eases out to a speed the butterfly can build on.
  // Preserve the centre and both edges of the PERFECT impulse. Outside
  // that zone, a poor plant transfers progressively less of the push.
  const drive=b.version>=4?b.drive*Math.min(1,.28+b.drive):b.drive;
  if (b.version>=12 && b.perfectFlow) {
    // Ring precision still sets the impulse. Only the surplus over race
    // pace decays, so surfacing never drops a clean swimmer below top gear.
    const peak=current.kick*(3.65+5.15*drive);
    return swimTempo(b)*(current.speed+(peak-current.speed)*(1-b.p)**2);
  }
  return swimTempo(b)*rules(b).kick*(1.65+2.3*drive+(2+2.85*drive)*(1-b.p)**2);
}
function kick(b,cue) {
  if (b.wallPace!=null) b.wallPace=null;
  b.p=0;
  b.speed=kickSpeed(b);
  b.stroke=0;
  b.breathCycle=null;
  enter(b,'kick',cue);
}
function advance(b,dt,cue) {
  b.meters+=b.speed*dt;
  const wall=(b.lengths+1)*poolLength;
  if (wall===swimEnd(b)) {
    if (b.meters>=wall) {
      b.meters=wall;
      touchWall(b);
      b.speed=0;
      b.held=false;
      enter(b,'finish',cue);
    }
  } else if (b.meters>=wall-approach) {
    if (b.version>=4) b.wallPace=b.speed;
    b.meters=wall-approach;
    b.wallTap=null;
    b.drive=0;
    enter(b,'wall',cue);
  }
}

// Reserve the run-in before a turn. At the first yellow tick, only offer
// a breath if even the end of red leaves room to inhale and see the warning.
// Integrate the same exponential acceleration used by the surface stroke.
function nearingWall(b,room) {
  const wall=(b.lengths+1)*poolLength;
  const last=wall===swimEnd(b);
  const secondsLeft=(last?0:1.1)+room;
  const tempo=swimTempo(b),pace=rules(b),top=pace.speed*tempo,k=pace.accel*tempo;
  const span=top*secondsLeft+(b.speed-top)*(1-Math.exp(-k*secondsLeft))/k;
  return wall-(last?1.5:approach)-b.meters<=Math.max(span,b.speed*secondsLeft);
}

export function stepSwim(b,dt,cue=idle) {
  if (b.phase==='finish') return;
  // Night102 could save a coasting swimmer. Keep the stroke, speed and
  // oxygen exactly as saved and resume automatic butterfly on the first tick.
  if (b.phase==='drift') b.phase='fly';
  // Keep the shadow through the wall's scripted deceleration. A clean
  // breath after a stall needs real forward speed before it can return.
  if (b.version>=4) {
    const launch=b.phase==='dive'||b.phase==='turn'||b.phase==='kick'||
      (b.phase==='wall' && b.wallTap!==null);
    const show=b.perfectFlow && (launch || b.flow>0 || b.speed>=4*swimTempo(b));
    b.flow=show?Math.min(1,b.flow+dt/.16):b.flow<=dt/.20+1e-9?0:b.flow-dt/.20;
  }
  b.clock+=dt;
  b.phaseTime+=dt;
  if (b.phase==='aim') {
    if (b.version>=11 && b.phaseTime+1e-9>=diveGauge.sweep) {
      recordTap(b);
      b.slipped=true;
      feedback(b,'start','MISS');
      enter(b,'slip',cue);
    } else b.p=sweepAt(b.phaseTime);
    return;
  }
  const duration=durationOf(b);
  if (duration) b.p=b.phaseTime+1e-9>=duration?1:b.phaseTime/duration;
  if (b.phase==='ready') {
    if (b.p===1) enter(b,'aim',cue);
    return;
  }
  if (b.phase==='block'||b.phase==='set'||b.phase==='false') {
    if (b.p===1) {
      if (b.phase==='false') b.delay=setDelay();
      enter(b,b.phase==='false'?'block':b.phase==='block'?'set':'start',cue);
    }
    return;
  }
  b.time+=dt;
  switch (b.phase) {
    case 'start': break;
    case 'slip':
      if (b.p===1) enter(b,'splash',cue);
      break;
    case 'dive':
      b.meters=flight(b)*b.p;
      if (b.p===1) kick(b,cue);
      break;
    case 'turn':
      if (b.p===1) kick(b,cue);
      break;
    case 'kick':
      b.speed=kickSpeed(b);
      b.meters+=b.speed*dt;
      if (b.p===1) surface(b,cue);
      break;
    case 'splash':
    case 'choke':
      if (b.p===1) surface(b,cue);
      break;
    case 'wall': {
      // The last two metres slow down independently of entry speed.
      // Oxygen stops here and the next tap is reserved for the wall.
      const wall=(b.lengths+1)*poolLength;
      b.meters=wall-approach*(1-b.p)**2;
      b.speed=2*approach*(1-b.p)/duration;
      // As soon as both feet are planted, a locked tap releases the
      // push. An early press never buys an earlier departure.
      if (b.p===1 || (b.version>=3 && b.wallTap!==null && b.p>=(wallStart+wallEnd)/2)) {
        b.meters=wall;
        b.speed=0;
        if (b.wallTap===null) feedback(b,'wall','MISS');
        if (b.result==='PERFECT') b.perfectTurns++;
        b.turns++;
        touchWall(b);
        b.oxygen=0;
        enter(b,'turn',cue);
      }
      break;
    }
    default: {
      const pace=rules(b),tempo=swimTempo(b);
      if (b.phase!=='breath') b.speed+=(pace.speed*tempo-b.speed)*pace.accel*tempo*dt;
      const cadence=.45*tempo+pace.stroke*b.speed;
      if (b.phase==='fly') {
        // The bar reaches yellow just after two pulls. A well-timed tap
        // plus the breath itself takes about one more stroke at race pace.
        const duration=b.version>=2?Math.min(5/tempo,2.9/cadence):5-2*b.speed/pace.speed;
        const budget=b.version>=5?duration*reserve:duration;
        const wasClear=b.oxygen<b.goldStart;
        b.oxygen=Math.min(1,b.oxygen+dt/budget);
        if (b.version>=12 && wasClear) {
          const room=b.oxygen>=b.goldStart?(1-b.goldStart)*budget+seconds.breath/tempo:0;
          if (nearingWall(b,room)) {
            b.oxygen=0;
            enter(b,'approach',cue);
          }
        }
      } else if (b.phase==='breath') b.oxygen=b.spent*(1-b.p);
      const strokeStep=dt*cadence;
      b.stroke=(b.stroke+strokeStep)%1;
      if (b.breathCycle!=null) {
        b.breathCycle+=strokeStep;
        if (b.breathCycle>=.74) b.breathCycle=null;
      }
      if (b.phase!=='breath') b.p=b.stroke;
      advance(b,dt,cue);
      if (b.phase==='fly' && b.oxygen>=1) {
        b.speed=0;
        b.chokes++;
        feedback(b,'breath','MISS');
        enter(b,'choke',cue);
      } else if (b.phase==='breath' && b.p===1) surface(b,cue);
    }
  }
}

// Pre-challenge saves have neither array. A missing trace is fine for an
// ordinary solo swim but cannot be turned into an invitation on resuming.
function validRecording(b,c) {
  const {inputs,splits}=b;
  if (b.version!==12 || (inputs===undefined && splits===undefined)) return !c.duel?.locked;
  if (b.target===null) return false;
  if (!Array.isArray(inputs) || !Array.isArray(splits) || splits.length!==b.lengths) return false;
  const now=swimTicks(b.clock),time=swimCentis(b.time);
  if (!splits.every((t,i)=>Number.isSafeInteger(t) && t>(splits[i-1]??0) && t<=time)) return false;
  if (b.phase==='ready'||b.phase==='aim') return !inputs.length && !splits.length;
  const pressed=1+b.breaths+Number(b.phase==='wall' && b.wallTap!==null);
  return inputs.length>=pressed && inputs.length<=pressed+b.turns &&
    inputs[0]===swimTicks(b.clock-b.time) && inputs[0]>=swimTicks(seconds.ready) &&
    (b.slipped?inputs[0]===swimTicks(seconds.ready+diveGauge.sweep):inputs[0]<swimTicks(seconds.ready+diveGauge.sweep)) &&
    inputs.every((t,i)=>Number.isSafeInteger(t) && t>(inputs[i-1]??0) && t<=now);
}

// Validate only resumable states. A finish is terminal even if the enclosing
// save was interrupted before it could clear its in-progress flag.
export function validSwim(b,c) {
  if (!b || !c || !stages.includes(b.phase) || ![undefined,2,3,4,5,6,7,8,9,10,11,12].includes(b.version)) return false;
  if (b.version>=4 && (b.perfectFlow!==(b.result==='PERFECT') ||
      !Number.isFinite(b.flow) || b.flow<0 || b.flow>1)) return false;
  const peak=maxPush*rules(b).kick*swimTempo(b);
  const {goldStart,goldEnd}=b.version>=8?wider:b.version>=5?extended:rules(b);
  const preset=swimCourse(c.level);
  if (!(b.version>=12) && Object.hasOwn(presets,c.level)) {
    preset.level=c.level;
    preset.name=presets[c.level][0];
  }
  if (b.target===null && !(b.version>=12)) return false;
  if (b.stopAt!=null && (b.target!==null || b.stopAt!==nextFinish(b))) return false;
  if (b.phase==='approach' && (!(b.version>=12) || b.oxygen!==0 || !nearingWall(b,5.5))) return false;
  const end=swimEnd(b);
  const before=b.phase==='block'||b.phase==='false'||b.phase==='set';
  const once=b.version>=11,falling=b.phase==='slip'||b.phase==='splash';
  if ((!once && (falling || b.phase==='ready')) || (b.slipped!=null && (!once || b.slipped!==true))) return false;
  const nonnegative=n=>Number.isFinite(n)&&n>=0;
  if (b.version>=6) {
    if (before || b.phase==='start' || b.delay!==0 || b.falseStarts!==0 || b.reaction!==null) return false;
    if (b.phase==='ready' || b.phase==='aim') {
      const aiming=b.phase==='aim',lead=once&&aiming?seconds.ready:0;
      if (b.slipped || b.angle!==null || b.time!==0 || b.meters!==0 || b.speed!==0 || b.result!=='' ||
          Math.abs(b.clock-lead-b.phaseTime)>1e-8 ||
          (aiming && (once && b.phaseTime>=diveGauge.sweep || Math.abs(b.p-sweepAt(b.phaseTime))>1e-8))) return false;
    } else if (falling || b.slipped) {
      if (!b.slipped || b.angle!==null || b.phase==='dive' || (b.phase==='kick' && !b.lengths) ||
          Math.abs(b.clock-b.time-seconds.ready-diveGauge.sweep)>1e-8) return false;
      const elapsed=b.phaseTime+(b.phase==='splash'?seconds.slip:0);
      if (falling ? b.meters!==0 || b.speed!==0 || b.drive!==0 || b.resultKind!=='start' || b.result!=='MISS' ||
          Math.abs(b.time-elapsed)>1e-8 : b.time+1e-9<seconds.slip+seconds.splash) return false;
    } else if (!Number.isFinite(b.angle) || b.angle<diveGauge.shallow || b.angle>diveGauge.deep) return false;
  } else if (b.phase==='aim' || b.angle!=null || !(b.delay>=1.35 && b.delay<=2.55) ||
    !(before||b.phase==='start'?b.reaction===null && b.meters===0 && (!before||b.time===0)
      :nonnegative(b.reaction) && b.reaction<=b.time)) return false;
  const progress=b.meters-b.lengths*poolLength;
  const duration=durationOf(b);
  if (duration && (b.phaseTime>=duration || Math.abs(b.phaseTime/duration-b.p)>1e-8)) return false;
  if (b.phase==='wall') {
    const remaining=approach*(1-b.p)**2;
    if ((b.lengths+1)*poolLength>=end || Math.abs(progress+remaining-poolLength)>1e-8 ||
      (b.wallTap!==null && b.wallTap>b.p)) return false;
  } else if ((b.lengths+1)*poolLength<end && progress>=poolLength-approach) return false;
  return validRecording(b,c) && Object.keys(preset).every(k=>c[k]===preset[k]) && c.timeLimit==null &&
    b.target===preset.target && b.poolLength===poolLength && b.goldStart===goldStart &&
    b.goldEnd===goldEnd && b.wallReady===wallReady && b.wallStart===wallStart && b.wallEnd===wallEnd &&
    typeof b.held==='boolean' && [b.clock,b.time,b.phaseTime,b.meters,b.speed,b.resultAt,b.delay].every(nonnegative) &&
    (b.wallPace==null || (nonnegative(b.wallPace)&&b.wallPace<=peak)) &&
    b.time<=b.clock && b.phaseTime<=b.clock && b.resultAt<=b.clock && b.speed<=peak+1e-9 &&
    b.meters<end && progress>=0 && progress<poolLength &&
    (b.breathCycle==null || (Number.isFinite(b.breathCycle)&&b.breathCycle>=-.58&&b.breathCycle<=.74)) &&
    [b.p,b.drive,b.stroke,b.oxygen,b.spent].every(n=>nonnegative(n)&&n<=1) &&
    [b.lengths,b.turns,b.breaths,b.chokes,b.perfectBreaths,b.perfectTurns,b.perfects,b.falseStarts]
      .every(n=>Number.isSafeInteger(n)&&n>=0) &&
    b.turns===b.lengths && b.perfectBreaths<=b.breaths && b.perfectTurns<=b.turns &&
    ['','start','wall','breath'].includes(b.resultKind) && ['','PERFECT','GREAT','GOOD','MISS'].includes(b.result) &&
    (b.wallTap===null || (nonnegative(b.wallTap)&&b.wallTap>=wallReady&&b.wallTap<1)) &&
    (b.phase!=='dive'||Math.abs(b.meters-flight(b)*b.p)<1e-8) &&
    (b.phase!=='kick'||progress<=(b.lengths?0:flight(b))+peak*duration) &&
    (b.phase!=='turn'||(b.lengths>0&&progress===0));
}
