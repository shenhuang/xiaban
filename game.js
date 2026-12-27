import {newSwim,swimCourse,stepSwim,pressSwim,releaseSwim,nextFinish,swimEnd} from './swim.js?v=night122';
import {nextPoolPose,poolHomeFrame,drawPoolHome} from './swim-home.js?v=night122';
import {createSwimAudio,poolMix,poolUnderwater} from './swim-audio.js?v=night124';
import {poolRecord,poolOpponent,poolGhost,poolGap,recordSwim} from './swim-duel.js?v=night125';
import {drawSwim,drawPoolPreview,poolPortrait,swimTime,swimKey,swimSplit,createSwimPicker} from './swim-stage.js?v=night123';
import {drawTetheredBuddy,buddyLead,buddyDelay} from './companion.js?v=night100';
import {juice,juiceIcon,drawJuice,takeJuice,showJuice} from './juice.js?v=night99';
import {runGuide} from './run-guide.js?v=night124';
import {homeImages,parkArt,juiceArt,previewProps} from './home-assets.js?v=night126';
import {lessonActions,runningTips} from './lessons.js?v=night124';
import {initPause} from './pause.js?v=night125';
import {snowOpponent} from './snow-replay.js?v=night92';
import {grabElapsed} from './snow-effects.js?v=night95';
import {selfKind} from './self-runner.js?v=night101';
import {updateSnowSpeed} from './snow-speed.js?v=night108';
import {updateSnowRank} from './snow-rank.js?v=night95';
import {drawTrail} from './afterimages.js?v=night88';
import {createBoardAudio} from './board-audio.js?v=night98';
import {drawSnowHall} from './snow-hall.js?v=night74';
import {drawBoarder,drawBoarderCard} from './boarder-art.js?v=night97';
import {drawPark,christmasVisit,drawBoardGuest} from './snow-park.js?v=night100';
import {snowName,snowGoal,goalName,goalKey,snowTip,startSnow,advanceStage,stepSnow,jumpSnow,releaseSnow,cancelSnow,metresPerStep,turnSeconds,trickTier,isRankUp} from './snowboard.js?v=night92';
import {createSnowPicker} from './snow-picker.js?v=night100';
import {runningLine,trackTop} from './lane.js?v=night71';
import {drawCouple} from './couple.js?v=night71';
import {pickerBack} from './picker-header.js?v=night71';
import {scheduleBottle,startMagic,collectMagic,advanceMagic,endDream,magicTip} from './mermaid.js?v=night74';
import {drawMermaidCard,drawChange,drawBottle,drawScales,showMermaidStory} from './mermaid-art.js?v=night69';
import {drawFoam,foamSeconds} from './mermaid-foam.js?v=night74';
import {drawDiver} from './diver-art.js?v=night56';
import {drawPlayland,drawPlayCard,drawBallWipe} from './playland.js?v=night74';
import {maskAge,drawMask,drawPoolJump} from './pool.js?v=night83';
import {drawPinwheel,pinwheelId,pinwheelName,loveHeart,pickupSprite} from './prizes.js?v=night112';
import {drawGum,gumPop,gumEnd} from './gum.js?v=night58';
import {gum,milk,toyMenu} from './toys.js?v=night71';
import {drawChaseCard} from './chase-card.js?v=night54';
import {chaseCourse,newChase,medkitSprite,chaseScale,pursue,dashOffset,drawHound,drawBarrier,drawEncounter,encounterLead,scheduleHound,advanceHound,wakeHound} from './chase.js?v=night74';
import {createChasePicker} from './chase-picker.js?v=night112';
import {playDog,prepareDog} from './dog-sound.js?v=night52';
import {relayURL,makeChallengeUrl,readChallenge,resultAgainst,showInvitation,drawGhost,swimPose} from './challenge.js?v=night125';
import {drinksFor,takeDrink,drawDrink,drawBoost,drinkIcon} from './drinks.js?v=night32';
import {createJoin} from './invites.js?v=night124';
import {recordGhost} from './ghost.js?v=night83';
import {createSettings} from './settings.js?v=night37';
import {drawSnow,createSnowSteps} from './snow.js?v=night18';
import {ziwei,runners,variants,chen,surfer,nezhaDuoLine,builtIns,unlockKey,createDebugSave,runnerProgress} from './runners.js?v=night126';
import {drawDuoCard} from './duo-card.js?v=night67';
import {drawGymCard} from './gym.js?v=night66';
import {showPowerReveal} from './power-card.js?v=night66';
import {createPersistence} from './persistence.js?v=night126';
import {createWaves} from './waves.js?v=night51';
import {drawSeal,drawSealCard,gulpTime,sealCarry} from './seal-art.js?v=night55';
import {initSeal,launchSeal,advanceSeal,aimSeal,sealCost,chargeCost,spendEnergy,tryVisit,drawSealVisit,sealReply,penguins,penguinIcon,drawChick,drawSealTease,sealLead,frameSpan,alarmMark} from './seal.js?v=night99';
import {drawCrossing,crossingSound,waterCover,diveHop} from './seal-shore.js?v=night121';
import {createMusic,playSealJump,playBeachCue} from './music.js?v=night124';
import {tideNames,tides,beachLight,opensAtNight,diveEvents,startSpray} from './tide.js?v=night99';
import {drawFlyingFish,drawOctopus,nightMenu,nightWater} from './nocturne-art.js?v=night83';
import {foeArt,seaImages} from './sea-assets.js?v=night100';
import {drawDive,inkScreen} from './deep-sea.js?v=night83';
import {drawCoast,drawBreaker} from './coast.js?v=night121';
import {supplies,seafoodMenu,breakerTime,newSea,advanceTide,swim,fillSea,crawlCrabs,reserveEelLane,drawRider,drawVisitor,drawSurfCard} from './surf.js?v=night99';
import {newCrush, crushSpeed, afterRunning, think, drawCrush} from './sophia.js?v=night71';
import {canPool, canSnow, isWaterScene, scenes, presets, romancePresets, layoutSpeed, courseRandom, isSprint, isDrinkTrack, sprintAllowed, durationLabel, drinkWine, wineDuration, advanceRun, refreshPace, addLift, resetCombo, startCourse, fillCourse, paceScale, stopTime, metersPerUnit, mealInterval, mealSeconds, foodFor, pickupKind, punchInterval, punchCapacity} from './race.js?v=night124';
import {defaultMap,createSelections,mapNames} from './selections.js?v=night125';
import {createMapPicker} from './map-picker.js?v=night125';
import {createModePicker} from './modes.js?v=night125';
import {sceneForToday,romanceDay,untilMidnight} from './calendar.js?v=night74';
import {legs,relayCourse,nextRelay,relayTotal,relayClock,relayKey} from './relay.js?v=night125';
import {currentEvent,timeLeft,dogEntry,dogWeek,dogPractice,dogAvailable,validDogSave} from './weekly.js?v=night126';
import {createWeeklyUI} from './weekly-ui.js?v=night126';
import {createHoundPage} from './hound-page.js?v=night126';
import {houndImages} from './hound-art.js?v=night126';
import {drawHoundCard} from './hound-card.js?v=night126';
import {createRelayPanel} from './relay-ui.js?v=night125';
import {bindRecap,renderRun} from './summary.js?v=night125';
import {showFishStory,drawFlightCard} from './fish.js?v=night66';
import {drawRiver,riverTiles,drawRiverTrack,drawTraffic,districtAt,openingScene,flightSkyline} from './scenery.js?v=night124';
import {drawStadium} from './stadium.js?v=night74';
import {drawHurdle,hurdlePose} from './hurdles.js?v=night31';

import {createLoader,decodeImage,spriteUrl,spritePrefix,shoreSheet} from './assets.js?v=night75';
import {createRoster} from './secrets.js?v=night126';
import {encounterRound,scheduleVisit,drawGreeting,greetingDuration,visitorX} from './greeting.js?v=night83';

import {createSelfSlot} from './self-slot.js?v=night101';
import {openStudio} from './self-page.js?v=night124';

if (window.nightStyles) await window.nightStyles;

const $ = id => document.getElementById(id);
const game = $('game');
// Pages sets Last-Modified for the deployed document on every build.
// Read the document's own timestamp so refreshes and client clocks cannot change it.
const published = new Date(document.lastModified);
if (Number.isFinite(published.getTime())) {
  const stamp=$('publishedAt');
  stamp.dateTime=published.toISOString();
  const fields=new Intl.DateTimeFormat('sv-SE',{
    timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  });
  stamp.textContent='上次发布 '+fields.format(published);
}
const canvas = $('track');
const ctx = canvas.getContext('2d', {alpha: false});
const hearts = $('lives');
const start = $('start');
const dialog = $('dialog');
const rosterBack=pickerBack($('dialogTitle'),'rosterBack',()=>{
  if (mode==='choosing') returnHome();
});
const again = $('again');
const pause = $('pause');
const sound = $('sound');
const report = $('report');
const choose = $('choose');
const difficulty = $('difficulty');
const picker = $('picker');
const roster = picker.querySelector('.roster');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let reduceMotion = motionPreference.matches;
motionPreference.addEventListener('change',()=>{
  reduceMotion=motionPreference.matches;
  if (mode==='ready' && state) paint();
});
// A QA session may switch every form but never writes a normal save.
const debugParams=new URLSearchParams(location.search);
const testSave=createDebugSave(debugParams);
const debugMode=!!testSave;
const mermaidPreview=debugMode && debugParams.get('story')==='mermaid';
const fishPreview=debugMode && debugParams.get('story')==='fish';
let powerPreview=debugMode && debugParams.get('story')==='power';
let noticeTimer;
function saveNotice(text) {
  const notice=$('saveNotice');
  notice.textContent=text;
  notice.hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{notice.hidden=true;},4500);
}
const saves=createPersistence({testSave,onError:()=>saveNotice('当前浏览器无法保存进度，仍可继续游戏')});
const {read:readPreference,store:storePreference}=saves;
const art = {};
const prepare=createLoader(art);

// Only the helicopter and bag switch stages at seven tricks. Warm their
// scenery on selection. The indoor hall stays playable even while offline.
let drawSnowStage,stageRequest,stageAttempt=0;
function warmStage(runner) {
  const kind=selfKind(runner.id);
  if ((kind!=='heli' && kind!=='bag') || drawSnowStage || stageRequest) return;
  stageRequest=loadStage().finally(()=>{stageRequest=null;});
}
async function loadStage() {
  for (let i=0;i<3 && !drawSnowStage;i++) {
    const url='./snow-stage.min.js?v=night121'+(stageAttempt?'&retry='+stageAttempt:'');
    stageAttempt++;
    let timer;
    try {
      const task=import(url).then(module=>{
        drawSnowStage??=module.drawSnowStage.bind(null,drawSnowHall,grabElapsed);
      });
      await Promise.race([task,new Promise(resolve=>{timer=setTimeout(resolve,8000);})]);
    } catch {
      if (i<2) await new Promise(resolve=>setTimeout(resolve,i?1400:450));
    } finally {clearTimeout(timer);}
  }
}
const waves=createWaves();
const snowSteps=createSnowSteps();
const boardAudio=createBoardAudio();
const swimAudio=createSwimAudio(tone,sweep,startCue);
const music=$('tokyoMusic');
const selectMusic=createMusic(music,readPreference,storePreference,(recover=false,stale=null)=>{
  if (recover && soundOn && !document.hidden) {
    if (stale && stale===synth) {
      if (synth.state!=='closed') synth.close().catch(()=>{});
      synth=null;
    }
    if (!synth || synth.state==='closed') unlockSound();
  }
  return synth;
});
function syncMusic(newRun=false) {
  if (mode==='weekly') return dogAudio(dogPage.running,newRun);
  if (!state) return;
  const menu=!newRun&&['ready','choosing','modes'].includes(mode);
  const active=soundOn && (menu || newRun || mode==='running' || previewMusic) && !document.hidden;
  if (!active || menu || levels.effects===0) {waves.stop();snowSteps.stop();}
  if (!active || mode!=='running' || !levels.effects) boardAudio.stop();
  if (state?.board && synth && soundOn && levels.effects && (newRun || mode==='running' || mode==='countdown')) boardAudio.prepare(synth,selectedRunner);
  if (state?.swimmer && active && levels.effects) swimAudio.prepare(synth);
  const beach=!menu && state?.scene==='beach';
  const night=beach && newRun ? Number(opensAtNight(state.course.tide,selectedRunner)) : beach ? beachLight(state).night : 0;
  // The seal's home preview is ashore. Start filtering the opening stream
  // on the Start gesture instead of waiting for the course art to load.
  const under=state?.swimmer ? !newRun && poolUnderwater(state.swimmer) : beach && (newRun ? selectedRunner.seal || selectedRunner.mermaid : state.sea?.wet);
  selectMusic(selectedRunner,active && levels.music>0,newRun,menu?'home':state?.scene,night,beach && state.course.tide==='cycle',under,
    newRun?0:state?.board?.chain || 0,state?.swimmer && poolMix(newRun ? null : state.swimmer));
  if (menu) selectMusic.preparePool(state?.scene==='pool');
}
function beachCue(kind) {
  if (canPlayCue()) playBeachCue(tone,sweep,kind);
}
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const ink = '#281e46';

let best=saves.best();
const selections=createSelections(readPreference,storePreference);
let selectedMode=selections.initial;
const debugTide=debugMode && tides.includes(debugParams.get('tide'));
if (debugTide) selections.setTide(debugParams.get('tide'));
if (debugMode && scenes.includes(debugParams.get('scene'))) {
  const scene=debugParams.get('scene');
  const preset=debugTide && scene==='beach'?'medium':'custom';
  selectedMode=selections.select(presets.find(item=>item.id===preset));
  selections.choose({id:testSave.get('runner')},scene,selectedMode);
}
if (debugMode && debugParams.get('scene')==='pool' && testSave.get('runner')===surfer.id)
  selections.choose(surfer,'pool',selectedMode);
let regularMode=selectedMode, rival=null, runChoice;
const invite=$('challengeInvite'), ghostPace=$('ghostPace');
const mapPicker=createMapPicker(art,prefetchImage,runner=>slot.preview(runner),()=>slot.profile);
let modePicker;
function showMaps(scene) {
  if (rival || state.chase || mode!=='ready') return;
  unlockSound();
  modeTo('modes');
  const runner=preferredRunner;
  mapPicker.open(scene,defaultMap(runner),runner,stadiumSeed,(choice,tide)=>{
    if (choice!==undefined) {
      if (choice!=='pool') personalTarget=null;
      selectedMode=selections.choose(runner,choice,selectedMode,tide);
    }
    returnHome();
  },selections.tide());
}
let poolPose,poolLayout,poolRival=null,personalTarget=null;
let poolMode=swimCourse(readPreference('pool-mode','200'));
const poolPicker=createSwimPicker((course,personal)=>{
  if (course) {
    personalTarget=personal?course.target:null;
    poolMode=course;
    storePreference('pool-mode',String(course.level));
  }
  returnHome();
});
let snowMode=snowGoal();
try {snowMode=snowGoal(JSON.parse(readPreference('snow-mode','')));} catch {}
const snowPicker=createSnowPicker(course=>{
  if (course) {
    snowMode=course;
    storePreference('snow-mode',JSON.stringify({target:course.target,timeLimit:course.timeLimit}));
  }
  returnHome();
});
let chaseMode={...chaseCourse,...selections.chaseSettings};
const chasePicker=createChasePicker((settings,tide)=>{
  if (settings.scene==='beach') selections.setTide(tide);
  storePreference('chase-mode',JSON.stringify(settings));
  chaseMode={...chaseCourse,...settings};
  openingScene(chaseMode.scene)?.prefetch();
  returnHome();
},returnHome);
let soundOn = readPreference('sound', 'on') === 'on';
let synth, effectsBus, previewMusic=false;
// Both sliders reach the reference mix at their midpoint. Above it,
// allow another 40% of gain without doubling the level at full volume.
const volumeScale=level=>level<=.5 ? level*2 : 1+(level-.5)*.8;
const musicGain=level=>.30*volumeScale(level);
const effectsGain=level=>(1.215*.95/.70)*volumeScale(level);

function connectEffects(bus) {
  // Only round overlapping peaks. Leave room for music at its maximum .42.
  const guard=bus.context.createWaveShaper();
  guard.curve=Float32Array.from({length:1025},(_,i)=>{
    const x=i/512-1;
    if (Math.abs(x)<=.5) return x;
    return Math.sign(x)*(.5+.07*Math.tanh((Math.abs(x)-.5)/.07));
  });
  bus.connect(guard).connect(bus.context.destination);
}
const levels=createSettings({
  read:readPreference,store:storePreference,isEnabled:()=>soundOn,enable:()=>setSound(true),
  onChange(musicLevel) {
    selectMusic.setVolume(musicGain(musicLevel));
    setEffectsGain();
    if (previewMusic||mode==='ready') syncMusic();
  },
  onPreview(channel) {
    unlockSound();
    if (channel==='music') {
      previewMusic=true;
      syncMusic();
    } else if (levels.effects>0) play('lift');
  },
  onClose() {
    previewMusic=false;
    syncMusic();
  }
});
selectMusic.setVolume(musicGain(levels.music));
function setEffectsGain() {
  if (!effectsBus || effectsBus.context.state==='closed') return;
  const gain=effectsBus.gain, t=effectsBus.context.currentTime;
  const level=soundOn ? effectsGain(levels.effects) : 0;
  gain.cancelScheduledValues(t);
  if (!level) {gain.setValueAtTime(0,t);stopCues();}
  else gain.setTargetAtTime(level,t,.008);
}
function unlockSound() {
  if (!soundOn) return;
  try {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    if (!synth || synth.state==='closed') {
      synth=new Engine();
      effectsBus=synth.createGain();
      effectsBus.gain.value=0;
      connectEffects(effectsBus);
      setEffectsGain();
      if(state?.scene==='beach')waves.prepare(synth);
    }
    if (synth.state==='suspended' || synth.state==='interrupted') synth.resume().catch(() => {});
  } catch { /* Play remains available when sound is disabled by the browser. */ }
}
function tone(startHz, endHz, duration, delay, type, volume) {
  if (!canPlayCue()) return;
  const osc=synth.createOscillator(), level=synth.createGain();
  const t=synth.currentTime+delay;
  osc.type=type;
  osc.frequency.setValueAtTime(startHz,t);
  osc.frequency.exponentialRampToValueAtTime(endHz,t+duration);
  level.gain.setValueAtTime(0,t);
  level.gain.linearRampToValueAtTime(volume,t+Math.min(.006,duration*.12));
  level.gain.setValueAtTime(volume,t+Math.min(.04,duration*.28));
  level.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(level);
  startCue(osc,level,t,duration);
}
const voices=new Set(), liftNotes=[880,988,1175,988], coinNotes=[1319,1175,988,1175];
let noiseBuffer, lastPickup=-Infinity, lastDrink=-Infinity, pickupStep=0;
function canPlayCue() {
  return soundOn && levels.effects && !document.hidden && synth && synth.state!=='closed' &&
    (synth.state==='running' || $('audioSettings').open);
}
function startCue(source,level,t,duration,offset=0) {
  level.connect(effectsBus);
  voices.add(source);
  source.onended=()=>{
    voices.delete(source);
    source.disconnect();
    level.disconnect();
  };
  if (offset) source.start(t,offset);
  else source.start(t);
  source.stop(t+duration);
}
function stopCues() {
  boardAudio.reset();
  // Cancel delayed notes too, so a backgrounded tab never replays the chord.
  for (const voice of voices) {
    voice.disconnect();
    if (voice.context.state!=='closed') voice.stop();
  }
  voices.clear();
  lastPickup=lastDrink=-Infinity;
}
document.addEventListener('visibilitychange',()=>{if (document.hidden) stopCues();});
window.addEventListener('pagehide',stopCues);

// Reuse one short strip of noise for caps, fizz, wind and the firecracker.
// Its private sequence never consumes randomness from this race.
function sweep(from,to,duration,delay,attack,volume) {
  if (!noiseBuffer) {
    const rate=24000;
    noiseBuffer=synth.createBuffer(1,rate/2,rate);
    const data=noiseBuffer.getChannelData(0);
    let seed=12345;
    for(let i=0;i<data.length;i++) {
      seed=Math.imul(seed,1664525)+1013904223>>>0;
      data[i]=seed/2147483648-1;
    }
  }
  const burst=synth.createBufferSource(), band=synth.createBiquadFilter(), level=synth.createGain();
  const t=synth.currentTime+delay;
  burst.buffer=noiseBuffer;
  band.type='bandpass';
  band.Q.value=.85;
  band.frequency.setValueAtTime(from,t);
  band.frequency.exponentialRampToValueAtTime(to,t+duration);
  level.gain.setValueAtTime(0,t);
  level.gain.linearRampToValueAtTime(volume,t+attack);
  level.gain.exponentialRampToValueAtTime(.001,t+duration);
  burst.connect(band).connect(level);
  startCue(burst,level,t,duration);
}
function surfSound(kind) {
  if (state?.scene==='playland') {
    if (!canPlayCue()) return;
    if (kind==='balls') {
      // Stagger a few soft impacts to follow the scatter and first bounce.
      [784,988,659,587,784,523,392,494,330,262].forEach((f,i)=>
        tone(f,f*.68,.105,.18+i*.096,'sine',.095-i*.005));
      return;
    }
    const delay=kind==='in' ? .45 : kind==='out' ? .81 : 0;
    for (let i=0;i<9;i++) {
      const pitch=395+(i*173%470);
      tone(pitch,pitch*1.5,.085,delay+i*.038,'sine',.088);
    }
    return;
  }
  if (canPlayCue()) waves.play(synth,kind,effectsBus);
}
function popSound() {
  if (!canPlayCue()) return;
  sweep(3500,850,.14,0,.0015,.20);
  tone(330,72,.13,0,'triangle',.145);
  sweep(2300,460,.11,.064,.002,.085);
}
function dogCue(kind,near) {
  if (canPlayCue()) playDog(synth,startCue,kind,near);
}
function play(kind) {
  if (!canPlayCue()) return;
  const now=synth.currentTime;
  if (kind==='impact' || kind==='faceplant') {
    boardAudio.fall(synth,startCue,kind);
    if (!state.lives) [330,247,165].forEach((f,i)=>tone(f,f*.89,.17,.42+i*.115,'triangle',.082));
  } else if (kind==='perfect') {
    // At full speed the next takeoff lands on “Style” in the SS and SSS calls.
    const underCall=boardAudio.speaking(synth)>=4;
    [784,1175,1568].forEach((f,i)=>tone(f,f*1.006,.18,.06*i,'triangle',underCall?.044:.145));
    tone(330,760,.16,0,'sine',underCall?.075:.11);
  } else if (kind==='turn') {
    const span=turnSeconds(state);
    sweep(680,4200,span*.72,0,span*.29,.17);
    sweep(3200,530,span*.63,span*.31,span*.11,.11);
  } else if (kind==='spin') {
    const f=state.board.turns<2?587:880;
    tone(f,f*1.18,.11,0,'sine',boardAudio.speaking(synth)>=4?.05:.112);
  } else if (kind==='release') {
    tone(1397,1760,.085,0,'sine',.125);
  } else if (kind==='tumble') {
    tone(645,99,.4,0,'triangle',.105);
    sweep(2100,325,.39,0,.04,.10);
  } else if (kind==='fullSpin') {
    // Resolve the two rising notes into a sustained chord. The lip jump
    // uses three short, separated tones so the two rewards stay distinct.
    const tier=trickTier(state.board.chain);
    boardAudio.trick(synth,startCue,tier,isRankUp(state.board.chain));
    const encore=state.board.chain>15;
    if (state.runner.id==='self-bag') {
      // A soft, rolled chord to carry the upward reach.
      const notes=encore?[1175]:[740,880,1175,1480,1760];
      notes.forEach((f,i)=>tone(f,f,.52,i*.048,'sine',encore?.035:.076-i*.008));
      return;
    }
    if (state.runner.id==='self-heli') {
      // The heavy latch lands when the two metal stops meet.
      tone(164,53,.16,.064,'triangle',encore?.054:.17);
      if (!encore) {
        sweep(1150,390,.074,0,.006,.078);
        sweep(4500,1550,.055,.078,.002,.135);
        tone(980,704,.076,.085,'square',.034);
      }
      return;
    }
    if (encore) return tone(831,988,.18,0,'triangle',.048);
    // A short low accent lands as the outline meets the frozen pose.
    tone(166,64,.115,.064,'sine',.13);
    [659,831,988,1319].forEach((f,i)=>tone(f,f,.39,i*.016,'triangle',.065));
    if (tier>1) tone(1661,1661,.24,.27,'sine',.055);
    if (tier>2) tone(2217,2217,.3,.35,'sine',.055);
    tone(1976,1976,.2,.13,'sine',.067);
    tone(2637,2637,.26,.205,'sine',.04);
  } else if (kind==='powder') {
    sweep(3700,260,.15,0,.006,.11);
    tone(142,54,.14,0,'triangle',.08);
  } else if (kind==='lift' || kind==='coin') {
    // A cluster gets one full attack, then softer notes instead of overlapping attacks.
    const gap=now-lastPickup;
    if (gap>=0 && gap<.075) return;
    const chain=gap>=0 && gap<.19;
    pickupStep=chain ? (pickupStep+1)%4 : 0;
    lastPickup=now;
    if (kind==='coin') {
      const f=coinNotes[pickupStep];
      if (!chain) tone(988,997,.075,0,'triangle',.11);
      tone(f,f,.16,chain?0:.05,'sine',chain ? .075 : .103);
      tone(f*2,f*2,.064,chain?0:.05,'sine',.019);
    } else {
      const f=liftNotes[pickupStep];
      if (!chain) {
        tone(350,202,.065,0,'triangle',.09);
        tone(660,654,.081,0,'sine',.07);
      }
      tone(f,f*1.006,.135,chain?0:.054,'triangle',chain ? .096 : .133);
    }
  } else if (kind==='sport' || kind==='energy') {
    if (now>=lastDrink && now-lastDrink<.09) return;
    lastDrink=now;
    const can=kind==='energy';
    if (state?.scene==='playland') {
      // A spin-up of short gusts and toy bells follows the sails.
      const notes=can ? [784,988,1175,1568] : [587,740,880];
      notes.forEach((f,i)=>{
        const start=i*(can ? .052 : .072);
        sweep(540,can ? 2800 : 1800,.11,start,.025,.073);
        tone(f,f*1.03,.15,start,'triangle',.11);
      });
      return;
    }
    // Metal tab or bottle cap, a short hiss, two bubbles and a rising rush.
    if (can) {
      tone(1630,1150,.041,0,'triangle',.12);
      tone(1976,1880,.068,.026,'sine',.075);
      sweep(5400,2100,.21,.017,.004,.175);
      sweep(260,3200,.31,.045,.105,.22);
      tone(165,360,.16,.046,'triangle',.11);
      [740,988,1480].forEach((f,i)=>tone(f,f*1.025,.145,.074+i*.058,'triangle',.106));
    } else {
      tone(760,310,.057,0,'triangle',.095);
      sweep(3000,1900,.14,0,.003,.077);
      tone(310,580,.098,.045,'sine',.14);
      tone(460,910,.092,.136,'sine',.124);
      sweep(260,1800,.4,.045,.14,.17);
      tone(659,880,.19,.214,'triangle',.094);
    }
  } else if (kind==='full') {
    tone(660,550,.115,0,'sine',.09);
  } else if (kind==='coffee') {
    [392,494,659].forEach((f,i)=>tone(f,f*1.015,.225,i*.073,'triangle',.139));
  } else if (kind==='fruit') {
    tone(370,660,.094,0,'sine',.131);
    tone(555,880,.11,.065,'sine',.128);
    tone(988,994,.18,.141,'triangle',.13);
  } else if (kind==='finish') {
    [523,659,784,988,1047].forEach((f,i)=>tone(f,f,i===4 ? .44 : .225,i*.09,'triangle',.136));
    tone(392,392,.22,.18,'sine',.075);
    tone(523,523,.46,.36,'triangle',.112);
  } else if (kind==='well') {
    tone(730,115,.445,0,'triangle',.128);
    tone(250,63,.185,.31,'triangle',.16);
    tone(180,305,.108,.406,'sine',.085);
  } else if (kind==='hurt') {
    tone(311,98,.215,0,'triangle',.145);
    tone(196,74,.17,.083,'square',.031);
  } else if (kind==='knockout') {
    [410,325,272,200,104].forEach((f,i)=>tone(f,f*.86,.21,i*.14,'triangle',.125));
    tone(155,41,.47,.7,'triangle',.14);
  } else if (kind==='jump') {
    tone(190,780,.19,0,'square',.045);
    tone(290,575,.14,.065,'triangle',.10);
  } else {
    tone(587,880,.14,0,'square',.036);
  }
}

