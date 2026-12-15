import {presets, advanceRun, refreshPace, addLift, resetCombo, startCourse, fillCourse, paceScale, stopTime, metersPerUnit, liftPoints, comboSteps, comboLimit} from './race.js?v=night7';
import {createModePicker} from './modes.js?v=night7';
import {renderRun} from './summary.js?v=night6';
import {drawRiver,drawTraffic,districtAt,loadRiver} from './scenery.js?v=night6';

const $ = id => document.getElementById(id);
const game = $('game');
const canvas = $('track');
const ctx = canvas.getContext('2d', {alpha: false});
const hearts = [...$('lives').querySelectorAll('img')];
const start = $('start');
const dialog = $('dialog');
const again = $('again');
const pause = $('pause');
const sound = $('sound');
const report = $('report');
const choose = $('choose');
const difficulty = $('difficulty');
const picker = $('picker');
const runnerChoice = $('selectRunner');
for (const {count,multiplier} of comboSteps) {
  const step = document.createElement('div');
  const rate = document.createElement('strong');
  rate.textContent = multiplier+'×';
  step.append(count+' 连击', rate);
  $('comboSteps').append(step);
}
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const art = {};
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const ink = '#281e46';

function readPreference(key, fallback) {
  try { return localStorage.getItem('xiaban:' + key) ?? fallback; }
  catch { return fallback; }
}
function storePreference(key, value) {
  try { localStorage.setItem('xiaban:' + key, String(value)); } catch { /* private tab */ }
}

let best = Number(readPreference('night-best', 0)) || 0;
let selectedMode = presets.find(item => item.id === 'medium');
const modePicker = createModePicker(course => {
  selectedMode={...course};
  returnHome();
},returnHome);
let soundOn = readPreference('sound', 'on') === 'on';
let synth;
function unlockSound() {
  if (!soundOn) return;
  try {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    if (!synth) synth = new Engine();
    if (synth.state === 'suspended') synth.resume().catch(() => {});
  } catch { /* Play remains available when sound is disabled by the browser. */ }
}
function tone(startHz, endHz, duration, delay, type, volume) {
  if (!soundOn || !synth || synth.state !== 'running') return;
  const osc = synth.createOscillator();
  const gain = synth.createGain();
  const t = synth.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(startHz, t);
  osc.frequency.exponentialRampToValueAtTime(endHz, t + duration);
  gain.gain.setValueAtTime(.001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + .012);
  gain.gain.exponentialRampToValueAtTime(.001, t + duration);
  osc.connect(gain);
  gain.connect(synth.destination);
  osc.start(t);
  osc.stop(t + duration + .01);
}
function play(kind) {
  if (!soundOn) return;
  if (kind === 'jump') {
    tone(190, 780, .19, 0, 'square', .045);
    tone(290, 575, .14, .065, 'triangle', .10);
  } else if (kind === 'lift') {
    tone(790, 800, .09, 0, 'square', .035);
    tone(1175, 1500, .14, .06, 'sine', .12);
  } else if (kind === 'coffee' || kind === 'finish') {
    [523,659,784,1047].forEach((f,i) => tone(f,f*1.01,.23,i*.085,'triangle',.15));
  } else if (kind === 'hurt') {
    tone(186, 47, .28, 0, 'sawtooth', .084);
    tone(410, 71, .23, .06, 'square', .04);
  } else if (kind === 'knockout') {
    [410,325,272,200,104].forEach((f,i) => tone(f, f*.86, .21, i*.14, 'square', .065));
    tone(155, 41, .47, .7, 'triangle', .14);
  } else {
    tone(587, 880, .14, 0, 'square', .036);
  }
}

