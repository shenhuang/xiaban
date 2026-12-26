import {courseRandom} from './race.js?v=night122';
import {encounterRoll} from './surf.js?v=night99';
import {drawZiwei} from './ziwei.js?v=night47';

// Race time alone advances the draw. Reloading at exactly 30 s cannot
// repeat it, even for an old save with minute-based next-visit timers.
export function encounterRound(before,time) {
  const n=Math.floor((time+1e-7)/30);
  return before+1e-7<n*30 ? n : 0;
}

// The waving guest and surfer stay mutually exclusive for the whole run.
// Preserve the surfer's absolute chance when both are still eligible.
export function scheduleVisit(s,round,{surf,ziwei}) {
  if (!round || s.ziwei || s.visitor) return;
  const chance=ziwei && s.guest!=='surf' ? Math.min(50,25+5*(round-1))/100 : 0;
  if (chance) {
    const roll=s.course.duel ? {layoutRng:(s.course.duel.seed^Math.imul(round,0x85ebca6b))>>>0} : null;
    if (courseRandom(roll)<chance) {
      s.ziwei={at:s.time};
      s.guest='ziwei';
      return;
    }
  }
  if (surf && round>=2 && s.guest!=='ziwei') {
    s.visitor=encounterRoll(s.course,round,1-chance);
    if (s.visitor) s.guest='surf';
  }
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