let width, height, unit, stepX, homeX, heroX, floorY, pixel, hudSize;
let mode = 'loading';
let state, stadiumSeed, lastTime = 0, idle = 0, scareAt=Infinity;
const parkPowerLines=['我只是热个身！','一拳下去，糖果飞上天！','奖券拿来换什么？'];
function runningLines(s) {
  if (s.scene==='playland' && s.runner.power) return parkPowerLines;
  return s.ziwei?.joinedAt ? variants.nezha.lines : s.runner.lines;
}
const progress=runnerProgress(readPreference,storePreference,best,debugMode);
let surfUnlocked=progress.canSelect(surfer);
let pendingSurf=readPreference('surf-found','')==='yes';
const slot=createSelfSlot(art,debugMode);
const pausePanel=initPause($,art,motionPreference,()=>slot.profile);
const allRunners=[...builtIns,...slot.runners];
// Coalesce late images into one frame without waking an idle animation.
let stillFrame=0;
function refreshStill() {
  if (stillFrame || !reduceMotion || mode!=='ready' || !state) return;
  stillFrame=requestAnimationFrame(()=>{
    stillFrame=0;
    if (mode==='ready' && reduceMotion) paint();
  });
}
// Confirming a runner will retry any assets that are still missing.
async function prefetchImage(name) {
  if (art[name]) return art[name];
  try {
    const image=await decodeImage(spriteUrl(name));
    art[name]??=image;
    refreshStill();
    return art[name];
  } catch {return null;}
}
const duoPortraitImages=['home-duo','duo-buddy'];
const chasePortraitImages=['home-chen','hound'];
function portraitKey(runner) {
  if (runner.dog) return 'hound';
  const scene=runner.power ? sceneForToday(runner,menuCourse(runner)) : null;
  return spritePrefix(runner,scene)+'avatar';
}
function warmPreview(runner) {
  // An unlock in another tab can arrive while the roster is open.
  if (runner.power && portraitKey(runner)==='power-avatar') prefetchImage('gym-power');
  if (runner===ziwei) prefetchImage('ziwei');
  if (runner.seal) prefetchImage('seal-faces');
  if (runner.chase) chasePortraitImages.forEach(prefetchImage);
  if (runner.duo) duoPortraitImages.forEach(prefetchImage);
  if (runner.mermaid) prefetchImage('mermaid-sit');
  if (runner.flight) {
    flightSkyline();
    prefetchImage('flight-flight');
  }
  return prefetchImage(portraitKey(runner));
}
function avatarUrl(runner,scene) {
  return runner.self ? slot.avatar(runner) : spriteUrl(spritePrefix(runner,scene)+'avatar');
}
function available(runner) {
  return runner.self ? runner===slot.runner : progress.canSelect(runner);
}
const savedRunner=readPreference('runner','lufei');
let selectedRunner = allRunners.find(r=>r.id===savedRunner && available(r)) || runners[0];
let preferredRunner=selectedRunner;
function menuCourse(runner) {
  if (!rival && canPool(runner) && selections.map(runner)==='pool') return poolMode;
  if (!rival && canSnow(runner) && selections.map(runner)==='snow') return snowMode;
  return runner.chase && !rival ? chaseMode : selections.resolve(runner,selectedMode);
}
function courseRunner(course) {
  // Only an accepted swim invitation overrides the local runner. Never
  // add a guest to the unlocked roster or change the player's preference.
  if (course.id==='butterfly' && course.duel?.locked) return surfer;
  if (course.id==='snowboard' && !canSnow(preferredRunner)) return available(ziwei)?ziwei:slot.runner;
  if (preferredRunner.chase && course.duel?.locked) return chen;
  if (isSprint(course) && !sprintAllowed(preferredRunner.id))
    return runners.find(r=>r.id===preferredRunner.base);
  return preferredRunner;
}
function heartRow(row,lives,maximum=lives) {
  const compact=lives>=5;
  const slots=compact ? 1 : Math.min(maximum,4);
  if (row.dataset.layout!==(compact ? 'count' : String(slots))) {
    row.dataset.layout=compact ? 'count' : String(slots);
    row.replaceChildren();
    for (let i=0;i<slots;i++) {
      const icon=new Image();
      icon.alt='';
      row.append(icon);
    }
    if (compact) row.append(document.createElement('span'));
  }
  if (compact) row.lastElementChild.textContent='×'+lives;
  for (let i=0;i<slots;i++) {
    const icon=row.children[i];
    const src=i<lives ? './assets/heart.png' : './assets/heart-empty.png';
    if (icon.getAttribute('src')!==src) icon.src=src;
    icon.classList.toggle('lost',i>=lives);
  }
}
const coastMeals={...seafoodMenu,...toyMenu,...nightMenu};
const coastHeals=[...supplies('beach').heals,...supplies('playland').heals];
// Menu decorations never advance the race seed or its pickup order.
const lastMenuFood=new Map();
function menuProps(scene,course,runner) {
  return previewProps(scene,course,runner,lastMenuFood.get(scene));
}
function previewRunner(runner) {
  $('editSelf').hidden=!runner.self;
  again.disabled=false;
  if (rival?.course.scene==='snow') {
    $('trait').textContent=snowName(runner);
    $('trait').dataset.icon='heart';
    $('quip').textContent='四颗心，' + goalName(rival.course)+'。超过对手的 '+rival.score+' 分就赢！';
    return;
  }
  if (runner.dog) {
    $('trait').textContent=runner.trait;
    $('trait').dataset.icon='speed';
    $('quip').textContent=runner.description;
    return;
  }
  if (isSprint(menuCourse(runner)) && !runner.chase) {
    $('trait').textContent=selectedMode.hurdles?'跨栏 · 全员同速':'竞速 · 全员同速';
    $('trait').dataset.icon='speed';
    $('quip').textContent=selectedMode.hurdles?'跳过栏架，空中拿饮料。撞栏会坐倒，起身后从慢速重新加速。':'起跑配速相同，跳起来拿饮料加速。看谁在 '+durationLabel(selectedMode.timeLimit)+' 内跑得更远！';
    return;
  }
  $('trait').textContent=runner.trait;
  $('trait').dataset.icon=runner.fortune ? 'coin' : (runner.steadyPace || runner.speedFactor) ? 'speed' : runner.immuneTo || 'heart';
  let text=runner.mermaid ? magicTip(sceneForToday(runner,menuCourse(runner))) : runner.description;
  const form=variants[runner.id];
  if (form && available(form)) {
    if (runner.id==='chen' && !rival) text+='再点小陈，切换恶犬追逐！';
    if (runner.id==='lufei') text+='再点路飞，切换璐姐！';
    if (runner.id==='shiwu') text+='再点十五，切换鱼总！';
    if (runner.id==='bao') text+='再点一次堡主，换上潜水装备！';
    if (runner.id==='sophia') text='想前男友能补一心。再点索菲亚，变成人鱼 Sophia！';
  }
  if (runner.chase && canPlayDog() && !rival) text+='再点一次，今天我当狗！';
  $('quip').textContent=text;
}
const canPlayDog=()=>dogAvailable(debugMode);
const rosterControl=createRoster({roster,canPlayDog,runners,variants,art,available,progress,slot,editSelf,lockedCourse:()=>!!rival,snowOnly:()=>rival?.course.scene==='snow',warmPreview,portraitKey,preview:previewRunner,
  heartRow,read:readPreference,store:storePreference,sound:play});
// Refresh every UI copy together. A different template has a different
// replay ID, while changing the photo alone must replace the same atlas.
function updateSelf(select=false) {
  if (slot.runner) progress.acquired('self');
  rosterControl.updateSelf();
  if (rival?.course.scene==='snow' && !slot.runner && !available(ziwei)) {
    preferredRunner=runners[0];
    return leaveDuel();
  }
  const fallback=slot.runner || (rival?.course.scene==='snow'?ziwei:runners[0]);
  if (preferredRunner.self) {
    preferredRunner=fallback;
    if (!rival) selections.selectRunner(preferredRunner);
  }
  if (selectedRunner.self && mode==='choosing') {
    selectedRunner=fallback;
    newRound(planCourse(),true);
    layoutChoices();
    paint();
  }
  for (const id of ['resumeAvatar','reportAvatar']) {
    const image=$(id);
    if (image.src.startsWith('data:')) image.removeAttribute('src');
  }
  if (offer?.runner?.self && restoreDialog.open) {
    if (available(offer.runner)) {
      $('resumeAvatar').src=avatarUrl(offer.runner);
      $('resumeWho').textContent=offer.runner.name+' · '+mapNames[offer.state.scene];
    }
    else {restoreDialog.close();offer=null;}
  }
  if (mode==='choosing') {
    rosterControl.open(select ? slot.runner : selectedRunner,isSprint(selectedMode),preferredRunner);
  } else if (mode==='ready') returnHome();
}
const studioOpen=()=>!!($('selfWait') || $('selfEditor'));
const canSyncSelf=()=>!!state && !studioOpen() && (mode==='ready' || mode==='choosing');
async function syncSelf() {
  if (canSyncSelf() && await slot.sync(canSyncSelf)) updateSelf();
}
const gameTitle=document.title;
function editSelf() {
  if (mode!=='choosing' || studioOpen()) return;
  if (!history.state?.fromRoster) {
    const url=new URL('./self.html',location.href);
    // Preserve an invitation hash across Back without a second hashchange.
    url.search=location.search;
    url.hash=location.hash;
    try {history.pushState({fromRoster:true},'',url);} catch {}
  }
  document.title='自定义角色 · '+gameTitle;
  openStudio({
    kind:slot.profile?.kind || null,photo:slot.profile?.photo || null,name:slot.profile?.name,
    async onSave(kind,photo,name) {
      await slot.save(kind,photo,name);
      updateSelf(true);
    },
    onDelete() {
      slot.remove();
      updateSelf();
    },
    onClose() {
      document.title=gameTitle;
      if (history.state?.fromRoster) history.back();
      syncSelf();
      roster.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    }
  });
}
window.addEventListener('popstate',()=>{
  if (!history.state?.fromRoster) {
    ($('selfEditor') || $('selfWait'))?.close();
  } else if (mode==='choosing') editSelf();
  else history.back();
});
$('editSelf').addEventListener('click',editSelf);
const villains = {
  crab:{size:.76,pain:'松开我的脚！',over:'螃蟹横着走，我也得让路。'},
  eel:{pain:'等尾巴也游过去！',over:'鳗鱼太长，没躲过这一道。'},
  octopus:{size:.79},
  couple:{size:.80,pain:'单身狗受到暴击！',over:'狗粮吃饱了，跑不动了。'},
  magic:{over:'魔法用完了，我的海呢？'},
  ...Object.fromEntries(Object.entries(coastMeals).map(([kind,[,line]])=>[kind,{size:.63,line}])),
  urchin:{size:.63,pain:'我的脚！',over:'海胆扎脚，海边单脚跳。'},
  jellyfish:{size:.70,pain:'谁给海里通电了！',over:'被水母电得透心凉。'},
  ...Object.fromEntries(coastHeals.map(kind=>[kind,{size:.6}])),
  gingerbread:{size:.64,line:'姜饼人，别跑！'},
  'candy-cane':{size:.63,line:'是糖，不是拐杖！'},
  'xmas-cake':{size:.66,line:'奶油下雪啦！'},
  cocoa:{size:.64,line:'热可可暖手！'},
  'roast-turkey':{size:.69,line:'整只火鸡归我！'},
  'xmas-pudding':{size:.63,line:'布丁在跳舞！'},
  'love-chocolate':{size:.64,sugar:21,line:'心形巧克力！',pain:'他以前也送过我……',over:'巧克力融化了，心也化了。'},
  'love-cake':{size:.64,sugar:23,line:'草莓蛋糕！',pain:'甜的，和他不一样。',over:'最后一口，草莓留给自己。'},
  'love-macarons':{size:.62,sugar:16,line:'一对马卡龙！',pain:'一口一个！',over:'一对马卡龙，一个人吃光。'},
  'love-sundae':{size:.69,sugar:20,line:'双球冰淇淋！',pain:'一个人吃刚刚好。',over:'冰淇淋化了，跑鞋也粘住了。'},
  'love-tea':{size:.68,sugar:14,line:'第二杯半价！',pain:'我喝两杯！',over:'一杯奶茶，两根吸管，三颗心。'},
  'mulled-wine':{size:.67,line:'热红酒，有后劲！',pain:'别给他发消息！',over:'举杯之前，忘了先跳一下。'},
  jiaozi:{size:.62,line:'刚出锅的饺子！'},
  tangyuan:{size:.62,line:'芝麻馅儿的！'},
  niangao:{size:.63,line:'年年高！'},
  fish:{size:.69,line:'年年有余！'},
  orange:{size:.61,line:'大吉大利！'},
  durian:{size:.68,line:'烤榴莲出炉！'},
  icecream:{size:.65,line:'冰淇淋要化啦！'},
  hurdle:{size:.60},
  barrier:{size:.60},
  dog:{pain:'哎哟！我的屁股！'},
  firecracker:{size:.69,line:'当心鞭炮！',over:'一声「啪」，直接炸回家。'},
  sushi:{size:.66,line:'今日现握！',pain:'芥末冲头！',over:'还没跑过旋转寿司。'},
  dango:{size:.64,sugar:10,line:'三色团子！',pain:'糯米粘鞋！',over:'被三色团子黏在了东京。'},
  onigiri:{size:.62,line:'饭团驾到！',pain:'梅子好酸！',over:'今天跑成了三角饭团。'},
  takoyaki:{size:.66,line:'现烤章鱼烧！',pain:'烫烫烫！',over:'章鱼烧是烫的，腿是软的。'},
  'kfc-bucket':{size:.70,line:'疯狂星期四！',sugar:48,pain:'谁点的全家桶！',over:'说好只吃一块，结果连桶都没放过。'},
  chicken: {size: .64, line:'加个鸡腿！', pain:'外酥里嫩！', over:'鸡腿跑得比人腿快。'},
  ramen: {size: .65, line:'加辣吗？', pain:'面条缠腿！', over:'跑完只想嗦碗面。'},
  burger: {size: .64, line:'双层快乐！', pain:'芝士暴击！', over:'多跑两步，还是被夹住了。'},
  well: {size: .9, over:'最后一颗心掉进了井里。'},
  cake: {sugar: 12, size: .62, line: '我就一小块！', pain: '奶油暴击！', over: '最后一公里，被蛋糕截胡了。'},
  boba: {sugar: 10, size: .66, line: '三分糖也甜！', pain: '珍珠偷袭！', over: '跑赢了风，没跑赢奶茶。'},
  skewers: {size: .62, line: '就撸一串！', pain: '孜然糊脸！', over: '跑到烧烤摊，脚自己刹车了。'},
  tanghulu: {sugar: 8, size: .61, line: '山楂很消食！', pain: '粘住了！', over: '迈得开腿，迈不过糖葫芦。'},
  squid: {size: .62, line: '来份铁板的？', pain: '被卷了！', over: '八条腿的确实跑得快。'}
};

// CY's hand-held snacks use one row of the eating atlas per item.
const menu = {
  'love-chocolate':[21,'心形巧克力归我！'],
  'love-cake':[23,'奶油配草莓！'],
  'love-macarons':[16,'一口一个！'],
  'love-sundae':[20,'双球冰淇淋！'],
  'love-tea':[14,'第二杯半价！'],
  'mulled-wine':[18,'怎么有两座东方明珠？'],
  gingerbread:[12,'姜饼人，跑不过我！'],
  'candy-cane':[9,'拐杖糖，真甜！'],
  'xmas-pudding':[14,'布丁还能再来一个！'],
  'xmas-cake':[41,'圣诞蛋糕嘻嘻嘻',-1],
  cocoa:[35,'热可可，暖到脚趾！',-1],
  'roast-turkey':[52,'整只火鸡，全吃了！',-1],
  jiaozi:[12,'饺子蘸醋，我要两盘！'],
  tangyuan:[13,'芝麻汤圆，甜到心里！'],
  niangao:[14,'这年糕真糯！'],
  fish:[16,'年年有鱼，都归我！'],
  orange:[7,'大吉大利，再来一筐！'],
  tanghulu:[8,'酸酸甜甜，再来一串！'],
  boba:[36,'奶茶嘻嘻嘻',0],
  'kfc-bucket':[48,'全家桶！全归我！',-1],
  chicken:[48,'炸鸡嘻嘻嘻',1],
  durian:[52,'烤榴莲嘻嘻嘻',2],
  icecream:[40,'冰淇淋嘻嘻嘻',3]
};
const cashLines = ['发财了嘿嘿嘿','这钱烫手，我来拿！','赚到夜宵钱啦！','再来一枚，凑个全糖！'];
const liftDuration = 1.02;
const pickupLines = ['轻轻松松！','小菜一碟！','我超强！','嘿嘿嘿！','再来一组！'];
const lufeiLines=['美队也就举8-10个',...pickupLines];
const cashBonus={10:'嘿嘿嘿',25:'来财来财',50:'利滚利，利滚利'};
const jumpTime = .88;
const jumpPeak = 1.42;
const powerScale=1.45;
const wellBoast='偷井盖的已经被我教训过了';
const powerQuotes=['哑铃？这不是耳环吗？','胳膊一抬，江水倒流！','我这叫热身！','下一组，举座桥！'];
const gracePeriod = 2.15;
const sinkTime = .44;
const respawnAt = .68;
const panStart = 1.32;
const fixedStep = 1/120;
let accumulated = 0;

function resize() {
  width = game.clientWidth;
  height = game.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2.5, 3000 / width, 2400 / height);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  ctx.imageSmoothingEnabled = false;
  setTrackScale();
  floorY = Math.round(height * (width < height * 1.05 ? .765 : .772));
  if (mode==='ready' && state) {
    layoutChoices();
    if (reduceMotion) openingScene(state.scene)?.prefetch()?.then(refreshStill);
  }
  if (mode==='choosing') rosterControl.reveal();
  if (state && mode!=='loading' && mode!=='weekly') paint();
}

function setTrackScale() {
  const chase=state?.chase;
  unit=Math.min(height*.218,width*(chase ? .211 : .268),245);
  homeX=chase ? Math.min(.415*width,Math.max(2*unit,.25*width)) : width*(width<height*.82 ? .21 : .19);
  pixel=Math.max(1,Math.round(unit/63));
  hudSize=clamp(Math.round(unit*.147),15,28);
  // Keep a fully extended ski and the recoil inside a narrow viewport.
  if (state?.board) homeX=Math.max(homeX,.95*unit);
  heroX=homeX;
  stepX=width*(chase ? .12 : state?.runner.seal ? .17 : width<height*.82 ? .289 : .27);
  if (state?.board) stepX=Math.min(width*.22,unit*1.5);
  // Leave room for the whole hood and flippers at maximum extension.
  if (state?.seal && !state.sea?.wet) stepX=Math.min(stepX,(width-homeX-.79*unit)/frameSpan(state));
}
function canFindMask(s) {
  return s.runner.id==='bao' && !isSprint(s.course) && !available(variants.bao);
}
function newRound(course,preview=false,relay) {
  runChoice=course;
  state = {
    runner:selectedRunner, lineIndex:0, nextLine:2, smile:0, queuedLine:null,
    crush:selectedRunner.daydream && !isSprint(course) ? newCrush() : null,
    sea:null, visitor:null, buddySpikes:false,
    distance: 0, time: 0, dustIn: 0, lives:selectedRunner.maxLives, lifts: 0, jumps: 0,
    startedAt: new Date(), protectedStop:0, liftStart: 0, liftGroups: 0,
    air: 0, leap: -1, queued: 0, invulnerable: 0, reaction: 0,
    hurt: 0, ko: 0, shake: 0, culprit: '', message: '', messageTime: 0,
    reverse:false, effects:[], input:null, hovering:false,
    punches:0, punch:null, charges:0, recharge:0, burstTime:0, flying:[], stride:0, stomp:0, buddyCooldown:0, buddyBite:0
  };
  if (relay) state.relay=relay;
  startCourse(state,course,course.duel.day);
  if (state.scene==='pool') {
    state.swimmer=newSwim(course);
    if (!relay && !rival && personalTarget && personalTarget===course.target)
      state.poolPacer=poolRecord(course.target,readPreference)?.code;
  }
  poolRival=poolOpponent(state,rival,opponent);
  if (state.scene==='snow') startSnow(state);
  if (state.scene==='romance') state.qixi=romanceDay()==='qixi';
  if (selectedRunner.seal) initSeal(state);
  if (selectedRunner.chase) state.chase=newChase();
  else if (isWaterScene(state.scene)) state.sea=newSea(true,state,preview);
  startMagic(state,!available(variants.sophia));
  state.findMask=canFindMask(state);
  syncRoundHud();
}

function boostIcon(kind,park) {
  return park ? './assets/'+pinwheelId(kind)+'.png' : state.scene==='beach' ? juiceIcon(kind) : drinkIcon(kind);
}
function syncRoundHud() {
  setTrackScale();
  const drinkTrack=isDrinkTrack(state.course);
  hearts.hidden=!!state.swimmer || isSprint(state.course) || !!(state.relay && !state.board);
  const park=state.scene==='playland';
  const item=pickupKind(state.scene,state.runner);
  for (const icon of document.querySelectorAll('#homeLevel img,#weights img')) {
    let src=state.board || state.swimmer || state.course.weights==='none'?'./assets/trophy.png':state.runner.seal ? penguinIcon(state.scene==='playland') : './assets/'+pickupSprite(item)+'.png';
    if (drinkTrack) {
      const kind=state.course.sport?'sport':state.course.energy?'energy':null;
      src=kind ? boostIcon(kind,park) : './assets/trophy.png';
    }
    if (icon.getAttribute('src')!==src) icon.src=src;
  }
  $('weights').firstElementChild.alt=drinkTrack?(park?'风车':state.scene==='beach'?'果汁':'饮料'):runGuide(state.runner,state.scene,state.course).prize;
  game.classList.toggle('heartScore',item==='heart' && !drinkTrack);
  game.classList.toggle('fortune',state.coins);
  game.classList.toggle('pool',!!state.swimmer);
  game.classList.toggle('coastal',!!state.swimmer || !!state.board || isWaterScene(state.scene));
  game.classList.toggle('snow',!!state.board);
  $('scoreValue').hidden=!!state.board;
  $('snowSpeed').hidden=!state.board;
  if (!state.board) $('snowFire').hidden=true;
  $('score').querySelector('.unit').textContent=state.board || state.swimmer?'米':'km';
  $('record').hidden=!!state.relay || Boolean(state.course.timeLimit);
  $('raceClock').hidden=!state.relay && !state.course.timeLimit;
  const relay=state.relay;
  game.classList.toggle('relay',!!relay);
  $('relayTarget').hidden=!relay?.code;
  $('relayLeg').hidden=!relay;
  if (relay) {
    const n=relay.times.length+1;
    $('relayLeg').textContent=n+'/'+legs.length;
    $('raceClock').classList.remove('urgent','long');
    if (relay.code) {
      const times=readChallenge(relay.code).times;
      $('relayTarget').textContent='好友 '+relayClock(relayTotal(times.slice(0,n)));
    }
  }
  $('raceClock').setAttribute('aria-label',state.relay?'铁人三项累计用时':state.swimmer?'游泳用时':'剩余时间');
  updateHud();
}

// The labelled targets cover the actual sprites, even after rotating the phone.
function layoutChoices() {
  const wide = width >= height * 1.05;
  const mid = width * (state.chase ? (wide ? .68 : .755) : wide ? .59 : state.runner.duo ? .565 : .54);
  const spacing = Math.min(unit*.47, width*.13);
  const base = wide ? .72 : Math.min(1.27, height*.232/unit);
  if (state.swimmer) {
    const bounds=game.getBoundingClientRect(),logo=$('logo').parentElement.getBoundingClientRect();
    const limit=$('launch').getBoundingClientRect().top-bounds.top;
    const label=choose.firstElementChild;
    poolLayout=poolHomeFrame(width,height,poolPose,limit,{
      beside:logo.left-bounds.left-label.offsetWidth/2-8,
      below:logo.bottom-bounds.top+label.offsetHeight+28
    });
    const {center,top,bottom}=poolLayout;
    target(choose,center,top,bottom,width*.36);
    target(difficulty,width*.55,height*.62,Math.min(bottom,height*.72),width*.25);
    return;
  }
  if (state.board) {
    target(choose,heroX,floorY-unit*1.06,floorY+6,unit*1.3);
    target(difficulty,width*.60,floorY-unit*.55,floorY+6,Math.min(width*.37,unit*1.9));
    return;
  }
  if (isDrinkTrack(state.course)) {
    const kinds=['sport','energy'].filter(k=>state.course[k]);
    // Keep a visible menu target when both drinks were switched off.
    if (!kinds.length) kinds.push(null);
    state.weights=kinds.map((drink,i)=>({
      drink,x:(mid+(i-(kinds.length-1)/2)*unit*.63-heroX)/stepX,y:base,phase:i*2
    }));
    state.foes=state.course.hurdles ? [{kind:'hurdle',air:false,x:(width*.84-heroX)/stepX}] : [];
  } else {
    state.weights = state.course.weights==='none' ? [{drink:null,x:(mid-heroX)/stepX,y:base,phase:0}]
      : (state.runner.seal ? [0] : [-1,0,1]).map(i => ({
      x:(mid + i*spacing - heroX)/stepX, y:base+i*.17, phase:i*2, toy:state.scene==='playland'
    }));
    state.foes = [{kind:lastMenuFood.get(state.scene),preview:true, x:(width*(wide ? .81 : .80)-heroX)/stepX}];
  }
  function target(el,x,top,bottom,span) {
    const label = el.firstElementChild;
    const y = Math.round(top-label.offsetHeight-18);
    el.style.left = Math.round(x)+'px';
    el.style.top = y+'px';
    el.style.width = Math.ceil(Math.max(span,label.offsetWidth+4))+'px';
    el.style.height = Math.ceil(bottom-y)+'px';
  }
  const factor=state.runner.power ? 1.28 : state.runner.mermaid ? 1 : state.sea?.canSwim ? 1.2 : 1;
  target(choose,heroX,floorY-unit*1.045*factor,floorY+6,state.sea?.wet?unit*1.48:unit*1.14*factor);
  if (state.seal && !isDrinkTrack(state.course)) {
    target(difficulty,mid,floorY-unit*1.045*factor,floorY+6,unit*.88);
  } else target(difficulty,mid,floorY-unit*(base+.40),floorY-unit*(base-.43),2*spacing+unit*.50);
}
let unlockTimer;
let newMermaid=false;
const mermaidTip='在选角页再点索菲亚，切换人鱼 Sophia！';
let newDiver=false, newDuo=false, newSeal=false, newChaseForm=false;
const diverTip='再点已选中的堡主，换上潜水装备！';
const chaseUnlock='在选角页再点小陈，切换恶犬追逐。';
const sealTip='在选角页再点 CY 切换小海豹形态。';
const sealHost=runner=>runner.surf || runner.diver || runner.mermaid;
function meetSeal(s) {
  if (s.sea?.wet && sealHost(s.runner) && !s.sealMet &&
      progress.available('cy') && !available(variants.cy)) tryVisit(s);
}
function unlockGuest(s) {
  if (s.runner.id==='chen' && s.dogMet && !available(variants.chen)) {
    storePreference(unlockKey(variants.chen),'yes');
    newChaseForm=true;
  }
  if (sealHost(s.runner) && s.sealMet && progress.available('cy') && !available(variants.cy)) {
    storePreference(unlockKey(variants.cy),'yes');
    newSeal=true;
  }
  if (s.runner.id!=='nezha' || !s.ziwei?.joinedAt || available(variants.nezha)) return;
  storePreference(unlockKey(variants.nezha),'yes');
  newDuo=true;
}
function flightTip(sprint) {
  return sprint ? '离开竞速后，再点十五变身鱼总！' : '再点一次选中的十五，变身鱼总！';
}
function revealFlight(sprint) {
  showFishStory(art,flightSkyline,flightTip(sprint),tone,motionPreference,fishPreview);
}
function duoTip(course) {
  return isSprint(course) ? '离开竞速模式后，再点哪吒切换形态。' : '在选角页再点哪吒切换形态。';
}
// Rotate only personal starts. A retry on a shared track must keep that
// track's exact seed, and a preview or runner change never spends a turn.
const stadiumNights=[3,1,2,0];
const savedTurn=Number(readPreference('stadium-turn','0'));
let stadiumTurn=Number.isInteger(stadiumNights[savedTurn]) ? savedTurn : 0;
function nextStadiumSeed() {
  const random=crypto.getRandomValues(new Uint32Array(1))[0];
  const slot=stadiumNights[stadiumTurn];
  // Soccer and rugby each have two residues in the six-slot field layout.
  const residue=(slot===1 || slot===2) && random%2 ? slot+3 : slot;
  const seed=random-random%6+residue;
  return seed>0xffffffff ? seed-6 : seed;
}
// Keep the menu selection independent of the dated route. Both the preview
// and the run use the same scene field as saved races and challenge links.
function planCourse() {
  if (selectedMode.duel?.locked) return selectedMode;
  const course=menuCourse(selectedRunner);
  const now=new Date();
  const scene=sceneForToday(selectedRunner,course,now);
  if (scene==='stadium') stadiumSeed??=nextStadiumSeed();
  else stadiumSeed=undefined;
  const duel={scene,day:now.getDay(),ownerId:selectedRunner.id,
    seed:stadiumSeed ?? crypto.getRandomValues(new Uint32Array(1))[0]};
  return scene==='beach' ? {...course,tide:selections.tide(),duel} : {...course,duel};
}

