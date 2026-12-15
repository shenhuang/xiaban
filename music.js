// Only request the active runner's preview when sound is enabled.
const songs = [
  {label:'张平福 · 恭喜恭喜',
   file:'211/v4/1c/c0/3d/1cc03da1-93a8-7965-0617-3962924de115/mzaf_14884351494821060925.plus.aac.p.m4a'},
  {label:'张平福 · 好运来',
   file:'115/v4/8c/36/2e/8c362e20-760c-f296-22a2-57b71cafa9fe/mzaf_8185239251351206741.plus.aac.p.m4a'},
  {label:'巫启贤 · 财神到',
   file:'112/v4/5d/d4/dc/5dd4dcc1-b86d-6b39-c182-93a8bb3393e3/mzaf_231585257677425751.plus.aac.p.m4a'},
  {label:'松原みき · Stay With Me',
   file:'211/v4/e1/28/78/e1287879-74f1-660b-34b7-ad323a612056/mzaf_2961913722097566099.plus.aac.ep.m4a'}
];
const preview=i=>'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview'+songs[i].file;
// Eight bars in the 90-second preview, just before the two vocal pickups.
const chorusStart=60.96, chorusEnd=78.676;

async function chorusBuffer(ctx) {
  const response=await fetch(preview(3));
  if (!response.ok) throw new Error('Preview unavailable');
  const audio=await ctx.decodeAudioData(await response.arrayBuffer());
  if (audio.duration<chorusEnd) throw new Error('Preview too short');
  // Keep only the refrain. Blend the last 32 ms into the quiet lead-in so
  // the audio thread can wrap without a click, even during a busy frame.
  const rate=audio.sampleRate, first=Math.round(chorusStart*rate);
  const frames=Math.round((chorusEnd-chorusStart)*rate), fade=Math.round(rate*.032);
  const clip=ctx.createBuffer(audio.numberOfChannels,frames,rate);
  for (let ch=0;ch<audio.numberOfChannels;ch++) {
    const src=audio.getChannelData(ch), out=clip.getChannelData(ch);
    out.set(src.subarray(first,first+frames));
    for (let i=0;i<fade;i++) {
      const t=(1-Math.cos(Math.PI*i/(fade-1)))/2;
      out[frames-fade+i]=out[frames-fade+i]*(1-t)+src[first-fade+i]*t;
    }
  }
  return clip;
}

export function chooseFestival(previous,random=Math.random) {
  const roll=random();
  if (previous===2) return roll<.5 ? 0 : 1;
  // The rare song cannot repeat. A 1/19 chance after either common song
  // yields a long-run mix of 47.5%, 47.5%, 5%.
  if (previous===0 || previous===1) return roll<1/19 ? 2 : 1-previous;
  return roll<.05 ? 2 : roll<.525 ? 0 : 1;
}

// An original four-stroke drum pickup with a rising gong and a cymbal splash.
// Render once. A local noise sequence keeps the course and playlist RNG unchanged.
function festivalBeat(ctx) {
  const rate=ctx.sampleRate;
  const beat=ctx.createBuffer(1,Math.ceil(rate*1.38),rate);
  const out=beat.getChannelData(0);
  const tau=2*Math.PI;
  let seed=913;
  function noise() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2147483648-1;
  }
  for (const [start,hz,gain] of [[0,118,.21],[.17,166,.12],[.257,147,.14],[.43,94,.25]]) {
    const at=Math.round(start*rate);
    for (let k=0;k<rate*.38;k++) {
      const t=k/rate;
      const phase=tau*(hz*t+1.7*(1-Math.exp(-51*t)));
      const drum=Math.sin(phase)+.28*Math.sin(1.59*phase);
      out[at+k]+=gain*(1-Math.exp(-1200*t))*
        (drum*Math.exp(-14*t)+.59*noise()*Math.exp(-116*t));
    }
  }
  const at=Math.round(.43*rate);
  let prev=0;
  for (let i=at;i<out.length;i++) {
    const t=(i-at)/rate;
    const phase=tau*(360*t-.95*(1-Math.exp(-17*t)));
    const gong=Math.sin(phase)+.62*Math.sin(1.47*phase)+.44*Math.sin(2.32*phase)+.26*Math.sin(3.53*phase);
    const next=noise();
    const splash=(next-prev)*.5+.32*Math.sin(7.92*phase)+.27*Math.sin(11.28*phase);
    prev=next;
    const fade=Math.min(1,(out.length-i)/(.04*rate));
    out[i]+=(1-Math.exp(-310*t))*fade*(.072*gong*Math.exp(-4.8*t)+.13*splash*Math.exp(-9*t));
  }
  return beat;
}

