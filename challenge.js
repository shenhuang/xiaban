import {packSnow,unpackSnow} from './snow-replay.js?v=night92';
import {packSwim,unpackSwim} from './swim-replay.js?v=night123';
import {swimCentis,swimTime} from './swim.js?v=night122';
import {goalName,snowName} from './snowboard.js?v=night92';
import {spritePrefix,shoreSheet} from './assets.js?v=night75';
import {drawDiver} from './diver-art.js?v=night56';
// Use a query parameter so the invitation survives scanners that drop fragments.
// Never put a saved run, local identifiers, preferences or unlocks in the link.
import {allPresets,romancePresets,scenes,paceScale,metersPerUnit,maxMinutes,timedSeconds,isSprint,isDrinkTrack,sprintAllowed,durationLabel} from './race.js?v=night124';
import {encodeGhost,decodeGhost,sampleGhost} from './ghost.js?v=night83';
import {breakerTime} from './surf.js?v=night99';
import {tides,tideNames,seaNames,seaLevels,seaDanger,presetLevel} from './tide.js?v=night99';
import {drawBoost,drinks} from './drinks.js?v=night32';
import {hurdlePose} from './hurdles.js?v=night31';
import {drawSeal} from './seal-art.js?v=night55';

const base='https://shenhuang.github.io/xiaban/?c=';
// Stay below 500 ASCII characters, including the URL, header and checksum.
const header=40, maxTrace=293;
const maxCodeLength=Math.ceil((header+maxTrace+4)*4/3);
// Wire indices must stay stable even if the roster or menu is rearranged.
const roles=['lufei','bao','shiwu','nezha','cy','sophia','surf','chen','power','flight','duo',
  'self-male','self-female','self-heli','self-bag','seal','diver','mermaid','ziwei'];
const maps=['shanghai','tokyo','festival','christmas','beach','stadium'];
// The seventh v4 map slot is the same stadium with hurdles. Keep the
// original stadium slot for running and all previously shared courses.
const hurdleSlot=6;
const poolSlot=7;
const romanceSlot=8;
const outcomes=[null,'well','spike','blast'];
const modes=['beginner','easy','medium','hard','endless','custom','warmup','timed','sprint',
  'love214','love520','love770','love1314'];
// v4 fits nine modes into the same six route bits (9 × 7 slots). Keep
// v2/3's eight-slot stride and whole-kilometer goals for existing links.
// v5 keeps the v4 layout but selects the faster drink rules. This marker
// must travel with the course even when the host missed every pickup.
// v6 adds one byte after the seed. Its low four bits extend the role,
// owner, and route fields and preserve legacy drink rules on a relay.
// v7 adds a ninth slot to v6. Its 13 × 9 routes still fit in seven bits.
// Preserve the old packet layout and version for all earlier combinations.
// v8 only for the new beach. Byte 9 bits 4–5 select its day cycle.
// v9 keeps that layout and marks a seal who started underwater. A seal
// resuming an older run keeps the shore start even after a later dive.
// v10 is snow only. v11 beach challenges use the two remaining high
// bits for underwater difficulty. All new beach seals start in the water.
// v12 has a separate pool-only packet and no running map or mode slots.
// v13 carries the three split times for a fixed relay, without ghost data.
const mapSlots=version=>version>=7 ? 9 : version===4 || version===5 ? 7 : 8;
const needsV7=(scene,mode)=>scene==='romance' || (scene==='stadium' && mode!=='custom' && mode!=='sprint');
const needsV4=(scene,mode,{target,timeLimit})=>scene==='stadium' || mode==='sprint' ||
  (mode==='custom' && (timeLimit!==undefined ? timeLimit%60!==0 : target!==null && target%1000!==0));
const paces=['slow','medium','fast'], amounts=['none','few','normal','many'];
const duration=s=>s.course.timeLimit ? timedSeconds(s.time,s.course.timeLimit) : Math.round((s.time-s.protectedStop)*paceScale);
const completed=({course,seconds,meters})=>course.timeLimit ? seconds===course.timeLimit : meters===course.target;
const base64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');

// Invitations and checkpoints accept exactly the same goals as the picker.
export function validGoal({target,timeLimit},preset) {
  if (!isSprint(preset) && preset.id!=='custom') return target===preset.target && timeLimit===preset.timeLimit;
  if (isSprint(preset) || timeLimit!==undefined) return target===null && Number.isInteger(timeLimit) &&
    timeLimit>=30 && timeLimit%30===0 && timeLimit<=maxMinutes*60;
  return target===null || (Number.isFinite(target) && target>=1000 &&
    (Number.isSafeInteger(target*10) || (Number.isSafeInteger(target) && target%1000===0)));
}

export function validRoute(course,preset,goal=course) {
  if (!validGoal(goal,preset)) return false;
  const scene=course.duel?.scene ?? course.scene;
  if (course.tide!==undefined && (scene!=='beach' || !tides.includes(course.tide))) return false;
  if (course.seaLevel!==undefined && (scene!=='beach' || !course.tide || !seaDanger(course) ||
      !seaLevels.includes(course.seaLevel) || course.seaLevel!==presetLevel(course))) return false;
  if (course.legacyDrinks!==undefined && typeof course.legacyDrinks!=='boolean') return false;
  if (course.hurdles!==undefined && typeof course.hurdles!=='boolean') return false;
  if (course.hurdles && (scene!=='stadium' || !(isSprint(preset) || preset.id==='custom'))) return false;
  if (scene!==undefined && !scenes.includes(scene)) return false;
  if (!isSprint(preset)) return !preset.scene || scene===preset.scene;
  return scene===preset.scene && ['pace','food','weights','wells','coffee','sport','energy']
    .every(key=>course[key]===preset[key]);
}

// Detect a truncated or damaged scan. This is a friendly race, not verification
// of scores for a public leaderboard.
function checksum(bytes) {
  let h=2166136261;
  for (const byte of bytes.subarray(0,-4)) h=Math.imul(h^byte,16777619);
  return h>>>0;
}

