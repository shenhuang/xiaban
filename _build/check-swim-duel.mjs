import assert from 'node:assert/strict';
import {surfer} from '../runners.js';
import {selfKinds,selfRunner} from '../self-runner.js';
import {newSwim,swimCourse,pressSwim,releaseSwim,stepSwim,swimTime,validSwim} from '../swim.js';
import {poolRecord,recordSwim,poolOpponent,poolGap,poolGhost} from '../swim-duel.js';
import {createPersistence} from '../persistence.js';
import {allowedMap} from '../selections.js';
import {sceneFor} from '../race.js';
import {swimOpponent} from '../swim-replay.js';
import {makeChallengeCode,makeChallengeUrl,readChallenge,resultAgainst} from '../challenge.js';

const dt=1/120;
function race(runner,goal,{launch=.5,breath=.92,wall=.62,resume=false,ghost=null}={}) {
  const course=goal.duel?goal:{...swimCourse(goal),duel:{ownerId:runner.id,scene:'pool',day:2,seed:3920830492}};
  let b=newSwim(course);
  const saved=new Set();
  for (let i=0;i<120000;i++) {
    if (b.phase==='aim' && b.p>=launch || b.phase==='fly' && b.oxygen>=breath ||
        b.phase==='wall' && b.p>=wall && b.wallTap===null) {
      pressSwim(b);
      pressSwim(b);
      releaseSwim(b);
    }
    if (ghost && b.inputs.length) assert.deepEqual(swimOpponent(ghost,b.time),b);
    if (b.phase==='finish') break;
    if (resume && !saved.has(b.phase) && (b.phase!=='wall' || b.wallTap!==null)) {
      saved.add(b.phase);
      b=JSON.parse(JSON.stringify(b));
      assert.ok(validSwim(b,course),b.phase);
      assert.equal(validSwim({...b,inputs:[0]},course),false);
      assert.equal(validSwim({...b,splits:[-1]},course),false);
    }
    stepSwim(b,dt);
  }
  assert.equal(b.phase,'finish');
  assert.equal(b.splits.length,course.target/50);
  assert.equal(b.splits.at(-1),Math.round(b.time*100));
  return {runner,course,swimmer:b,time:b.time,meters:b.meters,finished:true};
}
function invite(s) {
  const url=makeChallengeUrl(s),code=makeChallengeCode(s);
  assert.ok(url && url.length<500 && code.length<=450);
  assert.equal(new URL(url).searchParams.get('c'),code);
  assert.equal(Buffer.from(code,'base64url')[0],12);
  assert.equal(readChallenge(code.slice(0,-2)),null);
  const r=readChallenge(code);
  assert.ok(r.pool && r.course.duel.locked);
  assert.equal(r.id,s.runner.id);
  assert.equal(r.total,s.time);
  assert.deepEqual(r.splits,s.swimmer.splits);
  assert.deepEqual(r.course,{...s.course,duel:{...s.course.duel,code,locked:true}});
  assert.deepEqual(swimOpponent(r,1e6),s.swimmer);
  assert.equal(swimOpponent(r,0).time,0);
  assert.equal(swimOpponent(r,0).phase,s.swimmer.slipped?'slip':'dive');
  assert.equal(resultAgainst(s,r).title,'挑战平局');
  return r;
}

