import {drinks,legacyDrinks,boostExtra} from './drinks.js?v=night32';
import {sceneCut} from './surf.js?v=night79';

// Record only changes in pace, actual actions, and in-water height. Coordinates
// use the 120 Hz game clock, never wall time or the report's scaled duration.
const hz=120, version=1, jump=.88, peak=1.42;
const clamp=(v,low,high)=>Math.max(low,Math.min(high,v));
const rates=[120,60,30,20,15,10,8,5];
// Extra stop codes are wire-only. Both the live and decoded stop arrays
// continue to use kind 1 for every fall, with an optional subtype.
const durations=[360,234,168,168,234,234,234], maxStops=2048;
const maxBoosts=512, legacyPeak=legacyDrinks.energy.extra;
const falls=[null,'well',null,null,'spike','blast','hurdle'];
const valid=n=>Number.isFinite(n) && n>=0;
const check=ok=>{if(!ok) throw new Error('Invalid ghost trace');};

// Online line fitting: keep the slopes consistent with every sample since
// the last corner. The common constant-pace case needs no per-frame storage.
function corner(g,t,m,stop) {
  const path=g.path, a=path[path.length-1];
  const dt=t-a[0], slope=(m-a[1])/dt;
  if (g.tick>a[0] && (stop!==g.still || g.boostEdge || slope<g.lo || slope>g.hi)) {
    path.push([g.tick,g.m]);
    g.lo=-1e9;g.hi=1e9;
    if (path.length>512) {
      g.path=path.filter((_,i)=>!(i%2));
      g.tol=Math.min(3,g.tol*2);
    }
  }
  const b=g.path[g.path.length-1], span=t-b[0];
  g.lo=Math.max(g.lo,(m-b[1]-g.tol)/span);
  g.hi=Math.min(g.hi,(m-b[1]+g.tol)/span);
}

// Validate checkpoint data once on restore, outside the animation loop.
export function validTrace(s) {
  const g=s?.trace;
  if (!g || g.version!==version || g.tick!==Math.round(s.time*hz) || g.m!==s.meters ||
      !valid(g.m) || !Number.isSafeInteger(g.tick) || g.tick<0 ||
      ![g.lo,g.hi,g.leap].every(Number.isFinite) || g.lo>g.hi ||
      !valid(g.tol) || g.tol>3 || typeof g.power!=='boolean' || typeof g.still!=='boolean' ||
      ![g.seen,g.stride,g.waterStep].every(v=>Number.isSafeInteger(v) && v>=0) || !g.stride || !g.waterStep) return false;
  const tick=t=>Number.isInteger(t) && t>=0 && t<=g.tick;
  const ordered=(list,max,len,check,maxLen=len)=>Array.isArray(list) && list.length<=max &&
    list.every((a,i)=>Array.isArray(a) && a.length>=len && a.length<=maxLen && tick(a[0]) &&
       (!i || a[0]>list[i-1][0]) && check(a,i));
  return ordered(g.path,512,2,([t,m],i)=>valid(m) && m<=g.m &&
           (i?m>=g.path[i-1][1]:t===0 && m===0)) && g.path.length>0 &&
    (s.runner?.seal ? ordered(g.actions,1024,3,([,span,height])=>
      [span,height].every(v=>Number.isInteger(v) && v>0 && v<=255)) :
      ordered(g.actions,1024,2,([t,hold])=>tick(hold) && hold+t<=g.tick)) &&
    ordered(g.water,768,2,([,y])=>Number.isInteger(y) && y>=0 && y<=255) &&
    (g.boosts===undefined || ordered(g.boosts,maxBoosts,4,([start,end,kind,from],i)=>
      (kind==='sport' || kind==='energy') && s.course[kind]===true && valid(from) &&
      (s.course.legacyDrinks ? from<=legacyPeak : from===0) &&
      Number.isSafeInteger(end) && end>start && end<=g.tick+1 && (!i || start>=g.boosts[i-1][1]))) &&
    ordered(g.stops,maxStops,3,([start,end,kind,type],i)=>tick(end) && end>start &&
      (!i || start>=g.stops[i-1][1]) && [0,1,2,3].includes(kind) &&
      (g.stops[i].length===3 || kind===1 && (type==='spike' || type==='blast' ||
        type==='hurdle' && s.course.hurdles===true)),4) &&
    (g.capped===undefined || g.capped===true && g.stops.length===maxStops) &&
    (!g.still || g.capped || g.stops.at(-1)?.[1]===g.tick);
}

