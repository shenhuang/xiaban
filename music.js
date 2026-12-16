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
const chorusUrl=preview(3)+'#t='+chorusStart;
const musicVolume=.58;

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

export function chooseFestival(previous,random=Math.random,fortune=true) {
  const roll=random();
  if (previous===0 || previous===1) {
    // The rare song cannot follow itself. P(rare | common) = 1/9 gives
    // 0.9 × 1/9 = 10% over a complete CY playlist.
    return fortune && roll<1/9 ? 2 : 1-previous;
  }
  if (previous===2 || !fortune) return roll<.5 ? 0 : 1;
  return roll<.1 ? 2 : roll<.55 ? 0 : 1;
}

const christmasUrl=new URL('./assets/christmas.mp3',import.meta.url).href;
function themeFor(runner,scene) {
  if (scene==='christmas') return 'christmas';
  if (scene==='festival' || runner?.fortune) return 'festival';
  return runner?.tokyo ? 'tokyo' : '';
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
  let active=false, theme='', fortune=false, current=-1, last=Number(read('last-festival-song',-1));
  let beat, burst, pendingBeat=false;
  let clip, decoding, source, started=0, offset=0, decodeAfter=0;
  let generation=0, retryTimer, loopTimer, decodeTimer, watchdog, attempts=0;
  let watched, resuming, stale, clock=0, clockAt=0, mediaTime=0, movedAt=0;
  let wantSeek=false, reloadOnReturn=false, resumeOnTap=false;
  const audible=()=>active && !document.hidden;
  const vocal=()=>player.src===chorusUrl;
  const streamUrl=()=>current===4 ? christmasUrl : current===3 ? chorusUrl : preview(current);
  const now=()=>performance.now();
  const onApple=/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);

  function session(type) {
    try { if(navigator.audioSession) navigator.audioSession.type=type; } catch {}
  }
  function remember() {
    if (source) {
      offset=Math.max(0,source.context.currentTime-started)%source.buffer.duration;
    } else if (current>=0 && player.src===streamUrl() && !wantSeek && !player.seeking) {
      const value=player.currentTime-(current===3?chorusStart:0);
      if (value>=0 && Number.isFinite(value)) offset=value;
    }
  }
  function stopNode() {
    if(!source) return;
    source.stop();
    source.disconnect();
    source=null;
  }
  function stopBeat() {
    if (burst) {burst.stop();burst.disconnect();burst=null;}
  }
  function stop() {
    generation++;
    clearTimeout(retryTimer);retryTimer=null;clearTimeout(loopTimer);clearTimeout(decodeTimer);
    clearInterval(watchdog);watchdog=null;
    remember();
    wantSeek=true;
    stopNode();
    stopBeat();
    player.pause();
  }
  function seek() {
    if(!wantSeek || current<0 || player.src!==streamUrl()) return;
    const target=(current===3?chorusStart:0)+offset;
    try {
      if(Math.abs(player.currentTime-target)>.012) player.currentTime=target;
      if(player.readyState>=1) wantSeek=false;
    } catch { /* WebKit can require metadata before seeking. */ }
  }
  function load(url) {
    generation++;
    clearTimeout(retryTimer);retryTimer=null;clearTimeout(loopTimer);
    player.pause();
    player.loop=url===christmasUrl;
    player.preload='auto';
    player.playsInline=true;
    player.volume=url===chorusUrl?musicVolume:.35;
    player.src=url;
    wantSeek=true;
    player.load();
    movedAt=now();mediaTime=-1;
  }
  function prime(runner,enabled,scene) {
    if (!enabled || document.hidden || audible()) return;
    const next=themeFor(runner,scene);
    if(next==='christmas') {
      if(player.src!==christmasUrl || player.error) load(christmasUrl);
      return;
    }
    if(next!=='tokyo' || clip) return;
    if(!vocal() || player.error) load(chorusUrl);
    try {player.currentTime=chorusStart;} catch {}
  }
  function runLoop(ctx) {
    if (!audible() || current!==3 || source || !clip || !ctx || ctx.state!=='running' || ctx===stale) return false;
    if (offset>=clip.duration) offset=0;
    const node=ctx.createBufferSource(),level=ctx.createGain();
    node.buffer=clip;
    node.loop=true;
    node.loopStart=0;node.loopEnd=clip.duration;
    node.connect(level).connect(ctx.destination);
    level.gain.setValueAtTime(0,ctx.currentTime);
    level.gain.linearRampToValueAtTime(musicVolume,ctx.currentTime+.018);
    node.onended=()=>level.disconnect();
    started=ctx.currentTime-offset;
    player.pause();
    node.start(0,offset);
    source=node;
    clearTimeout(loopTimer);clearTimeout(retryTimer);retryTimer=null;clearTimeout(decodeTimer);
    return true;
  }
  function decode(ctx) {
    if (!audible() || current!==3 || decoding || clip || !ctx?.decodeAudioData || now()<decodeAfter) return;
    decoding=chorusBuffer(ctx).then(buffer=>{
      clip=buffer;
      if (!audible() || current!==3 || source) return;
      if (player.paused || player.readyState<3 || player.seeking) {
        if(!player.paused) remember();
        runLoop(getContext?.());
      }
    }).catch(()=>{decodeAfter=now()+30000;}).finally(()=>{decoding=null;});
  }
  function checkLoop() {
    clearTimeout(loopTimer);
    if(!audible() || current!==3 || source || !vocal() || player.paused) return;
    const left=chorusEnd-player.currentTime;
    if (left<=.018) {
      offset=0;
      if(runLoop(getContext?.())) return;
      wantSeek=true;seek();
    }
    loopTimer=setTimeout(checkLoop,Math.max(20,Math.min(400,left*1000-14)));
  }
  function retry(reload=false) {
    if (!audible() || source || retryTimer) return;
    const delay=Math.min(14000,650*2**Math.min(attempts++,5));
    retryTimer=setTimeout(()=>{
      retryTimer=null;
      if(!audible() || source) return;
      if (player.error || player.paused || reload) play(reload);
    },delay);
  }
  function play(reload=false) {
    if (!audible() || current<0 || source) return;
    clearTimeout(retryTimer);retryTimer=null;
    const ctx=getContext?.();
    if (current===3 && (reload || player.paused) && runLoop(ctx)) return;
    if(reload || player.error || player.src!==streamUrl()) load(streamUrl());
    seek();
    const token=generation;
    if (player.paused) {
      const promise=player.play();
      promise?.catch(error=>{
        if(token!==generation || !audible() || source) return;
        if(current===3) decode(getContext?.());
        if(error.name!=='NotAllowedError') retry(Boolean(player.error));
      });
    }
    if (current===3 && !decoding && !clip) {
      clearTimeout(decodeTimer);
      decodeTimer=setTimeout(()=>decode(getContext?.()),700);
    }
  }
  function advance() {
    stopBeat();
    current=chooseFestival(last,Math.random,fortune);
    offset=0;attempts=0;pendingBeat=true;wantSeek=true;
    player.dataset.track=songs[current].label;
    load(streamUrl());play();
  }
  function renewContext(gesture=false) {
    if (!audible()) return;
    const ctx=getContext?.(true,gesture?stale:null);
    if (ctx!==watched) {
      if(source && source.context!==ctx) {remember();stopNode();wantSeek=true;}
      watched?.removeEventListener('statechange',onState);
      watched=ctx;stale=null;resuming=null;
      clock=ctx?.currentTime||0;clockAt=now();
      ctx?.addEventListener('statechange',onState);
    }
    if (!ctx || (ctx.state!=='interrupted' && ctx.state!=='suspended')) return;
    if(resuming && !gesture) return;
    // Never let an unresolved Safari resume() prevent a subsequent user tap.
    const ticket={};resuming=ticket;
    const timeout=setTimeout(()=>{if(resuming===ticket)resuming=null;},1200);
    ctx.resume().catch(()=>{}).finally(()=>{
      clearTimeout(timeout);
      if(resuming===ticket)resuming=null;
    });
  }
  function onState() {
    if (!audible()) return;
    if(source && source.context.state==='closed') {
      remember();stopNode();wantSeek=true;
    }
    renewContext();
    if(!source && player.paused && !player.ended) play();
  }
  // A WebKit session can remain "running" with a frozen clock. Monitor the
  // context and element separately: a frozen stream must not restart a
  // healthy decoded chorus, and a phone call must not draw a new song.
  function monitor() {
    if (!audible()) return;
    const t=now(), ctx=getContext?.();
    if(ctx && ctx!==watched) renewContext();
    if(ctx && ctx.currentTime!==clock) {
      clock=ctx.currentTime;clockAt=t;
      if(ctx===stale)stale=null;
    } else if(ctx && t-clockAt>2200 && ctx!==stale) {
      stale=ctx;
      if(source) {
        remember();stopNode();wantSeek=true;
        play();
      }
    }
    if(source) return;
    if(current===3 && !clip && !decoding && decodeAfter && t>=decodeAfter) decode(ctx);
    if(!player.paused && !player.seeking && Math.abs(player.currentTime-mediaTime)>.05) {
      mediaTime=player.currentTime;movedAt=t;attempts=0;remember();
    } else if(t-movedAt>4500 && !retryTimer) {
      movedAt=t;
      if(!player.paused)remember();
      retry(true);
    }
  }
  function resume(gesture=false) {
    if(!audible()) return;
    session('playback');
    renewContext(gesture);
    const reload=reloadOnReturn || (resumeOnTap && gesture);reloadOnReturn=false;if(gesture) resumeOnTap=false;
    if(!source && (reload || player.paused || player.error)) {
      if(current<3 && player.ended) advance();
      else play(reload);
    }
    if(!watchdog) {
      clockAt=movedAt=now();mediaTime=player.currentTime;
      watchdog=setInterval(monitor,700);
    }
  }
  function interrupt() {
    if(!active) return;
    if(onApple && !source)reloadOnReturn=true;
    stop();
  }
  function foreground() {
    if(audible()) resume();
  }
  for(const event of ['pointerup','touchend','keydown','WeixinJSBridgeReady']) {
    document.addEventListener(event,()=>{if(audible())resume(true);},{passive:true});
  }
  document.addEventListener('visibilitychange',()=>document.hidden?interrupt():foreground());
  window.addEventListener('pagehide',interrupt);
  for(const event of ['pageshow','online','focus'])window.addEventListener(event,foreground);

  player.addEventListener('loadedmetadata',seek);
  player.addEventListener('timeupdate',checkLoop);
  player.addEventListener('pause',()=>{
    if(!audible() || source || player.ended || !player.paused || current<0) return;
    remember();
    if(onApple) resumeOnTap=true;
    retry(onApple);
  });
  player.addEventListener('playing',()=>{
    if(!audible() || source || current<0 || player.src!==streamUrl()) {player.pause();return;}
    clearTimeout(retryTimer);retryTimer=null;movedAt=now();resumeOnTap=false;
    if (current===3) {
      if(player.currentTime<chorusStart-.035 || player.currentTime>=chorusEnd) {wantSeek=true;seek();}
      checkLoop();
      return;
    }
    if(player.paused || current===4) return;
    if(last!==current){last=current;store('last-festival-song',last);}
    if(!pendingBeat) return;
    pendingBeat=false;
    const ctx=getContext?.();
    if (!ctx || ctx.state!=='running' || player.muted) return;
    beat ||= festivalBeat(ctx);
    const node=ctx.createBufferSource();
    node.buffer=beat;node.connect(ctx.destination);
    node.onended=()=>{node.disconnect();if(burst===node)burst=null;};
    node.start();burst=node;
  });
  player.addEventListener('ended',()=>{
    if(!audible() || source || !player.ended) return;
    if(current>=3){offset=0;wantSeek=true;play();}
    else advance();
  });
  player.addEventListener('error',()=>{
    if(!audible() || source || !player.error) return;
    if(current===3)decode(getContext?.());
    retry(true);
  });
  function select(runner,enabled,newRun=false,scene) {
    const next=themeFor(runner,scene), cy=Boolean(runner?.fortune);
    const reset=newRun || next!==theme || cy!==fortune;
    active=Boolean(next && enabled);
    if(reset || !active) {
      stop();
      if(reset) {
        current=-1;offset=0;attempts=0;reloadOnReturn=resumeOnTap=false;
        theme=next;fortune=cy;pendingBeat=false;wantSeek=true;
      }
    }
    if(!active){session('auto');return;}
    if(current<0) {
      if(next==='festival'){
        session('playback');renewContext();
        advance();
      } else {
        current=next==='christmas'?4:3;offset=0;wantSeek=true;
        player.dataset.track=next==='christmas'?'圣诞铃声':songs[3].label;
      }
    }
    resume(true);
  }
  select.prime=prime;
  return select;
}
