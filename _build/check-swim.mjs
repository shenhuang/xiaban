import assert from 'node:assert/strict';
import {poolFrame,kickCycle} from '../swim-camera.js';
import {swimKey,swimSplit} from '../swim-stage.js';
import {nextPoolPose,poolHomeFrame} from '../swim-home.js';
import {dolphinLight} from '../dolphin.js';
import {builtIns,surfer} from '../runners.js';
import {createSelections,allowedMap,defaultMap,defaultMode} from '../selections.js';
import {sceneFor} from '../race.js';
import {newSwim,diveGrade,swimCourse,pressSwim,releaseSwim,stepSwim,validSwim,nextFinish,wallDuration} from '../swim.js';

const dt=1/120, easy=swimCourse();
// Picking a new poolside action belongs to entering the menu. Reflow
// during a visit must not consume a pick or repeat the previous action.
{
  let last;
  for(let i=0;i<30;i++) {
    const seen=new Set();
    for(let j=0;j<3;j++) {
      const pose=nextPoolPose();
      assert.notEqual(pose,last);
      seen.add(pose);
      last=pose;
      for(const [w,h,limit] of [[390,844,738],[320,480,401],[410,270,205],[768,1024,887]]) {
        const f=poolHomeFrame(w,h,pose,limit);
        assert.equal(f.pose,pose);
        assert.ok(f.top<f.y && f.y<f.bottom && f.bottom<limit);
        assert.ok(f.x-(pose==='stretch'?.53:.39)*f.u>0 && f.wall<w*.5);
      }
    }
    assert.deepEqual(seen,new Set(['bench','edge','stretch']));
  }
}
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
function tap(b,cue) {
  pressSwim(b,cue);
  releaseSwim(b);
}
function until(b,phase,cue) {
  for (let i=0;i<3600 && b.phase!==phase;i++) tick(b,1,cue);
  assert.equal(b.phase,phase);
}
function snapshot(b,course=easy) {
  const saved=copy(b);
  assert.ok(validSwim(saved,course),JSON.stringify(saved));
  return saved;
}
function legacy(b) {
  const saved={...b,goldStart:.74,goldEnd:.93};
  delete saved.version;
  delete saved.flow;
  delete saved.perfectFlow;
  return saved;
}

// A false start runs the slip animation and resets staging without starting
// the timer or rewarding a finger held from before the gun.
const events=[],sound=kind=>events.push(kind);
const oldStart=c=>({...newSwim(c),phase:'block',version:5,goldEnd:1/1.08,delay:1.8});
const staged=oldStart(easy);
assert.equal(staged.version,5);
assert.deepEqual([staged.goldStart,staged.goldEnd],[.72/1.08,1/1.08]);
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
  tap(b);
  assert.equal(b.phase,'dive');
  assert.equal(b.result,grade);
  near(b.reaction,ticks*dt);
  until(b,'kick');
  near(b.meters,4.75);
  if (!ticks) near(b.speed,8.8*1.2);
  assert.ok(b.speed<lastSpeed);
  lastSpeed=b.speed;
  const saved=snapshot(b);
  tick(b,174);
  tick(saved,174);
  assert.deepEqual(saved,b);
  assert.equal(b.phase,'fly');
  assert.ok(b.speed<lastSpeed);
  if (!ticks) near(b.speed,3.95*1.2);
  assert.equal(b.oxygen,0);
}

// One wind-up and exactly one pass. A press before the gauge appears
// cannot be carried across the boundary or retriggered by restoring a save.
const ready=newSwim(easy);
assert.equal(ready.version,12);
assert.equal(ready.phase,'ready');
const aim=snapshot(ready),launchEvents=[],record=kind=>launchEvents.push(kind);
tick(aim,77,record);
assert.equal(aim.phase,'ready');
const winding=snapshot(aim);
tick(aim,1,record);tick(winding);
assert.deepEqual(aim,winding);
assert.equal(aim.phase,'aim');
assert.equal(aim.time,0);
near(aim.p,0);
assert.deepEqual(launchEvents,['aim']);
const earlyHold=copy(ready);
pressSwim(earlyHold);
tick(earlyHold,78+72);
pressSwim(earlyHold);
assert.equal(earlyHold.phase,'aim');
near(earlyHold.p,.5);
releaseSwim(earlyHold);
const resumed=snapshot(earlyHold);
tap(resumed,record);
assert.equal(resumed.phase,'dive');
near(resumed.angle,36);
assert.equal(resumed.result,'PERFECT');
assert.equal(resumed.time,0);
tick(resumed,15);
const locked=snapshot(resumed);
tap(resumed,record);
assert.deepEqual(resumed,locked);
assert.deepEqual(launchEvents,['aim','dive']);

