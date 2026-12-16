import {comboLimit, presets, recoveryStep, sceneFor, isHoliday} from './race.js?v=night19';
import {spriteUrl} from './assets.js?v=night21';

const details = {
  beginner: ['慢速 · 少量哑铃', '没有食物挡路，跳起来捡哑铃。'],
  easy: ['慢速 · 少量哑铃', '跳过小吃，偶尔能捡到冰美式补一心。'],
  medium: ['中速 · 适量哑铃', '半马夜市小吃更多，冰美式能补一心。'],
  hard: ['快速 · 大量哑铃', '跳过井盖，从空中食物下跑过。冰美式加血。'],
  endless: ['哑铃渐多', '8–10、18–20 km 提速，每 50 km 折返。'],
  custom: ['自由设置', '自选背景、距离、配速、食物和奖励。']
};
const fortuneDetails = {
  beginner:['慢速 · 有小吃，无金币','年货补到 10 秒，大餐补到 15 秒。'],
  easy:['慢速 · 少量金币','吃年货，跳过鞭炮，偶尔有冰美式补一心。'],
  medium:['中速 · 适量金币','年货管饱，冰美式补一心，金币要捡齐！'],
  hard:['快速 · 大量金币','掉井每 5 秒恢复一档，饭点照常倒计时。'],
  endless:['金币渐多','8–10、18–20 km 提速，每 50 km 折返。'],
  custom:['金币数量可选','给财神留点吃的，至少要有少量食物。']
};
const coastDetails = {
  beginner:['慢速 · 少量哑铃','沙滩吃美食，入海吃鱼。小白没有海胆和水母。'],
  easy:['慢速 · 少量哑铃','避开海胆和水母，沙滩上的热带水果补一心。'],
  medium:['中速 · 适量哑铃','10 秒不吃扣一心。沙滩吃美食，海里吃鱼。'],
  hard:['快速 · 大量哑铃','跳过海胆，按住上浮、松开下潜躲水母。'],
  endless:['哑铃渐多','海陆交替，逐渐加速。每 50 km 折返。'],
  custom:['自由设置','选海滩可以下海游泳，选城市就专心跑步。']
};
const icons = {beginner:'avatar', easy:'dumbbell', medium:'burger', hard:'well', endless:'trophy'};
const fields = [
  ['scene','背景',[['shanghai','上海'],['tokyo','东京'],['festival','上海<small>（新年限定）</small>'],['christmas','上海<small>（圣诞限定）</small>'],['beach','海滩']]],
  ['pace','配速',[['slow','慢'],['medium','中'],['fast','快']]],
  ['food','食物',[['none','无'],['few','少'],['many','多']]],
  ['weights','哑铃',[['few','少'],['many','多']]]
];

function modeButton(preset) {
  const icon = icons[preset.id];
  const glyph = icon
    ? '<span class="mode-icon" style="background-image:url(./assets/' + icon + '.png)"></span>'
    : '<span class="mode-sliders"><i></i><i></i><i></i></span>';
  const distance = preset.target === null ? '无限' : (preset.target/1000) + ' km';
  const label = preset.id === 'custom' ? '自由设置' : distance;
  return '<button type="button" class="mode-option" data-mode-id="' + preset.id + '">' +
    '<span aria-hidden="true">' + glyph + '</span>' +
    '<span><b>' + preset.name + '</b><small>' + label + '</small></span></button>';
}

function settingRow([key, title, options]) {
  return '<div class="mode-row mode-' + key + '" role="group" aria-label="' + title + '"><span>' + title + '</span>' +
    options.map(([value,label]) => '<button type="button" data-setting="' + key +
      '" data-value="' + value + '">' + label + '</button>').join('') + '</div>';
}