export function recordGhost(s) {
  if (s.traceUnavailable) return;
  const t=Math.round(s.time*hz), m=s.meters;
  if (!valid(t) || !valid(m)) return;
  let g=s.trace;
  if (g?.version!==version || !Array.isArray(g.path) || !g.path.length ||
      !Array.isArray(g.actions) || !Array.isArray(g.stops) || !Array.isArray(g.water)) {
    g=s.trace={version,tick:0,m:0,path:[[0,0]],lo:-1e9,hi:1e9,tol:.04,still:false,
      stops:[],actions:[],water:[],stride:1,seen:0,leap:-1,waterStep:6,power:!!s.runner?.power};
  }
  if (t<=g.tick || m<g.m) return;
  const still=m===g.m;
  corner(g,t,m,still);
  // The replay clock speeds up with a drink, but a seal already in the
  // air keeps the velocity chosen at takeoff. Anchor both drink edges.
  if (s.runner?.seal) {
    g.boostEdge=g.boostKind!==s.boost?.kind;
    g.boostKind=s.boost?.kind;
  }
  // A pickup occurs after movement. The next tick is the first accelerated
  // step. Record actual cutoffs, including an interrupted or replaced drink.
  if (s.boost) {
    const list=g.boosts??=[], last=list.at(-1), b=s.boost;
    // With constant boosts, contiguous renewals have no new acceleration
    // curve. Store one continuous interval and keep more room for actions.
    if (last && last[1]===t && last[2]===b.kind && (!s.course?.legacyDrinks || b.elapsed>0 || still)) last[1]=t+1;
    else if (list.length<maxBoosts) list.push([t,t+1,b.kind,b.from]);
  }
  if (still && !g.capped) {
    // Duration is measured, including the final stationary tick when the game
    // has already cleared pit/transition/thinking. 0 thought, 1 fall, 2/3 tide.
    const kind=s.sea?.transition ? (s.sea.entering?2:3) : s.pit>0?1:0;
    const last=g.stops[g.stops.length-1];
    // The seal may stay still after the recovery or exit wave has ended.
    // Include the final cleared tick of the animation, then begin a new wait.
    const waiting=s.runner?.seal && !kind && last?.[2] && g.tick-last[0]>=durations[last[2]];
    if (!g.still || kind && kind!==last[2] || waiting) {
      if (g.stops.length===maxStops) g.capped=true;
      else {
        const stop=[g.tick,t,kind];
        if (kind===1) {
          if (s.fall?.hurdle) stop.push('hurdle');
          else if (s.fall?.spike || s.fall?.blast) stop.push(s.fall.spike?'spike':'blast');
        }
        g.stops.push(stop);
      }
    } else last[1]=t;
  }
  const wet=!!s.sea?.wet, leap=wet || s.pit>0 ? -1 : s.leap;
  const punching=g.power && s.punch && (s.punches!==g.punches || !g.punching);
  if (punching || (!g.power && leap>=0 && (g.leap<0 || leap<g.leap-1e-6))) {
    const start=Math.max(0,t-Math.round(hz*(punching?s.punch.age:leap)));
    g.keep=g.seen++%g.stride===0;
    if (g.keep) {
      // A new pickup can change pace during flight. Keep the duration
      // chosen at takeoff, even if a hazard or finish cuts the jump short.
      g.actions.push(s.runner?.seal ?
        [start,Math.round(hz*s.seal.duration),Math.round(100*s.seal.peak)] : [start,0]);
      if (g.actions.length>1024) {
        g.actions=g.actions.filter((_,i)=>!(i%2));
        g.stride*=2;
      }
    }
  }
  if (s.hovering && g.keep && g.actions.length) {
    const action=g.actions[g.actions.length-1];
    action[1]=Math.max(0,t-action[0]-Math.round(hz*jump/2));
  }
  if (wet && !s.sea.transition && (!g.water.length || t-g.water[g.water.length-1][0]>=g.waterStep)) {
    const y=Math.round(clamp(s.air,0,peak)*255/peak);
    const w=g.water, n=w.length;
    if (n>1 && y===w[n-1][1] && y===w[n-2][1] && t-w[n-1][0]<=g.waterStep) w[n-1][0]=t;
    else w.push([t,y]);
    if (w.length>768) {
      g.water=w.filter((_,i)=>!(i%2));
      g.waterStep*=2;
    }
  }
  g.tick=t;g.m=m;g.still=still;g.leap=leap;
  g.punching=!!s.punch;g.punches=s.punches;
}

