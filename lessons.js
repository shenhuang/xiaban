import {runGuide,avoidObstacle} from './run-guide.js?v=night124';
import {buddyDelay} from './companion.js?v=night100';
// Read only the current run. Tutorial choices, clocks and poses never enter a save.
import {comboLimit,liftPoints,mealSeconds,isDrinkTrack,isSprint,pickupKind,punchInterval,punchCapacity} from './race.js?v=night124';
import {trickPoints,edgePoints} from './snowboard.js?v=night92';
import {sealCost} from './seal.js?v=night99';
import {beachLight} from './tide.js?v=night99';
import {drinksFor} from './drinks.js?v=night32';
import {magicTip,swimRefill} from './mermaid.js?v=night74';
import {swimEnd} from './swim.js?v=night122';
import {juice,mangoFactor} from './juice.js?v=night99';

function obstacle(s,guide) {
  const {runner:r,course:c,scene}=s;
  if (s.chase) return 'barrier';
  if (c.hurdles) return 'hurdle';
  if (s.sea) return guide.danger ? beachLight(s).night>=.5?'crab':'urchin' : null;
  if (scene==='romance') return 'couple';
  if (scene==='festival') return 'firecracker';
  if (c.wells && !r.power) return 'well';
  if (!s.hungry && c.food!=='none') return scene==='tokyo'?'sushi':'boba';
  return null;
}

const hasTurn=b=>swimEnd(b)>b.poolLength;
export function lessonActions(s) {
  const {runner:r,scene}=s;
  if (s.swimmer) return [
    s.swimmer.version>=11?
      {id:'dive',label:'跳发',tip:'指针向下只走一次，红区轻点',note:'同色同速，没点会脚滑'}:
    s.swimmer.version>=6?
      {id:'dive',label:'跳发',tip:'指针进红区时轻点，起跳开始计时',note:s.swimmer.version>=8?'红区最快，同色同速':'红区中心最快，黄区次之'}:
      {id:'dive',label:'跳发',tip:'看到手指或听到枪响再轻点',note:'越快越好，抢跳会重新出发'},
    {id:'breath',label:'换气',tip:'自动游，红区轻点换气',note:s.swimmer.version>=7?'黄区准备，红区保速，耗尽呛水':'进红区再点能保速，耗尽就会呛水'},
    ...hasTurn(s.swimmer)?[{id:'wall',label:'蹬壁',tip:'到墙边，两圈重合时点一下',
      note:s.swimmer.version>=12?'转身前先松手，长按无效':'一直按着不算，转身后自动游'}]:[]
  ];
  if (s.board) return [
    {id:'rail',label:'上轨',tip:'轻点跳上障碍，滑到斜纹再跳',note:'斜纹起跳 +'+edgePoints+' 分，提速 2 km/h'},
    {id:'spin',label:'转体',tip:'按住转三圈，亮圈时松手定格',note:'松早了不加分，按太久会摔倒'}
  ];
  const guide=runGuide(r,scene,s.course);
  const target=obstacle(s,guide);
  const name={barrier:'路障',hurdle:'栏架',crab:'螃蟹',urchin:scene==='playland'?'小丑盒':'海胆',
    couple:'情侣',firecracker:'鞭炮',well:'井口',boba:'奶茶',sushi:'寿司'}[target];
  if (guide.action==='punch') return [{id:'punch',target,label:'出拳',
    tip:target==='couple'?'情侣靠近时，轻点出拳挡住爱心':name?'靠近'+name+'时，轻点出拳':'轻点出拳，每秒补一拳'}];
  if (guide.action==='hover') return [{id:'hover',target,label:'悬停',tip:'按住跳起悬停，松手落地'}];
  const jump=guide.action==='charge' ? {id:'charge',target,label:'蓄力',tip:'按住蓄力，松手或蓄满起跳'} :
    {id:'jump',target,label:name==='栏架'?'跨栏':'跳跃',
      tip:name?'快到'+name+'时轻点，跳过去':isDrinkTrack(s.course) && (s.course.sport || s.course.energy)?
        '轻点跳起，拿饮料加速':'轻点屏幕或按空格跳跃'};
  if (!s.sea?.canSwim) return [jump];
  if (r.seal) jump.note=scene==='playland'?'跳满 500 米入球池':'岸上跳满 500 米再下水';
  const swim={id:'swim',label:'水下',tip:'按住上浮，松手下潜'};
  if (guide.danger) swim.note=beachLight(s).night>=.5?'鳗鱼探头就换道，等尾巴游过':scene==='playland'?'换道避开玩具水母':'换道避开水母';
  return s.sea.wet ? [swim,jump] : [jump,swim];
}

