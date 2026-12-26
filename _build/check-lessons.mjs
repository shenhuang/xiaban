import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {modeInfo} from '../modes.js';
import {resultAgainst} from '../challenge.js';
import {runGuide} from '../run-guide.js';
import {lessonsFor,runningTips} from '../lessons.js';
import {builtIns,variants,ziwei} from '../runners.js';
import {scenes,presets,romancePresets,canSwim,startCourse,pickupKind,sprintAllowed,paceScale} from '../race.js';
import {pickupSprite} from '../prizes.js';
import {newSea} from '../surf.js';
import {swimCourse,newSwim,breathGrade} from '../swim.js';
import {swimExample} from '../swim-lesson.js';
import {landScroll} from '../lesson-land.js';
import {runScroll} from '../lesson-run.js';
import {snowCourse} from '../snowboard.js';
import {chaseCourse} from '../chase.js';
import {selfKinds,selfRunner} from '../self-runner.js';
import {seaDanger} from '../tide.js';

const medium=presets.find(c=>c.id==='medium');
// The score icon sits directly below the life counter.
const valentine=runner=>pickupSprite(pickupKind('romance',runner));
const sprite=name=>readFileSync(new URL('../assets/'+name+'.png',import.meta.url));
assert.notDeepEqual(sprite(valentine(builtIns.find(r=>r.id==='sophia'))),sprite('heart'));
assert.equal(valentine(builtIns.find(r=>r.id==='cy')),'coin');
assert.equal(valentine(variants.cy),'penguin');
let cases=0;
const covered=new Set();
function check(runner,scene,course,wet=false,stage) {
  const s={runner,time:0,distance:0};
  startCourse(s,{...course,scene,duel:{seed:7,ownerId:runner.id,scene}});
  if (scene==='pool') s.swimmer=newSwim(course);
  else if (scene==='snow') s.board={};
  else if (runner.chase) s.chase={};
  else if (['beach','playland'].includes(scene)) {
    s.sea=newSea(true,s);
    s.sea.wet=wet;
    if (stage!=null) s.sea.stage=stage;
  }
  if (runner.daydream && course.id!=='sprint') s.crush={phase:'waiting'};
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
    assert(!lesson.rows,'Static-only rules are not a lesson');
    if (lesson.id==='rules' || lesson.id==='score') {
      assert(lesson.clips?.length);
      assert.equal(lesson.clips.length,new Set(lesson.clips.map(l=>l.key)).size);
      for (const clip of lesson.clips) {
        assert(clip.label && clip.tip && clip.key && ['sports','sea','land','run'].includes(clip.group));
        assert(!clip.wet || s.sea?.canSwim);
        if (clip.group==='land'||clip.group==='run') {
          const travel=clip.group==='land'?landScroll:runScroll;
          let px=0;
          for (let i=0;i<100;i++) {
            const next=travel(s,clip.key,i/20);
            assert(Number.isFinite(next) && next>=px,clip.key+' must not slide backwards');
            px=next;
          }
          const fixed=runner.seal && !clip.wet;
          assert.equal(px===0,!!fixed,clip.key+' camera for '+runner.id);
        }
        covered.add(clip.key);
      }
    } else assert(lesson.tip && lesson.tip.length<=20);
  }
  const text=JSON.stringify(list);
  if (scene==='romance' && s.course.weights!=='none')
    assert.equal(text.includes('粉红爱心'),pickupKind(scene,runner)==='heart');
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
// The picker, track description and pause menu must agree on what the
// player can actually do and collect, including map-specific overrides.
let previews=0;
for (const runner of [...builtIns,...selfKinds.map(selfRunner)]) {
  if (runner.chase) continue;
  for (const scene of scenes) {
    const menu=scene==='romance'?[...presets,...romancePresets]:presets;
    for (const tide of scene==='beach'?['day','night','cycle']:['day']) for (const preset of menu) {
      if (preset.id==='sprint' && (scene!=='stadium' || !sprintAllowed(runner.id))) continue;
      const id=[runner.id,scene,tide,preset.id].join('/');
      const {course,heading,note}=modeInfo(runner,scene,Object.freeze({...preset}),tide);
      const s={runner,time:0,distance:0};
      startCourse(s,{...preset,scene,tide,duel:{seed:1,ownerId:runner.id,scene}});
      if (scene==='beach' || scene==='playland') s.sea=newSea(true,s);
      for (const key of ['weights','food','coffee','sport','energy']) assert.equal(course[key],s.course[key],id);
      const {prize,scoring,heal}=runGuide(runner,scene,s.course);
      const tips=runningTips(s),list=lessonsFor(s,prize),score=list.find(l=>l.id==='score');
      assert.equal(!!score,scoring,id);
      assert.equal(tips.includes('收集'+prize+'加分'),scoring,id);
      if (score) assert(score.clips[0].tip.includes(prize),id);
      if (heal) assert(tips.includes(heal),id);
      if (runner.seal && scene==='beach') {
        const preview={...s,sea:newSea(true,s,true)};
        assert.equal(preview.sea.wet,false,id);
        assert.match(runningTips(preview),/^水下，按住上浮.*岸上，按住蓄力/,id);
      }
      if (preset.id!=='sprint' && preset.id!=='custom') {
        assert(heading.includes(prize),id);
        assert.equal(heading.includes('无'+prize),!scoring,id);
        assert(note && !note.includes('undefined'),id);
        if (runner.power) {
          assert.doesNotMatch(note,/跳/,id);
          if (scene==='festival' || scene==='romance' || s.sea && seaDanger(preset)) {
            assert.match(note,/出拳/,id);
            assert.match(tips,/出拳|挡住爱心/,id);
          }
        }
        if (runner.fortune && !scoring) assert.doesNotMatch(tips+note,/捡金币|收集金币|变金币/,id);
      }
      previews++;
    }
  }
}
const nezha=builtIns.find(r=>r.id==='nezha');
assert.equal(runGuide(nezha,'festival',medium).heal,'');
assert.equal(runGuide(nezha,'christmas',medium).heal,'平安果');
assert.equal(runGuide(nezha,'romance',medium).heal,'玫瑰');
assert.equal(runGuide(nezha,'playland',medium).heal,'AD 钙奶');
assert.equal(runGuide(nezha,'beach',{...medium,fruit:false}).heal,'');
assert.equal(runGuide(variants.cy,'playland',medium).prize,'玩具企鹅');
// On a locked warm-up the host owns the layout. Never reapply a guest's
// normal solo overrides when describing the saved route.
for (const ownerId of ['lufei','cy']) {
  const runner=ownerId==='cy'?builtIns[0]:builtIns.find(r=>r.id==='cy');
  const s={runner,time:0,distance:0},scene='shanghai';
  startCourse(s,{...presets.find(p=>p.id==='warmup'),scene,duel:{seed:8,scene,ownerId,locked:true}});
  assert.equal(s.course.weights,ownerId==='cy'?'none':'few');
  assert.equal(runningTips(s).includes('收集金币'),ownerId==='lufei');
  assert.equal(lessonsFor(s,'金币').some(l=>l.id==='score'),ownerId==='lufei');
  const tied={...s,time:2,meters:80,protectedStop:0};
  const rival={runner,meters:80,total:Math.round(2*paceScale),score:0};
  assert.equal(resultAgainst(tied,rival).detail.includes('得分'),ownerId==='lufei');
  assert.equal(resultAgainst(tied,{...rival,score:10}).title,'挑战惜败');
  assert.match(resultAgainst({...tied,score:10},{...rival,score:10}).detail,/得分/);
}
console.log('mode hints:',previews,'runner, scene, tide and mode combinations');
const night=check(variants.cy,'beach',{...medium,tide:'night'},true);
assert.deepEqual(night.map(l=>l.id),['swim','charge','rules','score']);
assert.match(JSON.stringify(night),/椰汁.*芒果汁/);
const testRun=(runner,scene,settings)=>check(runner,scene,{...medium,...settings});
for (const r of [builtIns[0],variants.lufei,builtIns.find(r=>r.id==='shiwu')]) {
  testRun(r,'stadium',{...presets.find(c=>c.id==='sprint'),hurdles:true});
  testRun(r,'stadium',{id:'custom',hurdles:true});
  testRun(r,'shanghai',{wells:true});
  testRun(r,'stadium',{id:'custom',weights:'none',food:'none',coffee:false,energy:false,sport:false});
}
check(variants.chen,'shanghai',{...chaseCourse,coffee:false});
const groups=(list,id)=>list.find(l=>l.id===id)?.clips.map(l=>l.key)||[];
for (const target of [50,250,'endless']) {
  const course=swimCourse(target);
  const pool=lessonsFor({course,swimmer:newSwim(course),scene:'pool'},'道具');
  assert.equal(pool.some(l=>l.id==='wall'),target!==50);
  assert.equal(groups(pool,'rules').includes('poolWall'),target!==50);
  if (target==='endless') assert.match(JSON.stringify(pool),/触壁结束/);
}
for (const personal of [true,false]) {
  const course=swimCourse(200),swimmer=newSwim(course);
  course.duel={locked:!personal};
  const pool=lessonsFor({course,swimmer,scene:'pool',poolPacer:personal},'道具');
  assert(groups(pool,'rules').includes('poolDuel'));
  assert(swimExample(swimmer,'poolDuel',0).b.meters<swimExample(swimmer,'poolPeer',0).b.meters);
  const demo=id=>swimExample(swimmer,id,0,true).b;
  assert.equal(demo('poolPeer').phase,'finish');
  assert(demo('poolDuel').time<demo('poolPeer').time);
  assert.deepEqual(swimmer,newSwim(course));
}
// Ending an endless swim on the first wall has the same actions as 50 m.
// A choice made during the turn still has a wall tap and a second length.
for (const turn of [false,true]) {
  const course=swimCourse('endless'),stopAt=turn?100:50;
  const swimmer={...newSwim(course),phase:turn?'wall':'fly',meters:turn?48:16,stopAt};
  const pool=lessonsFor({course,swimmer,scene:'pool'},'道具');
  assert.equal(pool.some(l=>l.id==='wall'),turn);
  assert.equal(groups(pool,'rules').includes('poolWall'),turn);
  assert.ok(pool.find(l=>l.id==='rules').clips.find(c=>c.key==='poolFinish').tip.includes(stopAt+' 米'));
  assert.equal(swimExample(swimmer,'poolFinish',0,true).b.meters,stopAt);
}
// Saved races still use their original gun or repeating gauge.
for (const version of [5,10,11]) {
  const course=swimCourse('easy');
  const pool=lessonsFor({course,swimmer:{...newSwim(course),version},scene:'pool'},'道具');
  assert.equal(groups(pool,'rules').includes('poolSlip'),version===11);
  assert.match(pool[0].tip,version===5?/枪响/:version===10?/指针/:/只走一次/);
}
assert.equal(groups(night,'rules')[0],'eel');
for (const [stage,wet,key] of [[0,false,'urchin'],[1,true,'jelly'],[3,true,'eel'],[4,false,'crab']]) {
  const list=check(variants.cy,'beach',{...medium,tide:'cycle'},wet,stage);
  assert.equal(groups(list,'rules')[0],key);
}
assert.deepEqual(groups(night,'score'),['pickup','streak','break']);
for (const key of ['eel','ink','crab','seaPearl','seaFood','coconut','mango','seaMeal','seaBlue','seaGold'])
  assert(groups(night,'rules').includes(key),key);