export function createMusic(player,read,store,getContext) {
  let current=-1, active=false, theme='', last=Number(read('last-festival-song',-1));
  const failures=new Set();
  let beat=null, burst=null, pendingBeat=false;
  let clip=null, source=null, started=0, offset=0, fallback=false;
  function stopChorus(reset) {
    if (source) {
      offset=(source.context.currentTime-started)%source.buffer.duration;
      source.stop();
      source.disconnect();
      source=null;
    }
    if (reset) {offset=0;fallback=false;}
  }
  async function startChorus() {
    if (source || document.hidden) return;
    if (fallback) return play();
    const ctx=getContext?.();
    if (ctx?.decodeAudioData) {
      clip ||= chorusBuffer(ctx).catch(()=>null);
      const buffer=await clip;
      // A pause, retry or runner change can complete before the download.
      if (!active || theme!=='tokyo' || document.hidden || source || fallback) return;
      if (buffer) {
        const node=ctx.createBufferSource(), level=ctx.createGain();
        level.gain.value=.35;
        node.buffer=buffer;
        node.loop=true;
        node.loopStart=0;
        node.loopEnd=buffer.duration;
        node.connect(level).connect(ctx.destination);
        node.onended=()=>level.disconnect();
        started=ctx.currentTime-offset;
        node.start(0,offset);
        source=node;
        return;
      }
      clip=null;
    }
    // Some mobile browsers can stream AAC but not decode it in Web Audio.
    fallback=true;
    player.src=preview(3)+'#t='+chorusStart;
    player.currentTime=chorusStart;
    player.volume=.35;
    play();
  }
  player.addEventListener('timeupdate',()=>{
    if (fallback && active && theme==='tokyo' && player.currentTime>=chorusEnd) {
      player.currentTime=chorusStart;
    }
  });
  function stopBeat() {
    pendingBeat=false;
    if (burst) {
      burst.stop();
      burst=null;
    }
  }
  function load(i,accent=false) {
    stopBeat();
    pendingBeat=accent;
    const track=songs[i];
    current=i;
    player.dataset.track=track.label;
    player.volume=.35;
    player.src=preview(i);
  }
  function play() {
    if (!active || document.hidden || !player.paused) return;
    player.play().catch(()=>{ /* The game also works when media is blocked. */ });
  }
  function advance(accent=true) {
    let next=chooseFestival(last);
    if (failures.has(next)) next=[0,1,2].find(i=>i!==last && !failures.has(i));
    if (next===undefined) return;
    load(next,accent);
    play();
  }
  player.addEventListener('playing',()=>{
    if (current<0 || current>=3 || !active || theme!=='festival' || player.paused) return;
    last=current;
    store('last-festival-song',last);
    if (!pendingBeat) return;
    pendingBeat=false;
    const ctx=getContext?.();
    if (!ctx || ctx.state!=='running' || document.hidden || player.muted) return;
    beat ||= festivalBeat(ctx);
    const node=ctx.createBufferSource();
    node.buffer=beat;
    node.connect(ctx.destination);
    node.onended=()=>{
      node.disconnect();
      if (burst===node) burst=null;
    };
    node.start();
    burst=node;
  });
  player.addEventListener('ended',()=>{
    if (active && theme==='festival' && player.ended) advance();
  });
  player.addEventListener('error',()=>{
    if (active && theme==='festival' && player.error && !failures.has(current)) {
      failures.add(current);
      advance(pendingBeat);
    }
  });
  return (runner,enabled,newRun=false)=>{
    const next=runner?.fortune?'festival':runner?.tokyo?'tokyo':'';
    active=Boolean(next && enabled);
    const reset=newRun || theme!==next;
    if (reset || !active) stopChorus(reset);
    if (!active) {
      stopBeat();
      player.pause();
      if (newRun) {current=-1;theme='';}
      return;
    }
    if (next==='tokyo') {
      if (reset || current!==3) {
        stopBeat();
        player.pause();
        theme=next;
        current=3;
        player.dataset.track=songs[3].label;
      }
      return startChorus();
    }
    if (reset || current<0 || player.error) {
      failures.clear();
      theme=next;
      return advance(newRun);
    } else if (player.ended && theme==='festival') return advance();
    play();
  };
}