function homePreview(prepared) {
  const newIds=progress.takeNew();
  if (pendingSurf) {
    pendingSurf=false;
    surfUnlocked=true;
    storePreference('surf-found','');
    progress.acquired('surf');
    storePreference(unlockKey(surfer),'yes');
    newIds.push('surf');
  }
  if (newMermaid && art['mermaid-sit']) {
    newMermaid=false;
    showMermaidStory(art,tone,motionPreference,mermaidTip);
  }
  if (newIds.length || newDiver || newDuo || newSeal || newChaseForm) {
    const names=newIds.map(id=>runners.find(r=>r.id===id).name);
    if (newDiver) names.push(variants.bao.name);
    if (newDuo) names.push(variants.nezha.name);
    if (newChaseForm) names.push('小陈（恶犬追逐）');
    if (newSeal) names.push('CY（小海豹）');
    const banner=$('unlockNotice');
    banner.textContent='新角色解锁！ '+names.join('、')+(newDiver?'\n'+diverTip:newChaseForm?'\n'+chaseUnlock:newDuo?'\n'+duoTip(selectedMode):newSeal?'\n'+sealTip:'');
    newDiver=newDuo=newSeal=newChaseForm=false;
    banner.hidden=false;
    clearTimeout(unlockTimer);
    unlockTimer=setTimeout(()=>{banner.hidden=true;},4200);
    play('finish');
  }
  selectedRunner=courseRunner(selectedMode);
  newRound(planCourse(),true);
  if (state.swimmer) poolPose=nextPoolPose();
  if (state.board) warmStage(state.runner);
  // On boot and role confirmation, display exactly the sprite we preloaded.
  // Relayouts (font loading or rotation) reuse that same choice.
  const props=prepared?.scene===state.scene ? prepared : menuProps(state.scene,state.course,state.runner);
  if (props.food) {
    lastMenuFood.set(state.scene,props.food);
    prefetchImage(foeArt(state.scene,props.food));
  }
  for (const name of props.images) prefetchImage(name);
  const skyline=openingScene(state.scene);
  if (skyline) {
    skyline.prefetch()?.then(refreshStill);
    prefetchImage('ferry');
  }
  modeTo('ready');
  layoutChoices();
  if (slot.changed()) syncSelf();
}

function showModePicker() {
  if (mode !== 'ready') return;
  unlockSound();
  if (rival) return inviteToRace(rival);
  modeTo('modes');
  if (state.swimmer) return poolPicker.open(poolMode,personalTarget,target=>poolRecord(target,readPreference));
  if (state.board) return snowPicker.open(snowMode,snowName(state.runner));
  if (state.chase) return chasePicker.open(chaseMode,selections.tide());
  const current=menuCourse(preferredRunner);
  const initial=selectedMode.id==='custom' ? selectedMode : current;
  modePicker??=createModePicker(course=>{
    selectedMode=selections.select(course);
    returnHome();
  },returnHome,selections.map,selections.tide);
  modePicker.open(initial,preferredRunner,avatarUrl(preferredRunner,state.scene));
}

function canMeetHound(s) {
  return s.runner.id==='chen' && !s.dogMet && !isSprint(s.course) &&
    s.course.duel && !s.course.duel.locked && !available(variants.chen);
}
const encounterArt=['hound','hound-rest','chase-hurt'];
function startRun(course,relay) {
  unlockSound();
  accumulated = 0;
  lastTime = performance.now();
  if (!relay && !course.duel.locked && course.duel.scene==='stadium') {
    stadiumTurn=(stadiumTurn+1)%stadiumNights.length;
    storePreference('stadium-turn',String(stadiumTurn));
  }
  if (!relay) {
    stadiumSeed=undefined;
    newRound(course);
  }
  if (state.seal && state.sea?.wet) say('按住上浮，松开下潜！',2.2);
  if (!relay) selections.remember(preferredRunner,selectedMode,course);
  meetSeal(state);
  if (state.chase && soundOn && levels.effects) prepareDog(synth);
  if (!relay || !relay.times.length) state.runId=saves.begin(course.duel.day);
  modeTo('running');
  if (relay) checkpoint(true);
  if (document.hidden) suspend();
}

// Keep the two most recent runners' full action sheets, never evict the
// small portraits or the shared 88-frame sheet used for instant selection.
const recentRunners=[];
function keepActionSheets(runner) {
  const prefix=runner.chase?chen.prefix:spritePrefix(runner,state.scene);
  const index=recentRunners.indexOf(prefix);
  if (index>=0) recentRunners.splice(index,1);
  recentRunners.unshift(prefix);
  recentRunners.length=Math.min(2,recentRunners.length);
  if (!recentRunners.includes(chen.prefix)) delete art['chase-hurt'];
  if (!recentRunners.includes('teddy-') && !(rival && spritePrefix(rival.runner,state.scene)==='teddy-')) {
    delete art['teddy-jogger'];
    delete art['teddy-punch'];
    delete art['teddy-cry'];
  }
  for (const other of allRunners) {
    if (!recentRunners.includes(other.prefix) && other!==rival?.runner) {
      delete art[other.prefix+'jogger'];
      delete art[other.prefix+'dumbbell-lift'];
    }
  }
}

function trackInstructions(s) {
  if (s.board) return snowTip;
  if (isSprint(s.course)) return '江湾体育场，点击屏幕或按空格跳跃，'+(s.course.hurdles?'跳过栏架，':'')+'拾取饮料加速。';
  if (!s.swimmer && !s.chase) return runningTips(s);
  const describe=s.swimmer && poolRival?(poolRival.personal?'挑战个人最佳。':'游泳挑战。')+'同程比用时。':'';
  const actions=lessonActions(s);
  const tips=actions.map(action=>action.tip+'。').join('');
  return describe+tips+(tips.includes('空格')?'':'也可以用空格操作。');
}
function modeTo(value,initialRunner=selectedRunner) {
  if (mode==='over' && value!=='over') {
    $('makeRecap').onclick=null;
    $('reportAvatar').removeAttribute('src');
  }
  if (!state.relay && (value==='dying' || value==='over')) {
    unlockGuest(state);
    saves.clear();
  }
  game.classList.remove('invited');
  if (value==='running') keepActionSheets(state.runner);
  if (value!=='countdown') countdown.hidden=true;
  mode = value;
  again.disabled=false;
  game.dataset.mode = value;
  const choosing = value === 'choosing';
  const modal = value === 'paused' || choosing;
  $('intro').hidden = value !== 'ready';
  refreshWeekly();
  const sprint=isSprint(state.course);
  $('weights').hidden = value==='ready' || (isDrinkTrack(state.course) ? !state.course.sport && !state.course.energy : state.course.weights==='none');
  const onTrack=value==='running' || value==='countdown';
  $('hunger').hidden = !onTrack || !state.hungry;
  $('magic').hidden=!onTrack || !state.magic;
  $('buddyStatus').hidden=!onTrack || sprint || !state.runner.duo;
  $('punchMeter').hidden=!onTrack || sprint || !state.runner.power;
  $('points').hidden = !state.board && state.course.weights==='none';
  $('homeLevel').hidden = value !== 'ready';
  $('score').querySelector('.unit').hidden=value==='ready' && !!state.swimmer && state.course.target===null;
  if (state.swimmer) {
    $('record').hidden=onTrack;
    $('raceClock').hidden=!onTrack;
    $('raceClock').classList.remove('urgent','long');
  }
  syncMusic();
  if (state.relay && onTrack) {
    canvas.setAttribute('aria-label','铁人三项，第 '+(state.relay.times.length+1)+' 棒，'+state.runner.name+'。'+trackInstructions(state));
    if (!state.swimmer) canvas.removeAttribute('aria-description');
  } else if (value==='ready' || (state.swimmer && onTrack))
    canvas.setAttribute('aria-label',state.runner.name+'。'+trackInstructions(state));
  if (value === 'ready') {
    if (state.swimmer) $('distance').textContent=state.course.target??'无限';
    scareAt=state.seal && state.course.weights!=='none' && state.scene!=='playland' && !isDrinkTrack(state.course) && !motionPreference.matches ? idle+8+Math.random()*4 : Infinity;
    choose.hidden=!!poolRival;
    choose.setAttribute('aria-label','选择角色，当前角色'+state.runner.name);
    const mapButton=$('chooseMap');
    mapButton.hidden=!!rival || !!state.chase;
    const mapLabel=mapNames[state.scene]+(state.course.tide?'·'+tideNames[state.course.tide]:'');
    mapButton.querySelector('small').textContent=mapLabel;
    mapButton.setAttribute('aria-label','地图选择，当前为'+mapLabel+(sprint?'，切换地图将退出竞速':''));
    $('homeLevel').querySelector('span').textContent = rival ? '退出挑战' : sprint && selectedMode.hurdles ? '跨栏' : state.swimmer?'距离':state.board?snowName(state.runner):state.course.name;
    $('relayOpen').hidden=!!rival;
    $('launch').classList.toggle('duel',!!rival);
    start.querySelector('span').textContent=poolRival?.personal?'挑战个人最佳':rival?'开始挑战':state.swimmer?'开始游泳':state.board?'开始滑雪':state.chase?'快跑！':'现在出发';
    difficulty.querySelector('span').textContent=rival?'挑战详情':state.chase || state.board?'自定义':'模式选择';
    const target=state.swimmer?state.course.name+'蝶泳':state.course.timeLimit ? durationLabel(state.course.timeLimit) : state.course.target===null ? '无限' : state.course.target/1000+' 公里';
    const label=state.swimmer?(rival?'挑战详情，':'选择距离，当前为')+target:state.board?(rival?'挑战详情，':'自定义')+snowName(state.runner)+'，当前为'+goalName(state.course):(rival?'挑战详情，':state.chase?'自定义，当前为':'模式选择，当前为')+state.course.name+(state.course.hurdles?'跨栏':'')+'，'+target;
    canvas.removeAttribute('aria-description');
    difficulty.setAttribute('aria-label',label);
    $('homeLevel').setAttribute('aria-label',rival?'退出挑战':label);
    $('homeLevel').setAttribute('aria-haspopup',rival?'false':'dialog');
  }
  pause.hidden = value !== 'running';
  $('hud').hidden = modal || value === 'over' || value === 'modes';
  $('gameInfo').hidden = !onTrack;
  $('snowScore').hidden = !onTrack || !state.board;
  ghostPace.hidden=!onTrack || !rival || !!state.swimmer;
  pausePanel.update(value==='paused'?state:null,value==='paused' && state.course.timeLimit ? remainingTime(state) : '');
  dialog.hidden = !modal;
  report.hidden = value !== 'over' || !!state.relay;
  if (value==='over' && state.relay) return relayResult();
  if (modal) {
    rosterBack.hidden=picker.hidden=!choosing;
    $('card').classList.toggle('choicePanel',choosing);
    $('quip').hidden=!choosing;
    if (choosing) {
      $('dialogTitle').textContent='选择角色';
      rosterControl.open(initialRunner,sprint,preferredRunner);
    }
    again.querySelector('span').textContent = choosing ? '确认角色' : state.swimmer?'继续游泳':state.board?'继续滑雪':'继续夜跑';
    (choosing ? roster.querySelector('[aria-pressed=true]') : again).focus({preventScroll:true});
  } else if (value === 'over') {
    if (!state.board && !state.swimmer) progress.end(state.finished,state.slowed);
    // Only an actual result counts. Pausing, abandoning and discarding a save
    // also call unlockGuest, so keep this separate from encounter rewards.
    const newFlight=state.runner.id==='shiwu' && !available(variants.shiwu);
    if (newFlight) storePreference(unlockKey(variants.shiwu),'yes');
    const powerReady=state.runner.id==='lufei' && progress.powerReady();
    $('duoNotice').hidden=!newMermaid && !powerReady && !newFlight && !newDiver && !newDuo && !newSeal && !newChaseForm;
    if (newMermaid) $('duoNotice').textContent=mermaidTip;
    if (powerReady) $('duoNotice').textContent='哑铃集齐啦！打开选角页看看。';
    if (newFlight) $('duoNotice').textContent='已解锁鱼总！'+flightTip(sprint);
    if (newDiver) $('duoNotice').textContent='已解锁淘气堡堡主！'+diverTip;
    if (newChaseForm) $('duoNotice').textContent='已解锁恶犬追逐！'+chaseUnlock;
    if (newSeal) $('duoNotice').textContent='已解锁 CY 的小海豹形态！'+sealTip;
    if (newDuo) $('duoNotice').textContent='已解锁「'+variants.nezha.name+'」！'+duoTip(state.course);
    newDiver=newDuo=newSeal=newChaseForm=false;
    if (state.foundBoarder) {
      const notice=$('duoNotice');
      notice.textContent=(notice.hidden?'':notice.textContent+' ')+'已解锁子葳！去选角页找他滑雪。';
      notice.hidden=false;
    }
    const avatar=state.swimmer?poolPortrait(art['surf-avatar']):state.board?snowPortrait(state.runner,slot.profile?.photo):
      art[spritePrefix(state.runner,state.scene)+'avatar'];
    $('reportAvatar').src=state.swimmer || state.board?avatar.toDataURL():avatarUrl(state.runner,state.scene);
    $('reportAvatar').alt=state.runner.name;
    renderRun({
      swimmer:state.swimmer,poolRival,poolBest:state.swimmer && readPreference(swimKey(state.swimmer),state.course.target===null?state.meters:state.time),
      board:state.board,personalScore:state.board?readPreference(goalKey(state.course,state.board),0):null,
      chase:state.chase,challengeUrl:state.chase?null:makeChallengeUrl(state),duelResult:resultAgainst(state,poolRival || rival),
      district: state.swimmer?'室内泳池':state.board?'室内雪场':state.scene==='stadium'?'江湾体育场':state.scene==='playland'?'淘气堡':state.scene==='beach'?'海岛':districtAt(meters(),state.course.target===null,state.scene==='tokyo',state.scene==='festival',state.scene==='christmas',state.scene==='romance'), distance:meters(), best,
      lightShow:state.loveShow, runner:state.runner, scene:state.scene, culprit:state.culprit, lives:state.lives, thoughtHeals:state.thoughtHeals,
      avatar,
      drawBackdrop(ctx,w,h,header=false) {
        if (state.swimmer) drawPoolPreview(ctx,w,h,art['surf-avatar'],.25,true,!header,'report',state.swimmer.lengths%2===1);
        else if (state.board) drawSnowHall(ctx,w,h,h*.84,h*.23,state.time,state.distance,w*.22);
        else if (state.scene==='stadium') drawStadium(ctx,w,h,Math.round(h*.85),0,0,state.time,state.course.duel?.seed);
        else if (state.scene==='playland') drawPlayland(ctx,w,h,h*.88,80,state.time,state.distance,state.sea?.wet);
        else if (state.scene==='beach') drawCoast(ctx,w,h,h*.88,80,state.time,state.distance,state.sea?.wet,undefined,beachLight(state));
        else drawRiver(ctx,art.ferry,w,h,state.time,state.meters,80,state.course.target===null,
          state.scene==='tokyo',state.course.target,state.scene==='festival',state.scene==='christmas',state.time,romanceView(true));
      },
      sea:state.sea, potionCount:state.magic?.count,
      lifts:state.lifts, jumps:state.jumps, score:state.score, topCombo:state.topCombo,
      hurdleHits:state.hurdleHits,hurdlesCleared:state.hurdlesCleared,
      drinks:state.drinkCount ?? 0, punches:!sprint && state.runner.power ? state.punches : null, tokyo:state.scene==='tokyo',coins:state.coins,
      elapsed:state.time, duration:(state.time-state.protectedStop)*paceScale, speedFactor:state.speedFactor, startedAt:state.startedAt,
      finished:state.finished, course:state.course, calories:state.calories,
      sweets:state.sweets, falls:state.falls, fortune:state.coins || state.scene==='romance', meals:state.meals,
      comment:state.board?'':state.finished ? (state.runner.fortune ? '跑完了！夜宵还有第二场吗？' : '冲线成功！今天的风都没追上你。')
        : state.runner.defeat || (state.culprit==='hunger' ? (state.sea?(state.scene==='playland'?'糖都去哪儿啦？':state.runner.surf?'腹肌还在，肚子先投降了！':'海风喝饱了，肚子还是空的。'):state.runner.fortune?'有钱没饭吃，财神也扛不住！':'金币攒够了，肚子却空了！') : (villains[state.culprit].over || '年货太好吃，跑不动了。'))
    });
    $('retry').focus({preventScroll:true});
    if (newFlight) revealFlight(sprint);
    if (newMermaid) {
      newMermaid=false;
      showMermaidStory(art,tone,motionPreference,mermaidTip);
    }
  } else {
    game.focus({preventScroll:true});
  }
}
function meters() { return state.meters; }
function km(distance) {
  if (distance===21097.5 || distance===42195) return String(distance/1000);
  return (distance/1000).toFixed(2);
}
function remainingTime(s) {
  const left=Math.max(0,Math.ceil(s.course.timeLimit-s.time-1e-7));
  const parts=[Math.floor(left/60)%60,left%60];
  if (left>=3600) parts.unshift(Math.floor(left/3600));
  return parts.map(n=>String(n).padStart(2,'0')).join(':');
}
function updateProgress() {
  const s = state;
  showJuice($,s);
  const gauge=$('boostGauge');
  const boost=s.boost;
  if (gauge.hidden===Boolean(boost)) gauge.hidden=!boost;
  if (boost) {
    const spec=drinksFor(s.course)[boost.kind];
    const park=s.scene==='playland',fish=s.scene==='beach' && (s.sea?.wet || s.seal);
    const gaugeScene=fish?'reef':s.scene;
    if (gauge.dataset.kind!==boost.kind || gauge.dataset.strength!==String(spec.extra) || gauge.dataset.scene!==gaugeScene) {
      gauge.dataset.scene=gaugeScene;
      gauge.dataset.strength=String(spec.extra);
      gauge.dataset.kind=boost.kind;
      const icon=gauge.querySelector('img');
      icon.src=fish ? spriteUrl(boost.kind==='sport'?'fly-blue':'fly-gold') : boostIcon(boost.kind,park);
      icon.style.objectFit=fish?'cover':'';
      icon.style.objectPosition=fish?'left':'';
      gauge.querySelector('span').textContent='+'+Math.round(spec.extra*100)+'%';
      gauge.setAttribute('aria-label',(park?pinwheelName(boost.kind):fish?fishBoost(boost.kind):s.scene==='beach'?juice[boost.kind].name:spec.name)+'加速中');
    }
    gauge.lastElementChild.style.transform='scaleX('+Math.max(0,1-boost.elapsed/spec.seconds)+')';
  }
  if (s.relay) {
    const elapsed=relayTotal(s.relay.times)+Math.round(s.time*100);
    const label=$('remainingTime'),value=relayClock(elapsed);
    if (label.textContent!==value) label.textContent=value;
  } else if (s.course.timeLimit) {
    const clock=$('raceClock'), label=$('remainingTime');
    const remaining=remainingTime(s);
    if (label.textContent!==remaining) {
      label.textContent=remaining;
      clock.classList.toggle('urgent',s.course.timeLimit-s.time<=10+1e-7);
      clock.classList.toggle('long',remaining.length>5);
    }
  }
  // Don't display 0.50 km before a 499 m landing has reached the water.
  if (s.swimmer) {
    const value=swimTime(s.time);
    if (!s.relay && $('remainingTime').textContent!==value) $('remainingTime').textContent=value;
    const split=$('poolSplit'),lap=swimSplit(s.swimmer);
    if (split.textContent!==lap) split.textContent=lap;
    const gap=$('poolGap'),message=poolGap(s.swimmer,poolRival);
    if (gap.textContent!==message) {
      gap.hidden=!message;
      gap.textContent=message;
      gap.classList.toggle('behind',message.includes('落后'));
    }
    const speed=$('poolSpeed');
    const text=s.swimmer.speed.toFixed(1);
    if (speed.textContent!==text) speed.textContent=text;
  }
  const current=s.swimmer || s.board?String(Math.floor(s.meters)):s.seal && s.sea && s.meters>0 && !s.finished
    ? (Math.floor(s.meters+1e-7)/1000).toFixed(3) : km(meters());
  if ($('distance').textContent!==current) $('distance').textContent=current;
  if (s.runner.power) {
    const meter=$('punchMeter');
    [...meter.children].forEach((slot,i)=>{
      slot.classList.toggle('empty',i>s.charges);
      slot.classList.toggle('charging',i===s.charges);
      if(i===s.charges) slot.style.setProperty('--remaining',1-s.recharge/punchInterval);
    });
    const label='可用拳数 '+s.charges+' / '+punchCapacity;
    if (meter.getAttribute('aria-label')!==label) meter.setAttribute('aria-label',label);
  }
  const tier=s.streak>=100?'100':s.streak>=50?'50':'';
  const display=$('points');
  if (tier && display.dataset.tier!==tier) display.dataset.tier=tier;
  if (!tier && display.dataset.tier) delete display.dataset.tier;
  if (s.board) updateSnowSpeed($('snowSpeed'),$('snowFire'),s,reduceMotion);
  const streak = !s.board && s.streak ? s.streak+' 连击' : '';
  if ($('streak').textContent !== streak) $('streak').textContent=streak;
  const combo = s.board?.chain ? s.board.chain+' 连' : s.streak ? s.multiplier+'×' : '';
  if ($('combo').textContent !== combo) $('combo').textContent=combo;
  const score = s.coins ? '¥'+s.score : s.score+' 分';
  if (s.runner.duo) {
    const status=s.buddyCooldown>0 ? '消化 '+Math.ceil(s.buddyCooldown)+'s' : '代吃就绪';
    if ($('buddyStatus').textContent!==status) $('buddyStatus').textContent=status;
  }
  if (s.magic) {
    const meter=$('magic'), value=Math.ceil(s.magic.value-1e-7);
    if (meter.getAttribute('aria-valuenow')!==String(value)) {
      meter.setAttribute('aria-valuenow',value);
      meter.lastElementChild.textContent=value+'%';
      meter.firstElementChild.style.transform='scaleX('+(value/100)+')';
    }
    meter.classList.toggle('urgent',!s.sea?.wet && value<=20);
  }
  if (s.hungry) {
    const left=Math.max(0,Math.ceil(s.hungerRemaining-1e-7));
    const label=left+(s.seal?'%':'s');
    if ($('hungerTime').textContent!==label) $('hungerTime').textContent=label;
    $('hunger').classList.toggle('urgent',s.hungerRemaining<=(s.seal?chargeCost(s):5)+1e-7);
    $('hunger').lastElementChild.style.transform='scaleX('+s.hungerRemaining/s.mealCapacity+')';
  }
  if ($('scoreValue').textContent !== score) $('scoreValue').textContent=score;
  if (s.board) updateSnowRank($('snowGrade'),s.board,s.time,width,height,reduceMotion,selfKind(s.runner.id));
  $('timeBar').hidden=!s.streak;
  if (s.streak) $('timeBar').firstElementChild.style.transform='scaleX('+s.comboRemaining/s.comboDuration+')';
}

function updateLiftCount() {
  $('liftTotal').textContent = '× ' + (isDrinkTrack(state.course)?state.drinkCount ?? 0:state.lifts);
}
function updateHud() {
  updateLiftCount();
  const record=state.swimmer && Number(readPreference(swimKey(state.swimmer),0));
  $('recordTotal').textContent = state.swimmer?(record?(state.course.target===null?record+' 米':swimTime(record)):'蝶泳'):state.board?goalName(state.course):km(best)+' km';
  updateProgress();
  if (state.swimmer || isSprint(state.course)) return;
  const maximum=state.board?4:state.runner.maxLives;
  heartRow(hearts,state.lives,maximum);
  hearts.setAttribute('aria-label',state.lives+' / '+maximum+' 颗心');
}
function updateSoundButton() {
  sound.querySelector('img').src = soundOn ? './assets/audio.png' : './assets/muted.png';
  sound.setAttribute('aria-pressed', String(soundOn));
  sound.setAttribute('aria-label', soundOn ? '关闭全部声音' : '打开全部声音');
}

