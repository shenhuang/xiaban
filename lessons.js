import {buddyDelay} from './companion.js?v=night100';
// Read only the current run. Tutorial choices, clocks and poses never enter a save.
import {comboLimit,liftPoints,mealSeconds,isDrinkTrack,isSprint,punchInterval,punchCapacity} from './race.js?v=night102';
import {trickPoints,edgePoints} from './snowboard.js?v=night92';
import {sealCost} from './seal.js?v=night99';
import {seaDanger,beachLight} from './tide.js?v=night99';
import {juice,mangoFactor} from './juice.js?v=night99';

function obstacle(s) {
  const {runner:r,course:c,scene}=s;
  if (s.chase) return 'barrier';
  if (c.hurdles) return 'hurdle';
  if (s.sea) return seaDanger(c) ? beachLight(s).night>=.5?'crab':'urchin' : null;
  if (scene==='romance') return 'couple';
  if (scene==='festival') return 'firecracker';
  if (c.wells && !r.power) return 'well';
  if (!s.hungry && c.food!=='none') return scene==='tokyo'?'sushi':'boba';
  return null;
}

export function lessonActions(s) {
  const {runner:r,scene}=s;
  if (s.swimmer) return [
    {id:'dive',label:'跳发',tip:'看到「出发」或听到枪响再按住',note:'越快越好，抢跳会重新出发'},
    {id:'breath',label:'换气',tip:'按住加速，氧气条进黄区时松手',note:'自动换一口气，换气中可提前按住'},
    {id:'wall',label:'蹬壁',tip:'靠墙先松手，两圈重合再按下',note:'一直按着不算，蹬壁后按住接着游'}
  ];
  if (s.board) return [
    {id:'rail',label:'上轨',tip:'轻点跳上障碍，滑到斜纹再跳',note:'斜纹起跳 +'+edgePoints+' 分，提速 2 km/h'},
    {id:'spin',label:'转体',tip:'按住转三圈，亮圈时松手定格',note:'松早了不加分，按太久会摔倒'}
  ];
  const target=obstacle(s);
  const name={barrier:'路障',hurdle:'栏架',crab:'螃蟹',urchin:scene==='playland'?'小丑盒':'海胆',
    couple:'情侣',firecracker:'鞭炮',well:'井口',boba:'奶茶',sushi:'寿司'}[target];
  if (r.power) return [{id:'punch',target,label:'出拳',
    tip:target==='couple'?'情侣靠近时，轻点挡住爱心':name?'靠近'+name+'时，轻点出拳':'轻点出拳，每秒补一拳'}];
  if (r.flight) return [{id:'hover',target,label:'悬停',tip:'按住跳起悬停，松手落地'}];
  const jump=r.seal ? {id:'charge',target,label:'蓄力',tip:'按住蓄力，松手或蓄满起跳'} :
    {id:'jump',target,label:name==='栏架'?'跨栏':'跳跃',
      tip:name?'快到'+name+'时轻点，跳过去':isDrinkTrack(s.course) && (s.course.sport || s.course.energy)?
        '轻点跳起，拿饮料加速':'轻点屏幕或按空格跳跃'};
  if (!s.sea?.canSwim) return [jump];
  if (r.seal) jump.note=scene==='playland'?'跳满 500 米入球池':'岸上跳满 500 米再下水';
  const swim={id:'swim',label:'水下',tip:'按住上浮，松手下潜'};
  if (seaDanger(s.course)) swim.note=beachLight(s).night>=.5?'鳗鱼探头就换道，等尾巴游过':scene==='playland'?'换道避开玩具水母':'换道避开水母';
  return s.sea.wet ? [swim,jump] : [jump,swim];
}

