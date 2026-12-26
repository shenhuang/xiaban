// The server owns reveals, the winning seat, scores and the one-turn penalty.
// An unopened dish has no token and an early touch never carries over.
const $=id=>document.getElementById(id);
const screen=$('dinnerScreen');
const foodNames={
  chicken:'炸鸡腿',burger:'汉堡',cake:'奶油蛋糕',skewers:'烤肉串',sushi:'寿司',
  'shrimp-skewer':'烤虾串',lamb:'羊排',firecracker:'辣椒',
  gingerbread:'姜饼人','xmas-cake':'圣诞蛋糕','roast-turkey':'烤火鸡',
  'xmas-pudding':'圣诞布丁','candy-cane':'拐杖糖',
  jiaozi:'饺子',tangyuan:'汤圆',niangao:'年糕',fish:'年年有鱼',orange:'大吉橘'
};
const title=season=>season==='christmas'?'圣诞抢菜':season==='festival'?'新年抢菜':'赛后抢菜';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active,art,createArt,loading,frame,attempt,revision=0,lastDraw=0,lastMessage='';
let loadAttempts=0;

// Results can arrive before the server chooses a menu. Download only the
// renderer then, and start its images once both the menu and code are here.
function prepareTable(){
  if(!active||!createArt||art)return;
  try{art=createArt($('feastCanvas'),active.dinner.season)}
  catch{ /* The text table accepts the same input. */ }
}
export function warmFeast(){
  if(loading||createArt||loadAttempts>=2)return;
  const retry=loadAttempts++>0;
  const version=revision;
  loading=import('./feast-art.js?v=night101'+(retry?'&retry='+Date.now():''))
    .then(m=>{
      if(version!==revision)return;
      createArt=m.createFeastArt;
      prepareTable();
    })
    .catch(()=>{})
    .finally(()=>{if(version===revision)loading=null});
}
export function stopFeast(){
  cancelAnimationFrame(frame);
  frame=active=attempt=undefined;
  lastMessage='';lastDraw=0;
  $('dinnerIntro').hidden=true;
  revision++;loadAttempts=0;
  art?.destroy();art=loading=null;
}
export function offlineFeast(paused){
  if(active){active.offline=paused?'paused':'retrying';attempt=undefined}
}
export function showFeast({players,dinner,me,profile,now,count,grab}){
  if(active?.dinner.token!==dinner.token)attempt=undefined;
  const seats=players.filter(p=>!p.left);
  active={players:seats,dinner,me,profile,now,count,grab,winner:players.find(p=>p.id===dinner.winner)?.name||'对手'};
  if(createArt)prepareTable();
  else warmFeast();
  $('dinnerIntro').hidden=dinner.phase!=='intro'&&dinner.phase!=='waiting';
  $('dishTurn').textContent='第 '+dinner.turn+' / '+count+' 轮';
  $('feastTitle').textContent=title(dinner.season);
  $('fallbackSeats').replaceChildren(...seats.map(p=>{
    const seat=document.createElement('span');
    seat.className=p.id===me?'mine':'';
    seat.textContent=p.name+'  '+dinner.scores[p.id]+' 分'+(p.id===dinner.skip?' · 休息':'');
    return seat;
  }));
  $('fallbackFood').textContent=foodNames[dinner.food]||'等揭盖';
  $('feastCanvas').setAttribute('aria-label',seats.map(p=>p.name+' '+dinner.scores[p.id]+' 分').join('，'));
  cancelAnimationFrame(frame);
  lastDraw=0;lastMessage='';
  paint(performance.now());
}
function announce(key,text,tip=''){
  if(lastMessage===key)return;
  lastMessage=key;
  screen.dataset.step=key;
  $('dishStatus').textContent=text;
  $('dishTip').textContent=tip;
}
function report(d,elapsed){
  const {offline,winner,me,players,count}=active;
  const dish=foodNames[d.food],penalty=d.skip===me;
  const after=d.turn===count?'即将公布成绩':'准备下一轮';
  if(offline==='paused')return announce('paused','网络中断','网络恢复后可重试。');
  if(offline)return announce('offline','正在重连…','连接恢复后自动回到饭桌');
  if(d.phase==='outcome'){
    if(d.result==='miss')return announce('miss','没人抢，收盘！',after);
    if(elapsed<850)return announce('take',winner+' 抢到了'+dish,'叉子出手！');
    if(d.result==='boom')return announce('boom',winner+'  -1 分',d.turn===count?'辣到冒火！本桌结束':'辣到冒火！下一轮休息');
    if(d.result==='reject')return announce('reject',winner+'  不吃羊排','路飞放下了叉子，本轮不加分');
    return announce('eat',winner+'  +1 分',dish+'真好吃！');
  }
  if(penalty)return announce('skip','这一轮休息',d.phase==='open'?'桌上是'+dish:'让叉子冷静一下');
  if(d.phase==='covered'){
    const skip=players.find(p=>p.id===d.skip);
    return announce('covered','等揭盖…',skip?skip.name+' 本轮休息':'看准美食再点，别抢辣椒！');
  }
  if(attempt)return announce('pending','出叉！',dish);
  if(d.food==='firecracker')return announce('danger','辣椒！','别伸叉，抢到扣 1 分');
  announce('open',dish,'点屏幕抢菜！');
}
function paint(time){
  if(!active)return;
  frame=requestAnimationFrame(paint);
  const {players,dinner:d,me,now,count}=active;
  const intro=d.phase==='intro'||d.phase==='waiting';
  if(lastDraw&&time-lastDraw<(intro?100:reduced.matches?50:15))return;
  lastDraw=time;
  const at=now();
  if(intro){
    const seconds=Math.ceil((d.until-at)/1000);
    const message=active.offline==='paused'?'网络中断':active.offline?'正在重新连接饭桌…':seconds<=0?'正在同步饭桌…':
      d.phase==='waiting'?(d.waiting?.includes(me)?'正在入席':'等好友回到饭桌')+' · '+seconds+' 秒':
      title(d.season)+' · '+count+' 轮 · '+seconds+' 秒后开饭';
    if($('dinnerCountdown').textContent!==message)$('dinnerCountdown').textContent=message;
    return;
  }
  if(art){
    try{art.draw({players,dinner:d,me,profile:active.profile,now:at})}
    catch{art.destroy();art=null}
  }
  $('feastFallback').hidden=!!art;
  $('feastCanvas').style.visibility=art?'visible':'hidden';
  report(d,at-d.at);
  // Do not expose a countdown for the random covered interval.
  const fraction=d.until>d.at?Math.max(0,Math.min(1,(d.until-at)/(d.until-d.at))):0;
  $('dishMeter').style.transform='scaleX('+fraction+')';
}
function grab(){
  if(!active||active.offline||attempt||screen.hidden||$('confirm').open)return;
  const {dinner:d,me,grab:submit}=active;
  if(d.phase!=='open'||!d.token||me===d.skip)return;
  attempt=d.token;
  submit({t:'grab',turn:d.turn,token:d.token});
}
screen.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0&&e.target!==$('retryConnection'))grab();
});
// Keyboard and assistive activation. A pointer release cannot turn a touch
// begun under the lid into a valid grab after the reveal.
$('dishAction').onclick=e=>{if(e.detail===0)grab()};
window.addEventListener('keydown',e=>{
  if(!active||screen.hidden||$('confirm').open||e.target===$('quit')||e.target===$('retryConnection'))return;
  if(e.code==='Space'||e.code==='Enter'){
    e.preventDefault();
    if(!e.repeat)grab();
  }
});

export function dinnerRanking(round,mine,label,icon){
  const dinner=round.dinner;
  $('dinnerSummary').hidden=!dinner;
  if(!dinner)return;
  $('dinnerTitle').textContent=title(dinner.season)+' · '+dinner.turn+' 轮';
  const seats=round.players.filter(p=>Number.isFinite(dinner.scores[p.id]))
    .sort((a,b)=>dinner.scores[b.id]-dinner.scores[a.id]||a.id-b.id);
  let last,rank;
  $('dinnerRanking').replaceChildren(...seats.map((p,i)=>{
    const value=dinner.scores[p.id];
    if(last!==value)rank=i+1;
    last=value;
    const row=document.createElement('div');
    row.className='mealScore'+(p===mine?' me':'');
    row.innerHTML='<b></b><img alt=""><bdi></bdi><strong></strong>';
    row.children[0].textContent=rank;
    row.children[1].src=icon(p.role,p===mine);
    row.children[2].textContent=label(round.players,p)+(mine===p?' · 我':'');
    row.lastChild.textContent=value+' 分';
    return row;
  }));
}
