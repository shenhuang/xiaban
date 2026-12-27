import {validSwim} from './swim.js?v=night122';
import {validJuice} from './juice.js?v=night99';
import {validSnow,restoreSnow} from './snowboard.js?v=night92';
import {validChase,validEncounter} from './chase.js?v=night74';
import {canPool,canSwim,isWaterScene,metersPerUnit,foodFor,mealInterval,isHoliday,pickupKind,isSprint,isDrinkTrack,sprintAllowed,allPresets,sceneFor,scenes} from './race.js?v=night124';
import {gum,milk} from './toys.js?v=night71';
import {supplies} from './surf.js?v=night99';
import {tides} from './tide.js?v=night99';
import {validTrace} from './ghost.js?v=night83';
import {isSelf} from './self-runner.js?v=night101';
import {legs,relayCourse,sameRelayCourse} from './relay.js?v=night125';
import {validRoute,readChallenge,validRelayTime} from './challenge.js?v=night125';
import {drinksFor,legacyDrinks} from './drinks.js?v=night32';

const namespace='xiaban:', runs=namespace+'run:';
const version=2;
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
  return c && allPresets.some(p=>p.id===c.id && p.name===c.name && validRoute(c,p)) &&
    typeof c.sport==='boolean' && typeof c.energy==='boolean' &&
    ['slow','medium','fast'].includes(c.pace) &&
    ['none','few','normal','many'].includes(c.food) &&
    ['none','few','normal','many'].includes(c.weights);
}

function validEntrants(course,id) {
  return !isSprint(course) || (sprintAllowed(id) && (!course.duel || sprintAllowed(course.duel.ownerId)));
}

// An old race must keep its original layout even if today's preset has drinks.
function restoreDrinks(s,course) {
  if (s.drinkCount===undefined) s.drinkCount=0;
  if (!Number.isSafeInteger(s.drinkCount) || s.drinkCount<0) return false;
  for (const key of ['sport','energy']) {
    if (course[key]===undefined) course[key]=false;
    if (s.course[key]===undefined) s.course[key]=false;
    if (course[key]!==s.course[key]) return false;
  }
  if (!course.sport && !course.energy) {
    if (s.drinkIndex===undefined) s.drinkIndex=0;
    if (s.drinkAt===undefined) s.drinkAt=Infinity;
  }
  if (!Number.isSafeInteger(s.drinkIndex) || s.drinkIndex<0 ||
      (s.drinkAt!==undefined && !nonnegative(s.drinkAt) && s.drinkAt!==Infinity)) return false;
  const b=s.boost, spec=drinksFor(course);
  return b==null || (allowedDrink(course,b.kind) && nonnegative(b.elapsed) &&
    b.elapsed<=spec[b.kind].seconds && nonnegative(b.from) &&
    (course.legacyDrinks ? b.from<=legacyDrinks.energy.extra : b.from===0));
}
const allowedDrink=(course,kind)=>(kind==='sport' || kind==='energy') && course[kind]===true;

const uint32=n=>Number.isInteger(n) && n>=0 && n<=0xffffffff;
function validLayout(s,course,day,runners) {
  const duel=course.duel, copy=s.course.duel;
  if (duel===undefined && copy===undefined) return true; // night21 saves
  if (!duel || !copy || !uint32(duel.seed) || !uint32(s.layoutRng) ||
      !nonnegative(s.layoutOffset) || !nonnegative(s.skipped) ||
      duel.day!==day || !scenes.includes(duel.scene) ||
      !runners.some(r=>r.id===duel.ownerId) ||
      !['seed','scene','day','ownerId','locked','code'].every(k=>duel[k]===copy[k])) return false;
  if (duel.locked===true) return typeof duel.code==='string' && /^[A-Za-z0-9_-]{1,450}$/.test(duel.code) &&
    ['scene','pace','food','weights','wells','coffee','fruit'].every(k=>course[k]===s.course[k]);
  return duel.locked===undefined && duel.code===undefined;
}
// Keep in-flight Playland saves playable, including pickups already on screen.
const formerToys=new Map([
  ['wrapped-drop',gum],['berry-drop','fruit-drop'],['gummy-bear','red-gummy'],
  ['mallow-twist','cotton-candy'],['cloud-mallow','cotton-candy'],
  ['star-pop','fruit-drop'],['heart-balloon',milk],['heart-jelly',milk]
]);
function updatePlaylandSave(s) {
  if (s.runner==='diver' && s.lives===4) s.lives=3;
  if (s.scene!=='playland' || !s.sea) return;
  for (const list of [s.foes,s.flying]) {
    for (const item of list) if (formerToys.has(item.kind)) item.kind=formerToys.get(item.kind);
  }
  if (formerToys.has(s.snack)) s.snack=formerToys.get(s.snack);
  if (s.sea.jellyStage!=null) {
    s.sea.poolHealStage=s.sea.jellyStage;
    delete s.sea.jellyStage;
  }
}

