import {juice,juiceIcon} from './juice.js?v=night99';
import {seaDanger,seaLevels,seaNames,presetLevel} from './tide.js?v=night99';
import {pickerBack} from './picker-header.js?v=night71';
import {magicTip,swimRefill} from './mermaid.js?v=night74';
import {penguinIcon,sealCost} from './seal.js?v=night99';
import {pinwheelId,pinwheelName,loveHeart,pickupSprite} from './prizes.js?v=night112';
import {milk,candies} from './toys.js?v=night71';
import {isWaterScene,canSwim,comboLimit, presets, romancePresets, allPresets, recoveryStep, sceneFor, isHoliday, pickupKind, foodSprite, isDrinkTrack, durationLabel, maxMinutes} from './race.js?v=night102';
import {drinks, drinkIcon} from './drinks.js?v=night32';
import {spriteUrl} from './assets.js?v=night75';
import {defaultMode,loveRun} from './selections.js?v=night121';
import {romanceDay} from './calendar.js?v=night74';

const drinkRule='全角色可捡 · 不回血 · 加速不叠加';
const drinkAmounts={
  easy:{sport:'2～3 瓶'},
  timed:{sport:'2 瓶',energy:'1 罐'},
  medium:{sport:'常见',energy:'稀少'},
  endless:{energy:'10 km 后'}
};
function drinkLabel(kind,amount='',scene,seal=false,noFood=false) {
  const park=scene==='playland';
  const {name,seconds,extra}=drinks[kind];
  if (scene==='beach') {
    const {name,jumps}=juice[kind];
    const detail=seal && noFood && kind==='sport' ? '飞鱼加速' : seal ? jumps+(kind==='sport'?' 跳省一半':' 跳更远') : '+'+Math.round(extra*100)+'% · '+seconds+' 秒';
    return `<img src="${juiceIcon(kind)}" alt=""><span>${name}<small>${detail}</small></span>`;
  }
  const icon=park ? spriteUrl(pinwheelId(kind)) : drinkIcon(kind);
  if (park) amount=amount.replace(/[瓶罐]/,'个');
  return `<img src="${icon}" alt=""><span>${park?pinwheelName(kind):name}${amount?' <b>'+amount+'</b>':''}
    <small>+${Math.round(extra*100)}% · ${seconds} 秒</small></span>`;
}

