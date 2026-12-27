import {newHound,stepHound,pressHound,releaseHound,cancelHound,houndLimit} from './hound-game.js?v=night126';
import {drawHoundGame,drawHoundDemo,houndLessons,houndPrompt} from './hound-art.js?v=night126';
import {dogPractice,weeklyBest,timeLeft} from './weekly.js?v=night126';

const step=1/120,clip=5;
const seconds=t=>(Math.round(t*100)/100).toFixed(2);
export function createHoundPage({art,saves,debug,motion,exit,allowed,audio,cue,enable,sound,toggle}) {
  const dialog=document.createElement('dialog');
  dialog.id='dogGame';
  dialog.setAttribute('aria-label','今天我当狗');
  dialog.innerHTML=`
    <canvas id="dogPlay" tabindex="-1" aria-label="今天我当狗。轻点跳，按住蓄力，出现松手提示时松开飞扑。也可用空格操作。"></canvas>
    <div id="dogHud" hidden>
      <span>追小陈</span>
      <div role="timer" aria-label="追逐用时"><span id="dogTime"></span><small> / ${houndLimit} 秒</small></div>
      <div>
        <button type="button" class="control" id="dogSound"><img alt=""></button>
        <button type="button" class="control" id="dogPause" aria-label="暂停追逐"><img src="./assets/pause.png" alt=""></button>
      </div>
    </div>
    <div id="dogCount" hidden aria-live="polite"></div>
    <div id="dogSheet" hidden>
      <section id="dogCard" class="choicePanel" aria-labelledby="dogTitle">
        <div id="dogHeader">
          <div id="dogEdition"></div>
          <h2 id="dogTitle"></h2>
          <p id="dogGoal"></p>
          <div id="dogBest"></div>
        </div>
        <div id="dogTutorial">
          <button id="dogExample" type="button"><canvas width="640" height="300" aria-hidden="true"></canvas><span></span></button>
          <div class="dogNav">
            <button id="dogPrev" aria-label="上一个演示" type="button">◀</button>
            <button id="dogLesson" type="button"></button>
            <button id="dogNext" aria-label="下一个演示" type="button">▶</button>
          </div>
          <p id="dogTip"></p>
        </div>
        <div id="dogStats" hidden></div>
        <div class="dogActions">
          <button id="dogStart" type="button" class="action"></button>
          <button id="dogHelp" type="button" hidden>玩法教学</button>
          <button id="dogHome" type="button">返回首页</button>
        </div>
      </section>
    </div>`;
  document.body.append(dialog);
  const $=id=>dialog.querySelector('#dog'+id);
  const surface=$('Play'),ctx=surface.getContext('2d',{alpha:false});
  const example=$('Example'),demo=example.querySelector('canvas').getContext('2d');
  let event,s,phase,clock,pending=0,key=null,checkpointAt=0;
  let lesson,cycle,playing,elapsed,lastDemo,poster,record=false;
  function best() {
    const n=Number(saves.read(weeklyBest(event),0));
    return Number.isInteger(n) && n>0 && n<=houndLimit*100?n:0;
  }
  function draw() {
    const w=surface.clientWidth,h=surface.clientHeight;
    if (!w || !h) return;
    const scale=Math.min(devicePixelRatio||1,2.5,3000/w,2400/h);
    const x=Math.round(w*scale),y=Math.round(h*scale);
    if (surface.width!==x || surface.height!==y) {
      surface.width=x;
      surface.height=y;
    }
    ctx.setTransform(x/w,0,0,y/h,0,0);
    ctx.imageSmoothingEnabled=false;
    drawHoundGame(ctx,art,s,w,h,motion.matches);
    const hint=houndPrompt(s);
    if (surface.getAttribute('aria-description')!==hint) surface.setAttribute('aria-description',hint);
    $('Time').textContent=seconds(s.time);
    $('Time').classList.toggle('urgent',houndLimit-s.time<=10);
    $('Pause').hidden=!!s.result;
  }
  function drawLesson(){
    demo.setTransform(2,0,0,2,0,0);
    demo.imageSmoothingEnabled=false;
    drawHoundDemo(demo,art,elapsed,320,150,poster,lesson);
  }
  function playLesson(on) {
    playing=on;
    if (playing && poster) {poster=false;elapsed=0;}
    example.setAttribute('aria-label',on?'暂停演示':'播放演示');
    example.querySelector('span').textContent=on?'Ⅱ':'▶';
    lastDemo=performance.now();
  }
  function choose(n,auto=false) {
    lesson=(n+houndLessons.length)%houndLessons.length;
    cycle=auto;
    elapsed=0;
    poster=motion.matches;
    const {title,tip}=houndLessons[lesson];
    $('Lesson').textContent=(lesson+1)+'/'+houndLessons.length+'  '+title;
    $('Lesson').setAttribute('aria-label',title+'，点此恢复轮播');
    $('Tip').textContent=tip;
    playLesson(!poster);
    drawLesson();
  }
  function teach(show) {
    $('Card').classList.toggle('teaching',show);
    $('Tutorial').hidden=!show;
    $('Help').textContent=show?'收起教学':'玩法教学';
    $('Help').setAttribute('aria-expanded',String(show));
    if (show) choose(0,true);
    else playing=false;
  }
  function syncSound() {
    const on=sound();
    $('Sound').setAttribute('aria-label',on?'关闭全部声音':'开启全部声音');
    $('Sound').setAttribute('aria-pressed',String(on));
    $('Sound').firstChild.src=on?'./assets/audio.png':'./assets/muted.png';
  }
  function edition() {
    const classic=event===dogPractice;
    const now=Date.now(),trial=debug && !classic && (now<event.start || now>=event.end);
    const text=classic?'自由练习':trial?(now<event.start?'提前试玩':'往期试玩'):'本周整活 · '+timeLeft(event,now);
    $('Edition').textContent=(debug?'DEBUG · ':'')+text;
    const n=best();
    $('Best').textContent=(classic || trial?'个人最佳':'本周最佳')+'  '+(n?(n/100).toFixed(2)+' 秒':'--');
    $('Start').disabled=phase!=='paused' && !allowed(event);
    if ($('Start').disabled) $('Start').textContent='本期已结束';
  }
  function change(next) {
    phase=dialog.dataset.phase=next;
    const running=phase==='running',counting=phase==='countdown';
    const paused=phase==='paused',intro=phase==='intro',result=phase==='result';
    $('Sheet').hidden=running || counting;
    $('Hud').hidden=!running;
    $('Count').hidden=!counting;
    clock=performance.now();
    pending=0;
    audio(running,running && s.time===0);
    if (running || counting) {
      playing=false;
      if (counting) $('Count').textContent='3';
      surface.focus({preventScroll:true});
      draw();
      return;
    }
    const won=s.result==='win';
    $('Title').textContent=paused?'追逐暂停':intro?event.name:won?'咬住裤腿啦！':'小陈跑掉了！';
    $('Goal').textContent=paused?'已追 '+seconds(s.time)+' 秒':intro?houndLimit+' 秒内咬住小陈的裤腿，越快越好！':
      won?seconds(s.time)+' 秒'+(record?' · 新纪录！':''):'时间到 · 再追一次？';
    $('Stats').hidden=!result;
    if (result) {
      $('Stats').textContent='跳过 '+s.cleared+' 次 · 扑空 '+s.misses+' 次';
      if (s.snacks) $('Stats').textContent+='\n吃了 '+s.snacks+' 只鸡腿';
    }
    $('Help').hidden=!paused;
    teach(intro);
    $('Start').textContent=paused?'继续追逐':intro?'汪！出发':'再追一次';
    edition();
    $('Sheet').scrollTop=0;
    ($('Start').disabled?$('Home'):$('Start')).focus({preventScroll:true});
  }
  function checkpoint() {
    checkpointAt=s.time;
    saves.event({id:event.id,edition:event.edition,game:{...s,held:false,charge:0}});
  }
  function release(pressed,launch) {
    if (key===null || pressed!==key) return;
    key=null;
    if (launch && phase==='running') releaseHound(s,cue);
    else cancelHound(s);
  }
  function press(pressed) {
    if (key!==null || phase!=='running' || s.result) return;
    enable();
    surface.focus({preventScroll:true});
    key=pressed;
    pressHound(s);
  }
  function pause() {
    if (!dialog.open || s.result || !['running','countdown'].includes(phase)) return;
    release(key,false);
    checkpoint();
    change('paused');
  }
  function start() {
    enable();
    if (phase==='paused') return change('countdown');
    if (!allowed(event)) return edition();
    record=false;
    s=newHound(event.seed);
    saves.begin();
    checkpoint();
    change('running');
    if (document.hidden) pause();
  }
  function open(selection,resume,direct) {
    event=selection;
    s=resume || newHound(event.seed);
    key=null;
    record=false;
    if (!dialog.open) dialog.showModal();
    syncSound();
    draw();
    if (resume) {
      checkpointAt=s.time;
      change('countdown');
    } else {
      change('intro');
      if (direct) start();
    }
  }
  function leave() {
    release(key,false);
    if (phase==='paused') saves.clear();
    audio(false);
    dialog.close();
    exit();
  }
  function end() {
    key=null;
    saves.clear();
    const n=Math.round(s.time*100);
    if (s.result==='win' && (!best() || best()>n)) {
      saves.store(weeklyBest(event),n);
      record=true;
    }
  }
  function frame(now) {
    if (!dialog.open || document.hidden) return;
    if (phase==='countdown') {
      const left=Math.ceil(3-(now-clock)/1000);
      if (left<=0) {change('running');cue('resume');}
      else if ($('Count').textContent!==String(left)) {$('Count').textContent=left;cue('tick');}
    } else if (phase==='running') {
      pending+=Math.min(.15,Math.max(0,(now-clock)/1000));
      clock=now;
      while (pending+1e-9>=step && !s.done) {
        const before=s.result;
        stepHound(s,step,cue);
        pending-=step;
        if (!before && s.result) end();
      }
      draw();
      if (s.done) change('result');
      else if (!s.result && s.time-checkpointAt>=3) checkpoint();
    } else if (playing && !$('Tutorial').hidden && now-lastDemo>=32) {
      elapsed+=Math.min(.15,Math.max(0,(now-lastDemo)/1000));
      lastDemo=now;
      if (elapsed>=clip && cycle) choose(lesson+1,true);
      else {elapsed%=clip;drawLesson();}
    }
  }
  surface.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0 || phase!=='running') return;
    e.preventDefault();
    surface.setPointerCapture(e.pointerId);
    press(e.pointerId);
  };
  surface.onpointerup=e=>release(e.pointerId,true);
  surface.onpointercancel=surface.onlostpointercapture=e=>release(e.pointerId,false);
  dialog.onkeydown=e=>{
    if (e.repeat) return;
    if (e.code==='KeyP') {
      if (phase==='paused') start();
      else pause();
    }
    if (['ArrowLeft','ArrowRight'].includes(e.code) && !$('Sheet').hidden && !$('Tutorial').hidden) {
      e.preventDefault();choose(lesson+(e.code==='ArrowLeft'?-1:1));
    }
    if (phase==='running' && ['Space','Enter','ArrowUp'].includes(e.code) && !e.target.closest('button')) {
      e.preventDefault();press(e.code);
    }
  };
  dialog.onkeyup=e=>release(e.code,true);
  dialog.oncancel=e=>{
    e.preventDefault();
    if (phase==='paused') {
      if (!$('Tutorial').hidden) teach(false);
      else start();
    } else if (phase==='intro' || phase==='result') leave();
    else pause();
  };
  $('Sound').onclick=()=>{toggle();syncSound();surface.focus({preventScroll:true});};
  $('Home').onclick=leave;
  $('Start').onclick=start;
  $('Pause').onclick=pause;
  $('Help').onclick=()=>teach($('Tutorial').hidden);
  example.onclick=()=>playLesson(!playing);
  $('Prev').onclick=()=>choose(lesson-1);
  $('Next').onclick=()=>choose(lesson+1);
  $('Lesson').onclick=()=>choose(lesson,true);
  window.addEventListener('blur',()=>release(key,false));
  window.addEventListener('resize',()=>{if(dialog.open) draw();});
  motion.addEventListener('change',()=>{
    if (!dialog.open) return;
    if (!$('Sheet').hidden && !$('Tutorial').hidden) choose(lesson,cycle);
    draw();
  });
  return {dialog,open,pause,frame,refresh:()=>{
    if (dialog.open && ['intro','result'].includes(phase)) edition();
  },get running(){return phase==='running';}};
}
