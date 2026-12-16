import {foodFor,isHoliday,presets,sceneFor} from './race.js?v=night19';
import {fruits,seafoodMenu} from './surf.js?v=night15';

const namespace='xiaban:', runs=namespace+'run:';
const version=1;
const token=()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const finite=Number.isFinite;
const nonnegative=n=>finite(n) && n>=0;
const numeric=value=>nonnegative(+value) ? +value : 0;

// JSON normally converts these sentinels to null, changing pace recovery,
// hazard spacing and beach transitions when a run resumes.
function encode(key,value) {
  if (value===Infinity) return '+Infinity';
  if (value===-Infinity) return '-Infinity';
  return value;
}
function decode(key,value) {
  if (value==='+Infinity') return Infinity;
  if (value==='-Infinity') return -Infinity;
  return value;
}

function validCourse(c) {
  return c && presets.some(p=>p.id===c.id && p.name===c.name) &&
    (c.target===null || (finite(c.target) && c.target>0)) &&
    ['slow','medium','fast'].includes(c.pace) &&
    ['none','few','normal','many'].includes(c.food) &&
    ['none','few','normal','many'].includes(c.weights);
}

// A stale or damaged entry must not put the player into an unrenderable run.
function validState(s,runner,course,day) {
  if (!s || s.finished!==false || !validCourse(course) || !validCourse(s.course) ||
      s.course.id!==course.id || s.course.target!==course.target ||
      s.scene!==sceneFor(runner,course) || s.scene!==sceneFor(runner,s.course) ||
      !Number.isInteger(s.lives) || s.lives<1 || s.lives>runner.maxLives ||
      ![s.meters,s.distance,s.time,s.score,s.lifts,s.jumps,s.pit,s.meals,s.velocity,s.streak].every(nonnegative) ||
      s.nextX<s.distance-20 || ![s.nextX,s.recovery].every(v=>nonnegative(v)||v===Infinity) ||
      (course.target!==null && s.meters>=course.target) || !finite(Date.parse(s.startedAt))) return false;
  const coast=s.scene==='beach';
  if (Boolean(s.sea)!==coast || (coast && (s.sea.canSwim!==Boolean(runner.surf) ||
      ![s.sea.clock,s.sea.transition,s.sea.shoreTime].every(nonnegative) ||
      ![12,15,Infinity].includes(s.sea.duration)))) return false;
  if (Boolean(s.crush)!==Boolean(runner.daydream) ||
      (s.crush && !['waiting','hearts','thinking'].includes(s.crush.phase)) ||
      Boolean(s.fall)!==(s.pit>0) || (s.fall && ![s.fall.start,s.fall.hole,s.fall.air].every(finite))) return false;
  if (s.holiday!==isHoliday(s.scene) || s.coins!==Boolean(runner.fortune||s.holiday) ||
      s.hungry!==(s.coins||coast) || s.bucketDay!==(s.scene==='shanghai' && day===4 && s.course.food!=='none')) return false;
  const kinds=new Set(coast ? [...fruits,...Object.keys(seafoodMenu),'urchin','jellyfish'] : foodFor(runner,s.course,day));
  if (!coast && (s.course.wells || s.course.id==='endless')) kinds.add('well');
  if (s.scene==='festival') kinds.add('firecracker');
  const item=f=>finite(f?.x) && kinds.has(f.kind);
  return Array.isArray(s.foes) && s.foes.every(item) &&
    Array.isArray(s.flying) && s.flying.every(item) &&
    Array.isArray(s.effects) && s.effects.every(p=>finite(p?.age)) &&
    Array.isArray(s.weights) && s.weights.every(w=>finite(w?.x) && finite(w.y) &&
      (!w.heal || w.heal===(s.scene==='christmas'?'apple':'coffee'))) &&
    (!s.snack || kinds.has(s.snack));
}

