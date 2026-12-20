import assert from 'node:assert/strict';
import {startCourse} from '../race.js';
import {ziwei} from '../runners.js';
import {snowGoal,stepSnow,jumpSnow,releaseSnow,startSnow,validSnow} from '../snowboard.js';

const dt=1/120, silent=()=>{};
function newRide(goal,seed=5) {
  const course={...snowGoal(goal),duel:{scene:'snow',ownerId:'ziwei',seed,day:0}};
  const s={runner:ziwei,lives:4,startedAt:new Date(),time:0,distance:0,queued:0,
    leap:-1,air:0,jumps:0,input:null};
  startCourse(s,course);
  startSnow(s);
  return s;
}
function tick(s,n=1,play=silent) {
  for (let i=0;i<n && !s.finished && s.lives;i++) stepSnow(s,dt,play);
}
function hold(s,play=silent) {
  s.input=1;
  jumpSnow(s,play);
}
function release(s,play=silent) {
  releaseSnow(s,play);
  s.input=null;
}
function checkpoint(s) {
  // Saves and pauses clear the held input without a keyup/pointerup.
  const copy=JSON.parse(JSON.stringify({...s,input:null}));
  assert.ok(validSnow(copy,copy.course,ziwei,0));
  return copy;
}
function until(s,condition,play=silent) {
  for (let i=0;i<240 && !condition();i++) tick(s,1,play);
  assert.ok(condition(),'Timed out waiting for snowboard state');
}

const prompt=['jump','turn','spin','turn','spin','turn','release'];
// Find the third turn independently of the prompt. A boost can expire
// between the opening of the release window and the third turn.
function windowTest(streakTime,boost) {
  const start=newRide();
  Object.assign(start.board,{streakTime,boost,rails:[],done:true,next:14});
  start.score=60;
  const held=structuredClone(start),events=[];
  let frame=0,opening;
  const play=kind=>{
    events.push(kind);
    if (kind==='release') opening=frame;
  };
  hold(held,play);
  while (held.board.spins<3 && frame<180) {
    frame++;
    tick(held,1,play);
    assert.equal(held.score,60);
  }
  assert.equal(held.board.spins,3);
  assert.ok(held.air>0);
  assert.equal(held.board.wait,0);
  assert.deepEqual(events,prompt);
  assert.equal(frame-opening,12);
  for (const offset of [-13,-12,-1,0,1,30,31]) {
    const s=structuredClone(start),b=s.board,cues=[];
    const sound=kind=>cues.push(kind);
    hold(s,sound);
    tick(s,frame+offset,sound);
    assert.equal(s.score,60);
    assert.equal(b.cue,offset>=-12 && offset<=30);
    if (boost===.975 && offset===-12) assert.ok(b.boost>0 && b.boost<.1);
    if (boost===.975 && offset===0) assert.equal(b.boost,0);
    if (offset===30) assert.ok(Math.abs(b.wait-.25)<1e-8);
    release(s,sound);
    // A second release for an already-cleared input cannot pay twice.
    releaseSnow(s,sound);
    if (offset===-13) {
      // Completing an already started turn after an early release is safe.
      tick(s,75,sound);
      assert.equal(s.leap,-1);
      assert.equal(s.score,60);
      assert.equal(s.lives,4);
      assert.equal(b.trick,0);
      assert.deepEqual(cues,[...prompt.slice(0,-1),'powder']);
    } else if (offset===31) {
      assert.ok(b.diving && !b.freeze);
      assert.deepEqual(cues,[...prompt,'tumble']);
      until(s,()=>b.down>0,sound);
      assert.ok(b.headplant && b.faceplant);
      assert.equal(s.lives,3);
      assert.equal(s.score,40);
      assert.deepEqual(cues,[...prompt,'tumble','faceplant']);
    } else {
      if (offset<0) {
        assert.ok(b.armed);
        tick(s,-offset-1,sound);
        assert.equal(s.score,60);
        assert.equal(b.freeze,0);
        tick(s,1,sound);
      }
      assert.deepEqual(cues,[...prompt,'fullSpin']);
      assert.equal(s.score,100);
      assert.equal(b.spins,3);
      assert.equal(b.freeze,15);
      assert.ok(b.glow>0 && !b.cue && !b.armed && b.wait===null);
      tick(s,15+90,sound);
      assert.equal(b.glow,0);
      assert.equal(s.score,100);
      assert.equal(s.lives,4);
      assert.deepEqual(cues,[...prompt,'fullSpin','powder']);
    }
    checkpoint(s);
  }
  return frame;
}
const regular=windowTest(0,0),fast=windowTest(55,0);
const boosted=windowTest(0,2),fastBoosted=windowTest(55,2),expiring=windowTest(0,.975);
assert.ok(regular>fast && fast>fastBoosted);
assert.ok(fastBoosted<boosted && boosted<expiring && expiring<regular);