// The last live tick is still playable. One tick later the slip, impact
// and recovery are committed. Neither tapping nor restoring can skip them.
const last=snapshot(aim);
tick(last,143);
assert.equal(last.phase,'aim');
near(last.p,143/144);
assert.equal(validSwim({...last,phaseTime:1.2,clock:1.85,p:1},easy),false);
const missed=snapshot(last);
tap(last);
assert.equal(last.phase,'dive');
assert.equal(last.result,'GOOD');
near(last.angle,12+48*143/144);
const missEvents=[],onMiss=kind=>missEvents.push(kind);
tick(missed,1,onMiss);
assert.equal(missed.time,0);
assert.equal(missed.slipped,true);
assert.equal(missed.resultKind,'start');
assert.equal(missed.result,'MISS');
const fallen=snapshot(missed);
for (const [phase,duration] of [['slip',72],['splash',126]]) {
  for(let i=0;i<duration;i++) {
    assert.equal(missed.phase,phase);
    assert.equal(missed.angle,null);
    assert.equal(missed.speed,0);
    assert.equal(missed.meters,0);
    assert.equal(dolphinLight(missed).level,0);
    const view=poolFrame(missed,390,844,false);
    assert.equal(view.pose,phase);
    assert.ok(view.x>0 && view.x<390 && Number.isFinite(view.dy));
    const save=snapshot(missed);
    tap(missed,onMiss);
    tick(missed,1,onMiss);
    tick(save);
    assert.deepEqual(missed,save);
  }
}
assert.deepEqual(missEvents,['slip','splash','fly']);
near(missed.time,1.65);
assert.equal(missed.speed,0);
assert.equal(missed.oxygen,0);
assert.equal(missed.chokes+missed.breaths+missed.perfects,0);
tick(missed);
assert.ok(missed.speed>0 && missed.speed<.1);
assert.equal(snapshot(missed).phase,'fly');
for (const patch of [{version:10},{slipped:false},{angle:12},{phase:'dive'},{time:.3},{meters:1},{speed:1}])
  assert.equal(validSwim({...fallen,...patch},easy),false);

// Old races keep the oscillating gauge and the same results in both
// directions. With the new gauge, check actual inputs across all bands.
const oldAim=(course,version)=>({...newSwim(course),phase:'aim',version,goldEnd:version<8?1/1.08:.88});
for (const version of [6,7,8,9,10]) {
  const b=oldAim(easy,version);
  tick(b,72);
  const forward=snapshot(b);
  tick(b,144);
  const reverse=snapshot(b);
  tick(b,72);
  near(b.p,0);
  assert.equal(b.time,0);
  for (const shot of [forward,reverse]) {
    tap(shot);
    near(shot.angle,36);
    assert.equal(shot.result,'PERFECT');
    until(shot,'kick');
  }
  near(forward.speed,reverse.speed);
  near(forward.meters,reverse.meters);
}
for(const [k,grade] of [[0,'GOOD'],[.219,'GOOD'],[.22,'GREAT'],[.379,'GREAT'],[.38,'PERFECT'],[.5,'PERFECT']]) {
  assert.equal(diveGrade(k),grade);
  assert.equal(diveGrade(1-k),grade);
}
const shots=[];
for (const n of [1,20,45,60,72,84,99,124,143]) {
  const b=copy(aim);
  tick(b,n);
  assert.equal(b.time,0);
  const restored=snapshot(b);
  const angle=12+48*b.p;
  pressSwim(b);
  assert.equal(b.phase,'dive');
  near(b.angle,angle);
  assert.equal(b.falseStarts,0);
  pressSwim(restored);
  tick(b,77);tick(restored,77);
  assert.deepEqual(snapshot(b),restored);
  const {dy,pitch}=poolFrame(b,390,844,false);
  near(pitch,angle*Math.PI/180);
  const saved=snapshot(b);
  until(b,'kick');until(saved,'kick');
  assert.deepEqual(saved,b);
  assert.equal(b.breaths,0);
  shots.push({speed:b.speed,dist:b.meters,dy});
  near(b.time,109/120);
  if(n===72){near(b.speed,7.92);near(b.meters,4.75);}
  if(n===1){near(b.meters,2.5);assert.ok(b.speed<5);}
}
for(let i=0;i<4;i++){
  if (i===0 || i===3) {
    near(shots[i].speed,shots[i+1].speed);
    near(shots[i].dist,shots[i+1].dist);
  } else assert.ok(shots[i].speed<shots[i+1].speed && shots[i].dist<shots[i+1].dist);
  near(shots[i].speed,shots[8-i].speed);
  near(shots[i].dist,shots[8-i].dist);
  assert.ok(shots[i].dy<shots[i+1].dy && shots[8-i].dy>shots[7-i].dy);
}
// Both edges of each colour give the same impulse and trajectory length.
for (const [grade,points] of [['GOOD',[0,.219,.781,1]],['GREAT',[.22,.379,.621,.78]],['PERFECT',[.38,.5,.62]]]) {
  let expected;
  for (const p of points) {
    const b=copy(aim);
    tick(b,1);b.p=p;
    tap(b);
    assert.equal(b.result,grade);
    const air=b.speed;
    until(b,'kick');
    const burst=b.speed;
    until(b,'fly');
    const stats=[air,burst,b.speed,b.meters];
    expected??=stats;
    assert.deepEqual(stats,expected);
  }
}
for (const version of [6,7]) {
  let prev=0;
  for (const [n,grade] of [[0,'GOOD'],[33,'GOOD'],[56,'GREAT'],[60,'PERFECT'],[72,'PERFECT']]) {
    const b=snapshot(oldAim(easy,version));
    tick(b,n);tap(b);tick(b,40);
    assert.equal(b.result,grade);
    const saved=snapshot(b);
    until(saved,'kick');
    assert.ok(saved.speed>prev);
    prev=saved.speed;
  }
}
for(const patch of [{phase:'set'},{phase:'start'},{time:1},{p:.28},{angle:12},{version:5},{reaction:1}])
  assert.equal(validSwim({...aim,...patch},easy),false);
