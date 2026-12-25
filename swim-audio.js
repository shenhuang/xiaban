import {decodeTracks} from './beach-audio.js?v=night117';
import {swimTempo} from './swim.js?v=night117';
import {dolphinLight} from './dolphin.js?v=night117';
import {kickCycle,kickBeats,diveContact} from './swim-camera.js?v=night118';

// Backing, bass and drum accents, then the bright lead and fast subdivisions.
// One gain change per transition, including a brief break at the wall.
const layers=[[1,0,0],[.94,1,0],[.9,1,1]],hold=[.55,0,0],sink=[.64,0,0];
export function poolMix(b) {
  if (!b) return layers[0];
  if (b.phase==='wall') return hold;
  if (b.phase==='turn') return b.perfectFlow?layers[2]:layers[0];
  if (b.phase==='slip'||b.phase==='choke'||b.phase==='splash') return sink;
  return layers[dolphinLight(b).level];
}
export const poolUnderwater=b=>b.phase==='kick'||b.phase==='choke'||b.phase==='splash';

// One short mono atlas. Offsets are seconds, independent of device sample rate.
const clips={
  block:[0,.2],entry:[.24,.56],flop:[.8416,.78],
  left:[1.6626,.46],right:[2.1626,.55],plant:[2.7526,.34],flow:[3.1326,1.74],
  air0:[4.9126,.294],air1:[5.2469,.302],air2:[5.5892,.302]
};
export function createSwimAudio(tone,sweep,startCue) {
  let bank,loading=false,strokeIndex=0;
  function prepare(ctx) {
    if (bank || loading || !ctx?.decodeAudioData || ctx.state==='closed') return;
    loading=true;
    decodeTracks(ctx,[new URL('./assets/pool-water.wav',import.meta.url)],new AbortController(),8000)
      .then(([buffer])=>{if(buffer.duration>=5.89) bank=buffer;})
      .catch(()=>{}) // A dry start or failed fetch still has synthesized cues.
      .finally(()=>{loading=false;});
  }
  function play(ctx,name,gain,rate=1,delay=0) {
    if (!bank) return false;
    const [offset,duration]=clips[name];
    const source=ctx.createBufferSource(),level=ctx.createGain();
    source.buffer=bank;
    source.playbackRate.value=rate;
    source.connect(level);
    level.gain.value=gain;
    startCue(source,level,ctx.currentTime+delay,duration/rate,offset);
    return true;
  }
  function cue(ctx,kind,b) {
    if (kind==='kick'||kind==='splash') strokeIndex=0;
    const perfect=b.result==='PERFECT';
    if (kind==='set'||kind==='aim') tone(495,495,.14,0,'sine',.075);
    if (kind==='start') {
      sweep(4800,540,.25,0,.002,.33);
      tone(235,54,.23,0,'triangle',.2);
      tone(1130,1100,.23,.018,'square',.045);
    }
    if (kind==='dive') {
      if (!play(ctx,'block',.21)) tone(206,59,.14,0,'triangle',.14);
      sweep(430,3000,.37,.075,.13,.12);
    }
    if (kind==='slip') {
      play(ctx,'block',.1,1.45);
      sweep(3200,860,.19,0,.035,.2);
      tone(920,195,.21,.014,'triangle',.07);
    }
    if (kind==='splash'||kind==='false') {
      const d=kind==='false'?.47:0;
      play(ctx,'flop',.29,.88,d);
      tone(143,42,.3,d,'triangle',.14);
      sweep(1800,230,.44,d,.004,.24);
    }
    if (kind==='choke'||kind==='splash'||kind==='false') {
      const d=kind==='false'?.5:0;
      play(ctx,'flow',.125,1.4,d);
      if (kind==='choke') tone(261,78,.35,0,'triangle',.105);
      for(let i=0;i<5;i++) {
        const f=230+i*95%240;
        tone(f,f*1.72,.075,d+.09+i*.083,'sine',.04);
      }
    }
    if (kind==='kick') {
      const rate=1.2*swimTempo(b);
      play(ctx,'flow',.068+.05*b.drive,rate);
      sweep(910,230,.46,0,.018,.1+.12*b.drive);
    }
    if (kind==='wall') {
      tone(660,660,.14,0,'sine',.095);
      tone(880,880,.13,.13,'sine',.095);
      for (const t of [.15,.56]) {
        tone(111,54,.15,t,'sine',.11);
        tone(92,50,.11,t+.095,'sine',.055);
      }
    }
    if (kind==='turn') {
      play(ctx,'plant',.12+.12*b.drive,.95);
      tone(165,51,.23,0,'triangle',.10+.06*b.drive);
      sweep(360,1750,.36,0,.12,.075+.10*b.drive);
    }
    // Feedback belongs to the press, including a tap before the two rings meet.
    if (kind==='tap' || kind==='breath' || kind==='dive') {
      if (perfect) {
        const notes=kind==='breath'?[988,1318]:[784,988,1175,1568];
        notes.forEach((f,i)=>tone(f,f,.15,.02+i*.046,'sine',kind==='breath'?.038:.052));
      } else if (kind==='tap') tone(640,440,.14,0,'triangle',.08);
    }
  }
  // Cross the same motion markers as the artwork. No timers survive a pause.
  function motion(ctx,b,phase,p,stroke,breath,dt) {
    if (b.phase==='dive') {
      const touch=diveContact(b);
      if (p<touch && b.p>=touch) {
        play(ctx,'entry',.22+.045*b.drive,1.04);
        sweep(2600,500,.33,0,.01,.13);
      }
    } else if (b.phase==='kick') {
      const beats=kickBeats(b);
      if (phase==='kick' && kickCycle(p,beats)<.62 && kickCycle(b.p,beats)>=.62)
        sweep(360,1030,.28,0,.06,(.085+.11*b.drive)*(1-.55*b.p));
    } else if (b.phase==='fly'||b.phase==='breath') {
      if (b.target-b.meters<1.5) return; // The last stroke is a glide into the wall.
      if (phase==='kick'||phase==='splash'||phase==='choke') play(ctx,'left',.105,1.13);
      if (b.stroke<stroke) {
        const power=Math.min(1,b.speed/(5.4*swimTempo(b)));
        // Alternate the two splashes even when the athlete travels nearly
        // four metres per stroke. Keep variation local to the audio.
        const take=++strokeIndex;
        const rate=.86+.23*power+.062*Math.sin(take*2.4);
        if (!play(ctx,take%2?'right':'left',.029+.035*power,rate))
          sweep(1500,370,.34,0,.013,.065);
      }
      // A late press can place the inhale on the next pull, after 'breath'
      // has already ended. Wait for the mouth to clear the water.
      const age=b.clock-b.resultAt;
      if (b.breathCycle>=.32 && age>=.065 && (breath<.32 || age-dt<.065)) {
        if (!play(ctx,'air'+(b.breaths%3),.128,.92+.04*(b.breaths%3)))
          sweep(560,3200,.26,0,.075,.105);
      }
    }
  }
  return {prepare,cue,motion};
}
