import {runners,chen,ziwei} from './runners.js?v=night126';
import {spritePrefix} from './assets.js?v=night75';
import {riverTiles} from './scenery.js?v=night124';
import {juice} from './juice.js?v=night99';
import {pinwheelId,pickupSprite} from './prizes.js?v=night112';
import {supplies} from './surf.js?v=night99';
import {opensAtNight} from './tide.js?v=night99';
import {effectiveCourse,isDrinkTrack,isWaterScene,foodFor,pickupKind} from './race.js?v=night124';

// A preview meal decorates the menu only. The race requests its own full
// course list independently, including any failed decorative request.
export function homeImages(runner) {
  // Keep a valid fallback for deleting a selfie, or racing in a mode
  // where the selected form reverts to its ordinary runner.
  if (runner.self) return homeImages(runners[0]);
  if (runner.diver) return ['diver-avatar',...homeImages(runners.find(r=>r.id==='bao'))];
  if (runner.chase) return ['chase-avatar','hound',...homeImages(chen)];
  const names=[runner.prefix+'avatar',runner.seal?'seal-faces':'home-'+runner.id];
  if (runner.mermaid) names.push('mermaid-swim','mermaid-sit');
  if (runner===ziwei) names.push('ziwei');
  if (runner.duo) names.push('duo-buddy');
  if (runner.base) names.push(...homeImages(runners.find(r=>r.id===runner.base)));
  return names;
}
export function parkArt(course) {
  const items=['ticket'];
  for (const kind of ['sport','energy']) if (course[kind]) items.push(pinwheelId(kind)+'-spin');
  return items;
}
export function juiceArt(course) {
  return ['sport','energy'].filter(kind=>course[kind]).map(kind=>juice[kind].art);
}
export function previewProps(scene,course,runner,lastFood) {
  if (scene==='snow' || scene==='pool') return {scene,images:[]};
  const images=scene==='playland' ? parkArt(course) : riverTiles(scene);
  if (scene==='beach' && isDrinkTrack(course)) images.push(...juiceArt(course));
  if (spritePrefix(runner,scene)==='teddy-') images.push('teddy-jogger','teddy-avatar');
  let food;
  if (!isDrinkTrack(course)) {
    if (effectiveCourse(runner,course,scene).weights==='none') images.push('trophy');
    else if (!runner.seal) images.push(pickupSprite(pickupKind(scene,runner)));
    // Use the whole local menu even when this course has few or no meals.
    const foodList=supplies(scene,scene==='beach' && opensAtNight(course.tide,runner));
    const pool=runner.mermaid && scene==='beach' ? foodList.water : isWaterScene(scene) ? foodList.land
      : foodFor(null,{id:'custom',scene,food:'many'},course.duel?.day);
    const choices=pool.length>1 ? pool.filter(kind=>kind!==lastFood) : pool;
    food=choices[Math.floor(Math.random()*choices.length)];
  } else if (!course.sport && !course.energy) images.push('trophy');
  return {scene,food,images};
}
