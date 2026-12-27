import {spriteUrl} from './assets.js?v=night75';
import {pickerBack} from './picker-header.js?v=night71';

// A silent preview on its own clock. Leave the run, random stream and
// sleeping dog encounter untouched when the player watches the banner.
function mascot(button,dialog) {
  const canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d');
  const icon=dialog.querySelector('canvas');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const art={};
  let timer,frame=0;
  function sprite(key) {
    if (!art[key]) {
      const image=art[key]=new Image();
      image.fetchPriority='low';
      if (key==='hound-rest') {
        image.onload=()=>{
          // The list can open before the first frame or midway through a chase.
          if (dialog.isConnected) icon.getContext('2d').drawImage(image,348,0,116,76,18,4,116,76);
          if (!button.hidden) draw();
        };
        image.onerror=()=>{canvas.hidden=icon.hidden=true;};
      }
      image.src=spriteUrl(key);
    }
    return art[key].naturalWidth && art[key];
  }
  function draw() {
    const rest=sprite('hound-rest');
    if (!rest) return;
    const t=motion.matches?0:frame%108;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=false;
    if (t>=68) {
      const runner=sprite('home-chen'),dog=sprite('hound');
      if (t>=76 && runner && dog) {
        const x=10+(t-76)*5;
        ctx.drawImage(runner,t%8*192,0,192,176,x-45,0,90,83);
        ctx.drawImage(dog,t%12*116,76*3,116,76,x-109,29,80,52);
        ctx.fillStyle='#80efff';
        ctx.fillRect(x-33-t%4*3,16-t%4*2,6,5);
        return;
      }
    }
    const yawn=t>=35 && t<46;
    // Pivot only the tail. Keep the paws on the same baseline.
    ctx.save();
    ctx.translate(42,33);
    ctx.rotate(yawn?-.4:Math.sin(t*Math.PI/4)*.47);
    ctx.drawImage(rest,348,0,27,40,-24,-29,27,40);
    ctx.restore();
    ctx.drawImage(rest,(yawn?4:3)*116+22,0,94,76,40,4,94,76);
    if (yawn) {
      ctx.fillStyle='#241c3a';
      ctx.fillRect(102,25,11,6);
      ctx.fillStyle='#ffbd63';
      ctx.fillRect(103,29,8,2);
      ctx.fillStyle='#80efff';
      ctx.fillRect(128,49+(t-35)*3,4,6);
    }
  }
  function update() {
    clearTimeout(timer);
    if (button.hidden || document.hidden || document.querySelector('dialog[open]')) return;
    if (motion.matches) frame=0;
    draw();
    if (!motion.matches && !canvas.hidden) {
      frame++;
      timer=setTimeout(update,83);
    }
  }
  motion.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  document.addEventListener('close',update,true);
  return update;
}

export function createWeeklyUI({debug,onPick}) {
  const game=document.getElementById('game'),button=document.getElementById('weeklyOpen');
  const dialog=document.createElement('dialog');
  dialog.id='weeklyList';
  dialog.setAttribute('aria-labelledby','weeklyTitle');
  dialog.innerHTML=`<div class="choicePanel">
    <header><h2 id="weeklyTitle">每周整活</h2><small class="pickerHint">DEBUG</small></header>
    <button type="button" id="weeklyDog"><canvas width="152" height="84" aria-hidden="true"></canvas>
      <span>今天我当狗<small></small></span></button>
  </div>`;
  const dog=dialog.querySelector('#weeklyDog');
  function close(){dialog.close();}
  pickerBack(dialog.querySelector('h2'),'weeklyBack',close);
  dog.onclick=()=>{close();onPick('dog');};
  const update=mascot(button,dialog);
  if (debug) document.body.append(dialog);
  let current;
  function refresh(event,remaining,available=true) {
    current=event;
    const visible=available && (debug || !!event);
    game.classList.toggle('weeklyActive',visible);
    button.hidden=!visible;
    if (visible) {
      button.querySelector('b').textContent=debug?'每周整活':'本周整活';
      button.querySelector('time').textContent=debug?'DEBUG':remaining;
      button.querySelector('strong').textContent=debug?'选择活动':event.name;
      button.setAttribute('aria-label',debug?'每周整活 · DEBUG，选择活动':'本周整活 · '+event.name+'，'+remaining);
      dog.querySelector('small').textContent=event?.id==='dog'?'本周活动':'自由试玩';
    }
    update();
  }
  function open() {
    if (button.hidden || dialog.open) return;
    if (!debug) return onPick(current.id);
    dialog.showModal();
    dog.focus({preventScroll:true});
  }
  button.onclick=open;
  return {button,dialog,refresh,open,close};
}