function sealBounce(charge) {
  if (canPlayCue()) playSealJump(tone,sweep,charge);
  particles(.05,.03,7,'puff');
}
function sealLand() {
  particles(.04,.01,6,'puff');
  tone(118,58,.12,0,'sine',.1);
}
function takeOff() {
  state.jumps++;
  state.leap = 0;
  state.queued = 0;
  play('jump');
  particles(.05,.03, 7, 'puff');
}
function tap() {
  if (!state || mode === 'loading' || mode === 'dying') return;
  unlockSound();
  if (mode === 'paused') { resume(); return; }
  if (mode === 'choosing') {
    const runner=rosterControl.selection;
    if (runner.dog) return openDog(dogPractice.edition);
    const images=homeImages(runner);
    const course=menuCourse(runner);
    const scene=sceneForToday(isSprint(course)&&runner.base?runners.find(r=>r.id===runner.base):runner,course);
    const props=menuProps(scene,course,runner);
    images.push(...props.images);
    return prepare({label:runner.name+' · 准备角色',images,begin:beginLoading,
      complete:()=>{
        preferredRunner=rosterControl.confirm(runner);
        if (!rival) {
          if (preferredRunner===ziwei && isSprint(selectedMode) && course.id==='snowboard')
            selectedMode=selections.choose(ziwei,null,selectedMode);
          else selections.selectRunner(preferredRunner);
          if (!preferredRunner.chase) chaseMode.scene=chaseCourse.scene;
        }
        returnHome(props);
      },back:returnHome});
  }
  if (mode === 'ready' || mode === 'over') return prepareRun();
  if (mode !== 'running' || state.finished || state.pit>0 || state.sea?.transition || state.sea?.wet || (state.crush && state.crush.phase!=='waiting')) return;
  if (state.swimmer) return pressSwim(state.swimmer,poolCue);
  if (state.board) {
    jumpSnow(state,play);
    if (!state.board.railEnd) boardAudio.stop();
    return;
  }
  if (state.seal) return;
  if (state.runner.power) {
    if (state.charges<1) return;
    state.charges--;
    state.punch={kind:state.punches%2===0?'upper':'lower',age:0};
    state.punches++;
    tone(230,54,.14,0,'triangle',.15);
    return;
  }
  if (state.leap < 0) {
    takeOff();
  } else if (state.leap > jumpTime - .13) {
    state.queued = .15;
  }
}
// Checkpoints use active game time. Hidden pages, pauses and the start
// lights never advance the course or its timers.
let lastCheckpoint=null, checkpointTime=0, checkpointHeals=0;
function checkpoint(force=false) {
  if (debugMode || (mode!=='running' && mode!=='paused' && mode!=='countdown')) return;
  if (!force && lastCheckpoint===state && state.time-checkpointTime<5 &&
      checkpointHeals===(state.healSequence||0)) return;
  lastCheckpoint=state;
  checkpointTime=state.time;
  checkpointHeals=state.healSequence||0;
  saves.save(state,runChoice);
}
const countdown=$('countdown'), digit=$('countDigit');
const lights=[...countdown.querySelectorAll('i')];
let countdownAt=0, shown=0;
function suspend() {
  if (mode==='weekly') return dogPage.pause();
  if (state?.finished || (mode!=='running' && mode!=='countdown')) return;
  releaseInput();
  checkpoint(true);
  stopCues();
  modeTo('paused');
  paint();
}
function showCount(number) {
  shown=number;
  digit.textContent=number || 'GO!';
  countdown.classList.toggle('go',!number);
  lights.forEach((lamp,i)=>lamp.classList.toggle('lit',i<=3-number));
  if (number) tone(548,548,.105,0,'square',.045);
  else play('resume');
  if (!reduceMotion) digit.animate?.(
    [{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:200,easing:'steps(5)'});
}
function startCountdown() {
  releaseInput();
  accumulated=0;
  modeTo('countdown');
  paint();
  if (document.hidden) return suspend();
  countdownAt=performance.now();
  countdown.hidden=false;
  showCount(3);
}
function resume() {
  if (mode!=='paused') return;
  unlockSound();
  startCountdown();
}
function countFrame(now) {
  if (document.hidden) return suspend();
  const left=Math.min(3,Math.ceil((countdownAt+3000-now)/1000));
  if (left>0) {
    if (shown!==left) showCount(left);
    return;
  }
  lastTime=now;
  modeTo('running');
  if (!state.swimmer) {
    showCount(0);
    countdown.hidden=false;
  }
  paint();
}

// Keep invitations and team races out of the single-event opponent,
// picker and unlock paths. Only a started leg owns a checkpoint slot.
let team=null;
const weekly=createWeeklyUI({debug:debugMode,onPick:id=>{
  if (id==='dog') openDog(dogWeek.edition);
}});
function dogAudio(running,newRun=false) {
  if (!running) stopCues();
  if (running && soundOn && levels.effects) prepareDog(synth);
  selectMusic(chen,running && soundOn && levels.music>0 && !document.hidden,newRun,'shanghai');
}
function houndCue(kind) {
  if (kind==='bark' || kind==='double' || kind==='bite') return dogCue(kind,1);
  if (kind==='tick') return tone(548,548,.105,0,'square',.045);
  play(({clear:'release',pounce:'perfect',miss:'tumble',hit:'hurt',eat:'fruit',loss:'knockout'})[kind] || kind);
}
const dogEdition=edition=>dogEntry(edition,available(variants.chen),debugMode);
const dogPage=createHoundPage({
  art,saves,debug:debugMode,motion:motionPreference,exit:returnHome,
  allowed:event=>dogEdition(event.edition)===event,audio:dogAudio,cue:houndCue,
  enable:unlockSound,sound:()=>soundOn,toggle:()=>setSound(!soundOn)
});
let weeklyTimer;
function refreshWeekly() {
  clearTimeout(weeklyTimer);
  const home=mode==='ready' && !!state && !rival;
  const event=home && currentEvent();
  weekly.refresh(event,event?timeLeft(event):'',home);
  if (mode==='weekly') dogPage.refresh();
  if ((event || mode==='weekly') && !document.hidden)
    weeklyTimer=setTimeout(refreshWeekly,60020-Date.now()%60000);
}
function openDog(edition,direct=false,snapshot=null) {
  if (rival || !dogEdition(edition)) {
    saveNotice('本期活动已结束');
    return snapshot?cancelRestore():returnHome();
  }
  unlockSound();
  openingScene('shanghai')?.prefetch();
  prefetchImage('ferry');
  beginLoading();
  prepare({label:'准备追小陈',images:houndImages,begin:beginLoading,back:snapshot?cancelRestore:returnHome,complete:()=>{
    const event=dogEdition(edition);
    if (!event || (snapshot && !saves.resume(snapshot))) {
      saveNotice(event?'上次进度已变更，请重新选择':'本期活动已结束');
      return snapshot?cancelRestore():returnHome();
    }
    offer=null;
    mode=game.dataset.mode='weekly';
    game.classList.remove('invited');
    dogPage.open(event,snapshot?.event.game,direct);
    refreshWeekly();
  }});
}

const relayPanel=createRelayPanel({
  onStart() {
    unlockSound();
    relayPanel.close();
    setRival(null);
    clearInviteUrl();
    offer=null;
    const {seed,times,code}=team;
    team=null;
    prepareRun(null,{seed,code,times:times.length===legs.length?[]:times});
  },
  onExit() {
    const preview=!team.times.length;
    const invited=preview && team.code;
    relayPanel.close();
    team=null;
    if (invited) clearInviteUrl();
    if (!preview) saves.clear();
    if (!preview || !state) returnHome();
    if (invited) offerRun();
  }
});
function showRelay(r) {
  team=r;
  const {seed,times,code}=r;
  const opponent=code?readChallenge(code).times:null;
  relayPanel.show({times,opponent,best:Number(readPreference(relayKey,0)),failed:r.failed,invite:!!code && !times.length});
  if (times.length!==legs.length) return;
  const avatars=[art['surf-avatar'],art.avatar,art['ziwei-avatar']];
  bindRecap($('relayShare'),{
    startedAt:new Date(),relay:{seed,times,opponent,avatars,legs,relayClock,relayTotal},
    challengeUrl:relayURL(seed,times)
  },()=>team===r && relayPanel.dialog.open);
}
$('relayOpen').onclick=()=>{
  if (mode!=='ready' || rival) return;
  unlockSound();
  showRelay({seed:crypto.getRandomValues(new Uint32Array(1))[0],times:[]});
};
function relayResult() {
  const r=nextRelay(state);
  if (r.times.length===legs.length) {
    const total=relayTotal(r.times),previous=Number(readPreference(relayKey,0));
    if (!(previous>0) || total<previous) storePreference(relayKey,total);
    saves.clear();
  } else if (!state.swimmer && !r.failed) saves.handoff(r);
  showRelay(r);
}

const restoreDialog=$('resumeRun');
let offer=null;
function opponent(code) {
  const race=readChallenge(code);
  if (race) {
    const who=allRunners.find(r=>r.id===race.id);
    race.runner=who?.self ? slot.opponent(who) : who;
  }
  return race?.runner ? race : null;
}
let invitation=null;
function snowPortrait(runner,photo) {
  const canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=176;
  drawBoarder(canvas.getContext('2d'),art.ziwei,96,153,116,0,{reduced:true,kind:selfKind(runner.id),photo});
  return canvas;
}
function inviteToRace(race) {
  invitation=race;
  const details=race===rival;
  const title=race.pool?'游泳挑战':race.course.scene==='snow'?'滑雪挑战':'夜跑挑战';
  $('duelTitle').textContent=details?title:'收到'+title+'！';
  $('acceptDuel').querySelector('span').textContent=details?'返回挑战':'接受挑战';
  $('leaveDuel').textContent=details?'退出挑战':'自由夜跑';
  let avatar=avatarUrl(race.runner,race.course.duel.scene);
  if (race.pool) {
    if (art['surf-avatar']) avatar=poolPortrait(art['surf-avatar']).toDataURL();
    else prefetchImage('surf-avatar').then(head=>{
      if (head && invitation===race) $('rivalAvatar').src=poolPortrait(head).toDataURL();
    });
  } else if (race.course.scene==='snow') {
    if (race.runner.self) avatar=snowPortrait(race.runner,null).toDataURL();
    else if (art.ziwei) avatar=snowPortrait(ziwei,null).toDataURL();
    else prefetchImage('ziwei').then(head=>{
      if (head && invitation===race) $('rivalAvatar').src=snowPortrait(ziwei,null).toDataURL();
    });
  }
  showInvitation(race,avatar,km(race.meters),race.pool && !available(surfer));
}
function setRival(next) {
  // Dismissing a preview never took ownership of the local course.
  if (!rival && !next) return;
  if (rival?.runner.id!==next?.runner.id) slot.forgetPeer(rival?.runner);
  if (!rival && next) regularMode=selectedMode;
  rival=next;
  selectedMode=next?.course ?? regularMode;
}
function challengeCode() {
  // Keep night22 posters usable, including when a scanner adds extra parameters.
  return new URLSearchParams(location.hash.slice(1)).get('c') ?? new URLSearchParams(location.search).get('c');
}
function clearInviteUrl() {
  const url=new URL(location.href);
  url.searchParams.delete('c');
  url.searchParams.delete('r');
  if (url.hash.startsWith('#c=')) url.hash='';
  if (url.href!==location.href) {
    try {history.replaceState(null,'',url.href);} catch {}
  }
}
function leaveDuel() {
  const preview=invitation && invitation!==rival;
  invite.close();
  invitation=null;
  clearInviteUrl();
  // Declining a preview leaves the current home (including its course,
  // pose and artwork) intact. A direct link has no home to return to yet.
  if (!preview) setRival(null);
  if (!preview || !state) returnHome();
  offerRun();
}
$('acceptDuel').addEventListener('click',()=>{
  if (!invitation) return;
  invite.close();
  const race=invitation;
  const enter=()=>{
    setRival(race);
    invitation=null;
    openingScene(selectedMode.scene)?.prefetch();
    returnHome();
  };
  if (race.course.scene==='snow' && !available(ziwei) && !slot.runner) {
    // Keep the invitation pending until the player chooses their template.
    openStudio({
      async onSave(kind,photo,name) {
        await slot.save(kind,photo,name);
        progress.acquired('self');
        rosterControl.updateSelf();
        preferredRunner=slot.runner;
      },
      onClose(){if (slot.runner) enter();else inviteToRace(race);}
    });
  } else enter();
});
$('leaveDuel').addEventListener('click',leaveDuel);
invite.addEventListener('cancel',e=>{
  e.preventDefault();
  if (invitation===rival) {invite.close();invitation=null;}
  else leaveDuel();
});
const join=createJoin({
  opponent,
  ready:race=>offerRun(false,race),
  cancel:()=>{clearInviteUrl();if (!state) returnHome();offerRun();}
});
function offerRun(scan=false,resolved=null) {
  const id=scan?new URLSearchParams(location.search).get('r'):null;
  const code=resolved?.course.duel.code ?? (scan?challengeCode():null);
  if (code===null && id!==null) return join.open(id);
  offer=saves.restore(allRunners,available,value=>validDogSave(value,available(variants.chen)));
  if (code!==null) {
    const race=resolved || opponent(code);
    if (!race) {
      clearInviteUrl();
      saveNotice('挑战链接不完整，仍可自由夜跑');
    } else if (race.relay) {
      if ((offer?.handoff || offer?.state?.relay)?.code!==code)
        return showRelay({seed:race.course.duel.seed,code,times:[]});
      clearInviteUrl();
    } else if (offer?.course?.duel?.code!==code) return inviteToRace(race);
    else setRival(race);
  }
  if (!offer) return;
  if (offer.event) {
    const {game:s,edition}=offer.event;
    $('resumeAvatar').src=spriteUrl('chen-avatar');
    $('resumeWho').textContent='今天我当狗';
    $('resumeTitle').textContent='上次追逐还没结束';
    $('continueRun').querySelector('span').textContent='继续追逐';
    $('resumeKm').textContent='已追 '+s.time.toFixed(2)+' 秒';
    $('resumeMeta').textContent=(edition===dogPractice.edition?'自由练习':'本周整活')+' · 距小陈 '+s.gap.toFixed(1)+' 米';
    return restoreDialog.showModal();
  }
  const {runner,state:s,course,handoff}=offer;
  const relay=handoff || s.relay;
  if (relay) {
    const n=relay.times.length;
    $('resumeAvatar').src=avatarUrl(runner,course.scene);
    $('resumeWho').textContent=runner.name+' · '+mapNames[course.scene];
    $('resumeTitle').textContent='铁人三项还没结束';
    $('continueRun').querySelector('span').textContent='继续接力';
    $('resumeKm').textContent='第 '+(n+1)+' 棒 · '+legs[n].sport;
    $('resumeMeta').textContent=(handoff?'准备接棒':Math.floor(s.meters)+' / '+course.target+' 米')+
      ' · 累计 '+relayClock(relayTotal(relay.times)+Math.round((s?.time||0)*100));
    return restoreDialog.showModal();
  }
  const map=mapNames;
  $('resumeAvatar').src=s.swimmer && art['surf-avatar']?poolPortrait(art['surf-avatar']).toDataURL():s.board && (runner.self || art.ziwei)
    ?snowPortrait(runner,slot.profile?.photo).toDataURL():avatarUrl(runner,s.scene);
  $('resumeWho').textContent=runner.name+' · '+map[s.scene];
  $('resumeTitle').textContent=s.swimmer?'上次游泳还没结束':s.board?'上次滑雪还没结束':'上次夜跑还没结束';
  $('continueRun').querySelector('span').textContent=s.swimmer?'继续游泳':s.board?'继续滑雪':'继续夜跑';
  const swimGoal=s.swimmer && swimEnd(s.swimmer);
  $('resumeKm').textContent=s.swimmer?Math.floor(s.meters)+(Number.isFinite(swimGoal)?' / '+swimGoal:'')+' 米':s.board?s.score+' 分':km(s.meters)+' km';
  const title=s.swimmer?(course.duel?.locked?'游泳挑战 · ':s.poolPacer?'挑战个人最佳 · ':'')+course.name:s.board?(course.duel?.locked?'滑雪挑战':snowName(runner))+' · '+goalName(course):course.duel?.locked?'幽灵挑战':course.id==='sprint'?'竞速':course.timeLimit?'限时':course.name;
  $('resumeMeta').textContent=title+(course.hurdles?'跨栏':'')+' · '+(s.swimmer?swimTime(s.time):course.timeLimit ? '还剩 '+remainingTime(s) : '剩余 '+s.lives+' 颗心');
  restoreDialog.showModal();
}
function cancelRestore() {
  returnHome();
  offerRun();
}
function restoreReady(snapshot) {
  if (!saves.resume(snapshot)) {
    saveNotice('上次进度已变更，请重新选择');
    return cancelRestore();
  }
  selectedRunner=snapshot.runner;
  setRival(snapshot.course.duel?.locked?opponent(snapshot.course.duel.code):null);
  if (snapshot.state.relay) {
    state=snapshot.state;
    poolRival=null;
    runChoice=snapshot.course;
    syncRoundHud();
    keepActionSheets(state.runner);
    offer=null;
    return startCountdown();
  }
  if (!rival?.pool && (!isSprint(snapshot.course) || courseRunner(snapshot.course).id!==selectedRunner.id))
    preferredRunner=selectedRunner;
  if (snapshot.state.swimmer && !rival) {
    poolMode=swimCourse(snapshot.course.level);
    personalTarget=snapshot.state.poolPacer?poolMode.target:null;
    selectedMode=selections.choose(selectedRunner,'pool',selectedMode);
  } else if (snapshot.state.board && !rival) {
    snowMode=snowGoal(snapshot.course);
    selectedMode=selections.choose(selectedRunner,'snow',selectedMode);
  } else if (selectedRunner.chase) {
    const {scene,coffee,target}=snapshot.course;
    chaseMode={...chaseCourse,scene,coffee,target};
  } else if (!rival) {
    selectedMode=selections.resumeMode(snapshot.course);
  }
  state=snapshot.state;
  poolRival=poolOpponent(state,rival,opponent);
  reserveEelLane(state);
  runChoice=snapshot.course;
  if (state.visitor) state.guest='surf';
  // A run saved before night57 may have started outside the ball pit.
  state.findMask=canFindMask(state);
  if (state.foundMermaid) newMermaid=true;
  if (available(variants.sophia)) delete state.secretBottle;
  if (!state.dogMet && available(variants.chen)) state.dogVisit=null;
  if (!state.sealMet && available(variants.cy)) state.sealVisit=null;
  if (surfUnlocked || pendingSurf) state.visitor=null;
  if (!visitors(state).ziwei && !state.ziwei?.joinedAt) state.ziwei=null;
  if (available(ziwei) && !state.boardGuest?.claimed) state.boardGuest=null;
  syncRoundHud();
  keepActionSheets(state.runner);
  offer=null;
  startCountdown();
}
restoreDialog.addEventListener('cancel',e=>e.preventDefault());
$('continueRun').addEventListener('click',()=>{
  if (!offer || !restoreDialog.open) return;
  unlockSound();
  restoreDialog.close();
  if (offer.event) return openDog(offer.event.edition,false,offer);
  if (offer.handoff) {
    if (!saves.resume(offer)) {
      saveNotice('上次进度已变更，请重新选择');
      return cancelRestore();
    }
    const r=offer.handoff;
    offer=null;
    return showRelay(r);
  }
  prepareRun(offer);
});
$('discardRun').addEventListener('click',()=>{
  if (!offer || !restoreDialog.open) return;
  const removed=saves.clear(offer);
  if (removed && offer.state && !offer.state.relay) unlockGuest(offer.state);
  offer=null;
  restoreDialog.close();
  if (rival?.pool) leaveDuel();
  else if (!state || rival || newDuo || newSeal || newChaseForm) returnHome();
  if (!removed) saveNotice('上次进度已变更，本次未删除');
  start.focus({preventScroll:true});
});
function syncProgress() {
  best=saves.best(best);
  const added=progress.sync(best);
  if (!surfUnlocked && progress.canSelect(surfer)) {
    surfUnlocked=true;
    pendingSurf=false;
    added.push('surf');
    if (state) state.visitor=null;
  }
  if (state?.boardGuest && !state.boardGuest.claimed && available(ziwei)) state.boardGuest=null;
  if (state?.findMask && available(variants.bao)) state.findMask=false;
  if (state?.dogVisit && !state.dogMet && available(variants.chen)) state.dogVisit=null;
  if (state?.secretBottle && available(variants.sophia)) delete state.secretBottle;
  if (state?.sealVisit && !state.sealMet && available(variants.cy)) state.sealVisit=null;
  if (state?.ziwei && !state.ziwei.joinedAt && available(variants.nezha)) state.ziwei=null;
  if (mode==='choosing') for (const id of added) rosterControl.add(runners.find(r=>r.id===id));
  rosterControl.sort();
  if (state && !state.board && !state.swimmer) $('recordTotal').textContent=km(best)+' km';
}
saves.onChange(key=>{
  syncProgress();
  if (!key || key==='self-runner') syncSelf();
  if (mode==='weekly') dogPage.refresh();
});

function particles(x,y,count,kind) {
  if (reduceMotion) return;
  for (let i=0; i<count; i++) {
    const speed = Math.random();
    const life = kind === 'puff' ? .19+speed*.12 : .33+speed*.34;
    state.effects.push({
      at:state.seal && !state.sea?.wet ? state.distance : undefined,
      x,y,kind, age:0, life,
      dx:kind === 'puff' ? -1.5-speed : -2.7 + 4.9*Math.random(),
      dy:.4 + Math.random()*(kind === 'puff' ? .65 : 3.1),
      size:.032 + speed*.038
    });
  }
}
function say(message, duration) {
  state.message = message;
  state.messageTime = duration;
}
function fortuneLine(message) {
  if (state.messageTime>.35) {
    state.queuedLine=message;
  } else {
    state.queuedLine=null;
    say(message,1.05);
  }
}
const fishBoost=kind=>kind==='sport'?'蓝飞鱼':'金飞鱼';
function reward(weight) {
  if (weight.heal && (state.sea || (weight.heal==='coffee' && state.scene!=='romance' && state.runner.noCoffee))) return;
  weight.eaten = true;
  if (weight.drink) {
    const kind=weight.drink;
    state.drinkCount=(state.drinkCount ?? 0)+1;
    if (state.seal && state.scene==='beach' && !state.sea.wet) {
      takeJuice(state,kind);
      state.queuedLine=null;
      const blue=kind==='sport';
      say(blue ? state.hungry?'椰汁！接下来 3 跳只耗一半体力！':'冰椰汁，真解渴！' : '芒果汁！下一跳更高更远！',1.4);
      particles(.08,state.air+.67,9,blue?'prism':'gold');
      play(kind);
      return;
    }
    const applied=takeDrink(state,kind);
    if (state.chase) state.chase.slow=0;
    if (state.seal && kind==='energy') state.hungerRemaining=100;
    if (isDrinkTrack(state.course)) updateLiftCount();
    if (!applied) {
      // Count the collected bottle without announcing a slower boost.
      particles(.08,state.air+.67,4,'gold');
      return;
    }
    state.queuedLine=null;
    const spec=drinksFor(state.course)[kind];
    const pace=state.course.legacyDrinks ? '+'+Math.round(spec.extra*100)+'%' : (1+spec.extra)+' 倍速';
    const name=state.scene==='playland'?pinwheelName(kind):state.sea?.wet?fishBoost(kind):state.scene==='beach'?juice[kind].name:spec.name;
    say(name+' '+pace+(state.seal && state.hungry && kind==='energy'?'，体力全满！':'！'),1.15);
    particles(.08,state.air+.67,9,kind==='sport'?'prism':'gold');
    play(kind);
    return;
  }
  if (weight.heal) {
    const healed=progress.heal(state);
    if (state.chase && healed) state.chase.kits++;
    const name=state.scene==='playland'?'AD 钙奶':weight.heal==='medkit'?'医药包':state.scene==='romance'?'玫瑰花':weight.heal==='apple'?'平安果':'冰美式';
    state.queuedLine=null;
    say(healed ? name+' +1 心！' : '已经满血啦',1.1);
    particles(.13,state.air+.8,healed ? 15 : 5,healed ? 'heart' : 'star');
    play(healed ? (weight.heal==='apple'?'fruit':'coffee') : 'full');
    updateHud();
    return;
  }
  addLift(state);
  if (state.seal) {
    const refilled=weight.penguin && state.hungry && state.hungerRemaining<state.mealCapacity;
    // Retain the caught chick (including its position and panic pose)
    // after removing it from the pickup list. Scoring still happens once.
    if (weight.penguin) {
      if (state.hungry) {
        state.hungerRemaining=state.mealCapacity;
        state.justAte=true;
      }
      state.seal.fish=gulpTime;
      state.seal.bite={chick:weight,at:weight.x,x:(weight.x-state.distance)*stepX/unit,
        y:state.air-chickY(state,weight,state.time)};
      tone(380,105,.12,.15,'sine',.13);
    }
    state.queuedLine=null;
    const line=['一口吞！',state.scene==='playland'?'软乎乎的！':'别跑呀！','嘿嘿，又一只！'][(state.lifts-1)%3];
    say(line+(refilled?'体力全满！':''),1.05);
    particles(.3,state.air+.63,10,'prism');
    tone(580,880,.11,0,'triangle',.13);
    tone(950,1280,.14,.075,'sine',.13);
    updateLiftCount();
    return;
  }
  const milestone=state.streak===50 || state.streak===100;
  if (milestone) {
    state.burstTime=1.15;
    const high=state.streak===100;
    particles(.04,.85,high?24:13,high?'prism':'gold');
    [784,988,high?1568:1175].forEach((f,i)=>tone(f,f*1.012,.19,i*.064,'triangle',.14));
  }
  const bonus=state.runner.fortune && cashBonus[state.streak];
  if (bonus) {
    state.queuedLine=null;
    say(bonus,1.2);
  }
  const replying = state.messageTime>0 && (state.message===wellBoast || state.message===state.runner.reply ||
    runningLines(state)?.includes(state.message));
  // A group of pickups extends the press instead of restarting it three times.
  if (state.reaction < .25) {
    state.liftStart = state.time;
    const lines = state.runner.fortune ? cashLines : state.scene==='romance' ? ['心动了！','爱心到手！','再来一颗！'] : state.scene==='christmas' ? ['圣诞快乐！','叮叮当！','礼物到账！'] : state.coins ? ['收红包啦！','开门红！','金光闪闪！'] : state.scene==='playland' ? ['奖券到手！','再攒一张！','去兑奖咯！'] : state.runner.power ? powerQuotes :
      state.runner.id==='lufei' ? lufeiLines : pickupLines;
    const phrase = lines[state.liftGroups % lines.length];
    state.liftGroups++;
    if (state.runner.fortune) {if (!bonus && state.streak!==100) fortuneLine(phrase);}
    else if (!replying) say(phrase, liftDuration);
  } else if (!replying && !state.runner.fortune) {
    state.messageTime = liftDuration;
  }
  if (pickupKind(state.scene,state.runner)==='dumbbell' && !isDrinkTrack(state.course) && progress.dumbbell(state)) {
    state.queuedLine=null;
    say('哑铃集齐啦！去选角页看看！',2);
  }
  state.reaction = liftDuration;
  state.hurt = 0;
  particles(.28, state.air+.82, 10, state.scene==='romance' && !state.coins?'pink':'star');
  const counter = $('weights');
  counter.classList.remove('pop');
  void counter.offsetWidth;
  counter.classList.add('pop');
  updateLiftCount();
  if (!milestone) play(state.coins?'coin':'lift');
}
function eatFood(foe) {
  const [calories,line,pose]=menu[foe.kind] || [villains[foe.kind].sugar || 12,villains[foe.kind].line];
  foe.eaten=true;
  progress.meal(state);
  state.sweets+=calories;
  state.hurt=0;
  state.smile=.92;
  const wine=foe.kind==='mulled-wine';
  const refill=state.seal ? 100 : mealSeconds(state.scene,pose!==undefined);
  state.justAte=state.hungerRemaining<=refill;
  if (state.justAte) state.hungerRemaining=state.mealCapacity=refill;
  if (state.seal) {
    if (wine) drinkWine(state);
    if (foe.kind==='fish') {
      state.seal.bite=null;
      state.seal.fish=gulpTime;
    }
    say(wine?'头好晕！':'体力全满！',.95);
  } else if (pose!==undefined) {
    state.snack=foe.kind;
    state.snackTime=5;
    state.queuedLine=null;
    say(state.runner.fortune || state.scene==='christmas'?line:villains[foe.kind].line,1.1);
  } else {
    if (wine) {
      drinkWine(state);
      state.snack=foe.kind;
      state.snackTime=wineDuration;
      state.queuedLine=null;
      say(state.runner.steadyPace?'头在转，配速稳！':line,1.65);
      [810,610,460,330].forEach((hz,i)=>tone(hz,hz*.67,.18,.11*i,'sine',.14));
    } else fortuneLine(state.runner.fortune || state.scene==='christmas'?line:villains[foe.kind].line);
  }
  particles(.16,state.air+.65,7,'heart');
  tone(430,710,.12,0,'triangle',.14);
  tone(640,930,.09,.08,'sine',.09);
}
function tickHunger(dt) {
  const s=state;
  if (!s.hungry || mode!=='running') return;
  if (s.seal) {
    if (s.sea?.wet && !s.justAte) spendEnergy(s,dt*sealCost.swim,loseHeart);
    s.justAte=false;
    return;
  }
  if (s.justAte) {
    s.justAte=false;
    return;
  }
  s.hungerRemaining-=dt;
  if (s.hungerRemaining<1e-7) {
    s.hungerRemaining=s.mealCapacity=mealInterval;
    loseHeart('hunger');
  }
}
function hitHurdle(s,foe) {
  releaseInput();
  foe.passed=foe.tipped=true;
  s.hurdleHits++;
  s.fall={hole:foe.x,start:s.distance,air:s.air,hurdle:true,blast:false,spike:false};
  s.pit=stopTime;
  s.boost=s.queuedLine=null;
  s.leap=-1;
  s.air=s.queued=s.messageTime=s.smile=s.dizzy=0;
  s.hovering=false;
  if (s.crush) s.crush=newCrush();
  if (isSprint(s.course) || !s.runner.steadyPace) {
    s.recovery=0;
    s.slowed=true;
  }
  s.velocity=0;
  s.shake=.13;
  particles(.25,.56,7,'hit');
  tone(740,225,.09,0,'triangle',.14);
  tone(330,125,.11,.065,'square',.04);
  tone(110,55,.14,.29,'triangle',.12);
  updateHud();
}
function encounter(foe) {
  foe.passed = true;
  if (state.sea) {
    const s=state;
    const food=supplies(s.scene);
    if (food.heals.includes(foe.kind)) {
      const pearl=foe.kind==='pearl';
      if (s.sea.wet && foe.kind!==milk && !pearl) return;
      foe.eaten=true;
      if (pearl) s.sea.pearls=(s.sea.pearls||0)+1;
      else s.sea.fruit++;
      const healed=progress.heal(s);
      s.smile=1;
      say(healed ? food.names[foe.kind]+' +1 心！':'已经满血啦',1.15);
      particles(.1,.91,11,'heart');
      if (pearl) beachCue('pearl');
      else play(healed?'fruit':'full');
      updateHud();
      return;
    }
    if (food.menu[foe.kind]) {
      const [calories,line]=food.menu[foe.kind];
      foe.eaten=true;
      progress.meal(s); s.sweets+=calories;
      if (s.sea.wet) s.sea.fish++;
      if (s.seal && s.sea.wet) {
        s.seal.fish=gulpTime;
        s.seal.blue=foe.kind==='blue-fish';
        const size=Math.round(unit*villains[foe.kind].size);
        s.seal.bite={kind:foe.kind,at:foe.x,air:!!foe.air,x:(foe.x-s.distance)*stepX/unit,
          y:s.air+(foodTop(foe,size,s.time)+size/2-floorY)/unit};
        tone(380,105,.12,.10,'sine',.13);
      }
      s.hungerRemaining=s.mealCapacity=s.seal?100:mealInterval;
      s.justAte=true;
      s.smile=.82;
      if (foe.kind===gum) s.gumAt=s.time;
      if (!s.messageTime) say(line,.96);
      particles(.12,s.air+.65,7,'star');
      tone(380,720,.11,0,'triangle',.13);
      tone(560,975,.12,.07,'sine',.10);
      return;
    }
  }
  if (state.runner.power && foe.kind==='well') {
    say(wellBoast,2.2);
    return;
  }
  if (foe.kind === state.runner.immuneTo) {
    say(state.runner.reply, 1.2);
    return;
  }
  const food=!['well','firecracker','couple','urchin','jellyfish','crab'].includes(foe.kind);
  if ((state.holiday || state.coins || state.seal) && food) return eatFood(foe);
  if (state.invulnerable > 0) return;
  if (food) {
    foe.eaten=true;
    progress.meal(state);
  }
  loseHeart(foe.kind,foe,food ? state.runner.foodDamage : 1);
}
function loseHeart(kind,foe,damage=1) {
  state.lives=Math.max(0,state.lives-damage);
  if (state.crush && (kind==='well' || kind==='urchin' || kind==='crab' || kind==='firecracker' || !state.lives)) state.crush=newCrush();
  resetCombo(state);
  state.smile=0;
  state.queuedLine=null;
  const hit=kind==='hunger' ? {pain:'体力耗尽！'} : villains[kind];
  const calories=hit.sugar ?? (state.scene==='festival'?menu[kind]?.[0]:0) ?? 0;
  state.sweets+=calories;
  const spike=kind==='urchin' || kind==='crab';
  const blast=kind==='firecracker' || spike;
  if (kind==='jellyfish') {
    state.sea.stings++;
    if (state.scene==='playland') {
      tone(320,970,.11,0,'sine',.21);
      tone(850,340,.15,.09,'triangle',.16);
    } else for (let k=0;k<4;k++) tone(750,115,.06,k*.06,'sawtooth',.046);
  }
  if (kind==='well' || blast) {
    releaseInput();
    if (blast) {
      if (!spike) foe.eaten=true;
      if (spike) {
        if (kind==='crab') state.sea.crabs=(state.sea.crabs||0)+1;
        else state.sea.spikes++;
        if (kind==='crab') beachCue('crab');
        else if (state.scene==='playland') {
          tone(160,1240,.105,0,'triangle',.21);
          tone(1060,330,.18,.09,'triangle',.18);
          tone(370,610,.13,.24,'sine',.12);
        } else {
          tone(160,890,.20,0,'triangle',.16);
          tone(930,280,.17,.16,'square',.045);
        }
      } else {
        state.blasts++;
        popSound();
      }
    } else state.falls++;
    // In local track coordinates +x is always forwards, even on the return leg.
    state.boost=null;
    state.fall = {hole:foe.x, start:state.distance, air:state.air,blast,spike};
    state.leap = -1;
    state.queued = 0;
    state.air = 0;
  }
  state.culprit = kind;
  state.reaction = 0;
  state.hurt = .75;
  state.shake = .22;
  if (state.runner.mermaid && !state.lives) {
    state.shake=0;
    state.effects=[];
  } else if (kind==='dog') particles(-.21,.27,6,'hit');
  else particles(.13, state.air+.64, 12, 'hit');
  updateHud();
  if (state.lives > 0) {
    if (kind!=='hunger') state.invulnerable = gracePeriod;
    if (kind==='well' || blast) {
      state.dizzy=0;
      state.pit = stopTime;
      if (!state.runner.steadyPace) {state.recovery=0;state.slowed=true;}
      state.messageTime=0;
    } else {
      say((kind==='jellyfish' && state.scene==='playland' ? '哎呀，撞上充气水母了！' : hit.pain || hit.line) + (damage>1 ? ' −2 心' : calories ? ' −'+calories+'千卡' : ''), .95);
    }
    if (!blast && kind!=='eel') play(kind==='well'?'well':'hurt');
  } else {
    state.messageTime = 0;
    if (kind==='hunger') {state.fall=null;state.pit=0;}
    releaseInput();
    state.ko = 0;
    modeTo('dying');
    best=saves.best(Math.max(best,meters()),true);
    updateHud();
    if (state.runner.mermaid && state.scene==='playland') surfSound('balls');
    else if (state.runner.mermaid) beachCue('foam');
    else play('knockout');
  }
}
const finaleSeconds=4.8;
const loveLines=['今天是情人节吗？','他怎么还没给我发消息？','牛郎织女一年还能见一次呢。','算了，还是跑步靠谱。'];
function romanceView(poster=false) {
  const s=state;
  if (s.scene!=='romance') return null;
  return {qixi:s.qixi,poster,menu:mode==='ready',crush:poster?null:s.crush,show:s.loveShow||0,
    elapsed:poster?2.8:s.time-(s.loveAt??0)+(s.loveTail||0)};
}
function celebrate(before) {
  const s=state;
  if (s.loveShow && s.time-s.loveAt>=finaleSeconds) s.loveShow=0;
  for (const [i,preset] of romancePresets.entries()) {
    if (before>=preset.target || s.meters<preset.target) continue;
    s.loveShow=preset.target;
    s.loveAt=s.time;
    if (s.runner.daydream) say(loveLines[i],2.8);
    if (!s.finished) play('finish');
  }
}
$('showResult').addEventListener('click',()=>{if (state?.finished && mode==='running') finishRun();});
function finishRun() {
  $('showResult').hidden=true;
  if (!state.relay) best=saves.best(Math.max(best,meters()),true);
  updateHud();
  modeTo('over');
  play('finish');
}

// The companion intercepts only the first edible item to reach him, including
// healing pickups. This deliberately bypasses both reward() and encounter().
function intercept(s) {
  if (s.buddyCooldown>0) return;
  let first;
  for (const item of [...s.foes,...s.weights]) {
    if (item.eaten || item.passed || item.kind==='hurdle' || item.kind==='well' || item.kind==='firecracker' || item.kind==='couple' || (!item.kind && !item.heal)) continue;
    // Beach meals and fruit belong to the runner. The companion guards against spines.
    if (s.sea && item.kind!=='urchin' && item.kind!=='crab') continue;
    const dx=(item.x-s.distance)*stepX/unit;
    if (dx>=0 && dx<=buddyLead+.44 && (!first || item.x<first.x)) first=item;
  }
  if (!first) return;
  first.eaten=true;
  first.passed=true;
  s.buddySpikes=first.kind==='urchin' && s.scene!=='playland';
  if (s.scene==='playland') say('小丑盒交给我！',1.3);
  else if (first.kind==='crab') say('这只螃蟹交给我！',1.3);
  else if (s.buddySpikes) say('扎嘴，但我能忍！',1.3);
  s.buddyCooldown=buddyDelay;
  s.buddyBite=.52;
  particles(buddyLead+.15,s.air+.64,10,'star');
  tone(280,760,.11,0,'triangle',.15);
}
function heavyStride(s,dt) {
  if (s.charges<punchCapacity) {
    s.recharge+=dt;
    if (s.recharge>=punchInterval-1e-7) {
      s.charges++;
      s.recharge=0;
    }
  }
  const oldStep=Math.floor(s.stride/4);
  s.stride+=dt*(7.4+s.velocity*1.18);
  if (Math.floor(s.stride/4)!==oldStep) {
    s.stomp=.125;
    particles(.17,.07,6,'puff');
    tone(85,38,.095,0,'sine',.10);
  }
  if (s.punch && (s.punch.age+=dt)>=.34) s.punch=null;
  for (const food of s.flying) {
    food.age+=dt;
    food.x+=dt*food.vx;
    food.y+=dt*food.vy;
    food.vy-=dt*13;
  }
  s.flying=s.flying.filter(f=>f.age<1.2 && f.y>-.7);
}
function knockAway(s,foe,dx) {
  foe.eaten=foe.passed=true;
  const upper=s.punch.kind==='upper';
  s.flying.push({kind:foe.kind,x:Math.max(.54,dx),y:foe.air?1.58:.36,age:0,
    vx:upper?3.9:6.4,vy:upper?7.8:3.5,spin:upper?-1:1});
  s.shake=.15;
  particles(.74,foe.air?1.42:.48,11,'star');
  tone(135,34,.15,0,'sawtooth',.058);
}
function visitors(s) {
  return {
    surf:!surfUnlocked && !pendingSurf && !s.sea && ['medium','hard','endless'].includes(s.course.id),
    ziwei:s.runner.id==='nezha' && !available(variants.nezha)
  };
}
// This entrance lasts longer than the normal score flash. Capture the
// simulation tick for pause/resume, including silent games and early releases.
function snowCue(kind) {
  if (kind==='fullSpin' && state.runner.id==='self-bag' && state.board.chain===15)
    state.board.swanTick=state.board.ticks;
  play(kind);
}
function updateSnow(s,dt) {
  const b=s.board,limit=s.course.timeLimit;
  if (!s.lives) {
    advanceStage(s,dt);
    b.down-=dt;
    if (b.down<=0) modeTo('over');
    return;
  }
  if (limit) dt=Math.min(dt,limit-s.time);
  const lives=s.lives,wasOnRail=!!b.railEnd;
  stepSnow(s,dt,snowCue);
  // Sample the skate path on the simulation clock, independent of refresh
  // rate. Keep less than half a second and discard it on touching snow.
  if (s.runner.id==='self-bag') {
    if (b.chain<15 || reduceMotion) b.iceTrace=null;
    else if (b.ticks%3===0 && !b.freeze) {
      if (!Array.isArray(b.iceTrace)) b.iceTrace=[];
      b.iceTrace.unshift(s.air);
      b.iceTrace.length=Math.min(16,b.iceTrace.length);
    }
  }
  selectMusic.setSnowChain(b.chain);
  if (b.railEnd && canPlayCue()) {
    const skating=s.runner.id==='self-bag' && trickTier(b.chain)>=3;
    boardAudio.grind(synth,effectsBus,s.velocity,skating,!wasOnRail);
  } else boardAudio.stop();
  if (lives!==s.lives) {
    releaseInput();
    updateHud();
  }
  if (s.lives && limit && s.time+1e-7>=limit) {
    s.time=limit;
    s.finished=true;
  }
  if (!s.lives || s.finished) {
    const key=goalKey(s.course,b);
    if (!s.relay) storePreference(key,Math.max(s.score,Number(readPreference(key,0))));
    else if (!s.lives) saves.handoff(nextRelay(s));
    if (!s.lives) return modeTo('dying');
    releaseInput();
    modeTo('over');
    play('finish');
  }
}
function poolCue(kind) {
  if (canPlayCue()) swimAudio.cue(synth,kind,state.swimmer);
}
function updatePool(s,dt) {
  const b=s.swimmer,phase=b.phase,stroke=b.stroke,p=b.p;
  if (s.finished) {
    // Only the wall hold advances. The race and its record ended on contact.
    if (document.hidden) return;
    s.touchTime+=dt;
    if (s.touchTime+1e-9>=1.9) modeTo('over');
    return;
  }
  stepSwim(b,dt,poolCue);
  s.time=b.time;
  s.meters=b.meters;
  if (b.phase!==phase) selectMusic.setUnderwater(poolUnderwater(b));
  selectMusic.setPoolMix(poolMix(b));
  if (canPlayCue()) swimAudio.motion(synth,b,phase,p,stroke);
  if (b.phase==='finish') {
    s.finished=true;
    s.touchTime=0;
    pause.hidden=true;
    if (s.relay) saves.handoff(nextRelay(s));
    else {
      recordSwim(s,readPreference,storePreference);
      saves.clear();
    }
    releaseInput();
    updateProgress();
    play('finish');
  }
}
function update(dt) {
  if (state.swimmer) return updatePool(state,dt);
  if (state.board) return updateSnow(state,dt);
  // The finish show never adds to the pace, score, challenge or ghost clock.
  if (state.finished && state.loveTail!=null) {
    state.loveTail+=dt;
    if (state.time-state.loveAt+state.loveTail>=finaleSeconds) finishRun();
    return;
  }
  const beforeMeters=state.meters;
  const limit=mode==='running' && state.course.timeLimit;
  // Swimming transitions, falls and rests also spend race time. Freezes
  // for pause, loading and resume countdown never enter the simulation.
  const before=state.time;
  const light=state.scene==='beach' && mode==='running' && beachLight(state);
  stepRun(limit ? Math.min(dt,limit-state.time) : dt);
  if (light && mode==='running') {
    const next=beachLight(state);
    if (next.night!==light.night) selectMusic.setNight(next.night);
    if (light.night<.5 && next.night>=.5) beachCue('dusk');
    if (light.night>.5 && next.night<=.5) beachCue('dawn');
  }
  if (state.gumAt!=null) {
    // A start time survives pause/resume. Fire the pop only on the tick
    // crossing the burst, including when a fall or pool jump interrupts it.
    if ((state.fall || state.sea?.transition) && state.time-state.gumAt<gumPop)
      state.gumAt=Math.max(0,state.time-gumPop);
    if (before-state.gumAt<gumPop && state.time-state.gumAt>=gumPop && canPlayCue()) {
      tone(720,125,.085,0,'sine',.25);
      sweep(3200,740,.085,0,.0015,.115);
      tone(1060,1460,.08,.055,'triangle',.065);
    }
    if (state.time-state.gumAt>=gumEnd) delete state.gumAt;
  }
  if (mode!=='running') return;
  if (limit && state.time+1e-7>=limit) {
    state.time=limit;
    state.finished=true;
  }
  const round=encounterRound(before,state.time);
  if (round && !state.finished) {
    scheduleVisit(state,round,visitors(state));
    if (canMeetHound(state)) scheduleHound(state,round,courseRandom);
    if (state.secretBottle) scheduleBottle(state,round);
    if (state.scene==='christmas' && state.runner!==ziwei && !available(ziwei)) {
      const mask=state.findMask && maskAge(state.course.duel?.seed,round*30+.5);
      christmasVisit(state,round,mask || state.visitor || state.dogVisit || state.ziwei && !state.ziwei.joinedAt);
    }
  }
  if (state.course.duel && !state.chase && !state.relay) recordGhost(state);
  if (state.scene==='romance') celebrate(beforeMeters);
  if (state.finished) {
    if (!state.loveShow || reduceMotion) return finishRun();
    state.loveTail=0;
    state.reaction=0;
    state.smile=1;
    releaseInput();
    pause.hidden=true;
    $('showResult').hidden=false;
    saves.clear();
    updateHud();
  }
}
function stepRun(dt) {
  const s = state;
  if (s.boardGuest && s.time>=s.boardGuest.at+7) s.boardGuest=null;
  if (s.ziwei && !s.ziwei.joinedAt && s.time>=s.ziwei.at+greetingDuration) s.ziwei=null;
  if (mode==='running' && s.visitor) {
    const v=s.visitor;
    if (s.time>=v.at && art['surf-avatar']) {
      if (!v.age) surfSound('visitor');
      v.age+=dt;
      if (v.age>=7) s.visitor=null;
    }
  }
  if (mode==='running' && s.sea && !s.pit) {
    const wet=s.sea.wet;
    if (advanceTide(s,dt,releaseInput,surfSound,say)) {
      if (s.scene==='beach' && wet!==s.sea.wet) selectMusic.setUnderwater(s.sea.wet);
      if (s.magic && wet!==s.sea.wet) fillSea(s,metersPerUnit);
      if (s.seal) {
        if (wet!==s.sea.wet) {
          setTrackScale();
          // Uncover an already populated shore rather than spawning the
          // first meal in plain sight on the frame after the landing.
          fillSea(s,metersPerUnit);
          penguins(s,0);
        }
        if (s.sea.transition) {
          const cue=crossingSound(s.sea,dt);
          if (cue && canPlayCue()) {
            if (cue==='hop') playSealJump(tone,sweep,.68);
            else {
              surfSound(cue);
              if (cue==='plunge') tone(235,53,.21,0,'sine',.15);
              else tone(160,480,.13,0,'sine',.09);
            }
          }
        }
        else if (!s.sea.wet) sealLand();
      }
      if (!s.sea.wet) s.sealVisit=null;
      if (!s.sea.transition) meetSeal(s);
      return;
    }
    if (s.sealVisit && !s.sealVisit.joinedAt && s.time-s.sealVisit.at>=7) s.sealVisit=null;
  }
  if (s.seal) {
    s.seal.fish=Math.max(0,s.seal.fish-dt);
    if (!s.seal.fish) s.seal.bite=null;
  }
  for (const key of ['hurt','smile','reaction','messageTime','invulnerable','shake','queued','stomp','buddyBite','burstTime']) {
    s[key] = Math.max(0,s[key]-dt);
  }
  if (!s.messageTime && s.queuedLine && !s.pit) {
    say(s.queuedLine,1.05);
    s.queuedLine=null;
  }
  if (s.streak && s.crush?.phase!=='thinking') {
    s.comboRemaining = Math.max(0,s.comboRemaining-dt);
    if (s.comboRemaining<1e-7) resetCombo(s);
  }
  s.effects.forEach(p => {
    p.age += dt;
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    if (p.kind !== 'puff' && p.kind!=='bubble') p.dy -= dt * 7.2;
  });
  s.effects = s.effects.filter(p => p.age < p.life);
  if (mode === 'dying') {
    s.ko += dt;
    if (s.ko >= (s.runner.mermaid ? foamSeconds : 1.47)) modeTo('over');
    return;
  }
  if (s.snackTime>0) {
    s.snackTime-=dt;
    if (s.snackTime<1e-7) {s.snackTime=0;s.snack=null;}
  }
  if (s.buddyCooldown>0) {
    s.buddyCooldown-=dt;
    if (s.buddyCooldown<1e-7) {s.buddyCooldown=0;s.buddySpikes=false;}
  }
  if (s.pit>0) {
    // Keep the fall animation running, but spare 十五 the stop in his recorded pace.
    const stopped = Math.min(dt,s.pit);
    s.time += stopped;
    if (s.course.timeLimit && s.time+1e-7>=s.course.timeLimit) return;
    tickHunger(stopped);
    if (mode!=='running') return;
    if (!isSprint(s.course) && s.runner.steadyPace) s.protectedStop += stopped;
    const previous = stopTime-s.pit;
    s.pit=Math.max(0,s.pit-dt);
    const elapsed = stopTime-s.pit;
    if (previous<respawnAt && elapsed>=respawnAt) {
      say(s.fall.hurdle?(s.recovery===0?'撞栏，减速了！':'哎哟，碰栏了！'):s.fall.spike?(s.scene==='playland'?'吓我一跳！':s.culprit==='crab'?villains.crab.pain:s.runner.surf?'腹肌防不住脚底板！':'谁往海滩撒图钉了！'):s.fall.blast ? '红包没抢到，抢到响儿了！' : s.runner.tokyo ? '什么东西？？？' : '呜呜…谁翻的井盖！',s.pit);
      tone(440,880,.15,0,'triangle',.14);
    }
    // Recenter on the safe side of the hole. This camera travel grants no
    // meters, scores or calories, and the 10-second recovery starts afterward.
    const u = clamp((elapsed-panStart)/(stopTime-panStart),0,1);
    if (!s.fall.blast && !s.fall.hurdle) s.distance=s.fall.start+(landingPoint()-s.fall.start)*u*u*(3-2*u);
    if (s.pit<1e-7) {
      s.pit=0;
      if (s.fall.hurdle) {
        s.foes=s.foes.filter(foe=>!foe.tipped);
      } else {
        s.skipped = s.distance-s.meters/metersPerUnit;
        s.invulnerable=gracePeriod;
      }
      s.fall=null;
      if (s.seal) s.seal.land=0;
      refreshPace(s);
      s.hurt=0;
      s.messageTime=0;
    }
    return;
  }
  if (s.crush?.phase==='thinking') {
    if (think(s,dt)) {
      endDream(s);
      const healed=progress.heal(s);
      if (healed) s.thoughtHeals=(s.thoughtHeals||0)+1;
      refreshPace(s);
      s.smile=1.2;
      say(s.magic && !s.sea ? (healed?'想他，补心又补魔法！':'想他，魔法 +25%！') : healed ? '想他一次，回一颗心！' : '已经满血啦',1.15);
      particles(.1,.95,14,'heart');
      play(healed?'coffee':'full');
      updateHud();
    }
    return;
  }
  const scale=s.chase || s.dogVisit?.dog ? chaseScale(s) : crushSpeed(s.crush);
  const previousDistance=s.distance;
  const onLand=s.seal && !s.sea?.wet;
  if (onLand) advanceSeal(s,dt,loseHeart,sealBounce,sealLand);
  else advanceRun(s,dt,scale);
  if (mode!=='running') return;
  s.reverse = s.course.target === null && Math.floor(s.meters/50000)%2===1;
  if (s.finished || (s.course.timeLimit && s.time+1e-7>=s.course.timeLimit)) return;
  if (s.runner.power) heavyStride(s,dt);
  else if (!s.crush) s.stride+=dt*(12+s.velocity)*(s.dizzy && !s.runner.steadyPace ? .72 : 1);
  const wasAirborne=s.leap>=0;
  if (s.sea?.wet) {
    swim(s,dt);
    diveEvents(s,beachCue,loseHeart);
    if (mode!=='running') return;
    if (s.seal?.bite && !s.seal.bite.chick && s.seal.fish>gulpTime-.105) {
      const b=s.seal.bite, size=Math.round(unit*villains['reef-fish'].size);
      b.y=s.air+(foodTop({x:b.at,air:b.air},size,s.time)+size/2-floorY)/unit;
    }
  } else if (!onLand && s.leap >= 0) {
    s.leap += dt;
    // A held jump stops at the normal apex. Releasing resumes the same arc.
    s.hovering=Boolean(s.runner.flight && s.input && s.leap>=jumpTime/2 && s.leap<=jumpTime/2+dt+1e-7);
    if (s.hovering) s.leap=jumpTime/2;
    const phase = Math.min(1, s.leap / jumpTime);
    s.air = 4*jumpPeak*phase*(1-phase);
    if (phase >= 1) {
      s.leap = -1;
      particles(.04,.01,5,'puff');
      if (s.queued > 0) takeOff();
    }
  } else if (!onLand) {
    s.dustIn -= dt;
    if (s.dustIn <= 0) {
      particles(-.15,.045,1,'puff');
      s.dustIn = .065;
    }
  }
  if (s.scene==='christmas') {
    const step=Math.floor(runPhase(s)/4);
    if (s.leap<0 && (wasAirborne || step!==s.lastFootfall)) {
      if (soundOn && levels.effects && !document.hidden) snowSteps.play(synth,wasAirborne || s.runner.power,effectsBus);
      particles(.04,.01,wasAirborne?8:3,'puff');
    }
    s.lastFootfall=step;
  }
  if (s.sea) {
    fillSea(s,metersPerUnit);
    if (!s.sea.wet && s.scene==='beach') crawlCrabs(s,dt);
  } else fillCourse(s);
  if (s.seal) penguins(s,dt);
  if (s.seal?.bite?.chick && s.seal.fish>gulpTime-.18)
    s.seal.bite.y=s.air-chickY(s,s.seal.bite.chick,s.time);
  if (s.runner.duo) intercept(s);
  // At double speed on a very wide screen a single tick can cross the
  // whole contact zone. Catch these skips without widening normal hitboxes.
  const travel=(s.distance-previousDistance)*stepX/unit;
  for (const weight of s.weights) {
    const dx = (weight.x - s.distance)*stepX / unit;
    const reach=Math.abs(dx-.09)<=(s.seal ? .5 : .36) || (dx<-.27 && dx+travel>.45);
    if (!weight.eaten && reach && (s.runner.power || Math.abs(weight.y - s.air-.49) <= .56)) reward(weight);
  }
  for (const foe of s.foes) {
    if (foe.eaten) continue;
    const dx = (foe.x - s.distance)*stepX / unit;
    const size = villains[foe.kind].size;
    if (foe.kind==='barrier') {
      if (!foe.passed && dx<=.26 && (dx>=-.19 || dx+travel>.26) && s.air<.53) {
        foe.passed=true;
        foe.hit=s.time;
        s.chase.bumps++;
        s.chase.slow=1.2;
        s.slowed=true;
        s.boost=null;
        s.shake=.12;
        say('绊了一下！',.74);
        particles(.23,.27,6,'hit');
        tone(180,59,.16,0,'triangle',.15);
      }
      continue;
    }
    if (foe.kind==='hurdle') {
      if (foe.passed) continue;
      if (s.runner.power && s.punch && dx<1.18 && dx>=-.2 && (s.punch.age>=.09 || dx<.52)) {
        knockAway(s,foe,dx);
        s.hurdlesCleared++;
      } else if (dx<-.16 && dx+travel<.30) {
        foe.passed=true;
        s.hurdlesCleared++;
      } else if (dx<.30 && s.air<.54) {
        hitHurdle(s,foe);
        break;
      }
      continue;
    }
    if (foe.kind==='well') {
      // CY moves only by jumping. Test her landing marker against the
      // visible opening, including both sides of the oval, never mid-arc.
      // Runners keep their stride window. Only Power has a sealed lid.
      const contact=s.seal ? s.leap<0 && Math.abs(dx)<.32 :
        s.air<size*.80 && (Math.abs(dx-.06)<.18 || (dx<=-.12 && dx+travel>=.24));
      if (!foe.passed && contact) encounter(foe);
      if (mode!=='running' || s.pit) break;
      continue;
    }
    if (foe.kind==='couple') {
      // They are scenery on the far side of the lane. A punch blocks the
      // floating hearts instead of hitting the people. Never eat or launch them.
      if (!foe.passed && s.runner.power && s.punch && dx>=-.25 && dx<1.18) {
        foe.passed=true;
        say('不吃狗粮！',1.1);
        particles(.66,.83,9,'heart');
      } else if (!foe.passed && dx<.36 && (dx>=-.22 || dx+travel>=.36) && s.air<.56) {
        encounter(foe);
        if (mode!=='running') break;
      }
      continue;
    }
    if (foe.kind==='octopus') {
      if (foe.ambushAt!=null && s.sea.clock<foe.ambushAt) {
        foe.x=s.distance+(2.24+5*(foe.ambushAt-s.sea.clock))*unit/stepX;
        continue;
      }
      if (foe.ambushAt==null && foe.startleAt==null && dx>2.24) continue;
      foe.startleAt??=s.sea.clock;
      // Hold the startled octopus in view for the same time at every pace.
      const p=Math.min(1,(s.sea.clock-foe.startleAt)/startleTime);
      foe.x=s.distance+(2.24-.78*p)*unit/stepX;
      if (p===1) startSpray(s,foe,1.46,beachCue);
      continue;
    }
    const collect=s.seal && !['firecracker','urchin','jellyfish','crab'].includes(foe.kind);
    const half=(collect ? .34 : .17)+size*.34;
    const overlapX=Math.abs(dx-.06)<half || (dx<=.06-half && dx+travel>=.06+half);
    if (s.runner.power && !foe.passed && !coastHeals.includes(foe.kind) && s.punch && dx>=-.24 && dx<1.18) {
      // A short wind-up allows a late punch at the instant of contact.
      if (s.punch.age>=.09 || dx<.52) knockAway(s,foe,dx);
      continue;
    }
    const overlapY = s.sea?.wet ? Math.abs((foe.air?1.35:0)-s.air)<.59 :
      s.runner.power || (foe.air ? s.air>.34 : s.air<size*.80);
    if (!foe.passed && overlapX && overlapY) encounter(foe);
    if (mode!=='running' || s.pit) break;
  }
  if (mode==='running' && ((s.chase && pursue(s,dt,layoutSpeed(s,s.meters),dogCue)) ||
      (s.dogVisit && advanceHound(s,dt,layoutSpeed(s,s.meters),dogCue)))) {
    loseHeart('dog');
    checkpoint(true);
  }
  tickHunger(dt);
  if (mode==='running' && !s.pit) {
    if (s.magic || s.secretBottle) {
      const pickup=collectMagic(s,stepX/unit,travel);
      if (pickup) {
        if (pickup==='unlock') {
          storePreference(unlockKey(variants.sophia),'yes');
          s.foundMermaid=newMermaid=true;
        }
        say(pickup==='unlock'?'神秘药水！人鱼 Sophia 解锁啦！':'魔法 +25%！',pickup==='unlock'?2.4:1);
        particles(.08,s.air+.58,12,'prism');
        tone(784,1046,.16,0,'sine',.16);
        tone(1175,1568,.19,.085,'triangle',.10);
      }
    }
    if (s.magic) {
      if (advanceMagic(s,dt,scale,tone)==='empty') return loseHeart('magic',null,s.lives);
    } else if (s.crush) afterRunning(s,dt,scale,tone);
  }
  const lines=runningLines(s);
  if (mode==='running' && lines && !isSprint(s.course) && s.time>=s.nextLine && !s.pit && !s.hurt &&
      (!s.messageTime || pickupLines.includes(s.message) || powerQuotes.includes(s.message))) {
    const line=lines[s.lineIndex % lines.length];
    say(line,line.length>13 ? 2.65 : 1.8);
    s.lineIndex++;
    s.nextLine=s.time+(s.lineIndex<lines.length ? 4.5 : 12);
  }
  const behind=s.distance-(s.seal && !s.sea?.wet ? frameSpan(s)+2.6 : 1.7);
  s.weights = s.weights.filter(t=>!t.eaten && t.x>behind);
  s.foes = s.foes.filter(o=>!o.eaten && o.x>behind);
}

function sparkle(x,y,size,color) {
  const r = Math.max(1,Math.round(size / 6));
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x-r), Math.round(y-3*r),2*r,r*6);
  ctx.fillRect(Math.round(x-3*r), Math.round(y-r),r*6,r*2);
  ctx.fillRect(Math.round(x-2*r), Math.round(y-2*r),r*4,r*4);
}
function landscape(t,scroll) {
  const line=runningLine(floorY,unit);
  if (state.board) {
    if (!state.board.stage || !drawSnowStage) return drawSnowHall(ctx,width,height,floorY,unit,t,scroll,stepX,reduceMotion);
    return drawSnowStage(ctx,width,height,floorY,unit,t,scroll,stepX,reduceMotion,selfKind(state.runner.id),state.board,heroX,state.air,state.course.duel?.seed);
  }
  if (state.scene==='stadium') {
    drawStadium(ctx,width,height,line,state.reverse?-scroll:scroll,stepX,reduceMotion?0:t,state.course.duel?.seed ?? stadiumSeed);
    if (state.reverse) {ctx.translate(width,0);ctx.scale(-1,1);}
    return;
  }
  if (isWaterScene(state.scene)) {
    if (state.reverse) {ctx.translate(width,0);ctx.scale(-1,1);}
    if (state.scene==='playland') return drawPlayland(ctx,width,height,state.sea?.wet?floorY:line,unit,t,scroll,state.sea?.wet,stepX,heroX,state.air,reduceMotion);
    drawCoast(ctx,width,height,floorY,unit,t,scroll,state.sea?.wet,stepX,
      {...beachLight(state),home:mode==='ready',playerX:heroX,air:state.air});
    return;
  }
  const viewMeters=Math.max(0,meters()-(state.distance-scroll)*metersPerUnit);
  const top=trackTop(height,line);
  drawRiver(ctx,art.ferry,width,top+1,idle+state.time+(state.loveTail||0),viewMeters,unit,state.course.target===null,state.scene==='tokyo',state.course.target,state.scene==='festival',state.scene==='christmas',t,romanceView());
  for (let i=0; i<11; i++) {
    const phase = Math.sin(t*2.3+i*1.352);
    if (phase>.49) {
      const px=width*((i*37+16)%97)/100;
      const py=height*((i*19+23)%42+6)/100;
      sparkle(px,py,phase*unit*.065,'#fff9b7');
    }
  }
  const railH = Math.round(Math.min(unit*.60, height*.11));
  const groundH = height-top;
  if (state.reverse) {
    ctx.translate(width,0);
    ctx.scale(-1,1);
  }
  if (state.visitor && mode!=='dying') {
    drawVisitor(ctx,state.visitor,art['surf-avatar'],width,top,unit,state.reverse,speech);
  }
  drawRiverTrack(ctx,art,state.scene,width,top,groundH,railH,scroll*unit*.68,scroll*stepX);
}
function shadow(x,half) {
  ctx.fillStyle='#2e163c74';
  const y=floorY+pixel*1.9;
  ctx.fillRect(Math.round(x-half),Math.floor(y),Math.round(2*half),3*pixel);
  ctx.fillRect(Math.round(x-half*.79),Math.floor(y-pixel),Math.round(1.58*half),5*pixel);
}
function speech(label,x,y,kind='note') {
  ctx.save();
  if (state.reverse) {
    ctx.translate(width,0);
    ctx.scale(-1,1);
    x=width-x;
  }
  const font = Math.min(hudSize,Math.floor((width-20)/(label.length+1.25)));
  ctx.font = font+'px Arcade, sans-serif';
  ctx.textBaseline='middle';
  ctx.textAlign='center';
  const pad = Math.round(font*.57);
  const w = Math.ceil(ctx.measureText(label).width) + 2*pad;
  const h = Math.ceil(font*1.86);
  const p = Math.max(2, Math.round(font/7));
  const x0 = Math.round(clamp(x-w*.5, 8, width-w-8));
  const y0 = Math.round(y-h);
  const fill = kind==='pain'?'#ff8b90':kind==='greeting'?'#a8ffca':'#fff9e6';
  const tip = Math.round(clamp(x,x0+p*4,x0+w-5*p));
  function box(x,y,w,h,p,color) {
    ctx.fillStyle = color;
    ctx.fillRect(x+p*2,y,w-p*4,h);
    ctx.fillRect(x,y+p*2,w,h-p*4);
    ctx.fillRect(x+p,y+p,w-p*2,h-p*2);
  }
  box(x0,y0+2*p,w,h,p,'#2b1b4644');
  box(x0,y0,w,h,p,ink);
  ctx.fillStyle = ink;
  for (let i=0; i<4; i++) ctx.fillRect(tip-2*p+i*p, y0+h+(i-1)*p, (5-i)*p,p);
  box(x0+p,y0+p,w-2*p,h-2*p,p,fill);
  ctx.fillStyle = fill;
  for (let i=0; i<3; i++) ctx.fillRect(tip-p+i*p,y0+h+(i-1)*p,(3-i)*p,p);
  ctx.fillStyle=ink;
  ctx.fillText(label,x0+w/2,y0+h/2+.5);
  ctx.restore();
  if (kind==='greeting') return {x:x0,y:y0,w,h:h+4*p};
}
function drawFinish() {
  if (state.course.target===null || mode==='ready') return;
  const x=heroX+(state.course.target-state.meters)*stepX/(state.board?metresPerStep:metersPerUnit);
  if (x>width+unit) return;
  const top=Math.round(floorY-unit*1.82);
  const pole=Math.max(3,pixel*2);
  const post=Math.round(x);
  ctx.fillStyle=ink;
  ctx.fillRect(post-pole,top,pole*2,floorY-top+pole);
  ctx.fillStyle='#fff6d6';
  ctx.fillRect(post-pole/2,top,pole,floorY-top);
  const size=Math.round(unit*.14);
  for(let row=0;row<3;row++) {
    for(let col=0;col<5;col++) {
      ctx.fillStyle=(row+col)%2===0 ? '#fff9db' : '#171337';
      ctx.fillRect(post+col*size,top+row*size,size,size);
    }
  }
  ctx.fillStyle='#fffac0';
  ctx.fillRect(post-pole,floorY,pole*2,Math.round(unit*.30));
  speech('终点',post+size*2,top-12);
}
function foodTop(foe,size,t) {
  const drift=state.sea?.wet ? .14+.045*Math.sin(t*5+foe.x) : 0;
  const altitude=Math.round(unit*((foe.air ? 1.31+.055*Math.sin(t*5) : 0)+drift));
  return floorY-size+pixel*2+(Math.floor(t*9)%2 ? pixel : 0)-altitude;
}
function chickY(s,w,t) {
  return w.y-(s.sea?.wet ? Math.sin(4*t+w.phase)*.028 : 0);
}
// Use the original target, in its own lane and on its original course.
// The jaw overtakes it. Only the portion still outside the mouth is visible.
function nextBite(s) {
  if (!s.seal || !s.lives) return;
  const a=s.seal;
  // A chick caught on the last landing is still visible until CY springs off.
  if (s.sea?.transition && !(s.sea.entering && s.sea.transition<diveHop && a.bite?.chick)) return;
  if (a.fish>0 && a.bite?.chick) {
    const {chick,x,y}=a.bite;
    const elapsed=gulpTime-a.fish;
    // Allow the whole chick to cross the lip line before the quick gulp.
    const age=elapsed<.18 ? (elapsed-.025)*.09/.155 : .09+(elapsed-.18)*.31/.22;
    return {foe:chick,x:Math.abs(x),back:x<0,y,wet:!!s.sea?.wet,
      open:s.sea?.wet?1:Math.min(1,.3+elapsed/.05),age};
  }
  if (!s.sea?.wet) return;
  if (a.fish>0 && a.bite) {
    const {x,y,at,air}=a.bite;
    const foe={x:at,air,kind:a.bite.kind ?? (a.blue?'blue-fish':'reef-fish')};
    return {x,y,foe,open:1};
  }
  const reach=.06+.34+villains['reef-fish'].size*.34;
  const ahead=Math.max(.32,s.velocity*stepX/unit*.13);
  for (const w of s.weights) {
    if (!w.penguin || w.eaten || Math.abs(w.y-s.air-.49)>.56) continue;
    const x=(w.x-s.distance)*stepX/unit;
    if (x>=.59 && x<.59+ahead)
      return {foe:w,x,y:s.air-chickY(s,w,s.time),open:1-(x-.59)/ahead,preview:true};
  }
  for (const foe of s.foes) {
    if (!supplies(s.scene).water.includes(foe.kind) && !nightWater.includes(foe.kind)) continue;
    const x=(foe.x-s.distance)*stepX/unit;
    if (x<reach || x>reach+ahead || Math.abs((foe.air?1.35:0)-s.air)>=.59) continue;
    const size=Math.round(unit*villains[foe.kind].size);
    const y=s.air+(foodTop(foe,size,s.time)+size/2-floorY)/unit;
    return {foe,x,y,open:1-(x-reach)/ahead};
  }
}
function drawBite(s,bite,mouth) {
  if (bite.preview) return;
  const foe=bite.foe;
  const age=bite.age ?? (s.seal.fish>0 ? gulpTime-s.seal.fish : 0);
  if (age>=.105) return;
  const chick=foe.penguin;
  if (!chick && s.sea?.eel && foe.air===s.sea.eel.air) return;
  const size=Math.round(unit*(chick ? .92 : villains[foe.kind].size));
  const x=Math.round(heroX+(foe.x-s.distance)*stepX);
  const y=chick && Math.round(floorY-unit*chickY(s,foe,s.time));
  const left=Math.round(x-size/2), top=chick ? y-size/2 : foodTop(foe,size,s.time);
  ctx.save();
  if (mouth && age>=0) {
    // The center of the bite cuts deeper than the corners of the lips.
    const dir=bite.back?-1:1;
    const edge=mouth.x+dir*unit*.04;
    const outer=bite.back?Math.min(left,edge):Math.max(left+size,edge);
    ctx.beginPath();
    ctx.moveTo(edge,top);
    ctx.lineTo(edge,mouth.y-unit*.11);
    ctx.quadraticCurveTo(edge-dir*unit*.15,mouth.y,edge,mouth.y+unit*.11);
    ctx.lineTo(edge,top+size);
    ctx.lineTo(outer,top+size);
    ctx.lineTo(outer,top);
    ctx.clip();
  }
  if (chick) drawChick(ctx,foe,x,s.sea?.wet?y:floorY,unit,s.time,!!s.sea?.wet);
  else ctx.drawImage(art[foe.kind],Math.floor(s.time*9)%4*64,0,64,64,left,top,size,size);
  ctx.restore();
}
// Only the box that actually caused this fall opens. The fall clock is
// already saved on pause and also covers the final hit of a run.
function springBoxFrame(s,foe) {
  if (!s.fall?.spike || s.fall.hole!==foe.x) return 0;
  const elapsed=s.pit ? stopTime-s.pit : s.ko;
  if (elapsed>=1.64) return 0;
  if (reduceMotion) return 2;
  if (elapsed<.10 || elapsed>=1.53) return 1;
  if (elapsed<.23) return 2;
  if (elapsed<.38) return 3;
  return 2+Math.floor((elapsed-.38)*6)%2;
}
const startleTime=.32;
function drawFoes(t, foreground, bite) {
  if (state.seal && !state.sea?.wet) t=0;
  for (const foe of state.foes) {
    if (foe===bite?.foe) continue;
    // New menu scenery can arrive after a change of mode or a midnight
    // rollover. A live course always waits for its own complete artwork.
    if (foe.preview && !art[foeArt(state.scene,foe.kind)]) continue;
    // Let harmless food pass visibly in front of the runner, even at full overlap.
    if ((foe.kind === state.runner.immuneTo) !== foreground) continue;
    const x = Math.round(heroX + (foe.x-state.distance)*stepX);
    const size = Math.round(unit * villains[foe.kind].size);
    if (x < -size || x > width+size) continue;
    if (foe.kind==='barrier') {
      ctx.save();
      ctx.translate(x,floorY);
      if (foe.passed) ctx.rotate(Math.min(1,(t-foe.hit)*5)*1.5);
      drawBarrier(ctx,0,0,unit,t);
      ctx.restore();
      continue;
    }
    if (foe.kind==='hurdle') {
      const tip=foe.tipped ? Math.min(1,(stopTime-state.pit)/.34) : 0;
      drawHurdle(ctx,x,floorY,unit,tip*tip);
      continue;
    }
    if (foe.kind==='couple') {
      const line=runningLine(floorY,unit);
      const back=Math.min(unit*.09,(line-trackTop(height,line))*.45);
      drawCouple(ctx,x,line-back,unit,t,reduceMotion);
      continue;
    }
    if (foe.kind === 'well') {
      if (state.runner.power) {
        ctx.drawImage(art.lid,Math.round(x-size/2),Math.round(floorY-size*.13),size,size*.32);
      } else {
        ctx.drawImage(art.well,Math.round(x-size/2),Math.round(floorY-size*62/80),size,size);
      }
      continue;
    }
    const sprite=art[foeArt(state.scene,foe.kind)];
    const jack=state.scene==='playland' && foe.kind==='urchin';
    const crab=foe.kind==='crab', walking=crab && !reduceMotion && !foe.passed;
    const index=crab ? (walking?Math.floor(state.time*11)%4:0) : jack ? springBoxFrame(state,foe) : Math.floor(t*9)%4;
    const y=crab ? runningLine(floorY,unit)-Math.round(size*61/64) : jack ? floorY-size+pixel*2 : foodTop(foe,size,t);
    if (foe.kind==='octopus') {
      if (foe.startleAt==null) drawOctopus(ctx,art,x,y+size/2,size,t);
      else {
        const age=state.sea.clock-foe.startleAt;
        const p=Math.min(1,age/startleTime);
        const hop=reduceMotion?0:Math.sin(Math.PI*Math.sqrt(p));
        const cx=Math.round(x+unit*(.26*hop+(reduceMotion?0:.029*Math.sin(8*Math.PI*p))));
        const cy=Math.round(floorY-unit*((foe.air?1.79:.46)+.19*hop));
        const frame=reduceMotion?1:Math.min(3,Math.floor(p*4));
        ctx.drawImage(art['octopus-startle'],frame*64,0,64,64,cx-Math.round(size/2),cy-Math.round(size/2),size,size);
        alarmMark(ctx,cx,cy-unit*.61,unit,age);
      }
      continue;
    }
    if (!foe.air && !state.sea?.wet) shadow(x,size*.48);
    if (coastHeals.includes(foe.kind)) {
      ctx.save();
      ctx.shadowColor='#fffde3';
      ctx.shadowBlur=5+2*Math.sin(t*6);
      ctx.drawImage(sprite,index*64,0,64,64,Math.round(x-size/2),y,size,size);
      ctx.shadowColor='#ffbd24';
      ctx.shadowBlur=8+3*Math.sin(t*6);
      ctx.drawImage(sprite,index*64,0,64,64,Math.round(x-size/2),y,size,size);
      ctx.restore();
    } else {
      ctx.drawImage(sprite,index*64,0,64,64,Math.round(x-size/2),y,size,size);
    }
    if (mode==='ready') speech(villains[foe.kind].line, x, y - Math.max(11, pixel*5));
    if (!boardHit && !greetingHit && villains[foe.kind].line && !foe.air && !state.sea && mode==='running' && x > width*.77 && x+size*.75<width && !state.messageTime && state.crush?.phase!=='thinking') {
      speech(villains[foe.kind].line,x,y-Math.max(11,pixel*5));
    }
  }
}
function drawWeights(t,chicks=false) {
  const still=state.seal && !state.sea?.wet;
  const item=pickupKind(state.scene,state.runner);
  for (const weight of state.weights) {
    if (!!weight.penguin!==chicks) continue;
    const coin = state.coins && !weight.heal && !weight.drink;
    const size = Math.round(unit*(weight.drink ? .65 : weight.heal ? .58 : .385));
    const x = Math.round(heroX + (weight.x-state.distance)*stepX);
    if (x < -size || x > width+size) continue;
    const wave = still ? 0 : Math.sin(4*t + weight.phase);
    const y = Math.round(floorY-unit*weight.y+wave*unit*.028);
    if (weight.drink===null) {
      if (art.trophy) ctx.drawImage(art.trophy,x-size*.75,y-size*.75,size*1.5,size*1.5);
      continue;
    }
    if (weight.drink) {
      if (state.scene==='playland') {
        if (art[pinwheelId(weight.drink)+'-spin']) drawPinwheel(ctx,art,weight.drink,x,y,size,reduceMotion?0:t);
      } else if (state.sea?.wet) drawFlyingFish(ctx,art,weight.drink,x,y,size,reduceMotion?0:t);
      else if (state.scene==='beach') drawJuice(ctx,art,weight.drink,x,y,size,still || reduceMotion ? 0 : t);
      else drawDrink(ctx,weight.drink,x,y,size,still || reduceMotion ? 0 : t);
      continue;
    }
    if (state.seal && !weight.heal) {
      drawChick(ctx,weight,x,still?floorY:y,unit,t,!still);
      continue;
    }
    if (weight.heal==='coffee' && state.scene!=='romance' && state.runner.noCoffee) {
      ctx.save();
      ctx.globalAlpha=.52;
      ctx.drawImage(art[weight.heal],x-size*.5,y-size*.5,size,size);
      ctx.restore();
      continue;
    }
    const halo=ctx.createRadialGradient(x,y,1,x,y,size*.94);
    const pink=item==='heart' && !weight.heal;
    halo.addColorStop(0,pink ? '#fff2fc' : coin || weight.heal ? '#fffed5' : '#a1fff3eb');
    halo.addColorStop(.5,pink ? '#ff68bd85' : coin ? '#ffb1288a' : '#25f8fb4a');
    halo.addColorStop(1,pink ? '#ff68bd00' : '#45e1fc00');
    ctx.fillStyle=halo;
    ctx.fillRect(x-size,y-size,size*2,size*2);
    if (weight.heal) {
      ctx.save();
      ctx.shadowColor='#66ffd3';
      ctx.shadowBlur=12+4*wave;
      if (state.scene==='playland') ctx.drawImage(art[milk],Math.floor(t*9)%4*64,0,64,64,x-size*.5,y-size*.5,size,size);
      else ctx.drawImage(weight.heal==='medkit'?medkitSprite():art[state.scene==='romance'?'rose':weight.heal],x-size*.5,y-size*.5,size,size);
      ctx.restore();
      const heartSize=Math.round(unit*(.22+wave*.015));
      ctx.drawImage(art.heart,x-heartSize/2,y-size*.82,heartSize,heartSize);
      for (let i=0;i<5;i++) {
        const angle=(still?0:t*3)+i*Math.PI*.4;
        sparkle(x+Math.cos(angle)*size*.54,y+Math.sin(angle)*size*.54,size*.1,'#a5ffcc');
      }
    } else {
      const w=coin ? size*(.65+.35*Math.abs(Math.cos(4*t+weight.phase))) : size;
      const icon=art[pickupSprite(item)];
      if (icon) ctx.drawImage(icon,x-w*.5,y-size*.5,w,size);
    }
    sparkle(x+size*.39,y-size*.23,size*(.18+.06*wave),pink?'#fff1ff':'#fffa9d');
    if (wave>0) sparkle(x-size*.34,y+size*.32,size*.10,pink?'#ffcee9':'#fffbd4');
  }
}
function landingPoint() {
  return state.fall.hole + 1.16*unit/stepX;
}
const legacyRows=['lufei','bao','shiwu','nezha','cy','sophia','power','flight','duo'];
const shoreRows=[...legacyRows,'chen'];
function drawSpikes(elapsed) {
  const scare=state.scene==='playland';
  const p=Math.min(1,elapsed/(scare ? .57 : .53));
  const back=clamp((elapsed-1.40)/.55,0,1);
  // The seated bear holds a plush paw out to the left. Leave it inside the phone.
  const margin=scare && state.runner.power ? .68 : state.runner.power || state.seal ? .60 : state.runner.diver ? .54 : .46;
  const dx=Math.min(heroX-unit*margin,unit*(scare ? .55 : .45))*(scare?p*(2-p):p)*(1-back*back*(3-2*back));
  const x=heroX-dx, y=floorY-unit*((scare?3.65*p*(1-p):Math.sin(Math.PI*p)*.87)+state.fall.air*(1-p));
  const k=unit*(state.runner.power?1.27:1)/160;
  shadow(x,unit*.32);
  if (scare && p<1) speech('哇！',x+unit*.24,y-unit*1.15,'pain');
  if (state.seal || state.runner.diver) {
    ctx.save();
    ctx.translate(x,y-unit*.48);
    if (!reduceMotion) ctx.rotate(-.52*Math.sin(Math.PI*p));
    if (state.runner.diver) drawDiver(ctx,0,unit*.48,unit,state.time+state.ko,{avatar:art['bao-avatar'],hurt:true,seated:p===1});
    else drawSeal(ctx,art['seal-faces'],0,unit*.48,unit,state.time+state.ko,{hurt:true});
    ctx.restore();
    if (state.messageTime>0 && state.lives && p===1) speech(state.message,x,y-unit*1.08,'pain');
    return;
  }
  if (state.runner.duo) drawBuddy(state,x,floorY,0,-1);
  const stamp=Math.floor(elapsed*7)%4;
  if (p<1) {
    ctx.save();ctx.translate(x,y-unit*.53);
    ctx.rotate(-.42*Math.sin(Math.PI*p));
    ctx.drawImage(art[spritePrefix(state.runner,state.scene)+'jogger'],9*192,2*176,192,176,-96*k,-83*k,192*k,176*k);
    ctx.restore();
    for(let i=0;i<7;i++) {
      const a=i*.8;
      sparkle(heroX+unit*(.11+.42*p*Math.cos(a)),floorY-unit*(.15+.46*p*Math.sin(a)),unit*.11*(1-p),'#ffda42');
    }
  } else {
    const sheet=shoreSheet(state.runner,state.scene);
    const row=sheet==='shore-hurt' ? shoreRows.indexOf(state.runner.id) : 0;
    ctx.drawImage(art[sheet],stamp*192,row*176,192,176,x-96*k,y-168*k,192*k,176*k);
    if (state.messageTime>0 && state.lives) speech(state.message,x,y-k*181,'pain');
  }
}
function drawBlast(elapsed) {
  const s=state;
  const phase=Math.min(1,elapsed/.57);
  const stop=clamp((elapsed-panStart)/(stopTime-panStart),0,1);
  const x=heroX-Math.min(unit*.55,Math.max(0,heroX-unit*.54))*phase*(1-stop*stop*(3-2*stop));
  const y=floorY-unit*(3.65*phase*(1-phase)+s.fall.air*(1-phase));
  const scale=unit/160;
  shadow(x,unit*.39);
  if (elapsed<.5) {
    const burstX=heroX+unit*.39, burstY=floorY-unit*.27;
    const a=elapsed/.5;
    ctx.save();
    ctx.globalAlpha=1-a*a;
    for (let ring=0;ring<3;ring++) {
      const radius=unit*(.15+Math.sin(a*Math.PI)*.55)*(1-ring*.235);
      ctx.fillStyle=['#b82236','#ff8b23','#fff594'][ring];
      ctx.beginPath();
      for (let k=0;k<24;k++) {
        const angle=k*Math.PI/12;
        const r=radius*(k%2===0?1:.53);
        ctx.lineTo(Math.round(burstX+Math.cos(angle)*r),Math.round(burstY+Math.sin(angle)*r));
      }
      ctx.closePath();ctx.fill();
    }
    for (let i=0;i<18;i++) {
      const angle=i*2.4;
      sparkle(burstX+Math.cos(angle)*unit*a*1.12,burstY+unit*(Math.sin(angle)*a-.52*a+.35*a*a),
        unit*.067*(1-a),i%2?'#ffe050':'#ff5f49');
    }
    ctx.restore();
    speech('啪！',burstX+unit*.32,burstY-unit*.67,'pain');
  }
  if (phase<1) {
    ctx.save();
    ctx.translate(x,y-unit*.5);
    ctx.rotate(-.67*Math.sin(phase*Math.PI));
    ctx.drawImage(art[s.runner.prefix+'jogger'],9*192,352,192,176,-96*scale,-88*scale,192*scale,176*scale);
    ctx.restore();
  } else {
    const sheet=s.runner.power?'shore-hurt':s.runner.surf?'surf-sit':s.runner.prefix+'cry';
    ctx.drawImage(art[sheet],Math.floor(elapsed*6)%4*192,s.runner.power?6*176:0,192,176,
      x-96*scale,y-168*scale,192*scale,176*scale);
    if (s.messageTime>0 && s.lives>0) speech(s.message,x,y-1.11*unit,'pain');
  }
}
// The brim flies clear of the hole, bounces once, then lands beside Bao.
// Use world coordinates so it stays on the pavement as the camera catches up.
function drawStrawHat(elapsed) {
  const s=state, scale=unit/160;
  const start=heroX+(s.fall.start-s.distance)*stepX;
  const seat=heroX+(landingPoint()-s.distance)*stepX;
  const land=seat+unit*.74;
  const u=clamp(elapsed/.79,0,1);
  const bounce=clamp((elapsed-.79)/.24,0,1);
  const back=s.lives ? clamp((elapsed-stopTime+.28)/.28,0,1) : 0;
  const drift=u*(2-u);
  const home=back*back*(3-2*back);
  const x=start+(land-start)*drift+(seat-land)*home;
  const lift=(1-u)*(.75+s.fall.air)+u*(1-u)*2.25+.12*Math.sin(bounce*Math.PI);
  const y=floorY-unit*(.10+lift+.75*home+.22*Math.sin(back*Math.PI));
  const turn=reduceMotion ? 0 : 2*Math.PI*drift-.14*(1-home)*Math.sin(4.5*u);
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.rotate(turn);
  ctx.drawImage(art['bao-hat'],-96*scale,-30*scale,192*scale,176*scale);
  ctx.restore();
}
function drawHurdleFall(elapsed) {
  const s=state, r=s.runner;
  const pose=hurdlePose(elapsed,s.fall.air);
  const {seated,frame,row,lift,back,angle}=pose;
  const k=unit*(r.power?powerScale:1)/160;
  const sheet=seated?(r.surf?'surf-sit':r.power?'shore-hurt':r.prefix+'cry'):r.prefix+'jogger';
  const x=heroX-back*unit;
  shadow(x,unit*.41);
  ctx.save();
  ctx.translate(x,floorY-unit*lift-80*k);
  if (!reduceMotion) ctx.rotate(angle);
  ctx.drawImage(art[sheet],frame*192,(seated && r.power?6:row)*176,192,176,-96*k,-88*k,192*k,176*k);
  ctx.restore();
  if (s.messageTime>0 && seated) speech(s.message,x,floorY-174*k,'pain');
}
function drawFall(elapsed) {
  if (state.scene==='playland' && state.fall.spike) return drawSpikes(elapsed);
  if ((state.seal || state.runner.diver) && (state.fall.hurdle || state.fall.blast)) {
    const u=Math.min(1,elapsed/.56);
    const y=floorY-unit*(state.fall.air*(1-u)+2.85*u*(1-u));
    shadow(heroX,unit*.37);
    if (state.runner.diver) drawDiver(ctx,heroX,y,unit,state.time+state.ko,{avatar:art['bao-avatar'],hurt:true,seated:u===1});
    else drawSeal(ctx,art['seal-faces'],heroX,y,unit,state.time+state.ko,{hurt:true});
    if (state.messageTime>0 && state.lives) speech(state.message,heroX,y-unit*1.08,'pain');
    return;
  }
  if (state.fall.hurdle) return drawHurdleFall(elapsed);
  if (state.fall.spike) return drawSpikes(elapsed);
  if (state.fall.blast) return drawBlast(elapsed);
  const s=state, hole=heroX+(s.fall.hole-s.distance)*stepX;
  const h=Math.round(unit*1.1), w=Math.round(unit*1.2);
  if (elapsed < sinkTime) {
    const phase=elapsed/sinkTime;
    const x=heroX+(hole-heroX)*Math.min(1,phase*3);
    const drop=(1.22+s.fall.air)*phase*phase-s.fall.air;
    // Clip the falling pose to the oval inside the front lip of the manhole.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.lineTo(width,0);
    ctx.lineTo(width,floorY-unit*.04);
    ctx.lineTo(hole+unit*.36,floorY-unit*.04);
    ctx.quadraticCurveTo(hole,floorY+unit*.18,hole-unit*.36,floorY-unit*.04);
    ctx.lineTo(0,floorY-unit*.04);
    ctx.closePath();
    ctx.clip();
    const looseHat=s.runner.tokyo;
    if (s.seal) drawSeal(ctx,art['seal-faces'],x,floorY+unit*drop,unit,s.time+elapsed,{hurt:true});
    else if (s.runner.diver) drawDiver(ctx,x,floorY+unit*drop,unit,s.time,{avatar:art['bao-avatar'],hurt:true});
    else ctx.drawImage(art[looseHat?'bao-fall':s.runner.prefix+'jogger'],looseHat?0:192,looseHat?0:528,192,176,Math.round(x-w*.5),
      Math.round(floorY-h*168/176+unit*drop),w,h);
    ctx.restore();
    if (looseHat) drawStrawHat(elapsed);
    return;
  }
  if (s.runner.tokyo) drawStrawHat(elapsed);
  if (elapsed < respawnAt || !s.lives) return;
  const x=heroX+(landingPoint()-s.distance)*stepX;
  const age=elapsed-respawnAt;
  const y=floorY-unit*.12*Math.max(0,1-age/.16);
  shadow(x,unit*.43);
  if (!reduceMotion && age<.38) {
    for (let i=0; i<8; i++) {
      const angle=i*Math.PI/4;
      const radius=unit*(.39+age*.73);
      sparkle(x+Math.cos(angle)*radius,y-unit*.44+Math.sin(angle)*radius,
        unit*.13*(1-age/.38),i%2 ? '#8bffff' : '#fff490');
    }
  }
  const col=Math.floor(age*6)%4;
  if (s.seal) drawSeal(ctx,art['seal-faces'],x,y,unit,s.time,{hurt:true});
  else if (s.runner.diver) drawDiver(ctx,x,y,unit,s.time,{avatar:art['bao-avatar'],seated:true});
  else ctx.drawImage(art[s.runner.surf?'surf-sit':s.runner.prefix+'cry'],col*192,0,192,176,Math.round(x-w*.5),
    Math.round(y-h*168/176+pixel*2),w,h);
  speech(s.message,x,y-unit*1.09,'pain');
}
function drawBuddy(s,x,y,col,liftStage,offset=0) {
  shadow(x+buddyLead*unit+offset,unit*(s.leap>=0?.23:.42));
  drawTetheredBuddy(ctx,art,s,x,y,col,liftStage,unit,pixel,offset);
}
function drawFlyingFood(s) {
  for (const f of s.flying) {
    const size=unit*villains[f.kind].size;
    ctx.save();
    ctx.translate(heroX+f.x*unit,floorY-f.y*unit);
    ctx.rotate(f.spin*f.age*13);
    if (f.kind==='hurdle') drawHurdle(ctx,0,size*.5,unit);
    else {
      const sprite=foeArt(s.scene,f.kind);
      const frame=sprite==='spring-box' ? 0 : Math.floor(f.age*12)%4;
      ctx.drawImage(art[sprite],frame*64,0,64,64,-size*.5,-size*.5,size,size);
    }
    ctx.restore();
  }
}
function goldStar(x,y,r) {
  ctx.save();
  ctx.beginPath();
  for (let j=0;j<10;j++) {
    const a=j*Math.PI/5-Math.PI/2;
    const d=j%2===0?r:r*.48;
    ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
  }
  ctx.closePath();
  ctx.strokeStyle='#602009';ctx.lineWidth=Math.max(1.8,r*.35);ctx.lineJoin='round';ctx.stroke();
  ctx.fillStyle='#ffda15';ctx.fill();
  ctx.fillStyle='#fff9b0';ctx.fillRect(x-r*.25,y-r*.33,r*.41,r*.41);
  ctx.restore();
}
function drawComboAura(t) {
  if (state.streak<50 || reduceMotion) return;
  const high=state.streak>=100;
  const start=state.burstTime;
  const y0=floorY-(state.air+.55)*unit;
  const colors=high?['#ff96f0','#94f8ff','#fdfe9f','#b6b3ff']:['#ffc338','#ffefe3','#ff8d2d'];
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const count=high?19:10;
  for (let i=0;i<count;i++) {
    const age=(t*(high?1.2:.96)+i*.618)%1;
    const x=heroX+unit*(Math.sin(i*4.53)*.44-age*(high?1.2:.88));
    const y=y0+unit*(Math.cos(i*5.4)*.44-age*.25);
    ctx.globalAlpha=Math.sin(age*Math.PI)*.82;
    sparkle(x,y,unit*(high?.086:.066),colors[i%colors.length]);
  }
  if (start>0) {
    const f=1-start/1.15;
    for(let i=0;i<count;i++) {
      const a=i*2*Math.PI/count+t*.45;
      ctx.globalAlpha=Math.min(1,start*1.75);
      const r=unit*(.45+f*1.18);
      sparkle(heroX+Math.cos(a)*r,y0+Math.sin(a)*r,unit*.106*start,colors[i%colors.length]);
    }
  }
  ctx.restore();
}
function runPhase(s) {
  return s.crush ? s.crush.stride : s.stride;
}
function runningFrame(s,t) {
  if (s.leap>=0) return s.leap<.32?8:s.leap<.55?9:10;
  return Math.floor(mode==='ready'?t*10:runPhase(s))%8;
}
function drawDizzy(x,y,body,remaining) {
  const phase=wineDuration-remaining;
  const spin=reduceMotion ? 0 : phase*5.8;
  ctx.save();
  ctx.globalAlpha=Math.min(1,remaining*5);
  for (let i=0;i<3;i++) {
    const a=spin+i*2*Math.PI/3;
    const radius=body*(.065+.013*Math.sin(a));
    const dx=x+Math.cos(a)*body*.34,dy=y+Math.sin(a)*body*.062;
    goldStar(dx,dy,radius);
    sparkle(dx,dy,radius*.92,'#fffce6');
  }
  ctx.restore();
}
function drawPose(image,sx,sy,sw,sh,x,y,w,h) {
  if (state.boost?.kind==='energy' && !reduceMotion && mode==='running') {
    drawTrail(ctx,unit,image,sx,sy,sw,sh,x,y,w,h);
  }
  ctx.drawImage(image,sx,sy,sw,sh,x,y,w,h);
}
function gumBubble(s,t) {
  // Local mouth offsets are expressed in the same units as the character art.
  const body=s.runner.power ? unit*powerScale : unit;
  let dx=.095, dy=-.56;
  if (s.runner.power) {dx=.15;dy=-.49;}
  else if (s.seal) {
    const a=s.seal;
    const point=sealCarry(t,{charge:a.charge,jump:s.leap<0?-1:s.leap/a.duration,land:a.land});
    dx=point.x-.075;
    dy=point.y-.1125;
  } else if (s.runner.diver) {
    // Follow the second stage on the diver's mask through each stride.
    dx=(s.leap>=0 ? 12 : 11+Math.round(Math.cos(t*10)))/80;
    dy=(s.leap>=0 ? -50 : -45-Math.round(3*Math.sin(t*10)**2))/80;
  }
  drawGum(ctx,heroX+body*dx,floorY-s.air*unit+body*dy,unit,s.time-s.gumAt,reduceMotion);
}
function drawHero(t,bite) {
  const s = state;
  if (s.runner.mermaid && !s.lives) {
    const wet=!!s.sea?.wet;
    const y=floorY-(s.fall?.air??s.air)*unit;
    const h=Math.round(unit*176/160),w=Math.round(h*192/176);
    const bounds=wet ? swimPose(heroX,y,unit,heroX,pixel) :
      [Math.round(heroX-w/2),Math.round(y-h*168/176+pixel*2),w,h];
    const frame=wet ? Math.floor(s.time*8)%8 : runningFrame(s,s.time);
    return drawFoam(ctx,art[wet?'mermaid-swim':'mermaid-jogger'],wet,frame,bounds,s.ko,reduceMotion,
      s.scene==='playland'?floorY:null);
  }
  if (s.magic && s.sea?.transition) return; // Draw the leap above the wave.
  if (s.seal && s.sea?.transition && !bite)
    return drawCrossing(ctx,art['seal-faces'],s,width,floorY,unit,heroX,shadow,reduceMotion);
  if (s.scene==='playland' && s.sea?.transition && !s.seal)
    return drawPoolJump(ctx,art,s,width,floorY,unit,heroX,reduceMotion);
  if (s.runner.surf && s.scene==='beach' && mode==='ready') {
    drawRider(ctx,art['surf-avatar'],heroX,floorY,unit,t);
    return;
  }
  if (s.fall) return drawFall(s.pit ? stopTime-s.pit : s.ko);
  const starEyes=s.runner.fortune && s.streak>=100;
  const dog=s.chase || s.dogVisit?.dog;
  const lastDash=dog && s.culprit==='dog' && !s.lives && s.ko<.62;
  const dying = !lastDash && (mode==='dying' || mode==='over');
  const fallTime=dog && s.culprit==='dog' ? Math.max(0,s.ko-.62) : s.ko;
  let row = s.hurt>0?2:(starEyes || s.reaction>0 || s.smile>0)?1:0;
  let col = runningFrame(s,t);
  const body=s.runner.power ? unit*(mode==='ready'?1.28:powerScale) : unit;
  const air = s.air * unit;
  let x = heroX;
  let y = floorY - air;
  if (dying) {
    row = 3;
    col = Math.min(5,Math.floor(fallTime*8.5));
    const phase = Math.min(1,fallTime/.57);
    y = floorY-air*(1-phase)-Math.sin(phase*Math.PI)*unit*.32;
    x -= unit*.085*phase;
  }
  if (!s.sea?.wet && !bite) shadow(x,body*(dying ? .48 : .35-.08*s.air));
  const h = Math.round(body*176/160);
  const w = Math.round(h*192/176);
  if (s.boost && !dying && s.crush?.phase!=='thinking') {
    drawBoost(ctx,s.boost.kind,x,y-body*.48,body,t,reduceMotion);
  }
  const blinking = !(dog && s.culprit==='dog') && s.invulnerable > 0 && Math.floor(s.invulnerable*10)%2===0;
  ctx.globalAlpha = blinking ? .30 : 1;
  const punching=s.punch && !dying;
  const soaring=s.hovering && !dying;
  const snacking=s.snackTime>0 && !dying && !s.hurt && !punching && !soaring;
  const eating=snacking && s.runner.fortune && menu[s.snack][2]>=0;
  const heartPickup=pickupKind(s.scene,s.runner)==='heart';
  const lifting = !heartPickup && !snacking && s.reaction>0 && (!s.coins || s.runner.fortune) && !dying && !punching && !soaring && !eating && !s.sea?.wet;
  const dizzy=s.dizzy>0 && !dying && s.crush?.phase!=='thinking';
  const wobble=dizzy && !reduceMotion && !punching && !soaring;
  if (wobble) {
    ctx.save();
    const tilt=Math.sin((wineDuration-s.dizzy)*7.8)*.13*Math.min(1,s.dizzy*3);
    ctx.translate(x,y);ctx.rotate(tilt);ctx.translate(-x,-y);
  }
  let gripStage=-1;
  if (s.seal) {
    const a=s.seal;
    if (s.input!=null && !s.sea?.wet && !dying) aimSeal(ctx,s,x,y,unit,stepX);
    const mouth=drawSeal(ctx,art['seal-faces'],x,y,body,t+s.ko,{
      wet:!!s.sea?.wet,charge:a.charge,jump:s.leap<0?-1:s.leap/a.duration,
      land:a.land,hurt:dying || s.hurt>0,fish:a.fish,bite,width,shadow
    });
    if (bite) drawBite(s,bite,mouth);
  } else if (s.runner.diver) {
    drawDiver(ctx,x,y,body,t+s.ko,{avatar:art['bao-avatar'],wet:!!s.sea?.wet,
      jump:s.leap>=0,hurt:s.hurt>0,lift:lifting,dying,swimSpeed:s.sea?.swimSpeed,
      ticket:s.scene==='playland'?art.ticket:null});
  } else if (dog?.cry && !dying) {
    if (lastDash) col=Math.floor(s.ko*19)%8;
    drawPose(art['chase-hurt'],col*192,0,192,176,Math.round(x-w/2),Math.round(y-h*168/176+pixel*2),w,h);
  } else if (s.sea?.wet && s.runner.mermaid) {
    const pose=s.crush?.phase==='thinking' ? 2 : s.hurt>0 || dying ? 1 : 0;
    const age=s.crush?.elapsed;
    const beat=pose===2 ? (age>=2.25 ? Math.min(7,5+Math.floor((age-2.25)/.15)) : Math.floor(t*8)%5)
      : Math.floor((t+s.ko)*(s.input?12:8))%8;
    drawPose(art['mermaid-swim'],beat*256,pose*176,256,176,...swimPose(x,y,unit,heroX,pixel));
  } else if (s.sea?.wet && !dying) {
    const beat=Math.floor(t*(s.input?12:8))%8;
    drawPose(art['surf-swim'],beat*256,s.hurt>0?176:0,256,176,
      ...swimPose(x,y,unit,heroX,pixel));
  } else if (s.crush?.phase==='thinking') {
    const bob=reduceMotion ? 0 : Math.round(Math.sin(s.crush.elapsed*4)*pixel);
    ctx.drawImage(art[s.runner.prefix+'think'],Math.round(x-w/2),Math.round(y-h*168/176+pixel*2)+bob,w,h-bob);
  } else if (eating) {
    const snackRow=menu[s.snack][2];
    drawPose(art['cy-snacks'],col*192,snackRow*176,192,176,Math.round(x-w/2),
      Math.round(y-h*168/176+pixel*2),w,h);
  } else if (punching) {
    const scale=body/160;
    const step=Math.min(5,Math.floor(s.punch.age/.046));
    drawPose(art[spritePrefix(s.runner,s.scene)+'punch'],step*256,s.punch.kind==='upper' ? 0 : 240,256,240,
      Math.round(x-128*scale),Math.round(y-232*scale+pixel*2),Math.round(256*scale),Math.round(240*scale));
  } else if (soaring) {
    const scale=unit/160;
    drawPose(art['flight-flight'],Math.floor(t*9)%4*256,0,256,176,
      Math.round(x-128*scale),Math.round(y-168*scale),Math.round(256*scale),Math.round(176*scale));
  } else if (lifting && (s.scene!=='playland' || s.coins)) {
    const scale = body/160;
    const elapsed = s.time - s.liftStart;
    let stage = 3;
    if (elapsed < .24) stage = Math.floor(elapsed/.08);
    else if (s.reaction < .22) stage = Math.floor(s.reaction/.075);
    else if (s.reaction < .5 && s.reaction > .38) stage = 2;
    gripStage=stage;
    drawPose(art[s.runner.prefix+'dumbbell-lift'],col*256,stage*240,256,240,Math.round(x-128*scale),
      Math.round(y-232*scale+pixel*2),Math.round(256*scale),Math.round(240*scale));
  } else {
    const preview=['ready','choosing','modes'].includes(mode);
    const runner=s.chase?chen:s.runner;
    const prefix=spritePrefix(runner,s.scene);
    const sheet=runner.self ? slot.preview(runner) : preview && (prefix===runner.prefix || !art[prefix+'jogger'])
      ? art['home-'+runner.id] : art[prefix+'jogger'];
    drawPose(sheet,col*192,(preview?0:row)*176,192,176,Math.round(x-w/2),
      Math.round(y-h*168/176+pixel*2),w,h);
  }
  ctx.globalAlpha = 1;
  if (starEyes && !dying) {
    const dx=[1,0,-1,0,1,0,-1,0,1,0,0,0][col];
    const top=y-unit*166/160;
    for (const [eye,ey] of [[-4,60],[20,57]]) {
      goldStar(x+(eye+dx)*unit/160,top+ey*unit/160,unit*(.071+.006*Math.sin(t*12)));
    }
  }
  if (!s.seal && snacking && !eating && s.crush?.phase!=='thinking') {
    const bite=.5+.5*Math.cos(s.snackTime*5.3);
    const side=body*(.24+.05*s.snackTime/5);
    const hand=x+body*(.39-.12*bite),top=y-body*(.48+.12*bite);
    ctx.drawImage(art[foeArt(s.scene,s.snack)],Math.floor(t*6)%4*64,0,64,64,hand-side*.5,top,side,side);
  }
  if (wobble) {ctx.restore();ctx.globalAlpha=1;}
  if (dizzy) drawDizzy(x,y-body*(lifting || punching ? 1.46 : soaring ? .84 : 1.115),body,s.dizzy);
  if (s.runner.duo) drawBuddy(s,x,y,col,gripStage);
  if (lifting && s.scene==='playland' && !s.coins && !s.runner.diver) {
    const rise=1-s.reaction/liftDuration;
    ctx.drawImage(art.ticket,x+body*.23,y-body*(.86+rise*.41),body*.39,body*.39);
  }
  if ((heartPickup || (s.coins && !s.runner.fortune)) && s.reaction>0 && !dying && !s.hurt && !snacking) {
    const rise=1-s.reaction/liftDuration;
    const size=unit*.28;
    ctx.drawImage(heartPickup?art[loveHeart]:art.coin,x+body*.29,y-body*(.64+rise*.54),size,size);
  }
  if (s.magic && !s.sea?.wet && s.magic.value<=20 && !dying)
    drawScales(ctx,x,y,body,t,s.magic.value,reduceMotion);
  if (s.crush && s.crush.phase!=='waiting' && !dying) {
    drawCrush(ctx,s.crush,art.heart,x,y-(lifting ? body*.42 : 0),unit,width,height,s.reverse,reduceMotion,s.runner.mermaid,s.sea?.wet);
  } else if (s.dogVisit?.dog && t-s.dogVisit.woke<2.45 && !dying) {
    speech('谁说它不咬人的！',x,y-body*(lifting?1.57:1.15),'pain');
  } else if (s.sealVisit?.joinedAt && t-s.sealVisit.joinedAt<2.7 && !dying) {
    speech(s.scene==='playland'?'咦，这只企鹅怎么不跑？':sealReply,x,y-body*1.2);
  } else if (s.seal && !s.sea?.wet && !s.jumps && !s.input && !dying && mode==='running') {
    speech('按住蓄力，松手起跳！',x,y-body*1.17);
  } else if (s.messageTime>0 && !dying && !boardHit?.bubble && !dogHit?.bubble && !greetingHit?.bubble && !sealHit?.bubble && !(s.seal && s.input && !s.sea?.wet)) {
    const bubbleY = y - body*((lifting || punching ? 1.51 : soaring ? .95 : s.seal ? 1.24 : 1.105)+(dizzy ? .21 : 0));
    if (bubbleY > hudSize*2.4 + unit*.56) {
      speech(s.message,x+unit*.07,bubbleY,s.hurt>0?'pain':'note');
    }
  }
  if (mode==='ready' && !s.seal && !s.sea?.wet) {
    ctx.fillStyle='#fff5db';
    for (let i=0;i<5;i++) {
      const cycle=(i*.21+t*2)%1;
      const sz=Math.ceil((1-cycle)*3)*pixel;
      ctx.fillRect(Math.round(heroX-unit*(.23+cycle*.4)),Math.round(floorY-unit*(.06+cycle*.1)),sz*2,sz);
    }
  }
}
let greetingHit,sealHit,dogHit,maskHit,boardHit;
function drawCompanion(s) {
  const age=s.time-s.ziwei.joinedAt;
  let offset=0;
  if (age<.4 && !reduceMotion) {
    const start=visitorX(s.ziwei.joinedAt-s.ziwei.at,width,unit);
    offset=(start-heroX-buddyLead*unit)*(1-age/.4)**2;
  }
  drawBuddy(s,heroX,floorY-s.air*unit,runningFrame(s,s.time),-1,offset);
}
function paint() {
  const s = state;
  if (s.swimmer) {
    if (mode==='ready' || mode==='modes' || mode==='choosing')
      return drawPoolHome(ctx,width,height,art['surf-avatar'],idle,reduceMotion,poolLayout);
    const ghost=poolRival && poolGhost(poolRival,s,art['surf-avatar']);
    const cue=drawSwim(ctx,width,height,art['surf-avatar'],s.swimmer,reduceMotion,false,s.touchTime,ghost);
    if (canvas.getAttribute('aria-description')!==cue) canvas.setAttribute('aria-description',cue);
    return;
  }
  const t = mode==='ready' ? (reduceMotion?0:idle) : s.time;
  ctx.save();
  if (s.stomp && !reduceMotion) {
    const a=s.stomp/.125;
    ctx.translate(0,Math.round(a*unit*.046*Math.sin(a*10)));
  }
  if (s.shake && !reduceMotion) {
    const jolt=s.shake*unit*.18;
    ctx.translate(Math.cos(s.time*117)*jolt,Math.sin(s.time*161)*jolt);
  }
  const dog=s.chase || s.dogVisit?.dog;
  const slide=encounterLead(s)*Math.max(0,Math.min(width*.42,unit*1.65)-homeX);
  const lead=dog?(dashOffset(dog,s.ko)*unit+slide)/stepX:sealLead(s), scroll=s.distance-lead;
  heroX=homeX+lead*stepX;
  landscape(t,scroll);
  if (s.scene==='christmas') drawSnow(ctx,width,height,unit,t,scroll,false,reduceMotion);
  drawFinish();
  if (s.board) {
    const ghost=rival && !ghostPace.hidden?snowOpponent(rival,s):null;
    if (ghost) {
      const label='对手 '+rival.score+' 分';
      if (ghostPace.textContent!==label) ghostPace.textContent=label;
    }
    drawPark(ctx,art.ziwei,s,width,floorY,unit,heroX,stepX,t,mode,reduceMotion,speech,s.runner.self?slot.profile:null,ghost);
    ctx.restore();
    return;
  }
  boardHit=s.boardGuest && mode==='running' && drawBoardGuest(ctx,art.ziwei,s,width,floorY,unit,speech);
  if (rival && ['running','paused','countdown','dying'].includes(mode)) {
    drawGhost(ctx,art,rival,s,{unit,width,stepX,heroX,floorY,pixel,reduceMotion,powerScale,shoreRows,sinkTime,respawnAt,panStart,stopTime},ghostPace);
  }
  // The guest cannot intercept anything. Keep food and obstacles visible.
  if (s.ziwei?.joinedAt) drawCompanion(s);
  maskHit=s.findMask && mode==='running' && drawMask(ctx,s,width,floorY,unit,reduceMotion,speech);
  sealHit=s.sealVisit && !s.sea.transition && mode!=='dying' &&
    drawSealVisit(ctx,art['seal-faces'],s,width,floorY,unit,heroX,speech);
  // Only the title scene has a stationary chick beside the difficulty button.
  const tease=mode==='ready' && t>=scareAt && !motionPreference.matches;
  if (!tease) drawWeights(t);
  greetingHit=s.ziwei && !s.ziwei.joinedAt && mode!=='dying' &&
    drawGreeting(ctx,art.ziwei,s,width,floorY,unit,shadow,speech);
  const bite=nextBite(s);
  drawFoes(t, false,bite);
  const bottle=(s.magic || s.secretBottle)?.bottle;
  if (bottle && !s.sea?.transition && s.lives>0) {
    const x=heroX+(bottle.x-s.distance)*stepX;
    if (x<width+unit*.5 && x>-unit*.5)
      drawBottle(ctx,x,floorY-bottle.y*unit,unit,t,!!s.secretBottle,reduceMotion);
  }
  if (!s.seal || !s.sea?.transition) drawComboAura(t);
  dogHit=drawEncounter(ctx,art,s,heroX,floorY,unit,width,shadow,speech);
  if (s.chase) drawHound(ctx,art.hound,s,heroX,floorY,unit,t,shadow,mode==='ready');
  if (tease) drawSealTease(ctx,art['seal-faces'],heroX,heroX+s.weights[0].x*stepX,floorY,unit,t,t-scareAt,shadow);
  else drawHero(t,bite);
  if (s.gumAt!=null && s.lives>0) gumBubble(s,t);
  // A chick stays in front of CY from its approach through the bite.
  if (s.seal) drawWeights(t,true);
  drawFoes(t, true);
  if (s.flying.length) drawFlyingFood(s);

  for (const p of s.effects) {
    const x = heroX+p.x*unit+((p.at??s.distance)-s.distance)*stepX;
    const y = floorY-p.y*unit;
    const remaining = 1-p.age/p.life;
    const size = Math.round(p.size*unit*remaining);
    ctx.globalAlpha = remaining;
    if (p.kind==='bubble') {
      ctx.strokeStyle='#d8ffff';ctx.lineWidth=pixel;
      ctx.strokeRect(Math.round(x),Math.round(y),Math.max(pixel,size),Math.max(pixel,size));
    } else if (p.kind==='puff') {
      ctx.fillStyle='#fff4ce';
      ctx.fillRect(Math.round(x),Math.round(y),size*2,size);
    } else {
      sparkle(x,y,Math.max(2,size*1.5),p.kind==='hit'?'#ff5379':p.kind==='prism'?'#80f7ff':p.kind==='pink'?'#ffb1df':'#fff973');
    }
  }
  ctx.globalAlpha=1;
  if (s.lives) drawDive(ctx,art,s,width,height,heroX,floorY,unit,t,reduceMotion);
  ctx.restore();
  if (s.sea?.transition) {
    const progress=s.seal ? waterCover(s.sea) : s.scene==='playland'
      ? .5+(s.sea.transition-breakerTime/2)/.30 : s.sea.transition/breakerTime;
    const wipe=s.scene==='playland'?drawBallWipe:drawBreaker;
    wipe(ctx,width,height,floorY,unit,t,progress,s.sea.entering,beachLight(s));
    if (s.magic) {
      ctx.save();
      if (s.reverse) {ctx.translate(width,0);ctx.scale(-1,1);}
      drawChange(ctx,art,heroX,floorY,unit,progress,s.sea.entering,reduceMotion,s.air);
      ctx.restore();
    }
  }
  if ((mode==='running' || mode==='paused' || mode==='countdown') && !s.finished && !s.pit && !s.dogVisit && !isWaterScene(s.scene) && s.scene!=='stadium') {
    drawTraffic(ctx,art,width,trackTop(height,runningLine(floorY,unit)),unit,t,s.scene==='christmas',s.scene==='romance');
  }
  if (s.scene==='christmas') drawSnow(ctx,width,height,unit,t,scroll,true,reduceMotion);
  inkScreen(game,mode==='running' && s.sea,width,height);
}

