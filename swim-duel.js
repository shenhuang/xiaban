// Local records use the same replay as a shared race. Never pair an old
// record, or a record from another tab, with a slower swimmer's trace.
import {makeChallengeCode,readChallenge} from './challenge.js?v=night123';
import {swimOpponent} from './swim-replay.js?v=night123';
import {newSwim,swimCourse,swimCentis} from './swim.js?v=night122';
import {swimKey} from './swim-stage.js?v=night123';

export function poolRecord(target,read) {
  if (target===null) return null;
  const key=swimKey(newSwim(swimCourse(target)));
  const best=Number(read(key,0));
  if (!Number.isFinite(best) || !(best>0)) return null;
  const code=read(key+'-replay','');
  const race=code && readChallenge(code);
  const playable=race?.pool && race.meters===target && swimCentis(race.total)===swimCentis(best);
  return {best,code:playable?code:null};
}

export function recordSwim(s,read,store) {
  const b=s.swimmer,key=swimKey(b),previous=Number(read(key,0));
  if (b.target===null) {
    store(key,Math.max(previous,b.meters));
    return;
  }
  if (!(previous>0) || previous>b.time) store(key,b.time);
  // Equal displayed times can supply a missing replay for a pre-challenge PB.
  if (b.inputs && (!(previous>0) || previous>b.time ||
      (swimCentis(previous)===swimCentis(b.time) && !poolRecord(b.target,read)?.code))) {
    const code=makeChallengeCode(s);
    if (code) store(key+'-replay',code);
  }
}

export function poolOpponent(s,rival,opponent) {
  if (!s.swimmer) return null;
  if (rival?.pool) return rival;
  if (!s.poolPacer) return null;
  const race=opponent(s.poolPacer);
  if (race?.pool && race.meters===s.swimmer.target) {
    race.personal=true;
    return race;
  }
  return null;
}

// Use racing time, including a slip but excluding the sweep, for both lanes.
// While the winner hangs on the wall the other swimmer may still touch in.
export function poolGhost(race,s,avatar) {
  const b=s.swimmer;
  if (b.phase==='ready' || b.phase==='aim') return {swimmer:b,avatar,finishTime:0};
  const time=b.time+(s.touchTime||0);
  return {swimmer:swimOpponent(race,time),avatar,finishTime:Math.max(0,time-race.total)};
}

export function poolGap(b,race) {
  const i=b.lengths-1;
  if (i<0 || !race || b.phase==='finish' || swimCentis(b.time)-b.splits[i]>200) return '';
  const gap=race.splits[i]-b.splits[i];
  return b.lengths*b.poolLength+' 米 · '+(gap===0?'并驾齐驱':
    (gap>0?'领先 ':'落后 ')+(Math.abs(gap)/100).toFixed(2)+' 秒');
}
