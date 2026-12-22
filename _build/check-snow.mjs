import assert from 'node:assert/strict';
import {startCourse} from '../race.js';
import {ziwei} from '../runners.js';
import {snowGoal,stepSnow,jumpSnow,releaseSnow,startSnow,turnSeconds,validSnow,railApproach,restoreSnow,goalKey,onEdge,atTopSpeed,trickPoints,trickTier,isRankUp,grades} from '../snowboard.js';

const dt=1/120, silent=()=>{}, kmh=4.5*3.6;
const speedCap=65, maxRailKmh=speedCap-2.15*kmh;
function near(x,y) {
  if (!(Math.abs(x-y)<1e-8)) assert.fail(`Expected ${x} to be within 1e-8 of ${y}`);
}
const expectedKmh=(t,extra)=>Math.min(speedCap,Math.min(2.63,2.15+.009*t)*kmh+extra);
function newRide(goal,seed=5) {
  const course={...snowGoal(goal),duel:{scene:'snow',ownerId:'ziwei',seed,day:0}};
  const s={runner:ziwei,lives:4,startedAt:new Date(),time:0,distance:0,queued:0,
    leap:-1,air:0,jumps:0,input:null};
  startCourse(s,course);
  startSnow(s);
  assert.equal(s.board.railKmh,0);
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
  for (let i=0;i<360 && !condition();i++) tick(s,1,play);
  assert.ok(condition(),'Timed out waiting for snowboard state');
}

// Restore while down. The last tick is still stationary; the following one
// starts at the initial pace, with neither acceleration nor a rail bonus.
function recovery(s,seconds) {
  const b=s.board;
  assert.equal(b.down,seconds);
  assert.equal(b.streakTime,0);
  assert.equal(b.railKmh,0);
  assert.equal(s.velocity,0);
  const rest=checkpoint(s);
  const invalid={...rest,board:{...rest.board,down:seconds+dt}};
  assert.ok(!validSnow(invalid,invalid.course,ziwei,0));
  tick(rest,Math.round(seconds*120)-1);
  jumpSnow(rest,silent);
  assert.equal(rest.jumps,s.jumps);
  near(rest.board.down,dt);
  tick(rest);
  assert.equal(rest.distance,s.distance);
  assert.equal(rest.board.down,0);
  tick(rest);
  near(rest.velocity,2.15+.009*dt);
  assert.equal(rest.board.railKmh,0);
  assert.equal(rest.falls,s.falls);
  return rest;
}

const prompt=['jump','turn','spin','turn','spin','turn','release'];
// Find the third turn independently of the prompt at different speeds.
// The turn travels the same distance even as the base speed ramps up.
function windowTest(streakTime,railKmh) {
  const start=newRide();
  Object.assign(start.board,{streakTime,railKmh,rails:[],done:true,next:14});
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
    const lastTurn=held.board.turns;
    tick(held,1,play);
    near(held.velocity*kmh,expectedKmh(streakTime+frame*dt,railKmh));
    near(turnSeconds(held)*held.velocity,.35*2.15);
    if (held.board.turns>0 && held.board.turns<3)
      near(held.board.turns-lastTurn,dt/turnSeconds(held));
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
      const missed=s.time-dt;
      until(s,()=>b.down>0,sound);
      assert.ok(Math.abs(s.time-missed-.16)<=dt);
      assert.ok(b.headplant && b.faceplant);
      assert.equal(s.lives,3);
      assert.equal(s.score,60);
      assert.equal(b.chain,0);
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
      assert.equal(s.score,110);
      assert.equal(b.spins,3);
      assert.equal(b.freeze,15);
      assert.ok(b.glow>0 && !b.cue && !b.armed && b.wait===null);
      tick(s,15+90,sound);
      assert.equal(b.glow,0);
      assert.equal(s.score,110);
      assert.equal(s.lives,4);
      assert.deepEqual(cues,[...prompt,'fullSpin','powder']);
    }
    checkpoint(s);
  }
  return frame;
}
const regular=windowTest(0,0),fast=windowTest(55,0);
const accelerated=windowTest(0,12),combined=windowTest(55,12),capped=windowTest(55,speedCap-2.63*kmh);
assert.ok(regular>fast && fast>accelerated && accelerated>combined && combined>capped);
// Reach the base speed ceiling inside the 12-tick prompt, then stay at the cap.
const rampTicks=88;
const crossing=windowTest(.48/.009-rampTicks*dt,speedCap-2.63*kmh);
assert.ok(crossing-12<rampTicks && crossing>rampTicks);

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
    assert.equal(armed.score,50);
    assert.equal(armed.board.freeze,15);
  }
}

