// The last ordinary course is independent of both the calendar and the runner.
// A sprint temporarily owns the stadium. A love run belongs to Romance only.
import {allPresets,presets,romancePresets,scenes,canPool,canSnow,isSprint,isWaterScene} from './race.js?v=night123';
import {sceneForToday} from './calendar.js?v=night74';
import {validGoal} from './challenge.js?v=night123';
import {tides,seaDanger,seaLevels,presetLevel} from './tide.js?v=night99';

export const defaultMode=presets.find(p=>p.id==='medium');
export const defaultMap=runner=>runner.id==='ziwei'?'snow':sceneForToday(runner,defaultMode);
export const mapNames={snow:'室内雪场',shanghai:'上海',romance:'浪漫上海',tokyo:'东京',beach:'海滩',pool:'室内泳池',
  playland:'淘气堡',festival:'新年上海',christmas:'圣诞上海',stadium:'江湾体育场'};
export const loveRun=course=>romancePresets.some(p=>p.id===course?.id);
export const allowedMap=(runner,scene)=>scenes.includes(scene) || (scene==='pool' && canPool(runner)) || (scene==='snow' && canSnow(runner));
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
  if (seaLevels.includes(value.seaLevel)) course.seaLevel=value.seaLevel;
  return {...course,pace:value.pace,food:value.food,weights:value.weights};
}
export function createSelections(read,store) {
  const last=decode(read('run-mode',''));
  // Migrate only the last runner's map from the old per-runner preferences.
  // An empty last-map is intentional. Never resurrect an older manual choice.
  let owner=read('runner','lufei');
  let manual=read('last-map',read('map-'+owner,''));
  function selectRunner(runner,scene=runner.id===owner?manual:'') {
    if (runner.id!==owner) store('chase-mode','');
    owner=runner.id;
    manual=allowedMap(runner,scene)?scene:'';
    store('last-map',manual);
    store('runner',owner);
  }
  const tide=()=>{const value=read('beach-tide');return tides.includes(value)?value:'cycle';};
  function setTide(value) {
    if (tides.includes(value)) store('beach-tide',value);
  }
  // A confirmed change supersedes the last start. Keep auto maps dynamic
  // for holidays, and never store a guest's route or the generated seed.
  function remember(runner,mode,course) {
    if (course.duel?.locked) return;
    const {scene,coffee,target}=course;
    selectRunner(runner);
    if (course.id==='snowboard' || course.id==='butterfly') return;
    if (runner.chase) store('chase-mode',JSON.stringify({scene,coffee,target}));
    else if (mode!==defaultMode) select(mode);
  }
  let standard=decode(read('ordinary-mode',''));
  if (!standard || loveRun(standard) || isSprint(standard)) standard=defaultMode;
  // The checkpoint drives this run. Its map has already filtered out
  // settings for other maps, so keep the full custom draft for the menu.
  function resumeMode(course) {
    if (course.id==='custom') {
      const saved=decode(read('run-mode',''));
      if (saved?.id==='custom') return saved;
      if (standard.id==='custom') return {...standard};
    }
    // Older checkpoints may be the only surviving copy of the settings.
    const mode={...course};
    delete mode.duel;
    delete mode.legacyDrinks;
    return mode;
  }
  function map(runner) {
    return owner===runner.id && allowedMap(runner,manual)?manual:defaultMap(runner);
  }
  function select(course) {
    const clean={...course};
    delete clean.duel;
    delete clean.tide;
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
    if (mode===defaultMode && runner.id==='sophia' && scene==='romance') mode=romancePresets[1];
    if (loveRun(mode) && scene!=='romance') mode=standard;
    const course={...mode,scene};
    if (scene==='beach' && seaDanger(course)) course.seaLevel=presetLevel(course);
    else delete course.seaLevel;
    if (scene==='beach') course.tide=tide();
    else delete course.tide;
    if (scene!=='stadium') delete course.hurdles;
    if (isWaterScene(scene)) {
      course.coffee=false;
      if (course.id==='custom') course.fruit??=true;
    }
    return course;
  }
  let chase;
  try {chase=JSON.parse(read('chase-mode',''));} catch {}
  const chaseSettings=owner==='chase' && chase && scenes.includes(chase.scene) && typeof chase.coffee==='boolean' &&
    (chase.target===null || (chase.target>=1000 && Number.isSafeInteger(chase.target*10))) ? chase : null;
  return {initial:last?{...last}:defaultMode,map,resolve,resumeMode,select,selectRunner,tide,setTide,remember,chaseSettings,
    choose(runner,scene,mode,light) {
      if (scene==='beach') setTide(light);
      selectRunner(runner,scene);
      if (isSprint(mode) || (loveRun(mode) && map(runner)!=='romance')) return select(standard);
      return mode;
    }};
}
