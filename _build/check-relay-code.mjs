import assert from 'node:assert/strict';
import {readChallenge,relayURL,validRelayTime} from '../challenge.js';

// Independent v13 fixture locks byte order and the three split positions.
const seed=0x10203040, times=[2513,2018,2537];
const link='https://shenhuang.github.io/xiaban/?c=DRAgMEAAAAnRAAAH4gAACemRmStt';
assert.equal(relayURL(seed,times),link);
assert.notEqual(relayURL(seed,[2513,2018,2538]),link);
const code=new URL(link).searchParams.get('c');
assert.deepEqual(readChallenge(code),{relay:true,id:'surf',times,course:{duel:{code,seed}}});
for (const n of [0,1,seed,0x80000000,0xffffffff]) {
  for (const splits of [times,[1262,1080,1661],[8640000,12000,4500]]) {
    const entry=new URL(relayURL(n,splits)).searchParams.get('c');
    const r=readChallenge(entry);
    assert.deepEqual(r.times,splits);
    assert.equal(r.course.duel.seed,n);
    assert.equal(relayURL(n,r.times),relayURL(n,splits));
  }
}
for (const n of [-1,0x100000000,1.5,'1',null,NaN,Infinity]) assert.equal(relayURL(n,times),null);
for (const bad of [null,'2513',{},[],[2513,2018],[...times,0],new Array(3),[2513,,2537],
  [2513.5,2018,2537],[2513,'2018',2537],[2513,2018,NaN]]) assert.equal(relayURL(seed,bad),null);
for (const i of [-1,3,.5,null,'0']) assert.equal(validRelayTime(i,2513),false);
for (const bad of [code+'=',code+'!',code.slice(0,-1),code.slice(1),null,12]) assert.equal(readChallenge(bad),null);
const packet=Buffer.from(code,'base64url');
for (let i=0;i<packet.length;i++) {
  const broken=Buffer.from(packet);
  broken[i]^=1;
  assert.equal(readChallenge(broken.toString('base64url')),null);
}

// Recompute the ordinary scan checksum to exercise structural validation.
function rejected(bytes) {
  let check=2166136261;
  for (const b of bytes.subarray(0,-4)) check=Math.imul(check^b,16777619);
  bytes.writeUInt32BE(check>>>0,bytes.length-4);
  assert.equal(readChallenge(bytes.toString('base64url')),null);
}
rejected(Buffer.from(packet.subarray(0,20)));
rejected(Buffer.concat([packet,Buffer.alloc(1)]));
for (const [i,values] of [[0,[1261,8640001]],[1,[1079,12001]],[2,[1660,4501]]]) {
  for (const n of [...values,0,0xffffffff]) {
    const splits=[...times];
    splits[i]=n;
    assert.equal(validRelayTime(i,n),false);
    assert.equal(relayURL(seed,splits),null);
    const invalid=Buffer.from(packet);
    invalid.writeUInt32BE(n,5+i*4);
    rejected(invalid);
  }
}

// Previously issued invitations still use their individual sport decoders.
const run=readChallenge('BUQqBCQAAABY0A8hAEBUAAAAAAAAAQAAACao0qc');
const board=readChallenge('ChIOAgAAA4XAGAAAAAAAAAAAAt8AAAAyQEjOWygPEkoAtAKdyjT0');
const pool=readChallenge('DAYGBAAAAHoElgAAF5AADAAAhQB3AK8AADQAUAAA4wAANAB3AABCAAA1AHeBwVDd');
assert.equal(run.id,'cy');
assert.equal(board.course.scene,'snow');
assert.equal(pool.course.target,200);
for (const r of [run,board,pool]) assert.ok(!r.relay && r.course.duel.locked);
console.log('relay v13: seed, split times, invalid scans and old invitations');