// A tap and partial spins finish without any trick or penalty.
for (const [frames,spins] of [[8,0],[44,1],[85,2]]) {
  const s=newRide(),cues=[],play=c=>cues.push(c);
  hold(s,play);
  tick(s,frames,play);
  release(s,play);
  until(s,()=>s.leap<0,play);
  assert.equal(s.leap,-1);
  assert.equal(s.score,0);
  assert.equal(s.lives,4);
  assert.equal(s.board.spins,spins);
  assert.equal(cues.filter(c=>c==='spin').length,spins);
  assert.equal(cues.at(-1),'powder');
}

// A cancelled press cannot be redeemed by resuming a checkpoint. A real
// release during the lead-in, however, must survive until the final turn.
for (const offset of [-12,0,30]) {
  const s=newRide();
  hold(s);
  tick(s,regular+offset);
  const paused=checkpoint(s);
  if (offset===0) {
    // Inconsistent or expired wait states cannot be loaded.
    for (const bad of [{wait:.251},{cue:false},{armed:true},{trick:6}]) {
      const invalid={...paused,board:{...paused.board,...bad}};
      assert.ok(!validSnow(invalid,invalid.course,ziwei,0));
    }
  }
  releaseSnow(paused,silent);
  tick(paused,90);
  assert.equal(paused.score,0);
  assert.equal(paused.leap,-1);
  assert.equal(paused.falls,0);
  if (offset<0) {
    release(s);
    const armed=checkpoint(s);
    tick(armed,12);
    assert.equal(armed.score,40);
    assert.equal(armed.board.freeze,15);
  }
}

// No release at all: miss the window over a rail. Do not grind, charge
// another fall or continue the old speed ramp on recovery.
for (const initial of [0,65]) {
  const held=newRide(),b=held.board;
  held.score=initial;
  b.boost=2;
  b.rails[0].x=4.3;
  hold(held);
  tick(held,120);
  assert.ok(held.air>1);
  tick(held,boosted+31-120);
  assert.ok(b.diving && b.boost>0);
  const missed=checkpoint(held);
  until(held,()=>b.down>0);
  until(missed,()=>missed.board.down>0);
  assert.equal(missed.score,held.score);
  assert.equal(held.lives,3);
  assert.ok(b.headplant && b.rails[0].hit && b.grinds===0);
  assert.equal(b.down,1.5);
  assert.equal(held.score,Math.max(0,initial-20));
  assert.equal(b.streakTime,0);
  assert.equal(b.boost,0);
  assert.equal(held.velocity,0);
  release(held);
  const rest=checkpoint(held),x=rest.distance;
  tick(rest,179);
  jumpSnow(rest,silent);
  assert.equal(rest.jumps,1);
  assert.ok(rest.board.down>0);
  tick(rest);
  assert.equal(rest.distance,x);
  assert.ok(rest.board.down<1e-8);
  tick(rest,2);
  assert.ok(Math.abs(rest.velocity-2.15)<.001);
  tick(rest,36);
  assert.equal(rest.falls,1);
  assert.equal(rest.lives,3);
  assert.equal(rest.score,held.score);
  jumpSnow(rest,silent);
  assert.ok(!rest.board.headplant && !rest.board.diving && !rest.board.cue);
}