let width, height, unit, stepX, heroX, floorY, pixel, hudSize;
let mode = 'loading';
let state, lastTime = 0, idle = 0;
const lufei = {
  diet: '不吃羊肉、香菜、芹菜和胡萝卜',
  immuneTo: 'skewers',
  reply: '我不吃羊肉'
};
const villains = {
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

const liftDuration = 1.02;
const pickupLines = ['美队也就举8-10个','轻轻松松！','小菜一碟！','我超强！','嘿嘿嘿！','再来一组！'];
const jumpTime = .88;
const jumpPeak = 1.42;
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
  unit = Math.min(height * .218, width * .268, 245);
  heroX = width < height * .82 ? width * .21 : width * .19;
  stepX = width * (width < height * .82 ? .289 : .27);
  floorY = Math.round(height * (width < height * 1.05 ? .765 : .772));
  pixel = Math.max(1, Math.round(unit / 63));
  hudSize = clamp(Math.round(unit * .147), 15, 28);
  if (mode==='ready') layoutChoices();
  if (art.jogger && state) paint();
}

function newRound() {
  state = {
    runner: lufei,
    distance: 0, time: 0, dustIn: 0, lives: 3, lifts: 0, jumps: 0,
    startedAt: new Date(), elapsed: 0, liftStart: 0, liftGroups: 0,
    air: 0, leap: -1, queued: 0, invulnerable: 0, reaction: 0,
    hurt: 0, ko: 0, shake: 0, culprit: '', message: '', messageTime: 0,
    reverse:false, effects:[]
  };
  startCourse(state,selectedMode);
  updateHud();
}

// The labelled targets cover the actual sprites, even after rotating the phone.
function layoutChoices() {
  const wide = width >= height * 1.05;
  const mid = width * (wide ? .59 : .54);
  const spacing = Math.min(unit*.47, width*.13);
  const base = wide ? .72 : Math.min(1.27, height*.232/unit);
  state.weights = [-1,0,1].map(i => ({
    x:(mid + i*spacing - heroX)/stepX, y:base+i*.17, phase:i*2
  }));
  state.foes = [{kind:'skewers', x:(width*(wide ? .81 : .80)-heroX)/stepX}];
  function target(el,x,top,bottom,span) {
    const label = el.firstElementChild;
    const y = Math.round(top-label.offsetHeight-18);
    el.style.left = Math.round(x)+'px';
    el.style.top = y+'px';
    el.style.width = Math.ceil(Math.max(span,label.offsetWidth+4))+'px';
    el.style.height = Math.ceil(bottom-y)+'px';
  }
  target(choose,heroX,floorY-unit*1.045,floorY+6,unit*1.14);
  target(difficulty,mid,floorY-unit*(base+.40),floorY-unit*(base-.43),2*spacing+unit*.50);
}
function homePreview() {
  newRound();
  modeTo('ready');
  layoutChoices();
}

function showModePicker() {
  if (mode !== 'ready') return;
  unlockSound();
  modeTo('modes');
  modePicker.open(selectedMode);
}

function startRun(course) {
  selectedMode = {...course};
  unlockSound();
  accumulated = 0;
  lastTime = performance.now();
  newRound();
  modeTo('running');
  takeOff();
}