// The roster keeps one surf card across visits. Observe it once, even if
// another tab unlocks it while this picker is already open.
let surfCard, surfVisible, staticSurfPortrait;
function surfInRoster() {
  const card=surfCard.getBoundingClientRect(), bounds=roster.getBoundingClientRect();
  return card.top<bounds.bottom && card.bottom>bounds.top;
}
function paintSurfCard(now) {
  if (!surfCard) {
    surfCard=roster.querySelector('[data-runner="surf"]');
    if (!surfCard) return;
    if (typeof IntersectionObserver==='function') {
      surfVisible=surfInRoster();
      new IntersectionObserver(entries=>{
        surfVisible=entries[entries.length-1].isIntersecting;
      },{root:roster}).observe(surfCard);
    }
  }
  if (!(surfVisible ?? surfInRoster())) return;
  const reduced=motionPreference.matches;
  if (reduced) {
    // A late portrait replaces the placeholder canvas. Wait for real pixels.
    const portrait=surfCard.querySelector('.portrait');
    if (!portrait?.naturalWidth || portrait===staticSurfPortrait) return;
    staticSurfPortrait=portrait;
  } else staticSurfPortrait=null;
  drawSurfCard(surfCard,reduced?1.8:now/1000);
}

function paintPortrait(id,now,draw,backdrop) {
  const portrait=roster.querySelector('canvas[data-runner-id="'+id+'"]');
  const card=portrait?.closest('button');
  if (!card || card.offsetTop+card.offsetHeight<roster.scrollTop ||
      card.offsetTop>=roster.scrollTop+roster.clientHeight) return;
  // A late panorama should replace the placeholder once, even in still mode.
  const city=backdrop?.();
  const still=motionPreference.matches ? portrait.clientWidth+'x'+portrait.clientHeight+(city?'-city':'') : '';
  if (still && portrait.dataset.still===still) return;
  draw(portrait,still?1.8:now/1000,city);
  if (portrait.dataset.still!==still) portrait.dataset.still=still;
}
// The art window can be wide or tall. Draw actors with uniform scaling
// and keep the name and hearts outside of the animated scene.
function sizePortrait(canvas) {
  const h=160,w=Math.round(h*canvas.clientWidth/canvas.clientHeight);
  if (!Number.isFinite(w) || w<1) return false;
  if (canvas.width!==w || canvas.height!==h) {
    canvas.width=w;
    canvas.height=h;
  }
  return true;
}
function boardPortrait(portrait,t) {
  if (sizePortrait(portrait)) drawBoarderCard(portrait,art,t);
}
function mermaidPortrait(portrait,t) {
  if (sizePortrait(portrait)) drawMermaidCard(portrait,art,t);
}
function diverPortrait(portrait,t) {
  if (!sizePortrait(portrait)) return;
  const c=portrait.getContext('2d'), w=portrait.width, h=portrait.height;
  c.save();
  c.scale(w/96,h/96);
  drawPlayCard(c,t);
  c.restore();
  drawDiver(c,w/2,h-6,Math.min(w*.84,h*.81),t,{avatar:art['bao-avatar']});
}
function duoPortrait(portrait,t,city) {
  if (sizePortrait(portrait)) drawDuoCard(portrait,art,city,t);
}
function powerPortrait(portrait,t) {
  if (portrait.dataset.portrait==='power-avatar' && sizePortrait(portrait)) drawGymCard(portrait,art,t);
}
function flightPortrait(portrait,t,city) {
  if (!sizePortrait(portrait)) return;
  drawFlightCard(portrait,art['flight-flight'],city,t);
}
function sealPortrait(portrait,t) {
  if (!sizePortrait(portrait)) return;
  drawSealCard(portrait.getContext('2d'),art['seal-faces'],t);
}
function chasePortrait(portrait,t) {
  drawChaseCard(portrait,art,t);
}