const timedNote='比谁跑得远！心用完提前结束，暂停不计时。';
const details = {
  love214:['慢速 · 少量爱心','甜点补体力，跳过情侣。终点看爱心烟花。'],
  love520:['慢速 · 少量爱心','甜点补体力，玫瑰补心。跳过情侣去看告白。'],
  love770:['中速 · 适量爱心','吃甜点，跳过情侣。跑到 7.70 km 看鹊桥。'],
  love1314:['快速 · 大量爱心','甜点补体力，跳过井盖和情侣。终点看无人机。'],
  sprint: ['江湾体育场', '跳起来捡饮料加速'],
  warmup: ['慢速 · 少量哑铃', '先跑 1 公里热热身，跳起来捡哑铃。'],
  timed: ['中速 · 大量哑铃', timedNote],
  beginner: ['慢速 · 少量哑铃', '没有食物挡路，跳起来捡哑铃。'],
  easy: ['慢速 · 少量哑铃', '跳过小吃，偶尔能捡到冰美式补一心。'],
  medium: ['中速 · 适量哑铃', '半马夜市小吃更多，冰美式能补一心。'],
  hard: ['快速 · 大量哑铃', '跳过井盖，从空中食物下跑过。冰美式加血。'],
  endless: ['哑铃渐多', '8–10、18–20 km 提速，每 50 km 折返。'],
  custom: ['自由设置', '自选距离、时间、配速和沿途道具。']
};
const fortuneDetails = {
  warmup:['慢速 · 有小吃，无金币','先跑 1 公里，吃年货补充体力。'],
  timed:['中速 · 大量金币',timedNote],
  beginner:['慢速 · 有小吃，无金币','年货补到 10 秒，大餐补到 15 秒。'],
  easy:['慢速 · 少量金币','吃年货，跳过鞭炮，偶尔有冰美式补一心。'],
  medium:['中速 · 适量金币','年货管饱，冰美式补一心，金币要捡齐！'],
  hard:['快速 · 大量金币','掉井每 5 秒恢复一档，体力照常消耗。'],
  endless:['金币渐多','8–10、18–20 km 提速，每 50 km 折返。'],
  custom:['金币数量可选','食物选「无」时不消耗体力。']
};
const sealDetails = {
  warmup:['慢速 · 企鹅','从水下出发，按住上浮，松开下潜。吃企鹅补满体力。'],
  timed:['限时 · 企鹅','蓄满自动弹跳，落地后再按。金罐补满体力。'],
  beginner:['慢速 · 企鹅','上岸蓄力跳，水下按住上浮，松开下潜。'],
  easy:['慢速 · 企鹅','躲开海胆和水母。水果补心，鱼和企鹅补体力。'],
  medium:['中速 · 企鹅','蓄满消耗 '+sealCost.charge+'% 体力，吃鱼或企鹅补满。'],
  hard:['快速 · 企鹅','小心落点！蓄满或松手起跳，海鲜和企鹅补体力。'],
  endless:['逐渐加速 · 企鹅','先游 12 秒，上岸跳满 500 米再下水。'],
  custom:['自由设置','海滩和淘气堡能下水。关闭食物就不消耗体力。']
};
const coastDetails = {
  warmup:['慢速 · 少量哑铃','沙滩吃美食，入海吃鱼。热身没有海胆和水母。'],
  timed:details.timed,
  beginner:['慢速 · 少量哑铃','沙滩吃美食，入海吃鱼。小白没有海胆和水母。'],
  easy:['慢速 · 少量哑铃','避开海胆和水母，沙滩上的热带水果补一心。'],
  medium:['中速 · 适量哑铃','10 秒不吃扣一心。沙滩吃美食，海里吃鱼。'],
  hard:['快速 · 大量哑铃','跳过海胆，按住上浮、松开下潜躲水母。'],
  endless:['哑铃渐多','海陆交替，逐渐加速。每 50 km 折返。'],
  custom:['自由设置','海滩和淘气堡都能下水，选城市就专心跑步。']
};
const parkDetails = {
  warmup:['慢速 · 少量奖券','吃糖果，跳进波波球海抓充气鱼。全程没有障碍。'],
  timed:['中速 · 大量奖券',timedNote],
  beginner:['慢速 · 少量奖券','岸上吃糖果，球池里按住上浮，松开下潜。'],
  easy:['慢速 · 少量奖券','岸上和球池里的 AD 钙奶都能补一心。'],
  medium:['中速 · 适量奖券','吃糖果和充气鱼补体力。按住上浮，松开下潜。'],
  hard:['快速 · 大量奖券','跳过弹簧小丑盒，潜进波波球海躲开充气水母。'],
  endless:['奖券渐多','淘气堡和波波球海交替，每 50 km 折返。'],
  custom:['自由设置','淘气堡和海滩都能下水。选城市就专心跑步。']
};
const icons = {love214:loveHeart,love520:'rose',love770:'snack-love-macarons',love1314:'snack-love-chocolate',beginner:'avatar', easy:'dumbbell', medium:'burger', hard:'well', endless:'trophy'};
// Show the sealed lid from above in both menus. Its track sprite is foreshortened.
function hazardIcon(park,beach,runner,tide) {
  if (park || beach) return spriteUrl(park?'spring-box':tide==='night'?'night-crab-walk':'urchin');
  return runner.power ? './assets/lid-icon.svg' : spriteUrl('well');
}
// Shoe, stopwatch and finish flag on the same 20px grid.
const quickIcons = {
  sprint:`
    <path fill="#15153d" d="M2 1h3v1h6v1h6V2h2v11h-2v1h-6v-1H5v6H2z"/>
    <path fill="#ffce42" d="M3 2h1v16H3zM2 17h3v1H2z"/>
    <path fill="#fff6dc" d="M5 3h6v1h6V3h1v9h-1v1h-6v-1H5z"/>
    <path fill="#202453" d="M5 3h3v3H5zM8 6h3v3H8zM5 9h3v3H5zM11 4h3v3h-3zM14 7h3v3h-3zM11 10h3v3h-3z"/>
    <path fill="#72eadd" d="M6 15h4v1H6zM9 17h6v1H9z"/>`,
  warmup:`
    <path fill="#ffdc55" d="M1 4h5v1H1zM0 7h4v1H0zM1 10h2v1H1z"/>
    <path fill="#15153d" d="M5 6h2v1h2V6h2V5h2v3h1v1h2v1h2v1h1v1h1v3h-2v1H9v-1H6v-1H3V9h1V7h1z"/>
    <path fill="#fc4960" d="M6 7h1v1h3V7h1V6h1v3h1v1h2v1h2v2H9v-1H6v-1H4v-1h1V8h1z"/>
    <path fill="#ff9255" d="M6 8h1v1h3v1H6zM4 11h3v1H4z"/>
    <path fill="#fff9d0" d="M4 12h3v1h3v1h7v-1h-1v-2h2v1h1v2h-2v1h-7v-1H7v-1H4zM11 8h1v1h-1zm2 2h1v1h-1zM6 10h2v1H6z"/>
    <path fill="#77e8eb" d="M9 11h2v1h2v1H9zM4 13h3v1H4zM7 14h3v1H7z"/>`,
  timed:`
    <path fill="#15153d" d="M7 1h6v3h-1v1h2V4h1V3h2v1h1v2h-1v1h-1v1h1v2h1v4h-1v2h-2v2h-2v1H7v-1H5v-2H3v-2H2v-4h1V8h1V7h1V6h2V5h1V4H7z"/>
    <path fill="#ffb12a" d="M8 2h4v1H8zM15 5h2v1h-2zM9 4h2v2h2v1h2v1h1v2h1v4h-1v2h-2v1h-2v1H8v-1H6v-1H4v-2H3v-4h1V8h1V7h2V6h2z"/>
    <path fill="#fff2a3" d="M8 2h3v1H8zM3 10h1V8h1V7h2V6h5v1H8v1H6v1H5v2H3z"/>
    <path fill="#165682" d="M8 7h4v1h2v1h1v5h-1v1h-2v1H8v-1H6v-1H5V9h1V8h2z"/>
    <path fill="#75f7ef" d="M8 8h4v1h2v5h-2v1H8v-1H6V9h2z"/>
    <path fill="#172459" d="M9 8h1v3h2v1h1v1h-2v-1H9z"/>`
};
const amounts = [['none','无'],['few','少'],['normal','中'],['many','多']];
const fields = [
  ['pace','配速',[['slow','慢'],['medium','中'],['fast','快']]],
  ['food','食物',amounts],
  ['weights','哑铃',amounts]
];

