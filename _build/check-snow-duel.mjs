import assert from 'node:assert/strict';
import {ziwei} from '../runners.js';
import {selfKinds,selfRunner} from '../self-runner.js';
import {startCourse,sceneFor} from '../race.js';
import {snowGoal,startSnow,jumpSnow,releaseSnow,stepSnow,cancelSnow,restoreSnow,validSnow} from '../snowboard.js';
import {makeChallengeUrl,readChallenge,resultAgainst} from '../challenge.js';
import {snowOpponent} from '../snow-replay.js';
import {createSelections,defaultMode} from '../selections.js';

const dt=1/120,quiet=()=>{};
const roster=[ziwei,...selfKinds.map(selfRunner)];
function ride(runner,goal) {
  const local={...snowGoal(goal),duel:{seed:3021,ownerId:runner.id,day:2,scene:'snow'}};
  const s={runner,distance:0,time:0,air:0,leap:-1,queued:0,jumps:0,input:null,startedAt:new Date()};
  startCourse(s,goal.duel?goal:local);
  startSnow(s);
  return s;
}
function press(s,hold=true){
  s.input=hold?1:null;
  jumpSnow(s,quiet);
}
function release(s,cancel=false){
  if (cancel) cancelSnow(s);
  else releaseSnow(s,quiet);
  s.input=null;
}
function invite(s) {
  const url=makeChallengeUrl(s);
  assert.ok(url && url.length<500);
  if (s.runner.self) assert.equal(makeChallengeUrl({...s,runner:{...s.runner,name:'Private'}}),url,
    'A local display name must never change the challenge');
  const code=new URL(url).searchParams.get('c');
  assert.equal(atob(code.replaceAll('-','+').replaceAll('_','/')).charCodeAt(0),10);
  assert.equal(readChallenge(code.slice(0,-2)),null);
  const r=readChallenge(code);
  assert.equal(r.id,s.runner.id);
  assert.equal(r.score,s.score);
  assert.equal(r.course.duel.locked,true);
  for(const key of ['ownerId','seed','day','scene'])assert.equal(r.course.duel[key],s.course.duel[key]);
  for(const key of ['timeLimit','target'])assert.equal(r.course[key],s.course[key]);
  r.runner=roster.find(a=>a.id===r.id);
  return r;
}
function position(s) {
  const b=s.board;
  return [s.jumps,s.distance,s.air,s.score,s.lives,s.leap,b.turns,b.trick,b.freeze,b.chain,b.railEnd,b.down,b.diving];
}
for (const runner of roster) {
  const prefs=new Map();
  const options=createSelections((k,v)=>prefs.get(k)??v,(k,v)=>prefs.set(k,v));
  options.selectRunner(runner);
  if (runner.self) assert.notEqual(options.map(runner),'snow');
  options.choose(runner,'snow',defaultMode);
  assert.equal(options.map(runner),'snow');
  assert.notEqual(options.map({id:'lufei'}),'snow');
  assert.notEqual(sceneFor({id:'lufei'},snowGoal()),'snow');
  for (const goal of [{timeLimit:12},{target:150}]) {
    const s=ride(runner,goal);
    assert.equal(s.scene,'snow');
    assert.equal(s.lives,4);
    const frames=[];
    while(!s.finished && s.lives && !(s.time+1e-7>=goal.timeLimit)) {
      const b=s.board;
      if (b.ticks===0) press(s);
      if (b.ticks===42) release(s,true);
      if (s.leap<0 && !b.down && b.ticks>120) press(s,s.jumps%3!==2);
      if (b.cue && s.input!=null) release(s);
      frames.push(position(s));
      stepSnow(s,dt,quiet);
      if (b.down) release(s,true);
    }
    assert(s.board.grabs>0);
    const r=invite(s);
    for(let i=0;i<frames.length;i++) {
      const g=snowOpponent(r,{board:{ticks:i}});
      assert.deepEqual(position(g),frames[i]);
    }
    const other=ride(roster[(roster.indexOf(runner)+1)%roster.length],r.course);
    assert.deepEqual(position(snowOpponent(r,other)),frames[0]);
    stepSnow(other,dt,quiet);
    const checkpoint=JSON.parse(JSON.stringify(other));
    restoreSnow(checkpoint);
    assert(validSnow(checkpoint,checkpoint.course,other.runner,2));
    checkpoint.course.duel.seed++;
    assert(!validSnow(checkpoint,other.course,other.runner,2));
    for(const [gap,title] of [[0,'挑战平局'],[50,'挑战成功'],[-10,'挑战惜败']]) {
      other.score=r.score+gap;
      assert.equal(resultAgainst(other,r).title,title);
    }
    const reply=invite(other);
    assert.equal(reply.course.duel.ownerId,runner.id);
    assert.equal(reply.id,other.runner.id);
  }
}
// A long run must still fit an ordinary poster. Keep the original score
// and a uniformly sampled ghost all the way to the line.
{
  const s=ride(ziwei,{timeLimit:420});
  while(s.time+1e-7<420 && s.lives){
    const b=s.board,r=b.rails.find(r=>!r.passed);
    if (s.leap<0 && (b.railEnd?b.railEnd-s.distance<.15*s.velocity:r?.x-s.distance<.57*s.velocity))press(s,false);
    stepSnow(s,dt,quiet);
  }
  assert(s.lives && s.jumps>150);
  const r=invite(s);
  assert(r.trace.frames);
  assert.equal(snowOpponent(r,s).meters,s.meters);
}
console.log('snow v10: 5 skiers, 2 goals, exact replay, relay, saves, score-only ties and 420 s poster');
