// Pool physics uses metres and seconds throughout. Race time starts at the
// gun. The separate animation clock includes staging and false starts.
const poolLength=50, maxSpeed=4.5, approach=2, diveDistance=4.75, maxPush=8.8;
const goldStart=.74, goldEnd=.93, wallReady=.20, wallStart=.50, wallEnd=.74;
const seconds={block:.75,false:1.2,dive:.68,kick:1.45,breath:.45,choke:1.5,wall:1.2,turn:.48};
const stages=['block','set','false','start','dive','kick','fly','breath','drift','choke','wall','turn'];
const idle=()=>{};
const setDelay=()=>1.35+Math.random()*1.2;

export function swimCourse(id) {
  const level=id==='hard'||id==='medium'?id:'easy';
  const [name,target]={easy:['简单',200],medium:['中等',400],hard:['困难',800]}[level];
  return {id:'butterfly',scene:'pool',level,target,name,weights:'none',food:'none',pace:'medium',
    sport:false,energy:false,coffee:false,wells:false};
}

export function newSwim(course) {
  return {phase:'block',phaseTime:0,clock:0,time:0,p:0,stroke:0,held:false,
    delay:setDelay(),falseStarts:0,reaction:null,drive:0,speed:0,meters:0,lengths:0,
    target:course.target,poolLength,oxygen:0,spent:0,goldStart,goldEnd,
    wallReady,wallStart,wallEnd,wallTap:null,result:'',resultKind:'',resultAt:0,
    breaths:0,perfectBreaths:0,chokes:0,turns:0,perfectTurns:0,perfects:0};
}

function enter(b,phase,cue) {
  b.phase=phase;
  b.phaseTime=0;
  b.p=0;
  cue(phase);
}
function feedback(b,kind,grade) {
  b.resultKind=kind;
  b.result=grade;
  b.resultAt=b.clock;
  if (grade==='PERFECT') b.perfects++;
}

export function pressSwim(b,cue=idle) {
  if (b.held || b.phase==='finish') return;
  b.held=true;
  if (b.phase==='block'||b.phase==='set') {
    b.falseStarts++;
    enter(b,'false',cue);
  } else if (b.phase==='start') {
    b.reaction=b.time;
    b.drive=Math.max(.35,1-.8*b.time);
    feedback(b,'start',b.time<=.2+1e-9?'PERFECT':b.time<=.35+1e-9?'GREAT':'GOOD');
    b.speed=diveDistance/seconds.dive;
    enter(b,'dive',cue);
  } else if (b.phase==='drift') {
    enter(b,'fly',cue);
  } else if (b.phase==='wall' && b.p>=wallReady && b.wallTap===null) {
    // A held finger from the previous stroke never counts. Lock the first
    // down edge in the window, even if it was too early for a good push.
    b.wallTap=b.p;
    const error=Math.max(wallStart-b.p,b.p-wallEnd);
    const grade=error<=1e-9?'PERFECT':error<=.14?'GREAT':'GOOD';
    b.drive=grade==='PERFECT'?1:grade==='GREAT'?.72:.38;
    feedback(b,'wall',grade);
    cue('tap');
  }
}

export function releaseSwim(b,cue=idle) {
  if (!b.held || b.phase==='finish') return;
  b.held=false;
  if (b.phase!=='fly') return;
  b.breaths++;
  b.spent=b.oxygen;
  const error=Math.max(goldStart-b.oxygen,b.oxygen-goldEnd);
  const grade=error<=0?'PERFECT':error<=.06?'GREAT':'GOOD';
  if (grade==='PERFECT') b.perfectBreaths++;
  else b.speed*=grade==='GREAT'?.92:.76;
  feedback(b,'breath',grade);
  enter(b,'breath',cue);
}

function surface(b,cue) {
  b.oxygen=0;
  b.spent=0;
  enter(b,b.held?'fly':'drift',cue);
}
function kickSpeed(b) {
  // The underwater burst eases out to a speed the butterfly can build on.
  return 1.65+2.3*b.drive+(2+2.85*b.drive)*(1-b.p)**2;
}
function kick(b,cue) {
  b.p=0;
  b.speed=kickSpeed(b);
  b.stroke=0;
  enter(b,'kick',cue);
}
function advance(b,dt,cue) {
  b.meters+=b.speed*dt;
  const wall=(b.lengths+1)*poolLength;
  if (wall===b.target) {
    if (b.meters>=wall) {
      b.meters=wall;
      b.lengths++;
      b.speed=0;
      b.held=false;
      enter(b,'finish',cue);
    }
  } else if (b.meters>=wall-approach) {
    b.meters=wall-approach;
    b.wallTap=null;
    b.drive=0;
    enter(b,'wall',cue);
  }
}