function modeButton(preset) {
  const icon = icons[preset.id];
  const drawing = quickIcons[preset.id];
  const glyph = drawing ? '<svg class="mode-icon" viewBox="0 0 20 20" shape-rendering="crispEdges">'+drawing+'</svg>' : icon
    ? '<span class="mode-icon" style="background-image:url(./assets/' + icon + '.png)"></span>'
    : '<span class="mode-sliders"><i></i><i></i><i></i></span>';
  const label = preset.id === 'custom' ? '自由设置' : preset.timeLimit ? preset.timeLimit/60+' 分钟' :
    preset.target === null ? '无限' : (loveRun(preset)?(preset.target/1000).toFixed(2):preset.target/1000)+' km';
  const venue=preset.id==='sprint' ? '<span class="mode-venue">江湾体育场<small>跑步 · 跨栏</small></span>' : '';
  return '<button type="button" class="mode-option choiceTile" data-mode-id="' + preset.id + '">' +
    '<span aria-hidden="true">' + glyph + '</span>' +
    '<span><b>' + preset.name + '</b><small>' + label + '</small></span>'+venue+'</button>';
}

function discipline(id) {
  return `<div id="${id}Kind" class="mode-kind" role="group" aria-label="竞速项目">
    <button id="${id}Run" type="button">跑步</button>
    <button id="${id}Hurdles" type="button">跨栏</button>
  </div>`;
}

function settingRow([key, title, options]) {
  return '<div class="mode-row mode-' + key + '" role="group" aria-label="' + title + '"><span>' + title + '</span>' +
    options.map(([value,label]) => '<button type="button" data-setting="' + key +
      '" data-value="' + value + '">' + label + '</button>').join('') + '</div>';
}