let homePaintAt=-Infinity, portraitAt=-Infinity;
function frame(now) {
  if (mode==='weekly') {
    dogPage.frame(now);
    requestAnimationFrame(frame);
    return;
  }
  if (mode==='countdown') {
    countFrame(now);
    requestAnimationFrame(frame);
    return;
  }
  if (mode==='running' && !countdown.hidden && now-countdownAt>=3350) countdown.hidden=true;
  const frameLimit=mode==='running' && (state.course.timeLimit || state.swimmer) ? .5 : .075;
  const dt = clamp((now-lastTime)/1000,0,frameLimit);
  lastTime = now;
  if (mode==='paused') pausePanel.frame(now);
  if (mode==='ready' && !reduceMotion && state) {
    idle+=dt;
    if (idle>=scareAt+3.2) scareAt+=25+20*Math.random();
  }
  if (mode==='choosing' && !studioOpen()) {
    if (surfUnlocked) paintSurfCard(now);
    if (now-portraitAt>=1000/24-1) {
      portraitAt=now;
      if (art['home-duo'] && art['duo-buddy']) paintPortrait('duo',now,duoPortrait,flightSkyline);
      if (art.ziwei) paintPortrait('ziwei',now,boardPortrait);
      if (rival?.course.scene==='snow' && slot.runner)
        paintPortrait(slot.runner.id,now,(canvas,t)=>{
          if (sizePortrait(canvas)) drawBoarderCard(canvas,art,t,slot.profile);
        });
      if (art['mermaid-sit']) paintPortrait('mermaid',now,mermaidPortrait);
      if (art['gym-power']) paintPortrait('power',now,powerPortrait);
      if (art['flight-flight']) paintPortrait('flight',now,flightPortrait,flightSkyline);
      if (art['bao-avatar']) paintPortrait('diver',now,diverPortrait);
      if (art['seal-faces']) paintPortrait('seal',now,sealPortrait);
      if (art.hound && art['home-chen']) paintPortrait('chase',now,chasePortrait);
      if (art.hound) paintPortrait('dog',now,(canvas,t)=>drawHoundCard(canvas,art.hound,t));
    }
  }
  if (mode==='running' || mode==='dying') {
    accumulated += dt;
    while (accumulated >= fixedStep && mode !== 'over') {
      update(fixedStep);
      accumulated -= fixedStep;
    }
  }
  if (mode==='running' && !state.finished) {
    updateProgress();
    checkpoint();
  }
  if (mode==='ready') {
    // Only the showcase is capped, never the course, its physics or input.
    if (!reduceMotion && state && !weekly.dialog.open && !relayPanel.dialog.open && !join.dialog.open && !restoreDialog.open &&
        !invite.open && !$('audioSettings').open && now-homePaintAt>=1000/30-1) {
      homePaintAt=now;
      paint();
    }
  } else if (mode==='running' || mode==='dying') paint();
  requestAnimationFrame(frame);
}