// Keep the wire limits independent of future changes to the three sports.
// Lower bounds allow peak speed over the whole leg. Repeated early breaths
// can slow the swimmer almost to a standstill. The other legs move forward
// automatically, with only hurdles or three recoverable falls to stop them.
const relayLimits=[[1262,8640000],[1080,12000],[1661,4500]];
export function validRelayTime(i,cs) {
  return Number.isInteger(i) && i>=0 && i<relayLimits.length &&
    Number.isInteger(cs) && cs>=relayLimits[i][0] && cs<=relayLimits[i][1];
}
const relaySplits=times=>Array.isArray(times) && times.length===3 &&
  relayLimits.every((_,i)=>validRelayTime(i,times[i]));
export function relayURL(seed,times) {
  if (!Number.isInteger(seed) || seed<0 || seed>0xffffffff || !relaySplits(times)) return null;
  const data=new Uint8Array(21), view=new DataView(data.buffer);
  data[0]=13;
  view.setUint32(1,seed);
  for (let i=0;i<3;i++) view.setUint32(5+4*i,times[i]);
  view.setUint32(17,checksum(data));
  return base+base64(data);
}

// Version 2 packs menu indices and small integers, without trimming any
// replay samples. A preset already defines its goal and a finish its distance.
export function makeChallengeUrl(s) {
  const c=s.course, d=c.duel;
  if (!d || !(s.time>0 && s.meters>0) || s.time>4294967) return null;
  try {
    if (s.board || s.swimmer) {
      const data=s.swimmer?packSwim(s,roles):packSnow(s,roles);
      if (!data) return null;
      new DataView(data.buffer).setUint32(data.length-4,checksum(data));
      const code=base64(data);
      const rival=readChallenge(code);
      if (!rival) return null;
      if (s.swimmer) {
        const b=s.swimmer;
        if (rival.total!==b.time || s.time!==b.time || rival.meters!==s.meters || rival.meters!==b.target ||
            rival.splits.length!==b.splits.length || rival.splits.some((t,i)=>t!==b.splits[i])) return null;
      }
      return base+code;
    }
    if (s.traceUnavailable || !s.trace) return null;
    const role=roles.indexOf(s.runner.id), owner=roles.indexOf(d.ownerId);
    const map=d.scene==='romance'?romanceSlot:d.scene==='playland'?poolSlot:c.hurdles?hurdleSlot:maps.indexOf(d.scene);
    if (role<0 || owner<0 || map<0 || !modes.includes(c.id)) return null;
    const trace=encodeGhost(s,maxTrace);
    const data=new Uint8Array(header+trace.length+4), view=new DataView(data.buffer);
    const lastHit=s.finished || !s.fall || s.fall.hurdle ? null : s.fall.spike?'spike':s.fall.blast?'blast':'well';
    const finished=s.meters===c.target;
    const variableTime=isSprint(c) || (c.id==='custom' && !!c.timeLimit);
    const drinkFlags=(c.sport?64:0) | (c.energy?128:0);
    const wetSeal=s.runner.id==='seal' && d.scene==='beach' && s.sea?.startedWet===true;
    if (c.seaLevel && s.runner.id==='seal' && !wetSeal) return null;
    const version=c.seaLevel ? 11 : wetSeal ? 9 : d.scene==='beach' && c.tide ? 8 : needsV7(d.scene,c.id) ? 7 : role>=16 || owner>=16 || map===poolSlot ? 6 :
      !c.legacyDrinks ? 5 : needsV4(d.scene,c.id,c) ? 4 : drinkFlags ? 3 : 2;
    if (c.hurdles && d.scene!=='stadium') return null;
    const route=modes.indexOf(c.id)*mapSlots(version)+map;
    data.set([version,(role&15) | (owner&15)<<4,
      (route&63) | Number(finished)<<6 | Number(variableTime)<<7,
      paces.indexOf(c.pace) | amounts.indexOf(c.food)<<2 | amounts.indexOf(c.weights)<<4 | drinkFlags,
      Number(c.wells) | Number(c.coffee)<<1 | Number(c.fruit!==false)<<2 | outcomes.indexOf(lastHit)<<3 | d.day<<5]);
    view.setUint32(5,d.seed);
    let pos=9;
    if (version>=6) data[pos++]=(role>>4) | (owner>>4)<<1 | (route>>6)<<2 | (c.legacyDrinks?8:0) |
      (version>=8 ? tides.indexOf(c.tide??'day')<<4 : 0) | (version===11 ? (seaLevels.indexOf(c.seaLevel)+1)<<6 : 0);
    function write(n) {
      if (!Number.isSafeInteger(n) || n<0) throw Error('Invalid challenge number');
      while (n>=128) {data[pos++]=(n&127)|128;n=Math.floor(n/128);}
      data[pos++]=n;
    }
    // v4 stores time in half-minutes and distance in tenths of a meter.
    if (variableTime) write(c.timeLimit/(version>=4 ? 30 : 60));
    else if (c.id==='custom') {
      const meters=c.target??0;
      write(version>=4 ? meters*10 : meters/1000);
    }
    write(Math.round(s.time*1000));
    write(duration(s));
    write(s.score);
    if (!finished) {view.setFloat64(pos,s.meters);pos+=8;}
    data.set(trace,pos);
    const packet=data.subarray(0,pos+trace.length+4);
    view.setUint32(packet.length-4,checksum(packet));
    const code=base64(packet);
    return readChallenge(code) ? base+code : null;
  } catch {return null;} // Older local saves can still export an ordinary poster.
}

export function makeChallengeCode(s) {
  const url=makeChallengeUrl(s);
  return url?url.slice(base.length):null;
}

