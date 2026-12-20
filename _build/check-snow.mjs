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
    s.time+=dt;
    stepSnow(s,dt,silent);
  }
}
const held=newRide();
held.input=1;
jumpSnow(held,silent);
tick(held,120);
assert.ok(held.air>1);
tick(held,120);
assert.equal(held.board.spins,3);
assert.equal(held.score,0);
tick(held,120);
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
  assert.equal(s.score,Math.floor(b.slid*10));
}
