// A team entry never becomes a menu choice. All three events use the
// original simulation clocks, including the snow trick freeze.
import {swimCourse,swimTime} from './swim.js?v=night122';
import {snowGoal} from './snowboard.js?v=night92';
import {presets} from './race.js?v=night124';

export const legs=[
  {id:'surf',name:'大聪明',sport:'蝶泳',meters:100},
  {id:'lufei',name:'路飞',sport:'跨栏',meters:1200},
  {id:'ziwei',name:'子葳',sport:'单板',meters:300}
];
export const relayKey='relay-best-v1';
export const relayTotal=times=>times.reduce((a,b)=>a+b,0);
export const relayClock=cs=>swimTime(cs/100).replace(/^0/,'');
export function relayCourse({times,seed}) {
  const {id,meters}=legs[times.length];
  const course=id==='surf'?swimCourse(meters):id==='ziwei'?snowGoal({target:meters}):
    {...presets.find(p=>p.id==='custom'),target:meters,scene:'stadium',hurdles:true,
      sport:true,energy:true,food:'none',weights:'none',coffee:false,wells:false};
  // The same seed fixes the field, drinks, hurdles and snow course for a
  // rematch. These three venues have no weekday-specific items.
  return {...course,duel:{seed,day:0,ownerId:id,scene:course.scene}};
}

export function nextRelay(s) {
  const {seed,times,code}=s.relay;
  if (!s.finished) return {seed,times,code,failed:true};
  return {seed,code,times:[...times,Math.round(s.time*100)]};
}

// Only grant the temporary runner on the exact event the player is due
// to race. In particular a relay save cannot carry a solo pool pacer.
export function sameRelayCourse(actual,expected) {
  return actual && Object.keys(actual).length===Object.keys(expected).length &&
    Object.keys(expected).every(k=>k==='duel'?sameRelayCourse(actual.duel,expected.duel):actual[k]===expected[k]);
}
