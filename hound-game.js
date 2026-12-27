// Distances to obstacles are expressed in seconds of full-speed running.
// The ground and the hazard queue advance on the same (recoverable) clock.
export const houndLimit=60;
export const jumpSeconds=.86, leapSeconds=.46, rollSeconds=.88, pivotSeconds=.94;
export const chargeStart=.22, fullCharge=.58, biteRange=3.2;
const types=['barrier','chicken','crowd'];
const quiet=()=>{};
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
export function newHound(seed=0) {
  return {version:1,seed:seed>>>0,time:0,result:'',done:false,after:0,
    road:0,at:2.55,index:0,gap:7.45,close:0,escape:0,turn:0,turned:false,
    mode:'run',age:0,held:false,charge:0,launch:0,hit:false,feedback:'',
    flash:0,jumps:0,pounces:0,misses:0,cleared:0,bumps:0,snacks:0};
}
function random(s) {
  let a=Math.imul(s.seed^Math.imul(s.index+1,0x9e3779b9),0x21f0aaad);
  a=Math.imul(a^(a>>>16),0x735a2d97);
  return ((a^(a>>>15))>>>0)/4294967296;
}
export const houndSpacing=s=>(s.index===3?4.05:s.index>3?3.32:2.82)+random(s)*.58;
export function houndHazard(s) {
  if (s.index<3) return types[s.index];
  return types[Math.floor(random(s)*3)];
}
export function jumpHeight(age) {
  const p=clamp(age/jumpSeconds,0,1);
  return 4*p*(1-p)*1.18;
}
// Allow two reactions (press and release) before recommending a charge.
// A held button can still commit a catch until Chen reaches his next jump.
export const houndNear=s=>s.gap<=biteRange && !s.turn &&
  s.at-s.road>1.25+fullCharge-s.charge+(s.held?0:.8);
export const houndReady=s=>s.mode==='run' && s.held && s.charge>=fullCharge && houndNear(s);
function action(s,mode) {
  s.mode=mode;s.age=0;
}
function flash(s,text,duration=.65) {
  s.feedback=text;s.flash=duration;
}
export function pressHound(s) {
  if (s.result || s.held || s.mode!=='run') return;
  s.held=true;
  s.charge=0;
}
export function cancelHound(s) {
  s.held=false;
  s.charge=0;
}
export function releaseHound(s,cue=quiet) {
  if (s.result || !s.held) return;
  if (s.charge<chargeStart) {
    action(s,'jump');
    s.jumps++;
    cue('jump');
  } else {
    s.hit=houndReady(s);
    s.launch=Math.min(1,s.charge/fullCharge);
    action(s,'fly');
    s.pounces++;
    cue('pounce');
  }
  cancelHound(s);
}
function finish(s,result,cue) {
  cancelHound(s);
  s.result=result;
  cue(result==='win'?'bite':'loss');
}
function meet(s,cue) {
  const kind=houndHazard(s);
  const height=s.mode==='jump'?jumpHeight(s.age):0;
  const obstacle=kind==='crowd'?.68:kind==='chicken'?.28:.43;
  if (height>=obstacle) {
    s.cleared++;
    s.close=.48;
    flash(s,'追上去！',.48);
    cue('clear');
  } else {
    const food=kind==='chicken';
    cancelHound(s);
    s.close=0;
    s.escape=.86;
    s.turned=false;
    if (food) s.snacks++;
    else s.bumps++;
    if (s.mode!=='fly' && s.mode!=='roll') action(s,food?'eat':'bump');
    flash(s,food?'真香！':kind==='crowd'?'挤不动！':'撞上啦！',.82);
    cue(food?'eat':'hit');
  }
  s.index++;
  s.at+=houndSpacing(s);
}
// Only a correctly timed release commits the catch. A dodge, a jump or an
// incoming barrier always has a visible warning before the release window.
export function stepHound(s,dt,cue=quiet) {
  if (s.done) return;
  if (s.result) {
    s.after=Math.min(1.48,s.after+dt);
    if (s.after>=1.48) s.done=true;
    return;
  }
  s.time=Math.min(houndLimit,s.time+dt);
  s.age+=dt;
  s.flash=Math.max(0,s.flash-dt);
  const previous=s.road,ready=houndReady(s);
  const recovering=s.mode==='roll'||s.mode==='bump'||s.mode==='eat';
  s.road+=dt*(recovering?.18:1);
  if (s.held) s.charge=Math.min(fullCharge,s.charge+dt);
  if (s.mode==='fly' && s.age+1e-9>=leapSeconds) {
    if (s.hit) return finish(s,'win',cue);
    s.misses++;
    s.escape=1.05;
    s.close=0;
    s.turned=false;
    action(s,'roll');
    flash(s,s.launch<1?'没蓄满！':'扑空了！',rollSeconds);
    cue('miss');
  } else if ((s.mode==='jump' && s.age>=jumpSeconds) || (s.mode==='roll' && s.age>=rollSeconds) ||
      (s.mode==='bump' && s.age>=.75) || (s.mode==='eat' && s.age>=.95)) action(s,'run');

  // Gaining ground after clearing a hazard is a short dash, not a teleport.
  // Keep the lead bounded so a bad run can still turn around.
  if (s.mode!=='fly') {
    s.gap=clamp(s.gap+dt*(s.escape?1.48:s.close?-2.28:-.218),1.15,8.2);
    s.close=Math.max(0,s.close-dt);
    s.escape=Math.max(0,s.escape-dt);
    if (s.turn>0) s.turn=Math.max(0,s.turn-dt);
    else if (!s.turned && s.gap<=biteRange+.12 && !recovering && !s.escape) {
      s.turn=pivotSeconds;
      s.turned=true;
      cue('bark');
    }
  } else if (s.turn) s.turn=Math.max(0,s.turn-dt);
  if (previous<s.at && s.road>=s.at) meet(s,cue);
  if (!ready && houndReady(s)) cue('double');
  if (s.time+1e-9>=houndLimit) {
    s.time=houndLimit;
    finish(s,'loss',cue);
  }
}

// Checkpoint validation is intentionally independent of the drawing code.
export function validHound(s) {
  const between=(n,lo,hi)=>Number.isFinite(n) && n>=lo && n<=hi;
  const count=n=>Number.isInteger(n) && between(n,0,100);
  return !!s && s.version===1 && Number.isInteger(s.seed) && between(s.seed,0,0xffffffff) &&
    s.result==='' && s.done===false && s.after===0 && between(s.time,0,houndLimit) && s.time<houndLimit &&
    between(s.road,0,s.time) && between(s.at,2.55,houndLimit+4.64) && between(s.at-s.road,0,4.64) && s.at>s.road &&
    between(s.gap,1.15,8.2) && between(s.close,0,.48) && between(s.escape,0,1.05) &&
    between(s.turn,0,pivotSeconds) && between(s.charge,0,fullCharge) && between(s.launch,0,1) &&
    [s.held,s.turned,s.hit].every(v=>typeof v==='boolean') && (!s.held || s.mode==='run') &&
    (s.held || !s.charge) && (!s.hit || s.mode==='fly' && s.launch===1) &&
    ['run','jump','fly','roll','bump','eat'].includes(s.mode) && between(s.age,0,s.time) &&
    typeof s.feedback==='string' && s.feedback.length<16 && between(s.flash,0,rollSeconds) &&
    [s.index,s.jumps,s.pounces,s.misses,s.cleared,s.bumps,s.snacks].every(count) &&
    s.cleared+s.bumps+s.snacks===s.index && s.misses+Number(s.mode==='fly')===s.pounces;
}
