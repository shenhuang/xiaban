// Dog calls made from an uneven vocal pulse, breath and a moving jaw.
// The noise stream is private so barking cannot change the course layout.
const rate=22050, tau=2*Math.PI;
function resonator(width) {
  const r=Math.exp(-Math.PI*width/rate);
  let a=0,b=0,c=0;
  return (input,hz,change)=>{
    if (change) c=2*r*Math.cos(tau*hz/rate);
    const next=input+c*a-r*r*b;
    b=a; a=next;
    return next;
  };
}
function render(ctx,which) {
  const snap=which===2, low=which===0;
  const span=snap ? .145 : low ? .421 : .262;
  const buffer=ctx.createBuffer(1,Math.ceil(rate*(span+.145)),rate);
  const out=buffer.getChannelData(0);
  let seed=7316+which;
  function noise() {
    seed=Math.imul(seed,1664525)+1013904223>>>0;
    return seed/2147483648-1;
  }
  const chest=resonator(108),mouth=resonator(187),fangs=resonator(425);
  let pressure=1, rasp=0, phase=0, pulse=1, jitter=1, cycle=1;
  let jaw=0, volume=0, breath=0;
  for(let i=0;i<rate*span;i++) {
    const t=i/rate, u=t/span, update=(i&15)===0;
    if (snap) {
      // Two sharp clicks and the lower thud of the jaw closing.
      const click=noise()*(Math.exp(-111*t)+.81*Math.exp(-179*Math.abs(t-.021))+.42*Math.exp(-122*Math.abs(t-.046)));
      const jawHit=2.22*Math.sin(tau*(94*t+1-Math.exp(-89*t)))*Math.exp(-42*t);
      out[i]=Math.tanh(.44*(click+.29*mouth(click,1170,update)+.51*fangs(click,4100,update)+jawHit+.14*chest(click,382,update)));
      continue;
    }
    if (update) {
      const k=Math.max(0,u-.055);
      jaw=(1-Math.exp(-82*k))*Math.exp(-17*k*k);
      volume=Math.min(1,u*17)*(1-u)*(.38+.83*Math.exp(-25*k*k));
      breath=.52+.69*u+.85*Math.exp(-29*u);
    }
    const f=(low?117:143)+(low?161:177)*jaw-35*u;
    phase+=f*jitter/rate;
    if (phase>=1) {
      phase--;
      cycle*=-1;
      pulse=1+cycle*.32+.37*noise();
      jitter=1+.23*noise();
      pressure=.75+.33*noise();
    }
    rasp+=((low?35:40)+29*jaw+34*noise())*pressure/rate;
    const rumble=Math.sin(tau*rasp);
    const voice=pulse*(Math.sin(tau*phase)*.65+(phase<.3?Math.sin(tau*phase/.3)*1.45:0));
    const growl=(.75+.37*u)*Math.sin(tau*rasp*4.1);
    const air=noise()*breath*(1+.37*rumble);
    const source=air+voice+growl*.6;
    const throat=chest(source,278+403*jaw,update)*.016;
    const lip=mouth(source,783+545*jaw,update)*.026+fangs(source,1650+720*jaw,update)*.052;
    const call=Math.tanh((throat+lip+.27*voice+.101*air+.39*growl)*1.62);
    out[i]=Math.tanh(1.53*call*volume*(1+.45*rumble));
  }
  // Four irregular early reflections; keep a little room for simultaneous cues.
  let peak=0;
  for(let i=0;i<out.length;i++) {
    if (i>=311) out[i]+=.219*out[i-311];
    if (i>=863) out[i]+=.124*out[i-863];
    if (i>=1175) out[i]-=.105*out[i-1175];
    if (i>=1930) out[i]+=.064*out[i-1930];
    peak=Math.max(peak,Math.abs(out[i]));
  }
  for(let i=0;i<out.length;i++) out[i]/=peak;
  return buffer;
}
const samples=[], pitches=[1,.961,1.037,.929,1.06,.98];
let call=0;
// Warm the buffers during the countdown. Turning sound on mid-run still works.
export function prepareDog(ctx) {
  if (!ctx || ctx.state==='closed') return;
  for(let i=0;i<3;i++) samples[i]??=render(ctx,i);
}
export function playDog(ctx,startCue,kind,near=1) {
  const gain=kind==='bite' ? .26 : .14+.083*near;
  function play(which,delay,volume) {
    const source=ctx.createBufferSource(), level=ctx.createGain();
    source.buffer=samples[which]??=render(ctx,which);
    const pitch=pitches[call++%pitches.length];
    source.playbackRate.value=pitch;
    level.gain.value=gain*volume;
    source.connect(level);
    startCue(source,level,ctx.currentTime+delay,source.buffer.duration/pitch);
  }
  if (kind==='bite') play(2,0,1);
  else if (kind==='double') {play(1,0,.9);play(0,.275,1);}
  else play(0,0,1);
}
