import {chaseTip} from './chase.js?v=night74';
import {createProgress} from './progression.js?v=night74';

export const surfer={id:'surf',hidden:true,name:'大聪明',prefix:'surf-',maxLives:4,surf:true,
  trait:'乘风破浪',description:'自带海滩，浪来就下海游泳。按住上浮，松开下潜。'};
export const chen={id:'chen',name:'小陈',prefix:'chen-',maxLives:4,speedFactor:1.2,foodDamage:2,
  trait:'快人一步',description:'同档快 20%，吃到伤血的食物一次掉两颗心。'};

export const ziwei={id:'ziwei',hidden:true,name:'子葳',prefix:'ziwei-',maxLives:4,
  trait:'单板滑雪',description:'在雪场轻点跳跃，长按转圈，落到障碍上滑行加速。换张地图就能跑步，有四颗心。'};

export const runners = [
  {id:'lufei', name:'路飞', prefix:'', maxLives:3,
    trait:'不吃羊肉', description:'路过羊肉串不掉心，也不吃香菜、芹菜和胡萝卜。',
    immuneTo:'skewers', reply:'我不吃羊肉'},
  {id:'bao',name:'堡主',prefix:'bao-',maxLives:3,tokyo:true,
    trait:'东京夜跑',description:'自带东京夜景、日式小吃和专属配乐。'},
  {id:'shiwu', name:'十五', prefix:'shiwu-', maxLives:4, steadyPace:true,
    trait:'配速不降', description:'掉井起身照原速跑，喝热红酒也不减速。',
    lines:['一路跑向缅甸','谁又在天上打灯？'],
    defeat:'昨天刚跑了100km越野跑，今天状态不太好。'},
  {id:'nezha', name:'哪吒', prefix:'nezha-', maxLives:8, noCoffee:true,
    trait:'八颗心', description:'全队血量最高，喝不了冰美式。',
    lines:['孤立你们','创死！都创死！'],
    defeat:'当我意识到生命的缩写是SM，我的痛苦就全都说得通了'},
  {id:'cy', name:'CY', prefix:'cy-', maxLives:3, fortune:true, recoveryRate:2,
    trait:'财迷', description:'哑铃变金币，掉井后恢复配速快一倍。'},
  {id:'sophia', name:'索菲亚', prefix:'sophia-', maxLives:3, daydream:true,
    trait:'恋爱脑', description:'默认跑浪漫上海。缺血跑 15～25 秒后冒心 3 秒，停下想前男友 3 秒，补一心。'},
  surfer,chen,ziwei
];
export const nezhaDuoLine='I 人是 E 人的玩具';
export const variants = {
  sophia:{id:'mermaid',base:'sophia',name:'Sophia',prefix:'mermaid-',maxLives:3,mermaid:true,
    trait:'为了爱情',description:'海里攒满魔法，想他就能变出双腿。岸上捡药水，魔法耗尽就回海里。'},
  bao:{id:'diver',base:'bao',name:'淘气堡堡主',prefix:'diver-',maxLives:3,diver:true,
    trait:'波波球潜水',description:'穿着脚蹼跑进淘气堡，跳进波波球海。按住上浮，松开下潜。'},
  cy:{id:'seal',base:'cy',name:'CY',prefix:'seal-',maxLives:3,seal:true,
    trait:'小海豹',description:'按住蓄力，松手弹跳。吃鱼或企鹅都能补满体力。'},
  lufei:{id:'power', base:'lufei',unlockAs:'lufei', name:'璐姐', prefix:'power-', maxLives:5, power:true,
    trait:'交替出拳', description:'出拳代替跳跃，能打飞食物。每秒攒一拳，最多三拳，井盖已封好。',
    lines:['我只是热个身，地怎么裂了？','一拳下去，奶茶变奶盖！','哑铃？这不是耳环吗？']},
  shiwu:{...runners.find(r=>r.id==='shiwu'),id:'flight',base:'shiwu',unlockAs:'shiwu',name:'鱼总',prefix:'flight-',flight:true,
    trait:'空中悬停',description:'长按悬停，松手落地。掉井、喝热红酒都不减速。',
    lines:['灯一亮，我就得上班？','这段路，我飞过去。','鱼也有下班的时候！'],
    defeat:'灯先关了吧，鱼总要下班了。'},
  nezha:{...runners.find(r=>r.id==='nezha'),id:'duo',base:'nezha',unlockAs:'nezha',name:'哪吒 x 子葳',prefix:'duo-',duo:true,maxLives:3,noCoffee:false,
    trait:'同伴代吃',description:'子葳每 10 秒代吃一次，连海胆也吞。代吃只算他的。',
    lines:[nezhaDuoLine]},
  chen:{id:'chase',base:'chen',name:'小陈',prefix:'chase-',maxLives:4,speedFactor:chen.speedFactor,chase:true,
    trait:'恶犬追逐',description:chaseTip,defeat:'跑得过风，跑不过狗。'}
};

// Only the three legacy forms share their base's key. New forms own theirs.
export const unlockKey=runner=>'unlocked-'+(runner.unlockAs || runner.id);
export const builtIns=[...runners,...Object.values(variants)];

// The dog opens a timed event from Chen's card. Keep it out of normal
// run saves, direct runner links, room seats and challenge replay IDs.
export const dogRunner={id:'dog',base:'chen',unlockAs:'chase',name:'今天我当狗',dog:true,
  trait:'追上小陈',description:'轻点跳，按住蓄力，松开飞扑。再点一次切回小陈。'};

export function nextForm(base,current,available,canPlayDog) {
  const secret=variants[base.id];
  if (!secret || !available(secret)) return base;
  if (current===base) return secret;
  if (current===secret && secret.chase && canPlayDog()) return dogRunner;
  return base;
}

// Keep both pickers in sync. Stable ties use registry order for old saves
// without acquisition numbers. Forms always keep their base card's place.
export function rosterIds(progress,include=progress.canSelect) {
  return runners.filter(include)
    .map(({id,hidden=false})=>({id,hidden,order:progress.order(id)}))
    .sort((a,b)=>a.hidden-b.hidden || a.order-b.order)
    .map(r=>r.id);
}

export function createDebugSave(params) {
  if (params.get('debug')!=='on') return null;
  const story=params.get('story');
  const requested=story==='power' ? 'lufei' : story==='fish' ? 'flight' :
    story==='mermaid' ? 'mermaid' : params.get('runner');
  const selected=builtIns.find(r=>r.id===requested) || surfer;
  return new Map([['runner',selected.id]]);
}

export function runnerProgress(read,store,best,debugMode) {
  // Grant the registered bases directly, independent of their normal milestones.
  const progress=createProgress(read,store,best,debugMode ? runners.map(r=>r.id) : []);
  function available(runner) {
    if (runner.id===surfer.id) return read(unlockKey(runner),'')==='yes';
    return progress.available(runner.base || runner.id) &&
      (!runner.base || read(unlockKey(runner),'')==='yes');
  }
  return {...progress,canSelect:available};
}