function unpack(data,view) {
  if (data[0]===1 && data.length>header+4) {
    if (data[1]>=16 || data[2]>=16) return null;
    const target=view.getFloat64(12);
    return {id:roles[data[1]],ownerId:roles[data[2]],scene:maps[data[3]],mode:modes[data[4]],
      day:data[5],settings:data[6],flags:data[7],seed:view.getUint32(8),
      goal:target<0 ? {target:null,timeLimit:-target} : {target:target===0?null:target},
      seconds:view.getUint32(20)/1000,meters:view.getFloat64(24),total:view.getUint32(32),
      score:view.getUint32(36),offset:header};
  }
  if (data[0]<2 || (data[0]>9 && data[0]!==11)) return null;
  const extended=data[0]>=6, high=extended?data[9]:0;
  if (data[0]===11 ? high<64 || (high&48)===48 : data[0]>=8 ? high>=48 : high>15) return null;
  const route=(data[2]&63) | (high&4)<<4, slots=mapSlots(data[0]);
  const mode=modes[Math.floor(route/slots)], preset=allPresets.find(p=>p.id===mode);
  const variableTime=Boolean(data[2]&128);
  if (!preset || (mode!=='custom' && variableTime!==isSprint(preset))) return null;
  let pos=extended?10:9;
  function read(max=0xffffffff) {
    let n=0;
    for (let factor=1;factor<=max;factor*=128) {
      if (pos>=data.length-4) break;
      const b=data[pos++];
      n+=(b&127)*factor;
      if (n>max || (factor>1 && !b)) break;
      if (b<128) return n;
    }
    throw Error('Invalid challenge number');
  }
  const goal={target:preset.target};
  if (variableTime) {
    goal.target=null;
    goal.timeLimit=data[0]>=4 ? read(maxMinutes*2)*30 : read(maxMinutes)*60;
  } else if (preset.timeLimit) goal.timeLimit=preset.timeLimit;
  else if (mode==='custom') {
    if (data[0]>=4) goal.target=read(Number.MAX_SAFE_INTEGER)/10 || null;
    else goal.target=read(Math.floor(Number.MAX_SAFE_INTEGER/1000))*1000 || null;
  }
  const seconds=read()/1000, total=read(), score=read();
  let meters=goal.target;
  if (!(data[2]&64)) {meters=view.getFloat64(pos);pos+=8;}
  const hurdles=data[0]>=4 && route%slots===hurdleSlot;
  const id=roles[(data[1]&15) | (high&1)<<4], ownerId=roles[(data[1]>>4) | (high&2)<<3];
  const scene=route%slots===romanceSlot?'romance':
    extended && route%slots===poolSlot?'playland':hurdles?'stadium':maps[route%slots];
  if (data[0]===6 && scene!=='playland' && !(high&3)) return null;
  return {id,ownerId,scene,mode,hurdles,legacyDrinks:Boolean(high&8),
    day:data[4]>>5,settings:data[3],flags:data[4]&31,seed:view.getUint32(5),
    goal,seconds,meters,total,score,offset:pos};
}

export function readChallenge(code) {
  if (typeof code!=='string' || code.length>maxCodeLength || !/^[\w-]+$/.test(code)) return null;
  try {
    const data=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    if (data.length<20 || base64(data)!==code) return null;
    const view=new DataView(data.buffer);
    if (view.getUint32(data.length-4)!==checksum(data)) return null;
    if (data[0]===10) return unpackSnow(data,view,roles,code);
    if (data[0]===12) return unpackSwim(data,view,roles,code);
    if (data[0]===13) {
      if (data.length!==21) return null;
      const seed=view.getUint32(1);
      const times=[view.getUint32(5),view.getUint32(9),view.getUint32(13)];
      if (!relaySplits(times)) return null;
      return {relay:true,id:'surf',times,course:{duel:{code,seed}}};
    }
    const fields=unpack(data,view);
    if (!fields) return null;
    const {id,ownerId,scene,mode,day,settings,flags,seed,goal,seconds,meters,total,score,offset}=fields;
    const preset=allPresets.find(p=>p.id===mode);
    // Never inherit a new preset's drinks when opening an older invitation.
    if (data[0]<3 && settings>63) return null;
    const sport=Boolean(settings&64), energy=Boolean(settings&128);
    const pace=paces[settings&3], food=amounts[(settings>>2)&3], weights=amounts[(settings>>4)&3];
    if (!id || !ownerId || !scene || !preset || day>6 || !pace || !weights || flags>31) return null;
    if (data[0]<4 && needsV4(scene,mode,goal)) return null;
    if ((data[0]===7)!==needsV7(scene,mode)) return null;
    if (data[0]>=8 && scene!=='beach') return null;
    if (data[0]===9 && id!=='seal') return null;
    if (isSprint(preset) && (!sprintAllowed(id) || !sprintAllowed(ownerId))) return null;
    if (data.length-offset-4>maxTrace) return null;
    // The fastest runner covers 1 km in 15 seconds before a boost.
    // A charged leap can briefly reach 98 m/s before a boost.
    const legacyDrinks=data[0]<5 || !!fields.legacyDrinks;
    const extra=energy?drinks.energy.extra:sport?drinks.sport.extra:0;
    const maxSpeed=id==='seal' ? 98*(1+extra) : legacyDrinks ? (energy?90:sport?80:70) : 1000/15*(1+extra);
    if (!seconds || !Number.isFinite(meters) || meters<=0 || meters>seconds*maxSpeed+1 ||
        (goal.target!==null && meters>goal.target) || total>Math.ceil(seconds*paceScale)+1 || !total) return null;
    // The replay clock rounds to milliseconds, the report to whole seconds.
    if (goal.timeLimit) {
      const limit=goal.timeLimit;
      // A half-second tick can be just below .500 before encoding.
      if (seconds>limit || (seconds===limit ? total!==limit :
          total!==timedSeconds(seconds,limit) && total!==timedSeconds(seconds-.0005,limit))) return null;
    }
    const duel={seed,ownerId,scene,day,code,locked:true};
    const course={...preset,...goal,duel,scene,pace,food,weights,sport,energy,legacyDrinks,hurdles:!!fields.hurdles,
      wells:Boolean(flags&1),coffee:Boolean(flags&2),fruit:Boolean(flags&4)};
    if (data[0]>=8) course.tide=tides[(data[9]>>4)&3];
    if (data[0]===11) course.seaLevel=seaLevels[(data[9]>>6)-1];
    if (!validRoute(course,preset,goal)) return null;
    const trace=decodeGhost(data.subarray(offset,data.length-4),seconds,meters,legacyDrinks,id==='seal');
    // Only the recorded swimmer's start applies to this ghost. A seal may
    // finish before its first jump, leaving no arcs to identify the pose.
    if (id==='mermaid' && scene==='beach') trace.startsWet=true;
    if (data[0]===9 || (data[0]===11 && id==='seal')) trace.startsWet=trace.seal=true;
    if (trace.boosts.some(([,,kind])=>!course[kind]) ||
        (!course.hurdles && trace.stops.some(stop=>stop[4]==='hurdle'))) return null;
    return {id,course,trace,seconds,meters,total,score,lastHit:outcomes[flags>>3]};
  } catch {return null;}
}

