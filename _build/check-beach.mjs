// A deterministic first dive, without rendering or automatic pickups.
import assert from 'node:assert/strict';
import {variants} from '../runners.js';
import {presets,startCourse,metersPerUnit,advanceRun} from '../race.js';
import {createSelections} from '../selections.js';
import {diveEvents,diveLevel,seaLevels} from '../tide.js';
import {newSea,fillSea,crawlCrabs} from '../surf.js';
import {foeArt,seaImages} from '../sea-assets.js';
import {takeJuice,validJuice} from '../juice.js';
import {initSeal,sealCost,spendEnergy,advanceSeal,frameSpan} from '../seal.js';
import {recordGhost,sampleGhost} from '../ghost.js';
import {makeChallengeUrl,readChallenge} from '../challenge.js';

const dt=1/120,quiet=()=>{},runner=variants.cy;

// A checkpoint stores one playable route. It must not replace preferences
// that are dormant on that map when the next run writes both mode keys.
for (const scene of ['beach','playland','stadium','shanghai']) {
  const data=new Map();
  const load=()=>createSelections((k,fallback)=>data.get(k)??fallback,(k,v)=>data.set(k,v));
  const before=load();
  const custom=before.select({...presets.find(p=>p.id==='custom'),coffee:true,hurdles:true,
    seaLevel:'hard',wells:true,fruit:false});
  before.choose(runner,scene,custom,'night');
  const route=before.resolve(runner,custom);
  const snapshot={...route,duel:{ownerId:runner.id,scene,day:2,seed:901}};
  const original=structuredClone(snapshot);
  const prefs=load(),menu=prefs.resumeMode(snapshot);
  assert.deepEqual(snapshot,original);
  assert.deepEqual(menu,custom);
  assert.deepEqual(prefs.resolve(runner,menu),route);
  const other=scene==='beach'||scene==='playland'?'stadium':'beach';
  prefs.choose(runner,other,menu,'night');
  const next=prefs.resolve(runner,menu);
  assert.deepEqual([next.coffee,next.hurdles,next.seaLevel,next.tide],other==='stadium'
    ? [true,true,undefined,undefined] : [false,undefined,'hard','night']);
  prefs.remember(runner,menu,next);
  for (const key of ['run-mode','ordinary-mode']) assert.deepEqual(JSON.parse(data.get(key)),custom);
  const saved=new Map(data);
  prefs.remember(runner,menu,{...snapshot,duel:{...snapshot.duel,locked:true}});
  assert.deepEqual(data,saved);
  data.delete('run-mode');
  assert.deepEqual(load().resumeMode(snapshot),custom);
  data.clear();
  assert.deepEqual(load().resumeMode({...snapshot,legacyDrinks:true}),route);
}