const bare=testRun(variants.cy,'beach',{id:'custom',weights:'none',food:'none',fruit:false,energy:false,sport:false});
assert.deepEqual(groups(bare,'rules'),['free']);
assert.deepEqual(groups(bare,'score'),[]);
for (const key of ['snowCombo','snowSpeed','snowBreak','snowFall','poolSlip','poolFinish','poolAir','poolBreath','poolWall',
  'hurdle','punch','buddyGuard','buddyEat','crush','magic','dog','rescue','wine','rose','well','food','couple','cracker','coffee','immune',
  'urchin','jelly','seaHeart','seaMagic','meal','chargeCost','diveCost','priority','lives','sprint','noDrink'])
  assert(covered.has(key),'Missing demonstration '+key);
// The runner has stopped but the clock and fall animation are still running.
const regular={runner:builtIns[0],course:medium};
for (const key of ['hurdle','crush']) {
  const scroll=t=>landScroll(regular,key,t);
  assert(scroll(1)<scroll(2));
  assert.equal(scroll(2),scroll(3));
  assert(scroll(4)>scroll(3));
}
// A demo must reach the same timing windows as a real swim, without
// borrowing the live swimmer's held input, clock or current lap.
const sample={...newSwim(swimCourse('endless')),held:true,phase:'wall',lengths:1};
const original=structuredClone(sample);
const poster=id=>swimExample(sample,id,0,true).b;
assert(Math.abs(poster('dive').p-.5)<.01);
assert.equal(poster('poolSlip').phase,'slip');
assert.equal(poster('poolAir').phase,'choke');
assert.equal(poster('poolFinish').meters,150);
for (const key of ['breath','poolBreath']) assert.equal(breathGrade(poster(key)),'PERFECT');
for (const key of ['wall','poolWall']) assert(Math.abs(poster(key).p-.62)<.01);
for (const [time,grade,retained] of [[1.05,'GREAT',95],[4.05,'PERFECT',100]]) {
  const {b,pace}=swimExample(sample,'poolBreath',time);
  assert.equal(b.phase,'breath');
  assert.equal(b.result,grade);
  assert.equal(Math.round(b.speed/pace*100),retained);
}
assert.equal(swimExample(sample,'poolWall',1.12).b.result,'GOOD');
assert.equal(swimExample(sample,'poolWall',4.2).b.result,'PERFECT');
assert.deepEqual(sample,original);
console.log('tutorial:',cases,'contexts,',covered.size,'animated rules and scoring examples');
