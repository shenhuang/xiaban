import assert from 'node:assert/strict';
import {runners,variants,builtIns,createDebugSave,runnerProgress,unlockKey,rosterIds,chen,dogRunner,nextForm} from '../runners.js';
import {createPersistence} from '../persistence.js';
import {sprintAllowed} from '../race.js';

// Exercise the shipping registry, including future additions, without a DOM or a real save.
const save=query=>createDebugSave(new URLSearchParams(query));
for (const query of ['', 'runner=mermaid&story=power', 'debug=off&runner=mermaid']) {
  assert.equal(save(query),null);
}
const testSave=save('debug=on');
const {read,store}=createPersistence({testSave});
const debug=runnerProgress(read,store,0,true);
assert.equal(read('runner'),'surf');
assert.equal(save('debug=on&runner=unknown').get('runner'),'surf');
assert.equal(read('unlocked-future-ability'),'yes');
assert.equal(new Set(builtIns.map(r=>r.id)).size,builtIns.length,'Duplicate runner ID');
for (const [id,form] of Object.entries(variants)) {
  assert.ok(runners.some(r=>r.id===id),'Missing base for '+form.id);
  assert.equal(form.base,id);
  assert.ok(!sprintAllowed(form.id),'Sprint must use the base runner for '+form.id);
  assert.ok(sprintAllowed(id),'Sprint cannot use base runner '+id);
}
for (const runner of [...runners,...Object.values(variants)]) {
  assert.ok(debug.canSelect(runner),'Not unlocked in debug: '+runner.id);
  assert.equal(save('debug=on&runner='+encodeURIComponent(runner.id)).get('runner'),runner.id);
}
assert.deepEqual(debug.sync(0),[]);
assert.deepEqual(debug.takeNew(),[]);
assert.equal(debug.powerReady(),false);

// An ordinary new game must still earn its forms, with legacy unlock keys intact.
const fresh=runnerProgress((_,fallback)=>fallback,()=>{},0,false);
assert.deepEqual(rosterIds(fresh),['lufei','bao']);
// The event is an extra stop on Chen's card, never a standalone runner.
assert(!builtIns.some(r=>r.id===dogRunner.id));
assert.equal(save('debug=on&runner=dog').get('runner'),'surf');
assert.equal(unlockKey(dogRunner),unlockKey(variants.chen));
assert.equal(fresh.canSelect(dogRunner),false);
assert.equal(debug.canSelect(dogRunner),true);
const legacy=keys=>runnerProgress(k=>keys.includes(k)?'yes':'',()=>{},0,false);
const chenOnly=legacy(['unlocked-chen']);
const withChase=legacy(['unlocked-chen','unlocked-chase']);
function cycle(progress,enabled) {
  const names=[];
  let form=chen;
  do {
    names.push(form.id);
    assert(names.length<=3);
    form=nextForm(chen,form,progress.canSelect,()=>enabled);
  } while (form!==chen);
  return names;
}
assert.deepEqual(cycle(chenOnly,true),['chen']);
assert.deepEqual(cycle(withChase,false),['chen','chase']);
assert.deepEqual(cycle(withChase,true),['chen','chase','dog']);
assert.deepEqual(cycle(debug,true),['chen','chase','dog']);
assert.deepEqual(rosterIds(withChase),['lufei','bao','chen']);
for (const base of runners) {
  const form=variants[base.id];
  if (!form || base===chen) continue;
  assert.equal(nextForm(base,base,debug.canSelect,()=>true),form);
  assert.equal(nextForm(base,form,debug.canSelect,()=>true),base);
}
// Later ordinary unlocks still go before the hidden cards. A pending surf
// encounter keeps its place when the card becomes available on the home page.
for (const pair of [['surf','ziwei'],['ziwei','surf']]) {
  const save=new Map();
  const load=()=>runnerProgress(key=>save.get(key),(key,value)=>save.set(key,value),0,false);
  const progress=load();
  for (const id of pair) {
    if (id==='surf') progress.acquired(id);
    else progress.unlock(id,'unlocked-ziwei');
  }
  assert.deepEqual(rosterIds(progress),['lufei','bao','ziwei']);
  progress.acquired('surf');
  save.set('unlocked-surf','yes');
  progress.unlock('cy','unlocked-cy');
  const expected=['lufei','bao','cy',...pair];
  assert.deepEqual(rosterIds(progress),expected);
  assert.deepEqual(rosterIds(load()),expected);
  save.delete('acquired-surf');
  save.delete('acquired-ziwei');
  assert.deepEqual(rosterIds(load()),['lufei','bao','cy','surf','ziwei']);
}
for (const form of Object.values(variants)) assert.equal(fresh.canSelect(form),false,form.id);
assert.equal(fresh.available('sophia'),false);
assert.equal(fresh.available('ziwei'),false);
const christmas=runnerProgress(key=>key==='unlocked-ziwei'?'yes':'',()=>{},0,false);
assert.equal(christmas.available('ziwei'),true);
assert.equal(christmas.canSelect(variants.nezha),false);
for (const [base,key] of Object.entries({lufei:'lufei',shiwu:'shiwu',nezha:'nezha',cy:'seal',chen:'chase',bao:'diver',sophia:'mermaid'})) {
  assert.equal(unlockKey(variants[base]),'unlocked-'+key);
}
console.log('debug=on:',runners.length,'runners and',Object.keys(variants).length,'forms unlocked, dog event on Chen');
