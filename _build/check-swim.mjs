import assert from 'node:assert/strict';
import {builtIns,surfer} from '../runners.js';
import {createSelections,allowedMap,defaultMap,defaultMode} from '../selections.js';
import {sceneFor} from '../race.js';
import {newSwim,swimCourse,pressSwim,releaseSwim,stepSwim,validSwim} from '../swim.js';

const dt=1/120, easy=swimCourse();
assert.equal(defaultMap(surfer),'beach');
for (const runner of builtIns) {
  assert.equal(allowedMap(runner,'pool'),runner===surfer);
  assert.equal(sceneFor(runner,easy)==='pool',runner===surfer);
}
const store=new Map();
const prefs=createSelections((key,fallback)=>store.get(key)??fallback,(k,v)=>store.set(k,v));
prefs.choose(surfer,'pool',defaultMode);
assert.equal(prefs.map(surfer),'pool');
prefs.remember(surfer,defaultMode,easy);
assert.equal(store.get('run-mode'),undefined);
prefs.selectRunner(builtIns.find(r=>r!==surfer));
prefs.selectRunner(surfer);
assert.equal(prefs.map(surfer),'beach');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const copy=b=>JSON.parse(JSON.stringify(b));
function tick(b,n=1,cue) {
  for (let i=0;i<n;i++) stepSwim(b,dt,cue);
}
function until(b,phase,cue) {
  for (let i=0;i<1800 && b.phase!==phase;i++) tick(b,1,cue);
  assert.equal(b.phase,phase);
}
function snapshot(b,course=easy) {
  const saved=copy(b);
  assert.ok(validSwim(saved,course),JSON.stringify(saved));
  return saved;
}

// A false start runs the slip animation and resets staging without starting
// the timer or rewarding a finger held from before the gun.
const events=[],sound=kind=>events.push(kind);
const staged=newSwim(easy);
until(staged,'set',sound);
assert.ok(staged.delay>=1.35 && staged.delay<=2.55);
pressSwim(staged,sound);
assert.equal(staged.phase,'false');
assert.equal(staged.falseStarts,1);
assert.equal(staged.meters,0);
tick(staged,144,sound);
assert.equal(staged.phase,'block');
until(staged,'start',sound);
assert.deepEqual(events,['set','false','block','set','start']);
assert.equal(staged.time,0);
pressSwim(staged);
assert.equal(staged.phase,'start');
releaseSwim(staged);

// The same saved gun state gives exactly the same response across retries.
let lastSpeed=Infinity;
for (const [ticks,grade] of [[0,'PERFECT'],[24,'PERFECT'],[25,'GREAT'],[42,'GREAT'],[43,'GOOD']]) {
  const b=snapshot(staged);
  tick(b,ticks);
  pressSwim(b);
  assert.equal(b.phase,'dive');
  assert.equal(b.result,grade);
  near(b.reaction,ticks*dt);
  until(b,'kick');
  near(b.meters,4.75);
  assert.ok(b.speed<lastSpeed);
  lastSpeed=b.speed;
  const saved=snapshot(b);
  tick(b,174);
  tick(saved,174);
  assert.deepEqual(saved,b);
  assert.equal(b.phase,'fly');
  assert.ok(b.speed<lastSpeed);
  assert.equal(b.oxygen,0);
}

const flying=snapshot(staged);
pressSwim(flying);
until(flying,'fly');
const slow={...flying,speed:0},fast={...flying,speed:4.5};
tick(slow);
tick(fast);
assert.ok(slow.speed>fast.speed-4.5);
assert.ok(Math.abs(dt/slow.oxygen-5)<.02);
near(dt/fast.oxygen,3);
tick(fast,358);
assert.equal(fast.phase,'fly');
until(fast,'choke');
assert.equal(fast.chokes,1);
assert.equal(fast.speed,0);
const stopped=fast.meters;
tick(fast,180);
assert.equal(fast.phase,'fly');
near(fast.meters,stopped);
assert.equal(fast.oxygen,0);
tick(fast);
assert.ok(fast.speed>0 && fast.speed<.1);

for (const [oxygen,grade] of [[.25,'GOOD'],[.70,'GREAT'],[.74,'PERFECT'],[.93,'PERFECT'],[.96,'GREAT'],[.999,'GOOD']]) {
  const b={...flying,oxygen};
  releaseSwim(b);
  releaseSwim(b);
  assert.equal(b.result,grade);
  assert.equal(b.breaths,1);
  assert.equal(b.phase,'breath');
  const speed=b.speed;
  if (grade==='PERFECT') near(speed,flying.speed);
  else assert.ok(speed<flying.speed);
  pressSwim(b);
  tick(b,53);
  assert.equal(b.phase,'breath');
  tick(b);
  assert.equal(b.phase,'fly');
  assert.equal(b.speed,speed);
  assert.equal(b.oxygen,0);
}

const drift=snapshot(flying);
releaseSwim(drift);
until(drift,'drift');
tick(drift,240);
assert.equal(drift.speed,0);
pressSwim(drift);
tick(drift,20);
assert.equal(drift.phase,'fly');
drift.held=false; // Pause cancels a touch, never fabricates a breath.
tick(drift);
assert.equal(drift.phase,'drift');
assert.equal(drift.breaths,1);