// No release at all: miss the window over a rail. Do not grind, charge
// another fall or continue the old speed ramp on recovery.
for (const initial of [0,65]) {
  const held=newRide(),b=held.board;
  held.score=initial;
  b.railKmh=12;
  b.rails[0].x=3.7;
  hold(held);
  tick(held,120);
  assert.ok(held.air>1);
  tick(held,accelerated+31-120);
  assert.ok(b.diving);
  assert.equal(railApproach(held),0);
  const missed=checkpoint(held);
  until(held,()=>b.down>0);
  until(missed,()=>missed.board.down>0);
  assert.equal(missed.score,held.score);
  assert.equal(held.lives,3);
  assert.ok(b.headplant && b.rails[0].hit && b.grinds===0);
  assert.equal(held.score,initial);
  release(held);
  const rest=recovery(held,1.5);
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
  // A successful grab and its freeze preserve the earned pace.
  b.rails=[];b.done=true;b.next=14;b.railKmh=6;
  for (let i=0;i<2;i++) {
    const last=b.trick,rng=s.layoutRng;
    hold(s);
    until(s,()=>b.wait===0);
    release(s);
    assert.equal(b.freeze,15);
    assert.notEqual(last,b.trick);
    poses.add(b.trick);
    assert.equal(s.layoutRng,rng);
    assert.ok(validSnow(s,s.course,ziwei,0));
    assert.equal(s.score,(i+1)*50);
    assert.equal(b.chain,1);
    assert.equal(b.grabs,i+1);
    const saved=structuredClone(s);
    tick(s,15);
    assert.equal(b.freeze,0);
    // The replay clock advances through a pose. Game time and physics do not.
    assert.equal(b.ticks,saved.board.ticks+15);
    assert.deepEqual(s,{...saved,board:{...saved.board,freeze:0,ticks:b.ticks,samples:b.samples}});
    const resume=checkpoint(saved);
    tick(resume,16);tick(s);
    assert.equal(JSON.stringify(s),JSON.stringify(resume));
    assert.equal(b.railKmh,6);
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
assert.equal(burst.score,50);
assert.equal(burst.lives,3);
assert.ok(burst.board.down && !burst.board.faceplant && !burst.board.headplant);

// A nose contact can catch the next feature, but should never stretch
// flight. Compare against the identical jump over an unobstructed run.
assert.equal(railApproach({}),0);
for (const [lip,front,catchNose] of [[true,5.580264,true],[false,5.25,true],[false,7.5,false]]) {
  const s=newRide(),b=s.board;
  const rail={x:10+front,width:2.42,height:.42,kind:1};
  s.distance=10;s.meters=45;s.air=lip?.36:0;
  Object.assign(b,{streakTime:54,railKmh:maxRailKmh,rails:[rail],done:true,next:24});
  if (lip) Object.assign(b,{railFrom:6.961741,railEnd:10.081741});
  hold(s);
  tick(s,104);
  release(s);
  assert.equal(b.freeze,15);
  const score=lip?60:50;
  assert.equal(s.score,score);
  const open=checkpoint(s);
  open.board.rails=[];
  const resumed=checkpoint(s),approach=[];
  for(let i=0;s.leap>=0 && i<100;i++) {
    const progress=railApproach(s);
    if(progress) approach.push(progress);
    tick(s);tick(resumed);tick(open);
    near(s.time,open.time);
    near(s.distance,open.distance);
    near(s.velocity,open.velocity);
    if (s.leap>=0) {
      near(s.leap,open.leap);
      near(s.air,open.air);
    }
  }
  assert.equal(s.leap,-1);
  assert.equal(JSON.stringify(s),JSON.stringify(resumed));
  assert.equal(s.score,score);
  assert.equal(s.lives,4);
  assert.equal(railApproach(s),0);
  if (!catchNose) {
    assert.equal(approach.length,0);
    assert.equal(b.grinds,0);
    assert.equal(s.air,0);
    assert.equal(open.leap,-1);
    continue;
  }
  assert.equal(approach.length,18);
  assert.ok(approach.every((v,i)=>v>0 && v<=1 && (!i || v>approach[i-1])));
  assert.ok(open.air<=rail.height && open.leap>=0);
  assert.equal(b.grinds,1);
  assert.equal(b.railEnd,rail.x+rail.width);
  assert.equal(s.air,rail.height);
  assert.ok(s.distance<rail.x && s.distance>=rail.x-.62);
  tick(s);
  assert.equal(s.score,score);
  assert.equal(b.slid,0);
  tick(s,29);
  assert.ok(s.distance<b.railEnd);
  const missed=checkpoint(s);
  jumpSnow(s,silent);
  tick(s,104);
  assert.equal(s.leap,-1);
  assert.equal(s.lives,4);
  until(missed,()=>missed.lives===3);
  assert.ok(missed.board.faceplant);
}

// First contact pays nothing. Accumulate the actual distance covered on
// the rail, including fractional metres, and stop at the lip.
function firstRail(goal) {
  const s=newRide(goal);
  tick(s,255);
  jumpSnow(s,silent);
  until(s,()=>s.board.railEnd>0);
  assert.equal(s.board.railKmh,0);
  assert.equal(s.board.slid,0);
  assert.equal(s.score,0);
  return s;
}
for (const exit of [false,true]) {
  const s=firstRail({target:50}),b=s.board;
  const contact=Math.max(s.distance,b.railFrom),edge=b.railEnd;
  for (let i=0;i<240 && s.distance<edge;i++) {
    tick(s);
    const metres=Math.max(0,Math.min(s.distance,edge)-contact)*4.5;
    near(b.slid,metres);
    near(b.railKmh,metres*.1);
    near(s.velocity*kmh,expectedKmh(s.time,metres*.1));
    assert.equal(s.score,0);
    if (exit && metres>5) break;
  }
  assert.ok(b.slid>4 && b.railKmh>0);
  s.score=50;
  checkpoint(s);
  if (exit) {
    jumpSnow(s,silent);
    tick(s,75);
    assert.equal(s.lives,4);
    assert.ok(!b.faceplant);
    near(b.railKmh,b.slid*.1);
  } else {
    const last=b.railKmh;
    tick(s);
    near(b.railKmh,last);
    until(s,()=>b.down>0);
    assert.equal(s.lives,3);
    assert.ok(b.faceplant && !b.headplant);
    recovery(s,2.2);
  }
  assert.equal(s.score,50);
  checkpoint(s);
  tick(s,480);
  assert.ok(s.finished);
  assert.equal(s.meters,50);
}

// The edge award stacks with fractional distance, survives a checkpoint,
// and remains in effect more than two seconds after leaving the rail.
for (const edge of [false,true]) {
  const s=firstRail(),b=s.board;
  until(s,()=>s.distance>=b.railFrom+(b.railEnd-b.railFrom)*(edge?.85:.55));
  const earned=b.slid*.1+(edge?2:0);
  jumpSnow(s,silent);
  assert.equal(s.score,edge?10:0);
  near(b.railKmh,earned);
  near(s.velocity*kmh,expectedKmh(s.time,earned));
  const resumed=checkpoint(s);
  tick(resumed,250);
  assert.equal(resumed.leap,-1);
  assert.equal(resumed.falls,0);
  near(resumed.board.railKmh,earned);
  near(resumed.velocity*kmh,expectedKmh(resumed.time,earned));
}

// Legacy checkpoints can contain both a transient boost and old rail score.
// Neither one should be re-applied when the game resumes.
{
  const s=firstRail();
  tick(s,32);
  jumpSnow(s,silent);
  delete s.board.railKmh;
  s.board.boost=1.75;
  const old=checkpoint(s);
  tick(old);
  near(old.velocity*kmh,expectedKmh(old.time,0));
  tick(old,130);
  assert.equal(old.score,s.score);
  near(old.velocity*kmh,expectedKmh(old.time,0));
}

// A legacy run saved on a rail earns speed only on newly travelled metres.
{
  const s=firstRail();
  tick(s,32);
  delete s.board.railKmh;
  s.board.boost=1.75;
  const old=checkpoint(s);
  tick(old,8);
  const extra=(old.meters-s.meters)*.1;
  near(old.board.railKmh,extra);
  near(old.velocity*kmh,expectedKmh(old.time,extra));
  checkpoint(old);
}

const ramp=newRide();
ramp.board.streakTime=64;
tick(ramp);
near(ramp.velocity,2.63);
checkpoint(ramp);
for (const railKmh of [-.1,maxRailKmh+.01]) {
  const invalid={...ramp,board:{...ramp.board,railKmh}};
  assert.ok(!validSnow(invalid,invalid.course,ziwei,0));
}
ramp.board.railKmh=6;
tick(ramp);
near(ramp.velocity*kmh,2.63*kmh+6);
until(ramp,()=>ramp.falls>0);
assert.ok(!ramp.board.faceplant && !ramp.board.headplant);
recovery(ramp,.9);
for (const progress of [.799,.8,.99,1,1.01]) {
  const s=newRide(),events=[];
  tick(s,255);jumpSnow(s,silent);
  tick(s,164);
  const b=s.board,score=s.score,pace=b.railKmh;
  s.distance=b.railFrom+(b.railEnd-b.railFrom)*progress;
  jumpSnow(s,e=>events.push(e));
  jumpSnow(s,e=>events.push(e));
  const edge=progress>=.8 && progress<=1;
  assert.equal(s.score,score+(edge?10:0));
  assert.equal(b.perfects,edge?1:0);
  near(b.railKmh,pace+(edge?2:0));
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
      if (b.railEnd?b.railEnd-s.distance<.20*s.velocity:rail?.x-s.distance<.57*s.velocity)
        jumpSnow(s,silent);
    }
    tick(s);
    const earned=b.slid*.1+2*b.perfects;
    near(b.railKmh,Math.min(maxRailKmh,earned));
    near(s.velocity*kmh,expectedKmh(s.time,earned));
    if (frame%90===0) assert.ok(validSnow(s,s.course,ziwei,0));
  }
  assert.equal(s.falls,0);
  assert.equal(s.lives,4);
  assert.equal(s.drinkCount,0);
  assert.equal(s.weights.length,0);
  assert.ok(b.grinds>20);
  near(s.velocity*kmh,speedCap);
  near(b.railKmh,maxRailKmh);
  assert.equal(s.score,10*b.perfects);
}

