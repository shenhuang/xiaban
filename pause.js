import {comboSteps} from './race.js?v=night124';
import {grades,trickTier,trickPoints} from './snowboard.js?v=night92';
import {lessonsFor} from './lessons.js?v=night124';
import {makeDemo,lessonCaption} from './tutorial.js?v=night125';
import {nextFinish} from './swim.js?v=night122';

function steps(container,columns) {
  for (const [label,amount] of columns) {
    const cell=document.createElement('div'),value=document.createElement('strong');
    value.textContent=amount;
    cell.append(label,value);
    container.append(cell);
  }
}
export function initPause($,art,motion,profile) {
  const panel=$('pauseRules'),help=$('pauseHelp'),menu=$('lessonMenu');
  const movie=$('lessonMovie'),cue=$('lessonCue'),rules=$('lessonRules');
  const pager=$('lessonPager'),pick=$('lessonPick'),progress=$('lessonProgress');
  const still={rail:2.4,spin:1.84,swim:1.05,charge:1.16,punch:1.34,jump:1.26,hover:1.85};
  let state,lesson,draw,playing=false,elapsed=0,last=0,index=0,cycle=false,poster=false,highlight;
  const seconds=5;
  steps($('comboSteps'),comboSteps.map(({count,multiplier})=>[count+'连',multiplier+'×']));
  steps($('trickSteps'),[3,5,7,10,15].map(n=>[n+'连 '+grades[trickTier(n)],'+'+trickPoints(n)]));
  function play(value) {
    playing=value;
    last=performance.now();
    movie.classList.toggle('playing',value);
    movie.setAttribute('aria-label',value?'暂停演示':'播放演示');
  }
  function paint() {
    const label=draw(elapsed,poster);
    const text=state.swimmer?'':lessonCaption(label);
    if (movie.getAttribute('aria-description')!==label) movie.setAttribute('aria-description',label);
    if (cue.textContent!==text) cue.textContent=text;
    if (!progress.hidden) progress.style.transform='scaleX('+elapsed/seconds+')';
    if (highlight) {
      for (const cell of highlight.children) cell.classList.toggle('lit',cell===highlight.children[Math.floor(elapsed)]);
    }
  }
  function frame(now) {
    if (!draw || !playing || document.hidden || now-last<49) return;
    elapsed+=Math.min(.1,(now-last)/1000);
    last=now;
    if (lesson.clips && elapsed>=seconds-1e-8) {
      if (cycle) return display((index+1)%lesson.clips.length,true);
      elapsed=Math.max(0,elapsed-seconds);
    }
    paint();
  }
  function display(i,autoplay) {
    index=i;
    const clips=lesson.clips,clip=clips?clips[i]:lesson;
    if (clips) {
      pick.selectedIndex=i;
      $('lessonTopic').firstElementChild.textContent=clip.label+(clips.length>1?'  '+(i+1)+'/'+clips.length:'');
    }
    $('lessonTip').textContent=clip.tip;
    if (clip.note) {
      const note=document.createElement('small');
      note.textContent=clip.note;
      $('lessonTip').append(note);
    }
    if (highlight) highlight.querySelector('.lit')?.classList.remove('lit');
    highlight=clip.key==='streak'?$('comboSteps'):clip.key==='snowCombo'?$('trickSteps'):null;
    movie.dataset.demo=clip.key||clip.id;
    draw=makeDemo(movie.querySelector('canvas'),state,art,state.runner.self?profile()?.photo:null,clip);
    poster=motion.matches;
    elapsed=poster?(still[clip.id]??2.5):0;
    cycle=autoplay && clips?.length>1 && !poster;
    progress.hidden=!cycle;
    play(!poster);
    paint();
  }
  function select(next) {
    lesson=next;
    for (const button of menu.children) button.setAttribute('aria-pressed',String(button.dataset.lesson===next.id));
    rules.hidden=!next.table;
    $('card').classList.toggle('showTable',!!next.table);
    $('comboSteps').hidden=next.table!=='combo';
    $('trickSteps').hidden=next.table!=='trick';
    panel.scrollTop=0;
    pager.hidden=!next.clips;
    const many=next.clips?.length>1;
    $('lessonPrev').hidden=$('lessonNext').hidden=pick.hidden=!many;
    pick.replaceChildren(...(next.clips||[]).map(({label},i)=>new Option((i+1)+' · '+label,String(i))));
    display(0,true);
  }
  // A manual choice loops just that example. Reopening the tab restarts
  // the sequence. Never change the active option while a picker is open.
  function hold() {cycle=false;progress.hidden=true;}
  function move(delta) {
    const n=lesson.clips.length;
    display((index+n+delta)%n,false);
  }
  $('lessonPrev').onclick=()=>move(-1);
  $('lessonNext').onclick=()=>move(1);
  pick.onfocus=pick.onpointerdown=hold;
  pick.onchange=()=>{if (lesson?.clips && pick.selectedIndex>=0) display(pick.selectedIndex,false);};
  panel.onkeydown=e=>{
    if (e.target===pick || !lesson?.clips || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    move(e.key==='ArrowLeft'?-1:1);
  };
  function show(open) {
    help.setAttribute('aria-expanded',String(open));
    help.querySelector('span').textContent=open?'收起教学':'玩法教学';
    panel.hidden=!open;
    $('card').classList.toggle('withRules',open);
    lesson=draw=null;
    rules.hidden=true;
    menu.replaceChildren();
    pick.replaceChildren();
    if (!open) return;
    cue.textContent='';
    movie.removeAttribute('aria-description');
    if (state.swimmer) movie.removeAttribute('aria-describedby');
    else movie.setAttribute('aria-describedby','lessonTip');
    const lessons=lessonsFor(state,$('weights').firstElementChild.alt);
    $('card').classList.toggle('hasTable',lessons.some(l=>l.table));
    menu.hidden=lessons.length<2;
    for (const entry of lessons) {
      const button=document.createElement('button');
      button.type='button';
      button.dataset.lesson=entry.id;
      button.textContent=entry.label;
      button.onclick=()=>select(entry);
      menu.append(button);
    }
    select(lessons[0]);
    (menu.hidden?movie:menu.firstElementChild).focus({preventScroll:true});
  }
  movie.onclick=()=>{
    // A reduced-motion poster may show a finished race. Start the full
    // demonstration on the first tap, then pause and resume in place.
    if (poster) {
      poster=false;
      elapsed=0;
      paint();
    }
    play(!playing);
  };
  motion.addEventListener('change',()=>{if (draw && motion.matches) display(index,false);});
  help.addEventListener('click',()=>show(panel.hidden));
  function update(s,clock) {
    state=s;
    show(false);
    $('pauseActions').hidden=!s;
    const end=$('endSwim');
    end.hidden=s?.swimmer?.target!==null || !!s.swimmer.stopAt;
    if (!s) return;
    if (!end.hidden) end.textContent=nextFinish(s.swimmer)+' 米触壁结束';
    const target=s.swimmer?.stopAt??s.course.target,timeLimit=s.course.timeLimit;
    const title=s.relay?'第 '+(s.relay.times.length+1)+' 棒 · 还剩 '+Math.ceil(Math.max(0,target-s.meters))+' 米':timeLimit?'还剩 '+clock:target?'还剩 '+Math.ceil(Math.max(0,target-s.meters))+' 米':(s.swimmer?'已游 ':'已跑 ')+Math.floor(s.meters)+' 米';
    $('dialogTitle').textContent=title;
    $('dialogTitle').classList.toggle('long',title.length>12);
  }
  return {update,frame};
}
