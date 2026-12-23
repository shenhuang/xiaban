// Local display names share a width limit with rooms, never a storage key.
import assert from 'node:assert/strict';
import {normalizeNickname} from '../player-name.js';
import {normalizeNickname as roomName} from '../rooms/nickname.js';
import {readSelf,saveSelf,deleteSelf,selfRecord,selfRunner} from '../self-runner.js';

for (const [input,expected] of [
  ['  ＡＢ  123456  ','AB 12345'],['一二三四五','一二三四'],['abc 冰雪Z','abc 冰雪'],
  ['👨‍👩‍👧‍👦ABCDEF!','👨‍👩‍👧‍👦ABCDEF'],['  ',''],[{},'']
]) {
  assert.equal(normalizeNickname(input),expected);
  assert.equal(roomName(input),expected);
}
const old={kind:'bag',image:null};
for (const record of [old,{...old,name:123}]) {
  assert.deepEqual(await readSelf(true,JSON.stringify(record)),{kind:'bag',photo:null,name:''});
}
assert.equal((await saveSelf('bag',null,true,'夜跑小队！')).name,'夜跑小队');
assert.equal((await readSelf(true)).name,'夜跑小队');
assert.equal(selfRunner('bag').name,'自己');
await saveSelf('bag',null,true,'');
assert.deepEqual(JSON.parse(selfRecord(true)),old);
deleteSelf(true);
assert.equal(await readSelf(true),null);
console.log('names: mixed width, old saves, temporary rename, reset and deletion');
