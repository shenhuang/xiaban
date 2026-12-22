import {pickerBack} from './picker-header.js?v=night71';
import {snowGoal,snowCourse} from './snowboard.js?v=night92';

const defaultMetres=1000;
export function createSnowPicker(done) {
  const modal=document.createElement('dialog');
  modal.id='snowPicker';
  modal.setAttribute('aria-labelledby','snowTitle');
  modal.innerHTML=`
    <div class="chase-panel choicePanel">
      <header><h2 id="snowTitle"><span>单板滑雪</span></h2></header>
      <div class="choiceGroup" id="snowOptions">
        <div class="snowInputs">
          <div class="chase-row" role="group" aria-label="滑雪目标">
            <button id="snowTimed">限时</button>
            <button id="snowDistance">距离</button>
          </div>
          <div class="chase-row">
            <button id="snowMinus" aria-label="减少">−</button>
            <input type="number" inputmode="numeric" step="1" required id="snowAmount" aria-describedby="snowError">
            <label for="snowAmount" id="snowUnit"></label>
            <button id="snowPlus" aria-label="增加">+</button>
          </div>
          <span role="alert" id="snowError" hidden></span>
          <button id="snowReset"></button>
        </div>
        <div class="snowTips">
          <p><b>轻点跳跃</b>　长按转圈，滑得快转得快</p>
          <p><b>三圈定格</b>　亮圈松手，每招 +50 起</p>
          <p><b>3 连 B</b> +50　<b>5 连 A</b> +75</p>
          <p><b>7 连 S</b> +100　<b>10 连 SS</b> +150</p>
          <p><b>15 连起 SSS</b>　每招 +250</p>
          <p>落雪断连，按太久会倒栽葱。</p>
          <p><b>滑上障碍</b>　每米提速 0.1 km/h</p>
          <p><b>斜纹起跳</b>　+10 分，再提速 2 km/h</p>
          <p>摔倒扣一心，速度重置，分数保留。</p>
        </div>
      </div>
      <button class="action" id="snowSave">保存设置</button>
    </div>`;
  document.body.append(modal);
  const get=id=>modal.querySelector('#snow'+id);
  const input=get('Amount'),save=get('Save'),error=get('Error');
  let timed,seconds,metres;
  function validate() {
    const n=input.valueAsNumber;
    const valid=Number.isSafeInteger(n) && n>=input.min;
    input.setAttribute('aria-invalid',String(!valid));
    error.hidden=valid;
    save.disabled=!valid;
    if (valid) {
      if (timed) seconds=n;
      else metres=n;
    }
  }
  function setGoal(byTime) {
    timed=byTime;
    get('Timed').setAttribute('aria-pressed',String(timed));
    get('Distance').setAttribute('aria-pressed',String(!timed));
    get('Unit').textContent=timed?'秒':'米';
    get('Reset').textContent='恢复默认 · '+(timed?snowCourse.timeLimit+' 秒':defaultMetres+' 米');
    input.min=timed?1:50;
    input.value=timed?seconds:metres;
    error.textContent=timed?'请输入整秒数，至少 1 秒。':'请输入整数，至少 50 米。';
    validate();
  }
  function close(course) {modal.close();done(course);}
  pickerBack(get('Title'),'snowBack',()=>close());
  get('Timed').onclick=()=>setGoal(true);
  get('Distance').onclick=()=>setGoal(false);
  get('Reset').onclick=()=>{
    if (timed) seconds=snowCourse.timeLimit;
    else metres=defaultMetres;
    setGoal(timed);
  };
  for (const [id,sign] of [['Minus',-1],['Plus',1]]) get(id).onclick=()=>{
    input.value=Math.max(Number(input.min),(timed?seconds:metres)+sign*(timed?30:100));
    validate();
  };
  input.oninput=validate;
  modal.oncancel=e=>{e.preventDefault();close();};
  modal.onkeydown=e=>{
    e.stopPropagation();
    if (e.target===input && e.key==='Enter') {e.preventDefault();save.click();}
  };
  save.onclick=()=>close(snowGoal(timed?{timeLimit:seconds}:{target:metres}));
  return {open(course,label=snowCourse.name){
    get('Title').querySelector('span').textContent=label;
    seconds=course.timeLimit || snowCourse.timeLimit;
    metres=course.target || defaultMetres;
    setGoal(!!course.timeLimit);
    modal.showModal();
  }};
}