// Only the first successful grab at each rank starts a callout.
{
  const chain=Array.from({length:17},(_,i)=>i);
  assert.deepEqual(chain.filter(isRankUp),[3,5,7,10,15]);
  assert.deepEqual(chain.map(i=>grades[trickTier(i)]),
    ['','','','B','B','A','A','S','S','S','SS','SS','SS','SS','SS','SSS','SSS']);
  assert.deepEqual(chain.map(trickPoints),[0,50,50,50,50,75,75,100,100,100,150,150,150,150,150,250,250]);
}

// A normal jump across boxes does not break a grab chain. Repeat, land
// on snow, then start again. Check the score and chain after every save.
for (const [seed,inputs,expected] of [
  [519,[[108,276],[510,666],[894,1038],[1230,1368],[1560,1692]],[50,110,170,230,315]],
  [1,[[288,296],[493,501],[727,735],[908,916],[1169,1177],[1328,1336],[1530,1538],[1692,1700],
    [1799,1807],[1954,2077],[2248,2344],[2483,2596]],null]
]) {
  let s=newRide(undefined,seed),now=0;
  for (const [i,[start,end]] of inputs.entries()) {
    tick(s,start-now);
    hold(s);
    tick(s,end-start);
    release(s);
    tick(s,13);
    now=end+13;
    const b=s.board;
    if (expected) {
      assert.equal(b.chain,i+1);
      assert.equal(s.score,expected[i]);
    } else if (i>=9) {
      assert.equal(b.chain,i===11?2:1);
      assert.equal(b.grabScore,i===11?100:50);
    }
    assert.equal(s.score,b.perfects*10+b.grabScore);
    s=checkpoint(s);
  }
  assert.equal(s.board.bestChain,expected?5:2);
  until(s,()=>s.board.chain===0);
  assert.equal(s.board.bestChain,expected?5:2);
  assert.equal(s.score,s.board.perfects*10+s.board.grabScore);
}