function modeTo(value) {
  mode = value;
  game.dataset.mode = value;
  const choosing = value === 'choosing';
  const modal = value === 'paused' || choosing;
  $('intro').hidden = value !== 'ready';
  $('weights').hidden = value === 'ready';
  $('homeLevel').hidden = value !== 'ready';
  if (value === 'ready') {
    $('homeLevel').querySelector('span').textContent = selectedMode.name;
    const label = '选择难度，当前为'+$('targetLabel').textContent;
    difficulty.setAttribute('aria-label',label);
    $('homeLevel').setAttribute('aria-label',label);
  }
  pause.hidden = value !== 'running';
  $('hud').hidden = modal || value === 'over' || value === 'modes';
  $('gameInfo').hidden = value !== 'running';
  $('pauseHome').hidden = value !== 'paused';
  dialog.hidden = !modal;
  report.hidden = value !== 'over';
  if (modal) {
    picker.hidden = !choosing;
    $('dialogTitle').textContent = choosing ? '选择角色' : '中场休息';
    $('comboSteps').hidden = choosing;
    $('quip').textContent = choosing ? state.runner.diet :
      '哑铃基础分 '+liftPoints+'，扣血或 '+comboLimit(state)+' 秒没捡就断连。';
    again.querySelector('span').textContent = choosing ? '确认角色' : '继续夜跑';
    (choosing ? runnerChoice : again).focus({preventScroll:true});
  } else if (value === 'over') {
    renderRun({
      district: districtAt(meters(),state.course.target===null), distance:meters(), best,
      lifts:state.lifts, jumps:state.jumps, score:state.score, topCombo:state.topCombo,
      duration:state.elapsed*paceScale, startedAt:state.startedAt,
      finished:state.finished, course:state.course, calories:state.calories,
      sweets:state.sweets, falls:state.falls,
      comment:state.finished ? '冲线成功！今天的风都没追上你。' : villains[state.culprit].over
    });
    $('retry').focus({preventScroll:true});
  } else {
    game.focus({preventScroll:true});
  }
}
function meters() { return state.meters; }
function km(distance) {
  if (distance===21097.5 || distance===42195) return String(distance/1000);
  return (distance/1000).toFixed(2);
}
function updateProgress() {
  const s = state;
  const infinite = s.course.target === null;
  const current = km(meters());
  const district = districtAt(meters(),infinite);
  if ($('distance').textContent !== current) $('distance').textContent=current;
  if ($('district').textContent !== district) $('district').textContent=district;
  const speedName = ['慢','中','快'][Math.round(s.tier)];
  const hint = s.nextGear ? ' · '+s.nextGear+'s 提速' : '';
  const gear = s.pit > 0
    ? (stopTime-s.pit < respawnAt ? '掉进井里了！' : '坐地哭泣…')
    : speedName+'速'+hint;
  if ($('gear').textContent !== gear) $('gear').textContent=gear;
  $('gear').classList.toggle('recovery', Boolean(s.pit || s.nextGear));
  const streak = s.streak ? s.streak+' 连击' : '';
  if ($('streak').textContent !== streak) $('streak').textContent=streak;
  const combo = s.streak ? s.multiplier+'×' : '';
  if ($('combo').textContent !== combo) $('combo').textContent=combo;
  const score = s.score+' 分';
  if ($('scoreValue').textContent !== score) $('scoreValue').textContent=score;
  $('timeBar').hidden=!s.streak;
  if (s.streak) $('timeBar').firstElementChild.style.transform='scaleX('+s.comboRemaining/s.comboDuration+')';
}

function updateLiftCount() {
  $('liftTotal').textContent = '× ' + state.lifts;
}
function updateHud() {
  updateLiftCount();
  $('recordTotal').textContent = km(best) + ' km';
  const target = state.course.target === null ? '∞' : state.course.target/1000+' km';
  $('targetLabel').textContent = state.course.name+' · '+target;
  updateProgress();
  $('spare').hidden = state.lives <= 3;
  $('spare').textContent = state.lives > 3 ? '+'+(state.lives-3) : '';
  $('lives').setAttribute('aria-label', state.lives + ' 条生命');
  hearts.forEach((heart,i) => {
    const alive = i < state.lives;
    heart.src = alive ? './assets/heart.png' : './assets/heart-empty.png';
    heart.classList.toggle('lost', !alive);
  });
}
function updateSoundButton() {
  sound.querySelector('img').src = soundOn ? './assets/audio.png' : './assets/muted.png';
  sound.setAttribute('aria-pressed', String(soundOn));
  sound.setAttribute('aria-label', soundOn ? '关闭音效' : '打开音效');
}

