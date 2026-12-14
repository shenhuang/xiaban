const $ = id => document.getElementById(id);
const game = $('game');
const canvas = $('track');
const ctx = canvas.getContext('2d', {alpha: false});
const hearts = [...$('lives').children];
const start = $('start');
const dialog = $('dialog');
const again = $('again');
const pause = $('pause');
const sound = $('sound');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const art = {};
const choices = list => list[Math.floor(Math.random() * list.length)];
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const ink = '#281e46';

function readPreference(key, fallback) {
  try { return localStorage.getItem('xiaban:' + key) ?? fallback; }
  catch { return fallback; }
}
function storePreference(key, value) {
  try { localStorage.setItem('xiaban:' + key, String(value)); } catch { /* private tab */ }
}

let best = Number(readPreference('best', 0)) || 0;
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
  } else if (kind === 'tea') {
    tone(790, 800, .09, 0, 'square', .035);
    tone(1175, 1500, .14, .06, 'sine', .12);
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
const villains = {
  calendar: {size: .61, line: '就开五分钟！', pain: '被拉进会了！', over: '会开完了，地铁也没了。'},
  laptop: {size: .63, line: '线上炸了！', pain: '又出 BUG！', over: '修好了，天也亮了。'},
  folder: {size: .59, line: '需求改了！', pain: '再改亿版！', over: '最终版_真的最终版_8'}
};
const jumpTime = .88;
const jumpPeak = 1.42;
const gracePeriod = 2.15;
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
  if (art.runner && state) paint();
}