function firstDive(id,tide,options={}) {
  const data=new Map();
  const prefs=createSelections((key,fallback)=>data.get(key)??fallback,(key,value)=>data.set(key,value));
  const mode={...presets.find(p=>p.id===id),...options};
  prefs.choose(runner,'beach',mode,tide);
  const route=prefs.resolve(runner,mode);
  route.duel={ownerId:runner.id,scene:'beach',seed:901,day:2};
  const s={runner,lives:runner.maxLives,distance:0,time:0,air:0,leap:-1,protectedStop:0,jumps:0};
  startCourse(s,route);
  initSeal(s);
  s.sea=newSea(true,s);
  assert.equal(s.sea.wet,true);
  for(let i=0;i<1440;i++) {
    advanceRun(s,dt);
    s.sea.clock+=dt;
    diveEvents(s,quiet,quiet);
    fillSea(s,metersPerUnit);
    recordGhost(s);
  }
  const code=new URL(makeChallengeUrl(s)).searchParams.get('c');
  const {course,trace}=readChallenge(code);
  assert.equal(course.seaLevel,route.seaLevel);
  assert.equal(course.tide,tide);
  assert.equal(sampleGhost(trace,0).wet,true);
  assert.equal(Buffer.from(code,'base64url')[0],route.seaLevel?11:9);
  return s;
}
for(const tide of ['day','night']) {
  let baseline;
  function check(s,n) {
    const images=seaImages(s);
    for (const {kind} of s.foes) assert(images.includes(foeArt(s.scene,kind)),tide+' missing '+kind);
    assert.equal(s.foes.filter(f=>f.kind==='jellyfish').length,tide==='day'?n:0);
    assert.equal(s.sea.eelCount||0,tide==='night'?n:0);
    if(!n) assert(!s.foes.some(f=>f.kind==='octopus'));
  }
  for(const id of ['warmup','beginner']) check(firstDive(id,tide),0);
  check(firstDive('custom',tide,{wells:false,seaLevel:'hard'}),0);
  for(const [i,seaLevel] of seaLevels.entries()) {
    check(firstDive(seaLevel,tide),i+1);
    const s=firstDive('custom',tide,{wells:true,seaLevel});
    check(s,i+1);
    const layout={rng:s.layoutRng,food:s.foes.filter(f=>f.kind!=='jellyfish'&&f.kind!=='octopus').map(f=>[f.x,f.kind])};
    baseline??=layout;
    assert.deepEqual(layout,baseline);
  }
  const endless=firstDive('endless',tide).course;
  assert.deepEqual([0,10000,20000].map(m=>diveLevel(endless,m)),seaLevels);
  assert.equal(firstDive('timed',tide).course.seaLevel,'medium');
}
assert.equal(sealCost.charge,25);
const hungry={hungry:true,hungerRemaining:100};
let hearts=3;
for (let i=0;i<480;i++) spendEnergy(hungry,sealCost.charge*dt,()=>hearts--);
assert.equal(hearts,3);
assert.equal(hungry.hungerRemaining,0);
spendEnergy(hungry,sealCost.charge*dt,()=>hearts--);
assert.equal(hearts,2);
// The enhanced arc stays inside the camera, even if both cups are
// active. An in-flight pickup must not move the current landing point.
const test=firstDive('medium','day');
test.sea.wet=false;
test.sea.breakMeters=test.meters+500;
test.seal.camera=test.distance;
test.input=1;
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
for (let n=0;n<5;n++) {
  const previous=test.hungerRemaining;
  test.input=1;
  for (let i=0;i<120;i++) advanceSeal(test,dt,assert.fail,quiet,quiet);
  if (!n) {
    takeJuice(test,'sport');
    takeJuice(test,'energy');
    assert(validJuice(test));
  }
  close(previous-test.hungerRemaining,n>=1 && n<=3?12.5:25);
  close(test.seal.range,n===1?4.98:4.15);
  close(test.seal.peak,n===1?1.872:1.56);
  assert(test.seal.range<frameSpan(test));
  assert.equal(test.seal.coconut,Math.max(0,3-n));
  assert.equal(test.seal.mango,n===0?1:0);
  for(let i=0;i<200;i++)advanceSeal(test,dt,assert.fail,quiet,quiet);
  assert.equal(test.leap,-1);
}
const crab={kind:'crab',x:4}, meal={kind:'night-corn',x:3};
const shore={distance:0,seal:{},foes:[crab,meal]};
for(let i=0;i<120;i++)crawlCrabs(shore,dt);
assert(crab.x<4 && crab.x>2);
assert.equal(meal.x,3);
const at=crab.x;
crab.passed=true;
crawlCrabs(shore,dt);
assert.equal(crab.x,at);
// Legacy routes stay in daylight. Cycle mode needs both menus.
const route={scene:'beach',sea:{canSwim:true},course:{id:'medium',sport:true}};
const day=seaImages(route);
assert(day.includes('jellyfish') && day.includes('fly-blue') && !day.includes('fly-gold'));
assert(!day.includes('pearl') && !day.includes('octopus'));
route.course.tide='night';
const night=seaImages(route);
assert(night.includes('night-crab-walk') && night.includes('pearl') && night.includes('octopus-startle'));
assert(!night.includes('jellyfish') && !night.includes('urchin') && !night.includes('reef-fish'));
route.course.tide='cycle';
assert.deepEqual(new Set(seaImages(route)),new Set([...day,...night]));
const shoreOnly=seaImages({...route,sea:{canSwim:false}});
assert(!shoreOnly.some(key=>['fly-blue','pearl','octopus','reef-fish','night-shrimp'].includes(key)));
const park=seaImages({...route,scene:'playland'});
assert(park.includes('spring-box') && park.includes('balloon-jellyfish') && !park.includes('fly-blue'));
route.course={id:'custom',food:'none',wells:false,fruit:false,tide:'night'};
assert.deepEqual(seaImages(route),[]);
const restoredImages=seaImages(route,true);
assert([...day,...night].every(key=>restoredImages.includes(key)));
console.log('beach: safe modes, three dive levels, stable meals, v9/v11, seal, juice, crab and assets');
