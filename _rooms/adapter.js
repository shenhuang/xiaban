// This file is assembled at build time, never evaluated as a script string.
// One closure per race keeps the simulated world, input and audio separate.
import {decodeImage,spriteUrl} from '../assets.js?v=night75';
import {selfKind,selfKinds,selfRunner} from '../self-runner.js?v=night101';
import {selfSheet} from '../self-art.js?v=night41';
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
let soundPreference;
export async function prepareRace(options) {
  const {role,course,onFrame,onFinish,onError,progress:report=()=>{},inputsLog,onInput,signal,getPeers}=options;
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
  const art={},levels={effects:options.effectsLevel??.7};
  const level=options.musicLevel??.5;
  const musicVolume=.3*(level<=.5?2*level:1+(level-.5)*.8);
  let soundOn=soundPreference??options.audioEnabled??false,synth,effectsBus,music,routed=false;
  const selectedMode={...presets.find(p=>p.id==='sprint'),timeLimit,hurdles,
    duel:{locked:true,ownerId:'lufei',day,seed,scene}};
  let stopped=false,scheduled=false,raf=0,origin=0,tick=0;
  previousStop=stop;
  const remove=[];
  let log=[];
  /*TRACK*/
  // This runner joined after the frozen sprint roster. Rooms always use his running kit.
  runners.push({id:'ziwei',name:'子葳',prefix:'ziwei-',maxLives:4},...selfKinds.map(selfRunner));
  const selectedRunner=runners.find(r=>r.id===role&&sprintAllowed(role));
  function updateHud(){
    updateLiftCount();
    updateProgress();
  }
  function finishRun(){
    modeTo('over');
    stopCues();
    play('finish');
  }
  // The shared track is cosmetic. Remote runners do not enter collision,
  // score or replay state, and their sheets never delay the countdown.
  const nearby=new Map(), loading=new Set(), failed=new Map();
  let lastPeerTime=0,boardBounds,hudBounds;
  function measureBoard(){
    if(!getPeers)return;
    boardBounds=document.getElementById('leader')?.getBoundingClientRect();
    hudBounds=$('hud').getBoundingClientRect();
  }
  function peerSheet(runner,sheet){
    const key=runner.prefix+sheet;
    // Peers can wear the same template as the player. Never look up their
    // art in the player's slot, including the seated hurdle-hit pose.
    if(runner.self)return art['peer-'+key]??=selfSheet(selfKind(runner.id),null,sheet);
    if(art[key])return art[key];
    const retry=failed.get(key);
    if(loading.size<2&&!loading.has(key)&&(!retry||performance.now()>=retry.at)){
      loading.add(key);
      decodeImage(spriteUrl(key),()=>{},!!retry,'low').then(image=>{
        if(!stopped)art[key]=image;
      }).catch(()=>{
        const n=(retry?.n||0)+1;
        failed.set(key,{n,at:n>=3?Infinity:performance.now()+800*n});
      }).finally(()=>loading.delete(key));
    }
  }
  function peerName(name,x,y,opacity){
    if(!name)return;
    const font=clamp(Math.round(unit*.135),12,18);
    const h=font+8;
    ctx.font=font+'px Arcade, -apple-system, "PingFang SC", sans-serif';
    const w=Math.min(Math.ceil(ctx.measureText(name).width)+14,Math.floor(unit*1.02));
    const anchor=state.reverse?width-x:x;
    const left=clamp(Math.round(anchor-w/2),3,width-w-3);
    let top=Math.round(y-h-8);
    // Move a name clear of a pickup directly overhead.
    for(const item of state.weights){
      if(item.eaten)continue;
      const ix=heroX+(item.x-state.distance)*stepX,iy=floorY-unit*item.y;
      if(Math.abs(ix-x)<w/2+unit*.39&&Math.abs(top+h/2-iy)<unit*.42+h/2)
        top=Math.min(top,Math.floor(iy-unit*.42-h));
    }
    // On short displays the board can reach the top of a jump.
    const threshold=boardBounds&&left<boardBounds.right&&left+w>boardBounds.left?boardBounds.bottom+3:6;
    if(top<threshold&&threshold-top<12)top=Math.ceil(threshold);
    if(top<threshold)return;
    const pin=clamp(anchor,left+5,left+w-5);
    ctx.save();
    if(state.reverse){ctx.translate(width,0);ctx.scale(-1,1)}
    ctx.globalAlpha=opacity;
    ctx.fillStyle='#0c1649';
    ctx.fillRect(left,top,w,h);
    ctx.strokeStyle='#79eada';
    ctx.lineWidth=1;
    ctx.strokeRect(left+.5,top+.5,w-1,h-1);
    ctx.fillStyle='#79eada';
    ctx.fillRect(pin-3,top+h,6,2);
    ctx.fillRect(pin-1,top+h+2,2,2);
    ctx.fillStyle='#f4fffe';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.fillText(name,left+w/2,top+h/2+.5,w-8);
    ctx.restore();
  }
  function peerRunner(peer,t,opacity){
    const {runner,sample}=peer;
    const jogger=peerSheet(runner,'jogger');
    if(!jogger){
      peerName(sample.name,heroX+peer.offset*unit,floorY-unit*1.04,opacity);
      return;
    }
    const updateAge=Number.isFinite(sample.updateAge)?sample.updateAge:t-peer.sampleAt;
    const age=clamp(updateAge,0,.35);
    const jumping=sample.pose==='jump',seated=sample.pose==='sit';
    const leap=jumping?(sample.leap>=0?sample.leap+age:t-peer.since+.075):-1;
    const arc=clamp(leap/jumpTime,0,1);
    const air=4*jumpPeak*arc*(1-arc);
    const fallTime=sample.pit>0?stopTime-sample.pit+age:t-peer.since;
    const fall=seated&&fallTime<stopTime?hurdlePose(Math.max(0,fallTime),peer.impactAir):null;
    const x=heroX+peer.offset*unit;
    const y=floorY-unit*(fall?fall.lift:air);
    ctx.save();
    ctx.globalAlpha=opacity*.77;
    shadow(x,unit*(.35-.08*air));
    if(fall){
      const seat=fall.seated&&peerSheet(runner,runner.surf?'sit':'cry');
      ctx.save();
      ctx.translate(Math.max(unit*.4,x-fall.back*unit),y-unit*.5);
      if(!reduceMotion)ctx.rotate(fall.angle);
      ctx.drawImage(seat||jogger,(!seat&&fall.seated?10:fall.frame)*192,fall.row*176,
        192,176,-unit*.6,-unit*.55,unit*1.2,unit*1.1);
      ctx.restore();
    }else{
      const col=air===0?Math.floor(15.3*t)%8:leap<.32?8:leap<.55?9:10;
      const h=Math.round(unit*176/160),w=Math.round(h*192/176);
      ctx.drawImage(jogger,col*192,0,192,176,Math.round(x-w/2),Math.round(y-h*168/176+pixel*2),w,h);
    }
    peerName(sample.name,x,y-unit*(fall?.seated ? .82 : 1.04),opacity);
    ctx.restore();
  }
  function edgeMarker(face,left,cx,cy,r,u,gap){
    const s=state;
    /*EDGE_MARKER*/
  }
  function edgeName(name,left,x,y,maxWidth){
    ctx.save();
    if(state.reverse){ctx.translate(width,0);ctx.scale(-1,1)}
    const font=clamp(Math.round(unit*.135),12,16);
    ctx.font=font+'px Arcade, -apple-system, "PingFang SC", sans-serif';
    const w=Math.min(Math.ceil(ctx.measureText(name).width)+12,maxWidth);
    const start=left?x:x-w;
    ctx.fillStyle='#161640';
    ctx.fillRect(start,y-Math.ceil(font/2)-3,w,font+6);
    ctx.fillStyle='#f4fffe';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(name,start+w/2,y,w-8);
    ctx.restore();
  }
  function drawMarkers(group,left){
    if(!group.length)return;
    // Same anchors as challenge mode. Use the sky above the drink lane,
    // stacking around the anchor on phones and fanning inwards on short screens.
    const r=Math.round(clamp(Math.min(width,floorY)*.06,15,32));
    const u=Math.max(1.5,Math.round(r/10));
    const side=Math.max(hudBounds.left,width-hudBounds.right);
    const margin=Math.round(r+8*u+side);
    const label=Math.max(14,Math.round(r*.72))+4;
    const row=2*r+label+2*u+6, bottom=floorY-2.06*unit-r-label;
    const top=hudBounds.bottom+10+r;
    const rows=clamp(1+Math.floor((bottom-top)/row),1,group.length);
    const cols=Math.ceil(group.length/rows),span=(rows-1)*row;
    const first=Math.round(clamp(floorY*.405-span/2,top,bottom-span));
    const step=Math.max(2*r+11*u,Math.ceil((label-4)*.74*(String(group.at(-1).gap).length+1))+16);
    const besideRank=boardBounds&&first-r-4<boardBounds.bottom&&first+span+r+label+4>boardBounds.top;
    const space=(besideRank?(left?boardBounds.left:width-boardBounds.right):width/2)-5;
    const needed=margin+(cols-.5)*step;
    const scale=clamp(space/needed,.5,1);
    const names=group.some((a,i)=>group.some((b,j)=>i!==j&&a.runner===b.runner));
    const spare=names?Math.min(96,Math.floor((space-needed)/cols)):0;
    const extra=spare>=48?spare:0;
    // Short square viewports can leave less than one row beside the rank.
    ctx.save();
    if(scale<1){
      const x=(state.reverse?!left:left)?0:width;
      ctx.translate(x,first);ctx.scale(scale,scale);ctx.translate(-x,-first);
    }
    for(let i=0;i<group.length;i++){
      const {runner,gap,name}=group[i];
      const offset=margin+(step+extra)*Math.floor(i/rows);
      const cx=left?offset:width-offset;
      const cy=first+row*(i%rows);
      const face=peerSheet(runner,'avatar')||(!runner.self&&art[runner.prefix+'jogger']);
      edgeMarker(face,left,cx,cy,r,u,gap);
      if(name&&extra&&group.some((p,j)=>j!==i&&p.runner===runner))
        edgeName(name,left,cx+(left?1:-1)*(r+5),cy,extra-6);
    }
    ctx.restore();
  }
  function drawPeers(t){
    if(!getPeers||mode!=='running')return;
    const dt=clamp(t-lastPeerTime,0,.25);
    lastPeerTime=t;
    const chosen=[],left=[],right=[];
    // Keep a stable selection on ties. Reserve the player's position and
    // split the nearest pack horizontally without moving anyone off the ground.
    const peers=(getPeers()||[]).filter(p=>Number.isFinite(p.delta))
      .sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta)+(nearby.has(b.id)?2:0)-(nearby.has(a.id)?2:0));
    for(const sample of peers){
      const {id,role,delta,pose}=sample;
      const runner=runners.find(r=>r.id===role);
      if(!runner)continue;
      const distance=delta*trackScale/metersPerUnit;
      const tied=Math.abs(distance)<.025;
      const split=tied&&chosen.some(v=>v>0)&&!chosen.some(v=>v<0);
      const side=distance<-.025||split?-1:1;
      const gap=side<0?Math.min(1.04,heroX/unit-.39):1.04;
      const edge=(side<0?heroX:width-heroX)/unit;
      let target=side*Math.max(gap,Math.min(Math.abs(distance),edge-.13));
      for(const v of chosen)if(Math.abs(v-target)<1.02)target=v+side*1.04;
      const center=heroX+target*unit;
      if(Math.abs(distance)>=edge+.6||center<unit*.12||center>width-unit*.12){
        // A runner and their HUD marker are mutually exclusive, even on
        // the frame they leave the road or switch sides after a turn.
        nearby.delete(id);
        const group=(state.reverse?side>0:side<0)?left:right;
        group.push({runner,name:sample.name,gap:Math.round(Math.abs(delta))});
        continue;
      }
      chosen.push(target);
      let peer=nearby.get(id);
      if(!peer||peer.runner!==runner){
        peer={runner,offset:target,opacity:0};
        nearby.set(id,peer);
      }
      if(peer.sample?.pose!==pose){
        peer.since=t;
        peer.impactAir=peer.sample?.air||0;
      }
      if(peer.sample?.seq!==sample.seq||peer.sampleAt==null)peer.sampleAt=t;
      peer.sample=sample;
      peer.target=target;
      peer.seen=t;
    }
    drawMarkers(left,true);
    drawMarkers(right,false);
    const occupied=[0];
    for(const [id,peer] of nearby){
      peer.opacity=clamp(peer.opacity+(peer.seen===t?1:-1)*dt*7,0,1);
      if(peer.seen!==t&&!peer.opacity){nearby.delete(id);continue}
      peer.offset+=(peer.target-peer.offset)*(1-Math.exp(-dt*12));
      const separation=Math.min(...occupied.map(x=>Math.abs(x-peer.offset)));
      const clear=clamp((separation-.46)*5,0,1);
      if(clear&&peer.opacity){
        occupied.push(peer.offset);
        peerRunner(peer,t,peer.opacity*clear);
      }
    }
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
    nearby.clear();
    for(const unsubscribe of remove.splice(0))unsubscribe();
    if(music){music.pause();music.removeAttribute('src');music.load()}
    releaseEffects();
    if(previousStop===stop){root.replaceChildren();previousStop=null}
  }
  function listen(el,event,fn,opts){
    el.addEventListener(event,fn,opts);
    remove.push(()=>el.removeEventListener(event,fn,opts));
  }
  function releaseEffects(){
    // Results dispose the track in the same frame as the 820 ms fanfare.
    // Only let that chord ring out, never a replay or an abandoned run.
    let timer;
    function close(){
      clearTimeout(timer);
      for(const unsubscribe of remove.splice(0))unsubscribe();
      stopCues();
      synth?.close().catch(()=>{});
    }
    if(mode!=='over'||!voices.size||!canPlayCue()||options.roomSignal?.aborted)return close();
    if(options.roomSignal)listen(options.roomSignal,'abort',close);
    listen(document,'visibilitychange',close);
    listen(window,'pagehide',close);
    listen(synth,'statechange',()=>{if(synth.state!=='running')close()});
    timer=setTimeout(close,1000);
  }
  function preloadMusic(){
    if(stopped||!soundOn||!musicVolume||music||document.hidden)return;
    music=new Audio();
    music.loop=true;
    music.preload='auto';
    try{music.volume=musicVolume}catch{}
    if(Math.abs(music.volume-musicVolume)>.001)music.crossOrigin='anonymous';
    music.src='./assets/jiangwan-sprint.mp3';
  }
  function musicPlayer(){
    preloadMusic();
    // iOS can keep element volume at 100%. Route just this stream through
    // a separate gain so the user's music slider remains independent of SFX.
    if(!routed && music.crossOrigin && synth?.createMediaElementSource){
      try{
        const gain=synth.createGain();
        gain.gain.value=musicVolume;
        synth.createMediaElementSource(music).connect(gain).connect(synth.destination);
        routed=true;
      }catch{}
    }
    return music;
  }
  function armAudio(){
    if(stopped||!soundOn||document.hidden)return;
    unlockSound();
    if(!musicVolume||music)return;
    // Ready and Start are user gestures. Unlock the same element that the
    // server countdown will start later, without emitting lobby audio.
    const player=musicPlayer();
    player.play().catch(()=>{});
    player.pause();
  }
  function syncAudio(){
    // A forced start can skip the Ready gesture. Fetch during the server's
    // countdown without starting the player or creating an AudioContext.
    if(mode==='countdown')preloadMusic();
    if(stopped||!soundOn||document.hidden||mode!=='running'){
      music?.pause();return;
    }
    // A runner can keep cues enabled with the music slider at zero.
    if(musicVolume||levels.effects)unlockSound();
    if(!musicVolume)return;
    const player=musicPlayer();
    if(player.error)player.load();
    if(player.paused)player.play().catch(()=>{});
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
  let restoring=false,replayIndex=0,queuedJump=false;
  function pointer(){
    if(mode!=='running'||stopped)return;
    if(restoring){queuedJump=true;return}
    if(soundOn&&music?.paused)syncAudio();
    const count=state.jumps,queued=state.queued;
    tap();
    if(count!==state.jumps||queued!==state.queued)recordJump();
  }
  function resized(){
    if(!game.clientWidth||!game.clientHeight)return;
    resize();
    measureBoard();
    // Resizing clears the backing canvas, including during the countdown.
    paint();
  }
  function restore(due){
    const audio=soundOn,deadline=performance.now()+6;
    soundOn=false;
    try{
      // Replay silently in short slices. A long lock or refresh can mean
      // thousands of ticks. Yield between slices without sending stale data.
      while(mode!=='over'){
        while(log[replayIndex]?.[0]===tick){
          replayIndex++;
          tap();
        }
        if(tick>=due)break;
        tick++;
        update(fixedStep);
        if((tick&127)===0&&tick<due&&performance.now()>=deadline)return false;
      }
      return true;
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
    listen(window,'online',()=>failed.clear());
    listen(game,'touchend',()=>{if(music?.paused&&mode==='running')syncAudio()},{passive:true});
    listen(game,'contextmenu',e=>e.preventDefault());
    // Some mobile engines suspend performance.now while the screen is off.
    // Restore only the missing part of the room's 90s recovery window.
    // Both page and visibility events can fire during a single suspension.
    let hiddenAt=document.hidden?Date.now()-performance.now():null;
    function hidden(){
      stopCues();
      music?.pause();
      hiddenAt??=Date.now()-performance.now();
    }
    function visible(){
      if(hiddenAt==null||document.hidden)return;
      const missing=Date.now()-performance.now()-hiddenAt;
      if(missing>40&&missing<=90000)origin-=missing;
      hiddenAt=null;
      resized();
      syncAudio();
    }
    listen(window,'pagehide',hidden);
    listen(window,'pageshow',visible);
    listen(document,'visibilitychange',()=>{
      if(document.hidden)hidden();else visible();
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
          log=readInputs(inputsLog,due);
          restoring=true;
          if(delta<350)showCount(0);
        }else if(!restoring&&due-tick>60){
          // This page was suspended in place. Its recorded inputs have
          // already been applied, unlike a replay after a reload.
          replayIndex=log.length;
          restoring=true;
        }
        countdown.hidden=delta>=350;
        if(restoring){
          if(!restore(due)){
            if(!stopped)raf=requestAnimationFrame(frame);
            return;
          }
          restoring=false;
          if(queuedJump){queuedJump=false;pointer()}
        }
        let sample;
        while(tick<due&&mode!=='over'){
          tick++;
          update(fixedStep);
          // Compare players at the same 120 Hz simulation tick on every display.
          if(mode==='running'&&tick===sampleAt){
            const pose=state.pit>0?'sit':state.leap>=0?'jump':'run';
            // The receiving client interpolates the original jump and hurdle arcs
            // between samples. Millisecond precision also covers the landing frame.
            const round=n=>Math.round(n*1000)/1000;
            sample={...packet(),pose,air:round(state.air),leap:round(state.leap),pit:round(state.pit)};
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
  function start(startAtLocalMs,opponents=[]){
    if(stopped||scheduled)return;
    if(!Number.isFinite(startAtLocalMs))throw Error('无效的起跑时间');
    if(!game.clientWidth||!game.clientHeight)throw Error('赛道未显示');
    scheduled=true;
    origin=performance.now()+(startAtLocalMs-Date.now());
    resize();
    measureBoard();
    for(const id of new Set(opponents)){
      const runner=runners.find(r=>r.id===id);
      if(runner)peerSheet(runner,'jogger');
    }
    inputs();
    modeTo('countdown');
    countdown.hidden=false;
    paint();
    frame();
  }
  try{
    if(!selectedRunner)throw Error('角色不存在');
    if(signal)listen(signal,'abort',stop);
    // A reconnect can already be past GO. Overlap the fetch with sprite loads.
    if(options.starting)preloadMusic();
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
      if(selectedRunner.self){
        art[name]=selfSheet(selfKind(role),options.photo??null,name.slice(selectedRunner.prefix.length));
      }else{
        const url=spriteUrl(name);
        try{art[name]=await decodeImage(url)}
        catch(err){
          if(stopped||!navigator.onLine)throw err;
          art[name]=await decodeImage(url,()=>{},true);
        }
      }
      if(!stopped)report(Math.round(++completed/names.length*100));
    }));
    if(stopped)throw new DOMException('已取消比赛','AbortError');
    return {start,stop,armAudio};
  }catch(err){stop();throw err}
}
