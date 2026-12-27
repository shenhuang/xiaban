import assert from 'node:assert/strict';
import {createPersistence} from '../persistence.js';
import {newHound,stepHound} from '../hound-game.js';
import {
  calendar,currentEvent,dogAvailable,dogEntry,dogWeek,dogPractice,timeLeft,validDogSave,weeklyBest
} from '../weekly.js';

const {start,end,edition,seed}=dogWeek;
assert.equal(start,Date.parse('2026-12-27T00:00:00+08:00'));
assert.equal(end,Date.parse('2027-01-04T00:00:00+08:00'));
assert.notEqual(weeklyBest(dogWeek),weeklyBest(dogPractice));
assert.equal(new Set(calendar.map(weeklyBest)).size,calendar.length);
for (const [i,event] of calendar.entries()) {
  assert.ok(event.start<event.end && (!i || event.start>=calendar[i-1].end));
  assert.equal(currentEvent(event.start),event);
  assert.equal(currentEvent(event.end-1),event);
  assert.notEqual(currentEvent(event.end),event);
  const monday=new Date(event.end+8*3600000);
  assert.equal(monday.getUTCDay(),1);
  assert.equal(monday.getUTCHours(),0);
}
assert.equal(timeLeft(dogWeek,end-86400000),'剩余 1 天');
assert.equal(timeLeft(dogWeek,end-3600000),'剩余 1 小时');
assert.equal(timeLeft(dogWeek,end-1),'剩余 1 分钟');
assert.equal(timeLeft(dogWeek,end),'已结束');
for (const t of [start-1,start,end-1,end,end+86400000]) {
  assert.equal(dogEntry(edition,false,false,t),t>=start && t<end?dogWeek:null);
  assert.equal(dogEntry(edition,false,true,t),dogWeek);
  assert.equal(dogEntry('practice',false,false,t),null);
  assert.equal(dogEntry('practice',true,false,t),t>=end?dogPractice:null);
  assert.equal(dogAvailable(false,t),t>=end);
  assert.equal(dogAvailable(true,t),true);
  assert.equal(dogEntry('practice',true,true,t),dogPractice);
  assert.equal(dogEntry('invented',true,true,t),null);
}

const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),slots=new Map();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  get length(){return slots.size;},key:i=>[...slots.keys()][i],
  getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v),removeItem:k=>slots.delete(k)
}});
try {
  const old=createPersistence(),fresh=createPersistence(),debug=createPersistence({testSave:new Map()});
  const load=(t,unlocked=false)=>fresh.restore([],undefined,v=>validDogSave(v,unlocked,t));
  const event={id:'dog',edition,game:newHound(seed)};
  for(let i=0;i<240;i++) stepHound(event.game,1/120);
  old.begin(0);
  assert(old.event(event));
  assert.equal(fresh.restore([]),null);
  assert.equal(load(end,true),null);
  assert.equal(load(start-1),null);
  const snapshot=load(start);
  assert.deepEqual(snapshot.event,event);
  const [[key,raw]]=slots;
  for (const mutate of [d=>d.event.game.seed++,d=>d.event.game.held=true,d=>d.event.id='wrong',
    d=>d.event.game.time=-1,d=>d.event.edition='practice',d=>d.handoff={},d=>d.course={},d=>d.version=1]) {
    const data=JSON.parse(raw);mutate(data);
    slots.set(key,JSON.stringify(data));
    assert.equal(load(start),null);
  }
  slots.set(key,raw);
  assert(fresh.resume(snapshot));
  assert(!old.event(event));
  assert(!old.clear(snapshot));
  assert(!old.resume(snapshot));
  debug.begin();
  assert(!debug.event(event));
  assert(!debug.restore([],undefined,()=>true));
  debug.store(weeklyBest(dogWeek),1150);
  assert.equal(debug.read(weeklyBest(dogWeek)),'1150');
  assert.equal(fresh.read(weeklyBest(dogWeek)),undefined);
  assert(fresh.clear());
  old.begin();
  assert(old.event({id:'dog',edition:'practice',game:newHound(dogPractice.seed)}));
  assert.equal(load(end),null);
  assert.equal(load(start,true),null);
  assert.equal(load(end,true).event.edition,'practice');
  assert(old.clear());
  assert.equal(slots.size,0);
} finally {
  if (storage) Object.defineProperty(globalThis,'localStorage',storage);
  else delete globalThis.localStorage;
}
console.log('weekly: Beijing handover, dog chase, practice, debug isolation, saves and stale tabs');