// Select measured corners with the largest interpolation error first.
function simplify(points,count,tolerance) {
  if (count<=0 || points.length<3) return [];
  const kept=[0,points.length-1];
  while (kept.length<count+2) {
    let error=tolerance, index=-1, insert=0;
    for (let i=1;i<kept.length;i++) {
      const lo=kept[i-1],hi=kept[i],a=points[lo],b=points[hi];
      const slope=(b[1]-a[1])/(b[0]-a[0]);
      for (let j=lo+1;j<hi;j++) {
        const p=points[j], e=Math.abs(p[1]-a[1]-(p[0]-a[0])*slope);
        if (e>error) {error=e;index=j;insert=i;}
      }
    }
    if (index<0) break;
    kept.splice(insert,0,index);
  }
  return kept.slice(1,-1).map(i=>points[i]);
}

function put(out,n) {
  while (n>=128) {out.push(128+n%128);n=Math.floor(n/128);}
  out.push(n);
}

// Jump/punch starts are usually close to the same interval. Subtract the
// shortest gap and bit-pack the remainders, escaping long gaps as needed.
// If a very long run cannot fit, keep a subset of real actions, never a loop.
function actions(out,list,power,capacity) {
  const seal=list[0]?.length===3;
  for (let stride=1;list.length && stride<=list.length && capacity>=4;stride*=2) {
    const selected=stride===1?list:list.filter((_,i)=>i%stride===0);
    for (let rate=0;rate<rates.length;rate++) {
      const ticks=selected.map(a=>Math.round(a[0]*rates[rate]/hz));
      const gaps=ticks.slice(1).map((t,i)=>t-ticks[i]);
      const min=gaps.length?Math.min(...gaps):0;
      if (gaps.length && min<=0) continue;
      const header=[(power?128:0)|(rate<<3)];
      put(header,ticks.length);put(header,ticks[0]);put(header,min);
      // Punch and hover used to be mutually exclusive. Their combined
      // flag stores the two measured arc parameters per seal takeoff.
      if (seal) {
        header[0]|=192;
        // A series of full charges at the same pace needs just one arc.
        const [,span,height]=selected[0];
        if (selected.length>1 && selected.every(a=>a[1]===span && a[2]===height))
          header.push(0,span,height);
        else for (const [,d,h] of selected) header.push(d,h);
      } else {
        const holds=selected.flatMap(([_,duration],i)=>duration?[[i,duration]]:[]);
        if (holds.length) {
          header[0]|=64;put(header,holds.length);
          for (const [i,d] of holds) {put(header,i);put(header,d);}
        }
      }
      if (header.length>capacity) continue;
      let width=1, bits=Infinity;
      for (let w=1;w<=8;w++) {
        let cost=0;
        for (const gap of gaps) cost+=w*(1+Math.floor((gap-min)/((1<<w)-1)));
        if (cost<bits) {width=w;bits=cost;}
      }
      if (header.length+Math.ceil(bits/8)>capacity) continue;
      header[0]|=width-1;
      out.push(...header);
      let word=0,used=0;
      const mask=(1<<width)-1;
      for (const gap of gaps) {
        let d=gap-min;
        do {
          word|=Math.min(mask,d)<<used;
          used+=width;
          if(used>=8){out.push(word&255);word>>>=8;used-=8;}
          d-=mask;
        } while (d>=0);
      }
      if (used) out.push(word);
      return;
    }
  }
}

