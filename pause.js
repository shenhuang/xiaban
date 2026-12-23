import {comboSteps,comboLimit,liftPoints,mealSeconds,isDrinkTrack,isSprint} from './race.js?v=night92';
import {grades,trickTier,trickPoints,edgePoints} from './snowboard.js?v=night92';
import {seaDanger} from './tide.js?v=night99';
import {magicTip} from './mermaid.js?v=night74';

// Keep the optional reference short and specific to the current run.
function tips(s) {
  const {course:c,runner:r,scene}=s,park=scene==='playland';
  if (s.board) return [
    ['轻点','跳上障碍加速，末端再跳'],
    ['长按','转三圈，亮圈松手做动作'],
    ['压线','黄黑条纹起跳 +'+edgePoints+' 分'],
    ['连招','每招 +'+trickPoints(1)+' 起，落雪断连'],
    ['摔倒','扣一心，不扣分']
  ];
  if (s.chase) return [
    ['起跳',park?'拿风车，跨路障':scene==='beach'?'喝果汁，跨路障':'喝饮料，跨路障'],
    ['小心','撞路障减速，被狗咬扣一心'],
    ['补心',c.coffee?(park?'AD 钙奶':'医药包')+'补一心':'本局不能补心']
  ];
  if (isSprint(c)) return c.hurdles ?
    [['跨栏','跳过栏架，空中拿饮料'],['撞栏','坐倒后从慢速起跑，计时继续']] :
    [['竞速','全员同配速，跳起拿饮料'],['加速','金罐优先，同款刷新']];
  if (r.mermaid) return magicTip(scene).split('。').filter(Boolean).map(t=>['',t]);
  if (r.seal) {
    const food=['食物'];
    if (c.weights!=='none') food.push(park?'玩具企鹅':'企鹅');
    if (c.energy) food.push(park?'金色风车':scene==='beach'?'金飞鱼':'能量饮料');
    const rows=[['跳跃','按住蓄力，松手或蓄满起跳']];
    if (s.sea) rows.push(['入水',park?'跳满 500 米入球池':'岸上跳满 500 米下水'],['水下','按住上浮，松手下潜']);
    rows.push(['体力',s.hungry?food.join('、')+'补满体力':'本局不消耗体力']);
    if (scene==='beach' && c.sport && s.hungry) rows.push(['椰汁','接下来 3 跳，体力消耗减半']);
    if (scene==='beach' && c.energy) rows.push(['芒果汁','下一跳更高更远，增加 20%']);
    return rows;
  }
  if (isDrinkTrack(c)) return [
    c.hurdles ? ['跨栏',r.power?'出拳打倒栏架':'跳过栏架，撞栏会坐倒']:['竞速','保留角色能力'],
    ['饮料',!(c.sport||c.energy)?'本局没有饮料':r.power?'经过时自动拾取':r.flight?'长按悬停，松手落地':'跳起拿饮料加速']
  ];
  if (!s.hungry && (s.sea || s.holiday || r.fortune))
    return s.sea?.canSwim ? [['水下','按住上浮，松开下潜'],['体力','本局不消耗体力']] : [['体力','本局不消耗体力']];
  if (s.sea) {
    const danger=park?'小丑盒':c.tide==='night'?'螃蟹':c.tide==='cycle'?'海胆和螃蟹':'海胆';
    const rows=[];
    if (s.sea.canSwim) rows.push(['水下','按住上浮，松手下潜']);
    else if (seaDanger(c)) rows.push(['岸上',(r.power?'出拳打飞':'跳过')+danger]);
    rows.push(['体力','10 秒不吃扣一心']);
    if (c.fruit!==false) rows.push(['补心',park?'AD 钙奶':s.sea.canSwim && c.tide!=='day'?'水果和夜潜珍珠':'水果']);
    if (r.duo && seaDanger(c)) rows.push(['同伴','每 10 秒能代吃一次']);
    if (r.power) rows.push(['食物','直接吃才补体力']);
    return rows;
  }
  if (scene==='romance') return [
    ['情侣',r.power?'出拳挡住狗粮':'跳过去'],
    ['体力','吃甜点，10 秒不吃扣一心'],
    ...(c.coffee?[['补心','捡玫瑰']]:[]),...(r.duo?[['同伴','代吃不补体力']]:[])
  ];
  if (s.holiday) return [
    scene==='christmas'?['热红酒',r.steadyPace?'喝了不减速':'减速 3 秒后重新加速']:['新年','捡金币，躲鞭炮'],
    ['体力','小吃 '+mealSeconds(scene)+' 秒，大餐 '+mealSeconds(scene,true)+' 秒'],
    ...(r.duo?[['同伴','代吃不补体力']]:r.power?[['出拳','打飞食物不补体力']]:[])
  ];
  if (r.daydream) return [['冒心','不能跳，吃东西照常结算'],['掉井','起身后重新跑 15～25 秒']];
  if (r.power || r.flight || r.duo) return [[r.trait,r.description]];
  if (r.fortune) return [['体力','吃东西补体力，归零扣一心'],['掉井','起身后每 5 秒加速一次']];
  return [['轻点','跳跃']];
}

function steps(container,columns) {
  for (const [label,amount] of columns) {
    const cell=document.createElement('div'),value=document.createElement('strong');
    value.textContent=amount;
    cell.append(label,value);
    container.append(cell);
  }
}
export function initPause($) {
  const rules=$('pauseRules'),help=$('pauseHelp');
  steps($('comboSteps'),comboSteps.map(({count,multiplier})=>[count+' 连',multiplier+'×']));
  steps($('trickSteps'),[3,5,7,10,15].map(n=>[n+'连 '+grades[trickTier(n)],'+'+trickPoints(n)]));
  function show(open) {
    help.setAttribute('aria-expanded',String(open));
    help.querySelector('span').textContent=open?'收起说明':'玩法说明';
    rules.hidden=!open;
    $('card').classList.toggle('withRules',open);
    rules.scrollTop=0;
  }
  help.addEventListener('click',()=>show(rules.hidden));
  return function pausePanel(s,clock) {
    show(false);
    $('pauseActions').hidden=!s;
    if (!s) return;
    const {target,timeLimit,weights}=s.course;
    const title=timeLimit?'还剩 '+clock:target?'还剩 '+Math.ceil(Math.max(0,target-s.meters))+' 米':'已跑 '+Math.floor(s.meters)+' 米';
    $('dialogTitle').textContent=title;
    $('dialogTitle').classList.toggle('long',title.length>12);
    const scoring=weights!=='none' && !s.board;
    $('comboSteps').hidden=!scoring;
    $('trickSteps').hidden=!s.board;
    const lines=tips(s);
    if (s.runner.mermaid && s.hungry) lines.push(['体力','吃东西补体力']);
    if (scoring) {
      lines.push(['计分',$('weights').firstElementChild.alt+'基础分 '+liftPoints]);
      lines.push(['断连','扣心或 '+comboLimit(s)+' 秒没捡']);
    }
    $('pauseTips').replaceChildren(...lines.map(([label,text])=>{
      const row=document.createElement('li');
      if (label) {
        const tag=document.createElement('b');
        tag.textContent=label;
        row.append(tag);
      }
      row.append(text);
      return row;
    }));
  };
}
