import assert from 'node:assert/strict';
import {
  newHound,stepHound,pressHound,releaseHound,cancelHound,validHound,houndLimit,
  houndNear,houndReady,houndHazard,fullCharge,leapSeconds,rollSeconds
} from '../hound-game.js';

const dt=1/120;
function play(seed,skip=0) {
  let s=newHound(seed);
  const cues=[],kinds=[],cue=name=>cues.push(name);
  let delay=0;
  while (!s.result) {
    assert.ok(validHound(s));
    if (s.held) {
      if (--delay===0) releaseHound(s,cue);
    } else if (s.mode==='run' && s.index>=skip) {
      if (s.at-s.road<.55) {
        pressHound(s);
        delay=12;
      } else if (houndNear(s)) {
        pressHound(s);
        delay=84;
      }
    }
    if (s.time>0 && Math.round(s.time*120)%53===0) s=JSON.parse(JSON.stringify(s));
    const previous=s.index,kind=houndHazard(s);
    stepHound(s,dt,cue);
    if (s.index!==previous) kinds.push(kind);
  }
  assert.equal(s.result,'win');
  assert.equal(s.pounces,1);
  assert.equal(s.misses,0);
  assert.deepEqual(kinds.slice(0,3),['barrier','chicken','crowd']);
  assert.ok(cues.includes('bark'));
  assert.deepEqual(cues.slice(-3),['double','pounce','bite']);
  assert.ok(!validHound(s) && !s.done);
  const time=s.time;
  for (let i=0;i<200;i++) stepHound(s,dt,cue);
  assert.ok(s.done && s.time===time);
  return time;
}

for (const seed of [0,1,123,0xffffffff]) {
  const time=play(seed);
  assert.ok(time>9 && time<12.5);
  assert.ok(play(seed,1)>time);
}
const idle=newHound(5);
for (let i=0;i<120*houndLimit;i++) stepHound(idle,dt);
assert.equal(idle.time,houndLimit);
assert.equal(idle.result,'loss');
assert.ok(idle.bumps>=2 && idle.snacks>=1);

const dog=newHound(123);
const wait=seconds=>{
  for (let i=0;i<Math.ceil(seconds*120);i++) stepHound(dog,dt);
};
pressHound(dog);
wait(fullCharge);
assert.ok(!houndReady(dog));
cancelHound(dog);
releaseHound(dog);
assert.ok(!dog.held && !dog.charge && !dog.jumps && !dog.pounces);
pressHound(dog);
wait(fullCharge);
releaseHound(dog);
assert.equal(dog.mode,'fly');
wait(leapSeconds);
assert.equal(dog.mode,'roll');
pressHound(dog);
assert.ok(!dog.held && dog.misses===1 && validHound(dog));
wait(rollSeconds);
assert.equal(dog.mode,'run');
for (const field of [{seed:-1},{mode:'win'},{charge:1},{gap:Infinity},{road:dog.at},
  {age:100},{index:2},{hit:true},{misses:0},{version:2},{time:houndLimit}])
  assert.equal(validHound({...dog,...field}),false);