// In v2 the fifth header byte extends the stop count. Repeats use a varint
// and tide gaps are signed differences from their nominal durations. Every
// gap still comes from the recording, including changes after a slowdown.
function stopBytes(patterns,limit,extended,capped) {
  const out=extended ? [2,0,0,0,0] : [version,0,0,0];
  const room=extended ? limit-Math.min(36,limit*.23) : 4+(limit-4)*.77;
  const repeats=i=>i>=2 && patterns[i].every((v,j)=>v===patterns[i-2][j]);
  let i=0;
  while (i<patterns.length) {
    let [gap,d,kind]=patterns[i],end=i+1;
    const bytes=[];
    if (repeats(i)) {
      while (end<patterns.length && repeats(end)) end++;
      bytes.push(0);
      if (extended) put(bytes,end-i);
      else bytes.push(end-i);
    } else {
      if (extended && (kind===2 || kind===3)) {
        const delta=gap-(kind===2?1800:1440);
        gap=delta<0?-2*delta-1:2*delta;
      }
      const flag=extended?8:4;
      put(bytes,1+gap*flag*2+kind+(d===durations[kind]?0:flag));
      if (d!==durations[kind]) put(bytes,d);
    }
    if (out.length+bytes.length>(!extended && !bytes[0]?limit:room)) break;
    out.push(...bytes);
    i=end;
  }
  if (i<patterns.length && !extended && limit>=5) return stopBytes(patterns,limit,true,capped);
  // Never leave a swimmer submerged indefinitely by cutting off the exit.
  // Preserve the final entry if the run genuinely ended in the water.
  if ((i<patterns.length || capped) && patterns[i-1]?.[2]===2)
    return stopBytes(patterns.slice(0,i-1),limit,extended,false);
  out[1]=i&255;
  if (extended) out[4]=i>>8;
  return out;
}

// Waves normally alternate between shore and reef. Each full drink shortens
// one leg by 108 or 105 ticks. Keep measured deviations, including partial
// boosts, without spending two or three bytes on every turn of a long swim.
const waveSavings=[0,108,105];
function waveBytes(patterns,limit) {
  const n=patterns.length;
  if (!n || n>255 || !patterns.some(p=>p[2]===2)) return null;
  const out=[4,n,0,0,...new Uint8Array(Math.ceil(n/4))];
  let next=2;
  for (let i=0;i<n;i++) {
    const [gap,d,kind]=patterns[i];
    const delta=(kind===2?1800:1440)-gap;
    const regular=kind===next && d===durations[kind] && delta>=0 && delta<255;
    const index=regular?waveSavings.indexOf(delta):-1;
    out[4+(i>>2)]|=(index<0?3:index)<<((i%4)*2);
    if (!regular) {
      // Falls and early cutoffs are interleaved with the same wave sequence.
      out.push(255);
      put(out,gap*8+kind);
      put(out,d);
    } else if (index<0) out.push(delta);
    if (kind===2 || kind===3) next=5-kind;
  }
  return out.length<=limit-24 ? out : null;
}

// Prefix 3 stores the eased boosts used before night32. Prefix 6 marks
// constant speed. Full drinks take two bytes. For interrupted boosts use
// 1 | gap (12 bits) | duration high (2) | kind (1) | duration low (8).
// Both versions reserve 0xffff for arbitrary gaps and durations.
const eased=3,instant=6;
function packBoosts(g,limit,legacy) {
  const prefix=[legacy?eased:instant,0], boosts=[];
  let prev=0;
  for (const [start,end,kind,from] of g.boosts??[]) {
    const d=Math.min(end,g.tick)-start;
    if (d<=0 || boosts.length===255) break;
    const carry=legacy ? Math.round(from/legacyPeak*255) : 0;
    const gap=start-prev, gold=Number(kind==='energy');
    const pause=d-drinks[kind].seconds*hz;
    const bytes=[];
    if (!carry && gap<(legacy?16383:8192) && (pause===0 || pause===durations[2])) {
      const word=gap*4+gold+(pause?2:0);
      bytes.push(word>>8,word&255);
    } else if (!legacy && gap<4095 && d<1024) {
      const word=0x8000 | gap<<3 | (d>>8)<<1 | gold;
      bytes.push(word>>8,word&255,d&255);
    } else {
      bytes.push(255,255);
      put(bytes,gap*2+gold);
      put(bytes,d*2+Number(carry>0));
      if (carry) bytes.push(carry);
    }
    if (prefix.length+bytes.length>limit) break;
    prefix.push(...bytes);
    prev=start+d;
    boosts.push([start/hz,prev/hz,kind,carry/255*legacyPeak]);
  }
  prefix[1]=boosts.length;
  return {prefix:boosts.length?prefix:[],boosts};
}