const fired=copy(aim);
tap(fired);tick(fired,12);
for(const patch of [{angle:null},{angle:Infinity},{angle:61},{angle:11},{angle:36},{falseStarts:1}])
  assert.equal(validSwim({...fired,...patch},easy),false);

// Red wins on the very first red tick. Yellow keeps 95% and breaks
// PERFECT flow. A v6 save in the same position must keep its score.
const currentFly=copy(aim);
tick(currentFly,72);tap(currentFly);until(currentFly,'fly');
// A slower stroke covers the same distance on the same oxygen budget.
// Measure elapsed time on the real race clock, including the underwater leg.
for (const [version,tempo,diveTicks,kickTicks,breathTicks] of [[8,1,82,174,54],[9,.9,91,194,60],[10,.75,109,232,72],[11,.75,109,232,72]]) {
  const b=snapshot(version===11?{...aim,version}:oldAim(easy,version));
  tick(b,72);
  near(b.p,.5);
  tap(b);
  until(b,'kick');
  near(b.time,diveTicks*dt);
  near(b.speed,10.56*tempo);
  tick(b,kickTicks-1);
  const restored=snapshot(b);
  assert.equal(b.phase,'kick');
  tick(b);tick(restored);
  assert.deepEqual(b,restored);
  assert.equal(b.phase,'fly');
  near(b.time,(diveTicks+kickTicks)*dt);
  near(b.speed,4.74*tempo);
  b.speed=5.4*tempo;
  const start=b.meters;
  tick(b,108/tempo);
  near(b.meters-start,4.86);
  near(b.stroke,.377);
  near(b.oxygen,1.377/(2.9*1.08));
  assert.equal(dolphinLight(b).level,2);
  assert.equal(dolphinLight({...b,speed:4.5*tempo}).level,1);
  near(poolFrame(b,390,844,false).intensity,1);
  b.oxygen=.88;tap(b);
  assert.equal(b.result,'PERFECT');
  tick(b,breathTicks-1);
  assert.equal(snapshot(b).phase,'breath');
  tick(b);
  assert.equal(b.phase,'fly');
  near(b.speed,5.4*tempo);
  b.meters=47.99;
  tick(b);
  assert.equal(b.phase,'wall');
  const exit=pushAt(.62,b);
  near(exit.time-b.time,.62*1.2+dt+.225);
  near(exit.speed,10.56*tempo);
}
const {goldStart:yellow,goldEnd:red}=currentFly;
assert.deepEqual([yellow,red],[.72/1.08,.88]);
const byColour=new Map();
for(const [oxygen,grade,ratio] of [[.2,'GOOD',.68],[yellow-1e-6,'GOOD',.68],
    [yellow,'GREAT',.95],[red-1e-6,'GREAT',.95],[red,'PERFECT',1],[.999,'PERFECT',1]]) {
  const b=snapshot({...currentFly,oxygen});
  tap(b);
  assert.equal(b.result,grade);
  near(b.speed,currentFly.speed*ratio);
  assert.equal(b.perfectFlow,grade==='PERFECT');
  assert.equal(b.perfectBreaths,grade==='PERFECT'?1:0);
  assert.deepEqual(snapshot(b),b);
  tick(b,120);
  if (byColour.has(grade)) near(b.speed,byColour.get(grade));
  byColour.set(grade,b.speed);
}
assert.ok(byColour.get('PERFECT')>byColour.get('GREAT') && byColour.get('GREAT')>byColour.get('GOOD'));
for (const [version,grade] of [[7,'GREAT'],[8,'PERFECT']]) {
  const b=snapshot({...currentFly,version,goldEnd:version===7?1/1.08:red,oxygen:.90});
  tap(b);assert.equal(b.result,grade);
}
for(const [oxygen,grade] of [[.74,'PERFECT'],[.96,'GREAT'],[.999,'GOOD']]){
  const b=snapshot({...currentFly,version:6,goldEnd:1/1.08,oxygen});
  tap(b);assert.equal(b.result,grade);
}
const expiry=snapshot({...currentFly,oxygen:.9999});
tick(expiry);tap(expiry);
assert.equal(expiry.phase,'choke');assert.equal(expiry.breaths,0);

