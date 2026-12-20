import assert from 'node:assert/strict';
import {startCourse} from '../race.js';
import {ziwei} from '../runners.js';
import {snowGoal,stepSnow,jumpSnow,startSnow,validSnow} from '../snowboard.js';

const dt=1/120, silent=()=>{};
function newRide(goal,seed=5) {
  const course={...snowGoal(goal),duel:{scene:'snow',ownerId:'ziwei',seed,day:0}};
  const s={runner:ziwei,lives:4,startedAt:new Date(),time:0,distance:0,queued:0,
    leap:-1,air:0,jumps:0,input:null};
  startCourse(s,course);
  startSnow(s);
  return s;
}
function tick(s,n=1) {
  for (let i=0;i<n && !s.finished && s.lives;i++) {
    stepSnow(s,dt,silent);
  }
}
const burst=newRide(),cues=[];
burst.input=1;
jumpSnow(burst,e=>cues.push(e));
for (let i=0;i<168;i++) {
  stepSnow(burst,dt,e=>cues.push(e));
}
assert.deepEqual(cues,['jump','turn','spin','turn','spin','turn','fullSpin']);
assert.ok(burst.board.glow>0);
assert.equal(burst.score,40);
tick(burst,90);
assert.equal(burst.board.glow,0);
const poses=new Set();
for (let seed=1;seed<=24;seed++) {
  const s=newRide(undefined,seed);
  const b=s.board;
  // Use a clear run to test multiple triples and a boost in progress.
  b.rails=[];b.done=true;b.next=14;
  for (let i=0;i<2;i++) {
    const last=b.trick,rng=s.layoutRng;
    b.boost=2;
    s.input=1;
    jumpSnow(s,silent);
    for(let j=0;j<180 && !b.freeze;j++) tick(s);
    assert.equal(b.freeze,15);
    assert.notEqual(last,b.trick);
    poses.add(b.trick);
    assert.equal(s.layoutRng,rng);
    assert.ok(validSnow(s,s.course,ziwei,0));
    assert.equal(s.score,(i+1)*40);
    s.input=null;
    const saved=structuredClone(s);
    tick(s,15);
    assert.equal(b.freeze,0);
    assert.deepEqual(s,{...saved,board:{...saved.board,freeze:0}});
    const resume=JSON.parse(JSON.stringify(saved));
    assert.ok(validSnow(resume,resume.course,ziwei,0));
    tick(resume,16);tick(s);
    assert.equal(JSON.stringify(s),JSON.stringify(resume));
    assert.ok(b.boost<saved.board.boost);
    tick(s,60);
    assert.equal(s.leap,-1);
  }
}
assert.equal(poses.size,3);
const held=newRide();
held.input=1;
jumpSnow(held,silent);
tick(held,120);
assert.ok(held.air>1);
tick(held,120);
assert.equal(held.board.spins,3);
assert.equal(held.score,40);
tick(held,135);
assert.equal(held.lives,3);
assert.ok(held.board.down && !held.board.faceplant);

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

// One award per complete turn, immediately, including in midair.
function spinSeconds(streakTime,boost) {
  const s=newRide();
  Object.assign(s.board,{streakTime,boost});
  s.input=1;
  jumpSnow(s,silent);
  const times=[];
  for (let i=0;i<175 && times.length<3;i++) {
    const previous=s.board.spins;
    tick(s);
    assert.equal(s.score,[0,5,15,40][s.board.spins]);
    if (s.board.spins>previous) times.push(s.time);
  }
  assert.equal(times.length,3);
  assert.ok(s.air>0);
  return times.at(-1);
}
assert.ok(spinSeconds(0,0)>spinSeconds(55,0));
assert.ok(spinSeconds(55,0)>spinSeconds(55,2));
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