// The secret unlock and magic pickups have their own cursor. Neither is
// part of the shared course's food or drink sequence.
function validBottle(track) {
  const {bottle,index}=track;
  return Number.isSafeInteger(index) && index>=0 &&
    (bottle===null || (nonnegative(bottle?.x) && nonnegative(bottle.y)));
}

// A stale or damaged entry must not put the player into an unrenderable run.
function validState(s,runner,course,day,runners) {
  if (!s || s.finished!==false || !validEncounter(s,runner)) return false;
  if (s.swimmer || course.id==='butterfly') {
    const d=course.duel,copy=s.course?.duel;
    if (!d || !copy || !['seed','day','scene','ownerId','locked','code'].every(k=>d[k]===copy[k])) return false;
    if (d.locked===true) {
      if (!canPool(runners.find(r=>r.id===d.ownerId)) || typeof d.code!=='string' ||
          !/^[A-Za-z0-9_-]{1,450}$/.test(d.code) || s.poolPacer!=null) return false;
    } else if (d.locked!=null || d.code!=null || d.ownerId!==runner.id) return false;
    if (s.poolPacer!=null && (typeof s.poolPacer!=='string' || !/^[A-Za-z0-9_-]{1,450}$/.test(s.poolPacer) ||
        !course.target || s.swimmer?.version!==12 || !s.swimmer.inputs)) return false;
    return canPool(runner) && s.scene==='pool' && !s.sea && !s.board && !s.chase &&
      d.day===day && d.scene==='pool' && uint32(d.seed) &&
      finite(Date.parse(s.startedAt)) && s.time===s.swimmer?.time && s.meters===s.swimmer?.meters &&
      validSwim(s.swimmer,course) && validSwim(s.swimmer,s.course);
  }
  if (s.board || course.id==='snowboard') return validSnow(s,course,runner,day);
  if (s.boardGuest && (s.scene!=='christmas' || runner.id==='ziwei' || !nonnegative(s.boardGuest.at))) return false;
  if (runner.chase) {
    if (!validChase(s,course)) return false;
  } else if (s.chase || !validCourse(course) || !validCourse(s.course)) return false;
  const sprint=isSprint(s.course), drinksOnly=isDrinkTrack(s.course);
  if (!validEntrants(course,runner.id) || !validLayout(s,course,day,runners) ||
      s.course.id!==course.id || s.course.target!==course.target || s.course.timeLimit!==course.timeLimit ||
      !!s.course.hurdles!==!!course.hurdles || !!s.course.legacyDrinks!==!!course.legacyDrinks ||
      s.scene!==sceneFor(runner,course) || s.scene!==sceneFor(runner,s.course) ||
      !Number.isInteger(s.lives) || s.lives<1 || s.lives>runner.maxLives ||
      ![s.meters,s.distance,s.time,s.score,s.lifts,s.jumps,s.pit,s.meals,s.velocity,s.streak].every(nonnegative) ||
      (drinksOnly && !(s.drinkAt>=s.meters)) ||
      ((!drinksOnly || course.hurdles) && s.nextX+(course.duel?s.layoutOffset:0)<s.distance-20) ||
      ![s.nextX,s.recovery].every(v=>nonnegative(v)||v===Infinity) ||
      (course.target!==null && s.meters>=course.target) || (course.timeLimit && s.time>=course.timeLimit) ||
      !finite(Date.parse(s.startedAt))) return false;
  if (runner.seal && (!s.seal || !validJuice(s) || ![s.seal.charge,s.seal.range,s.seal.peak,s.seal.land,s.seal.fish].every(nonnegative) ||
      (s.seal.camera!=null && !finite(s.seal.camera)) ||
      (s.seal.pending!=null && !(finite(s.seal.pending) && s.seal.pending>=.1 && s.seal.pending<=1)) ||
      (s.seal.bite!=null && ![s.seal.bite.at,s.seal.bite.x,s.seal.bite.y].every(finite)) ||
      s.seal.charge>1 || !finite(s.seal.duration) || s.seal.duration<=0 || !nonnegative(s.hungerRemaining) ||
      s.hungerRemaining>100 || s.mealCapacity!==100)) return false;
  if (s.sealVisit && (!(runner.surf || runner.diver || runner.mermaid) || !s.sea?.wet || !nonnegative(s.sealVisit.at) ||
      (s.sealVisit.joinedAt!=null && !nonnegative(s.sealVisit.joinedAt)))) return false;
  const coast=isWaterScene(s.scene) && !runner.chase;
  if (course.seaLevel!==s.course.seaLevel || course.tide!==s.course.tide || (course.tide!==undefined &&
      (s.scene!=='beach' || !tides.includes(course.tide)))) return false;
  const usesMagic=runner.mermaid && s.scene!=='playland';
  const island=usesMagic && s.scene==='beach';
  if (s.secretBottle && (runner.id!=='sophia' || s.scene!=='beach' || !validBottle(s.secretBottle))) return false;
  if (usesMagic ? !s.magic || !validBottle(s.magic) || !nonnegative(s.magic.value) || s.magic.value>100 ||
      !Number.isSafeInteger(s.magic.count) || s.magic.count<0 || typeof s.magic.crossing!=='boolean' :
      s.magic!=null) return false;
  // A saved seal may have passed the threshold in midair or just landed.
  const overshoot=runner.seal ? s.seal.range*metersPerUnit+1e-7 : 0;
  if (Boolean(s.sea)!==coast || (coast && (s.sea.canSwim!==canSwim(s.scene,runner) ||
      ![s.sea.clock,s.sea.transition,s.sea.shoreTime].every(nonnegative) ||
      (!s.sea.canSwim && (s.sea.wet || s.sea.entering || s.sea.transition || s.sea.stage)) ||
      (course.duel && (!nonnegative(s.sea.nextFruit) || (s.sea.slotTime!=null && !nonnegative(s.sea.slotTime)))) ||
      ((runner.seal ? !s.sea.wet : course.duel && s.sea.canSwim && !island) ? !nonnegative(s.sea.breakMeters) || s.sea.breakMeters+overshoot<s.meters : s.sea.breakMeters!=null) ||
      s.sea.duration!==(s.sea.canSwim && !island ? (s.sea.wet?12:15) : Infinity)))) return false;
  if (drinksOnly!==isDrinkTrack(course) || (sprint && s.speedFactor!==1) ||
      Boolean(s.crush)!==Boolean((runner.daydream && !sprint) || usesMagic) ||
      (s.crush && !['waiting','hearts','thinking'].includes(s.crush.phase)) ||
      Boolean(s.fall)!==(s.pit>0) || (s.fall && ![s.fall.start,s.fall.hole,s.fall.air].every(finite))) return false;
  if (s.holiday!==isHoliday(s.scene) || s.coins!==Boolean(!sprint && !runner.chase && pickupKind(s.scene,runner)==='coin') ||
      s.hungry!==Boolean(s.course.food!=='none' && (s.holiday || s.coins || runner.seal || coast)) || s.bucketDay!==(s.scene==='shanghai' && day===4 && s.course.food!=='none')) return false;
  if (s.gumAt!=null && (s.scene!=='playland' || !nonnegative(s.gumAt) || s.gumAt>s.time)) return false;
  const {heals,menu,water}=supplies(s.scene);
  if (s.seal?.bite?.kind!=null && !water.includes(s.seal.bite.kind) &&
      !(s.scene==='beach' && supplies(s.scene,true).water.includes(s.seal.bite.kind))) return false;
  const kinds=new Set(coast ? [...heals,...Object.keys(menu),'urchin','jellyfish'] : foodFor(runner,s.course,day));
  if (coast && s.scene==='beach') {
    kinds.add('crab');kinds.add('octopus');
    const {eel,spray,inkAt,clock}=s.sea;
    for (const event of [eel,spray]) if (event && (!nonnegative(event.at) || event.at>clock ||
        typeof event.air!=='boolean' || !s.sea.wet)) return false;
    if (spray && !nonnegative(spray.from) || inkAt!=null && (!nonnegative(inkAt) || inkAt>clock)) return false;
  }
  if (!coast && (s.course.wells || s.course.id==='endless')) kinds.add('well');
  if (!runner.chase && s.scene==='festival') kinds.add('firecracker');
  if (!runner.chase && s.scene==='romance') kinds.add('couple');
  if (course.hurdles) {
    if (![s.group,s.hurdleHits,s.hurdlesCleared].every(n=>Number.isSafeInteger(n) && n>=0)) return false;
    if (s.fall?.hurdle && (!s.hurdleHits || s.boost || s.fall.spike || s.fall.blast)) return false;
  } else if (s.fall?.hurdle) return false;
  if (runner.chase) kinds.add('barrier');
  const item=f=>finite(f?.x) && kinds.has(f.kind) &&
    (f.ambushAt==null || (f.kind==='octopus' && s.sea?.wet && nonnegative(f.ambushAt) && f.ambushAt<=s.sea.clock+1)) &&
    (f.startleAt==null ||
      (f.kind==='octopus' && s.sea?.wet && nonnegative(f.startleAt) && f.startleAt<=s.sea.clock));
  const obstacle=f=>f?.kind==='hurdle' ?
    course.hurdles && finite(f.x) && f.air===false && (!f.tipped || f.passed===true) : item(f);
  return Array.isArray(s.foes) && s.foes.every(obstacle) &&
    Array.isArray(s.flying) && s.flying.every(f=>item(f) ||
      (course.hurdles && runner.power && f?.kind==='hurdle' && finite(f.x))) &&
    Array.isArray(s.effects) && s.effects.every(p=>finite(p?.age)) &&
    Array.isArray(s.weights) && s.weights.every(w=>finite(w?.x) && finite(w.y) &&
      (w.drink===undefined ? !drinksOnly || (runner.chase && w.heal==='medkit') : allowedDrink(course,w.drink) && !w.heal && finite(w.phase)) &&
      (!w.heal || (runner.chase ? course.coffee && w.heal==='medkit' : w.heal===(s.scene==='christmas'?'apple':'coffee')))) &&
    (!s.snack || kinds.has(s.snack));
}

