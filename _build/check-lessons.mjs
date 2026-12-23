import assert from 'node:assert/strict';
import {lessonsFor} from '../lessons.js';
import {builtIns,variants,ziwei} from '../runners.js';
import {scenes,presets,canSwim,startCourse} from '../race.js';
import {newSea} from '../surf.js';
import {swimCourse,newSwim} from '../swim.js';
import {snowCourse} from '../snowboard.js';
import {chaseCourse} from '../chase.js';
import {selfKinds,selfRunner} from '../self-runner.js';
import {seaDanger} from '../tide.js';

const medium=presets.find(c=>c.id==='medium');
let cases=0;
function check(runner,scene,course,wet=false) {
  const s={runner,time:0,distance:0};
  startCourse(s,{...course,scene,duel:{seed:7,ownerId:runner.id,scene}});
  if (scene==='pool') s.swimmer=newSwim(course);
  else if (scene==='snow') s.board={};
  else if (runner.chase) s.chase={};
  else if (['beach','playland'].includes(scene)) {
    s.sea=newSea(true,s);
    s.sea.wet=wet;
  }
  const before=structuredClone(s),list=lessonsFor(s,'道具');
  assert.deepEqual(s,before);
  assert(list.length>0 && list.length<=4);
  assert.equal(new Set(list.map(l=>l.id)).size,list.length);
  assert.equal(list[0].id,wet?'swim':s.swimmer?'dive':s.board?'rail':runner.seal?'charge':runner.power?'punch':runner.flight?'hover':'jump');
  assert.equal(list.some(l=>l.table==='combo'),!s.board && s.course.weights!=='none');
  assert.equal(list.some(l=>l.table==='trick'),!!s.board);
  assert.equal(list.some(l=>l.id==='swim'),!!s.sea?.canSwim);
  for (const lesson of list) {
    assert(lesson.label.length<=3);
    if (lesson.rows) assert(lesson.rows.every(([key,text])=>key && text));
    else assert(lesson.tip && lesson.tip.length<=20);
  }
  const text=JSON.stringify(list);
  assert.doesNotMatch(text,/解锁|彩蛋|undefined/);
  if (s.sea && !seaDanger(course)) assert.doesNotMatch(text,/螃蟹|海胆|水母|鳗鱼|墨汁|小丑盒/);
  if (runner.seal && !s.hungry) assert.doesNotMatch(text,/椰汁|体力消耗|满蓄消耗/);
  if (s.course.weights==='none') assert.doesNotMatch(text,/企鹅|基础分/);
  cases++;
  return list;
}
for (const runner of [...builtIns,...selfKinds.map(selfRunner)]) {
  if (runner.chase) {
    check(runner,'beach',chaseCourse);
    continue;
  }
  if (runner.id==='surf')
    assert.deepEqual(check(runner,'pool',swimCourse('easy')).map(l=>l.id),['dive','breath','wall','rules']);
  if (runner.self || runner===ziwei)
    assert.deepEqual(check(runner,'snow',snowCourse).map(l=>l.id),['rail','spin','rules']);
  for (const scene of scenes) {
    check(runner,scene,medium);
    for (const tide of scene==='beach'?['day','night','cycle']:['day']) {
      for (const course of [{...medium,tide},{...medium,id:'custom',tide,food:'none',weights:'none',wells:false}]) {
        check(runner,scene,course);
        if (canSwim(scene,runner)) check(runner,scene,course,true);
      }
    }
  }
}
const night=check(variants.cy,'beach',{...medium,tide:'night'},true);
assert.deepEqual(night.map(l=>l.id),['swim','charge','rules','score']);
assert.match(JSON.stringify(night),/椰汁.*芒果汁/);
console.log('tutorial:',cases,'contexts including dry, wet, disabled, snow and chase');