// A role description can mention a different map or a disabled pickup.
// Describe the active course with the same actions used in the pause panel.
export function runningTips(s) {
  const {runner,scene,course}=s;
  const {prize,scoring,heal,night,swim}=runGuide(runner,scene,course);
  const actions=lessonActions(s);
  // The home preview shows the seal on shore. The first input at the
  // beach actually steers the dive, unlike the start in the playroom.
  if (runner.seal && scene==='beach' && actions[0].id==='charge') actions.reverse();
  const tips=actions.map(({id,tip})=>{
    const where=id==='swim'?(scene==='playland'?'球池里':'水下'):'岸上';
    return (swim?where+'，':'')+tip+'。';
  });
  if (runner.mermaid && scene!=='playland') tips.push(scene==='beach'?'魔法满了上岸，用完回海。':magicTip(scene));
  if (s.hungry) tips.push(runner.power?'直接吃才补体力，打飞不补。':'吃食物补体力。');
  if (scoring) tips.push('收集'+prize+'加分。');
  if (heal) tips.push(heal+(swim && night?'和珍珠':'')+'补心。');
  if (!tips.some(tip=>tip.includes('空格'))) tips.push('也可以用空格操作。');
  return tips.join('');
}

// A rule is a scene, a title and one caption. Keep the scene selection
// alongside the condition so we never draw an item absent from this course.
function rules(s) {
  const {course:c,runner:r,scene}=s,park=scene==='playland',beach=scene==='beach';
  const clips=[];
  const add=(group,key,label,tip,wet=false,night)=>clips.push({group,key,label,tip,wet,night});
  const sport=(...args)=>add('sports',...args);
  const land=(...args)=>add('land',...args);
  const sea=(...args)=>add('sea',...args);
  const run=(...args)=>add('run',...args);
  if (s.swimmer) {
    if (s.swimmer.version>=11) sport('poolSlip','脚滑','指针到底没点，脚滑落水');
    sport('poolFinish','计时',s.swimmer.stopAt?'已选 '+s.swimmer.stopAt+' 米，触壁停表':s.swimmer.target===null?'无限游，暂停可选触壁结束':'每趟 50 米，最后触壁停表');
    if (c.duel?.locked || s.poolPacer) sport('poolDuel','挑战','蓝色是'+(s.poolPacer?'个人最佳':'好友')+'，用时短的赢，同成绩平局');
    sport('poolAir','氧气','越快越费氧，呛水后重新加速');
    sport('poolBreath','换气',s.swimmer.version>=7?'黄区保留 95% 速度，红区保速':'红区轻点保速，早按会减速');
    if (hasTurn(s.swimmer)) sport('poolWall','转身','只判第一下，两圈重合蹬得最快');
    return clips;
  }
  if (s.board) {
    sport('snowCombo','定格','每次定格加一连，得分从 +'+trickPoints(1)+' 起');
    sport('snowSpeed','滑行','上轨每米提速 0.1 km/h，最高 65');
    sport('snowBreak','接轨','跳到下一轨保连，落雪断连');
    sport('snowFall','摔倒','漏跳扣一心，连招清零，得分保留');
    return clips;
  }

  const {action,swim,night,danger,heal,prize,scoring}=runGuide(r,scene,c);
  if (s.chase) {
    land('dog','追逐','撞路障减速，被咬扣一心');
    if (heal) land('rescue','补心','跳起拿'+heal+'补一心');
    else run('lives','心数','本局不能补心，避开恶犬');
  } else {
    if (isSprint(c)) run('sprint','竞速','起步同速，限时内跑得越远越好');
    if (c.hurdles) land('hurdle','跨栏',r.power?'靠近时出拳打倒栏架':r.steadyPace && !isSprint(c)?'撞栏坐倒，起身保持配速':'撞栏坐倒减速，计时继续');
    if (r.power) land('punch','拳力','每 '+punchInterval+' 秒补一拳，最多 '+punchCapacity+' 拳');
    if (r.duo && danger) land('buddyGuard','同伴','每 '+buddyDelay+' 秒可挡一次岸上障碍');
    if (r.duo && !s.sea && c.food!=='none') land('buddyEat','同伴','每 '+buddyDelay+' 秒代吃一次'+(s.hungry?'，不补体力':''));
    if (s.crush && r.daydream) land('crush','冒心','冒心时不能跳，想他补一心');
    if (r.mermaid && !park) {
      if (beach) sea('seaMagic','魔法','水下每秒回 '+swimRefill+'%，满了上岸，用完回海',true);
      land('magic','药水',beach?'每瓶回 25% 魔法，延长岸上时间':'药水补 25% 魔法，耗尽结束');
      land('crush','思念',beach?'魔法满时想他，补一心再上岸':'想他补一心和 25% 魔法',beach);
    }
    if (s.sea) {
      if (danger) {
        if (!beach || c.tide!=='night') {
          sea('urchin',park?'小丑盒':'海胆',avoidObstacle(action,park?'小丑盒':'海胆')+'，撞到扣一心',false,false);
          if (swim) sea('jelly','水母','换到另一排，避开'+(park?'充气水母':'水母'),true,false);
        }
        if (night) {
          sea('crab','螃蟹',avoidObstacle(action,'爬来的螃蟹'),false,true);
          if (swim) {
            sea('eel','鳗鱼','探头就换道，等尾巴游过',true,true);
            sea('ink','章鱼','章鱼受惊时换道，躲开墨汁',true,true);
          }
        }
      }
      if (heal) {
        sea('seaHeart','补心',park?'拿 '+heal+'补一心':'岸上捡'+heal+'补一心');
        if (swim && night) sea('seaPearl','珍珠','夜潜捡珍珠补一心',true,true);
      }
    } else {
      if (scene==='romance') land('couple','情侣',avoidObstacle(action,'情侣')+(r.power?'':'，碰到扣一心'));
      if (scene==='festival') land('cracker','鞭炮',avoidObstacle(action,'鞭炮')+(r.power?'':'，碰到扣一心'));
      if (c.wells || c.id==='endless') land('well','井口',r.power?'井盖已封好，可以直接跑过':r.seal?'看准落点，别落在井口':r.steadyPace?'掉井扣一心，起身配速不降':r.fortune?'掉井扣一心，恢复速度快一倍':'跳过井口，掉井扣一心并减速');
      if (c.coffee) {
        if (heal==='玫瑰') land('rose','玫瑰','捡玫瑰补一心');
        else land('coffee','补心',heal?'拿'+heal+'补一心':'哪吒不能喝冰美式');
      }
      if ((scene==='christmas' || scene==='romance') && s.hungry)
        land('wine','热红酒',r.steadyPace?'喝后冒星，配速不变':'喝后减速 3 秒，再重新加速');
    }
    if (s.hungry) {
      if (r.seal) {
        run('chargeCost','蓄力','满蓄耗 '+sealCost.charge+'%，体力不够再蓄扣心');
        if (swim) run('diveCost','潜水','水下每秒耗 '+sealCost.swim+'%，耗尽扣一心',true);
        if (scoring) sea('seaMeal',prize,'吞下'+prize+'加分，还能回满体力',!!swim);
      }
      run('meal','体力',r.seal?'吃食物回满体力':r.power?'直接吃才补体力，打飞不补':s.holiday?
        '小吃管 '+mealSeconds(scene)+' 秒，大餐管 '+mealSeconds(scene,true)+' 秒':'吃东西补体力，耗尽扣一心');
      if (swim) sea('seaFood',park?'玩具鱼':'吃鱼','游向'+(park?'玩具鱼':'小鱼')+'，吃掉回满体力',true);
    } else if (s.sea || s.holiday || r.fortune || r.seal) run('free','体力','本局不消耗体力');
    else if (c.food!=='none') {
      land('food','食物',r.power?'轻点出拳打飞伤血食物':r.foodDamage===2?'碰到伤血食物扣两心':c.food==='many' || c.id==='endless'?'低处跳过，高处从下方跑过':'跳过伤血食物，碰到扣一心');
      if (r.immuneTo && scene!=='tokyo') land('immune','羊肉串','路飞碰到羊肉串不扣心');
    }
  }
  const drinks=drinksFor(c);
  for (const kind of ['sport','energy']) {
    if (!c[kind]) continue;
    const blue=kind==='sport',spec=drinks[kind];
    const boost=(c.legacyDrinks?'最高 ':'')+(1+spec.extra)+' 倍速，持续 '+spec.seconds+' 秒';
    if (beach && r.seal) {
      if (!blue) sea('mango',juice.energy.name,'下一跳高度和距离 +'+Math.round((mangoFactor-1)*100)+'%');
      else if (s.hungry) sea('coconut',juice.sport.name,'接下来 '+juice.sport.jumps+' 跳消耗减半');
    } else {
      run(kind,park?(blue?'蓝风车':'金风车'):beach?juice[kind].name:spec.name,
        (r.power?'经过就拿，':'')+boost+(!blue && r.seal && s.hungry?'，回满体力':''));
    }
    if (beach && swim) sea(blue?'seaBlue':'seaGold',blue?'蓝飞鱼':'金飞鱼',boost+(!blue && r.seal && s.hungry?'，回满体力':''),true);
  }
  if (c.energy && c.sport && !(beach && r.seal)) run('priority','加速','同款刷新时间，金色加速优先');
  if (isDrinkTrack(c) && !(c.sport || c.energy)) run('noDrink','配速','本局没有饮料，按原配速前进');
  // Prioritise the player's current environment without hiding the other part of the route.
  if (s.sea) {
    const wet=!!s.sea.wet,dark=beachLight(s).night>=.5;
    const order=clip=>(clip.wet===wet?0:2)+(clip.night==null || clip.night===dark?0:1);
    clips.sort((a,b)=>order(a)-order(b));
  }
  return clips;
}

export function lessonsFor(s,item) {
  const list=lessonActions(s),clips=rules(s);
  if (clips.length) list.push({id:'rules',label:s.board?'连招':'规则',clips,table:s.board?'trick':null});
  if (!s.board && !s.swimmer && s.course.weights!=='none') {
    const wet=!!s.sea?.wet;
    const tip=pickupKind(s.scene,s.runner)==='heart' ? '粉红爱心只加分，基础分 '+liftPoints : '每个'+item+'基础分 '+liftPoints;
    list.push({id:'score',label:'计分',table:'combo',clips:[
      {group:'run',key:'pickup',label:item,tip,wet},
      {group:'run',key:'streak',label:'连击',tip:'连续拾取，升档这一件就有加成',wet},
      {group:'run',key:'break',label:'断连',tip:'扣心或 '+comboLimit(s)+' 秒没捡，连击清零',wet}
    ]});
  }
  return list;
}