function takeOff() {
  state.jumps++;
  state.leap = 0;
  state.queued = 0;
  play('jump');
  particles(.05,.03, 7, 'puff');
}
function tap() {
  if (mode === 'loading' || mode === 'dying') return;
  unlockSound();
  if (mode === 'paused') { resume(); return; }
  if (mode === 'choosing') return returnHome();
  if (mode === 'ready' || mode === 'over') return startRun(selectedMode);
  if (mode !== 'running' || state.pit>0) return;
  if (state.leap < 0) {
    takeOff();
  } else if (state.leap > jumpTime - .13) {
    state.queued = .15;
  }
}
function suspend() {
  if (mode !== 'running') return;
  modeTo('paused');
  paint();
}
function resume() {
  if (mode !== 'paused') return;
  unlockSound();
  lastTime = performance.now();
  accumulated = 0;
  modeTo('running');
  play('resume');
}

function particles(x,y,count,kind) {
  if (reduceMotion) return;
  for (let i=0; i<count; i++) {
    const speed = Math.random();
    const life = kind === 'puff' ? .19+speed*.12 : .33+speed*.34;
    state.effects.push({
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
function reward(weight) {
  weight.eaten = true;
  if (weight.coffee) {
    state.lives++;
    state.coffeeCount++;
    say('冰美式 +1 心！',1.1);
    particles(.13,state.air+.8,15,'heart');
    play('coffee');
    updateHud();
    return;
  }
  addLift(state);
  const replying = state.message === state.runner.reply && state.messageTime > 0;
  // A group of pickups extends the press instead of restarting it three times.
  if (state.reaction < .25) {
    state.liftStart = state.time;
    const phrase = pickupLines[state.liftGroups % pickupLines.length];
    state.liftGroups++;
    if (!replying) say(phrase, liftDuration);
  } else if (!replying) {
    state.messageTime = liftDuration;
  }
  state.reaction = liftDuration;
  state.hurt = 0;
  particles(.28, state.air+.82, 10, 'star');
  const counter = $('weights');
  counter.classList.remove('pop');
  void counter.offsetWidth;
  counter.classList.add('pop');
  updateLiftCount();
  play('lift');
}
function encounter(foe) {
  foe.passed = true;
  if (foe.kind === state.runner.immuneTo) {
    say(state.runner.reply, 1.2);
    return;
  }
  if (state.invulnerable > 0) return;
  state.lives--;
  resetCombo(state);
  const hit= villains[foe.kind];
  state.sweets += hit.sugar || 0;
  if (foe.kind === 'well') {
    state.falls++;
    // In local track coordinates +x is always forwards, even on the return leg.
    state.fall = {hole:foe.x, start:state.distance, air:state.air};
    state.leap = -1;
    state.queued = 0;
    state.air = 0;
  }
  state.culprit = foe.kind;
  state.reaction = 0;
  state.hurt = .75;
  state.shake = .22;
  particles(.13, state.air+.64, 12, 'hit');
  updateHud();
  if (state.lives > 0) {
    state.invulnerable = gracePeriod;
    if (foe.kind === 'well') {
      state.pit = stopTime;
      state.recovery = 0;
      state.messageTime=0;
      tone(610,60,sinkTime,0,'triangle',.16);
    } else {
      say(hit.pain + (hit.sugar ? ' −'+hit.sugar+'千卡' : ''), .95);
    }
    play('hurt');
  } else {
    state.messageTime = 0;
    state.elapsed = state.time;
    state.ko = 0;
    modeTo('dying');
    best = Math.max(best, meters());
    storePreference('night-best', best);
    updateHud();
    play('knockout');
  }
}
function finishRun() {
  state.elapsed=state.time;
  best=Math.max(best,meters());
  storePreference('night-best',best);
  updateHud();
  modeTo('over');
  play('finish');
}

function update(dt) {
  const s = state;
  for (const key of ['hurt','reaction','messageTime','invulnerable','shake','queued']) {
    s[key] = Math.max(0,s[key]-dt);
  }
  if (s.streak) {
    s.comboRemaining = Math.max(0,s.comboRemaining-dt);
    if (s.comboRemaining<1e-7) resetCombo(s);
  }
  s.effects.forEach(p => {
    p.age += dt;
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    if (p.kind !== 'puff') p.dy -= dt * 7.2;
  });
  s.effects = s.effects.filter(p => p.age < p.life);
  if (mode === 'dying') {
    s.ko += dt;
    if (s.ko >= 1.47) modeTo('over');
    return;
  }
  if (s.pit>0) {
    s.time += dt;
    const previous = stopTime-s.pit;
    s.pit=Math.max(0,s.pit-dt);
    const elapsed = stopTime-s.pit;
    if (previous<respawnAt && elapsed>=respawnAt) {
      say('呜呜…谁翻的井盖！',s.pit);
      tone(440,880,.15,0,'triangle',.14);
    }
    // Recenter on the safe side of the hole. This camera travel grants no
    // meters, scores or calories, and the 10-second recovery starts afterward.
    const u = clamp((elapsed-panStart)/(stopTime-panStart),0,1);
    s.distance = s.fall.start + (landingPoint()-s.fall.start)*u*u*(3-2*u);
    if (s.pit<1e-7) {
      s.pit=0;
      s.skipped = s.distance-s.meters/metersPerUnit;
      s.fall=null;
      refreshPace(s);
      s.invulnerable=gracePeriod;
      s.hurt=0;
      s.messageTime=0;
    }
    return;
  }
  advanceRun(s,dt);
  s.reverse = s.course.target === null && Math.floor(s.meters/50000)%2===1;
  if (s.finished) return finishRun();
  if (s.leap >= 0) {
    s.leap += dt;
    const phase = Math.min(1, s.leap / jumpTime);
    s.air = 4*jumpPeak*phase*(1-phase);
    if (phase >= 1) {
      s.leap = -1;
      particles(.04,.01,5,'puff');
      if (s.queued > 0) takeOff();
    }
  } else {
    s.dustIn -= dt;
    if (s.dustIn <= 0) {
      particles(-.15,.045,1,'puff');
      s.dustIn = .065;
    }
  }
  fillCourse(s);
  for (const weight of s.weights) {
    const dx = (weight.x - s.distance)*stepX / unit;
    if (!weight.eaten && Math.abs(dx-.09) <= .36 && Math.abs(weight.y - s.air-.49) <= .56) reward(weight);
  }
  for (const foe of s.foes) {
    const dx = (foe.x - s.distance)*stepX / unit;
    const size = villains[foe.kind].size;
    const overlapX = Math.abs(dx-.06) < (foe.kind==='well' ? .18 : .17+size*.34);
    const overlapY = foe.air ? s.air>.34 : s.air<size*.80;
    if (!foe.passed && overlapX && overlapY) encounter(foe);
  }
  s.weights = s.weights.filter(t=>!t.eaten && t.x > s.distance-1.7);
  s.foes = s.foes.filter(o=>o.x > s.distance-1.7);
}

function drawTile(img,y,h,shift) {
  const w = Math.max(1,Math.round(img.width*h/img.height));
  const offset = Math.floor(shift % w);
  for (let x=-offset; x<width; x+=w) ctx.drawImage(img,x,y,w,h);
}
function sparkle(x,y,size,color) {
  const r = Math.max(1,Math.round(size / 6));
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x-r), Math.round(y-3*r),2*r,r*6);
  ctx.fillRect(Math.round(x-3*r), Math.round(y-r),r*6,r*2);
  ctx.fillRect(Math.round(x-2*r), Math.round(y-2*r),r*4,r*4);
}
function landscape(t,scroll) {
  drawRiver(ctx,art.ferry,width,floorY+1,idle+state.time,meters(),unit,state.course.target===null);
  for (let i=0; i<11; i++) {
    const phase = Math.sin(t*2.3+i*1.352);
    if (phase>.49) {
      const px=width*((i*37+16)%97)/100;
      const py=height*((i*19+23)%42+6)/100;
      sparkle(px,py,phase*unit*.065,'#fff9b7');
    }
  }
  const railH = Math.round(Math.min(unit*.60, height*.11));
  const groundH = height-floorY;
  if (state.reverse) {
    ctx.translate(width,0);
    ctx.scale(-1,1);
  }
  drawTile(art.embankment, floorY-railH+1,railH,scroll*unit*.68);
  drawTile(art.track, floorY,groundH,scroll*stepX);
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
  const font = hudSize;
  ctx.font = font+'px Arcade, sans-serif';
  ctx.textBaseline='middle';
  ctx.textAlign='center';
  const pad = Math.round(font*.57);
  const w = Math.ceil(ctx.measureText(label).width) + 2*pad;
  const h = Math.ceil(font*1.86);
  const p = Math.max(2, Math.round(font/7));
  const x0 = Math.round(clamp(x-w*.5, 8, width-w-8));
  const y0 = Math.round(y-h);
  const fill = kind==='pain'?'#ff8b90':'#fff9e6';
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
}
function drawFinish() {
  if (state.course.target===null || mode==='ready') return;
  const x=heroX+(state.course.target-state.meters)*stepX/metersPerUnit;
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
function drawFoes(t, foreground) {
  for (const foe of state.foes) {
    // Let harmless food pass visibly in front of the runner, even at full overlap.
    if ((foe.kind === state.runner.immuneTo) !== foreground) continue;
    const x = Math.round(heroX + (foe.x-state.distance)*stepX);
    const size = Math.round(unit * villains[foe.kind].size);
    if (x < -size || x > width+size) continue;
    if (foe.kind === 'well') {
      ctx.drawImage(art.well,Math.round(x-size/2),Math.round(floorY-size*62/80),size,size);
      continue;
    }
    const index = Math.floor(t*9)%4;
    const altitude = foe.air ? Math.round(unit*(1.31+.055*Math.sin(t*5))) : 0;
    const y = floorY - size + pixel*2 + (index%2 ? pixel : 0)-altitude;
    if (!foe.air) shadow(x,size*.48);
    ctx.drawImage(art[foe.kind],index*64,0,64,64,Math.round(x-size/2),y,size,size);
    if (mode==='ready') speech(villains[foe.kind].line, x, y - Math.max(11, pixel*5));
    if (!foe.air && mode==='running' && x > width*.77 && x+size*.75<width && !state.messageTime) {
      speech(villains[foe.kind].line,x,y-Math.max(11,pixel*5));
    }
  }
}
function drawWeights(t) {
  for (const weight of state.weights) {
    const size = Math.round(unit*(weight.coffee ? .58 : .385));
    const x = Math.round(heroX + (weight.x-state.distance)*stepX);
    if (x < -size || x > width+size) continue;
    const wave = Math.sin(4*t + weight.phase);
    const y = Math.round(floorY-unit*weight.y+wave*unit*.028);
    const halo=ctx.createRadialGradient(x,y,1,x,y,size*.94);
    halo.addColorStop(0,weight.coffee ? '#fffed5' : '#a1fff3eb');
    halo.addColorStop(.5,'#25f8fb4a');
    halo.addColorStop(1,'#45e1fc00');
    ctx.fillStyle=halo;
    ctx.fillRect(x-size,y-size,size*2,size*2);
    if (weight.coffee) {
      ctx.save();
      ctx.shadowColor='#66ffd3';
      ctx.shadowBlur=12+4*wave;
      ctx.drawImage(art.coffee,x-size*.5,y-size*.5,size,size);
      ctx.restore();
      const heartSize=Math.round(unit*(.22+wave*.015));
      ctx.drawImage(art.heart,x-heartSize/2,y-size*.82,heartSize,heartSize);
      for (let i=0;i<5;i++) {
        const angle=t*3+i*Math.PI*.4;
        sparkle(x+Math.cos(angle)*size*.54,y+Math.sin(angle)*size*.54,size*.1,'#a5ffcc');
      }
    } else {
      ctx.drawImage(art.dumbbell,x-size*.5,y-size*.5,size,size);
    }
    sparkle(x+size*.39,y-size*.23,size*(.18+.06*wave),'#fffa9d');
    if (wave>0) sparkle(x-size*.34,y+size*.32,size*.10,'#fffbd4');
  }
}
function landingPoint() {
  return state.fall.hole + 1.16*unit/stepX;
}
function drawFall(elapsed) {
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
    ctx.drawImage(art.jogger,192,528,192,176,Math.round(x-w*.5),
      Math.round(floorY-h*168/176+unit*drop),w,h);
    ctx.restore();
    return;
  }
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
  ctx.drawImage(art.cry,col*192,0,192,176,Math.round(x-w*.5),
    Math.round(y-h*168/176+pixel*2),w,h);
  speech(s.message,x,y-unit*1.09,'pain');
}
function drawHero(t) {
  const s = state;
  if (s.fall) return drawFall(s.pit ? stopTime-s.pit : s.ko);
  const dying = mode==='dying' || mode==='over';
  let row = s.hurt>0?2:s.reaction>0?1:0;
  let col = Math.floor(t*(mode==='ready'?10:12+s.velocity))%8;
  const air = s.air * unit;
  let x = heroX;
  let y = floorY - air;
  if (s.leap>=0) col = s.leap<.32?8:s.leap<.55?9:10;
  if (dying) {
    row = 3;
    col = Math.min(5,Math.floor(s.ko*8.5));
    const phase = Math.min(1,s.ko/.57);
    y = floorY-air*(1-phase)-Math.sin(phase*Math.PI)*unit*.32;
    x -= unit*.085*phase;
  }
  shadow(x,unit*(dying ? .48 : .35-.08*s.air));
  const h = Math.round(unit*176/160);
  const w = Math.round(h*192/176);
  const blinking = s.invulnerable > 0 && Math.floor(s.invulnerable*10)%2===0;
  ctx.globalAlpha = blinking ? .30 : 1;
  const lifting = s.reaction>0 && !dying;
  if (lifting) {
    const scale = unit/160;
    const elapsed = s.time - s.liftStart;
    let stage = 3;
    if (elapsed < .24) stage = Math.floor(elapsed/.08);
    else if (s.reaction < .22) stage = Math.floor(s.reaction/.075);
    else if (s.reaction < .5 && s.reaction > .38) stage = 2;
    ctx.drawImage(art['dumbbell-lift'],col*256,stage*240,256,240,Math.round(x-128*scale),
      Math.round(y-232*scale+pixel*2),Math.round(256*scale),Math.round(240*scale));
  } else {
    ctx.drawImage(art.jogger,col*192,row*176,192,176,Math.round(x-w/2),
      Math.round(y-h*168/176+pixel*2),w,h);
  }
  ctx.globalAlpha = 1;
  if (s.messageTime>0 && !dying) {
    const bubbleY = y - unit*(lifting ? 1.56 : 1.105);
    if (bubbleY > hudSize*2.4 + unit*.56) {
      speech(s.message,x+unit*.07,bubbleY,s.hurt>0?'pain':'note');
    }
  }
  if (mode==='ready') {
    ctx.fillStyle='#fff5db';
    for (let i=0;i<5;i++) {
      const cycle=(i*.21+t*2)%1;
      const sz=Math.ceil((1-cycle)*3)*pixel;
      ctx.fillRect(Math.round(heroX-unit*(.23+cycle*.4)),Math.round(floorY-unit*(.06+cycle*.1)),sz*2,sz);
    }
  }
}
function paint() {
  const s = state;
  const t = mode==='ready' ? idle : s.time;
  ctx.save();
  if (s.shake && !reduceMotion) {
    const jolt=s.shake*unit*.18;
    ctx.translate(Math.cos(s.time*117)*jolt,Math.sin(s.time*161)*jolt);
  }
  landscape(t, s.distance);
  drawFinish();
  drawWeights(t);
  drawFoes(t, false);
  drawHero(t);
  drawFoes(t, true);

  for (const p of s.effects) {
    const x = heroX+p.x*unit;
    const y = floorY-p.y*unit;
    const remaining = 1-p.age/p.life;
    const size = Math.round(p.size*unit*remaining);
    ctx.globalAlpha = remaining;
    if (p.kind==='puff') {
      ctx.fillStyle='#fff4ce';
      ctx.fillRect(Math.round(x),Math.round(y),size*2,size);
    } else {
      sparkle(x,y,Math.max(2,size*1.5),p.kind==='hit'?'#ff5379':'#fff973');
    }
  }
  ctx.restore();
  if ((mode==='running' || mode==='paused') && !s.pit) {
    drawTraffic(ctx,art,width,floorY,unit,t);
  }
}

function frame(now) {
  const dt = Math.min(.075, (now-lastTime)/1000);
  lastTime = now;
  if (mode==='ready') idle += dt;
  if (mode==='running' || mode==='dying') {
    accumulated += dt;
    while (accumulated >= fixedStep && mode !== 'over') {
      update(fixedStep);
      accumulated -= fixedStep;
    }
  }
  if (mode==='running') updateProgress();
  if (mode==='ready' || mode==='running' || mode==='dying') paint();
  requestAnimationFrame(frame);
}

sound.addEventListener('click', () => {
  soundOn = !soundOn;
  storePreference('sound',soundOn?'on':'off');
  updateSoundButton();
  if (soundOn) { unlockSound(); play('resume'); }
});
function returnHome() {
  homePreview();
  paint();
}
pause.addEventListener('click',suspend);
$('pauseHome').addEventListener('click',returnHome);
choose.addEventListener('click',() => {
  unlockSound();
  play('menu');
  modeTo('choosing');
});
runnerChoice.addEventListener('click',() => {
  play('menu');
  returnHome();
});
dialog.addEventListener('click',event => {
  if (event.target === dialog && mode === 'choosing') returnHome();
});
$('retry').addEventListener('click',tap);
$('home').addEventListener('click',returnHome);
again.addEventListener('click',tap);
difficulty.addEventListener('click',showModePicker);
$('homeLevel').addEventListener('click',showModePicker);
start.addEventListener('click',tap);
game.addEventListener('pointerdown',event => {
  if (mode!=='running' || event.button !== 0 || !event.isPrimary || event.target.closest('button') || !dialog.hidden || !report.hidden) return;
  event.preventDefault();
  tap();
});
window.addEventListener('keydown',event => {
  if (event.repeat || mode==='modes') return;
  if (['Escape','KeyP'].includes(event.code)) {
    if (mode==='running') suspend();
    else if (mode==='paused') resume();
    else if (mode==='choosing' || mode==='over') returnHome();
  }
  if (['Space','ArrowUp','Enter'].includes(event.code)) {
    if (event.target.closest('button') && event.code!=='ArrowUp') return;
    event.preventDefault();
    tap();
  }
});
document.addEventListener('visibilitychange',() => {
  if (document.hidden) suspend();
  lastTime=performance.now();
});
window.addEventListener('pagehide',suspend);
window.addEventListener('resize',resize);
window.addEventListener('contextmenu',e=>e.preventDefault());
game.tabIndex=-1;

async function boot() {
  const required = ['jogger','dumbbell-lift','coffee','heart','cry',...Object.keys(villains),'dumbbell','track','embankment','ferry','taxi','coupe'];
  const sheetLoads = required.map(async name => {
    const img=new Image();
    img.src='./assets/'+name+'.png';
    await img.decode();
    art[name]=img;
  });
  await Promise.all([loadRiver(), ...sheetLoads]);
  updateSoundButton();
  resize();
  homePreview();
  start.disabled=false;
  choose.disabled=false;
  difficulty.disabled=false;
  document.fonts.ready.then(()=>{if (mode==='ready') layoutChoices();});
  start.querySelector('span').textContent='开始夜跑';
  lastTime=performance.now();
  requestAnimationFrame(frame);
}
boot().catch(() => {
  start.querySelector('span').textContent='点此重新加载';
  start.disabled=false;
  start.addEventListener('click',()=>location.reload(),{once:true});
});
