import {sceneFor} from './race.js?v=night102';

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

// Seventh day of the regular seventh month (skip a leap seventh month).
// MMDD from the same HKO tables, independent of the device's lunar calendar.
const qixiDays=[
  825,814,804,822,810,829,819,808,826,816, // 2020
  805,824,812,801,820,810,828,817,807,826, // 2030
  814,803,822,811,731,819,808,827,816,805, // 2040
  823,812,801,820,810,829,817,806,825,814, // 2050
  802,821,811,801,819,808,827,816,804,823, // 2060
  812,802,820,810,828,818,806,824,814,803, // 2070
  821,811,731,819,808,826,815,805,823,812, // 2080
  802,821,809,828,817,806,824,813,803,822, // 2090
  812, // 2100
];

export function romanceDay(now=Date.now()) {
  const date=new Date(Number(now)+beijing);
  const md=(date.getUTCMonth()+1)*100+date.getUTCDate();
  return md===214 ? 'valentine' : md===qixiDays[date.getUTCFullYear()-2020] ? 'qixi' : '';
}

// The room dinner uses this three-season calendar for its food, too.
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

// Pinned maps and challenges survive a date change. For an automatic
// Shanghai run, February 14 takes precedence even during Spring Festival.
export function sceneForToday(runner,course,now=Date.now()) {
  const scene=sceneFor(runner,course);
  if (course.id==='chase' || scene!=='shanghai' || course.duel || course.scene) return scene;
  return romanceDay(now) ? 'romance' : shanghaiScene(now);
}
