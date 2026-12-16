// This file is assembled at build time, never evaluated as a script string.
// One closure per race keeps the simulated world, input and audio separate.
import {decodeImage,spriteUrl} from '../assets.js?v=night21';
import {courseRandom} from '../race.js?v=night24';
import {drawCrush} from '../sophia.js?v=night12';

const maxInputs=4096;
const portraitScale=.289/.268;
function readInputs(rows,due){
  if(!Array.isArray(rows)||rows.length>maxInputs)return [];
  const copy=[];
  let last=0;
  for(const row of rows){
    if(!Array.isArray(row))return [];
    const [at,kind,scale]=row;
    if(!Number.isSafeInteger(at)||at<last||at>36000)return [];
    if(kind===2){
      if(row.length!==3||!Number.isFinite(scale)||scale<.8||scale>64)return [];
    }else if(row.length!==2||(kind!==0&&kind!==1))return [];
    if(at>due)break; // Never schedule future actions from saved data.
    copy.push(row.slice());
    last=at;
  }
  return copy;
}

let previousStop;
let soundPreference=false;
export async function prepareRace(options) {
  const {role,course,onFrame,onFinish,onError,progress:report=()=>{},inputsLog,onInput}=options;
  const {target,scene,seed,day,ownerId}=course;
  if(!['shanghai','beach'].includes(scene)||![1000,2000].includes(target))throw Error('比赛配置无效');
  previousStop?.();
  const host=document.getElementById('raceRoot');
  if(!host)throw Error('缺少赛道容器');
  const root=host.shadowRoot||host.attachShadow({mode:'open'});
  root.innerHTML="TRACK_HUD";
  const $=id=>root.getElementById(id);
  const game=$('game'),canvas=$('track'),hearts=$('lives'),sound=$('sound');
  const ctx=canvas.getContext('2d',{alpha:false});
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art={},levels={effects:.7};
  const waves=createWaves();
  let soundOn=soundPreference,synth,effectsBus,music;
  const progress=createProgress((key,fallback)=>fallback,()=>{},0);
  const selectedMode={...presets.find(p=>p.id==='custom'),target,scene,pace:'fast',
    food:scene==='beach'?'many':'none',weights:'many',fruit:true,wells:false,coffee:false,
    duel:{locked:true,ownerId,day,seed,scene}};
  let stopped=false,scheduled=false,raf=0,origin=0,tick=0;
  previousStop=stop;
  const remove=[];
  const thoughtSeed={layoutRng:(seed^0x59df0b7d)>>>0};
  let log=[],scale=portraitScale;
  /*TRACK*/
  const selectedRunner=allRunners.find(r=>r.id===role);
  function stop(){
    if(stopped)return;
    if(scheduled)lift();
    stopped=true;
    cancelAnimationFrame(raf);
    for(const unsubscribe of remove)unsubscribe();
    waves.stop();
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
      music?.pause();waves.stop();return;
    }
    if(!music){
      const track=scene==='beach'?'island-sway':'bund-lights';
      music=new Audio('./assets/'+track+'.mp3');
      music.loop=true;music.volume=.3;
    }
    if(music.paused)music.play().catch(()=>{});
  }
  function modeTo(next){
    mode=game.dataset.mode=next;
    syncAudio();
  }
  // Events take effect between simulation ticks. A tap with no game effect
  // never enters the log. Held input is only relevant to flight and swimming.
  function record(...event){
    if(!onInput||log.length>=maxInputs)return;
    log.push([tick,...event]);
    try{onInput(log.map(row=>row.slice()))}
    catch{ /* Unavailable tab storage should not interrupt a live race. */ }
  }
  function press(source){
    if((state.runner.flight||state.sea?.wet)&&!state.pit&&!state.sea?.transition)state.input=source;
    tap();
  }
  function pointer(source){
    if(mode!=='running'||stopped)return;
    if(soundOn&&music?.paused)syncAudio();
    const count=state.jumps+state.punches,queued=state.queued,held=!!state.input;
    press(source);
    if(count!==state.jumps+state.punches||queued!==state.queued||held!==!!state.input)record(1);
  }
  function lift(source){
    if(state.input==null||(source!==undefined&&source!==state.input))return;
    releaseInput(source);
    if(mode==='running')record(0);
  }
  function rememberScale(){
    // Only collisions use the ratio, so a rotation needs one scalar, never
    // any device dimensions or identifying information.
    const value=stepX/unit;
    if(mode==='running'&&Math.abs(scale-value)>1e-7){
      scale=value;
      record(2,scale);
    }
  }
  function resized(){
    if(!game.clientWidth||!game.clientHeight)return;
    resize();
    rememberScale();
  }
  function restore(due){
    log=readInputs(inputsLog,due);
    const currentStep=stepX,audio=soundOn;
    let index=0;
    soundOn=false;
    try{
      // Replay missed physics silently, including input at tick zero. Only
      // new frames after this loop are passed to the network callback.
      while(mode!=='over'){
        while(log[index]?.[0]===tick){
          const [,kind,value]=log[index++];
          if(kind===2)scale=value;
          else if(kind===0)releaseInput();
          else if(mode==='running')press(true);
        }
        if(tick>=due)break;
        stepX=scale*unit;
        tick++;
        update(fixedStep);
      }
    } finally {
      stepX=currentStep;
      soundOn=audio;
    }
    // On an abrupt reload the old held pointer may not have sent pointerup.
    lift();
    rememberScale();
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
      if(state.runner.flight||state.sea?.wet)game.setPointerCapture(event.pointerId);
      pointer(event.pointerId);
    });
    for(const kind of ['pointerup','pointercancel','lostpointercapture'])listen(window,kind,e=>lift(e.pointerId));
    listen(window,'keydown',e=>{
      if(e.repeat||mode!=='running'||!['Space','ArrowUp','Enter'].includes(e.code))return;
      if(e.composedPath().some(n=>n.matches?.('button,input,select,textarea')))return;
      e.preventDefault();pointer(e.code);
    });
    listen(window,'keyup',e=>lift(e.code));
    listen(window,'blur',()=>lift());
    listen(window,'pagehide',()=>lift());
    listen(game,'contextmenu',e=>e.preventDefault());
    // Some mobile engines suspend performance.now while the screen is off.
    // Restore the missing part of a short background interval once.
    let hiddenAt=document.hidden?Date.now()-performance.now():null;
    listen(document,'visibilitychange',()=>{
      lift();syncAudio();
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
    return {seq:tick,meters:Math.round(state.meters*100)/100,score:Math.round(state.score)};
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
            const pose=state.pit>0?'sit':state.sea?.wet?'swim':state.leap>=0?'jump':'run';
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
    $('gameInfo').hidden=false;
    $('hunger').hidden=!state.hungry;
    $('buddyStatus').hidden=!selectedRunner.duo;
    $('punchMeter').hidden=!selectedRunner.power;
    modeTo('countdown');
    countdown.hidden=false;
    paint();
    frame();
  }
  let drawCoast,drawBreaker,drawRiver,drawTraffic,openingScene;
  try{
    if(!selectedRunner)throw Error('角色不存在');
    report(0);
    updateSoundButton();
    newRound(day);
    const runner=selectedRunner;
    const names=['heart','heart-empty',state.coins?'coin':'dumbbell',runner.prefix+'jogger',runner.prefix+'dumbbell-lift'];
    if(runner.duo)names.push('duo-buddy');
    if(runner.power)names.push('power-punch','fist');
    if(runner.flight)names.push('flight-flight');
    if(runner.daydream)names.push('sophia-think');
    if(state.sea){
      if(runner.surf)names.push(...marineArt);
      else names.push(...beachMeals,...fruits,'urchin','shore-hurt');
      if(runner.duo)names.push('duo-urchin');
    }else{
      names.push('track','embankment','ferry','taxi','coupe','bus',...foodFor(runner,state.course,day));
      if(runner.fortune&&state.hungry)names.push('cy-snacks');
    }
    const tasks=[async()=>{
      if(state.sea)({drawCoast,drawBreaker}=await import('../coast.js?v=night14'));
      else{
        ({drawRiver,drawTraffic,openingScene}=await import('../scenery.js?v=night21'));
        await openingScene(scene).load();
      }
    },...[...new Set(names)].map(name=>async retry=>{
      art[name]=await decodeImage(spriteUrl(name),()=>{},retry);
    })];
    const total=tasks.length;
    let completed=0;
    async function one(){
      while(!stopped&&tasks.length){
        const task=tasks.shift();
        try{await task(false)}
        catch(err){
          if(stopped)break;
          if(!navigator.onLine)throw err;
          await task(true);
        }
        if(!stopped)report(Math.round(++completed/total*100));
      }
    }
    await Promise.all(Array.from({length:6},one));
    if(stopped)throw new DOMException('已取消比赛','AbortError');
    return {start,stop};
  }catch(err){stop();throw err}
}
