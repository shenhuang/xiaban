// This file is assembled at build time, never evaluated as a script string.
// One closure per race keeps the simulated world, input and audio separate.
import {decodeImage,spriteUrl} from '../assets.js?v=night21';
const maxInputs=8192;
// A track unit spans the same runner heights on phones, tablets and wide screens.
// Only the renderer converts this ratio to pixels.
const trackScale=.289/.268;
function readInputs(rows,due){
  if(!Array.isArray(rows)||rows.length>maxInputs)return [];
  const copy=[];
  let last=0;
  for(const row of rows){
    if(!Array.isArray(row))return [];
    const [at,kind]=row;
    if(row.length!==2||kind!==1||!Number.isSafeInteger(at)||at<last||at>1800*120)return [];
    if(at>due)break; // Never schedule future actions from saved data.
    copy.push(row.slice());
    last=at;
  }
  return copy;
}

let previousStop;
let soundPreference=false;
export async function prepareRace(options) {
  const {role,course,onFrame,onFinish,onError,progress:report=()=>{},inputsLog,onInput,signal}=options;
  const {scene,seed,day,timeLimit,hurdles}=course;
  if(scene!=='stadium'||!Number.isSafeInteger(timeLimit)||timeLimit<30||timeLimit>1800||
     timeLimit%30||typeof hurdles!=='boolean'||!Number.isSafeInteger(seed))throw Error('比赛配置无效');
  if(signal?.aborted)throw new DOMException('已取消比赛','AbortError');
  previousStop?.();
  const host=document.getElementById('raceRoot');
  if(!host)throw Error('缺少赛道容器');
  const root=host.shadowRoot||host.attachShadow({mode:'open'});
  root.innerHTML="TRACK_HUD";
  const $=id=>root.getElementById(id);
  const game=$('game'),canvas=$('track'),sound=$('sound');
  const ctx=canvas.getContext('2d',{alpha:false});
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art={},levels={effects:.7};
  let soundOn=soundPreference,synth,effectsBus,music;
  const selectedMode={...presets.find(p=>p.id==='sprint'),timeLimit,hurdles,
    duel:{locked:true,ownerId:'lufei',day,seed,scene}};
  let stopped=false,scheduled=false,raf=0,origin=0,tick=0;
  previousStop=stop;
  const remove=[];
  let log=[];
  /*TRACK*/
  const selectedRunner=runners.find(r=>r.id===role&&sprintAllowed(role));
  function updateHud(){
    updateLiftCount();
    updateProgress();
  }
  function finishRun(){
    modeTo('over');
    play('finish');
  }
  function drawTrackItems(t){
    for(const item of state.weights){
      if(item.eaten)continue;
      const x=Math.round(heroX+(item.x-state.distance)*stepX);
      const size=Math.round(unit*.65);
      if(x< -size||x>width+size)continue;
      const y=Math.round(floorY-unit*item.y+Math.sin(4*t+item.phase)*unit*.028);
      drawDrink(ctx,item.drink,x,y,size,reduceMotion?0:t);
    }
    for(const foe of state.foes){
      const x=Math.round(heroX+(foe.x-state.distance)*stepX);
      if(x< -unit||x>width+unit)continue;
      const tip=foe.tipped?Math.min(1,(stopTime-state.pit)/.34):0;
      drawHurdle(ctx,x,floorY,unit,tip*tip);
    }
  }
  function drawHero(t){
    const s=state;
    if(s.fall)return drawHurdleFall(stopTime-s.pit);
    const x=heroX,y=floorY-s.air*unit;
    const col=s.leap<0?Math.floor(runPhase(s))%8:s.leap<.32?8:s.leap<.55?9:10;
    const h=Math.round(unit*176/160),w=Math.round(h*192/176);
    shadow(x,unit*(.35-.08*s.air));
    if(s.boost)drawBoost(ctx,s.boost.kind,x,y-unit*.48,unit,t,reduceMotion);
    drawPose(art[s.runner.prefix+'jogger'],col*192,0,192,176,Math.round(x-w/2),
      Math.round(y-h*168/176+pixel*2),w,h);
    const bubbleY=y-unit*1.105;
    if(s.messageTime>0&&bubbleY>hudSize*2.4+unit*.56)speech(s.message,x+unit*.07,bubbleY);
  }
  function stop(){
    if(stopped)return;
    stopped=true;
    cancelAnimationFrame(raf);
    for(const unsubscribe of remove)unsubscribe();
    stopCues();
    if(music){music.pause();music.removeAttribute('src');music.load()}
    synth?.close().catch(()=>{});
    if(previousStop===stop){root.replaceChildren();previousStop=null}
  }
  function listen(el,event,fn,opts){
    el.addEventListener(event,fn,opts);
    remove.push(()=>el.removeEventListener(event,fn,opts));
  }
  function syncAudio(){
    if(!soundOn||document.hidden||mode!=='running'){
      music?.pause();return;
    }
    if(!music){
      music=new Audio('./assets/bund-lights.mp3');
      music.loop=true;music.volume=.3;
    }
    if(music.paused)music.play().catch(()=>{});
  }
  function modeTo(next){
    mode=game.dataset.mode=next;
    syncAudio();
  }
  // Store successful jumps at their physics tick, independent of the display.
  function recordJump(){
    if(!onInput||log.length>=maxInputs)return;
    log.push([tick,1]);
    try{onInput(log.map(row=>row.slice()))}
    catch{ /* Unavailable tab storage should not interrupt a live race. */ }
  }
  function pointer(){
    if(mode!=='running'||stopped)return;
    if(soundOn&&music?.paused)syncAudio();
    const count=state.jumps,queued=state.queued;
    tap();
    if(count!==state.jumps||queued!==state.queued)recordJump();
  }
  function resized(){
    if(!game.clientWidth||!game.clientHeight)return;
    resize();
    // Resizing clears the backing canvas, including during the countdown.
    paint();
  }
  function restore(due){
    log=readInputs(inputsLog,due);
    const audio=soundOn;
    let index=0;
    soundOn=false;
    try{
      // Replay missed physics silently, including input at tick zero. Only
      // new frames after this loop are passed to the network callback.
      while(mode!=='over'){
        while(log[index]?.[0]===tick){
          index++;
          tap();
        }
        if(tick>=due)break;
        tick++;
        update(fixedStep);
      }
    } finally {
      soundOn=audio;
    }
  }
  function inputs() {
    listen(sound,'click',()=>{
      soundOn=soundPreference=!soundOn;
      updateSoundButton();
      if(soundOn)unlockSound();
      setEffectsGain();syncAudio();
      if(soundOn)play('resume');
    });
    listen(game,'pointerdown',event=>{
      if(mode!=='running'||event.button!==0||!event.isPrimary||event.target.closest('button'))return;
      event.preventDefault();
      pointer();
    });
    listen(window,'keydown',e=>{
      if(e.repeat||mode!=='running'||!['Space','ArrowUp','Enter'].includes(e.code))return;
      if(e.composedPath().some(n=>n.matches?.('button,input,select,textarea')))return;
      e.preventDefault();pointer();
    });
    listen(window,'pagehide',stopCues);
    listen(game,'contextmenu',e=>e.preventDefault());
    // Some mobile engines suspend performance.now while the screen is off.
    // Restore the missing part of a short background interval once.
    let hiddenAt=document.hidden?Date.now()-performance.now():null;
    listen(document,'visibilitychange',()=>{
      if(document.hidden)stopCues();
      syncAudio();
      if(document.hidden)hiddenAt=Date.now()-performance.now();
      else{
        if(hiddenAt!=null){
          const missing=Date.now()-performance.now()-hiddenAt;
          if(missing>40&&missing<15000)origin-=missing;
          hiddenAt=null;
        }
        resized();
      }
    });
    listen(window,'resize',resized);
  }
  function packet(){
    return {seq:tick,meters:Math.round(state.meters*100)/100,score:Math.round(state.score),drinks:state.drinkCount,hits:state.hurdleHits};
  }
  // A shared deadline anchors ticks. Replay missed physics after a short
  // background interval, sending only the newest sample to the room.
  function frame(){
    if(stopped)return;
    try{
      const delta=performance.now()-origin;
      if(delta<0){
        const digit=Math.min(3,Math.ceil(-delta/1000));
        if(digit!==shown)showCount(digit);
      }else{
        const due=Math.floor(delta*120/1000),sampleAt=due-due%24;
        if(mode==='countdown'){
          modeTo('running');
          restore(due);
          if(delta<350)showCount(0);
        }
        countdown.hidden=delta>=350;
        let sample;
        while(tick<due&&mode!=='over'){
          tick++;
          update(fixedStep);
          // Compare players at the same 120 Hz simulation tick on every display.
          if(mode==='running'&&tick===sampleAt){
            const pose=state.pit>0?'sit':state.leap>=0?'jump':'run';
            sample={...packet(),pose};
          }
        }
        updateProgress();
        if(mode==='over'){
          if(!state.finished)paint();
          onFinish({...packet(),ms:Math.max(1,Math.round(state.time*1000))});
          return;
        }
        paint();
        if(sample)onFrame(sample);
      }
      if(!stopped)raf=requestAnimationFrame(frame);
    }catch(err){stop();onError?.(err)}
  }
  function start(startAtLocalMs){
    if(stopped||scheduled)return;
    if(!Number.isFinite(startAtLocalMs))throw Error('无效的起跑时间');
    if(!game.clientWidth||!game.clientHeight)throw Error('赛道未显示');
    scheduled=true;
    origin=performance.now()+(startAtLocalMs-Date.now());
    resize();
    inputs();
    modeTo('countdown');
    countdown.hidden=false;
    paint();
    frame();
  }
  try{
    if(!selectedRunner)throw Error('角色不存在');
    if(signal)listen(signal,'abort',stop);
    report(0);
    updateSoundButton();
    $('weights').querySelector('img').src=drinkIcon('sport');
    $('weights').querySelector('img').alt='饮料';
    $('raceClock').hidden=false;
    canvas.setAttribute('aria-label',selectedRunner.name+'，点击或按空格跳跃，'+
      (hurdles?'躲避栏架，':'')+'拾取饮料加速');
    newRound(day);
    const names=[selectedRunner.prefix+'jogger'];
    if(hurdles)names.push(selectedRunner.surf?'surf-sit':selectedRunner.prefix+'cry');
    let completed=0;
    // Superseded requests may share the same image download, but must not
    // touch the new HUD or report completion to the current room.
    await Promise.all(names.map(async name=>{
      const url=spriteUrl(name);
      try{art[name]=await decodeImage(url)}
      catch(err){
        if(stopped||!navigator.onLine)throw err;
        art[name]=await decodeImage(url,()=>{},true);
      }
      if(!stopped)report(Math.round(++completed/names.length*100));
    }));
    if(stopped)throw new DOMException('已取消比赛','AbortError');
    return {start,stop};
  }catch(err){stop();throw err}
}
