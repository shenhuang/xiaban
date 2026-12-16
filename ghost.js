// Record only changes in pace, actual actions, and in-water height. Coordinates
// use the 120 Hz game clock, never wall time or the report's scaled duration.
const hz=120, version=1, jump=.88, peak=1.42;
const clamp=(v,low,high)=>Math.max(low,Math.min(high,v));
const rates=[120,60,30,20,15,10,8,5];
// Extra stop codes are wire-only. Both the live and decoded stop arrays
// continue to use kind 1 for every fall, with an optional subtype.
const durations=[360,234,168,168,234,234], maxStops=2048;
const falls=[null,'well',null,null,'spike','blast'];
const valid=n=>Number.isFinite(n) && n>=0;
const check=ok=>{if(!ok) throw new Error('Invalid ghost trace');};

// Online line fitting: keep the slopes consistent with every sample since
// the last corner. The common constant-pace case needs no per-frame storage.
function corner(g,t,m,stop) {
  const path=g.path, a=path[path.length-1];
  const dt=t-a[0], slope=(m-a[1])/dt;
  if (g.tick>a[0] && (stop!==g.still || slope<g.lo || slope>g.hi)) {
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
    ordered(g.actions,1024,2,([t,hold])=>tick(hold) && hold+t<=g.tick) &&
    ordered(g.water,768,2,([,y])=>Number.isInteger(y) && y>=0 && y<=255) &&
    ordered(g.stops,maxStops,3,([start,end,kind,type],i)=>tick(end) && end>start &&
      (!i || start>=g.stops[i-1][1]) && [0,1,2,3].includes(kind) &&
      (g.stops[i].length===3 || kind===1 && (type==='spike' || type==='blast')),4) &&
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
  if (still && !g.capped) {
    // Duration is measured, including the final stationary tick when the game
    // has already cleared pit/transition/thinking. 0 thought, 1 fall, 2/3 tide.
    const kind=s.sea?.transition ? (s.sea.entering?2:3) : s.pit>0?1:0;
    const last=g.stops[g.stops.length-1];
    if (!g.still || kind && kind!==last[2]) {
      if (g.stops.length===maxStops) g.capped=true;
      else {
        const stop=[g.tick,t,kind];
        if (kind===1 && (s.fall?.spike || s.fall?.blast)) stop.push(s.fall.spike?'spike':'blast');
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
      g.actions.push([start,0]);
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
  for (let stride=1;list.length && stride<=list.length && capacity>=4;stride*=2) {
    const selected=stride===1?list:list.filter((_,i)=>i%stride===0);
    for (let rate=0;rate<rates.length;rate++) {
      const ticks=selected.map(a=>Math.round(a[0]*rates[rate]/hz));
      const gaps=ticks.slice(1).map((t,i)=>t-ticks[i]);
      const min=gaps.length?Math.min(...gaps):0;
      if (gaps.length && min<=0) continue;
      const header=[(power?128:0)|(rate<<3)];
      put(header,ticks.length);put(header,ticks[0]);put(header,min);
      const holds=selected.flatMap(([_,duration],i)=>duration?[[i,duration]]:[]);
      if (holds.length) {
        header[0]|=64;put(header,holds.length);
        for (const [i,d] of holds) {put(header,i);put(header,d);}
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

export function encodeGhost(s,budget=260) {
  recordGhost(s);
  const g=s.trace,T=s.time,M=s.meters;
  const limit=Math.min(2048,Math.floor(budget));
  if (!g || !valid(T) || !valid(M) || T<=0 || !valid(limit) || limit<4) return new Uint8Array();
  const patterns=g.stops.map(([start,end,kind,type],i)=>[
    start-(i?g.stops[i-1][1]:0),end-start,type?falls.indexOf(type):kind
  ]);
  const extended=patterns.length>255 || patterns.some(p=>p[2]>3);
  const out=limit===4 ? [version,0,0,0] : stopBytes(patterns,limit,extended,g.capped);
  const u16=n=>out.push(n>>8,n&255);
  const stops=g.stops.slice(0,out[1]+(out[0]===2?out[4]*256:0)).map(([a,b])=>[a/hz,b/hz]);
  const idle=stops.reduce((time,[a,b])=>time+b-a,0);
  const active=T-idle, points=[[0,0]];
  let j=0,paused=0;
  for (const [tick,m] of g.path) {
    const t=tick/hz;
    while(j<stops.length && t>=stops[j][1]) {paused+=stops[j][1]-stops[j][0];j++;}
    const x=t-paused-(j<stops.length?Math.max(0,t-stops[j][0]):0);
    const q=Math.round(x/active*65535);
    if (q>points[points.length-1][0] && q<65535) points.push([q,m]);
  }
  points.push([65535,M]);
  const available=limit-out.length;
  // Preserve pace changes before spending the remaining bytes on pose detail.
  const room=Math.max(0,Math.floor((available-(g.actions.length?12:0)-(g.water.length?12:0))/4));
  const chosen=simplify(points,Math.min(255,room),Math.max(.055,active/65535*85));
  for (const [x,m] of chosen) {u16(x);u16(M?clamp(Math.round(m/M*65535),0,65535):0);}
  out[2]=chosen.length;
  const water=[[0,0]];
  for(const [tick,y] of g.water) {
    const at=Math.round(tick/hz/T*4095);
    if (at>water[water.length-1][0] && at<4095) water.push([at,y]);
  }
  water.push([4095,0]);
  const depth=Math.min(255,Math.floor((limit-out.length)*(g.actions.length ? .52 : 1)/2));
  const samples=simplify(water,depth,7);
  for (const [at,y] of samples) u16((at<<4)|Math.round(y/17));
  out[3]=samples.length;
  actions(out,g.actions,g.power,limit-out.length);
  return Uint8Array.from(out);
}

export function decodeGhost(bytes,totalSeconds,totalMeters) {
  const T=totalSeconds,M=totalMeters;
  check(bytes instanceof Uint8Array && bytes.length>=4 && bytes.length<=2048 &&
    (bytes[0]===version || bytes[0]===2) && valid(T) && T>0 && T<=1e8 && valid(M) && M<=1e10);
  let pos=4;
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
  const extended=bytes[0]===2,flag=extended?8:4;
  const count=bytes[1]+(extended?byte()*256:0);
  check(count<=maxStops);
  const stops=[],path=[[0,0]],water=[],moves=[];
  const patterns=[];
  let idle=0,prev=0,repeat=0;
  for (let i=0;i<count;i++) {
    if (!repeat) {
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
  for(let i=0;i<bytes[2];i++) {
    const t=u16()*(T-idle)/65535,m=u16()*M/65535;
    check(t>path[i][0] && t<T-idle && m>=path[i][1]);
    path.push([t,m]);
  }
  path.push([T-idle,M]);
  for(let i=0;i<bytes[3];i++) {
    const word=u16(),at=(word>>4)*T/4095;
    check(at>0 && at<T && (!i || at>water[i-1][0]));
    water.push([at,(word&15)*peak/15]);
  }
  let power=false;
  if(pos<bytes.length) {
    const flags=byte(),rate=rates[(flags>>3)&7],width=(flags&7)+1;
    power=!!(flags&128);
    const n=read(),first=read(),min=read();
    check(n>0 && n<=1024 && (n===1?min===0:min>0));
    const holds=new Map();
    if (flags&64) {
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
      moves.push([tick/rate,holds.get(i)||0]);
    }
    check(pos===bytes.length && word===0);
  }
  return {T,M,stops,path,water,moves,power};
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
  const {T,M,stops,path,water,moves,power}=trace;
  t=clamp(t,0,T);
  const i=prior(stops,t),stop=stops[i];
  const stopped=!!stop && t<stop[1],kind=stop?.[2];
  const clock=stop?t-stop[3]+Math.max(0,stop[1]-t):t;
  const k=clamp(prior(path,clock),0,path.length-2);
  const meters=t>=T?M:interpolate(path[k],path[k+1],clock);
  const pit=stopped && kind===1,thinking=stopped && kind===0,transition=stopped && kind>=2;
  const wet=kind>=2 && ((kind===2)===(t-stop[0]>=.7));
  let air=0,punch=false,hovering=false,moveAge=-1,moveIndex=-1;
  if (wet && !transition) {
    const j=prior(water,t),a=water[j],b=water[j+1];
    const start=stop[1],end=stops[i+1]?.[0]??T;
    const left=a && a[0]>=start?a:[start,0],right=b && b[0]<=end?b:[end,left[1]];
    if (right[0]>left[0]) air=interpolate(left,right,t);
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
  return {meters,air,wet,pit,punch,hovering,thinking,transition,tide:kind>=2?stop:null,
    fall:pit?stop:null,fallKind:pit?(stop[4]||'well'):null,moveAge,moveIndex};
}
