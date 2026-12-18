// Original surf Foley. Reuse two short sound textures at independent speeds,
// then automate the swell, crest and trailing foam on the audio thread.
export function createWaves() {
  let engine, wash, drops, playing;
  // Round off the loudest crests after the layers combine. Leave room for
  // simultaneous pickups and music without turning down the trailing foam.
  const ceiling=.20;
  const crestCurve=Float32Array.from({length:1025},(_,i)=>ceiling*Math.tanh((i/512-1)/ceiling));
  function prepare(ctx) {
    if (!ctx || ctx===engine || ctx.state==='closed') return;
    stop();
    // A private generator leaves the course's random sequence untouched.
    let seed=28431;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rate=24000;
    wash=ctx.createBuffer(1,rate*2,rate);
    const noise=wash.getChannelData(0);
    for(let i=0;i<noise.length;i++) noise[i]=random()*2-1;
    // Short, rising resonances of individual bubbles, denser near the splash.
    drops=ctx.createBuffer(1,rate*1.55,rate);
    const air=drops.getChannelData(0);
    for(let i=0;i<84;i++){
      const at=Math.floor(rate*1.41*random()**1.5);
      const pitch=2*Math.PI*(345+random()**2*2150)/rate;
      const life=Math.round(rate*(.02+.038*random()));
      let gain=.09+.32*random();
      const decay=Math.exp(-5/life);
      for(let n=0;n<life;n++) {
        air[at+n]+=gain*Math.min(1,n/21)*Math.sin(n*pitch*(1+.24*n/life));
        gain*=decay;
      }
    }
    engine=ctx;
  }
  function stop() {
    if (!playing) return;
    const {bus,sources}=playing;
    playing=null;
    const now=bus.context.currentTime;
    bus.gain.setValueAtTime(1,now);
    bus.gain.linearRampToValueAtTime(0,now+.023);
    for(const src of sources) src.stop(now+.025);
  }
  function play(ctx,kind='in',output=ctx?.destination) {
    if (!ctx || ctx.state==='closed') return;
    prepare(ctx);
    stop();
    const visitor=kind==='visitor', leaving=kind==='out';
    const peak=visitor?.18:leaving?.45:.61;
    const end=visitor?1.73:leaving?2.34:2.18;
    const bus=ctx.createGain(), sources=[];
    const crest=ctx.createWaveShaper();
    crest.curve=crestCurve;
    bus.connect(crest).connect(output);
    playing={bus,sources};
    const now=ctx.currentTime;
    function layer(buffer,rate,offset,highpass,cutoff,envelope) {
      const src=ctx.createBufferSource(), gain=ctx.createGain();
      src.buffer=buffer;
      src.playbackRate.value=rate;
      src.loop=buffer===wash;
      let node=src;
      if(highpass) {
        const lowCut=ctx.createBiquadFilter();
        lowCut.type='highpass';lowCut.frequency.value=highpass;lowCut.Q.value=-3;
        node=node.connect(lowCut);
      }
      if(cutoff) {
        const highCut=ctx.createBiquadFilter();
        highCut.type='lowpass';highCut.Q.value=-3;
        for(const [time,hz] of cutoff) highCut.frequency.linearRampToValueAtTime(hz,now+time);
        node=node.connect(highCut);
      }
      for(const [time,value] of envelope) gain.gain.linearRampToValueAtTime(value,now+time);
      node.connect(gain).connect(bus);
      sources.push(src);
      src.onended=()=>{
        src.disconnect();
        gain.disconnect();
        sources.splice(sources.indexOf(src),1);
        if(!sources.length) {
          bus.disconnect();
          crest.disconnect();
          if(playing?.bus===bus) playing=null;
        }
      };
      src.start(now+envelope[0][0],offset);
      src.stop(now+envelope.at(-1)[0]);
    }
    // A seal hits the surface at the cue, without the breaker's long swell.
    // The dive closes under water. The return opens into a brighter spray.
    if (kind==='plunge' || kind==='breach') {
      const dive=kind==='plunge';
      layer(wash,dive?.65:.96,.23,60,[[0,1600],[.07,3200],[.25,dive?430:2400],[.7,360]],
        [[0,0],[.016,.27],[.06,.54],[.16,.24],[.42,.1],[.72,0]]);
      layer(wash,1.1,.91,800,[[0,3100],[.1,6700],[.41,dive?900:4400]],
        [[0,0],[.045,.17],[.085,.09],[.14,.15],[.51,0]]);
      layer(drops,dive?.72:1.17,0,0,null,
        [[.018,0],[.07,.68],[.34,.43],[.84,0]]);
      return;
    }
    // The body of the wave rises first. Stagger the shorter impacts so the
    // crest breaks in several places while the surface passes the camera.
    layer(wash,.72,.04,65,[[0,270],[peak,550],[end,145]],
      [[0,0],[peak*.63,.36],[peak,.82],[peak+.16,.46],[peak+.39,.32],[end,0]]);
    layer(wash,.94,.83,210,[[0,560],[peak,2550],[peak+.45,leaving?2650:1250],[end,460]],
      [[0,0],[peak*.73,.12],[peak,.42],[peak+.07,.29],[peak+.19,.35],
       [peak+.35,.19],[peak+.56,.23],[end,0]]);
    layer(wash,1.09,1.32,820,[[0,1350],[peak+.05,6900],[peak+.42,3700],[end,leaving?5400:980]],
      [[peak*.47,0],[peak+.03,.17],[peak+.11,.095],[peak+.17,.13],[peak+.48,.074],[end-.27,.04],[end,0]]);
    // A longer swish runs down the sand on the way out. Underwater the
    // high end falls away quickly, leaving soft bubbles and a low rumble.
    if(leaving)layer(wash,.88,.52,540,[[0,1100],[1.2,4100],[end,1600]],
      [[.65,0],[1.04,.10],[1.26,.15],[1.54,.09],[1.72,.10],[end,0]]);
    layer(drops,visitor?1.14:leaving?.96:.74,0,0,null,
      [[peak-.06,0],[peak+.04,visitor?.59:.39],[peak+.37,.28],[end,0]]);
  }
  return {prepare,play,stop};
}