export function createPersistence({testSave=null,onError=()=>{}}={}) {
  let warned=false, active=null;
  const pending=new Map();
  function unavailable() {
    if (warned) return;
    warned=true;
    queueMicrotask(onError);
  }
  function read(key,fallback) {
    if (testSave) return testSave.get(key) ?? fallback;
    if (pending.has(key)) return pending.get(key);
    try {return localStorage.getItem(namespace+key) ?? fallback;}
    catch {unavailable();return fallback;}
  }
  function store(key,value) {
    if (testSave) {testSave.set(key,String(value));return;}
    try {
      if (key==='night-best' || key==='heals' || key.startsWith('healed-')) {
        value=Math.max(numeric(value),numeric(localStorage.getItem(namespace+key)));
      }
      localStorage.setItem(namespace+key,String(value));
      pending.delete(key);
    } catch {
      pending.set(key,String(value));
      unavailable();
    }
  }
  function best(record=0,write=false) {
    const result=Math.max(numeric(record),numeric(read('night-best',0)));
    if (write) store('night-best',result);
    return result;
  }
  function onChange(fn) {
    if (testSave) return ()=>{};
    const listener=event=>{
      const key=event.key;
      if (key===null) return fn('');
      if (!key.startsWith(namespace) || key.startsWith(runs)) return;
      const name=key.slice(namespace.length);
      // An older game tab may still write a smaller value even after rollout.
      if ((name==='night-best' || name==='heals') && event.newValue!==null &&
          numeric(event.oldValue)>numeric(event.newValue)) store(name,event.oldValue);
      fn(name);
    };
    window.addEventListener('storage',listener);
    return ()=>window.removeEventListener('storage',listener);
  }

  // Separate slots keep independent tabs from clearing one another's runs.
  // Compare the entire last revision before any save, discard or takeover.
  function begin(day=new Date().getDay()) {
    active=testSave ? null : {id:token(),day,raw:null};
    return active?.id;
  }
  function save(state,course) {
    if (!active || !state || state.finished || state.lives<=0) return false;
    const {id,day}=active;
    try {
      if (localStorage.getItem(runs+id)!==active.raw) {active=null;return false;}
      state.runId=id;
      const raw=JSON.stringify({version,id,day,savedAt:Date.now(),revision:token(),course,
        state:{...state,runner:state.runner.id,input:null,hovering:false}},encode);
      localStorage.setItem(runs+id,raw);
      active.raw=raw;
      return true;
    } catch {unavailable();return false;}
  }
  function restore(runners,available=()=>true) {
    if (testSave) return null;
    let latest=null;
    try {
      for (let i=0;i<localStorage.length;i++) {
        const key=localStorage.key(i);
        if (!key?.startsWith(runs)) continue;
        const raw=localStorage.getItem(key);
        if (!raw) continue;
        try {
          const data=JSON.parse(raw,decode);
          const {id,day,savedAt,course,state}=data;
          if (data.version!==version || typeof id!=='string' || key!==runs+id ||
              !Number.isInteger(day) || day<0 || day>6 || !finite(savedAt) ||
              (latest && latest.savedAt>=savedAt)) continue;
          const runner=runners.find(r=>r.id===state?.runner);
          if (!runner || !available(runner) || !validState(state,runner,course,day)) continue;
          state.runner=runner;
          state.runId=id;
          state.startedAt=new Date(state.startedAt);
          state.input=null;
          state.hovering=false;
          if (state.visitor) state.visitor.hit=null;
          latest={id,day,savedAt,course,state,runner,raw};
        } catch { /* Ignore an incompatible slot, but keep looking for another. */ }
      }
    } catch {unavailable();}
    return latest;
  }
  function resume(snapshot) {
    if (testSave || !snapshot) return false;
    const {id,day,raw}=snapshot;
    const previous=active;
    active={id,day,raw};
    // Claim a new revision immediately, even if no game time has elapsed.
    if (save(snapshot.state,snapshot.course)) return true;
    active=previous;
    return false;
  }
  function clear(snapshot=active) {
    if (testSave || !snapshot) return false;
    if (snapshot===active) active=null;
    try {
      const key=runs+snapshot.id;
      if (localStorage.getItem(key)!==snapshot.raw) return false;
      localStorage.removeItem(key);
      return true;
    } catch {unavailable();return false;}
  }
  return {read,store,best,onChange,begin,save,restore,resume,clear};
}
