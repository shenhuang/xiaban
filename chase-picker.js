import {juice,juiceIcon} from './juice.js?v=night99';
import {pinwheelId,pinwheelName} from './prizes.js?v=night56';
import {milk} from './toys.js?v=night71';
import {tideNames,tides} from './tide.js?v=night99';
import {drinkIcon,drinks} from './drinks.js?v=night32';
import {medkitIcon,chaseCourse} from './chase.js?v=night74';

const maps={
  shanghai:'上海',tokyo:'东京',beach:'海滩',
  festival:'新年上海',christmas:'圣诞上海',stadium:'江湾体育场',playland:'淘气堡'
};

export function createChasePicker(onConfirm,onCancel) {
  const modal=document.createElement('dialog');
  modal.id='chasePicker';
  modal.setAttribute('aria-labelledby','chaseTitle');
  modal.innerHTML=`
    <div class="chase-panel choicePanel">
      <header>
        <button type="button" class="control" id="chaseBack" aria-label="取消设置，返回首页" autofocus>
          <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" fill="#fff4bf">
            <path d="M0 8h3V5h3V2h4v6h10v4H10v6H6v-3H3v-3H0z"/>
          </svg>
        </button>
        <h2 id="chaseTitle">恶犬追逐</h2><span>自定义</span>
      </header>
      <div id="chaseOptions" class="choiceGroup">
        <div class="chase-row" role="group" aria-label="地图">
          <span>地图</span>
          <div class="chase-scenes">
            ${Object.entries(maps).map(([id,label])=>`<button type="button" data-scene="${id}">${label}</button>`).join('')}
          </div>
        </div>
        <div class="chase-row" id="chaseTide" role="group" aria-label="海滩昼夜" hidden>
          <span>昼夜</span>
          ${tides.map(id=>'<button type="button" data-sky="'+id+'">'+tideNames[id]+'</button>').join('')}
        </div>
        <div class="chase-row" role="group" aria-label="跑步目标">
          <span>目标</span>
          <button type="button" id="chaseInfinity">无尽</button>
          <button type="button" id="chaseByDistance">距离</button>
        </div>
        <div class="chase-row" id="chaseLength">
          <label for="chaseDistance">km</label>
          <button type="button" id="chaseMinus" aria-label="减少一公里">−</button>
          <input id="chaseDistance" type="number" min="1" step="0.0001" required
            aria-label="自定义公里数" aria-describedby="chaseError" autocomplete="off" inputmode="decimal">
          <button type="button" id="chasePlus" aria-label="增加一公里">+</button>
        </div>
        <p id="chaseError" role="alert" hidden>至少 1 公里，可输入四位小数。</p>
        <button type="button" id="chaseMedkit" aria-label="医药包，补一颗心">
          <img alt=""><b>医药包</b><small>补一颗心</small><span aria-hidden="true"></span>
        </button>
        <div class="chase-supplies">
          ${Object.values(drinks).map(d=>`<div><img alt=""><span>${d.name}
            <small>${d.extra===1?'双倍速':'+'+Math.round(100*d.extra)+'%'} · ${d.seconds} 秒</small>
          </span></div>`).join('')}
          <p>跳起拿饮料，跳过路障。<br>撞上会减速，被狗咬掉一颗心！</p>
        </div>
      </div>
      <button type="button" class="action" id="chaseSave">保存设置</button>
    </div>`;
  document.body.append(modal);
  const get=id=>modal.querySelector('#'+id);
  const options=get('chaseOptions'), save=get('chaseSave'), kit=get('chaseMedkit');
  const length=get('chaseDistance'), minus=get('chaseMinus'), plus=get('chasePlus');
  const scenes=[...modal.querySelectorAll('[data-scene]')];
  const hint=modal.querySelector('header span');
  function updateScrollHint() {
    if (!modal.open) return;
    hint.textContent=options.scrollHeight>options.clientHeight+1?'上下滑动':'自定义';
  }
  // Showing the distance row or its error can change the contents without resizing the panel.
  const overflow=new ResizeObserver(updateScrollHint);
  overflow.observe(options);
  for (const row of options.children) overflow.observe(row);
  let scene,coffee,unlimited,tide;
  const lights=[...modal.querySelectorAll('[data-sky]')];
  function light(value) {
    tide=value;
    for (const b of lights) b.setAttribute('aria-pressed',String(b.dataset.sky===tide));
  }
  for (const b of lights) b.onclick=()=>light(b.dataset.sky);

  function chooseMap(id) {
    scene=id;
    get('chaseTide').hidden=scene!=='beach';
    const park=scene==='playland', heal=park?'AD 钙奶':'医药包';
    const icon=kit.querySelector('img');
    icon.src=park?'./assets/'+milk+'.png':medkitIcon();
    icon.style.objectFit=park?'cover':'contain';
    icon.style.objectPosition='left';
    kit.querySelector('b').textContent=heal;
    kit.setAttribute('aria-label',heal+'，补一颗心');
    modal.querySelectorAll('.chase-supplies img').forEach((image,i)=>{
      const kind=Object.keys(drinks)[i];
      image.src=park?'./assets/'+pinwheelId(kind)+'.png':scene==='beach'?juiceIcon(kind):drinkIcon(kind);
      image.nextElementSibling.firstChild.textContent=park?pinwheelName(kind):scene==='beach'?juice[kind].name:drinks[kind].name;
    });
    modal.querySelector('.chase-supplies p').firstChild.textContent=park?'跳起拿风车，跳过路障。':scene==='beach'?'跳起喝果汁，跨过路障。':'跳起拿饮料，跳过路障。';
    for (const button of scenes) button.setAttribute('aria-pressed',String(button.dataset.scene===scene));
  }
  function showKit(enabled) {
    coffee=enabled;
    kit.setAttribute('aria-pressed',String(coffee));
    kit.querySelector('span').textContent=coffee?'开启':'关闭';
  }
  // Match the regular custom course's tenth-of-a-meter distance precision.
  function updateLength() {
    const km=length.valueAsNumber,tenths=Math.round(km*10000);
    const invalid=!unlimited && !(km>=1 && Number.isSafeInteger(tenths) && tenths/10000===km);
    length.setAttribute('aria-invalid',String(invalid));
    get('chaseError').hidden=!invalid;
    minus.disabled=unlimited || km<=1;
    plus.disabled=unlimited;
    save.disabled=invalid;
  }
  function showGoal(endless) {
    unlimited=endless;
    get('chaseInfinity').setAttribute('aria-pressed',String(endless));
    get('chaseByDistance').setAttribute('aria-pressed',String(!endless));
    get('chaseLength').hidden=length.disabled=endless;
    updateLength();
  }
  function adjust(delta) {
    const km=length.valueAsNumber;
    length.value=Math.max(1,Number(((Number.isFinite(km)?km:1)+delta).toFixed(4)));
    updateLength();
  }
  function cancel() {
    modal.close();
    onCancel();
  }
  for (const button of scenes) button.addEventListener('click',()=>chooseMap(button.dataset.scene));
  get('chaseInfinity').addEventListener('click',()=>showGoal(true));
  get('chaseByDistance').addEventListener('click',()=>showGoal(false));
  minus.addEventListener('click',()=>adjust(-1));
  plus.addEventListener('click',()=>adjust(1));
  length.addEventListener('input',updateLength);
  kit.addEventListener('click',()=>showKit(!coffee));
  get('chaseBack').addEventListener('click',cancel);
  modal.addEventListener('cancel',event=>{
    event.preventDefault();
    cancel();
  });
  modal.addEventListener('keydown',event=>{
    event.stopPropagation();
    if (event.target===length && event.key==='Enter') {
      event.preventDefault();
      length.blur();
    }
  });
  save.addEventListener('click',()=>{
    updateLength();
    if (save.disabled) return;
    const target=unlimited?null:Math.round(length.valueAsNumber*10000)/10;
    modal.close();
    onConfirm({scene,target,coffee},tide);
  });
  function open(course=chaseCourse,sky='cycle') {
    light(sky);
    chooseMap(maps[course.scene]?course.scene:chaseCourse.scene);
    showKit(course.coffee??chaseCourse.coffee);
    length.value=course.target==null?5:Number((course.target/1000).toFixed(4));
    showGoal(course.target==null);
    if (!modal.open) modal.showModal();
    options.scrollTop=0;
    updateScrollHint();
  }
  return {open};
}