function setSound(enabled) {
  soundOn = enabled;
  storePreference('sound',soundOn?'on':'off');
  updateSoundButton();
  if (soundOn) unlockSound();
  setEffectsGain();
  syncMusic();
}
sound.addEventListener('click', () => {
  setSound(!soundOn);
  if (soundOn) play('resume');
});
$('settings').addEventListener('click',()=>{
  if (mode!=='ready') return;
  unlockSound();
  levels.open();
});
function returnHome(prepared) {
  const show=()=>{homePreview(prepared);paint();};
  // Entering a map from the course picker or an invitation can change the
  // costume without changing runners. Wait for its first frame before painting.
  const runner=courseRunner(selectedMode);
  // A direct invitation starts without loading the previous runner or map.
  // Prepare the chosen runner here, including when leaving a guest race.
  const images=homeImages(runner);
  if (runner.power && portraitKey(runner)==='teddy-avatar') images.push('teddy-jogger','teddy-avatar');
  if (images.some(name=>!art[name])) {
    return prepare({label:runner.name+' · 准备角色',images,begin:beginLoading,complete:show,
      back:rival?leaveDuel:art['home-power'] && runner.power?show:undefined});
  }
  show();
}
pause.addEventListener('click',suspend);
$('endSwim').addEventListener('click',()=>{
  const b=state?.swimmer;
  if (mode!=='paused' || b?.target!==null || b.stopAt) return;
  b.stopAt=nextFinish(b);
  checkpoint(true);
  updateProgress();
  resume();
});
$('pauseHome').addEventListener('click',()=>{
  if (mode!=='paused') return;
  unlockGuest(state);
  saves.clear();
  exitRun();
});
function exitRun() {
  if (rival?.pool) leaveDuel();
  else returnHome();
}
function openRoster(preferSelf=false) {
  if (mode!=='ready' || poolRival) return;
  // Display each card as soon as its portrait is ready. The optional
  // animation can arrive later or fail without trapping the entire roster.
  const pendingPower=rival?.course.scene!=='snow' && (powerPreview || progress.powerReady());
  const images=pendingPower?['dumbbell-lift','home-lufei','gym-power',portraitKey(variants.lufei)]:[];
  prepare({label:'准备角色头像',images,begin:beginLoading,back:returnHome,complete:()=>{
    runners.filter(available).forEach(rosterControl.add);
    modeTo('choosing',preferSelf && slot.runner ? slot.runner : selectedRunner);
    syncSelf();
    if (pendingPower && (powerPreview || progress.powerReady())) {
      powerPreview=false;
      showPowerReveal(rosterControl.unlockPower(),art,heartRow,tone,motionPreference,isSprint(selectedMode));
    }
  }});
}
choose.addEventListener('click',() => {
  openRoster();
  unlockSound();
  play('menu');
});
dialog.addEventListener('click',event => {
  if (event.target === dialog && mode === 'choosing') returnHome();
});
$('retry').addEventListener('click',tap);
$('home').addEventListener('click',exitRun);
again.addEventListener('click',tap);
difficulty.addEventListener('click',showModePicker);
$('chooseMap').addEventListener('click',()=>showMaps(state.scene));
$('homeLevel').addEventListener('click',()=>rival?leaveDuel():showModePicker());
start.addEventListener('click',tap);
// Gameplay uses pointerdown. Cancel Safari's separate native gestures only
// on the play surface, keeping normal clicks and scrollable menus intact.
for (const type of ['touchstart','gesturestart']) {
  game.addEventListener(type,event=>{
    if ((mode!=='running' && mode!=='countdown') || !event.cancelable ||
        event.target.closest('button,a,input')) return;
    // Keep Space on the track after a tap on a HUD button.
    if (type==='touchstart' && game.contains(document.activeElement) &&
        document.activeElement.matches('button')) game.focus({preventScroll:true});
    event.preventDefault();
  },{passive:false});
}
game.addEventListener('pointerdown',event => {
  if (mode!=='running' || state.finished || event.button !== 0 || !event.isPrimary || event.target.closest('button') || !dialog.hidden || !report.hidden) return;
  event.preventDefault();
  // Preventing the native pointer action also prevents a mouse click from
  // moving focus off the sound button. Return Space to the course as well.
  if (document.activeElement!==game) game.focus({preventScroll:true});
  const inside=hit=>hit && event.clientX>=hit.x && event.clientX<=hit.x+hit.w &&
      event.clientY>=hit.y && event.clientY<=hit.y+hit.h;
  if (boardHit && state.boardGuest && !available(ziwei) &&
      (inside(boardHit.body) || inside(boardHit.bubble))) {
    state.foundBoarder=state.boardGuest.claimed=true;
    progress.unlock(ziwei.id,unlockKey(ziwei));
    play('finish');
    checkpoint(true);
    return;
  }
  if (maskHit && state.findMask && canFindMask(state) &&
      (inside(maskHit.body) || inside(maskHit.bubble))) {
    state.findMask=false;
    maskHit=null;
    storePreference(unlockKey(variants.bao),'yes');
    newDiver=true;
    particles(.35,1,18,'prism');
    play('finish');
    say('捡到潜水装备啦！',2.4);
    checkpoint(true);
    return;
  }
  if (dogHit && state.dogVisit && !state.dogMet && !state.pit &&
      (inside(dogHit.body) || inside(dogHit.bubble))) {
    wakeHound(state);
    dogHit=null;
    checkpoint(true);
    return;
  }
  if (sealHit && state.sealVisit && !state.sealMet && !state.sea.transition &&
      (inside(sealHit.body) || inside(sealHit.bubble))) {
    state.sealVisit.joinedAt=state.time;
    state.sealMet=true;
    sealHit=null;
    particles(1,state.air+.72,9,'prism');
    play('coffee');
    checkpoint(true);
    return;
  }
  if (greetingHit && state.ziwei && !state.ziwei.joinedAt &&
      (inside(greetingHit.body) || inside(greetingHit.bubble))) {
    state.ziwei.joinedAt=state.time;
    greetingHit=null;
    say(nezhaDuoLine,2.2);
    state.nextLine=state.time+12;
    particles(buddyLead,.8,12,'star');
    play('coffee');
    checkpoint(true);
    return;
  }
  const v=state.visitor;
  if (inside(v?.hit) && !v.claimed) {
    pendingSurf=v.claimed=true;
    // The card appears on return home, but another guest can arrive first.
    progress.acquired('surf');
    storePreference('surf-found','yes');
    play('finish');
    return;
  }
  if (canHold()) {
    state.input=event.pointerId;
    game.setPointerCapture(event.pointerId);
  }
  tap();
});
function canHold() {
  if (state.pit || state.sea?.transition) return false;
  if (state.swimmer) return state.input==null;
  if (state.board) return !state.board.down && state.input==null && state.leap<0;
  if (state.runner.flight || state.sea?.wet) return true;
  return state.seal && !state.seal.pending && state.leap<0 && state.input==null &&
    state.meters+1e-7<(state.sea?.breakMeters ?? Infinity);
}
function releaseInput(source,launch=false) {
  if (state && (source===undefined || state.input===source)) {
    if (state.swimmer && state.input!=null) releaseSwim(state.swimmer);
    if (state.board && state.input!=null) {
      if (launch && mode==='running') releaseSnow(state,snowCue);
      else cancelSnow(state);
    }
    if (state.seal && !state.sea?.wet) {
      if (launch && mode==='running' && state.input!=null && !state.pit && !state.sea?.transition && state.leap<0)
        launchSeal(state,loseHeart,sealBounce);
      else if (!state.seal.pending) state.seal.charge=0;
    }
    state.input=null;
    state.hovering=false;
  }
}
for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  window.addEventListener(event,e=>releaseInput(e.pointerId,event==='pointerup'));
}
window.addEventListener('keyup',e=>releaseInput(e.code,true));
window.addEventListener('blur',()=>releaseInput());
window.addEventListener('keydown',event => {
  if (mode==='weekly' || weekly.dialog.open || relayPanel.dialog.open || $('mermaidStory')?.open || $('powerReveal').open || $('fishStory').open || studioOpen() || join.dialog.open || invite.open || restoreDialog.open || event.repeat || mode==='modes' || mode==='loading' || $('audioSettings').open) return;
  if (mode==='paused' && !$('pauseRules').hidden) {
    if (event.code==='Escape') {
      $('pauseHelp').click();
      $('pauseHelp').focus({preventScroll:true});
      return;
    }
    if ($('pauseRules').contains(event.target) && ['ArrowUp','Space','Enter'].includes(event.code)) return;
  }
  if (['Escape','KeyP'].includes(event.code)) {
    if (mode==='running' || mode==='countdown') suspend();
    else if (mode==='paused') resume();
    else if (mode==='over') exitRun();
    else if (mode==='choosing') returnHome();
  }
  if (['Space','ArrowUp','Enter'].includes(event.code)) {
    if (event.target.closest('button,a[href]') && event.code!=='ArrowUp') return;
    event.preventDefault();
    if (mode==='running' && canHold()) state.input=event.code;
    tap();
  }
});
// A tab may stay open overnight or sleep through midnight. Never replace
// a course that is loading, running, paused or waiting to be resumed.
let calendarTimer;
function refreshCalendar() {
  refreshWeekly();
  clearTimeout(calendarTimer);
  if (document.hidden) return;
  if (mode==='ready' && state && (state.scene!==sceneForToday(selectedRunner,menuCourse(selectedRunner)) ||
      state.scene==='romance' && state.qixi!==(romanceDay()==='qixi'))) returnHome();
  if (mode==='modes' && !state.chase) modePicker?.refreshCalendar();
  calendarTimer=setTimeout(refreshCalendar,untilMidnight()+50);
}
window.addEventListener('pageshow',refreshCalendar);
window.addEventListener('pageshow',syncSelf);
document.addEventListener('visibilitychange',() => {
  if (document.hidden) suspend();
  else {
    syncProgress();
    syncSelf();
    refreshCalendar();
    if (mode==='ready'||mode==='choosing'||mode==='modes') syncMusic();
  }
  lastTime=performance.now();
});
window.addEventListener('pagehide',suspend);
window.addEventListener('resize',resize);
window.addEventListener('hashchange',()=>{
  if (!location.hash.startsWith('#c=')) return;
  if (mode==='ready' && !weekly.dialog.open && !relayPanel.dialog.open && !join.dialog.open && !restoreDialog.open && !invite.open && !$('audioSettings').open) return offerRun(true);
  // Opening a second invitation can be a same-document navigation. Give the
  // current run its own checkpoint before the invitation takes over the tab.
  if (mode==='running' || mode==='countdown') suspend();
  location.reload();
});
window.addEventListener('contextmenu',e=>e.preventDefault());
game.tabIndex=-1;