// A wall takes precedence if oxygen runs out on its first tick. It never
// interprets releasing the old stroke as a breath, or holding as a tap.
const wall={...flying,meters:47.99,oxygen:.999};
tick(wall);
assert.equal(wall.phase,'wall');
assert.equal(wall.meters,48);
assert.equal(wall.chokes,0);
const speeds={};
for (const [ticks,grade] of [[null,'MISS'],[12,'MISS'],[29,'GOOD'],[62,'GREAT'],[72,'PERFECT'],[106,'PERFECT'],[115,'GREAT'],[143,'GOOD']]) {
  const b=snapshot(wall);
  if (ticks!==null) {
    releaseSwim(b);
    tick(b,ticks);
    assert.equal(b.breaths,0);
    pressSwim(b);
    if (grade!=='MISS') {
      const first=b.wallTap;
      assert.equal(first,b.p);
      if (ticks<72) tick(b,72-ticks);
      releaseSwim(b);
      pressSwim(b);
      assert.equal(b.wallTap,first);
    }
  }
  until(b,'turn');
  assert.equal(b.result,grade);
  assert.equal(b.meters,50);
  assert.equal(b.lengths,1);
  assert.equal(b.perfectTurns,grade==='PERFECT'?1:0);
  until(b,'kick');
  speeds[grade]=b.speed;
  until(b,'fly');
  assert.equal(b.breaths,0);
  assert.equal(b.oxygen,0);
}
assert.ok(speeds.MISS<speeds.GOOD && speeds.GOOD<speeds.GREAT && speeds.GREAT<speeds.PERFECT);

for (const patch of [{target:201},{phase:'unknown'},{meters:-1},{oxygen:1.01},{reaction:NaN},
  {time:Infinity},{lengths:2},{wallTap:.19},{goldEnd:1},{perfectBreaths:4},{speed:200}])
  assert.equal(validSwim({...wall,...patch},easy),false);
assert.equal(validSwim(wall,swimCourse('hard')),false);
assert.equal(validSwim(wall,{...easy,scene:'beach'}),false);

function control(b,breathAt,cue) {
  if ((b.phase==='start' && b.time>=.18) || b.phase==='breath' || (b.phase==='wall' && b.p>=.6))
    pressSwim(b,cue);
  else if ((b.phase==='fly' && b.oxygen>=breathAt) || b.phase==='wall') releaseSwim(b,cue);
}
function race(course,breathAt=.82) {
  const b=newSwim(course),events=[];
  const cue=kind=>events.push(kind);
  let previous;
  for (let i=0;i<60000 && b.phase!=='finish';i++) {
    if (b.phase!==previous) snapshot(b,course);
    previous=b.phase;
    control(b,breathAt,cue);
    const before=b.meters;
    tick(b,1,cue);
    assert.ok(b.meters>=before && b.meters<=course.target);
  }
  assert.equal(b.phase,'finish');
  assert.equal(b.meters,course.target);
  assert.equal(b.lengths,course.target/50);
  assert.equal(b.turns,b.lengths-1);
  assert.equal(b.perfectTurns,b.turns);
  assert.equal(events.filter(e=>e==='wall').length,b.turns);
  assert.equal(events.filter(e=>e==='tap').length,b.turns);
  assert.equal(events.filter(e=>e==='kick').length,b.lengths);
  assert.equal(events.at(-1),'finish');
  assert.equal(validSwim(b,course),false);
  const final=copy(b);
  pressSwim(b);
  tick(b,30);
  releaseSwim(b);
  assert.deepEqual(b,final);
  return b;
}

assert.deepEqual(swimCourse('unknown'),easy);
for (const [level,metres] of [['easy',200],['medium',400],['hard',800]]) {
  const course=swimCourse(level);
  assert.equal(course.target,metres);
  const b=race(course);
  assert.equal(b.chokes,0);
  assert.equal(b.perfectBreaths,b.breaths);
  assert.ok(b.time/b.lengths>11 && b.time/b.lengths<13);
  if (level==='easy') {
    const early=race(course,.45);
    assert.ok(early.time>b.time && early.breaths>b.breaths);
    const late=race(course,1);
    assert.ok(late.time>b.time && late.chokes>0);
  }
}

// Optional CPU measurement, separate from correctness checks. No pass/fail
// threshold depends on the host, frame rendering, or elapsed wall time.
if (process.argv.includes('--bench')) {
  const course=swimCourse('hard'),start=performance.now();
  let ticks=0;
  for (let i=0;i<50;i++) {
    const b=newSwim(course);
    while (b.phase!=='finish') {
      control(b,.82);
      stepSwim(b,dt);
      ticks++;
    }
  }
  const ms=performance.now()-start;
  console.log(`Butterfly 50 × 800m: ${ticks} ticks in ${ms.toFixed(1)}ms, ${(ms*1000/ticks).toFixed(3)}µs/tick`);
}
