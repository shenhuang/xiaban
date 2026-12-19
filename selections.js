// The last ordinary course is independent of both the calendar and the runner.
// A sprint temporarily owns the stadium. A love run belongs to Romance only.
import {allPresets,presets,romancePresets,scenes,isSprint,isWaterScene} from './race.js?v=night69';
import {sceneForToday} from './calendar.js?v=night68';
import {validGoal} from './challenge.js?v=night69';

export const mapNames={shanghai:'上海',romance:'浪漫上海',tokyo:'东京',beach:'海滩',
  playland:'淘气堡',festival:'新年上海',christmas:'圣诞上海',stadium:'江湾体育场'};
export const loveRun=course=>romancePresets.some(p=>p.id===course?.id);
const ordinary=presets[0];
const amount=x=>['none','few','normal','many'].includes(x);
function decode(raw) {
  let value;
  try {value=JSON.parse(raw);} catch {return;}
  const preset=allPresets.find(p=>p.id===value?.id);
  if (!preset || !validGoal(value,preset)) return;
  if (!isSprint(preset) && preset.id!=='custom') return preset;
  const course={...preset,target:value.target,hurdles:value.hurdles===true};
  if (value.timeLimit) course.timeLimit=value.timeLimit;
  if (isSprint(preset)) return course;
  if (!['slow','medium','fast'].includes(value.pace) || !amount(value.food) || !amount(value.weights)) return;
  for (const key of ['coffee','wells','fruit','sport','energy']) {
    if (value[key]!==undefined) course[key]=value[key]===true;
  }
  return {...course,pace:value.pace,food:value.food,weights:value.weights};
}
export function createSelections(read,store) {
  const last=decode(read('run-mode',''));
  let standard=decode(read('ordinary-mode',''));
  if (!standard || loveRun(standard) || isSprint(standard)) standard=ordinary;
  function map(runner) {
    const manual=read('map-'+runner.id);
    return scenes.includes(manual)?manual:sceneForToday(runner,ordinary);
  }
  function select(course) {
    const clean={...course};
    delete clean.duel;
    if (!isSprint(course) && !loveRun(course)) {
      delete clean.scene;
      standard=clean;
      store('ordinary-mode',JSON.stringify(clean));
    }
    store('run-mode',JSON.stringify(clean));
    return clean;
  }
  function resolve(runner,mode) {
    if (mode.duel?.locked || isSprint(mode)) return mode;
    const scene=map(runner);
    if (mode===ordinary && runner.id==='sophia' && scene==='romance') mode=romancePresets[1];
    if (loveRun(mode) && scene!=='romance') mode=standard;
    const course={...mode,scene};
    if (scene!=='stadium') delete course.hurdles;
    if (isWaterScene(scene)) {
      course.coffee=false;
      if (course.id==='custom') course.fruit??=true;
    }
    return course;
  }
  return {initial:last?{...last}:ordinary,map,resolve,select,
    choose(runner,scene,mode) {
      store('map-'+runner.id,scene||'');
      if (isSprint(mode) || (loveRun(mode) && map(runner)!=='romance')) return select(standard);
      return mode;
    }};
}
