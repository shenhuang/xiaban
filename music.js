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
const localTrack='海风到站 · 原创器乐';
const localUrl=new URL('./assets/tokyo-groove.mp3',import.meta.url).href;
const musicVolume=.49;

async function chorusBuffer(ctx) {
  const abort=new AbortController();
  const timeout=setTimeout(()=>abort.abort(),20000);
  let data;
  try {
    const response=await fetch(preview(3),{signal:abort.signal});
    if (!response.ok) throw new Error('Preview unavailable');
    data=await response.arrayBuffer();
  } finally { clearTimeout(timeout); }
  const audio=await ctx.decodeAudioData(data);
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
  let clip, pending, retryAfter=0, source, started=0, offset=0;
  let backup, localPending;
  const inTokyo=()=>active && theme==='tokyo' && !document.hidden;
  function loadLocal() {
    if(player.src===localUrl && !player.error) return;
    player.loop=true;
    player.preload='auto';
    player.playsInline=true;
    player.volume=musicVolume;
    player.src=localUrl;
    player.load();
  }
  function prime(runner,enabled) {
    if (!enabled || !runner?.tokyo || document.hidden) return;
    const ctx=getContext?.();
    if (!clip) loadLocal();
    if (!ctx?.decodeAudioData || pending || clip || Date.now()<retryAfter) return;
    // Never block gameplay on the optional remote vocal. The same request
    // survives pauses and restarts, but cannot start music for a new runner.
    pending=chorusBuffer(ctx).then(buffer=>{
      clip=buffer;
      if(inTokyo()) startChorus();
    }).catch(()=>{retryAfter=Date.now()+30000;}).finally(()=>{pending=null;});
  }
  function stopChorus(reset) {
    if (source) {
      offset=(source.context.currentTime-started)%source.buffer.duration;
      source.stop();
      source.disconnect();
      source=null;
    }
    if (backup) {
      if (!reset && player.src===localUrl && player.readyState) {
        player.currentTime=(backup.context.currentTime-started)%backup.buffer.duration;
      }
      backup.stop();backup.disconnect();backup=null;
    }
    if (reset) offset=0;
  }
  function loopBuffer(ctx,buffer,at) {
    const node=ctx.createBufferSource(),level=ctx.createGain();
    node.buffer=buffer;
    node.loop=true;
    node.loopStart=0;
    node.loopEnd=buffer.duration;
    node.connect(level).connect(ctx.destination);
    level.gain.setValueAtTime(0,ctx.currentTime);
    level.gain.linearRampToValueAtTime(musicVolume,ctx.currentTime+.036);
    node.onended=()=>level.disconnect();
    started=ctx.currentTime-at;
    node.start(0,at);
    return node;
  }
  function localAudio(ctx) {
    if(!ctx?.decodeAudioData || source || backup || !inTokyo()) return;
    // Some webviews allow Web Audio but reject HTMLMediaElement.play().
    localPending ||= fetch(localUrl).then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes))
      .catch(()=>null);
    localPending.then(buffer=>{
      if (!buffer) {localPending=null;return;}
      if (!inTokyo() || source || backup || !player.paused || ctx.state!=='running') return;
      backup=loopBuffer(ctx,buffer,player.currentTime%buffer.duration);
    });
  }
  function startChorus() {
    if (!inTokyo() || source) return;
    const ctx=getContext?.();
    if (clip && ctx?.state==='running') {
      source=loopBuffer(ctx,clip,offset);
      if (backup) {backup.stop();backup.disconnect();backup=null;}
      player.pause();
      player.dataset.track=songs[3].label;
      return;
    }
    if (!backup) {
      loadLocal();
      player.dataset.track=localTrack;
      if (player.paused) player.play()?.catch(()=>localAudio(ctx));
    }
    if (ctx && (ctx.state==='suspended' || ctx.state==='interrupted')) {
      ctx.resume().then(()=>{if(ctx.state==='running' && clip) startChorus();}).catch(()=>{});
    }
  }
  // Retry blocked playback on a real touch or after the WeChat bridge starts.
  // Never unmute a saved preference or play over a pause/menu.
  function retry() {
    if (!active || document.hidden || !player.paused || source || backup) return;
    if (theme==='tokyo') startChorus();
    else if (theme==='festival') play();
  }
  for (const event of ['pointerup','touchend','WeixinJSBridgeReady']) {
    document.addEventListener(event,retry,{passive:true});
  }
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
    player.loop=false;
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
  function select(runner,enabled,newRun=false) {
    const next=runner?.fortune?'festival':runner?.tokyo?'tokyo':'';
    active=Boolean(next && enabled);
    const reset=newRun || theme!==next;
    if (reset || !active) stopChorus(reset);
    if(theme==='tokyo' && (!active || next!=='tokyo')) {
      try {if(navigator.audioSession) navigator.audioSession.type='auto';}catch{}
    }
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
        if(player.src===localUrl && player.readyState) player.currentTime=0;
      }
      // Supported on newer iOS versions. Only opt in while music is on.
      try {if(navigator.audioSession) navigator.audioSession.type='playback';}catch{}
      prime(runner,true);
      return startChorus();
    }
    if (reset || current<0 || player.error) {
      failures.clear();
      theme=next;
      return advance(newRun);
    } else if (player.ended && theme==='festival') return advance();
    play();
  }
  select.prime=prime;
  return select;
}