const flying=snapshot(staged);
tap(flying);
until(flying,'fly');
assert.equal(flying.held,false);
const slow={...flying,speed:0},fast={...flying,speed:5.4};
tick(slow);
tick(fast);
near(slow.speed,5.4*.58*dt);
near(fast.speed,5.4);
near(fast.stroke/dt,1.53);
assert.ok(Math.abs(dt/slow.oxygen-5.4)<.02);
near(dt/fast.oxygen,2.9*1.08/1.53);
// v4 and v5 see the same yellow cue. The last 8% of the original
// duration gives the new race a short chance to recover from a late tap.
const prior=(b,version=4)=>({...b,version,goldStart:.72,goldEnd:1});
const v4=snapshot(prior({...flying,speed:5.4})),grace=snapshot({...flying,speed:5.4});
while(v4.phase==='fly') {
  assert.equal(grace.oxygen>=grace.goldStart,v4.oxygen>=v4.goldStart);
  near(grace.oxygen*1.08,v4.oxygen);
  tick(grace);tick(v4);
}
assert.equal(v4.phase,'choke');
assert.equal(grace.phase,'fly');
assert.ok(grace.oxygen>grace.goldEnd);
const rescue=snapshot(grace);
tap(rescue);
assert.equal(rescue.result,'GREAT');
assert.equal(rescue.phase,'breath');
near(rescue.speed,5.4*.82);
until(rescue,'fly');
assert.equal(rescue.chokes,0);
const redAt=grace.time;
until(grace,'choke');
assert.ok(Math.abs(grace.time-redAt-2.9*.08/1.53)<dt);
const oldYellow=snapshot(prior({...flying,oxygen:.99}));
tap(oldYellow);
assert.equal(oldYellow.result,'PERFECT');
tick(fast,225);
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

for (const [oxygen,grade] of [[.25,'GOOD'],[.66,'GREAT'],[flying.goldStart,'PERFECT'],[.72,'PERFECT'],
    [flying.goldEnd,'PERFECT'],[.96,'GREAT'],[.999,'GOOD']]) {
  const b={...flying,oxygen,stroke:.62};
  const cues=[];
  tap(b,k=>cues.push(k));
  assert.deepEqual(cues,['breath']);
  assert.equal(b.result,grade);
  assert.equal(b.breaths,1);
  assert.equal(b.phase,'breath');
  near(b.stroke,.62);
  const speed=b.speed;
  if (grade==='PERFECT') near(speed,flying.speed);
  else assert.ok(speed<flying.speed);
  tick(b,53);
  tap(b);
  assert.equal(b.phase,'breath');
  tick(b);
  assert.equal(b.phase,'fly');
  assert.equal(b.speed,speed);
  near(b.stroke,(.62+.45*(.45+.20*speed))%1);
  near(b.p,b.stroke);
  assert.equal(b.oxygen,0);
  assert.equal(b.breaths,1);
  tap(b);
  assert.equal(b.breaths,2);
}