// Measure movement on a clock that advances faster during a boost. At a
// steady base pace the entire acceleration curve then needs no extra corners.
// Integrate the same pre-step multiplier as advanceRun. The initial carry
// enters linearly, so two small prefix sums per kind cover every pickup.
const curves=new Map();
function extraTime([,,kind,from,,,,extra],elapsed) {
  if (extra!==undefined) return elapsed*extra;
  if (!curves.has(kind)) {
    const curve=[0,legacyPeak].map(initial=>{
      const sums=[0];
      for (let i=0;i<legacyDrinks[kind].seconds*hz;i++)
        sums.push(sums[i]+boostExtra({kind,elapsed:i/hz,from:initial},legacyDrinks)/hz);
      return sums;
    });
    curves.set(kind,curve);
  }
  const [base,full]=curves.get(kind);
  const x=clamp(elapsed*hz,0,base.length-1), i=Math.min(Math.floor(x),base.length-2);
  const sum=a=>a[i]+(a[i+1]-a[i])*(x-i);
  const plain=sum(base);
  return plain+(sum(full)-plain)*from/legacyPeak;
}
function movingClock(stop,t) {
  return stop?t-stop[3]+Math.max(0,stop[1]-t):t;
}
function prepareBoosts(boosts,stops,legacy) {
  const clock=t=>movingClock(stops[prior(stops,t)],t);
  let extra=0;
  for (const b of boosts) {
    const start=clock(b[0]);
    if (!legacy) b[7]=drinks[b[2]].extra;
    b[4]=start;
    b[5]=extra;
    b[6]=extra+=extraTime(b,clock(b[1])-start);
  }
  return extra;
}
function paceClock(boost,t,clock) {
  if (!boost) return clock;
  return clock+(t>=boost[1]?boost[6]:boost[5]+extraTime(boost,clock-boost[4]));
}

// Movement v5 uses the existing stop and drink times to reconstruct the
// ten seconds at 75% pace after each hurdle. No extra per-hit corners.
function hurdlePath(stops,boosts,T,M) {
  const path=[[0,0]];
  function add(t,rate) {
    const x=paceClock(boosts[prior(boosts,t)],t,movingClock(stops[prior(stops,t)],t));
    const [a,b]=path.at(-1);
    if (x>a) path.push([x,b+(x-a)*rate]);
  }
  for (let i=0;i<stops.length;i++) {
    add(stops[i][0],1);
    add(Math.min(stops[i][1]+10,stops[i+1]?.[0]??T),.75);
  }
  add(T,1);
  const scale=M/path.at(-1)[1];
  for (const point of path) point[1]*=scale;
  return path;
}

