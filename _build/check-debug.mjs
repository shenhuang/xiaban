import assert from 'node:assert/strict';
import {runners,variants,builtIns,createDebugSave,runnerProgress,unlockKey} from '../runners.js';
import {createPersistence} from '../persistence.js';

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
for (const form of Object.values(variants)) assert.equal(fresh.canSelect(form),false,form.id);
assert.equal(fresh.available('sophia'),false);
assert.equal(fresh.available('ziwei'),false);
const christmas=runnerProgress(key=>key==='unlocked-ziwei'?'yes':'',()=>{},0,false);
assert.equal(christmas.available('ziwei'),true);
assert.equal(christmas.canSelect(variants.nezha),false);
for (const [base,key] of Object.entries({lufei:'lufei',shiwu:'shiwu',nezha:'nezha',cy:'seal',chen:'chase',bao:'diver',sophia:'mermaid'})) {
  assert.equal(unlockKey(variants[base]),'unlocked-'+key);
}
console.log('debug=on:',runners.length,'runners and',Object.keys(variants).length,'forms unlocked');