const poses=new Set();
for (let seed=1;seed<=24;seed++) {
  const s=newRide(undefined,seed);
  const b=s.board;
  // Use a clear run to test multiple triples and a boost in progress.
  b.rails=[];b.done=true;b.next=14;
  for (let i=0;i<2;i++) {
    const last=b.trick,rng=s.layoutRng;
    b.boost=2;
    hold(s);
    until(s,()=>b.wait===0);
    release(s);
    assert.equal(b.freeze,15);
    assert.notEqual(last,b.trick);
    poses.add(b.trick);
    assert.equal(s.layoutRng,rng);
    assert.ok(validSnow(s,s.course,ziwei,0));
    assert.equal(s.score,(i+1)*40);
    const saved=structuredClone(s);
    tick(s,15);
    assert.equal(b.freeze,0);
    assert.deepEqual(s,{...saved,board:{...saved.board,freeze:0}});
    const resume=checkpoint(saved);
    tick(resume,16);tick(s);
    assert.equal(JSON.stringify(s),JSON.stringify(resume));
    assert.ok(b.boost<saved.board.boost);
    tick(s,60);
    assert.equal(s.leap,-1);
  }
}
assert.deepEqual([...poses].sort(),[1,2,3,4,5]);

// A successful grab does not suppress the next ordinary collision.
const burst=newRide();
hold(burst);
tick(burst,regular);
release(burst);
tick(burst,375-regular);
assert.equal(burst.score,20);
assert.equal(burst.lives,3);
assert.ok(burst.board.down && !burst.board.faceplant && !burst.board.headplant);

for (const exit of [false,true]) {
  const s=newRide({target:50});
  tick(s,255);
  jumpSnow(s,silent);
  tick(s,164);
  assert.ok(s.board.railEnd && s.board.boost);
  assert.equal(s.score,Math.floor(s.board.slid*10));
  assert.ok(s.score>40);
  assert.ok(validSnow(s,s.course,ziwei,0));
  if (exit) jumpSnow(s,silent);
  tick(s,75);
  assert.equal(s.lives,exit?4:3);
  assert.equal(s.board.faceplant,!exit);
  assert.equal(s.score,Math.floor(s.board.slid*10)-(exit?0:20));
  assert.ok(validSnow(s,s.course,ziwei,0));
  tick(s,310);
  assert.ok(s.finished);
  assert.equal(s.meters,50);
}

const ramp=newRide();
ramp.board.streakTime=64;
tick(ramp);
assert.ok(Math.abs(ramp.velocity-2.63)<1e-7);
while (!ramp.falls) tick(ramp);
assert.equal(ramp.board.streakTime,0);
while (ramp.board.down) tick(ramp);
tick(ramp);
assert.ok(Math.abs(ramp.velocity-2.15)<.001);
for (const progress of [.799,.8,.99,1,1.01]) {
  const s=newRide(),events=[];
  tick(s,255);jumpSnow(s,silent);
  tick(s,164);
  const b=s.board,score=s.score;
  s.distance=b.railFrom+(b.railEnd-b.railFrom)*progress;
  jumpSnow(s,e=>events.push(e));
  jumpSnow(s,e=>events.push(e));
  const edge=progress>=.8 && progress<=1;
  assert.equal(s.score,score+(edge?25:0));
  assert.equal(b.perfects,edge?1:0);
  assert.deepEqual(events,[edge?'perfect':'jump']);
}

for(let seed=0;seed<64;seed++) {
  const s=newRide(undefined,seed);
  assert.equal(s.course.timeLimit,90);
  const b=s.board;
  for (let frame=0;frame<90*120;frame++) {
    // Make a decision only every 100 ms, including the last jump at the lip.
    if (!(frame%12) && s.leap<0) {
      const rail=b.rails.find(r=>!r.passed);
      if (b.railEnd?b.railEnd-s.distance<.25*s.velocity:rail?.x-s.distance<.57*s.velocity)
        jumpSnow(s,silent);
    }
    tick(s);
    if (frame%90===0) assert.ok(validSnow(s,s.course,ziwei,0));
  }
  assert.equal(s.falls,0);
  assert.equal(s.lives,4);
  assert.equal(s.drinkCount,0);
  assert.equal(s.weights.length,0);
  assert.ok(b.grinds>20);
  assert.equal(s.score,Math.floor(b.slid*10)+25*b.perfects);
}