// A course without scoring pickups has no score to explain. Retain the
// score on older invitations that already carry points, and keep the
// original comparison below independent of this presentation choice.
function showRunScore(course,points) {
  return !isDrinkTrack(course) && (course.weights!=='none' || points>0);
}

export function resultAgainst(s,rival) {
  if (!rival) return null;
  if (s.swimmer) {
    if (!rival.pool || s.swimmer.target!==rival.course.target || s.swimmer.phase!=='finish') return null;
    // Round both stopwatches before comparing, just as on the timing board.
    const gap=swimCentis(rival.total)-swimCentis(s.swimmer.time);
    const title=rival.personal ? gap>0?'刷新纪录':gap<0?'未破纪录':'追平纪录'
      : gap>0?'挑战成功':gap<0?'挑战惜败':'挑战平局';
    const diff=gap?(gap>0?'快了 ':'慢了 ')+(Math.abs(gap)/100).toFixed(2)+' 秒！':'用时相同！';
    return {title,detail:(rival.personal?'原纪录 ':'好友 ')+swimTime(rival.total)+'，'+diff};
  }
  if (s.board) {
    const gap=s.score-rival.score;
    return {title:gap>0?'挑战成功':gap<0?'挑战惜败':'挑战平局',
      detail:'对手 '+rival.score+' 分，'+(gap===0?'同分！':(gap>0?'赢了 ':'差了 ')+Math.abs(gap)+' 分！')};
  }
  const distance=Math.round(s.meters*10)-Math.round(rival.meters*10);
  const drinksOnly=isDrinkTrack(s.course);
  const time=s.course.timeLimit ? 0 : rival.total-duration(s), score=drinksOnly ? 0 : s.score-rival.score;
  const lead=distance || time || score;
  const title=lead>0?'挑战成功':lead<0?'挑战惜败':'挑战平局';
  const detail=distance ? (distance>0?'多跑了 ':'少跑了 ')+Math.abs(distance)/10+' 米' :
    time ? (time>0?'快了 ':'慢了 ')+Math.abs(time)+' 秒' :
    score ? (score>0?'多拿了 ':'少拿了 ')+Math.abs(score)+' 分' :
    !showRunScore(s.course,rival.score) ? (s.course.timeLimit ? '跑了相同的距离！' : '距离和用时都相同！') :
    s.course.timeLimit ? '距离和得分都相同！' : '距离、用时和得分都相同！';
  return {title,detail:'对阵'+rival.runner.name+'，'+detail};
}

export function showInvitation(rival,avatar,km,guest=false) {
  const el=id=>document.getElementById(id);
  const c=rival.course;
  if (rival.pool) {
    el('rivalAvatar').src=avatar;
    el('rivalName').textContent=rival.personal?'个人最佳':rival.runner.name;
    el('rivalKm').textContent=swimTime(rival.total);
    el('rivalStats').textContent=c.target+' 米蝶泳';
    el('duelCourse').textContent='室内泳池 · '+rival.splits.length+' 趟 × 50 米';
    el('duelIntro').innerHTML=(guest?'大聪明仅在本次挑战中临时可用。':'起跳或脚滑开始计时，触壁停表。')+
      '<br>追上邻道的'+(rival.personal?'自己':'好友')+'，用时更短就赢！';
    el('duelTiebreak').textContent='计时精确到 0.01 秒，用时相同算平局。';
    el('challengeInvite').showModal();
    return;
  }
  const snow=c.scene==='snow';
  el('duelIntro').innerHTML=snow?'同一目标，障碍顺序相同。<br>间距随各自滑速变化。':'同一条赛道，角色自由选。<br>追上蓝色幽灵，跑得更远就赢！';
  if (snow) {
    el('rivalAvatar').src=avatar;
    el('rivalName').textContent=rival.runner.name+' · '+snowName(rival.runner);
    el('rivalKm').textContent=rival.score+' 分';
    el('rivalStats').textContent='滑了 '+Math.floor(rival.meters)+' 米';
    el('duelCourse').textContent='室内雪场 · '+goalName(c);
    el('duelTiebreak').textContent='只比总分，同分平局。';
    el('challengeInvite').showModal();
    return;
  }
  const scene={shanghai:'上海',tokyo:'东京',festival:'新年上海',christmas:'圣诞上海',romance:'浪漫上海',beach:'海滩',playland:'淘气堡',stadium:'江湾体育场'}[c.scene];
  const pace=c.id==='endless'?'逐级提速':{slow:'慢速',medium:'中速',fast:'快速'}[c.pace];
  const target=c.timeLimit ? durationLabel(c.timeLimit) : c.target===null?'无限':
    (romancePresets.some(p=>p.id===c.id)?(c.target/1000).toFixed(2):Number((c.target/1000).toFixed(4)))+' km';
  const duration=[Math.floor(rival.total/3600),Math.floor(rival.total/60)%60,rival.total%60]
    .map(n=>String(n).padStart(2,'0')).join(':');
  el('rivalAvatar').src=avatar;
  el('rivalName').textContent=rival.runner.name+' · '+(completed(rival)?'已完赛':'本局成绩');
  el('rivalKm').textContent=km+' km';
  const showScore=showRunScore(c,rival.score);
  el('rivalStats').textContent=showScore ? duration+' · '+rival.score+' 分' : duration;
  const labels=[c.tide?scene+'（'+tideNames[c.tide]+'）':scene,c.hurdles?c.name+'跨栏':c.name,target];
  if (c.id!=='sprint') labels.push(pace);
  if (c.id==='custom' && c.seaLevel) labels.push('水下'+seaNames[c.seaLevel]);
  el('duelCourse').textContent=labels.join(' · ');
  el('duelTiebreak').textContent=!showScore ? (c.timeLimit?'距离相同算平局。':'距离相同再比用时。') :
    c.timeLimit?'距离相同再比得分。':'距离相同先比用时，再比得分。';
  el('challengeInvite').showModal();
}

