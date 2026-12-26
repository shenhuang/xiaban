// Menu previews pass the effective preset. A lesson uses the running
// course as-is so a resumed or invited race keeps its original settings.
import {canSwim,isWaterScene,pickupKind} from './race.js?v=night124';
import {seaDanger} from './tide.js?v=night99';

const names={penguin:'企鹅',coin:'金币',ticket:'奖券',heart:'爱心',dumbbell:'哑铃'};

function healingItem(runner,scene,course) {
  if (isWaterScene(scene) && !runner.chase) {
    if (course.fruit===false) return '';
    return scene==='playland'?'AD 钙奶':'水果';
  }
  if (!course.coffee) return '';
  if (runner.chase) return scene==='playland'?'AD 钙奶':'医药包';
  if (scene==='romance') return '玫瑰';
  if (scene==='christmas') return '平安果';
  return runner.noCoffee?'':'冰美式';
}

export function runGuide(runner,scene,course) {
  const action=runner.power?'punch':runner.seal?'charge':runner.flight?'hover':'jump';
  const kind=pickupKind(scene,runner);
  const prize=kind==='penguin' && scene==='playland'?'玩具企鹅':names[kind];
  const scoring=course.weights!=='none';
  const coastal=isWaterScene(scene) && !runner.chase;
  const swim=canSwim(scene,runner);
  const danger=coastal && seaDanger(course);
  const night=scene==='beach' && (course.tide==='night' || course.tide==='cycle');
  const shore=scene==='playland'?'小丑盒':course.tide==='night'?'螃蟹':night?'海胆和螃蟹':'海胆';
  const heal=healingItem(runner,scene,course);
  return {action,prize,scoring,swim,danger,night,shore,heal};
}

export function avoidObstacle(action,name) {
  if (action==='punch') return name==='情侣'?'出拳挡住情侣的爱心':'出拳打飞'+name;
  return (action==='charge'?'蓄力跳过':'跳过')+name;
}