function newRound() {
  state = {
    distance: 0, time: 0, velocity: 3.24, lives: 3, cups: 0,
    air: 0, leap: -1, queued: 0, invulnerable: 0, reaction: 0,
    hurt: 0, ko: 0, shake: 0, culprit: '', message: '', messageTime: 0,
    foes: [{kind:'calendar', x: 1.86}], teas: [], effects: [],
    lastFoe: 1.86, nextType: 1, dustIn: 0
  };
  for (const [x, y] of [[.66,1.08],[1.09,1.37],[1.52,1.48]]) {
    state.teas.push({x, y, phase:x*5});
  }
  updateHud();
}
function modeTo(value) {
  mode = value;
  game.dataset.mode = value;
  start.hidden = value !== 'ready';
  $('intro').hidden = value !== 'ready';
  pause.hidden = value !== 'running';
  dialog.hidden = value !== 'paused' && value !== 'over';
  if (!dialog.hidden) {
    const lost = mode === 'over';
    $('dialogTitle').textContent = lost ? '下班失败！' : '摸鱼中…';
    $('quip').textContent = lost ? villains[state.culprit].over : '老板以为你在忙。';
    $('result').hidden = !lost;
    $('finalMeters').textContent = meters() + ' m';
    $('finalTea').textContent = state.cups + ' 杯';
    again.querySelector('span').textContent = lost ? '再逃一次' : '继续跑路';
    again.setAttribute('aria-label', again.textContent);
  }
  if (value === 'running') game.focus({preventScroll:true});
}
function meters() { return Math.floor(state.distance * 3); }
function updateHud() {
  $('teaTotal').textContent = '× ' + state.cups;
  $('recordTotal').textContent = best + ' m';
  $('distance').textContent = meters();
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
  state.leap = 0;
  state.queued = 0;
  play('jump');
  particles(.05,.03, 7, 'puff');
}
function tap() {
  if (mode === 'loading' || mode === 'dying') return;
  unlockSound();
  if (mode === 'paused') { resume(); return; }
  if (mode === 'ready' || mode === 'over') {
    newRound();
    modeTo('running');
    takeOff();
  } else if (state.leap < 0) {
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
function reward(tea) {
  tea.eaten = true;
  state.cups++;
  state.reaction = .85;
  state.hurt = 0;
  particles(.28, state.air+.57, 10, 'star');
  say(state.cups%5 === 0 ? '珍珠超标！' : choices(['真香！','吨吨吨！','嘻嘻！','芋泥加倍！','满糖！']), .64);
  $('cups').classList.remove('pop');
  void $('cups').offsetWidth;
  $('cups').classList.add('pop');
  $('teaTotal').textContent = '× ' + state.cups;
  play('tea');
}
function damage(foe) {
  foe.passed = true;
  if (state.invulnerable > 0) return;
  state.lives--;
  state.culprit = foe.kind;
  state.reaction = 0;
  state.hurt = .75;
  state.shake = .22;
  particles(.13, state.air+.64, 12, 'hit');
  updateHud();
  if (state.lives > 0) {
    state.invulnerable = gracePeriod;
    say(villains[foe.kind].pain, .8);
    play('hurt');
  } else {
    state.messageTime = 0;
    state.ko = 0;
    modeTo('dying');
    best = Math.max(best, meters());
    storePreference('best', best);
    updateHud();
    play('knockout');
  }
}
function fillRoad() {
  while (state.lastFoe < state.distance + 5) {
    const types = ['calendar','laptop','folder'];
    const kind = types[state.nextType];
    state.nextType = (state.nextType + 1 + (Math.random() < .4 ? 1 : 0)) % types.length;
    const delay = 1.55 - Math.min(.38, state.time * .005) + Math.random()*.44;
    const x = state.lastFoe + delay * state.velocity;
    state.foes.push({x,kind});
    const arc = Math.random() < .66;
    const base = arc ? x - .42 : (state.lastFoe+x) / 2 - .33;
    const path = arc ? [1.38,1.64,1.46] : [.44,.46,.45];
    for (const [i,y] of path.entries()) {
      state.teas.push({x:base+i*.39, y, phase:i*1.2});
    }
    state.lastFoe = x;
  }
}
function update(dt) {
  const s = state;
  s.time += dt;
  for (const key of ['hurt','reaction','messageTime','invulnerable','shake','queued']) {
    s[key] = Math.max(0,s[key]-dt);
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
  s.velocity = 3.24 + Math.min(.95, s.time * .023);
  const previous = meters();
  s.distance += s.velocity * dt;
  if (meters() !== previous) $('distance').textContent = meters();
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
  fillRoad();
  for (const tea of s.teas) {
    const dx = (tea.x - s.distance)*stepX / unit;
    if (!tea.eaten && Math.abs(dx-.09) <= .36 && Math.abs(tea.y - s.air-.49) <= .56) reward(tea);
  }
  for (const foe of s.foes) {
    const dx = (foe.x - s.distance)*stepX / unit;
    const size = villains[foe.kind].size;
    if (!foe.passed && Math.abs(dx-.06) < .17+size*.34 && s.air < size*.80) damage(foe);
  }
  s.teas = s.teas.filter(t=>!t.eaten && t.x > s.distance-1.7);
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
  const bg = width/height < .92 ? art.sky : art.sunset;
  // Keep the horizon low while allowing extra sky to crop on wide screens.
  const bgHeight = Math.round(Math.max(floorY + unit*.07, width * bg.height / bg.width));
  const bgWidth = Math.round(Math.max(width + unit*.08,bgHeight * bg.width / bg.height));
  const y = Math.round(floorY - bgHeight + Math.max(0,bgHeight-floorY)*.25);
  const drift = Math.min(bgWidth-width, unit*.62);
  const x = Math.round((width-bgWidth)/2 + drift*.45*Math.sin(scroll*.028));
  ctx.drawImage(bg,x,y,bgWidth,bgHeight);
  // Distant birds in very short, uneven pixel strokes.
  for (let i=0; i<5; i++) {
    const progress = (i*.035+.04+t*.017) % 1.25;
    const bx = Math.round((progress-.11)*width);
    const by = Math.round(height*(.39+.025*Math.sin(i*1.74)) + Math.cos(t*1.5+i)*pixel*2);
    const flap = Math.sin(t*6+i)>0 ? -2 : 1;
    ctx.fillStyle = '#43386b';
    ctx.fillRect(bx,by,3*pixel,pixel);
    ctx.fillRect(bx-2*pixel,by+Math.sign(flap)*pixel,2*pixel,pixel);
    ctx.fillRect(bx+3*pixel,by+Math.sign(flap)*pixel,2*pixel,pixel);
  }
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
  drawTile(art.rail, floorY-railH+1,railH,scroll*unit*.68);
  drawTile(art.road, floorY,groundH,scroll*stepX);
}
function shadow(x,half) {
  ctx.fillStyle='#2e163c74';
  const y=floorY+pixel*1.9;
  ctx.fillRect(Math.round(x-half),Math.floor(y),Math.round(2*half),3*pixel);
  ctx.fillRect(Math.round(x-half*.79),Math.floor(y-pixel),Math.round(1.58*half),5*pixel);
}
function speech(label,x,y,kind='note') {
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
}
function drawFoes(t) {
  for (const foe of state.foes) {
    const x = Math.round(heroX + (foe.x-state.distance)*stepX);
    const size = Math.round(unit * villains[foe.kind].size);
    if (x < -size || x > width+size) continue;
    const index = Math.floor(t*9)%4;
    const y = floorY - size + pixel*2 + (index%2 ? pixel : 0);
    shadow(x,size*.48);
    ctx.drawImage(art[foe.kind],index*64,0,64,64,Math.round(x-size/2),y,size,size);
    if (mode==='ready') speech('就开5分钟！', x, y - Math.max(11, pixel*5));
    if (mode==='running' && x > width*.77 && x+size*.75<width && !state.messageTime) {
      speech(villains[foe.kind].line,x,y-Math.max(11,pixel*5));
    }
  }
}
function drawDrinks(t) {
  for (const tea of state.teas) {
    const size = Math.round(unit*.33);
    const x = Math.round(heroX + (tea.x-state.distance)*stepX);
    if (x < -size || x > width+size) continue;
    const wave = Math.sin(4*t + tea.phase);
    const y = Math.round(floorY-unit*tea.y+wave*unit*.028);
    const halo=ctx.createRadialGradient(x,y,1,x,y,size*.94);
    halo.addColorStop(0,'#fff092ed');
    halo.addColorStop(.5,'#ffb74050');
    halo.addColorStop(1,'#ffc02800');
    ctx.fillStyle=halo;
    ctx.fillRect(x-size,y-size,size*2,size*2);
    ctx.drawImage(art.tea,x-size*.5,y-size*.5,size,size);
    sparkle(x+size*.39,y-size*.23,size*(.18+.06*wave),'#fffa9d');
    if (wave>0) sparkle(x-size*.34,y+size*.32,size*.10,'#fffbd4');
  }
}
function drawHero(t) {
  const s = state;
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
  ctx.drawImage(art.runner,col*192,row*176,192,176,Math.round(x-w/2),
    Math.round(y-h*168/176+pixel*2),w,h);
  ctx.globalAlpha = 1;
  if (s.messageTime>0 && !dying) {
    speech(s.message,x+unit*.07,y-unit*1.105,s.hurt>0?'pain':'note');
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
  drawDrinks(t);
  drawFoes(t);
  drawHero(t);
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
  if (mode !== 'paused' && mode !== 'over') paint();
  requestAnimationFrame(frame);
}

sound.addEventListener('click', () => {
  soundOn = !soundOn;
  storePreference('sound',soundOn?'on':'off');
  updateSoundButton();
  if (soundOn) { unlockSound(); play('resume'); }
});
pause.addEventListener('click',suspend);
again.addEventListener('click',tap);
start.addEventListener('click',tap);
game.addEventListener('pointerdown',event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button') || !dialog.hidden) return;
  event.preventDefault();
  tap();
});
window.addEventListener('keydown',event => {
  if (event.repeat) return;
  if (['Escape','KeyP'].includes(event.code)) {
    if (mode==='running') suspend();
    else if (mode==='paused') resume();
  }
  if (['Space','ArrowUp','Enter'].includes(event.code)) {
    if (event.target.closest('button') && event.code==='Enter') return;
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
  const required = ['runner','calendar','laptop','folder','tea','road','rail','sky','sunset'];
  await Promise.all(required.map(async name => {
    const img=new Image();
    img.src='./assets/'+name+(['sunset','sky'].includes(name)?'.webp':'.png');
    await img.decode();
    art[name]=img;
  }));
  updateSoundButton();
  resize();
  newRound();
  modeTo('ready');
  start.disabled=false;
  start.querySelector('span').textContent='点击屏幕跳跃';
  lastTime=performance.now();
  requestAnimationFrame(frame);
}
boot().catch(() => {
  start.querySelector('span').textContent='点此重新加载';
  start.disabled=false;
  start.addEventListener('click',()=>location.reload(),{once:true});
});
