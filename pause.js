import {comboSteps} from './race.js?v=night102';
import {grades,trickTier,trickPoints} from './snowboard.js?v=night92';
import {lessonsFor} from './lessons.js?v=night102';
import {makeDemo} from './tutorial.js?v=night102';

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
  let state,lesson,draw,playing=false,elapsed=0,last=0;
  steps($('comboSteps'),comboSteps.map(({count,multiplier})=>[count+' 连',multiplier+'×']));
  steps($('trickSteps'),[3,5,7,10,15].map(n=>[n+'连 '+grades[trickTier(n)],'+'+trickPoints(n)]));
  function play(value) {
    playing=value;
    last=performance.now();
    movie.classList.toggle('playing',value);
    movie.setAttribute('aria-label',value?'暂停演示':'播放演示');
  }
  function paint() {
    const label=draw(elapsed);
    if (cue.textContent!==label) cue.textContent=label;
  }
  function frame(now) {
    if (!draw || !playing || document.hidden || now-last<49) return;
    elapsed+=Math.min(.1,(now-last)/1000);
    last=now;
    paint();
  }
  function select(next) {
    lesson=next;
    draw=null;
    for (const button of menu.children) button.setAttribute('aria-pressed',String(button.dataset.lesson===next.id));
    rules.hidden=!next.rows;
    // Keep the tab row and Continue still when switching to a long table.
    $('lessonDemo').style.visibility=next.rows?'hidden':'';
    panel.scrollTop=rules.scrollTop=0;
    if (next.rows) {
      $('pauseTips').replaceChildren(...next.rows.map(([label,text])=>{
        const row=document.createElement('li'),tag=document.createElement('b');
        tag.textContent=label;
        row.append(tag,text);
        return row;
      }));
      $('comboSteps').hidden=next.table!=='combo';
      $('trickSteps').hidden=next.table!=='trick';
      return;
    }
    $('lessonTip').textContent=next.tip;
    if (next.note) {
      const note=document.createElement('small');
      note.textContent=next.note;
      $('lessonTip').append(note);
    }
    draw=makeDemo(movie.querySelector('canvas'),state,art,state.runner.self?profile()?.photo:null,next);
    const still={dive:1.24,breath:1.63,wall:1.24,rail:2.4,spin:1.84,swim:1.05,charge:1.16,punch:1.34,jump:1.26,hover:1.85};
    elapsed=motion.matches?still[next.id]:0;
    play(!motion.matches);
    paint();
  }
  function show(open) {
    help.setAttribute('aria-expanded',String(open));
    help.querySelector('span').textContent=open?'收起教学':'玩法教学';
    panel.hidden=!open;
    $('card').classList.toggle('withRules',open);
    lesson=draw=null;
    menu.replaceChildren();
    if (!open) return;
    const lessons=lessonsFor(state,$('weights').firstElementChild.alt);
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
    menu.firstElementChild.focus({preventScroll:true});
  }
  movie.onclick=()=>play(!playing);
  motion.addEventListener('change',()=>{if (draw && motion.matches) select(lesson);});
  help.addEventListener('click',()=>show(panel.hidden));
  function update(s,clock) {
    state=s;
    show(false);
    $('pauseActions').hidden=!s;
    if (!s) return;
    const {target,timeLimit}=s.course;
    const title=timeLimit?'还剩 '+clock:target?'还剩 '+Math.ceil(Math.max(0,target-s.meters))+' 米':'已跑 '+Math.floor(s.meters)+' 米';
    $('dialogTitle').textContent=title;
    $('dialogTitle').classList.toggle('long',title.length>12);
  }
  return {update,frame};
}