// A tap during arm recovery is scored now and lifts the chin on the next
// pull. Restoring midway must keep the same breath, not restart the arms.
for (const stroke of [.12,.38,.49,.81]) {
  const b={...flying,stroke,oxygen:.85};
  tap(b);
  near(b.stroke,stroke);
  near(b.breathCycle,stroke>.42?stroke-1:stroke);
  const saved=snapshot(b);
  let peaked=false;
  for (let i=0;i<120;i++) {
    tick(b);tick(saved);
    if (b.breathCycle>.44 && b.breathCycle<.53) {
      near(b.stroke,b.breathCycle);
      peaked=true;
    }
  }
  assert.ok(peaked);
  assert.equal(b.breathCycle,null);
  assert.deepEqual(b,saved);
}
// Three visible states, even during the breath/turn transitions. The
// middle tier is a faint filled shadow. Keep the highest tier translucent.
const levels=new Set();
for(let i=0;i<=106;i++) {
  const speed=i/10;
  const sample=dolphinLight({...flying,speed,flow:speed<4?0:1});
  levels.add(sample.alpha);
  assert.equal(sample.level,speed<4?0:speed<5.05?1:2);
}
assert.equal(levels.size,3);
assert.ok(dolphinLight({...flying,speed:4.4,flow:1}).alpha<.40);
assert.ok(Math.max(...levels)<1);
assert.equal(dolphinLight(staged).level,0);
assert.equal(dolphinLight({...flying,flow:undefined}).level,0);
assert.equal(dolphinLight({...flying,phase:'choke'}).level,0);
assert.equal(dolphinLight({...flying,flow:.5,perfectFlow:false}).level,1);
assert.equal(dolphinLight({...flying,flow:.2,perfectFlow:false}).level,0);

// The fourth ruleset reserves the old top speed for clean actions.
// An early breath damps the wake and the kick. Restore the fading shadow
// mid-stroke, then require a real recovery before it can reappear.
const frame=b=>poolFrame(b,390,844,false);
const broken=snapshot({...flying,speed:5.4,oxygen:.40});
const oldPace=prior(broken,3);
delete oldPace.flow;
delete oldPace.perfectFlow;
tap(oldPace);
near(oldPace.speed,5.4*.88);
tap(broken);
near(broken.speed,5.4*.68);
assert.equal(broken.perfectFlow,false);
tick(broken,12);
near(broken.flow,.5);
const fading=snapshot(broken);
tick(fading,12);
tick(broken,12);
assert.deepEqual(broken,fading);
near(broken.flow,0);
assert.ok(frame(broken).power<.5 && frame(broken).rush<frame(flying).rush*.6);
until(broken,'fly');
while (broken.oxygen<.8) tick(broken);
assert.ok(broken.speed<3.68);
tap(broken);
assert.ok(broken.perfectFlow);
until(broken,'fly');
assert.equal(broken.flow,0);
while (broken.speed<4 && broken.phase==='fly') tick(broken);
tick(broken,20);
assert.equal(broken.flow,1);
assert.ok(broken.speed>4);
until(broken,'choke');
assert.equal(broken.perfectFlow,false);
tick(broken,24);
assert.equal(broken.flow,0);
until(broken,'fly');
tick(broken,180);
assert.ok(broken.speed<3 && frame(broken).power<.3 && !broken.flow);

// A long press only acts on its down edge. Releasing after surfacing,
// cancelling a pointer or restoring a save cannot trigger another breath.
const held=snapshot(flying);
pressSwim(held);
until(held,'fly');
tick(held,200);
pressSwim(held);
assert.equal(held.breaths,1);
const cancelled=snapshot(held);
cancelled.held=false;
releaseSwim(held);
releaseSwim(held);
assert.deepEqual(held,cancelled);
tick(held);
assert.equal(held.phase,'fly');
assert.ok(held.speed>cancelled.speed && held.oxygen>cancelled.oxygen);
const long=snapshot(staged);
pressSwim(long);
until(long,'turn');
assert.equal(long.breaths,0);
assert.ok(long.chokes>0);
assert.equal(long.result,'MISS');
assert.equal(long.wallTap,null);

// Night102 drift checkpoints retain their exact momentum and oxygen.
for (const speed of [0,2.4]) {
  const expected=legacy({...held,speed});
  const drift=snapshot({...expected,phase:'drift'});
  tick(drift);
  tick(expected);
  assert.deepEqual(drift,expected);
}
const justRestored=snapshot(legacy({...held,phase:'drift',speed:2.4}));
tap(justRestored);
assert.equal(justRestored.phase,'breath');
assert.equal(justRestored.breaths,held.breaths+1);
const older=snapshot(legacy(staged));
tap(older);
until(older,'kick');
near(older.speed,8.8);
until(older,'fly');
near(older.speed,3.95);
for (const [oxygen,grade] of [[.74,'PERFECT'],[.93,'PERFECT'],[.96,'GREAT'],[.999,'GOOD']]) {
  const b={...older,oxygen};
  tap(b);
  assert.equal(b.result,grade);
}