// A surface view and an underwater view can show the same stroke with
// different outlines. Keep just the current frame.
function ghostFrame(rival,art,name,col,w,h,row=0,outline=3,pose) {
  const key=name+':'+col+':'+row+':'+outline;
  if (rival.frameKey!==key) {
    const frame=rival.frame??=document.createElement('canvas');
    if (frame.width!==w || frame.height!==h) {frame.width=w;frame.height=h;}
    const c=frame.getContext('2d');
    c.clearRect(0,0,w,h);
    c.save();
    c.imageSmoothingEnabled=false;
    // Rasterize the articulated seal once, then stamp the same cyan outline
    // as the sprite sheets. Fall frames use the hurt face in every scene.
    let sheet=art[name], sx=col*w, sy=row*h;
    if (rival.runner.seal || rival.runner.diver) {
      sheet=rival.poseFrame??=document.createElement('canvas');
      if (sheet.width!==w || sheet.height!==h) {sheet.width=w;sheet.height=h;}
      const layer=sheet.getContext('2d');
      layer.clearRect(0,0,w,h);
      if (rival.runner.diver)
        drawDiver(layer,w/2,h-8,154,col/30,{avatar:art['bao-avatar'],...(pose??{hurt:true,seated:!name.endsWith('jogger')})});
      else drawSeal(layer,art['seal-faces'],w/2,h-8,w===192?130:160,col/30,pose??{hurt:true});
      sx=sy=0;
    }
    const stamp=(x,y)=>name.endsWith('-think') ? c.drawImage(sheet,x,y,w,h) :
      c.drawImage(sheet,sx,sy,w,h,x,y,w,h);
    stamp(-outline,0);stamp(outline,0);stamp(0,-outline);stamp(0,outline);
    c.globalCompositeOperation='source-in';
    c.fillStyle='#7dffff';
    c.fillRect(0,0,w,h);
    c.globalCompositeOperation='source-over';
    c.globalAlpha=.62;
    stamp(0,0);
    c.restore();
    rival.frameKey=key;
  }
  return rival.frame;
}
// Both runners use the same floor and the same meters-to-screen conversion.
// Nothing drawn here is fed back to hit tests or to the random layout stream.
export function drawGhost(ctx,art,rival,s,view,status) {
  const {unit,stepX,heroX,floorY,pixel}=view;
  const end=s.time>=rival.seconds;
  const g=sampleGhost(rival.trace,Math.min(s.time,rival.seconds));
  // A long recording may not fit every later wave. The final collision
  // is recorded separately, and wells, spikes and blasts are all on land.
  if (end && rival.lastHit && rival.runner.mermaid) g.wet=g.transition=false;
  // A submerged player can only see another swimmer, never a runner on land.
  const underwater=Boolean(s.sea?.wet);
  const swimmer=rival.runner.surf || rival.runner.seal || rival.runner.diver || rival.runner.mermaid;
  const hidden=underwater && !(swimmer && g.wet);
  if (status.hidden!==hidden) status.hidden=hidden;
  if (hidden) return;
  const delta=s.meters-(end?rival.meters:g.meters);
  const gap=Math.round(Math.abs(delta));
  const who=rival.runner.name;
  const text=gap ? (delta>0?'我领先':'我落后')+who+' '+gap+'m' : '我和'+who+'并肩';
  if (status.textContent!==text) status.textContent=text;
  // Only stagger overlapping sprites while the displayed gap rounds to zero.
  const x=heroX-delta/metersPerUnit*stepX+unit*.16*Math.max(0,1-2*Math.abs(delta));
  if (s.sea && !underwater && swimmer && (g.wet || g.transition)) {
    return drawSurfaceGhost(ctx,art,rival,view,s,g,x,gap,end);
  }
  let lift=end && !(g.wet && rival.runner.mermaid) ? 0 : g.air;
  if (g.wet && g.transition && rival.runner.mermaid && s.scene==='beach') {
    // Match the live wave: leap out from the top lane, dive to the bottom.
    const p=mermaidPhase(g,s.time);
    lift=(g.tide[2]===3 ? 1.42*(1-p) : 0)+(view.reduceMotion ? 0 : 4*p*(1-p)*1.08);
  }
  const y=floorY-unit*lift;
  const body=(rival.runner.power?view.powerScale:1)*unit;
  const hit=end ? rival.lastHit : g.fallKind;
  if (hit && (end || g.fall)) {
    const at=end?rival.seconds:g.fall[0];
    return drawGhostFall(ctx,art,rival,view,x,body,hit,at,s.time-at,end,gap,s);
  }
  const z=body/160;
  const t=Math.min(s.time,rival.seconds);
  const prefix=spritePrefix(rival.runner,s.scene);
  let name=prefix+'jogger', w=192,h=176;
  // Drive the stride from recorded travel, including the post-fall slowdown.
  let col=end || g.thinking ? 0 : Math.floor(g.meters/metersPerUnit*4.35)%8;
  if (!end && g.air>0 && g.moveIndex>=0) {
    const hold=rival.trace.moves[g.moveIndex][1];
    col=g.moveAge<.32?8:g.moveAge<.55+hold?9:10;
  }
  let row=0,animatedPose;
  if (rival.runner.diver) {
    name='diver';
    w=256;
    col=Math.floor(t*30);
    row=Number(g.wet)+2*Number(end);
    animatedPose={wet:g.wet,jump:!end && g.air>0,dying:end && !completed(rival)};
  } else if (rival.runner.seal) {
    name='seal-faces';
    w=256;
    col=Math.floor(t*30);
    row=Number(end);
    animatedPose=end ? {wet:g.wet,hurt:!completed(rival)} : g;
  } else if (g.wet && rival.runner.mermaid) {
    name='mermaid-swim';w=256;
    [col,row]=mermaidStroke(g,t,end && !completed(rival),s.scene);
  } else if (end && !completed(rival)) {
    row=3;
    col=Math.min(5,Math.floor((s.time-rival.seconds)*8.5));
  } else if (g.wet && rival.runner.surf && art['surf-swim']) {
    name='surf-swim';w=256;col=Math.floor(t*8)%8;
  } else if (g.punch && art[prefix+'punch']) {
    name=prefix+'punch';w=256;h=240;
    col=Math.min(5,Math.floor(g.moveAge/.046));
    row=g.moveIndex%2;
  } else if (g.hovering && art['flight-flight']) {
    name='flight-flight';w=256;col=Math.floor(t*9)%4;
  } else if (g.thinking && art[prefix+'think']) {
    name=prefix+'think';col=0;
  }
  // Only a submerged rival is in the back lane. Scale around the same
  // stroke center so the placement and the replayed depth stay unchanged.
  const pose=swimmer && g.wet ? swimPose(x,y,unit,heroX,pixel,.90) : null;
  const center=pose ? pose[0]+pose[2]/2 : x;
  if (offTrack(ctx,art,rival,view,center,pose ? pose[2]/2 : w*z/2,gap,s)) return;
  const frame=ghostFrame(rival,art,name,col,w,h,row,pose?2:3,animatedPose);
  ctx.save();
  if (!g.wet && !g.pit) {
    const half=body*(.35-.08*g.air);
    ctx.fillStyle='#31567794';
    ctx.fillRect(Math.round(x-half),Math.round(floorY+pixel),Math.round(half*2),4*pixel);
    ctx.fillStyle='#94faff94';
    ctx.fillRect(Math.round(x-half*.8),Math.round(floorY+pixel),Math.round(half*1.6),pixel);
  }
  ctx.globalAlpha=end||g.transition ? .36 : .68;
  if (g.boost) drawBoost(ctx,g.boost,center,pose?pose[1]+pose[3]/2:y-body*.48,
    pose?pose[3]*160/176:body,t,view.reduceMotion);
  if (pose) {
    ctx.drawImage(frame,...pose);
  } else {
    const height=Math.round(h*z), span=Math.round(height*w/h);
    ctx.drawImage(frame,Math.round(x-span/2),Math.round(y-height*(h-8)/h+pixel*2),span,height);
  }
  ctx.restore();
}

