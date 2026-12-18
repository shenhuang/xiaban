import {sceneFor} from './race.js?v=night53';

// Mainland China uses UTC+8 all year. Work in Beijing calendar days even
// when a player's device is set to another time zone.
const dayMs=86400000, beijing=8*3600000;
export const untilMidnight=(now=Date.now())=>dayMs-(Number(now)+beijing)%dayMs;

// First day of the first lunar month, as MMDD, starting in 2020.
// https://www.hko.gov.hk/tc/gts/time/conversion.htm
// Some browser lunar calendars differ by a day (notably in 2027).
const firstDays=[
  125,212,201,122,210,129,217,206,126,213, // 2020
  203,123,211,131,219,208,128,215,204,124, // 2030
  212,201,122,210,130,217,206,126,214,202, // 2040
  123,211,201,219,208,128,215,204,124,212, // 2050
  202,121,209,129,217,205,126,214,203,123, // 2060
  211,131,219,207,127,215,205,124,212,202, // 2070
  122,209,129,217,206,126,214,203,124,210, // 2080
  130,218,207,127,215,205,125,212,201,121, // 2090
  209, // 2100
];

export function shanghaiScene(now=Date.now()) {
  const date=new Date(Number(now)+beijing);
  const year=date.getUTCFullYear(), monthDay=(date.getUTCMonth()+1)*100+date.getUTCDate();
  if (monthDay===1224 || monthDay===1225) return 'christmas';
  if (monthDay===1231 || monthDay===101) return 'festival';
  const first=firstDays[year-2020];
  if (first && monthDay<300) {
    const start=Date.UTC(year,Math.floor(first/100)-1,first%100);
    // New Year's Eve through lunar day seven, including a January/February rollover.
    const elapsed=date.getTime()-start;
    if (elapsed>=-dayMs && elapsed<7*dayMs) return 'festival';
  }
  return 'shanghai';
}

// A challenge already has a fixed scene. An explicit choice in Custom
// also takes precedence over the seasonal default.
export function sceneForToday(runner,course,now) {
  const scene=sceneFor(runner,course);
  if (course.id==='chase' || scene!=='shanghai' || course.duel || (course.id==='custom' && course.scene)) return scene;
  return shanghaiScene(now);
}