export function encodeGhost(s,budget=260) {
  recordGhost(s);
  const g=s.trace,T=s.time,M=s.meters;
  let limit=Math.min(2048,Math.floor(budget));
  if (!g || !valid(T) || !valid(M) || T<=0 || !valid(limit) || limit<4) return new Uint8Array();
  // Many short charges could otherwise crowd every later dive out of a
  // long invitation. Preserve waves and falls first. Omitted waits are
  // still part of the measured distance curve.
  function packStops(events) {
    const patterns=events.map(([start,end,kind,type],i)=>[
      start-(i?events[i-1][1]:0),end-start,type?falls.indexOf(type):kind
    ]);
    const extended=patterns.length>255 || patterns.some(p=>p[2]>3);
    const usual=limit===4 ? [version,0,0,0] : stopBytes(patterns,limit,extended,g.capped);
    return {events,patterns,usual};
  }
  let {events,patterns,usual}=packStops(g.stops);
  if (s.runner?.seal && usual.length>limit*.42) {
    ({events,patterns,usual}=packStops(g.stops.filter(e=>e[2])));
  }
  let out=usual;
  if (g.boosts?.length && !g.capped) {
    const waves=waveBytes(patterns,limit);
    if (waves && (waves.length<out.length || out[1]<patterns.length)) out=waves;
  }
  const legacy=!!s.course?.legacyDrinks;
  // A sprint with every boost recorded can reconstruct its pace from the
  // hit times alone. Use some of the space reserved for path points only
  // when that lets the complete sequence fit, leaving room for jumps.
  const budgetLeft=limit-out.length;
  const reserve=Math.floor(limit*.17);
  const drinkBudget=s.runner?.seal ? Math.min(budgetLeft-reserve,Math.floor(budgetLeft*.18)) : budgetLeft-reserve;
  let {prefix,boosts}=packBoosts(g,drinkBudget,legacy);
  if (!legacy && s.course?.id==='sprint' && boosts.length<g.boosts?.length && reserve>36) {
    const full=packBoosts(g,budgetLeft-36,false);
    if (full.boosts.length===g.boosts.length) ({prefix,boosts}=full);
  }
  if (!prefix.length) out=usual;
  limit-=prefix.length;
  const u16=n=>out.push(n>>8,n&255);
  let idle=0;
  const stops=events.slice(0,out[1]+(out[0]===2?out[4]*256:0))
    .map(([a,b])=>[a/hz,b/hz,0,idle+=(b-a)/hz]);
  const active=T-idle+prepareBoosts(boosts,stops,legacy), points=[[0,0]];
  for (const [tick,m] of g.path) {
    const t=tick/hz;
    const x=paceClock(boosts[prior(boosts,t)],t,movingClock(stops[prior(stops,t)],t));
    const q=Math.round(x/active*65535);
    if (q>points[points.length-1][0] && q<65535) points.push([q,m]);
  }
  points.push([65535,M]);
  const available=limit-out.length;
  // Preserve pace changes before spending the remaining bytes on pose detail.
  const arcBytes=s.runner?.seal ? Math.min(available*.42,6+g.actions.length*3) : 12;
  const room=Math.max(0,Math.floor((available-(g.actions.length?arcBytes:0)-(g.water.length?12:0))/4));
  const tolerance=Math.max(.055,active/65535*85);
  if (out[0]===2 && stops.length && s.course?.id==='sprint' && s.course.hurdles &&
      stops.length===patterns.length && patterns.every(p=>p[2]===6) &&
      boosts.length===(g.boosts?.length??0) && !g.water.length) {
    const model=hurdlePath(stops,boosts,T,M);
    // Fall back to measured corners if the actual pace differed at all.
    if (model.length>1 && points.every(([q,m])=>{
      const x=q*active/65535,i=clamp(prior(model,x),0,model.length-2);
      return Math.abs(m-interpolate(model[i],model[i+1],x))<=tolerance;
    })) out[0]=5;
  }
  const chosen=out[0]===5?[]:simplify(points,Math.min(255,room),tolerance);
  for (const [x,m] of chosen) {u16(x);u16(M?clamp(Math.round(m/M*65535),0,65535):0);}
  out[2]=chosen.length;
  const water=[[0,0]];
  for(const [tick,y] of g.water) {
    const at=Math.round(tick/hz/T*4095);
    if (at>water[water.length-1][0] && at<4095) water.push([at,y]);
  }
  water.push([4095,0]);
  const depth=s.runner?.seal ? Math.min(255,Math.floor((limit-out.length-arcBytes)/2)) :
    Math.min(255,Math.floor((limit-out.length)*(g.actions.length ? .52 : 1)/2));
  const samples=simplify(water,depth,7);
  for (const [at,y] of samples) u16((at<<4)|Math.round(y/17));
  out[3]=samples.length;
  actions(out,g.actions,g.power,limit-out.length);
  return Uint8Array.from([...prefix,...out]);
}