// The extended stroke covers about 12% more opaque pixels than a running
// frame. Match the average silhouette area while keeping the torso centered.
const swimScale=.95;
export function swimPose(x,y,unit,heroX,pixel,scale=1) {
  const height=Math.round(unit*176/160*swimScale), width=Math.round(height*256/176);
  // Shift both anchors together on near-square screens, never shrink to fit.
  const center=x+Math.max(0,width/2-heroX-3*width/256+pixel);
  const w=Math.round(width*scale), h=Math.round(height*scale);
  return [Math.round(center-w/2),Math.round(y-unit*.5-h*.5+2*pixel),w,h];
}

// Replace an offscreen runner with a HUD marker. The road is mirrored on
// return legs, but neither the portrait nor the distance should be backwards.
function offTrack(ctx,art,rival,view,x,half,gap,s) {
  const {width,floorY}=view;
  if (x+half>0 && x-half<width) return false;
  const left=s.reverse ? x>0 : x<0;
  const r=Math.round(clamp(Math.min(width,floorY)*.06,15,32));
  const u=Math.max(1.5,Math.round(r/10));
  // Reuse the HUD's safe-area margins and clear extra rows such as hunger
  // and punch charges. Only read layout on first use, rotation or role change.
  let layout=rival.marker;
  if (!layout || layout.width!==width || layout.floorY!==floorY || layout.runner!==s.runner) {
    const hud=document.getElementById('hud')?.getBoundingClientRect();
    layout={width,floorY,runner:s.runner,side:9,bottom:98};
    if (hud?.width) {
      layout.side=Math.max(hud.left,width-hud.right);
      layout.bottom=hud.bottom;
      rival.marker=layout;
    }
  }
  const margin=Math.round(r+8*u+layout.side), cx=left?margin:width-margin;
  const cy=Math.round(Math.max(layout.bottom+10+r,floorY*.405));
  const ink='#161640', glow='#80ffff';
  ctx.save();
  if (s.reverse) {ctx.translate(width,0);ctx.scale(-1,1);}
  ctx.translate(cx,cy);
  ctx.fillStyle='#214479';
  ctx.beginPath();
  ctx.arc(0,0,r,0,2*Math.PI);
  ctx.fill();
  ctx.save();
  ctx.clip();
  const face=art[spritePrefix(rival.runner,s.scene)+'avatar'];
  if (face) ctx.drawImage(face,rival.runner.seal?83:44,rival.runner.seal?19:0,104,104,-r,-r,2*r,2*r);
  ctx.restore();
  ctx.lineWidth=3*u;ctx.strokeStyle=ink;ctx.stroke();
  ctx.lineWidth=u;ctx.strokeStyle=glow;ctx.stroke();
  // Pixel arrow points outwards, independently of the character's pose.
  ctx.save();
  ctx.scale(left?-u:u,u);
  ctx.translate(r/u+1,0);
  ctx.beginPath();
  ctx.moveTo(-1,-2);ctx.lineTo(2,-2);ctx.lineTo(2,-5);
  ctx.lineTo(7,0);ctx.lineTo(2,5);ctx.lineTo(2,2);ctx.lineTo(-1,2);
  ctx.closePath();
  ctx.lineJoin='round';ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.stroke();
  ctx.fillStyle=glow;ctx.fill();
  ctx.restore();
  const label=gap+'m', font=Math.max(14,Math.round(r*.72));
  ctx.font=font+'px Arcade, monospace';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const w=Math.max(r,Math.ceil(ctx.measureText(label).width/2)+6);
  const tx=clamp(cx,5+w,width-5-w)-cx, ty=r-2;
  ctx.fillStyle=ink;
  ctx.fillRect(tx-w,ty+2,w*2,font+2);
  ctx.fillRect(tx-w+2,ty,w*2-4,font+6);
  ctx.fillStyle=glow;
  ctx.fillText(label,tx,ty+font/2+3);
  ctx.restore();
  return true;
}

