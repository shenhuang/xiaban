import {courseRandom,layoutSpeed,metersPerUnit} from './race.js?v=night55';
import {drinksFor} from './drinks.js?v=night32';
import {encounterRoll} from './surf.js?v=night58';
import {drawZiwei} from './ziwei.js?v=night47';

// One guest per run, even after a missed wave or a reload. Give Ziwei his
// full chance first. The surfer keeps his share of the original 100% too.
export function scheduleVisit(s,minute,{surf,ziwei}) {
  surf=surf && s.guest!=='ziwei';
  ziwei=ziwei && s.guest!=='surf' && !s.ziwei?.joinedAt;
  s.nextVisitRoll=surf || ziwei ? (minute+1)*60 : Infinity;
  const chance=ziwei ? Math.min(50,25+5*minute)/100 : 0;
  if (ziwei) s.ziwei=rollGreeting(s,minute,chance);
  if (surf && !s.ziwei) s.visitor=encounterRoll(s.course,minute,1-chance);
  if (s.ziwei) s.guest='ziwei';
  else if (s.visitor) s.guest='surf';
}

function rollGreeting(s,minute,chance) {
  const {course}=s;
  const random=course.duel ? {layoutRng:(course.duel.seed^Math.imul(minute+1,0x85ebca6b))>>>0} : null;
  if (courseRandom(random)>=chance) return null;
  // Even a 1 km custom course at full boost needs time for the wave.
  const drinks=drinksFor(course);
  const extra=course.energy ? drinks.energy.extra : course.sport ? drinks.sport.extra : 0;
  const pace=layoutSpeed(s,s.meters)*metersPerUnit*(1+extra);
  const remaining=course.target!=null ? (course.target-s.meters)/pace : (course.timeLimit ?? Infinity)-s.time;
  const latest=Math.max(0,Math.min(50,remaining-greetingDuration-1));
  const earliest=Math.min(8,latest*.4);
  const offset=earliest+(latest-earliest)*courseRandom(random);
  return {at:minute*60+offset};
}

// Slow down to wave, then pass the runner and leave at the opposite edge.
export const greetingDuration=5.5;
export function visitorX(age,width,unit) {
  const edge=width*.24+unit*.5;
  if (age<1) return width*.76+edge*(1-age)**2;
  if (age<4) return width*(.76-.08*(age-1));
  const t=(age-4)/(greetingDuration-4);
  return width*.52*(1-t*t)-unit*.5*t*t;
}

export function drawGreeting(ctx,head,s,width,floorY,unit,shadow,speech) {
  const age=s.time-s.ziwei.at;
  if (age<0 || age>=greetingDuration) return;
  const x=visitorX(age,width,unit);
  shadow(x,unit*.29);
  drawZiwei(ctx,head,x,floorY,unit,age);
  const center=s.reverse ? width-x : x;
  const half=Math.max(26,.53*unit);
  const body={x:center-half,y:floorY-unit*1.08,w:half*2,h:unit*1.14};
  const bubble=age>.36 && age<4.5 && speech(age<2.8?'还以为你是什么大恶人呢':'点我打招呼！',x,floorY-unit*1.21,'greeting');
  return {body,bubble};
}
