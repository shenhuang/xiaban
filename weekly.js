import {validHound} from './hound-game.js?v=night126';

// Each edition opens and closes on Beijing boundaries. The first one
// includes the launch Sunday. Keep the seed and record key tied to the
// edition, even for a tab left open at midnight.
const hour=3600000,day=24*hour;
const midnight=(year,month,date)=>Date.UTC(year,month-1,date,-8);
export const dogWeek={
  id:'dog',name:'今天我当狗',edition:'20261228',
  start:midnight(2026,12,27),end:midnight(2027,1,4),seed:20261228
};
export const calendar=[dogWeek];
export const dogPractice={...dogWeek,edition:'practice',seed:126};
export const currentEvent=(now=Date.now())=>calendar.find(e=>e.start<=now && now<e.end) || null;
export const dogAvailable=(debug,now=Date.now())=>debug || now>=dogWeek.end;
export const weeklyBest=e=>'weekly-'+e.id+'-v1-'+e.edition;
export function timeLeft(event,now=Date.now()) {
  const ms=event.end-now;
  if (ms<=0) return '已结束';
  if (ms>=day) return '剩余 '+Math.floor(ms/day)+' 天';
  if (ms>=hour) return '剩余 '+Math.floor(ms/hour)+' 小时';
  return '剩余 '+Math.ceil(ms/60000)+' 分钟';
}
export function dogEntry(edition,unlocked,debug,now=Date.now()) {
  if (edition===dogPractice.edition)
    return unlocked && dogAvailable(debug,now) ? dogPractice : null;
  if (edition!==dogWeek.edition) return null;
  return debug || currentEvent(now)===dogWeek ? dogWeek : null;
}

export function validDogSave(value,unlocked,now=Date.now()) {
  if (value?.id!=='dog') return false;
  const event=dogEntry(value.edition,unlocked,false,now);
  return !!event && value.game?.seed===event.seed && !value.game.held && validHound(value.game);
}