// A wall takes precedence if oxygen runs out on its first tick. It never
// interprets releasing the old stroke as a breath, or holding as a tap.
const wall={...flying,meters:47.99,oxygen:.999};
tick(wall);
assert.equal(wall.phase,'wall');
assert.equal(wall.meters,48);
assert.equal(wall.chokes,0);
near(wall.wallPace,wall.speed);
const approachLight=dolphinLight(wall,false);
const plant=snapshot(wall);
tick(plant,88);
assert.ok(plant.speed<2);
assert.deepEqual(dolphinLight(snapshot(plant),false),approachLight);
// A pre-halo v4 save has no approach speed. It remains resumable.
delete plant.wallPace;
assert.ok(dolphinLight(snapshot(plant),false).alpha>0);
// At the same stroke phase there is no backward lurch at 48 m.
// Both ends zoom to the same contact point, without exposing blank edges.
for (const [w,h] of [[320,480],[390,844],[410,270],[844,390],[768,1024]]) {
  const frame=(meters,lengths,phase,p=0,reduced=false)=>
    poolFrame({...wall,meters:meters+lengths*50,lengths,phase,p,stroke:.3},w,h,reduced);
  let previous=frame(42,0,'fly');
  for (let i=1;i<=60;i++) {
    const next=frame(42+i*.1,0,i===60?'wall':'fly');
    assert.ok(next.x>=previous.x-1,'camera overtook swimmer before wall');
    previous=next;
  }
  for (const p of [0,.14,.2,.38,.62,.86]) {
    const m=50-2*(1-p)**2;
    const a=frame(m,0,'wall',p),b=frame(m,1,'wall',p);
    near(a.x+b.x,w);
    near(a.targetX+b.targetX,w);
    near(a.targetY,b.targetY);
    near(a.origin+50*a.ppm,a.wallX);
    near(b.origin,b.wallX);
    assert.ok(a.targetX+(w-a.wallX)*a.zoom>=w-1e-8);
    if(p>=.38) {
      near(a.targetX,w*.5);
      assert.ok(a.zoom>2);
      if (p>=.4) assert.equal(a.dir,-1);
    }
    near(frame(m,1,'wall',p,true).zoom,1);
  }
  const turned=frame(0,1,'turn',1),launched=frame(0,1,'kick');
  near(turned.origin,launched.origin);
  near(turned.x,launched.x);
  near(turned.dy,launched.dy);
}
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
function pushAt(p,source=wall) {
  const b={...source,p,clock:source.clock+1.2*p,time:source.time+1.2*p,phaseTime:1.2*p,meters:50-2*(1-p)**2};
  tap(b);
  const saved=snapshot(b);
  until(saved,'kick');
  return saved;
}
const center=pushAt(.62);
near(center.drive,1);
near(center.clock-wall.clock,.62*1.2+dt+.225);
const v2=pushAt(.62,prior(wall,2));
assert.ok(Math.abs(v2.clock-wall.clock-1.2-.48)<dt*2);
near(v2.speed,center.speed);
assert.ok(pushAt(.2).clock>=center.clock-dt);
assert.ok(pushAt(.75).clock>center.clock);
near(center.speed,8.8*1.2);
const oldWall=pushAt(.62,prior(wall,3));
near(oldWall.clock,center.clock);
near(oldWall.speed,center.speed);
for (const [input,beats] of [[.21,2],[.42,3],[.50,4],[.62,4],[.74,4]]) {
  const b=pushAt(input);
  assert.equal(frame(b).beats,beats);
  let wraps=0;
  for(let i=1;i<=174;i++) {
    if(kickCycle(i/174,beats)<kickCycle((i-1)/174,beats)) wraps++;
    tick(b);
    if (beats===4) near(b.flow,1);
  }
  assert.equal(wraps,beats);
  assert.equal(b.phase,'fly');
  tick(b,10);
  near(b.flow,beats===4?1:0);
}
let previousPush=center.speed;
for (const [offset,grade] of [[.05,'PERFECT'],[.10,'PERFECT'],[.16,'GREAT'],[.21,'GREAT'],[.29,'GOOD'],[.37,'GOOD']]) {
  const early=pushAt(.62-offset),late=pushAt(.62+offset);
  assert.equal(early.result,grade);
  assert.equal(late.result,grade);
  near(early.speed,late.speed);
  assert.ok(early.speed<previousPush && early.speed>speeds.MISS);
  previousPush=early.speed;
  const old=pushAt(.62-offset,legacy(wall));
  near(old.drive,{PERFECT:1,GREAT:.72,GOOD:.38}[grade]);
}
assert.ok(pushAt(.20).speed>speeds.MISS && pushAt(.20).speed<previousPush);

