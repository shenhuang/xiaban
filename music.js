import {decodeBeach,decodeTracks,startBeach} from './beach-audio.js?v=night124';
import {trickTier} from './snowboard.js?v=night92';
import {waterMusic} from './underwater.js?v=night79';
export {playBeachCue} from './beach-audio.js?v=night124';

// Remote tracks 0–2 form the festival playlist. Bao's vocal is track 3.
// A new run only requests the selected soundtrack, never the whole library.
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

async function chorusBuffer(ctx) {
  const [audio]=await decodeTracks(ctx,[preview(3)],new AbortController(),20000);
  if (audio.duration<chorusEnd) throw new Error('Preview too short');
  // Keep only the refrain. Blend the last 32 ms into the quiet lead-in so
  // the audio thread can wrap without a click, even during a busy frame.
  const rate=audio.sampleRate, first=Math.round(chorusStart*rate);
  if (!audio.getChannelData(0).subarray(first,first+rate).some(sample=>Math.abs(sample)>.0001))
    throw new Error('Silent vocal loop');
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

const local = {
  snow:     ['雪道飞驰','snow-ride'],
  skyline:  ['雪城突围 · 前奏','skyline-intro'],
  skylineMain: ['雪城突围 · 主段','skyline-main'],
  waltz:    ['星雪圆舞曲 · 前奏','ice-waltz-intro'],
  waltzMain: ['星雪圆舞曲 · 主段','ice-waltz-main'],
  bells:    ['铃儿响叮当','jingle-bells'],
  merry:    ['祝你圣诞快乐','merry-christmas'],
  chimes:   ['圣诞铃声','christmas'],
  shanghai: ['外滩霓虹','bund-lights'],
  home:     ['滨江晚风','night-lobby'],
  stadium:  ['江湾起跑','jiangwan-sprint'],
  pool:     ['破浪','pool-current'],
  poolPulse:['破浪','pool-pulse'],
  poolRush: ['破浪','pool-rush'],
  tokyo:    ['海风到站','tokyo-groove'],
  beach:    ['椰风假日','island-sway'],
  beachNight: ['月下潮汐','moon-tide'],
  sealNight: ['月下潮汐 · 海豹变奏','moon-seal'],
  mermaidNight: ['月下潮汐 · 人鱼变奏','moon-siren'],
  playland: ['波波球进行曲','ball-pit-parade'],
  romance:  ['江风里的情书','love-letter'],
  mermaid:  ['椰风假日 · 人鱼变奏','mermaid-tide'],
  seal:     ['椰风假日 · 海豹变奏','seal-hop']
};
function localUrl(id) {
  const url=new URL('./assets/'+local[id][1]+'.mp3',import.meta.url);
  if (id==='seal') url.search='?v=night61';
  return url.href;
}
function themeFor(runner,scene) {
  if (scene==='home' || scene==='playland') return scene;
  if (runner?.mermaid) return 'mermaid';
  if (scene==='romance') return scene;
  if (runner?.seal) return 'seal';
  if (scene==='snow') return runner?.id==='self-heli'?'skyline':runner?.id==='self-bag'?'waltz':scene;
  if (scene==='pool') return 'pool';
  if (scene==='stadium') return scene;
  if (scene==='christmas') return 'christmas';
  if (scene==='festival' || runner?.fortune) return 'festival';
  if (runner?.tokyo) return 'vocal';
  return scene==='beach' || scene==='tokyo' ? scene : 'shanghai';
}

// A soft slap, a spring stretching up, then two diminishing oscillations.
// Use the game's cue voices so muting or leaving the page cancels the tail.
export function playSealJump(tone,sweep,charge=.5) {
  const pitch=.83+.4*Math.max(0,Math.min(1,charge));
  sweep(2600,520,.075,0,.002,.095);
  tone(270,74,.1,0,'sine',.13);
  tone(137*pitch,1040*pitch,.135,.012,'triangle',.13);
  tone(560*pitch,226*pitch,.125,.069,'triangle',.089);
  tone(325*pitch,528*pitch,.2,.127,'sine',.069);
}
function holidayOrder(previous) {
  const first=previous==='bells'?'merry':previous==='merry'?'bells':Math.random()<.5?'bells':'merry';
  return [first,first==='bells'?'merry':'bells','chimes'];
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
  let holiday=[], lastChristmas=read('last-christmas-song','');
  let interruptedSong=null;
  const playlist=()=>theme==='christmas' || theme==='festival';
  const remote=()=>typeof current==='number' && current>=0;
  const selected=()=>current!==-1;
  let clip, decoding, source, started=0, offset=0, decodeAfter=0;
  let arrangement, lastPair, handoff, poolPreview;
  let generation=0, retryTimer, loopTimer, decodeTimer, watchdog, attempts=0;
  let watched, resuming, stale, clock=0, clockAt=0, mediaTime=0, movedAt=0;
  let wantSeek=false, reloadOnReturn=false, resumeOnTap=false, blocked=false;
  const audible=()=>active && volume>0 && !document.hidden;
  const vocal=()=>player.src===chorusUrl;
  const streamUrl=()=>remote() ? (current===3?chorusUrl:preview(current)) : localUrl(current);
  const now=()=>performance.now();
  const onApple=/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);

  // On iOS the hardware can own HTMLMediaElement.volume. Elsewhere only
  // swimmers need the stream in Web Audio, including before the loop loads.
  let volume=.30, musicBus, mediaNode, mediaGain;
  let swimming=false,submerged=false,water;
  let needsGain=false;
  try {
    player.volume=volume;
    needsGain=Math.abs(player.volume-volume)>.001;
  } catch { needsGain=true; }
  if(needsGain) player.crossOrigin='anonymous';

  function setVolume(value) {
    if (!Number.isFinite(value)) return;
    volume=Math.max(0,Math.min(1,value));
    player.muted=volume===0;
    if (!needsGain) player.volume=mediaNode?1:volume;
    if (musicBus) musicBus.gain.value=volume;
  }
  function bus(ctx) {
    if (musicBus?.context!==ctx) {
      musicBus=ctx.createGain();
      musicBus.gain.value=volume;
      musicBus.connect(ctx.destination);
      water=null;
    }
    if (!water && swimming && ctx.createBiquadFilter && ctx.createDelay) {
      water=waterMusic(ctx,musicBus);
      water.submerge(submerged,true);
    }
    return water?.input ?? musicBus;
  }
  function setUnderwater(value,immediate=false) {
    submerged=!!(swimming && value);
    water?.submerge(submerged,immediate);
  }
  function replacePlayer() {
    const old=player;
    old.pause();
    mediaNode.disconnect();
    mediaGain.disconnect();
    mediaNode=mediaGain=null;
    player=old.cloneNode(false);
    player.removeAttribute('src');
    old.replaceWith(player);
    bindMedia();
    setVolume(volume);
  }
  function routeMedia(ctx) {
    if ((!needsGain && !swimming) || !ctx?.createMediaElementSource || ctx.state==='closed') return;
    if (mediaNode?.context===ctx) {
      if (swimming && !water) {
        mediaGain.disconnect();
        mediaGain.connect(bus(ctx));
      }
      return;
    }
    // An element can only be associated with one AudioContext. On recovery
    // replace that one hidden element, preserving the same song and offset.
    if(mediaNode) {
      remember();
      replacePlayer();
      wantSeek=true;
    }
    try {mediaNode=ctx.createMediaElementSource(player);}
    catch {return;} // Leave the native stream playable on limited browsers.
    if (!needsGain) player.volume=1;
    mediaGain=ctx.createGain();
    mediaNode.connect(mediaGain).connect(bus(ctx));
  }

  function session(type) {
    try { if(navigator.audioSession) navigator.audioSession.type=type; } catch {}
  }
  function remember() {
    if (source) {
      offset=Math.max(0,source.context.currentTime-started)%(source.duration ?? source.buffer.duration);
    } else if (selected() && player.src===streamUrl() && !wantSeek && !player.seeking) {
      const value=player.currentTime-(current===3?chorusStart:0);
      if (value>=0 && Number.isFinite(value)) offset=value;
    }
  }
  function stopNode() {
    if (handoff) {
      clearTimeout(handoff);
      handoff=null;
      player.pause();
    }
    if(!source) return;
    source.stop();
    source.disconnect();
    source=null;
    if (mediaGain) {
      mediaGain.gain.cancelScheduledValues(0);
      mediaGain.gain.value=1;
    }
  }
  function stopBeat() {
    if (burst) {burst.stop();burst.disconnect();burst=null;}
  }
  function stop() {
    generation++;
    blocked=false;
    clearTimeout(retryTimer);retryTimer=null;clearTimeout(loopTimer);clearTimeout(decodeTimer);
    clearInterval(watchdog);watchdog=null;
    remember();
    wantSeek=true;
    stopNode();
    stopBeat();
    player.pause();
    water?.submerge(false,true);
  }
  function seek() {
    if(!wantSeek || !selected() || player.src!==streamUrl()) return;
    const target=(current===3?chorusStart:0)+offset;
    try {
      if(Math.abs(player.currentTime-target)>.012) player.currentTime=target;
      if(player.readyState>=1) wantSeek=false;
    } catch { /* WebKit can require metadata before seeking. */ }
  }
  function load(url) {
    generation++;
    blocked=false;
    clearTimeout(retryTimer);retryTimer=null;clearTimeout(loopTimer);
    player.pause();
    player.loop=!playlist() && url!==chorusUrl && !interruptedSong;
    player.preload='auto';
    player.playsInline=true;
    setVolume(volume);
    player.src=url;
    wantSeek=true;
    player.load();
    movedAt=now();mediaTime=-1;
  }
  function prime(runner,enabled,scene) {
    if (!enabled || !volume || document.hidden || audible()) return;
    // Priming the vocal must not spend a playlist slot.
    if(themeFor(runner,scene)!=='vocal' || clip) return;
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
    node.connect(level).connect(bus(ctx));
    level.gain.setValueAtTime(0,ctx.currentTime);
    level.gain.linearRampToValueAtTime(1,ctx.currentTime+.018);
    node.onended=()=>{
      level.disconnect();
      if (source!==node) return;
      // A looping node should end only when we stop it ourselves.
      remember();
      source=null;clip=null;decodeAfter=now()+30000;
      wantSeek=true;
      if (audible()) play(true);
    };
    started=ctx.currentTime-offset;
    try {node.start(0,offset);}
    catch {
      node.disconnect();level.disconnect();
      clip=null;decodeAfter=now()+30000;
      return false;
    }
    player.pause();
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
      if (player.error || player.paused || reload) {
        if(reload && remote() && (player.error || attempts>1) && !(current===3 && clip)) {
          useLocal();
        } else play(reload);
      }
    },delay);
  }
  // Keep the backing playable by itself during streaming. Once decoded, all
  // three stems start at the same sample and only their gains change.
  const poolScore=()=>({pool:true,rotate:false,mix:[1,0,0],controller:new AbortController()});
  function setPoolMix(gains) {
    if (!arrangement?.pool || arrangement.mix===gains) return;
    arrangement.mix=gains;
    source?.mix?.(gains);
  }
  function preparePool(enabled) {
    if (!enabled || !audible()) {
      poolPreview?.controller.abort();
      poolPreview=null;
      return;
    }
    const ctx=getContext?.();
    if (poolPreview || !ctx?.decodeAudioData || ctx===stale) return;
    poolPreview=poolScore();
    prepareScore(ctx,poolPreview,'pool');
  }
  function prepareScore(ctx,pair,main) {
    if (pair.loading || pair.audio) return;
    // Keep only the most recent arrangement.
    // Replaying a course should not decode the same music over and over.
    const key=main+'-'+pair.rotate+'-'+ctx.sampleRate;
    if (lastPair?.key!==key) lastPair=null;
    pair.audio??=lastPair?.audio;
    if (!pair.audio) {
      pair.loading=true;
      const tracks=pair.pool ? [main,'poolPulse','poolRush'] : pair.rotate ? [main,pair.alternate] : [pair.alternate];
      const minSeconds=pair.pool?51.1:pair.snow?38.35:undefined;
      Promise.resolve().then(()=>decodeBeach(ctx,tracks.map(localUrl),pair.controller,minSeconds,pair.pool))
        .then(audio=>{
          if (pair!==arrangement && pair!==poolPreview) return;
          pair.audio=audio;
          lastPair={key,audio};
        })
        .catch(()=>{pair.failed=true;})
        .finally(()=>{
          pair.loading=false;
          if (pair===arrangement && audible() && !source && (pair.audio || player.paused)) play();
        });
    }
  }
  function pairedLoop(ctx) {
    const pair=arrangement;
    if (!pair || pair.failed || !ctx?.decodeAudioData || ctx===stale) return false;
    prepareScore(ctx,pair,theme);
    // While the score is loading, start the native stream on this tap.
    if (!pair.audio || ctx.state!=='running') return false;
    const streaming=!player.paused && player.src===streamUrl() && player.readyState>=2;
    if (streaming) remember();
    const interrupted=()=>{
      if (pair!==arrangement || source!==loop) return;
      remember();stopNode();wantSeek=true;
      pair.failed=true;
      if (audible()) play(true);
    };
    let loop;
    try {loop=startBeach(ctx,bus(ctx),pair.audio,offset,pair.mix,interrupted,streaming,pair.pool?.11:pair.snow?.23:undefined);}
    catch {pair.failed=true;return false;}
    source=loop;
    started=source.started;
    if (streaming) {
      // The element continues until the synchronised nodes are audible.
      // On iOS its dedicated gain fades out over their short entrance.
      if (mediaGain) {
        mediaGain.gain.setValueAtTime(1,ctx.currentTime+.008);
        mediaGain.gain.linearRampToValueAtTime(0,ctx.currentTime+.026);
      }
      handoff=setTimeout(()=>{handoff=null;player.pause();},mediaGain?30:16);
    } else player.pause();
    blocked=false;
    return true;
  }
  function setNight(night) {
    if (arrangement && !arrangement.snow && !arrangement.pool) setMix(night);
  }
  function setSnowChain(chain) {
    if (arrangement?.snow) setMix(Number(trickTier(chain)>=3));
  }
  function setMix(amount) {
    if (arrangement.mix===amount) return;
    arrangement.mix=amount;
    source?.mix?.(amount);
    const next=amount>=.5 ? arrangement.alternate : theme;
    if (current===next) return;
    // With no Web Audio or a failed download, retain a playable single
    // stream and carry the current bar to the other track on a change of scene.
    const streaming=!source && !player.paused && selected();
    if (streaming) remember();
    current=next;
    player.dataset.track=local[current][0];
    if (streaming) play(true);
  }
  function play(reload=false) {
    if (!audible() || !selected() || source) return;
    clearTimeout(retryTimer);retryTimer=null;
    const ctx=getContext?.();
    if (pairedLoop(ctx)) return;
    if (current===3 && (reload || player.paused) && runLoop(ctx)) return;
    if(reload || player.error || player.src!==streamUrl()) load(streamUrl());
    seek();
    if (player.paused) {
      const token=++generation;
      const promise=player.play();
      promise?.catch(error=>{
        if(token!==generation || !audible() || source) return;
        if(current===3) decode(getContext?.());
        if(error.name==='NotAllowedError' && !player.error) {
          // The browser needs a gesture. Reloading the same song cannot
          // grant permission and can download the entire track again.
          blocked=player.paused;
          if(blocked) {clearTimeout(retryTimer);retryTimer=null;}
        } else retry(Boolean(player.error));
      });
    }
    if (current===3 && !decoding && !clip) {
      clearTimeout(decodeTimer);
      decodeTimer=setTimeout(()=>decode(getContext?.()),700);
    }
  }
  function advance() {
    stopBeat();
    if(theme==='christmas') {
      if(!holiday.length) holiday=holidayOrder(lastChristmas);
      current=holiday.shift();
    } else current=chooseFestival(last,Math.random,fortune);
    offset=0;attempts=0;pendingBeat=theme==='festival';wantSeek=true;
    player.dataset.track=remote()?songs[current].label:local[current][0];
    load(streamUrl());play();
  }
  // Keep the network track and its position separate from fallback playback.
  // Retry on reconnect or at the musical boundary, never on every tap.
  function useLocal() {
    if (!audible() || !remote() || source) return;
    stopBeat();
    interruptedSong={id:current,offset};
    current=theme==='vocal'?'tokyo':'shanghai';
    offset=0;wantSeek=true;attempts=0;pendingBeat=false;
    player.dataset.track=local[current][0];
    load(streamUrl());play();
  }
  function retrySong() {
    if(!audible() || !interruptedSong) return;
    ({id:current,offset}=interruptedSong);
    interruptedSong=null;
    player.pause();
    wantSeek=true;
    player.dataset.track=songs[current].label;
    play(true);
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
    routeMedia(ctx);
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
    if(!source && ((player.paused && !player.ended) || (arrangement?.audio && !arrangement.failed))) play();
  }
  // A WebKit session can remain "running" with a frozen clock. Monitor the
  // context and element separately: a frozen stream must not restart a
  // healthy decoded chorus, and a phone call must not draw a new song.
  function monitor() {
    if (!audible() || (blocked && player.paused && !player.error && !source)) return;
    const t=now(), ctx=getContext?.();
    if(ctx && ctx!==watched) renewContext();
    if(ctx && ctx.currentTime!==clock) {
      clock=ctx.currentTime;clockAt=t;
      if(ctx===stale) {
        stale=null;
        if (!source && arrangement?.audio && !arrangement.failed) play();
      }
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
    if(gesture && blocked) {
      blocked=false;
      clockAt=movedAt=now();
    }
    session('playback');
    renewContext(gesture);
    const reload=reloadOnReturn || (resumeOnTap && gesture);reloadOnReturn=false;if(gesture) resumeOnTap=false;
    if(!source && (reload || player.paused || player.error)) {
      if(interruptedSong && player.ended) retrySong();
      else if(playlist() && player.ended) advance();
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
  for(const event of ['pageshow','focus'])window.addEventListener(event,foreground);
  window.addEventListener('online',()=>interruptedSong ? retrySong() : foreground());

  function bindMedia() {
    const bound=player;
    function on(event,handler) {
      bound.addEventListener(event,()=>{if(player===bound)handler();});
    }
    on('loadedmetadata',seek);
    on('timeupdate',checkLoop);
    on('pause',()=>{
      if(!audible() || source || blocked || player.ended || !player.paused || !selected()) return;
      remember();
      if(onApple) resumeOnTap=true;
      retry(onApple);
    });
    on('playing',()=>{
      if(!audible() || source || !selected() || player.src!==streamUrl()) {player.pause();return;}
      blocked=false;
      clearTimeout(retryTimer);retryTimer=null;movedAt=now();resumeOnTap=false;
      if (current===3) {
        if(player.currentTime<chorusStart-.035 || player.currentTime>=chorusEnd) {wantSeek=true;seek();}
        checkLoop();
        return;
      }
      if (player.paused) return;
      if (!remote()) {
        if(theme==='christmas' && current!==lastChristmas) {
          lastChristmas=current;
          store('last-christmas-song',current);
        }
        return;
      }
      if(last!==current){last=current;store('last-festival-song',last);}
      if(!pendingBeat) return;
      pendingBeat=false;
      const ctx=getContext?.();
      if (!ctx || ctx.state!=='running' || player.muted) return;
      beat ||= festivalBeat(ctx);
      const node=ctx.createBufferSource();
      node.buffer=beat;node.connect(bus(ctx));
      node.onended=()=>{node.disconnect();if(burst===node)burst=null;};
      node.start();burst=node;
    });
    on('ended',()=>{
      if(!audible() || source || !player.ended) return;
      if(interruptedSong) retrySong();
      else if(playlist()) advance();
      else {offset=0;wantSeek=true;play();}
    });
    on('error',()=>{
      if(!audible() || source || !player.error) return;
      if(current===3)decode(getContext?.());
      retry(true);
    });
  }
  bindMedia();
  function select(runner,enabled,newRun=false,scene,night=0,rotate=false,underwater=false,chain=0,poolMix) {
    const tidal=scene==='beach' && (rotate || night>0);
    const swimmer=scene==='pool' || scene==='beach' && !!(runner?.seal || runner?.mermaid || runner?.surf || runner?.diver);
    const next=tidal ? (runner?.mermaid?'mermaid':runner?.seal?'seal':'beach') : themeFor(runner,scene);
    // The theatre and city share the beach's phase-locked music bus. Both
    // parts follow one clock, so losing a combo never restarts the score.
    const snow=next==='skyline' || next==='waltz';
    const pool=scene==='pool', paired=tidal || snow || pool;
    if (snow) rotate=true;
    const cy=next==='festival'&&Boolean(runner?.fortune);
    const reset=newRun || next!==theme || cy!==fortune || Boolean(arrangement)!==paired || (paired && arrangement.rotate!==rotate) || swimming!==swimmer;
    active=Boolean(next && enabled && volume>0);
    if(reset || !active) {
      stop();
      if(reset) {
        // Release the local stream before a playlist can request a remote
        // song. Native playback outside the beach keeps its original volume.
        if (!needsGain && mediaNode && !swimmer) replacePlayer();
        swimming=swimmer;
        // A retry resets the playhead, keeping even an in-flight pool load.
        if (!pool || !arrangement?.pool || arrangement.failed) {
          arrangement?.controller.abort();
          if (pool) {
            arrangement=poolPreview && !poolPreview.failed ? poolPreview : poolScore();
            poolPreview=null;
          } else {
            arrangement=paired ? {snow,rotate,alternate:next+(snow?'Main':'Night'),controller:new AbortController()} : null;
          }
        }
        current=-1;offset=0;attempts=0;reloadOnReturn=resumeOnTap=false;
        holiday=[];interruptedSong=null;
        theme=next;fortune=cy;pendingBeat=false;wantSeek=true;
      }
    }
    setUnderwater(active && underwater,true);
    if (tidal) setNight(night);
    if (snow) setSnowChain(chain);
    if (pool && poolMix) setPoolMix(poolMix);
    if(!active){session('auto');return;}
    if(!selected()) {
      if(playlist()){
        session('playback');renewContext();
        advance();
      } else {
        current=next==='vocal'?3:next;offset=0;wantSeek=true;
        player.dataset.track=remote()?songs[current].label:local[current][0];
      }
    }
    resume(true);
  }
  select.prime=prime;
  select.preparePool=preparePool;
  select.setVolume=setVolume;
  select.setNight=setNight;
  select.setSnowChain=setSnowChain;
  select.setPoolMix=setPoolMix;
  select.setUnderwater=setUnderwater;
  return select;
}