// Every distance, including relay challenges, uses the same swimmer.
for (let n=1;n<=16;n++) {
  const s=race(surfer,n*50),r=invite(s);
  if (n<=5) {
    const relay=race(surfer,r.course,{launch:.26,breath:.78,wall:.55,resume:true});
    const reply=invite(relay);
    assert.equal(reply.course.duel.ownerId,surfer.id);
    assert.equal(reply.id,surfer.id);
    assert.equal(makeChallengeCode({...s,runner:{...surfer,name:'Private',photo:'private.png'}}),r.course.duel.code);
    assert.equal(resultAgainst(relay,r).title,'挑战惜败');
    assert.equal(resultAgainst(s,reply).title,'挑战成功');
  }
}
// The recording follows the stopwatch tick for tick, including the first
// frame, a locked wall tap, complete misses, checkpoint reload and retry.
for (const style of [{launch:0,wall:.5},{launch:.99,wall:.8},{launch:1,breath:1,wall:1}]) {
  const s=race(surfer,100,{...style,resume:true}),ghost=invite(s);
  const resumed=race(surfer,ghost.course,{...style,resume:true,ghost});
  assert.deepEqual(resumed.swimmer,s.swimmer);
  assert.equal(makeChallengeCode(resumed),ghost.course.duel.code);
  if (style.launch===1) assert.ok(s.swimmer.slipped && s.swimmer.chokes>0);
}
invite(race(surfer,800,{launch:1,breath:1,wall:1}));
invite(race(surfer,800,{breath:.2}));
invite(race(surfer,50,{breath:.015}));

const s=race(surfer,200),r=invite(s),b=s.swimmer;
assert.equal(makeChallengeCode(race(surfer,800,{breath:.1})),null);
assert(allowedMap(surfer,'pool'));
assert.equal(sceneFor(surfer,r.course),'pool');
for (const runner of selfKinds.map(selfRunner)) {
  assert(!allowedMap(runner,'pool'));
  assert.notEqual(sceneFor(runner,r.course),'pool');
  assert.equal(makeChallengeCode(race(runner,200)),null);
  assert.equal(makeChallengeCode({...s,runner}),null);
  assert.equal(makeChallengeCode({...s,course:{...s.course,duel:{...s.course.duel,ownerId:runner.id}}}),null);
}
// These real night122 invites used public templates 11 and 12. The same
// inputs must now play on both lanes as Surf, with no custom role on relay.
const legacy=readChallenge('DAsLBAAAAHoBlgAABWEAAwAAhQB3BxntIQ');
assert.equal(legacy.id,'surf');
assert.equal(legacy.course.duel.ownerId,'surf');
assert.deepEqual(legacy.splits,[1147]);
assert.equal(invite(race(surfer,legacy.course)).id,'surf');