function rules(s) {
  const {course:c,runner:r,scene}=s,park=scene==='playland',beach=scene==='beach';
  if (s.swimmer) return [
    ['计时','每趟 50 米，最后触壁停表'],
    ['氧气','越快越费氧，呛水后重新加速'],
    ['换气','黄区保速，过早或过晚会减速'],
    ['转身','蹬壁越准，海豚腿冲得越快']
  ];
  if (s.board) return [
    ['滑行','上轨每米提速 0.1 km/h'],
    ['定格','每招 +'+trickPoints(1)+' 起，落雪断连'],
    ['摔倒','扣一心，保留得分']
  ];
  if (s.chase) return [
    ['加速',park?'拿风车':beach?'喝果汁':'喝饮料'],
    ['追逐','撞路障减速，被咬扣一心'],
    ['补心',c.coffee?(park?'AD 钙奶':'医药包')+'补一心':'本局不能补心']
  ];
  const lines=[];
  if (isSprint(c)) lines.push(['竞速','起步同速，金罐优先，同款刷新']);
  if (c.hurdles) lines.push(['跨栏',r.power?'出拳打倒栏架':'撞栏坐倒减速，计时继续']);
  if (r.power) lines.push(['拳力','每 '+punchInterval+' 秒补一拳，最多 '+punchCapacity+' 拳']);
  if (r.duo && s.sea && seaDanger(c)) lines.push(['同伴','每 '+buddyDelay+' 秒可挡一次岸上障碍']);
  if (r.duo && !s.sea && c.food!=='none') lines.push(['同伴','每 '+buddyDelay+' 秒能代吃一次'+(s.hungry?'，不补体力':'')]);
  if (s.crush && r.daydream) lines.push(['冒心','不能跳，想他能补一心']);
  if (r.mermaid && !park) lines.push(['魔法',beach?'水下攒满上岸，用完回海':'捡药水补魔法，耗尽结束']);
  if (s.sea) {
    if (seaDanger(c)) {
      if (beach && c.tide==='cycle') lines.push(['岸上',(r.power?'打飞':'跳过')+'海胆和螃蟹']);
      if (beach && s.sea.canSwim && ['night','cycle'].includes(c.tide))
        lines.push(['夜潜','躲开墨汁，鳗鱼探头就换道']);
    }
    if (c.fruit!==false) lines.push(['补心',park?'AD 钙奶':s.sea.canSwim && ['night','cycle'].includes(c.tide)?'水果和夜潜珍珠':'水果']);
  }
  if (scene==='romance' && c.coffee) lines.push(['补心','捡玫瑰']);
  if (scene==='christmas' && s.hungry) lines.push(['热红酒',r.steadyPace?'喝了不减速':'减速 3 秒后重新加速']);
  if (r.seal && s.hungry) {
    const food=['食物'];
    if (c.weights!=='none') food.push(park?'玩具企鹅':'企鹅');
    if (c.energy) food.push(park?'金色风车':beach?'金飞鱼':'能量饮料');
    lines.push(['体力','满蓄消耗 '+sealCost.charge+'%'],['回满',food.join('、')]);
    if (beach && c.sport) lines.push([juice.sport.name,'接下来 '+juice.sport.jumps+' 跳消耗减半']);
  } else if (s.hungry) {
    lines.push(['体力',r.power?'直接吃才补体力':s.holiday?'小吃 '+mealSeconds(scene)+' 秒，大餐 '+mealSeconds(scene,true)+' 秒':'吃东西补体力，归零扣一心']);
  } else if (s.sea || s.holiday || r.fortune || r.seal) lines.push(['体力','本局不消耗体力']);
  else if (!isDrinkTrack(c) && c.food!=='none' && !r.power) lines.push(['食物',r.foodDamage===2?'碰到伤血食物扣两心':'低处跳过，高处直接跑过']);
  if (r.seal && beach && c.energy) lines.push([juice.energy.name,'下一跳高度和距离 +'+Math.round((mangoFactor-1)*100)+'%']);
  if (isDrinkTrack(c) && !isSprint(c)) lines.push(['饮料',!(c.sport || c.energy)?'本局没有饮料':r.power?'经过时自动拾取':'拿饮料加速']);
  return lines;
}

export function lessonsFor(s,item) {
  const list=lessonActions(s),rows=rules(s);
  if (s.board) list.push({id:'rules',label:'连招',rows,table:'trick'});
  else if (s.course.weights!=='none') {
    // Let the common cases fit on a single page. Keep the score table
    // separate when there are several situational rules or power-ups.
    if (rows.length>1) list.push({id:'rules',label:'规则',rows});
    const score=[['计分',item+'基础分 '+liftPoints],['断连','扣心或 '+comboLimit(s)+' 秒没捡']];
    list.push({id:'score',label:'计分',rows:rows.length>1?score:[...rows,...score],table:'combo'});
  } else if (rows.length) list.push({id:'rules',label:'规则',rows});
  return list;
}