export function createModePicker(onStart, onBack) {
  const modal = document.createElement('dialog');
  modal.id = 'modePicker';
  modal.setAttribute('aria-labelledby','modeTitle');
  modal.innerHTML = `
    <div class="mode-panel">
      <header>
        <button id="modeBack" type="button" class="control" aria-label="返回首页"><span></span></button>
        <h2 id="modeTitle">选择难度</h2>
      </header>
      <div id="modeList" role="group" aria-label="跑步模式">
        ${presets.map(modeButton).join('')}
      </div>
      <div id="modeForm" hidden>
        <div class="mode-row mode-distance">
          <label for="modeDistance">公里</label>
          <button type="button" id="modeMinus" aria-label="减少一公里">−</button>
          <input id="modeDistance" aria-label="自定义公里数" type="number" inputmode="numeric"
                 autocomplete="off" min="1" step="1" required>
          <button type="button" id="modePlus" aria-label="增加一公里">+</button>
          <button type="button" id="modeInfinity">无限</button>
        </div>
        ${fields.map(settingRow).join('')}
        <div class="mode-switches">
          <button type="button" data-toggle="wells"><img src="./assets/well.png" alt="">井盖</button>
          <button type="button" data-toggle="coffee"><img src="./assets/coffee.png" alt="">冰美式</button>
        </div>
      </div>
      <div id="modeDetails" aria-live="polite">
        <strong id="modeSummary"></strong>
        <p id="modeNotes"></p>
      </div>
      <button id="modeStart" class="action" type="button">
        <i aria-hidden="true"></i><span>确认难度</span>
      </button>
    </div>`;
  document.body.append(modal);

  const get = id => modal.querySelector('#' + id);
  const back = get('modeBack');
  const start = get('modeStart');
  const list = get('modeList');
  const form = get('modeForm');
  const distance = get('modeDistance');
  const infinity = get('modeInfinity');
  const minus = get('modeMinus');
  const plus = get('modePlus');
  const options = [...modal.querySelectorAll('[data-mode-id]')];
  const settings = [...modal.querySelectorAll('[data-setting]')];
  const toggles = [...modal.querySelectorAll('[data-toggle]')];
  const beachButton=form.querySelector('[data-setting="scene"][data-value="beach"]');
  const noFood=form.querySelector('[data-setting="food"][data-value="none"]');
  const rewardRow=form.querySelector('[data-setting="weights"]').parentElement;
  const [danger,heal]=toggles;
  let selected;
  let runner;
  let custom = {...presets.find(mode => mode.id === 'custom')};
  let finiteKm = custom.target / 1000;
  let beforeCustom;

  function setDescription(heading, note) {
    const course = selected.id === 'custom' ? custom : selected;
    const windowLabel = course.id === 'endless'
      ? '10 公里后连击 10→5 秒'
      : comboLimit({course}) + ' 秒连击';
    get('modeSummary').textContent = start.disabled || (runner?.fortune && course.id==='beginner') ? heading : heading + ' · ' + windowLabel;
    if (form.hidden && !start.disabled && runner?.power) {
      note=course.food==='none' ? '自动捡起高低两处的哑铃，井盖已封好。' :
        '点击出拳打飞小吃，每 1 秒补一拳。';
    } else if (form.hidden && !start.disabled && runner?.noCoffee) {
      if (course.id==='hard') note='跳过井盖，从空中食物下跑过。哪吒不能喝冰美式。';
      else if (course.coffee && course.id!=='endless') note='哪吒不能喝冰美式，路过咖啡不会回血。';
    }
    get('modeNotes').textContent = note;
    get('modeNotes').scrollTop=0;
  }

  function showModes() {
    form.hidden = true;
    list.hidden = false;
    modal.classList.remove('editing','beachSettings');
    back.setAttribute('aria-label','返回首页');
    get('modeTitle').textContent = '选择难度';
    for (const option of options) {
      option.setAttribute('aria-pressed',String(option.dataset.modeId === selected.id));
    }
    start.disabled = false;
    setDescription(...(runner?.surf ? coastDetails : runner?.fortune ? fortuneDetails : details)[selected.id]);
    start.querySelector('span').textContent = '确认难度';
  }

  // The selected native scene is a preview. Only tapping a scene pins it
  // to the custom run, so changing runners still works before that.
  function syncScene() {
    const scene=sceneFor(runner,custom);
    const beach=scene==='beach';
    const coins=runner.fortune || isHoliday(scene);
    const reward=coins?'金币':'哑铃';
    noFood.disabled=Boolean(beach || coins);
    rewardRow.firstElementChild.textContent=reward;
    rewardRow.setAttribute('aria-label',reward);
    modal.classList.toggle('beachSettings',beach);
    danger.lastChild.textContent=beach ? runner.surf?'海胆水母':'海胆' : '井盖';
    heal.lastChild.textContent=beach?'热带水果':scene==='christmas'?'平安果':'冰美式';
    heal.dataset.toggle=beach?'fruit':'coffee';
    const dangerIcon=beach?'urchin':runner.power?'lid':'well';
    const healIcon=beach?'pineapple':scene==='christmas'?'apple':'coffee';
    for (const [button,icon] of [[danger,dangerIcon],[heal,healIcon]]) {
      const image=button.querySelector('img'), src=spriteUrl(icon);
      if (image.getAttribute('src')!==src) image.src=src;
    }
    if (beach) custom.fruit??=true;
    return {scene,beach,reward};
  }

  function customNote(scene) {
    if (scene==='beach') {
      if (runner.power) return custom.wells ? '海鲜管饱，食物和海胆都能打飞。' : '吃海鲜管饱。打飞的食物不算吃到。';
      if (runner.duo && custom.wells) return '海鲜管饱。同伴吞海胆后，肚子长刺 10 秒。';
      if (runner.surf) return '上岸吃海鲜，入海吃鱼。按住上浮，松开下潜。';
      return custom.fruit ? '沿海滩跑，吃海鲜管饱，热带水果补一心。' : '沿海滩跑，每 10 秒要吃一次海鲜。';
    }
    if (scene==='christmas') {
      return runner.steadyPace
        ? '热红酒管饱 15 秒。十五冒星 3 秒，配速不变。'
        : '热红酒管饱 15 秒。眩晕减速 3 秒后，从慢速逐档恢复。';
    }
    if (scene==='festival') {
      if (runner.duo) return '吃年货续饭点。同伴代吃不管饱，小心鞭炮！';
      if (runner.noCoffee && custom.coffee) return '吃年货续饭点，躲鞭炮。哪吒不能喝冰美式。';
      return '捡金币，躲鞭炮。年货管饱 10 秒，大餐 15 秒。';
    }
    const meal=scene==='tokyo'?'寿司和团子':'夜市小吃';
    if (runner.fortune) return '吃'+meal+'续饭点，沿途捡金币。';
    if (runner.power) return custom.food==='none' ? '沿途自动捡哑铃，井盖已封好。' : '出拳打飞'+meal+'，每秒补一拳。';
    if (custom.wells && runner.steadyPace) return '十五掉井起身后，保持原来的配速。';
    if (custom.wells) return custom.pace==='slow' ? '掉进井盖后停下哭一会儿，计时继续。' :
      '掉井后从慢速起步，每 '+recoveryStep(runner)+' 秒提一档。';
    return custom.food==='none' ? '没有食物挡路，跳起来捡哑铃。' : '跳过'+meal+'，沿途收集哑铃。';
  }

  function updateSettings() {
    const {scene,beach,reward}=syncScene();
    const unlimited = custom.target === null;
    const km = distance.valueAsNumber;
    const valid = unlimited || (km >= 1 && Number.isInteger(km) && Number.isSafeInteger(km*1000));
    distance.disabled = unlimited;
    distance.setAttribute('aria-invalid',String(!valid));
    minus.disabled = unlimited || km <= 1;
    plus.disabled = unlimited;
    infinity.setAttribute('aria-pressed',String(unlimited));
    for (const button of settings) {
      const key=button.dataset.setting;
      const value=key==='scene' ? scene : key==='food' && noFood.disabled && custom.food==='none' ? 'few' : custom[key];
      button.setAttribute('aria-pressed',String(value===button.dataset.value));
    }
    for (const button of toggles) {
      button.setAttribute('aria-pressed',String(custom[button.dataset.toggle]));
    }
    start.disabled = !valid;
    if (!valid) {
      setDescription('检查公里数', '请输入大于 0 的整数公里数。');
      return;
    }
    if (!unlimited) {
      finiteKm = km;
      custom.target = km*1000;
    }
    const amount=(custom.weights==='many'?'大量':'少量')+reward;
    const coffee=custom.coffee && !beach;
    const healing=scene==='christmas' ? '平安果补心' : runner.noCoffee ? '' : '咖啡加血';
    const heading=coffee && healing ? amount+' · '+healing : amount;
    const note=coffee && runner.noCoffee && !isHoliday(scene)
      ? '哪吒不能喝冰美式，路过咖啡不会回血。' : customNote(scene);
    setDescription(heading,note);
  }

  function showCustom() {
    beforeCustom = {selected, custom:{...custom}, finiteKm};
    selected = custom;
    list.hidden = true;
    modal.classList.add('editing');
    form.hidden = false;
    modal.scrollTop=0;
    get('modeTitle').textContent = '自定义夜跑';
    back.setAttribute('aria-label','返回难度选择');
    start.querySelector('span').textContent = '保存设置';
    distance.value = custom.target === null ? '' : finiteKm;
    updateSettings();
    back.focus({preventScroll:true});
  }

  function close() {
    if (modal.open) modal.close();
  }

  function goBack() {
    if (!form.hidden) {
      modal.scrollTop=0;
      ({selected,custom,finiteKm} = beforeCustom);
      showModes();
      modal.querySelector('[data-mode-id="custom"]').focus({preventScroll:true});
      return;
    }
    close();
    onBack();
  }

  function open(initial,activeRunner,surfUnlocked=false) {
    runner=activeRunner;
    const fortune=Boolean(runner.fortune);
    const surf=Boolean(runner.surf);
    modal.classList.toggle('surfModes',surf);
    beachButton.hidden=!surfUnlocked;
    list.querySelector('[data-mode-id="medium"] .mode-icon').style.backgroundImage=
      'url(./assets/'+(surf?'lobster':'burger')+'.png)';
    list.querySelector('[data-mode-id="beginner"] .mode-icon').style.backgroundImage=
      'url('+spriteUrl((runner?.prefix || '')+'avatar')+')';
    list.querySelector('[data-mode-id="hard"] .mode-icon').style.backgroundImage=
      'url(./assets/'+(surf?'urchin':runner?.power?'lid':'well')+'.png)';
    list.querySelector('[data-mode-id="easy"] .mode-icon').style.backgroundImage=
      'url(./assets/'+(fortune ? 'coin' : 'dumbbell')+'.png)';
    selected = presets.find(mode => mode.id === initial?.id) || presets[0];
    if (initial?.id === 'custom') {
      custom = {...initial};
      if (custom.target !== null) finiteKm = custom.target / 1000;
    }
    if (initial?.id!=='custom' || (custom.scene==='beach' && beachButton.hidden)) delete custom.scene;
    showModes();
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  }

  for (const option of options) {
    option.addEventListener('click', () => {
      if (option.dataset.modeId === 'custom') return showCustom();
      selected = presets.find(mode => mode.id === option.dataset.modeId);
      showModes();
    });
  }
  for (const button of settings) {
    button.addEventListener('click', () => {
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
  function changeKm(delta) {
    distance.value = Math.max(1, finiteKm + delta);
    updateSettings();
  }
  minus.addEventListener('click',()=>changeKm(-1));
  plus.addEventListener('click',()=>changeKm(1));
  infinity.addEventListener('click', () => {
    custom.target = custom.target === null ? finiteKm*1000 : null;
    distance.value = custom.target === null ? '' : finiteKm;
    updateSettings();
  });
  distance.addEventListener('input',updateSettings);
  back.addEventListener('click',goBack);
  start.addEventListener('click', () => {
    if (selected.id === 'custom') {
      selected={...custom};
      const scene=sceneFor(runner,custom);
      if ((runner.fortune || isHoliday(scene) || scene==='beach') && selected.food==='none') selected.food='few';
      if (scene==='beach') selected.coffee=false;
    }
    close();
    onStart({...selected});
  });

  modal.addEventListener('cancel', event => {
    event.preventDefault();
    goBack();
  });
  modal.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.target === distance && event.key === 'Enter') {
      event.preventDefault();
      distance.blur();
    }
  });
  return {open, close};
}