export function createModePicker(onStart,onBack,map,tide=()=> 'cycle') {
  // Display the four extra modes only on their own map.
  const sprint=presets.find(mode=>mode.id==='sprint');
  const menu=[...romancePresets,...presets.filter(mode=>mode!==sprint),sprint];
  const modal = document.createElement('dialog');
  modal.id = 'modePicker';
  modal.setAttribute('aria-labelledby','modeTitle');
  modal.innerHTML = `
    <div class="mode-panel choicePanel">
      <header>
        <h2 id="modeTitle">模式选择</h2>
        <span id="modeHint" class="pickerHint" hidden>上下滑动</span>
      </header>
      <div id="modeList" role="group" aria-label="跑步模式">
        ${menu.map(modeButton).join('')}
      </div>
      <div id="modeForm" class="choiceGroup" hidden>
        <div class="mode-row" role="group" aria-label="跑步目标">
          <span>目标</span>
          <button type="button" id="modeByDistance">距离</button>
          <button type="button" id="modeByTime">时间</button>
          <button type="button" id="modeInfinity">无限</button>
        </div>
        <div class="mode-row mode-distance">
          <label id="modeUnit" for="modeDistance">公里</label>
          <button type="button" id="modeMinus" aria-label="减少一公里">−</button>
          <input id="modeDistance" aria-label="自定义公里数" type="number" inputmode="decimal"
                 autocomplete="off" min="1" step="1" required>
          <button type="button" id="modePlus" aria-label="增加一公里">+</button>
        </div>
        <div class="mode-row mode-event" hidden>
          <span>项目</span>
          ${discipline('custom')}
        </div>
        ${fields.map(settingRow).join('')}
        <div class="mode-switches">
          <button type="button" data-toggle="wells"><img alt="">井盖</button>
          <button type="button" data-toggle="coffee"><img alt="">冰美式</button>
        </div>
        ${settingRow(['seaLevel','水下',seaLevels.map(id=>[id,seaNames[id]])])}
        <div class="mode-switches mode-drinks" role="group" aria-describedby="modeDrinkRule" aria-label="加速饮料">
          <button type="button" data-toggle="sport">${drinkLabel('sport')}</button>
          <button type="button" data-toggle="energy">${drinkLabel('energy')}</button>
        </div>
        <p class="mode-rule" id="modeDrinkRule">${drinkRule}</p>
      </div>
      <div id="modeDetails" aria-live="polite">
        <strong id="modeSummary"></strong>
        <p id="modeNotes"></p>
        <div id="sprintControls" class="choiceGroup" hidden>
          ${discipline('sprint')}
          <div id="sprintLength" role="group" aria-label="竞速时长">
            <button id="sprintMinus" type="button" aria-label="竞速减少 30 秒">−</button>
            <output id="sprintDuration" aria-label="竞速时长"></output>
            <button id="sprintPlus" type="button" aria-label="竞速增加 30 秒">+</button>
          </div>
        </div>
        <div id="modeSupply"></div>
      </div>
      <button id="modeStart" class="action" type="button">
        <span>确认模式</span>
      </button>
    </div>`;
  document.body.append(modal);

  const get = id => modal.querySelector('#' + id);
  const back=pickerBack(get('modeTitle'),'modeBack',goBack);
  const start = get('modeStart');
  const list = get('modeList');
  const form = get('modeForm');
  // Mobile scrollbars disappear when idle. Keep a cue until every
  // option fits, including after rotating while the picker is open.
  function updateScrollHint() {
    const panel=form.hidden?list:form;
    const remaining=panel.scrollHeight-panel.clientHeight;
    get('modeHint').hidden=remaining<=1;
    panel.classList.toggle('more-below',remaining>panel.scrollTop+1);
  }
  form.addEventListener('scroll', updateScrollHint);
  list.addEventListener('scroll', updateScrollHint);
  const overflow=new ResizeObserver(updateScrollHint);
  overflow.observe(form);
  overflow.observe(list);
  const quantity = get('modeDistance');
  const byDistance = get('modeByDistance');
  const byTime = get('modeByTime');
  const infinity = get('modeInfinity');
  const minus = get('modeMinus');
  const plus = get('modePlus');
  const eventRow=form.querySelector('.mode-event');
  const waterRow=form.querySelector('.mode-seaLevel');
  waterRow.setAttribute('aria-label','水下难度');
  function showDiscipline(id,hurdles) {
    get(id+'Run').setAttribute('aria-pressed',String(!hurdles));
    get(id+'Hurdles').setAttribute('aria-pressed',String(Boolean(hurdles)));
  }
  const sprintLabel=list.querySelector('[data-mode-id="sprint"] small');
  let sprintDraft;
  const options = [...modal.querySelectorAll('[data-mode-id]')];
  const settings = [...modal.querySelectorAll('[data-setting]')];
  const toggles = [...modal.querySelectorAll('[data-toggle]')];
  const rewardRow=form.querySelector('[data-setting="weights"]').parentElement;
  const [danger,heal]=toggles;
  let selected;
  let runner,season,venue;
  const template=presets.find(mode=>mode.id==='custom');
  let custom={...template};
  let finiteKm = Number((custom.target/1000).toFixed(4));
  let minutes = 1;
  let beforeCustom;

  // Keep the preset immutable when the player edits or cancels a race.
  function adjustSprint(delta) {
    sprintDraft.timeLimit=Math.max(30,Math.min(maxMinutes*60,sprintDraft.timeLimit+delta));
    const seconds=sprintDraft.timeLimit;
    const label=durationLabel(seconds);
    sprintLabel.textContent=label.length>8 ? Math.floor(seconds/60)+':'+(seconds%60?'30':'00') : label;
    get('sprintDuration').value=label;
    get('sprintMinus').disabled=seconds===30;
    get('sprintPlus').disabled=seconds===maxMinutes*60;
  }
  get('sprintMinus').addEventListener('click',()=>adjustSprint(-30));
  get('sprintPlus').addEventListener('click',()=>adjustSprint(30));

  function setDescription(heading, note) {
    const course = selected.id === 'custom' ? custom : selected;
    const windowLabel = runner.seal && course.id!=='sprint' ? '20 秒连击' : course.id === 'endless'
      ? '10 公里后连击 10→5 秒'
      : comboLimit({course}) + ' 秒连击';
    const seasonal=season && form.hidden && course.id!=='custom' && course.id!=='sprint';
    const noReward=course.weights==='none' || ((seasonal || runner?.fortune) && (course.id==='warmup' || course.id==='beginner'));
    get('modeSummary').textContent = start.disabled || noReward ? heading : heading + ' · ' + windowLabel;
    if (seasonal) {
      note=season==='christmas' ? '圣诞上海 · 吃点心补体力，小心热红酒。' : '新年上海 · 吃年货补体力，跳过鞭炮。';
      if (course.timeLimit) note+= '时间到或心用完就结束。';
    } else if (form.hidden && course.id!=='sprint' && venue==='romance') {
      if (!loveRun(course)) note='吃甜点补体力，跳过亲热的情侣。'+(course.coffee?'玫瑰补一心。':'');
      if (runner.power) note='吃甜点补体力，出拳挡住狗粮。'+(course.coffee?'玫瑰补一心。':'');
      if (course.timeLimit) note+='时间到或心用完就结束。';
    } else if (form.hidden && !course.timeLimit && runner?.power && !isWaterScene(venue)) {
      note=course.food==='none' ? '自动捡起高低两处的哑铃，井盖已封好。' :
        '点击出拳打飞小吃，每 1 秒补一拳。';
    } else if (form.hidden && !course.timeLimit && runner?.noCoffee && !isWaterScene(venue)) {
      if (course.id==='hard') note='跳井盖，躲食物。哪吒不能喝冰美式。';
      else if (course.coffee && course.id!=='endless') note='哪吒不能喝冰美式，路过咖啡不会回血。';
    }
    const competitive=course.id==='sprint';
    get('sprintControls').hidden=!competitive;
    get('modeNotes').hidden=competitive;
    if (competitive) {
      showDiscipline('sprint',course.hurdles);
      if (course.hurdles) note='撞栏会坐倒减速';
      const tip=document.createElement('span');
      tip.textContent=note;
      get('modeSummary').append(tip);
    }
    if (runner.mermaid && !competitive && !start.disabled) note=venue==='beach'?
      '水下每秒回 '+swimRefill+'% 魔法，满了上岸，用完回海。':magicTip(venue);
    if (venue==='beach' && !competitive && !start.disabled && tide()!=='day') {
      const safe=!seaDanger(course);
      if (safe) note=note.replace('海胆和水母','障碍');
      else if (canSwim(venue,runner)) {
        // Keep the short preview readable. The pause tutorial covers timing.
        note=tide()==='cycle'?'白天躲水母，夜里躲鳗鱼。':'岸上跳过螃蟹，水下躲鳗鱼。';
        if (runner.seal) note='先游 12 秒，上岸跳满 500 米。'+note;
        if (runner.mermaid) note='魔法满了就上岸。'+note;
      } else note=note.replace('海胆',tide()==='night'?'螃蟹':'海胆和螃蟹').replace('肚子长刺','休息');
    }
    if (venue==='beach' && !competitive && !start.disabled && canSwim(venue,runner)) {
      if (!seaDanger(course)) note='本局没有障碍。按住上浮，松手下潜。';
      else if (form.hidden) {
        const level=course.id==='endless'?'水下难度逐渐提高':'水下'+seaNames[presetLevel(course)];
        note=level+' · '+note;
      } else {
        const hazards=tide()==='night'?'鳗鱼':tide()==='day'?'水母':'白天的水母和夜里的鳗鱼';
        const meal=runner.seal ? (custom.weights==='none'?'吃鱼':'吃鱼或企鹅')+'补满体力。' : '吃东西补体力。';
        note=hazards+'随水下难度增加。'+(custom.food==='none'?'本局不消耗体力。':meal);
      }
    }
    if (venue==='beach' && runner.seal && !competitive) note=note.replace('金罐','金飞鱼');
    get('modeNotes').textContent = note;
    get('modeNotes').scrollTop=0;
    if (form.hidden) {
      const park=!competitive && venue==='playland', beach=!competitive && venue==='beach';
      const supplies=['sport','energy'].filter(kind=>course[kind]).map(kind=>
        `<span class="mode-${kind}">${drinkLabel(kind,drinkAmounts[course.id]?.[kind],competitive?'stadium':venue,runner.seal)}</span>`);
      const rule=competitive?'全员同配速 · 金罐优先 · 同款刷新':beach?juiceRule(course):drinkRule;
      get('modeSupply').innerHTML=supplies.length
        ? supplies.join('')+'<p class="mode-rule">'+rule+'</p>'
        : '<p class="mode-rule">'+(park?'本关没有加速风车':beach?juiceRule(course):course.id==='custom'?'加速饮料未开启':'本模式没有加速饮料')+'</p>';
    }
  }

  function showModes() {
    form.hidden = true;
    list.hidden = false;
    modal.classList.remove('editing','beachSettings');
    back.setAttribute('aria-label','返回首页');
    get('modeTitle').textContent = '模式选择';
    for (const option of options) {
      option.setAttribute('aria-pressed',String(option.dataset.modeId === selected.id));
    }
    start.disabled = false;
    const copy=venue==='playland'?parkDetails:venue==='beach'?(runner.seal?sealDetails:coastDetails):
      runner.fortune || season ? fortuneDetails : details;
    let [heading,note]=copy[selected.id] || details[selected.id];
    if (selected.id!=='sprint') {
      if (runner.seal) heading=heading.replace(/哑铃|金币|奖券|爱心/g,'企鹅');
      else if (runner.fortune) heading=heading.replace(/哑铃|奖券|爱心/g,'金币');
      else if (venue==='romance') heading=heading.replace('哑铃','爱心');
      if (isWaterScene(venue) && !canSwim(venue,runner) && selected.id!=='timed') {
        const safe=selected.id==='warmup' || selected.id==='beginner';
        const food=venue==='playland'?'糖果':'海鲜', danger=venue==='playland'?'小丑盒':'海胆';
        note='沿岸跑，吃'+food+'补体力。'+(safe?'全程没有障碍。':'跳过'+danger+'。');
      }
      if (runner.seal && venue==='playland' && selected.id==='medium')
        note='糖果、充气鱼和玩具企鹅补满体力。按住上浮，松开下潜。';
      if (runner.seal && !isWaterScene(venue) && !season && venue!=='romance')
        note='长按蓄力，松开起跳。'+(selected.food==='none'?'不消耗体力。':'食物和企鹅补满体力。');
      if (runner.fortune && !season && !isWaterScene(venue) && venue!=='romance')
        note='捡金币，吃小吃补体力。';
      if (venue==='tokyo') note=note.replace('夜市小吃','日式小吃').replace('跳过小吃','跳过寿司和团子');
    }
    setDescription(heading,note);
    start.querySelector('span').textContent = '确认模式';
  }

  function juiceRule(course) {
    if (!course.sport && !course.energy) return canSwim('beach',runner)?'本局没有果汁和飞鱼':'本局没有果汁';
    if (runner.seal) {
      if (course.id==='custom' && course.food==='none') return '无需体力 · 水下吃飞鱼加速';
      return '岸上喝果汁 · 水下吃飞鱼加速';
    }
    return canSwim('beach',runner)?'水下变成蓝、金飞鱼 · 加速不叠加':'喝果汁加速 · 加速不叠加';
  }

  function syncScene() {
    const scene=sceneFor(runner,custom);
    const beach=isWaterScene(scene), park=scene==='playland';
    eventRow.hidden=scene!=='stadium';
    if (!eventRow.hidden) showDiscipline('custom',custom.hurdles);
    const reward={penguin:'企鹅',coin:'金币',ticket:'奖券',heart:'爱心',dumbbell:'哑铃'}[pickupKind(scene,runner)];
    rewardRow.firstElementChild.textContent=reward;
    rewardRow.setAttribute('aria-label',reward);
    modal.classList.toggle('beachSettings',beach);
    const swimming=canSwim(scene,runner);
    waterRow.hidden=scene!=='beach' || !swimming;
    danger.lastChild.textContent=park ? (swimming?'小丑·水母':'小丑盒') : beach ? (swimming?'海胆水母':'海胆') : '井盖';
    if (scene==='beach' && tide()!=='day') danger.lastChild.textContent=swimming?'海陆障碍':tide()==='night'?'螃蟹':'海胆螃蟹';
    if (park) danger.setAttribute('aria-label',swimming?'弹簧小丑盒和充气水母':'弹簧小丑盒');
    else danger.removeAttribute('aria-label');
    heal.lastChild.textContent=park?'AD 钙奶':beach?'热带水果':scene==='christmas'?'平安果':scene==='romance'?'玫瑰花':'冰美式';
    if (scene==='beach' && swimming && tide()!=='day') heal.lastChild.textContent='水果珍珠';
    heal.dataset.toggle=beach?'fruit':'coffee';
    const dangerIcon=hazardIcon(park,beach,runner,tide());
    const healIcon=park?milk:beach?'pineapple':scene==='christmas'?'apple':scene==='romance'?'rose':'coffee';
    for (const [button,src] of [[danger,dangerIcon],[heal,spriteUrl(healIcon)]]) {
      const image=button.querySelector('img');
      if (image.getAttribute('src')!==src) image.src=src;
    }
    const group=form.querySelector('.mode-drinks');
    const noFood=custom.food==='none';
    const type=scene==='beach' ? runner.seal?(noFood?'seal-free':'seal'):'beach' : park?'park':'drink';
    if (group.dataset.type!==type) {
      group.dataset.type=type;
      group.setAttribute('aria-label',park?'加速风车':scene==='beach'?'海岛果汁':'加速饮料');
      for (const button of group.querySelectorAll('[data-toggle]'))
        button.innerHTML=drinkLabel(button.dataset.toggle,'',scene,runner.seal,noFood);
    }
    get('modeDrinkRule').textContent=scene==='beach'?juiceRule(custom):drinkRule;
    if (beach) custom.fruit??=true;
    return {scene,beach,reward};
  }

  function customNote(scene) {
    if (scene==='playland') {
      const play=runner.seal?'跳满 500 米入球池。':canSwim(scene,runner)?'按住上浮，松开下潜。':'沿岸跑，不能下水。';
      if (custom.food==='none') return '无食物，不消耗体力。'+play;
      if (runner.seal && custom.weights!=='none') return '糖果、充气鱼和玩具企鹅补满体力。'+play;
      return (canSwim(scene,runner)?'糖果和充气鱼补体力。':'吃糖果补体力。')+play;
    }
    if (custom.food==='none' && (scene==='beach' || runner.fortune || runner.seal || isHoliday(scene)))
      return '无食物，不消耗体力。'+(runner.seal?(scene==='beach'?'按住上浮，松开下潜。':'按住蓄力，松手起跳。'):'');
    if (runner.seal) return (scene==='beach'?'先游 12 秒，上岸跳满 500 米再下水。':'按住蓄力，松手起跳。')+
      (custom.weights==='none'?'食物补满体力。':'食物和企鹅补满体力。');
    if (scene==='stadium') {
      if (runner.fortune && custom.food!=='none') return '吃小吃补体力。食物选「无」可关闭体力消耗。';
      if (custom.hurdles && runner.power) return '出拳打飞栏架，撞到栏架会坐倒减速。';
      if (custom.hurdles) return '跳起来跨栏，撞栏会坐倒减速，不扣血。';
      if (runner.power && (custom.sport || custom.energy)) return '在江湾体育场跑步，路过饮料就能自动拿到。';
      if (isDrinkTrack(custom)) {
        return custom.sport || custom.energy ? '在江湾体育场跳起来捡饮料，冲刺加速！' : '在江湾体育场自由跑，全程没有道具。';
      }
      return '在江湾体育场自由跑，保留角色原有能力。';
    }
    if (scene==='beach') {
      if (runner.power) return custom.wells ? '海鲜管饱，食物和海胆都能打飞。' : '吃海鲜管饱。打飞的食物不算吃到。';
      if (runner.duo && custom.wells) return '海鲜管饱。同伴吞海胆后，肚子长刺 10 秒。';
      if (runner.surf || runner.diver) return '上岸吃海鲜，入海吃鱼。按住上浮，松开下潜。';
      return custom.fruit ? '沿海滩跑，吃海鲜管饱，热带水果补一心。' : '沿海滩跑，每 10 秒要吃一次海鲜。';
    }
    if (scene==='christmas') {
      return runner.steadyPace
        ? '热红酒管饱 15 秒。'+runner.name+'冒星 3 秒，配速不变。'
        : '热红酒管饱 15 秒。眩晕减速 3 秒后，从慢速逐档恢复。';
    }
    if (scene==='festival') {
      if (runner.duo) return '吃年货补体力。同伴代吃不管饱，小心鞭炮！';
      if (runner.noCoffee && custom.coffee) return '吃年货补体力，躲鞭炮。哪吒不能喝冰美式。';
      return '躲开鞭炮。年货管饱 10 秒，大餐 15 秒。';
    }
    if (scene==='romance') {
      const tip=runner.power?'出拳挡住狗粮。':'跳过亲热的情侣。';
      return '甜点补体力，留意热红酒。'+tip+(custom.coffee?'玫瑰补心。':'');
    }
    const meal=scene==='tokyo'?'寿司和团子':'夜市小吃';
    if (runner.fortune) return '记得吃'+meal+'补充体力。';
    if (custom.weights==='none' && !custom.wells) {
      return custom.food==='none' ? '沿途没有食物和井盖。' : '跳过'+meal+'，避开空中食物。';
    }
    if (runner.power) {
      if (custom.food!=='none') return '出拳打飞'+meal+'，每秒补一拳。';
      return custom.weights==='none' ? '井盖已封好。' : '沿途自动捡哑铃，井盖已封好。';
    }
    if (custom.wells && runner.steadyPace) return runner.name+'掉井起身后，保持原来的配速。';
    if (custom.wells) return custom.pace==='slow' ? '掉进井盖后停下哭一会儿，计时继续。' :
      '掉井后从慢速起步，每 '+recoveryStep(runner)+' 秒提一档。';
    return custom.food==='none' ? '没有食物挡路，跳起来捡哑铃。' : '跳过'+meal+'，沿途收集哑铃。';
  }

  // Keep both quantities so switching goals never reinterprets km as minutes.
  function showGoal() {
    const timed=Boolean(custom.timeLimit);
    const unlimited=!timed && custom.target===null;
    const unit=timed?'分钟':'公里';
    byDistance.setAttribute('aria-pressed',String(!timed && !unlimited));
    byTime.setAttribute('aria-pressed',String(timed));
    infinity.setAttribute('aria-pressed',String(unlimited));
    get('modeUnit').textContent=unit;
    const step=timed?' 30 秒':'一公里';
    minus.setAttribute('aria-label','减少'+step);
    plus.setAttribute('aria-label','增加'+step);
    quantity.setAttribute('aria-label','自定义'+unit+'数');
    quantity.disabled=unlimited;
    quantity.placeholder=unlimited?'不限':'';
    quantity.step=timed?'0.5':'0.0001';
    quantity.min=timed?'0.5':'1';
    if (timed) quantity.max=maxMinutes;
    else quantity.removeAttribute('max');
    quantity.value=timed?minutes:unlimited?'':finiteKm;
    updateSettings();
  }

  function updateSettings() {
    const {scene,beach,reward}=syncScene();
    updateScrollHint();
    const timed=Boolean(custom.timeLimit);
    const unlimited=quantity.disabled;
    const value=quantity.valueAsNumber;
    // Convert once in tenths of a meter, preserving the exact half-marathon target.
    const tenths=Math.round(value*10000);
    const distanceOk=Number.isSafeInteger(tenths) && tenths/10000===value ||
      Number.isInteger(value) && Number.isSafeInteger(value*1000);
    const valid=unlimited || (value>=Number(quantity.min) && (timed ? Number.isInteger(value*2) && value<=maxMinutes : distanceOk));
    quantity.setAttribute('aria-invalid',String(!valid));
    minus.disabled = unlimited || value<=Number(quantity.min);
    plus.disabled = unlimited || (timed && value>=maxMinutes);
    for (const button of settings) {
      const key=button.dataset.setting;
      const value=key==='seaLevel' ? custom.wells && presetLevel(custom) : custom[key];
      button.setAttribute('aria-pressed',String(value===button.dataset.value));
    }
    for (const button of toggles) {
      button.setAttribute('aria-pressed',String(custom[button.dataset.toggle]));
    }
    start.disabled = !valid;
    if (!valid) {
      if (timed) setDescription('检查分钟数','每次增减半分钟，可填 0.5 到 '+maxMinutes+' 分钟。');
      else setDescription('检查公里数', '至少 1 公里，可输入四位小数。');
      return;
    }
    if (timed) {
      minutes=value;
      custom.timeLimit=minutes*60;
      setDescription('限时 '+durationLabel(custom.timeLimit),scene==='stadium'||scene==='playland'?customNote(scene):timedNote);
      return;
    }
    if (!unlimited) {
      finiteKm=value;
      custom.target=Number.isInteger(value) ? value*1000 : tenths/10;
    }
    const amount=({none:'无',few:'少量',normal:'适量',many:'大量'})[custom.weights]+reward;
    const coffee=custom.coffee && !beach;
    const healing=scene==='romance' ? '玫瑰补心' : scene==='christmas' ? '平安果补心' : runner.noCoffee ? '' : '咖啡加血';
    const heading=coffee && healing ? amount+' · '+healing : amount;
    const note=coffee && runner.noCoffee && scene!=='romance' && !isHoliday(scene)
      ? '哪吒不能喝冰美式，路过咖啡不会回血。' : customNote(scene);
    setDescription(heading,note);
  }

  function showCustom() {
    beforeCustom = {selected, custom:{...custom}, finiteKm, minutes};
    if (selected.id!=='custom') {
      // Copy the selected course and its effective scene, including character
      // rules. Switching to a preset must replace any prior custom draft.
      const scene=venue;
      custom={...selected,id:template.id,name:template.name,scene};
      const safe=selected.id==='warmup' || selected.id==='beginner';
      if (isWaterScene(scene)) {
        custom.coffee=false;
        custom.fruit=true;
        custom.wells=!safe;
        if (scene==='beach') custom.seaLevel=presetLevel(selected);
        if (custom.food==='none') custom.food='few';
      } else if (safe && (runner.fortune || isHoliday(scene))) {
        custom.food='few';
        if (scene!=='romance' || runner.fortune) custom.weights='none';
      }
    }
    custom.scene=venue;
    if (custom.timeLimit) minutes=custom.timeLimit/60;
    else if (custom.target!==null) finiteKm=Number((custom.target/1000).toFixed(4));
    selected = custom;
    list.hidden = true;
    modal.classList.add('editing');
    form.hidden = false;
    modal.scrollTop=0;
    get('modeTitle').textContent = '自定义夜跑';
    back.setAttribute('aria-label','返回模式选择');
    start.querySelector('span').textContent = '保存设置';
    showGoal();
    form.scrollTop=0;
    back.focus({preventScroll:true});
  }

  function close() {
    if (modal.open) modal.close();
    if (runner?.self) list.querySelector('[data-mode-id="beginner"] .mode-icon').style.removeProperty('background-image');
  }

  function focusOption(option) {
    option.focus({preventScroll:true});
    option.scrollIntoView({block:'nearest'});
  }

  function goBack() {
    if (!form.hidden) {
      modal.scrollTop=0;
      ({selected,custom,finiteKm,minutes} = beforeCustom);
      form.hidden=true;
      refreshCalendar();
      focusOption(list.querySelector('[data-mode-id="custom"]'));
      return;
    }
    close();
    onBack();
  }

  function refreshCalendar() {
    if (!runner) return;
    venue=map(runner);
    season=isHoliday(venue) && venue!=='romance'?venue:null;
    const park=venue==='playland',beach=venue==='beach',love=venue==='romance';
    const day=romanceDay(),recommend=day==='valentine'?'love214':day==='qixi'?'love770':null;
    for (const option of options.slice(0,romancePresets.length)) {
      option.hidden=!love;
      const today=option.dataset.modeId===recommend;
      option.classList.toggle('recommended',today);
      option.style.order=today?'-1':'';
    }
    if (!love && loveRun(selected)) selected=defaultMode;
    list.querySelector('[data-mode-id="easy"] .mode-icon').style.backgroundImage=
      runner.seal ? 'url('+penguinIcon(park)+')' : 'url(./assets/'+pickupSprite(pickupKind(venue,runner))+'.png)';
    const meal=park?candies[0]:beach?(tide()==='night'?'night-oyster':'lobster'):love?'love-cake':venue==='tokyo'?'sushi':venue==='christmas'?'gingerbread':season?'jiaozi':'burger';
    list.querySelector('[data-mode-id="medium"] .mode-icon').style.backgroundImage='url(./assets/'+foodSprite(venue,meal)+'.png)';
    const hard=list.querySelector('[data-mode-id="hard"] .mode-icon');
    hard.style.backgroundImage='url('+hazardIcon(park,beach,runner,tide())+')';
    hard.style.backgroundSize=beach?'400% 100%':'';
    hard.style.backgroundPosition=beach?'0 0':'';
    if (!modal.open) return;
    if (form.hidden) showModes();
    else {
      custom.scene=venue;
      updateSettings();
    }
  }

  function open(initial,activeRunner,avatarUrl) {
    runner=activeRunner;
    list.querySelector('[data-mode-id="beginner"] .mode-icon').style.backgroundImage=
      'url('+(avatarUrl || spriteUrl((runner?.prefix || '')+'avatar'))+')';
    sprintDraft={...sprint,hurdles:initial?.id==='sprint' && Boolean(initial.hurdles)};
    if (initial?.id==='sprint') sprintDraft.timeLimit=initial.timeLimit;
    adjustSprint(0);
    selected=initial?.id==='sprint' ? sprintDraft : allPresets.find(mode=>mode.id===initial?.id) || defaultMode;
    if (initial?.id === 'custom') {
      // Pre-drink saved runs have neither flag. Keep their original route.
      custom = {sport:false,energy:false,...initial};
      delete custom.duel;
    }
    refreshCalendar();
    showModes();
    if (!modal.open) modal.showModal();
    updateScrollHint();
    modal.scrollTop = 0;
    list.scrollTop = 0;
    focusOption(list.querySelector('[aria-pressed="true"]'));
  }

  for (const option of options) {
    option.addEventListener('click', () => {
      if (option.dataset.modeId === 'custom') return showCustom();
      selected = option.dataset.modeId==='sprint' ? sprintDraft : allPresets.find(mode=>mode.id===option.dataset.modeId);
      showModes();
    });
  }
  for (const hurdles of [false,true]) {
    const event=hurdles?'Hurdles':'Run';
    get('sprint'+event).addEventListener('click',()=>{
      sprintDraft.hurdles=hurdles;
      showModes();
    });
    get('custom'+event).addEventListener('click',()=>{
      custom.hurdles=hurdles;
      updateSettings();
    });
  }
  for (const button of settings) {
    button.addEventListener('click', () => {
      if (button.dataset.setting==='seaLevel') custom.wells=true;
      custom[button.dataset.setting] = button.dataset.value;
      updateSettings();
    });
  }
  for (const button of toggles) {
    button.addEventListener('click', () => {
      const key = button.dataset.toggle;
      custom[key] = !custom[key];
      updateSettings();
    });
  }
  function changeQuantity(delta) {
    const next=custom.timeLimit ? minutes+delta/2 : finiteKm+delta;
    quantity.value=Math.max(Number(quantity.min),Number(next.toFixed(4)));
    updateSettings();
  }
  minus.addEventListener('click',()=>changeQuantity(-1));
  plus.addEventListener('click',()=>changeQuantity(1));
  byDistance.addEventListener('click',()=>{
    delete custom.timeLimit;
    custom.target=finiteKm*1000;
    showGoal();
  });
  byTime.addEventListener('click',()=>{
    custom.target=null;
    custom.timeLimit=minutes*60;
    showGoal();
  });
  infinity.addEventListener('click', () => {
    custom.target = quantity.disabled ? finiteKm*1000 : null;
    delete custom.timeLimit;
    showGoal();
  });
  quantity.addEventListener('input',updateSettings);
  start.addEventListener('click', () => {
    // Keep dormant land pickups and hurdles when another map uses fruit.
    if (selected.id === 'custom') selected=custom;
    close();
    onStart({...selected});
  });

  modal.addEventListener('cancel', event => {
    event.preventDefault();
    goBack();
  });
  modal.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.target === quantity && event.key === 'Enter') {
      event.preventDefault();
      quantity.blur();
    }
  });
  return {open, close, refreshCalendar};
}