// Old distance scores are retained, never paid again, and never become
// the record to beat for new runs. Old labels cannot flash a new award.
{
  const s=firstRail(),b=s.board;
  s.score=275;
  for (const key of ['grabs','grabScore','chain','bestChain','edgeFlash']) delete b[key];
  Object.assign(b,{perfects:2,railStart:275,fade:0,label:'滑行 +0'});
  restoreSnow(s);
  assert.equal(goalKey(s.course,b),'snow-best-t90');
  assert.equal(goalKey(s.course,newRide().board),'snow-best-v3-t90');
  assert.equal(goalKey({target:500},newRide().board),'snow-best-v3-m500');
  until(s,()=>s.distance>=b.railEnd-.2);
  assert.equal(s.score,275);
  jumpSnow(s,silent);
  assert.equal(s.score,285);
  const saved=checkpoint(s);
  restoreSnow(saved);
  assert.deepEqual(saved.board.legacy,{score:275,perfects:2});
  assert.equal(saved.score,285);
}


// Take the first stripe, the middle or the very last frame of the stripe.
// The cap can be reached on takeoff itself. Every following triple should
// catch the next box on the unchanged arc, even at both release limits.
for (const delay of [0,12,42]) for (const ratio of [.8,.9,1]) {
  const s=newRide(undefined,delay+Math.round(10*ratio)), b=s.board;
  const stripe=()=>onEdge(s) && b.railEnd-s.distance<=Math.max(s.velocity*dt,(1-ratio)*(b.railEnd-b.railFrom));
  for(let frame=0;frame<6000;frame++) {
    if(s.leap<0) {
      if(b.railEnd && stripe() && s.velocity*kmh>=speedCap-2) break;
      if(b.railEnd?stripe():b.rails.find(r=>!r.passed)?.x-s.distance<.53*s.velocity) jumpSnow(s,silent);
    }
    tick(s);
  }
  const before=s.score;
  for(let i=1;i<=16;i++) {
    until(s,stripe);
    hold(s);
    assert.ok(atTopSpeed(s));
    until(s,()=>b.cue);
    tick(s,delay);
    release(s);
    until(s,()=>s.leap<0);
    assert.equal(b.chain,i);
    assert.equal(b.lastAward,trickPoints(i));
    assert.ok(b.railEnd-s.distance>.25*s.velocity);
    assert.equal(s.lives,4);
  }
  assert.equal(b.grabScore,1900);
  assert.equal(s.score,before+2060);
  const previous=checkpoint(s);
  delete previous.board.scoreVersion;
  delete previous.board.lastAward;
  restoreSnow(previous);
  assert.equal(previous.board.lastAward,100);
  assert.equal(previous.score,s.score);
  assert.equal(previous.board.chain,16);
  assert.equal(goalKey(previous.course,previous.board),'snow-best-v2-t90');
  assert.ok(validSnow(previous,previous.course,ziwei,0));
}
