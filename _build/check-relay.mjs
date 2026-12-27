import assert from 'node:assert/strict';
import {runners} from '../runners.js';
import {newSwim} from '../swim.js';
import {startSnow} from '../snowboard.js';
import {startCourse} from '../race.js';
import {relayURL} from '../challenge.js';
import {legs,relayClock,relayTotal,relayCourse,nextRelay} from '../relay.js';
import {createPersistence} from '../persistence.js';

const seed=125,times=[2395,1814,2419];
const code=new URL(relayURL(seed,times)).searchParams.get('c');
assert.equal(relayClock(relayTotal(times)),'1:06.28');
assert.equal(relayClock(0),'0:00.00');
const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
const slots=new Map();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  get length(){return slots.size;},key:i=>[...slots.keys()][i],
  getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v),removeItem:k=>slots.delete(k)
}});
const locked=()=>false;
const load=()=>createPersistence().restore(runners,locked);
function reject(mutate) {
  const [[k,raw]]=slots,entry=JSON.parse(raw);
  mutate(entry);
  slots.set(k,JSON.stringify(entry));
  assert.equal(load(),null,JSON.stringify(entry.handoff??entry.state?.relay));
  slots.set(k,raw);
}
try {
  for (const challenge of [undefined,code]) {
    let saves=createPersistence(),r={seed,times:[],code:challenge};
    saves.begin(0);
    for (const [i,leg] of legs.entries()) {
      const runner=runners.find(x=>x.id===leg.id);
      const c=relayCourse(r),s={runner,relay:r,startedAt:new Date(0),time:0,distance:0,
        lives:runner.maxLives,air:0,leap:-1,queued:0,jumps:0,lifts:0,flying:[],effects:[]};
      startCourse(s,c);
      if (!i) s.swimmer=newSwim(c);
      if (i===2) startSnow(s);
      assert.equal(c.target,leg.meters);
      assert.equal(c.duel.seed,seed);
      assert.equal(saves.save(s,c),true);
      assert.equal(slots.size,1);
      const snapshot=load();
      assert.equal(snapshot?.runner,runner);
      assert.equal(snapshot.state.relay.code,challenge);
      assert.deepEqual(snapshot.state.relay.times,times.slice(0,i));
      reject(d=>d.state.relay.seed++);
      reject(d=>d.state.relay.code='broken');
      reject(d=>d.state.relay.times.push(2500));
      reject(d=>d.state.poolPacer=code);
      reject(d=>d.state.course.energy=!d.course.energy);
      reject(d=>d.state.runner='bao');
      reject(d=>delete d.state.relay);
      saves=createPersistence();
      assert(saves.resume(snapshot));
      if (i===2) {
        const failed=nextRelay(s);
        assert(failed.failed);
        assert(saves.handoff(failed));
        assert.equal(load().handoff.failed,true);
        assert(saves.save(s,c));
      }
      r=nextRelay({...s,finished:true,time:times[i]/100});
      if (i===2) break;
      assert(saves.handoff(r));
      const waiting=load();
      assert.deepEqual(waiting.handoff.times,times.slice(0,i+1));
      assert.equal(waiting.runner.id,legs[i+1].id);
      reject(d=>d.handoff.times[0]=-1);
      reject(d=>d.handoff.times=times);
      reject(d=>d.handoff.code=relayURL(4,times).split('=')[1]);
      reject(d=>d.handoff.seed=-1);
      if (!i) reject(d=>d.handoff.failed=true);
      const previous=saves;
      saves=createPersistence();
      assert(saves.resume(waiting));
      assert(!previous.clear(),'stale tab cannot remove a claimed relay');
    }
    assert.deepEqual(r.times,times);
    assert(saves.clear());
    assert.equal(slots.size,0);
  }
} finally {
  if (storage) Object.defineProperty(globalThis,'localStorage',storage);
  else delete globalThis.localStorage;
}
console.log('relay saves: three legs, handoffs, retries, guest access, damaged saves and stale tabs');