for (const patch of [{target:201},{phase:'unknown'},{meters:-1},{oxygen:1.01},{reaction:NaN},
  {time:Infinity},{lengths:2},{wallPace:NaN},{wallPace:100},{wallTap:.19},{goldEnd:.93},{perfectBreaths:4},{speed:200},{version:6},{version:undefined},{flow:-.01},{flow:NaN},{flow:1.1},{perfectFlow:false}])
  assert.equal(validSwim({...wall,...patch},easy),false);
assert.equal(validSwim(wall,swimCourse('hard')),false);
assert.equal(validSwim(wall,{...easy,scene:'beach'}),false);

function control(b,breathAt,cue) {
  if ((b.phase==='aim' && b.p>=.5-1e-9) || (b.phase==='start' && b.time>=.18) || (b.phase==='fly' && b.oxygen>=breathAt) ||
      (b.phase==='wall' && b.wallTap===null && b.p>=.6)) tap(b,cue);
}
function race(course,breathAt=.96,b=newSwim(course)) {
  const events=[];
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
  assert.equal(events.filter(e=>e==='breath').length,b.breaths);
  assert.ok(!events.includes('drift'));
  assert.equal(events.filter(e=>e==='wall').length,b.turns);
  assert.equal(events.filter(e=>e==='tap').length,b.turns);
  assert.equal(events.filter(e=>e==='kick').length,b.lengths-(b.slipped?1:0));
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
  assert.equal(swimKey(b),'swim-best-v12-'+metres);
  assert.equal(swimKey(legacy(b)),'swim-best-'+metres);
  for(let version=2;version<=11;version++) assert.equal(swimKey({...b,version}),'swim-best-v'+version+'-'+metres);
  assert.equal(b.chokes,0);
  assert.equal(b.perfectBreaths,b.breaths);
  const previous=race(course,.96,oldAim(course,8));
  assert.ok(previous.time/previous.lengths>9 && previous.time/previous.lengths<11);
  const v9=race(course,.96,oldAim(course,9));
  assert.equal(v9.breaths,previous.breaths);
  assert.ok(v9.time>previous.time*1.09 && v9.time<previous.time*1.11);
  const v11=race(course,.96,{...newSwim(course),version:11});
  assert.equal(v11.breaths,v9.breaths);
  assert.ok(v11.time>v9.time*1.17 && v11.time<v9.time*1.20);
  near(v11.time,race(course,.96,oldAim(course,10)).time);
  assert.ok(b.time<v11.time && b.breaths<=v11.breaths);
  const yellowRun=race(course,.82);
  assert.ok(yellowRun.time>b.time && yellowRun.breaths>0 && !yellowRun.perfectBreaths && !yellowRun.chokes);
  const old=race(course,.82,legacy(oldStart(course)));
  assert.ok(old.time/old.lengths>11 && old.time/old.lengths<13);
  assert.equal(old.version,undefined);
  if (level==='easy') {
    // The stopwatch and swimmer freeze on contact. Only the presentation
    // clock moves the camera and brings the legs underneath the swimmer.
    const stopped=Object.freeze(copy(b));
    const incoming={...b,phase:'fly',lengths:b.lengths-1};
    for (const [w,h] of [[320,136],[320,480],[390,844],[410,270],[844,390],[768,1024],[1366,290]]) {
      for (const reduced of [false,true]) {
        const approach=poolFrame(incoming,w,h,reduced);
        assert.equal(approach.pose,'glide');
        let previous=1;
        for (const t of [0,.18,.4,.65,.84,1.9,9]) {
          const f=poolFrame(stopped,w,h,reduced,t);
          assert.equal(f.pose,'hang');
          assert.equal(f.dir,approach.dir);
          near(f.x,approach.x);
          near(f.origin,f.wallX);
          near(f.x+f.dir*.72*f.u,f.wallX);
          if (!t) near(f.p,0);
          if (t>=.84) near(f.p,1);
          if (reduced||!t) near(f.zoom,1);
          else if (t>=.84) assert.ok(f.zoom>1.5);
          assert.ok(f.zoom>=previous);
          previous=f.zoom;
          assert.ok(f.targetX-f.wallX*f.zoom<=1e-8 && f.targetX+(w-f.wallX)*f.zoom>=w-1e-8);
          assert.ok(f.targetY-f.wallY*f.zoom<=1e-8 && f.targetY+(h-f.wallY)*f.zoom>=h-1e-8);
        }
      }
    }
    const slipped=race(course,.96,snapshot(fallen));
    assert.ok(slipped.time>b.time && slipped.perfectBreaths>0 && !slipped.chokes);
    assert.equal(slipped.angle,null);
    const v3=prior(oldStart(course),3);
    delete v3.flow;
    delete v3.perfectFlow;
    near(race(course,.82*1.08,copy(v3)).time,race(course,.82,oldStart(course)).time);
    const early=race(course,.45);
    assert.ok(early.time>race(course,.45,v3).time*1.2);
    assert.ok(early.time>b.time && early.breaths>b.breaths);
    const late=race(course,1);
    assert.ok(late.time>b.time && late.chokes>0);
  }
}

