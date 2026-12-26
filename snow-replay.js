// v10 uses the same short-code and QR envelope as the running replays.
// Only the public template, course, result and movement go on the card.
import {startCourse} from './race.js?v=night122';
import {isSelf} from './self-runner.js?v=night101';
import {snowGoal,startSnow,jumpSnow,releaseSnow,stepSnow,topKmh,metresPerStep} from './snowboard.js?v=night92';

const header=32,cap=300,dt=1/120;
const skier=id=>id==='ziwei'||isSelf(id);
const silent=()=>{};

// A jump is recorded on take-off, including a tap buffered before landing.
// Encode the gap in 120 Hz ticks, then the held duration and release type.
// The two streams use independent clocks during each 15-tick pose freeze.
function encodeInputs(b) {
  const bytes=[];
  let last=0;
  const put=n=>{
    while (n>=128) {bytes.push((n&127)|128);n=Math.floor(n/128);}
    bytes.push(n);
  };
  for (const [at,held] of b.inputs) {
    put(at-last);last=at;
    // zero is a tap, positive durations trigger release, negative cancel.
    put(held===0?0:held===null?1:Math.abs(held)*2+(held<0?1:0));
    if (bytes.length>cap) break;
  }
  return bytes;
}
export function packSnow(s,roles) {
  const {board:b,course:c}=s,d=c.duel;
  const raw=b.inputs && encodeInputs(b);
  const sparse=!raw || raw.length>cap;
  const samples=b.samples||[];
  const size=sparse?4+3*samples.length:raw.length;
  const data=new Uint8Array(header+size+4),v=new DataView(data.buffer);
  data.set([10,roles.indexOf(s.runner.id),roles.indexOf(d.ownerId),d.day|(sparse?8:0)]);
  v.setUint32(4,d.seed);
  v.setFloat64(8,c.target || -c.timeLimit);
  v.setUint32(16,b.ticks);
  v.setUint32(20,s.score);
  v.setFloat64(24,s.meters);
  if (sparse) {
    v.setUint32(header,b.stride||120);
    samples.forEach(([m,pose],i)=>{
      v.setUint16(header+4+i*3,Math.round(65535*m/s.meters));
      data[header+6+i*3]=pose;
    });
  } else data.set(raw,header);
  return data;
}

export function unpackSnow(data,v,roles,code) {
  const id=roles[data[1]],ownerId=roles[data[2]],day=data[3]&7;
  const seed=v.getUint32(4),goal=v.getFloat64(8),ticks=v.getUint32(16),score=v.getUint32(20),meters=v.getFloat64(24);
  const end=data.length-4;
  if (data[3]>=16 || day>6 || !skier(id) || !skier(ownerId) || end<header || !ticks ||
      !Number.isSafeInteger(goal) || (goal>=0 && goal<50) || !(meters>0) ||
      (goal<0 && ticks>-goal*140+1) ||
      meters>ticks*dt*topKmh/3.6+.01 || (goal>0 && meters>goal) ||
      (!(data[3]&8) && score%5) || score>(Math.ceil(ticks*dt)+1)*260) return null;
  const scene='snow',duel={seed,ownerId,scene,day,code,locked:true};
  const course={...snowGoal(goal<0?{timeLimit:-goal}:{target:goal}),duel};
  const trace={ticks,events:[]};
  let pos=header;
  if (data[3]&8) {
    const stride=trace.stride=v.getUint32(pos);
    pos+=4;
    if (stride<120 || (end-pos)%3 || (end-pos)/3!==Math.floor(ticks/stride)) return null;
    const frames=trace.frames=[[0,0]];
    for (;pos<end;pos+=3) {
      const m=v.getUint16(pos)/65535*meters,pose=data[pos+2];
      if (m<frames[frames.length-1][0] || (pose&15)>10) return null;
      frames.push([m,pose]);
    }
    frames.push([meters,0]);
  } else {
    function read() {
      let n=0;
      for (let f=1;pos<end && f<=0x10000000;f*=128) {
        const b=data[pos++];
        if (!b && f>1) break;
        n+=(b&127)*f;
        if (b<128) return n;
      }
      throw Error('Bad snow replay');
    }
    let tick=0,lastEnd=0;
    while (pos<end) {
      const gap=read(),hold=read();
      tick+=gap;
      if (tick>ticks || tick<lastEnd || (!gap && trace.events.length) || (hold===1 && pos!==end)) return null;
      trace.events.push([tick,!!hold]);
      if (hold>=2) {
        const until=tick+Math.floor((hold-2)/2);
        if (until>ticks) return null;
        lastEnd=until;
        trace.events.push([until,hold%2?'cancel':'release']);
      }
    }
  }
  const seconds=ticks*dt;
  return {id,course,trace,seconds,meters,total:Math.round(seconds),score};
}

function approximate(g,trace,tick) {
  const {frames,stride,ticks}=trace;
  const i=Math.floor(tick/stride),[m,a]=frames[i],[next,b]=frames[i+1];
  const p=(tick-i*stride)/Math.max(1,Math.min(stride,ticks-i*stride));
  g.time=tick*dt;
  g.meters=m+(next-m)*p;
  g.distance=g.meters/metresPerStep;
  const pose=(p<.5?a:b)&15,r=g.board;
  g.air=((a>>4)*(1-p)+(b>>4)*p)/10;
  g.leap=pose>=5?.35:-1;
  r.down=pose>0 && pose<4?.7:0;
  r.faceplant=pose===2;r.headplant=pose===3;
  r.railEnd=pose===4?g.distance+1:0;r.railFrom=g.distance;
  r.turns=pose>5?3:pose===5?p:0;
  r.glow=pose>5?.7:0;r.trick=pose>5?pose-5:0;
}

// Never store the opponent or its atlas on the local checkpoint. Rebuild
// from the invitation when resuming, and reset on replaying the same card.
export function snowOpponent(rival,local) {
  const {trace,course,runner}=rival;
  const at=Math.min(local.board.ticks,trace.ticks);
  if (!rival.skier || rival.skier.board.ticks>at) {
    const g=rival.skier={runner,time:0,distance:0,queued:0,leap:-1,air:0,jumps:0,input:null,event:0};
    startCourse(g,course);
    startSnow(g,false);
  }
  const g=rival.skier,b=g.board;
  if (trace.frames) {
    approximate(g,trace,at);
    b.ticks=at;
  } else {
    while (b.ticks<=at) {
      while (trace.events[g.event]?.[0]===b.ticks) {
        const [,action]=trace.events[g.event++];
        if (typeof action==='boolean') {
          g.input=action?1:null;
          jumpSnow(g,silent);
        } else {
          if (action==='release') releaseSnow(g,silent);
          g.input=null;
        }
      }
      if (b.ticks===at || g.finished || !g.lives || (course.timeLimit && g.time>=course.timeLimit)) break;
      stepSnow(g,course.timeLimit?Math.min(dt,course.timeLimit-g.time):dt,silent);
    }
  }
  return g;
}