function beginLoading() {
  mode='loading';
  refreshWeekly();
  game.dataset.mode=mode;
  for (const id of ['intro','hud','gameInfo','dialog','report']) $(id).hidden=true;
  accumulated=0;
}
function prepareRun(snapshot=null,relay=null) {
  // Freeze the scene and weekday on Start, before loading its art and music.
  // A retry after midnight may no longer match the previous result screen.
  const planned=snapshot ? null : relay ? relayCourse(relay) : planCourse();
  const day=snapshot?.day ?? planned.duel.day;
  if (relay) {
    selectedRunner=runners.find(r=>r.id===planned.duel.ownerId);
    newRound(planned,false,relay);
  } else if (planned && (state.scene!==planned.duel.scene || state.course.duel?.day!==day ||
      (mode==='over' && planned.id==='custom'))) newRound(planned);
  const source=snapshot?.state ?? state;
  const runner=snapshot?.runner ?? selectedRunner, course=source.course;
  const festival=source.scene==='festival', christmas=source.scene==='christmas';
  const prefix=spritePrefix(runner,source.scene);
  const images=homeImages(runner);
  const complete=()=>snapshot ? restoreReady(snapshot) : startRun(planned,relay);
  const back=snapshot ? cancelRestore : relay ? ()=>{
    if (relay.times.length) saves.clear();
    returnHome();
  } : returnHome;
  if (source.swimmer) {
    if (!snapshot) syncMusic(true);
    return prepare({label:runner.name+' · 准备游泳',images,begin:beginLoading,
      complete,back});
  }
  images.push('heart');
  if (source.board) {
    if (source.relay) images.push('surf-avatar','avatar');
    warmStage(runner);
    if (!snapshot) syncMusic(true);
    if ((snapshot?course.duel?.locked && readChallenge(course.duel.code)?.id:rival?.id)==='ziwei') images.push('ziwei');
    return prepare({label:runner.name+' · 准备滑雪',images:[...images,'heart-empty'],begin:beginLoading,
      complete,back});
  }
  if (christmas && (!available(ziwei) || source.boardGuest)) images.push('ziwei');
  if (prefix!==runner.prefix) images.push(prefix+'avatar');
  if (canMeetHound(source) || source.dogVisit) images.push(...encounterArt);
  if (runner.chase) images.push('chen-jogger','chase-hurt');
  else if (!runner.seal && !runner.diver) images.push(prefix+'jogger');
  if (sealHost(runner) && source.sea && (!available(variants.cy) || source.sealVisit)) images.push('seal-faces');
  if (!isSprint(course)) images.push('heart-empty');
  if (runner.id==='shiwu' && !available(variants.shiwu)) {
    images.push('flight-avatar');
    flightSkyline();
  }
  // A locked visitor needs a portrait in eligible runs, including resumes.
  const guests=visitors(source);
  if (guests.surf && snapshot?.state.guest!=='ziwei') images.push('surf-avatar');
  if (snapshot?.state.ziwei?.joinedAt) images.push('duo-buddy');
  else if (guests.ziwei && snapshot?.state.guest!=='surf') images.push('ziwei','duo-buddy');
  const recorded=snapshot?opponent(course.duel?.code):rival;
  const other=recorded?.runner;
  if (other) {
    // The off-screen marker uses the opponent's portrait even when locked.
    const opponentPrefix=spritePrefix(other,source.scene);
    images.push(opponentPrefix+'avatar',other.seal?'seal-faces':other.diver?'bao-avatar':opponentPrefix+'jogger');
    if (!other.seal && !other.diver && (recorded.lastHit || recorded.trace.stops.some(stop=>stop[2]===1))) {
      images.push(source.sea ? shoreSheet(other,source.scene) :
        other.surf?'surf-sit':other.power?'shore-hurt':other.prefix+'cry');
      if (other.tokyo) images.push('bao-hat','bao-fall');
    }
    if (other.surf && source.sea) images.push('surf-swim');
    if (other.power) images.push(opponentPrefix+'punch');
    if (other.flight) images.push('flight-flight');
    if (other.daydream || other.mermaid) images.push(other.prefix+'think');
    if (other.mermaid && source.sea) images.push('mermaid-swim');
  }
  if (source.scene==='playland') {
    images.push(...parkArt(course));
    if (runner.chase && course.coffee) images.push(milk);
  }
  if (source.scene==='beach') images.push(...juiceArt(course));
  const pickup=pickupKind(source.scene,runner);
  if (!runner.seal && !isDrinkTrack(course)) images.push(pickupSprite(pickup));
  const liftSheet=runner.fortune || pickup==='dumbbell';
  if (liftSheet && !runner.seal && !runner.diver && course.weights!=='none') images.push(runner.prefix+'dumbbell-lift');
  if (runner.power) images.push(prefix+'punch');
  if (runner.flight) images.push('flight-flight');
  if (runner.daydream || runner.mermaid) images.push(runner.prefix+'think');
  if (runner.id==='sophia' && source.scene==='beach' && (source.foundMermaid || !available(variants.sophia)))
    images.push('mermaid-sit');
  if (runner.chase) {
    if (!isWaterScene(source.scene) && source.scene!=='stadium') images.push('taxi',source.scene==='romance'?'coupe-date':'coupe','bus');
  } else if (source.sea) {
    images.push(...seaImages(source,!!snapshot));
    if (runner.surf) images.push('surf-swim','surf-cry');
    else if (!runner.seal && !runner.diver) {
      images.push(shoreSheet(runner,source.scene));
      if (runner.duo && source.scene!=='playland') images.push('duo-urchin');
    }
  } else {
    if (source.scene!=='stadium') images.push('taxi',source.scene==='romance'?'coupe-date':'coupe','bus');
    images.push(...foodFor(runner,course,day).map(kind=>foeArt(source.scene,kind)));
    if (runner.fortune && source.coins) images.push('cy-snacks');
    if (festival) images.push('firecracker');
    if (course.wells || course.id==='endless') {
      if (runner.power) images.push('lid');
      else images.push('well');
      if (runner.tokyo) images.push('bao-hat','bao-fall');
    }
    if (!runner.seal && !runner.diver && (course.hurdles || festival || (course.wells || course.id==='endless') && !runner.power)) {
      images.push(runner.surf?'surf-sit':runner.power?'shore-hurt':runner.prefix+'cry');
    }
    if (course.coffee || course.id==='endless') images.push(source.scene==='romance'?'rose':christmas?'apple':'coffee');
  }
  slot.prepare(runner,images);
  slot.prepare(other,images);
  if (!snapshot) syncMusic(true);
  const scene=openingScene(source.scene,snapshot ? source.meters : 0,course.target===null);
  if (scene) {
    scene.prefetch();
    images.push(...riverTiles(source.scene));
    prefetchImage('ferry');
  }
  prepare({label:runner.name+(snapshot?' · 准备续跑':' · 准备开跑'),images,begin:beginLoading,
    complete,back});
}
async function boot() {
  game.dataset.booted='true';
  resize();
  // A saved custom runner still points at the default runner until sync.
  // Keep the panorama in parallel with portrait decoding for built-ins.
  const restoringSelf=!!selfKind(savedRunner);
  const incoming=challengeCode()!==null || debugParams.has('r');
  const directDog=!incoming && debugMode && debugParams.get('event')==='dog';
  if (!incoming && !directDog && !restoringSelf) openingScene(sceneForToday(selectedRunner,menuCourse(selectedRunner)))?.prefetch();
  if (await slot.sync(()=>true)) {
    if (slot.runner) {
      progress.acquired('self');
      if (savedRunner===slot.runner.id) preferredRunner=selectedRunner=slot.runner;
    }
    rosterControl.updateSelf();
  }
  updateSoundButton();
  start.disabled=choose.disabled=difficulty.disabled=false;
  document.fonts.ready.then(()=>{if (mode==='ready' && state) {layoutChoices();paint();}});
  lastTime=performance.now();
  requestAnimationFrame(frame);
  if (directDog) return openDog(dogWeek.edition,debugParams.get('play')==='1');
  if (incoming) {
    // A deep link is usable before a home round exists. Resolve both the
    // short and full forms first, including a matching resumable challenge.
    beginLoading();
    mode=game.dataset.mode='ready';
    game.classList.add('invited');
    $('loadingScreen').hidden=true;
    offerRun(true);
    if (relayPanel.dialog.open || invite.open || join.dialog.open || restoreDialog.open) return;
  }
  const course=menuCourse(selectedRunner);
  const props=menuProps(sceneForToday(selectedRunner,course),course,selectedRunner);
  if (restoringSelf || incoming) openingScene(props.scene)?.prefetch();
  const images=[...homeImages(selectedRunner),...props.images];
  if (fishPreview) flightSkyline();
  if (mermaidPreview) images.push('home-sophia');
  prepare({label:'准备夜跑',images,begin:beginLoading,complete:()=>{
    homePreview(props);
    refreshCalendar();
    paint();
    const url=new URL(location.href);
    const rosterTarget=url.searchParams.get('roster');
    if (rosterTarget) {
      url.searchParams.delete('roster');
      try {history.replaceState(history.state,'',url);} catch {}
    }
    if (!incoming) offerRun(true);
    if (mermaidPreview && !document.querySelector('dialog[open]')) showMermaidStory(art,tone,motionPreference,mermaidTip);
    else if (fishPreview && !document.querySelector('dialog[open]')) revealFlight(false);
    else if ((rosterTarget || powerPreview) && !document.querySelector('dialog[open]')) {
      openRoster(rosterTarget==='self');
    }
  }});
}
boot();