function validRelay(r,day) {
  if (!r || day!==0 || !uint32(r.seed) || !Array.isArray(r.times) || r.times.length>=legs.length ||
      !r.times.every((cs,i)=>validRelayTime(i,cs))) return false;
  if (r.code===undefined) return true;
  const race=readChallenge(r.code);
  return race?.relay && race.course.duel.seed===r.seed;
}
function validateChallenge(course) {
  const original=readChallenge(course.duel.code)?.course;
  return original && ['seed','ownerId','day','scene'].every(k=>course.duel[k]===original.duel[k]) &&
    ['id','target','timeLimit','pace','food','weights','wells','coffee','fruit','scene','tide','seaLevel'].every(k=>course[k]===original[k]) &&
    ['sport','energy','hurdles','legacyDrinks'].every(k=>!!course[k]===!!original[k]);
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
    // Debug grants every unlock, including abilities added after the save was created.
    if (testSave) return key.startsWith('unlocked-') ? 'yes' : testSave.get(key) ?? fallback;
    if (pending.has(key)) return pending.get(key);
    try {return localStorage.getItem(namespace+key) ?? fallback;}
    catch {unavailable();return fallback;}
  }
  function store(key,value) {
    if (testSave) {testSave.set(key,String(value));return;}
    try {
      if (key==='night-best' || key.startsWith('snow-best-') || key==='heals' || key.startsWith('healed-') || key.startsWith('power-lifts')) {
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
      if ((name==='night-best' || name==='heals' || name==='power-lifts') && event.newValue!==null &&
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
    if (!active || !state || state.finished || state.lives<=0 || !validEntrants(course,state.runner.id)) return false;
    state.runId=active.id;
    return writeSlot({course,state:{...state,runner:state.runner.id,input:null,hovering:false}});
  }
  // Replace the last live checkpoint in place. A reload at the changeover
  // must neither repeat the previous leg nor skip the next one.
  function handoff(relay) {
    return !!active && writeSlot({handoff:relay});
  }
  function event(value) {
    return !!active && writeSlot({event:value});
  }
  function writeSlot(data) {
    const {id,day}=active;
    try {
      if (localStorage.getItem(runs+id)!==active.raw) {active=null;return false;}
      // A restored pre-v2 run uses the original boosts until it finishes,
      // even when the menu has already switched back to today's defaults.
      if (data.state?.course.legacyDrinks) data.course={...data.course,legacyDrinks:true};
      const raw=JSON.stringify({version,id,day,savedAt:Date.now(),revision:token(),...data},encode);
      localStorage.setItem(runs+id,raw);
      active.raw=raw;
      return true;
    } catch {unavailable();return false;}
  }
  function restore(runners,available=()=>true,validEvent=()=>false) {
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
          if ((data.version!==1 && data.version!==version) || typeof id!=='string' || key!==runs+id ||
              !Number.isInteger(day) || day<0 || day>6 || !finite(savedAt) ||
              (latest && latest.savedAt>=savedAt)) continue;
          if (data.event) {
            if (data.version===version && !course && !state && !data.handoff && validEvent(data.event))
              latest={id,day,savedAt,event:data.event,raw};
            continue;
          }
          if (data.handoff) {
            const r=data.handoff;
            if (data.version!==version || state || course || !validRelay(r,day) || !r.times.length ||
                (r.failed!==undefined && (r.failed!==true || r.times.length!==2))) continue;
            const runner=runners.find(item=>item.id===legs[r.times.length].id);
            if (runner) latest={id,day,savedAt,handoff:r,runner,course:relayCourse(r),raw};
            continue;
          }
          if (data.version===1) state.course.legacyDrinks=course.legacyDrinks=true;
          // Before challenges stored the layout's scene, Sophia defaulted
          // to Shanghai. Continue those runs with the same obstacle pool.
          if (state.runner==='sophia' && state.scene==='shanghai' && !course.duel &&
              !course.scene && !state.course.scene) state.course.scene=course.scene='shanghai';
          updatePlaylandSave(state);
          if (state.board) restoreSnow(state);
          // Existing romance runs keep their food density, live hearts and
          // remaining pickups. Start a full meal timer only if it is new.
          if (state.scene==='romance' && state.holiday===false) {
            state.holiday=true;
            if (state.course.food!=='none' && !state.hungry) {
              state.hungry=true;
              state.hungerRemaining=state.mealCapacity=mealInterval;
            }
          }
          // night122 used the same physics for every costume. Keep the
          // original progress, but enforce today's access rules after migration.
          if (state.swimmer && state.scene==='pool' && course.id==='butterfly') {
            if (isSelf(state.runner)) state.runner='surf';
            if (isSelf(course.duel?.ownerId) && course.duel.ownerId===state.course.duel?.ownerId)
              course.duel.ownerId=state.course.duel.ownerId='surf';
          }
          const runner=runners.find(r=>r.id===state?.runner);
          if (!runner || !restoreDrinks(state,course) ||
              !validState(state,runner,course,day,runners)) continue;
          if (course.duel?.locked && !validateChallenge(course)) continue;
          if (state.relay!==undefined) {
            const r=state.relay;
            if (data.version!==version || !validRelay(r,day) || r.failed!==undefined ||
                state.poolPacer!=null || (state.swimmer && state.swimmer.version!==12) ||
                runner.id!==legs[r.times.length].id) continue;
            const expected=relayCourse(r);
            if (!sameRelayCourse(course,expected) || !sameRelayCourse(state.course,expected)) continue;
          } else if (!available(runner) && !(state.swimmer && course.duel?.locked===true)) continue;
          state.runner=runner;
          if (state.swimmer) state.swimmer.held=false;
          if (!runner.chase && !state.board && !state.swimmer && course.duel && (state.trace!=null || state.time>0) && !validTrace(state)) {
            state.trace=null;
            state.traceUnavailable=true;
          }
          state.runId=id;
          state.startedAt=new Date(state.startedAt);
          state.input=null;
          if (runner.seal && !state.seal.pending) state.seal.charge=0;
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
    if (snapshot.event ? event(snapshot.event) : snapshot.handoff ? handoff(snapshot.handoff) : save(snapshot.state,snapshot.course)) return true;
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
  return {read,store,best,onChange,begin,save,handoff,event,restore,resume,clear};
}