export function decodeGhost(bytes,totalSeconds,totalMeters,expectLegacy,expectSeal) {
  const T=totalSeconds,M=totalMeters;
  check(bytes instanceof Uint8Array && bytes.length>=4 && bytes.length<=2048 &&
    valid(T) && T>0 && T<=1e8 && valid(M) && M<=1e10);
  let pos=0;
  function byte(){check(pos<bytes.length);return bytes[pos++];}
  function u16(){return byte()*256+byte();}
  function read(){
    let n=0,scale=1;
    for(let i=0;i<5;i++) {
      const b=byte();
      n+=(b&127)*scale;
      if(b<128){check(!i||b!==0);return n;}
      scale*=128;
    }
    throw new Error('Invalid ghost number');
  }
  const boosts=[];
  const legacy=bytes[0]===eased;
  if (legacy || bytes[0]===instant) {
    check(expectLegacy===undefined || legacy===expectLegacy);
    pos=1;
    const n=byte();
    check(n>0);
    let end=0;
    for (let i=0;i<n;i++) {
      const word=u16(), custom=word===65535;
      const code=custom?read():word, kind=code&1?'energy':'sport';
      let gap,d,from=0;
      if (custom) {
        gap=Math.floor(code/2);
        const span=read();
        check(legacy || !(span&1));
        if (span&1) from=byte()/255*legacyPeak;
        d=Math.floor(span/2);
      } else if (!legacy && (word&0x8000)) {
        gap=(word&0x7fff)>>3;
        d=((word>>1)&3)*256+byte();
      } else {
        gap=word>>2;
        d=drinks[kind].seconds*hz+(word&2?durations[2]:0);
      }
      const start=end+gap;
      end=start+d;
      check(end>start && start/hz<T && end/hz<=T+.02);
      boosts.push([start/hz,Math.min(T,end/hz),kind,from]);
    }
    bytes=bytes.subarray(pos);
  }
  const waves=bytes[0]===4,hurdles=bytes[0]===5,extended=bytes[0]===2 || hurdles;
  check(bytes.length>=4 && (bytes[0]===version || extended || (waves && boosts.length)));
  pos=4;
  const flag=extended?8:4;
  const count=bytes[1]+(extended?byte()*256:0);
  check(count<=maxStops);
  if (waves) {
    pos+=Math.ceil(count/4);
    check(count && pos<=bytes.length);
  }
  const stops=[],path=[[0,0]],water=[],moves=[];
  const patterns=[];
  let idle=0,prev=0,repeat=0,nextWave=2;
  for (let i=0;i<count;i++) {
    if (waves) {
      const index=(bytes[4+(i>>2)]>>((i%4)*2))&3;
      const delta=index===3?byte():waveSavings[index];
      if (delta===255) {
        const code=read(), kind=code&7, d=read();
        check(kind<durations.length && d>0);
        patterns.push([Math.floor(code/8),d,kind]);
      } else patterns.push([(nextWave===2?1800:1440)-delta,durations[nextWave],nextWave]);
      const kind=patterns[i][2];
      if (kind===2 || kind===3) nextWave=5-kind;
    } else if (!repeat) {
      const code=read();
      if (code===0) {
        repeat=extended?read():byte();
        check(i>=2 && repeat>0 && i+repeat<=count);
      } else {
        const kind=(code-1)&(flag-1),d=(code-1)&flag?read():durations[kind];
        let gap=Math.floor((code-1)/(flag*2));
        if (extended && (kind===2 || kind===3))
          gap=(kind===2?1800:1440)+(gap%2?-(gap+1)/2:gap/2);
        check(kind<durations.length && gap>=0 && d>0);
        patterns.push([gap,d,kind]);
      }
    }
    if (repeat) {patterns.push(patterns[i-2]);repeat--;}
    const [gap,d,kind]=patterns[i];
    const from=(prev+gap)/hz;
    prev+=gap+d;
    const to=Math.min(T,prev/hz);
    check(to>from && prev/hz<=T+.02);
    idle+=to-from;
    stops.push(kind>3?[from,to,1,idle,falls[kind]]:[from,to,kind,idle]);
  }
  check(T>idle);
  const active=T-idle+prepareBoosts(boosts,stops,legacy);
  for(let i=0;i<bytes[2];i++) {
    const t=u16()*active/65535,m=u16()*M/65535;
    check(t>path[i][0] && t<active && m>=path[i][1]);
    path.push([t,m]);
  }
  path.push([active,M]);
  for(let i=0;i<bytes[3];i++) {
    const word=u16(),at=(word>>4)*T/4095;
    check(at>0 && at<T && (!i || at>water[i-1][0]));
    water.push([at,(word&15)*peak/15]);
  }
  let power=false;
  if(pos<bytes.length) {
    const flags=byte(),rate=rates[(flags>>3)&7],width=(flags&7)+1;
    const seal=(flags&192)===192;
    check(expectSeal===undefined || seal===expectSeal);
    power=!seal && !!(flags&128);
    const n=read(),first=read(),min=read();
    check(n>0 && n<=1024 && (n===1?min===0:min>0));
    const holds=new Map();
    if (seal) {
      const repeated=bytes[pos]===0;
      if (repeated) {check(n>1);pos++;}
      for(let i=0;i<n;i++) {
        if (repeated && i) {moves.push(moves[0].slice());continue;}
        const span=byte(),height=byte();
        check(span>0 && height>0);
        moves.push([0,span/hz,height/100]);
      }
    } else if (flags&64) {
      const count=read();
      check(!power && count>0 && count<=n);
      let prev=-1;
      for(let i=0;i<count;i++) {
        const index=read(),d=read()/hz;
        check(index>prev && index<n && d>0 && d<=T+.05);
        holds.set(index,d);prev=index;
      }
    }
    let tick=first,word=0,used=0;
    const mask=(1<<width)-1;
    for(let i=0;i<n;i++) {
      if(i){
        tick+=min;
        let val;
        do {
          if(used<width){word|=byte()<<used;used+=8;}
          val=word&mask;word>>>=width;used-=width;
          tick+=val;
        } while(val===mask);
      }
      check(tick/rate<=T+.11);
      if (seal) moves[i][0]=tick/rate;
      else moves.push([tick/rate,holds.get(i)||0]);
    }
    check(pos===bytes.length && word===0);
  }
  if (hurdles) check(count && !bytes[2] && !bytes[3] && stops.every(s=>s[4]==='hurdle'));
  return {T,M,stops,path:hurdles?hurdlePath(stops,boosts,T,M):path,water,moves,power,boosts};
}