// Every length, including a finish at the far end, is playable. Preserve
// the original three course descriptors when resuming a pre-stepper save.
assert.equal(swimCourse().target,200);
for (const [level,name,target] of [['easy','简单',200],['medium','中等',400],['hard','困难',800]]) {
  const c=swimCourse(level);
  assert.deepEqual(c,swimCourse(String(target)));
  snapshot({...newSwim(c),version:11},{...c,name,level});
}
for (const meters of [0,49,51,225,850,'bogus']) assert.deepEqual(swimCourse(meters),easy);
for(let meters=50;meters<=800;meters+=50) {
  const course=swimCourse(meters),b=race(course);
  assert.equal(b.meters,meters);
  assert.equal(swimKey(b),'swim-best-v12-'+meters);
  const f=poolFrame(b,390,844,false,1.4);
  assert.equal(f.dir,meters%100?1:-1);
  near(f.x+f.dir*.72*f.u,f.wallX);
}

// A PERFECT at either edge of the wall window still exits at top speed.
// A warning never steals a yellow/red breath or accepts a stale press.
for (const point of [.50,.62,.74]) {
  const b=copy(currentFly);
  near(b.speed,4.05);
  let warning;
  while (b.phase!=='wall') {
    control(b,.98);
    const before=b.oxygen;
    tick(b);
    if (b.phase==='approach' && !warning) {
      assert.ok(before<b.goldStart);
      warning=snapshot(b);
      pressSwim(b);
    }
    near(b.speed,4.05);
    assert.equal(dolphinLight(b).level,2);
  }
  assert.ok(b.time-warning.time>=1.08);
  assert.equal(b.breaths,warning.breaths);
  assert.equal(b.oxygen,0);
  near(wallDuration(b),1.6);
  tick(b,96);
  pressSwim(b);
  assert.equal(b.wallTap,null);
  releaseSwim(b);
  tick(b,Math.floor(point*wallDuration(b)/dt)-96);
  tap(b);
  assert.equal(b.result,'PERFECT');
  const saved=snapshot(b);
  until(saved,'kick');
  assert.ok(saved.speed>6);
  while(saved.phase==='kick') {
    assert.ok(saved.speed>=4.05);
    assert.equal(dolphinLight(saved).level,2);
    tick(saved);
  }
  near(saved.speed,4.05);
}
{
  const course=swimCourse('endless'),b=newSwim(course);
  assert.equal(b.target,null);
  assert.equal(swimKey(b),'swim-best-v12-endless');
  assert.equal(validSwim({...b,stopAt:25},course),false);
  for(let i=0;i<40000 && b.meters<855;i++) {
    control(b,.95);
    tick(b);
  }
  assert.equal(b.lengths,17);
  b.stopAt=nextFinish(b);
  const saved=snapshot(b,course);
  for(let i=0;i<4000 && saved.phase!=='finish';i++){
    control(saved,.95);
    tick(saved);
  }
  assert.equal(saved.phase,'finish');
  assert.equal(saved.meters,900);
  assert.equal(saved.turns,17);
  assert.equal(swimKey(saved),swimKey(b));
}

// Selecting the finish while the rings are visible does not skip the turn.
{
  const course=swimCourse('endless'),b=newSwim(course);
  assert.equal(swimSplit(newSwim(swimCourse(50))),'1 / 1 趟');
  assert.equal(swimSplit(b),'第 1 趟');
  assert.equal(swimSplit(snapshot({...b,stopAt:nextFinish(b)},course)),'最后一趟');
  for (let i=0;i<6000 && b.phase!=='wall';i++) {
    control(b,.96);
    tick(b);
  }
  assert.equal(b.phase,'wall');
  b.stopAt=nextFinish(b);
  assert.equal(b.stopAt,100);
  const saved=snapshot(b,course);
  assert.equal(swimSplit(saved),'第 1 趟');
  until(saved,'turn');
  assert.equal(swimSplit(saved),'最后一趟');
  for (let i=0;i<6000 && saved.phase!=='finish';i++) {
    control(saved,.96);
    tick(saved);
  }
  assert.equal(saved.phase,'finish');
  assert.equal(saved.meters,100);
  assert.equal(swimSplit(saved),'最后一趟');
  assert.equal(swimKey(saved),'swim-best-v12-endless');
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