// In the beach camera the recorded dive is seen from shore. Keep the swimmer
// between the horizon (0.573 of floorY) and the moving surf (0.865).
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,p)=>a+(b-a)*p;
function mermaidPhase(g,t) {
  const phase=clamp((t-g.tide[0])/breakerTime);
  return g.tide[2]===2 ? 1-phase : phase;
}
function mermaidStroke(g,t,hurt,scene) {
  if (g.transition && scene==='beach') {
    return [Math.min(7,Math.floor(mermaidPhase(g,t)*16)),3];
  }
  if (g.thinking && !hurt) {
    const age=g.dreamAge;
    return [age>=2.25 ? Math.min(7,5+Math.floor((age-2.25+1e-7)/.15)) : Math.floor(t*8)%5,2];
  }
  return [Math.floor(t*8)%8,hurt?1:0];
}
function drawSurfaceGhost(ctx,art,rival,view,s,g,roadX,gap,end) {
  const {unit,width,floorY,pixel,reduceMotion}=view;
  const t=Math.min(s.time,rival.seconds);
  // The mermaid starts offshore, and can pause there to dream of the
  // prince. With no tide event she stays in the far lane, without a splash.
  const [start,finish,kind]=g.tide ?? [0,0,2];
  const entering=kind===2, duration=rival.runner.mermaid && g.tide ? breakerTime : finish-start, elapsed=t-start;
  const phase=duration ? clamp(elapsed/duration) : 1;
  const p=rival.runner.mermaid ? phase : entering ? clamp(phase/.67) : clamp((phase-.16)/.79);
  const depth=rival.runner.mermaid ? (entering?p:1-p) : entering?p*(2-p):1-p*p;
  // Project the actual road coordinate towards the horizon. The far lane
  // still moves with the recorded gap and can leave either side of the view.
  const lane=.26, horizon=.573;
  // Less headroom in landscape places the far lane beside a raised dumbbell.
  const vanishingX=width*(width>floorY*1.36 ? .60 : .74);
  const x=mix(roadX,vanishingX,depth*(1-lane));
  const size=unit*mix(1,.64*swimScale,depth);
  const stroke=rival.runner.mermaid ? g.wet : depth>.71;
  if (offTrack(ctx,art,rival,view,x,size*(stroke ? .8 : .6),gap,s)) return;
  const clock=reduceMotion?t*.35:t;
  const surfaceY=floorY*mix(horizon,1,lane)+size*.025*Math.sin(clock*4.3);
  const leap=4*p*(1-p)*unit*(reduceMotion ? .24 : .73);
  const y=mix(floorY-unit*.5+pixel*2,surfaceY-size*.094,depth)-leap;
  const col=stroke ? Math.floor(t*9)%8 : p<.28?8:p<.63?9:10;
  let frame;
  if (rival.runner.diver) {
    frame=ghostFrame(rival,art,'diver-surface',Math.floor(t*30),256,176,Number(stroke),3,{wet:stroke,jump:true});
  } else if (rival.runner.seal) {
    frame=ghostFrame(rival,art,'seal-surface',Math.floor(t*30),256,176,Number(stroke),3,{wet:stroke,jump:p});
  } else if (rival.runner.mermaid && stroke) {
    const [index,row]=mermaidStroke(g,t,end && !completed(rival),s.scene);
    frame=ghostFrame(rival,art,'mermaid-swim',index,256,176,row);
  } else frame=ghostFrame(rival,art,stroke?'surf-swim':rival.runner.prefix+'jogger',col,stroke?256:192,176);
  const z=size/160, w=Math.round(frame.width*z), h=Math.round(176*z);
  const left=Math.round(x-w/2), top=Math.round(y-h/2);
  const impact=(phase-(entering ? .61 : .11))*duration;
  const burst=impact>=0 && impact<.73 ? Math.sin(Math.PI*impact/.73) : 0;
  const foam=Math.max(burst,clamp((depth-.82)/.18));
  ctx.save();
  if (foam) {
    ctx.fillStyle='#026c9bb3';
    ctx.fillRect(x-size*.84,surfaceY-size*.035,size*1.64,size*.07);
  }
  ctx.globalAlpha=end ? .35 : .82;
  if (g.boost) drawBoost(ctx,g.boost,x,y,size,t,reduceMotion);
  if (stroke) {
    // Clip at the chest, leaving a faint refracted silhouette below the foam.
    const visible=clamp(Math.round(surfaceY)-top,1,h);
    const cut=frame.height*visible/h;
    ctx.drawImage(frame,0,0,frame.width,cut,left,top,w,visible);
    if (visible<h) {
      ctx.globalAlpha=.13;
      ctx.drawImage(frame,0,cut,frame.width,frame.height-cut,left-2,top+visible,w,h-visible);
    }
  } else ctx.drawImage(frame,left,top,w,h);
  if (foam) drawWake(ctx,x,surfaceY,size,clock,foam,burst,reduceMotion);
  ctx.restore();
}

