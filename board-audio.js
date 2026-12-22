// The board vibrates against metal until it leaves the box. Render the
// three materials once per audio context, independently of the route RNG.
const rate=24000;
const {sin,cos,PI,exp,min,max}=Math;
const tau=PI*2;
function sound(ctx,kind) {
  const rail=kind==='grind',hit=kind==='impact';
  const length=rail?1.45:hit?.46:.73;
  const buffer=ctx.createBuffer(1,Math.round(rate*length),rate);
  const data=buffer.getChannelData(0);
  let seed=8317;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
  // Resonant modes of a hollow steel box. Broad rasp in the middle,
  // short ringing overtones on a hard strike.
  const modes=(rail?[[717,24],[1379,18],[2128,32],[3357,56]]:[[293,14],[631,17],[1195,28],[2281,33]])
    .map(([hz,bw])=>{
      const r=exp(-PI*bw/rate),a=2*r*cos(tau*hz/rate);
      const scale=2*Math.sqrt(1-r)*sin(tau*hz/rate);
      let last=0,prev=0;
      return input=>{
        const v=scale*input+a*last-r*r*prev;
        prev=last;last=v;
        return v;
      };
    });
  let bass=0,mid=0,high=0,grain=0,phase=0;
  let peak=0;
  for(let n=0;n<data.length;n++) {
    const t=n/rate,white=noise(),sec=max(0,t-.085);
    bass+=.047*(white-bass);
    mid+=.23*(white-mid);
    high+=.76*(white-high);
    const edge=high-mid;
    let v;
    if (rail) {
      // A short bite followed by uneven chatter as the edge crosses seams.
      const bite=exp(-54*t);
      const load=.81+.14*sin(44*t)+.12*sin(89*t+2*sin(28*t))+.12*sin(291*t);
      const seam=max(0,sin(35*t+sin(7*t)))**28;
      const force=load+.53*seam+1.6*bite;
      const drive=edge*force;
      v=.44*drive+.23*mid*force+1.17*bass*bite;
      for (const resonate of modes) v+=.36*resonate(drive);
    } else if (hit) {
      const crack=exp(-95*t)+.58*exp(-106*Math.abs(t-.041));
      phase+=tau*(98+165*exp(-31*t))/rate;
      v=1.2*sin(phase)*exp(-14*t)+.58*sin(phase*2.4)*exp(-29*t);
      v+=2.4*mid*exp(-17*t)+2*edge*crack;
      for (const resonate of modes) v+=1.25*resonate(white*crack);
    } else {
      // Two compressions of powder, then loose ice grains falling back.
      // The higher hiss trails the low thump and softens as the snow settles.
      const chest=(1-exp(-65*t))*exp(-12*t);
      const spray=(1-exp(-18*sec))*exp(-5.6*sec)*(1+.13*sin(48*sec));
      grain*=.945;
      if (noise()>.953) grain+=.9*noise();
      phase+=.48+.08*sin(59*t);
      v=(3.2*bass+.89*mid)*chest+(1.25*mid+.22*edge+.61*grain*sin(phase))*spray;
      v+=.36*sin(80*t*t+tau*93*t)*chest;
    }
    v*=min(1,t/.0018,(length-t)/.008);
    data[n]=v;peak=max(peak,Math.abs(v));
  }
  const gain=(rail?.39:hit?.67:.41)/peak;
  for (let i=0;i<data.length;i++) data[i]*=gain;
  return buffer;
}

export function createBoardAudio() {
  let context,bank,active,calls,loading,announcement;
  // Five rank promotions share a mono recording in two-second slots.
  // Load during countdown. Never queue a late call for the next jump.
  function prepare(ctx) {
    if (calls || loading) return;
    loading=fetch(new URL('./assets/snow-calls.mp3?v=night90',import.meta.url))
      .then(response=>{
        if (!response.ok) throw Error('Snow calls unavailable');
        return response.arrayBuffer();
      })
      .then(bytes=>ctx.decodeAudioData(bytes))
      .then(buffer=>{
        const samples=buffer.getChannelData(0),size=buffer.sampleRate*2;
        calls=[0,1,2,3,4].map(index=>{
          const clip=ctx.createBuffer(1,size,buffer.sampleRate);
          const data=clip.getChannelData(0);
          data.set(samples.subarray(index*size,(index+1)*size));
          // The voices occupy different parts of the two-second slots.
          // Ignore the quiet reverb and silence when ducking the rail.
          let end=size;
          while (end && Math.abs(data[end-1])<.05) end--;
          return {clip,spoken:end/buffer.sampleRate};
        });
      })
      .catch(()=>{}) // The original chord still plays offline.
      .finally(()=>{loading=null;});
  }
  function announce(ctx,startCue,tier) {
    if (!calls) return;
    const source=ctx.createBufferSource(),level=ctx.createGain();
    const {clip,spoken}=calls[tier-1],start=ctx.currentTime+.035;
    source.buffer=clip;
    level.gain.value=[.30,.30,.31,.33,.35][tier-1];
    source.connect(level);
    announcement={ctx,tier,until:start+spoken};
    startCue(source,level,start,clip.duration);
  }
  function speaking(ctx) {
    return announcement?.ctx===ctx && ctx.currentTime<announcement.until ? announcement.tier : 0;
  }
  function reset() {
    announcement=null;
    stop();
  }
  function sample(ctx,kind) {
    if (ctx!==context) {
      stop();
      context=ctx;
      bank={};
    }
    return bank[kind] ||= sound(ctx,kind);
  }
  function stop() {
    if (!active) return;
    const {source,level}=active;
    active=null;
    if (source.context.state!=='running') {
      source.disconnect();level.disconnect();
      if (source.context.state!=='closed') source.stop();
      return;
    }
    const t=source.context.currentTime;
    const value=level.gain.value;
    level.gain.cancelScheduledValues(t);
    level.gain.setValueAtTime(value,t);
    level.gain.linearRampToValueAtTime(0,t+.012);
    source.stop(t+.012);
  }
  function grind(ctx,output,velocity) {
    if (!active || context!==ctx) {
      const source=ctx.createBufferSource(),level=ctx.createGain();
      source.buffer=sample(ctx,'grind');
      source.loop=true;
      // Only the first contact has a sharp onset.
      source.loopStart=.17;
      if (speaking(ctx)) {
        level.gain.setValueAtTime(.33,ctx.currentTime);
        level.gain.setTargetAtTime(1,announcement.until,.045);
      }
      source.connect(level).connect(output);
      source.onended=()=>{source.disconnect();level.disconnect();};
      active={source,level};
      source.start();
    }
    active.source.playbackRate.value=min(1.12,max(.92,velocity/3.1));
  }
  function fall(ctx,startCue,kind) {
    stop();
    const source=ctx.createBufferSource(),level=ctx.createGain();
    source.buffer=sample(ctx,kind);
    source.connect(level);
    startCue(source,level,ctx.currentTime,source.buffer.duration);
  }
  return {grind,fall,stop,reset,prepare,announce,speaking};
}