// Find the most recent point without scanning the recording every frame.
function prior(points,x) {
  let lo=0,hi=points.length;
  while(lo<hi) {
    const mid=(lo+hi)>>1;
    if(points[mid][0]<=x)lo=mid+1;else hi=mid;
  }
  return lo-1;
}
function interpolate(a,b,x) {
  return a[1]+(b[1]-a[1])*clamp((x-a[0])/(b[0]-a[0]),0,1);
}
export function sampleGhost(trace,t) {
  const {T,M,stops,path,water,moves,power,boosts=[]}=trace;
  t=clamp(t,0,T);
  const i=prior(stops,t),stop=stops[i];
  const stopped=!!stop && t<stop[1],kind=stop?.[2];
  const effect=boosts[prior(boosts,t+1e-7)];
  const boost=!stopped && effect && t+1e-7<effect[1]?effect[2]:null;
  const clock=paceClock(effect,t,movingClock(stop,t));
  const k=clamp(prior(path,clock),0,path.length-2);
  const meters=t>=T?M:interpolate(path[k],path[k+1],clock);
  const seal=trace.seal || moves[0]?.length===3;
  const pit=stopped && kind===1,thinking=!seal && stopped && kind===0,transition=stopped && kind>=2;
  // A mermaid's thought keeps her submerged. A seal's wait or charge
  // after the exit wave uses the same stop code but takes place on land.
  const mermaid=trace.startsWet && !seal;
  const dreamAtSea=mermaid && kind===0;
  const wet=kind>=2 ? (kind===2)===(t-stop[0]+1e-7>=sceneCut(seal,kind===2)) :
    Boolean((trace.startsWet && !stop) || dreamAtSea);
  let air=0,punch=false,hovering=false,moveAge=-1,moveIndex=-1,pose;
  if (wet && !transition) {
    const j=prior(water,t),a=water[j],b=water[j+1];
    const start=(dreamAtSea?stops[i-1]:stop)?.[1]??0;
    const end=stops[mermaid && stops[i+1]?.[2]===0 ? i+2 : i+1]?.[0]??T;
    const left=a && a[0]>=start?a:[start,0],right=b && b[0]<=end?b:[end,left[1]];
    if (right[0]>left[0]) air=interpolate(left,right,t);
    if (dreamAtSea && thinking) pose={dreamAge:t-stop[0]};
  } else if (seal) {
    const index=prior(moves,t),event=moves[index],next=moves[index+1];
    const age=event?t-event[0]:Infinity;
    const phase=event && !stopped && age<event[1] ? age/event[1] : -1;
    if (phase>=0) {
      moveIndex=index;
      moveAge=age;
      air=4*event[2]*phase*(1-phase);
    }
    const charge=next && phase<0 && !pit && !transition ? clamp((next[2]-.22)/1.34-(next[0]-t),0,1) : 0;
    const land=event && age>=event[1] ? Math.max(0,.65+event[1]-age) : 0;
    pose={charge,land,jump:phase};
  } else if (!stopped) {
    const index=prior(moves,t),event=moves[index];
    if (event && t-event[0]<(power?.34:jump+event[1])) {
      moveIndex=index;
      moveAge=t-event[0];
      let age=moveAge;
      if (power) punch=age<.34;
      else {
        hovering=event[1]>0 && age>=jump/2 && age<jump/2+event[1];
        age-=clamp(age-jump/2,0,event[1]);
        const phase=clamp(age/jump,0,1);
        air=4*peak*phase*(1-phase);
      }
    }
  }
  return {meters,air,wet,pit,punch,hovering,thinking,transition,boost,tide:kind>=2?stop:null,
    fall:pit?stop:null,fallKind:pit?(stop[4]||'well'):null,moveAge,moveIndex,...pose};
}