// A short, broken white crest, trailing foam and ballistic spray at both
// contacts with the water. All animation follows the pausable run clock.
function drawWake(ctx,x,y,size,t,foam,burst,reduced) {
  ctx.translate(Math.round(x),Math.round(y));
  const u=size/64;
  const dot=(a,b,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(a*u),Math.round(b*u),Math.max(1,Math.ceil(w*u)),Math.max(1,Math.ceil(h*u)));
  };
  ctx.globalAlpha=foam;
  for (let j=-31;j<=25;j++) {
    const k=j*2, wave=t*10+j*.66;
    const crest=(1-Math.abs(j)/32)*(2+1.4*Math.sin(wave)+1.5*Math.cos(wave*.6));
    const h=Math.max(0,crest)+burst*Math.max(0,11-Math.abs(Math.abs(k)-39));
    dot(k,-h,2,h+4,'#068ac3');
    dot(k,-h,2,h+2,'#45e4ec');
    if (j%4 || Math.sin(wave)>.1) dot(k,-h-1,2,2,'#f2ffff');
    if (j%3===0) dot(k-5,5+Math.sin(wave),3,1,'#cbfffb');
  }
  for (let j=0;j<(reduced?9:31);j++) {
    const phase=(t*(1.3+j%5*.14)+j*.687)%1;
    const dir=j%2?1:-1;
    const reach=dir*(23+j%14+phase*(10+15*burst))-phase*8;
    const rise=4*phase*(1-phase)*(4+j%7+burst*(8+j%17));
    dot(reach,-rise-1,1+j%3,1+j%3,j%3?'#ffffff':'#91ffff');
  }
}

// Reuse the original falling, seated and recoil poses. Only clip the sprite
// below the road on a fall. The recovery pose has the normal body scale.
function drawGhostFall(ctx,art,rival,view,rawX,body,hit,at,age,terminal,gap,s) {
  const {floorY,unit,pixel,shoreRows,sinkTime,respawnAt,reduceMotion,panStart,stopTime}=view;
  const runner=rival.runner, well=hit==='well', spike=hit==='spike';
  const k=body/160, w=Math.round(192*k), h=Math.round(176*k);
  const air=sampleGhost(rival.trace,Math.max(0,at-1/120)).air;
  if (hit==='hurdle') {
    const pose=hurdlePose(age,air), x=rawX-unit*pose.back;
    if (offTrack(ctx,art,rival,view,x,w/2,gap,s)) return;
    const sheet=!pose.seated ? runner.prefix+'jogger' :
      runner.surf?'surf-sit':runner.power?'shore-hurt':runner.prefix+'cry';
    const row=sheet==='shore-hurt'?shoreRows.indexOf(runner.id):pose.row;
    const frame=ghostFrame(rival,art,sheet,pose.frame,192,176,row);
    ctx.save();
    ctx.globalAlpha=.76;
    ctx.fillStyle='#38517294';
    ctx.fillRect(x-body*.4,floorY+pixel,body*.8,pixel*4);
    ctx.translate(Math.round(x),Math.round(floorY-unit*pose.lift-body*.5));
    if (!reduceMotion) ctx.rotate(pose.angle);
    ctx.drawImage(frame,-w/2,-h/2,w,h);
    ctx.restore();
    return;
  }
  const seatedAt=well?respawnAt:spike ? .53 : .57;
  // Set the runner down on the far side of the opening, as on the live track.
  const pan=clamp((age-panStart)/(stopTime-panStart));
  const offset=well && age>=seatedAt ? 1.16*unit*(1-pan*pan*(3-2*pan)) : 0;
  const x=rawX+offset;
  if (offTrack(ctx,art,rival,view,x,w/2,gap,s)) return;
  ctx.save();
  ctx.translate(Math.round(x),floorY);
  ctx.globalAlpha=terminal ? .48 : .76;
  if (well && age<respawnAt) {
    // A cyan ripple marks the replay's impact, without placing a second hazard.
    ctx.fillStyle='#49e2ff';
    ctx.fillRect(-body*.32,0,body*.64,2*pixel);
    if (age<sinkTime) {
      const phase=age/sinkTime;
      const frame=runner.tokyo?ghostFrame(rival,art,'bao-fall',0,192,176):
        ghostFrame(rival,art,runner.prefix+'jogger',1,192,176,3);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w,-h*3,2*w,h*3+pixel);
      ctx.clip();
      const drop=(1.22+air)*phase*phase-air;
      ctx.drawImage(frame,-w/2,-168*k+body*drop,w,h);
      ctx.restore();
    }
  } else if (!well && age<seatedAt) {
    const phase=age/seatedAt;
    const frame=ghostFrame(rival,art,spritePrefix(runner,s.scene)+'jogger',9,192,176,2);
    ctx.save();
    ctx.translate(0,-body*(.5+air*(1-phase)+3.6*phase*(1-phase)));
    if (!reduceMotion) ctx.rotate(-.54*Math.sin(phase*Math.PI));
    ctx.drawImage(frame,-w/2,-h/2,w,h);
    ctx.restore();
  } else if (!terminal || !well) {
    const sheet=spike ? shoreSheet(runner,s.scene) :
      runner.surf?'surf-sit':runner.power?'shore-hurt':runner.prefix+'cry';
    const row=sheet==='shore-hurt'?shoreRows.indexOf(runner.id):0;
    const seated=age-seatedAt;
    const frame=ghostFrame(rival,art,sheet,Math.floor(seated*6)%4,192,176,row);
    const rise=well?body*.12*clamp(1-seated/.16):0;
    ctx.fillStyle='#38517294';
    ctx.fillRect(-body*.4,pixel,body*.8,pixel*4);
    ctx.drawImage(frame,-w/2,-168*k+pixel*2-rise,w,h);
    if (seated<.38 && !reduceMotion) {
      ctx.fillStyle='#acffff';
      for (let i=0;i<7;i++) {
        const a=i/7*Math.PI*2, r=body*(.4+.66*seated);
        ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r-body*.42,2*pixel,2*pixel);
      }
    }
  }
  if (well && runner.tokyo && age<stopTime) {
    const fly=clamp(age/.79), comeBack=clamp((age-1.67)/.28);
    ctx.translate(body*.62*fly*(1-comeBack)+(age<seatedAt?1.16*unit*fly:0),-body*(.1+.8*comeBack+(1-fly)*(.74+air+fly*2.25)));
    if (!reduceMotion) ctx.rotate(Math.PI*2*fly);
    ctx.drawImage(art['bao-hat'],-96*k,-30*k,w,h);
  }
  ctx.restore();
}
