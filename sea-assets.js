import {foodSprite} from './race.js?v=night123';
import {supplies} from './surf.js?v=night99';
import {seaDanger} from './tide.js?v=night99';

// Keep collision keys stable for saved runs and challenge traces.
export function foeArt(scene,kind) {
  if (kind==='crab') return 'night-crab-walk';
  if (scene==='playland') {
    if (kind==='urchin') return 'spring-box';
    if (kind==='jellyfish') return 'balloon-jellyfish';
  }
  return foodSprite(scene,kind);
}

// Plan the whole course, not just the first dive. Old checkpoints can
// already contain meals or obstacles from an earlier placement rule.
export function seaImages({scene,course,sea},restoring=false) {
  const swim=sea.canSwim, beach=scene==='beach';
  const night=beach && (course.tide==='night' || course.tide==='cycle');
  const day=restoring || !beach || course.tide!=='night';
  const images=[];
  function addMeals(menu) {
    images.push(...menu.land);
    if (swim) images.push(...menu.water);
  }
  if (restoring || course.food!=='none') {
    if (day) addMeals(supplies(scene));
    if (night) addMeals(supplies(scene,true));
  }
  if (restoring || course.fruit!==false) {
    for (const kind of supplies(scene).heals) {
      if (kind!=='pearl' || restoring || (swim && night)) images.push(kind);
    }
  }
  if (restoring || seaDanger(course)) {
    if (day) {
      images.push(foeArt(scene,'urchin'));
      if (swim) images.push(foeArt(scene,'jellyfish'));
    }
    if (night) {
      images.push(foeArt(scene,'crab'));
      if (swim) images.push('octopus','octopus-startle');
    }
  }
  if (beach && swim) {
    if (restoring || course.sport) images.push('fly-blue');
    if (restoring || course.energy) images.push('fly-gold');
  }
  return images;
}