export function stepSwim(b,dt,cue=idle) {
  if (b.phase==='finish') return;
  b.clock+=dt;
  b.phaseTime+=dt;
  const duration=b.phase==='set'?b.delay:seconds[b.phase];
  if (duration) b.p=b.phaseTime+1e-9>=duration?1:b.phaseTime/duration;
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
    case 'dive':
      b.meters=diveDistance*b.p;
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
    case 'choke':
      if (b.p===1) surface(b,cue);
      break;
    case 'wall': {
      // The last two metres slow down independently of entry speed. Oxygen
      // stops here, so lifting a finger to prepare never costs a breath.
      const wall=(b.lengths+1)*poolLength;
      b.meters=wall-approach*(1-b.p)**2;
      b.speed=2*approach*(1-b.p)/seconds.wall;
      if (b.p===1) {
        if (b.wallTap===null) feedback(b,'wall','MISS');
        if (b.result==='PERFECT') b.perfectTurns++;
        b.turns++;
        b.lengths++;
        b.oxygen=0;
        enter(b,'turn',cue);
      }
      break;
    }
    default: {
      // A cancelled pointer (e.g. pause) must not synthesize a release.
      if (b.phase==='fly' && !b.held) enter(b,'drift',cue);
      if (b.phase==='fly') {
        b.speed+=(maxSpeed-b.speed)*.8*dt;
        b.oxygen=Math.min(1,b.oxygen+dt/(5-2*b.speed/maxSpeed));
      } else if (b.phase==='drift') b.speed=Math.max(0,b.speed-2.6*dt);
      else b.oxygen=b.spent*(1-b.p);
      b.stroke=(b.stroke+dt*(.45+.24*b.speed))%1;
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

// Validate only resumable states. A finish is terminal even if the enclosing
// save was interrupted before it could clear its in-progress flag.
export function validSwim(b,c) {
  if (!b || !c || !stages.includes(b.phase)) return false;
  const preset=swimCourse(c.level);
  const before=b.phase==='block'||b.phase==='false'||b.phase==='set';
  const nonnegative=n=>Number.isFinite(n)&&n>=0;
  const progress=b.meters-b.lengths*poolLength;
  const duration=b.phase==='set'?b.delay:seconds[b.phase];
  if (duration && (b.phaseTime>=duration || Math.abs(b.phaseTime/duration-b.p)>1e-8)) return false;
  if (b.phase==='wall') {
    const remaining=approach*(1-b.p)**2;
    if ((b.lengths+1)*poolLength>=b.target || Math.abs(progress+remaining-poolLength)>1e-8 ||
      (b.wallTap!==null && b.wallTap>b.p)) return false;
  } else if ((b.lengths+1)*poolLength<b.target && progress>=poolLength-approach) return false;
  return Object.keys(preset).every(k=>c[k]===preset[k]) && c.timeLimit==null &&
    b.target===preset.target && b.poolLength===poolLength && b.goldStart===goldStart &&
    b.goldEnd===goldEnd && b.wallReady===wallReady && b.wallStart===wallStart && b.wallEnd===wallEnd &&
    typeof b.held==='boolean' && [b.clock,b.time,b.phaseTime,b.meters,b.speed,b.resultAt,b.delay].every(nonnegative) &&
    b.time<=b.clock && b.phaseTime<=b.clock && b.resultAt<=b.clock && b.speed<=maxPush+1e-9 &&
    b.delay>=1.35 && b.delay<=2.55 && b.meters<b.target && progress>=0 && progress<poolLength &&
    [b.p,b.drive,b.stroke,b.oxygen,b.spent].every(n=>nonnegative(n)&&n<=1) &&
    [b.lengths,b.turns,b.breaths,b.chokes,b.perfectBreaths,b.perfectTurns,b.perfects,b.falseStarts]
      .every(n=>Number.isSafeInteger(n)&&n>=0) &&
    b.turns===b.lengths && b.perfectBreaths<=b.breaths && b.perfectTurns<=b.turns &&
    (before||b.phase==='start'?b.reaction===null && b.meters===0 && (!before||b.time===0)
      :nonnegative(b.reaction) && b.reaction<=b.time) &&
    ['','start','wall','breath'].includes(b.resultKind) && ['','PERFECT','GREAT','GOOD','MISS'].includes(b.result) &&
    (b.wallTap===null || (nonnegative(b.wallTap)&&b.wallTap>=wallReady&&b.wallTap<1)) &&
    (b.phase!=='dive'||Math.abs(b.meters-diveDistance*b.p)<1e-8) &&
    (b.phase!=='kick'||progress<=(b.lengths?0:diveDistance)+maxPush*seconds.kick) &&
    (b.phase!=='turn'||(b.lengths>0&&progress===0));
}