// A locked player can only resume an invitation whose course was verified.
// Simulate one saved slot without writing to disk or using a debug profile.
{
  const key='xiaban:run:test',saves=createPersistence();
  const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const resume=(course,unlocked=false,id='surf',poolPacer=undefined)=>{
    const state={runner:id,course,scene:'pool',swimmer:newSwim(course),poolPacer,
      finished:false,time:0,meters:0,startedAt:new Date(0)};
    const raw=JSON.stringify({version:2,id:'test',day:course.duel.day,savedAt:1,course,state});
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
      length:1,key:()=>key,getItem:k=>k===key?raw:null
    }});
    return saves.restore([surfer],()=>unlocked);
  };
  try {
    assert.equal(resume(s.course),null);
    assert.equal(resume(s.course,false,'surf',r.course.duel.code),null);
    assert.equal(resume(s.course,true).runner,surfer);
    assert.equal(resume(r.course).runner,surfer);
    for (const patch of [{code:'invalid'},{seed:47}]) {
      assert.equal(resume({...r.course,duel:{...r.course.duel,...patch}}),null);
    }
    const old=readChallenge('DAwMBAAAAHoDlgAAEbYACgAAhQB3AK8AADQAUAAA4wAANAB3AHd_pLQd');
    const course={...old.course,duel:{...old.course.duel,ownerId:'self-female'}};
    const restored=resume(course,false,'self-male');
    assert.equal(restored.runner,surfer);
    assert.deepEqual(restored.course,old.course);
    const solo={...s.course,duel:{...s.course.duel,ownerId:'self-bag'}};
    assert.equal(resume(solo,false,'self-bag'),null);
    assert.equal(resume(solo,true,'self-bag').runner,surfer);
  } finally {
    if (storage) Object.defineProperty(globalThis,'localStorage',storage);
    else delete globalThis.localStorage;
  }
}
const records=new Map(),read=(k,f)=>records.get(k)??f,store=(k,v)=>records.set(k,String(v));
assert.equal(poolRecord(200,read),null);
store('swim-best-v12-200',s.time);
assert.equal(poolRecord(200,read).code,null);
recordSwim(s,read,store);
const saved=poolRecord(200,read);
assert.equal(saved.code,r.course.duel.code);
recordSwim(race(surfer,200,{launch:.1}),read,store);
assert.deepEqual(poolRecord(200,read),saved);
const pace=poolOpponent({...s,poolPacer:saved.code},null,readChallenge);
assert(pace.personal);
assert.equal(poolOpponent({...s,poolPacer:saved.code},r,readChallenge),r);
assert.equal(poolOpponent({...s,poolPacer:'none'},null,readChallenge),null);
store('swim-best-v12-100',s.time);
store('swim-best-v12-100-replay',saved.code);
assert.equal(poolRecord(100,read).code,null);
const live=newSwim(s.course);
assert.equal(poolGhost(pace,{swimmer:live},null).swimmer.phase,'ready');
Object.assign(live,{phase:'turn',time:12,lengths:1,splits:[1200]});
const gap=delta=>poolGap(live,{splits:[1200+delta]});
assert.match(gap(0),/并驾齐驱/);
assert.match(gap(22),/领先 0.22 秒/);
assert.match(gap(-14),/落后 0.14 秒/);
live.time+=2.1;
assert.equal(gap(22),'');
assert.equal(poolGhost(pace,s,null).swimmer.phase,'finish');
// Equal displayed times tie, even if the unrounded difference itself would
// round to a hundredth. Conversely two adjacent readings can be 1 ms apart.
for (const [time,total,title,detail] of [
  [42.996,43.004,'挑战平局','用时相同！'],
  [43.004,43.0051,'挑战成功','快了 0.01 秒！'],
  [43.0051,43.004,'挑战惜败','慢了 0.01 秒！']
]) {
  const local={...s,time,swimmer:{...b,time}},remote={...r,total};
  assert.deepEqual(resultAgainst(local,remote),{title,detail:'好友 '+swimTime(total)+'，'+detail});
  assert.equal(resultAgainst(local,{...remote,personal:true}).detail,'原纪录 '+swimTime(total)+'，'+detail);
}
assert.equal(resultAgainst(s,{...r,course:swimCourse(100)}),null);

// Old checkpoints are still playable in solo mode, but never receive a
// manufactured input history. No infinite swim can send an invitation.
const old=newSwim(s.course);
delete old.inputs;
delete old.splits;
assert.ok(validSwim(old,s.course));
assert.equal(validSwim(old,r.course),false);
assert.equal(validSwim({...newSwim(s.course),version:11},r.course),false);
assert.equal(validSwim(newSwim(swimCourse('endless')),{...swimCourse('endless'),duel:r.course.duel}),false);
assert.equal(validSwim({...newSwim(swimCourse('endless')),splits:'bad'},swimCourse('endless')),false);
const bad=patch=>assert.equal(makeChallengeCode({...s,swimmer:{...b,...patch}}),null);
bad({version:11});
bad({inputs:undefined,splits:undefined});
bad({target:null,stopAt:200});
bad({splits:[1,...b.splits.slice(1)]});
bad({phase:'turn'});
bad({inputs:[b.inputs[0],b.inputs[0]+1,...b.inputs.slice(1)]});
bad({inputs:[...b.inputs,b.inputs.at(-1)]});
for (const id of ['lufei','ziwei','mermaid','self-other']) {
  assert.equal(makeChallengeCode({...s,runner:{id}}),null);
  assert.equal(makeChallengeCode({...s,course:{...s.course,duel:{...s.course.duel,ownerId:id}}}),null);
}
console.log('pool v12: Surf only, 16 distances, exact replays, slips, saves, relay, clock ties and legacy posters');
