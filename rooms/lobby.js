import {roleCard} from '../role-card.js?v=night59';
import {spriteUrl} from '../assets.js?v=night75';
import {runners,builtIns,runnerProgress,rosterIds} from '../runners.js?v=night126';
import {isSelf,selfKinds,selfKind,readSelf,selfKey} from '../self-runner.js?v=night101';
import {selfSheet} from '../self-art.js?v=night41';
import {warmFeast,stopFeast,showFeast,offlineFeast,dinnerRanking} from './dinner.js?v=night124';
import {normalizeNickname} from '../player-name.js?v=night101';

if(window.nightStyles)await window.nightStyles;

const $=id=>document.getElementById(id);
// Racing and grabbing use pointerdown. Safari can also start a native
// gesture here. The sound button lives inside the race's shadow root.
for(const surface of [$('raceRoot'),$('dinnerScreen')]){
  for(const type of ['touchstart','gesturestart']){
    surface.addEventListener(type,event=>{
      if(!event.cancelable||event.target===$('retryConnection'))return;
      if(surface.id==='raceRoot'&&event.composedPath().some(node=>node.tagName==='BUTTON'))return;
      // A cancelled touch won't clear the previous control's keyboard focus.
      if(type==='touchstart'){
        if(document.activeElement===$('quit'))$('quit').blur();
        surface.shadowRoot?.activeElement?.blur();
      }
      event.preventDefault();
    },{passive:false});
  }
}
// Observe both the viewport and its contents (joined seats, newly available
// roles, and the optional dinner stepper) without polling the game loop.
for(const scroller of [$('hostSettings'),$('lobbyDetails')]){
  const hint=scroller.nextElementSibling;
  const observer=new ResizeObserver(()=>requestAnimationFrame(()=>{
    hint.hidden=!scroller.clientHeight||scroller.scrollHeight<=scroller.clientHeight+hint.offsetHeight;
  }));
  observer.observe(scroller);
  for(const child of scroller.children)observer.observe(child);
}
const hide=(id,hidden)=>$(id).hidden=hidden;
const text=value=>{$('status').textContent=value};
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from(random(6),x=>alphabet[x%32]).join('');
const newKey=()=>Array.from(random(16),x=>x.toString(16).padStart(2,'0')).join('');
const valid=s=>/^[A-Z0-9]{6}$/.test(s);
const get=k=>{try{return localStorage.getItem('xiaban:'+k)}catch{return null}};
const volume=k=>Math.max(0,Math.min(1,Number(get(k+'-volume')??.5)));
const roles=Object.fromEntries(runners.map(r=>[r.id,r.name]));
for(const kind of selfKinds)roles['self-'+kind]='自定义';
const saved=get('runner');
// Rooms use the base runner of each solo form. Keep custom template IDs
// intact and let enter() check the result against this device's roster.
let lastRole=builtIns.find(r=>r.id===saved)?.base || saved;
function icon(a,id,mine){
  const kind=selfKind(id);
  if(!kind)return spriteUrl((id==='lufei'?'':id+'-')+'avatar');
  const local=mine&&kind===a.profile?.kind,key=local?'mine':id;
  if(!a.icons.has(key))a.icons.set(key,selfSheet(kind,local?a.profile.photo:null,'avatar').toDataURL());
  return a.icons.get(key);
}
function setProfile(a,profile){
  a.profile=profile;
  a.icons=new Map();
  a.choices=rosterIds(runnerProgress(get,()=>{},Number(get('night-best'))||0));
  if(profile)a.choices.push('self-'+profile.kind);
  $('roles').replaceChildren();
}
const urls=['127.0.0.1','localhost'].includes(location.hostname)?['ws://127.0.0.1:8793/room/']:
  ['wss://xiaban-rooms.pages.dev/room/','wss://xiaban-rooms.shenhuang-games.workers.dev/room/'];
const me=a=>a.state.players.find(p=>p.id===a.id);
const allReady=s=>s.players.every(p=>p.online&&p.ready);
const online=s=>s.players.filter(p=>p.online).length;
const displayName=p=>p.nickname||roles[p.role];
function label(players,p){
  const name=displayName(p);
  const same=players.some(x=>x.id!==p.id&&displayName(x).toLowerCase()===name.toLowerCase());
  return name+(same?' #'+p.id:'');
}
const tenthsOfMeter=meters=>Math.round(meters*10);
const duration=t=>t%60?(t>=60?Math.floor(t/60)+' 分 ':'')+'30 秒':t/60+' 分钟';
const event=c=>c.hurdles?'跨栏':'跑步';
const courseName=c=>'江湾体育场 · '+event(c)+' · '+duration(c.timeLimit);
let current=null,timeLimit=60,hurdles=false,mealEnabled=true,turns=5;
function setMeal(enabled,step=0){
  mealEnabled=enabled;
  turns=Math.max(1,Math.min(20,turns+step));
  $('dinnerOn').setAttribute('aria-pressed',String(enabled));
  $('dinnerOff').setAttribute('aria-pressed',String(!enabled));
  hide('dinnerSteps',!enabled);
  $('dinnerRounds').value=turns+' 轮';
  $('dinnerMinus').disabled=turns===1;
  $('dinnerPlus').disabled=turns===20;
}
$('dinnerOn').onclick=()=>setMeal(true);
$('dinnerOff').onclick=()=>setMeal(false);
$('dinnerMinus').onclick=()=>setMeal(true,-1);
$('dinnerPlus').onclick=()=>setMeal(true,1);

// Keep the optional room nickname separate from single-player progress and
// invitation links. Only share committed text, never a partial IME composition.
const nameField=$('nickname');
const nameHint=$('nameHint').textContent;
const nameKey='night-run-nickname';
let memoryName='',composing=false;
function readName(){
  try{return normalizeNickname(localStorage.getItem(nameKey)||'')}catch{return memoryName}
}
function commitName(){
  const a=current;
  if(!a?.state||a.state.startAt||composing||document.body.dataset.phase!=='lobby')return;
  const raw=nameField.value,nickname=normalizeNickname(raw);
  nameField.value=nickname;
  $('nameHint').textContent=nickname===raw.trim()?nameHint:nickname?'已调整昵称':'使用角色名';
  if(nickname===a.nickname)return;
  a.nickname=memoryName=nickname;
  try{
    if(nickname)localStorage.setItem(nameKey,nickname);
    else localStorage.removeItem(nameKey);
  }catch{}
  if(a.connected)send(a,{t:'nickname',nickname});
}
nameField.oncompositionstart=()=>{composing=true};
nameField.oncompositionend=()=>{composing=false;if(document.activeElement!==nameField)commitName()};
nameField.onfocus=()=>{$('nameHint').textContent=nameHint};
nameField.onblur=commitName;
nameField.onkeydown=e=>{
  if(e.key==='Enter'&&!composing&&!e.isComposing&&e.keyCode!==229){e.preventDefault();nameField.blur()}
};

function selectEvent(value){
  hurdles=value;
  $('sprintRun').setAttribute('aria-pressed',String(!value));
  $('sprintHurdles').setAttribute('aria-pressed',String(value));
  $('rule').textContent=value?'跳起跨栏、拿饮料，撞栏会减速。':'全员同速，跳起拿饮料，时间到比距离。';
}
function adjust(step){
  timeLimit=Math.min(1800,Math.max(30,timeLimit+step));
  $('sprintDuration').value=duration(timeLimit);
  $('sprintMinus').disabled=timeLimit===30;
  $('sprintPlus').disabled=timeLimit===1800;
}
$('sprintRun').onclick=()=>selectEvent(false);
$('sprintHurdles').onclick=()=>selectEvent(true);
$('sprintMinus').onclick=()=>adjust(-30);
$('sprintPlus').onclick=()=>adjust(30);

function phase(v){
  if(document.body.dataset.phase===v)return;
  const active=v==='countdown'||v==='running',dining=v==='dinner';
  if(v!=='lobby'){
    $('force').close();
    $('roomInvite').close();
  }
  if(!active)$('confirm').close();
  document.body.dataset.phase=v;
  hide('entry',v!=='home');
  hide('lobby',v!=='lobby');
  hide('exitRoom',v==='home'||active||dining||v==='result');
  hide('results',v!=='result');
  hide('reloadRace',true);
  hide('previous',true);
  hide('front',active||dining);
  hide('dinnerScreen',!dining);
  hide('raceRoot',!active);
  hide('leader',!active);
  hide('quit',!active&&!dining);
  $('quitTitle').textContent=dining?'退出饭桌和房间？':'退出比赛和房间？';
  $('quitNote').textContent=dining?'退出后无法回到这桌。':'本局将记为未完赛。';
  $('stay').textContent=dining?'继续抢菜':'继续跑';
  $('exitRoom').textContent=v==='loading'?'取消':'退出房间';
  // Race and dinner both hide the lobby. Keep the same retry action and
  // keyboard handler accessible after the automatic attempts have stopped.
  const retry=$('retryConnection');
  if(active||dining){
    $(dining?'dishAction':'quit').after(retry);
    retry.hidden=!current?.retryPaused;
  }else{
    document.querySelector('.roomFooter').prepend(retry);
    retry.hidden=!current||current.connected||!!current.ws||!(current.id||current.savedRound);
  }
  if(v==='lobby')$('lobbyDetails').scrollTop=0;
  window.scrollTo(0,0);
}
function shareUrl(code){
  const u=new URL(location.pathname,location.href);
  if(code)u.searchParams.set('room',code);
  return u.href;
}
// Extract a public code only. Pasted links are never opened or fetched.
function invitationCode(input){
  let value=input.normalize('NFKC').trim();
  if(/^https?:\/\//i.test(value)){
    try{
      const link=new URL(value);
      const here=link.origin===location.origin && link.pathname===location.pathname;
      if(!here && link.origin+link.pathname!=='https://shenhuang.github.io/xiaban/rooms.html')return '';
      value=link.searchParams.get('room')||'';
    }catch{return ''}
  }
  const code=value.replace(/[\s-]/g,'').toUpperCase();
  return valid(code)?code:'';
}
// Automatic recovery belongs to this history entry. A fresh visit in this
// tab can explicitly resume, but opening an invitation never takes a seat.
const seatKey='night-run-seat';
// The server can reserve a seat even if its first welcome never arrives.
// Keep this request on this history entry only. It is never an auto-resume
// credential, and the invitation URL must not contain the private key.
const joinLifetime=90000;
let pendingJoin=null,joinTimer;
function validJoin(j){
  const remaining=j?.until-Date.now();
  return remaining>0&&remaining<=joinLifetime&&valid(j.code)&&/^[a-f0-9]{32}$/.test(j.key)&&
    typeof j.create==='boolean'&&typeof j.hurdles==='boolean'&&
    Number.isInteger(j.timeLimit)&&j.timeLimit>=30&&j.timeLimit<=1800&&j.timeLimit%30===0&&
    Number.isInteger(j.dinnerRounds)&&j.dinnerRounds>=0&&j.dinnerRounds<=20;
}
function lastSeat(){
  try{return JSON.parse(sessionStorage.getItem(seatKey))}catch{return null}
}
function remember(a,join=null){
  clearTimeout(joinTimer);
  pendingJoin=join;
  if(join)joinTimer=setTimeout(()=>remember(null),join.until-Date.now());
  const seat=a?{v:3,code:a.code,key:a.key,role:a.role,round:a.state.round}:null;
  const entry=seat?{nightRoom:seat}:join?{nightJoin:join}:null;
  try{history.replaceState(entry,'',shareUrl(seat?.code||(!join?.create&&join?.code)))}catch{}
  if(seat)try{sessionStorage.setItem(seatKey,JSON.stringify(seat))}catch{}
}
function saveLog(a,log){
  try{
    const key='night-run-room:'+a.key;
    if(log)sessionStorage.setItem(key,JSON.stringify({round:a.state.round,seed:a.state.course.seed,log}));
    else sessionStorage.removeItem(key);
  }catch{}
}
function getLog(a){
  try{
    const entry=JSON.parse(sessionStorage.getItem('night-run-room:'+a.key));
    if(entry?.round===a.state.round&&entry.seed===a.state.course.seed)return entry.log;
  }catch{}
  return [];
}
function stopTrack(a){
  clearTimeout(a.go);
  clearTimeout(a.trackTimer);
  a.load?.abort();
  a.load=null;a.loadRole=null;a.loadIssue=null;a.engine=null;a.started=false;
  a.tracks=new Map();a.peers=[];
  $('connected').textContent='';
}
function home(msg='',invite='',retryJoin=null){
  const a=current;
  current=null;
  stopFeast();
  if(a){
    a.roomAudio.abort();
    clearTimeout(a.rosterTimer);clearTimeout(a.retry);clearTimeout(a.timeout);clearInterval(a.watch);clearInterval(a.back);
    if(a.connected)send(a,{t:'leave'});
    a.ws?.close();stopTrack(a);saveLog(a,null);
    if(lastSeat()?.key===a.key)try{sessionStorage.removeItem(seatKey)}catch{}
    remember(null,retryJoin);
  }
  $('players').replaceChildren();$('ranking').replaceChildren();
  $('roles').replaceChildren();$('dinnerRanking').replaceChildren();
  $('roomInput').value=valid(invite)?invite:'';
  hide('retryConnection',true);
  const seat=lastSeat();
  hide('resumeRoom',!canRestore(seat)||!!invite&&invite!==seat.code);
  $('resumeRoom').onclick=()=>enter(seat.code,false,seat);
  hide('hostOptions',!!$('roomInput').value);hide('instead',!$('roomInput').value);
  $('createRoom').disabled=$('joinRoom').disabled=false;
  phase('home');text(msg);
}
function send(a,m){
  if(a.ws?.readyState!==1)return;
  try{a.ws.send(JSON.stringify({...m,round:a.state?.round}))}catch{a.disconnect()}
}
const errors={
  lostSeat:'原座位已过期，可以用邀请码重新加入。',replaced:'你已在另一个页面恢复了房间，请在那里继续。',
  missing:'邀请已失效，房间已关闭或邀请码有误。',full:'房间已满，最多 4 人。',busy:'两个房间都在使用中，请稍后重试。',
  expired:'房间已过期，邀请已失效。',started:'这场比赛已经开跑，请等本局结束后加入。',join:'无法加入，请重新进入。',host:'只有房主可以开跑。',
  players:'至少需要两位玩家在线。',ready:'准备状态有变化，请重新确认。',course:'竞速设置不可用，请刷新页面。',limit:'操作过于频繁，请稍后重试。',
  exists:'邀请码已被使用，请重新建房。',version:'竞速已更新，请刷新页面。',role:'该角色无法参加竞速。'
};
function connect(a){
  if(current!==a||a.ws||a.suspended)return;
  clearTimeout(a.retry);
  hide('retryConnection',true);
  if(a.retryPaused){
    a.retryPaused=false;
    $('connected').textContent='重连中';
    text('网络中断，正在返回原房间…');
    offlineFeast(false);
  }
  const ws=a.ws=new WebSocket(urls[a.route]+a.code);
  let welcomed=false,joining=false;
  const active=()=>a===current&&ws===a.ws;
  a.timeout=setTimeout(()=>{if(!welcomed)disconnect()},a.route?3200:5200);
  ws.onopen=()=>{
    if(!active())return;
    const {code,key,create,dinnerRounds,timeLimit,hurdles}=a;
    joining=!a.id&&!a.savedRound;
    if(joining)remember(null,{code,key,create,dinnerRounds,timeLimit,hurdles,until:Date.now()+joinLifetime});
    send(a,{t:'join',v:3,resume:true,coverAck:true,rejoin:!joining,dinnerRounds,role:a.role,nickname:a.nickname,key,create,scene:'stadium',timeLimit,hurdles});
  };
  ws.onmessage=e=>{
    if(!active())return;
    const m=JSON.parse(e.data);
    if(m.t==='error'){
      if(m.code==='exists'&&a.create&&a.tries++<2){
        remember(null);
        a.ws=null;a.code=newCode();ws.close();clearTimeout(a.timeout);connect(a);return;
      }
      if(welcomed&&['host','ready','players','started','role'].includes(m.code)){
        resetRequests(a);controls(a);text(errors[m.code]);return;
      }
      if(m.code==='early')return;
      if(m.code==='replaced')a.connected=false;
      if(m.code==='limit'&&(a.id||a.savedRound))return disconnect();
      home(errors[m.code]||'联机中断，请重新进入。',a.create?'':a.code);return;
    }
    if(m.t==='pong'){
      const now=Date.now(),rtt=now-m.n;
      a.lastPong=Math.max(a.lastPong,m.n);
      if(m.n>=a.probe)a.probe=0;
      if(!a.started&&rtt<a.rtt){a.rtt=rtt;a.offset=m.now-(now+m.n)/2}
      return;
    }
    if(m.t==='welcome'){
      clearTimeout(a.timeout);a.connected=welcomed=true;a.create=false;
      a.lastPong=a.lastPing=a.checked=Date.now();
      a.probe=0;
      if(m.state.now&&a.rtt===Infinity)a.offset=m.state.now-a.lastPing;
      a.retrySince=a.sentReady=a.sentFinish=a.sentTable=a.sentCover=0;
      hide('retryConnection',true);
      a.id=m.id;a.fails=0;text('');
      for(const ms of [0,160,400])setTimeout(()=>{if(active())send(a,{t:'ping',n:Date.now()})},ms);
    }
    if(m.state){
      if(m.state.course.id!=='sprint'||m.state.course.scene!=='stadium')return home(errors.version);
      // The fallback role keeps earlier v3 clients compatible.
      for(const round of [m.state,m.state.previous]){
        for(const p of round?.players||[]){
          if(isSelf(p.selfRole))p.role=p.selfRole;
          else if(p.runnerRole==='ziwei')p.role=p.runnerRole;
        }
      }
      update(a,m.state,m.t==='welcome');
    }
    if(m.t==='frame'&&m.round===a.state?.round){
      const p=a.state.players.find(p=>p.id===m.id);
      if(p&&!p.finished)p.last=m;
    }
  };
  function disconnect(){
    if(!active())return;
    a.ws=null;clearTimeout(a.timeout);
    a.connected=false;
    if(ws.readyState<2)ws.close();
    if(!welcomed){
      // Match the protection period from disconnect. A socket which never
      // opened cannot have reserved a seat and must not extend this period.
      if(joining&&pendingJoin)remember(null,{...pendingJoin,until:Date.now()+joinLifetime});
      a.route=(a.route+1)%urls.length;
      if(++a.fails>=3&&!a.id&&!a.savedRound){home('连不上房间服务，请检查网络后重试。',a.create?'':a.code,pendingJoin);return}
    }
    $('force').close();
    if(a.state)controls(a);
    const resume=a.id||a.savedRound;
    a.retrySince||=Date.now();
    const paused=a.retryPaused=Date.now()-a.retrySince>=90000;
    offlineFeast(paused);
    $('connected').textContent=connectionLabel(a);
    hide('retryConnection',!resume||!paused&&$('front').hidden);
    text(paused?'暂时连不上，网络恢复后可重试。':resume?'网络中断，正在返回原房间…':'正在尝试重新连接…');
    if(!paused&&!a.suspended&&document.visibilityState==='visible'){
      const delay=Math.min(5000,350*2**a.fails)*(.8+Math.random()*.2);
      a.retry=setTimeout(()=>connect(a),delay);
    }
  }
  a.disconnect=ws.onclose=disconnect;
}
// Only re-send idempotent actions until the authoritative snapshot confirms
// them. Never replay old positions, starts or taps on a dish.
function syncActions(a,now=Date.now()){
  if(!a.connected||a.suspended)return;
  const s=a.state,p=me(a);
  if(!s.startAt){
    if(a.setting!=null&&now-a.sentReady>=1500){
      a.sentReady=now;
      send(a,{t:'ready',ready:a.setting});
    }
    return;
  }
  if(a.packet&&!p.finished&&now-a.sentFinish>=1500){
    a.sentFinish=now;
    send(a,a.packet);
  }
  if(!s.resume||!p.finished||!s.course.dinnerRounds)return;
  const ready=document.visibilityState==='visible';
  // If visibility reverses before the ACK, supersede the in-flight signal.
  const reversed=a.tableIntent!==undefined&&a.tableIntent!==ready;
  if((!!p.tableReady!==ready||reversed)&&now-a.sentTable>=1000){
    a.tableIntent=ready;
    a.sentTable=now;
    send(a,{t:ready?'tableReady':'tableAway'});
  }
  confirmCover(a,now);
}
function confirmCover(a,now=Date.now()){
  const d=a.state.dinner,p=me(a);
  if(!a.connected||!p.tableReady||p.coverSeen!==false||d?.phase!=='covered'||
     document.visibilityState!=='visible'||a.paintedCover!==d.at||now-a.sentCover<600)return;
  a.sentCover=now;
  send(a,{t:'coverSeen',turn:d.turn,at:d.at});
}
function resumeConnection(){
  const a=current;
  if(!a?.loaded||a.suspended||document.visibilityState!=='visible')return;
  if(!a.connected){
    if(!a.ws)connect(a);
    return;
  }
  // Time spent suspended is not a failed heartbeat. Give this socket a
  // fresh probe before deciding whether the network has actually changed.
  a.probe=a.checked=a.lastPong=a.lastPing=Date.now();
  a.sentTable=0;
  send(a,{t:'ping',n:a.lastPing});
  syncActions(a);
}
function watchConnection(a){
  if(!a.connected||a.suspended||document.visibilityState!=='visible')return;
  const now=Date.now(),race=!!a.state?.startAt;
  if(now-a.checked>3500)return resumeConnection();
  a.checked=now;
  if(now-a.lastPong>(race||a.probe?4900:19000))return a.disconnect();
  if(now-a.lastPing>=(race?1750:7400)){
    a.lastPing=now;send(a,{t:'ping',n:now});
  }
  syncActions(a,now);
}
$('retryConnection').onclick=resumeConnection;
window.addEventListener('online',resumeConnection);
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible')return resumeConnection();
  const a=current;
  if(!a)return;
  clearTimeout(a.retry);
  a.sentTable=0;
  syncActions(a);
});
async function enter(code,create=false,restore=null){
  if(current)return;
  const dinnerRounds=mealEnabled?turns:0, prior=pendingJoin;
  const retry=!restore&&validJoin(prior)&&prior.create===create&&
    (create?prior.timeLimit===timeLimit&&prior.hurdles===hurdles&&prior.dinnerRounds===dinnerRounds:prior.code===code);
  if(retry)code=prior.code;
  else if(prior)remember(null);
  const a=current={code,create,role:restore?.role||lastRole,key:restore?.key||(retry?prior.key:newKey()),savedRound:restore?.round,
    roomAudio:new AbortController(),
    nickname:restore?undefined:readName(),dinnerRounds,timeLimit,hurdles,tries:0,fails:0,route:0,rtt:Infinity,offset:0};
  composing=false;
  $('nameHint').textContent=nameHint;
  phase('loading');text('正在连接好友房…');
  const profile=await readSelf();
  if(current!==a)return;
  setProfile(a,profile);
  if(!restore&&!a.choices.includes(a.role))a.role=a.choices[0];
  a.loaded=true;
  connect(a);
  a.watch=setInterval(()=>watchConnection(a),1000);
}

// A role change invalidates ready. Send just the latest choice once the server
// acknowledges the previous one, even when the player taps several portraits.
function resetRequests(a){
  a.want=me(a).role;a.changing=null;a.setting=null;a.starting=false;
}
function choose(a,id){
  if(!a.connected||a.state.startAt||a.starting||a.setting!==null)return;
  a.want=id;
  if(!a.changing&&id!==me(a).role){
    a.changing=id;
    send(a,{t:'role',role:id});
    if(me(a).ready)text('已更换角色，请重新准备。');
    else text('');
  }
  controls(a);
}
async function refreshProfile(a){
  const version=a.readVersion=Symbol();
  const profile=await readSelf();
  if(current!==a||a.readVersion!==version)return;
  // Keep the current race consistent. Apply edits from another tab on return.
  if(!a.state||a.state.startAt){a.refresh=true;return}
  setProfile(a,profile);
  if(isSelf(a.role))a.loadRole=null;
  update(a,a.state);
}
window.addEventListener('storage',event=>{
  if(current&&(!event.key||event.key===selfKey))refreshProfile(current);
});
function roleButtons(a){
  if($('roles').children.length)return;
  for(const id of a.choices){
    const img=new Image();
    img.alt='';img.src=icon(a,id,true);
    const b=roleCard(img,isSelf(id)?'自己':roles[id]);
    b.dataset.role=id;
    b.onclick=()=>choose(current,id);
    $('roles').append(b);
  }
}
function controls(a){
  const s=a.state,p=me(a),host=s.host===a.id;
  const wait=!a.connected||s.startAt||a.starting||a.setting!==null;
  const ready=allReady(s);
  for(const b of $('roles').children){
    b.setAttribute('aria-pressed',String(b.dataset.role===a.want));
    b.disabled=!!wait;
  }
  $('readyRoom').setAttribute('aria-pressed',String(p.ready));
  $('readyRoom').disabled=!!(wait||a.changing||(!a.engine&&!p.ready));
  $('readyRoom').textContent=p.ready?'取消准备':a.changing?'切换角色…':a.engine?'准备':a.loadIssue==='failed'?'加载失败':'加载赛道…';
  hide('startRoom',!host);
  const enough=online(s)>=2;
  $('startRoom').classList.toggle('force',enough&&!ready);
  $('startRoom').disabled=!!(wait||!host||a.changing||!enough||!a.engine);
  $('startRoom').textContent=!enough?'等待好友':ready?'一起开跑':'强制开跑';
  if($('force').open){
    if($('startRoom').disabled||ready)$('force').close();
    else describeForce(a);
  }
}
function lobby(a){
  const s=a.state;
  phase('lobby');
  $('roomCode').textContent=a.code;
  $('courseDetail').textContent='第 '+s.round+' 局 · '+courseName(s.course);
  if(s.course.dinnerRounds){
    const meal=document.createElement('span');
    meal.textContent='赛后抢菜 · '+s.course.dinnerRounds+' 轮';
    $('courseDetail').append(meal);
  }
  $('roomSize').textContent='队员 '+s.players.length+' / 4';
  $('readyCount').textContent=s.players.filter(x=>x.online&&x.ready).length+' 人已准备';
  const roster=$('players'),seats=roster.childElementCount;
  roster.replaceChildren(...s.players.map(x=>{
    const row=document.createElement('div');
    row.className='member'+(x.id===a.id?' me':'');
    row.innerHTML='<img alt=""><b></b><span></span>';
    row.children[0].src=icon(a,x.role,x.id===a.id);
    const name=document.createElement('bdi');
    name.textContent=label(s.players,x)+(x.id===a.id?' · 我':'');
    row.children[1].append(name);
    row.lastChild.className=x.online&&x.ready?'':'wait';
    row.lastChild.textContent=!x.online?'重连中':x.ready?'已准备':'未准备';
    if(x.id===s.host){
      const badge=document.createElement('small');badge.textContent='房主';row.append(badge);
    }
    return row;
  }));
  // Keep actions under the player's finger while several friends leave.
  // Remove the names immediately, then collapse the empty rows together.
  clearTimeout(a.rosterTimer);
  if(seats>s.players.length){
    while(roster.childElementCount<seats){
      const empty=document.createElement('div');
      empty.className='vacancy';
      roster.append(empty);
    }
    a.rosterTimer=setTimeout(()=>roster.querySelectorAll('.vacancy').forEach(x=>x.remove()),550);
  }
  fitRoster();
  hide('previous',!s.previous);
  roleButtons(a);controls(a);
}
function describeForce(a){
  const s=a.state;
  const lines=[true,false].map(online=>{
    const list=s.players.filter(p=>p.online===online&&(!p.ready||!online))
      .map(p=>p.id===a.id?'你':label(s.players,p));
    return list.length?list.join('、')+(online?'还没准备。':'正在重连。'):'';
  });
  $('waiting').textContent=lines.join('');
}
function start(a,force){
  if(a!==current||$('startRoom').disabled||a.state.startAt)return;
  commitName();
  if(!force&&!allReady(a.state)){
    describeForce(a);$('force').showModal();return;
  }
  a.engine.armAudio();
  a.starting=true;controls(a);text('');
  send(a,{t:'start',force});
}
$('readyRoom').onclick=()=>{
  const a=current;
  if(!a||$('readyRoom').disabled)return;
  commitName();
  a.setting=!me(a).ready;
  if(a.setting)a.engine.armAudio();
  controls(a);text('');
  a.sentReady=0;syncActions(a);
};
$('startRoom').onclick=()=>start(current,false);
$('forceCancel').onclick=()=>$('force').close();
$('forceStart').onclick=()=>{
  if($('force').open){$('force').close();start(current,true)}
};

function update(a,s,welcome=false){
  const old=a.state,prior=old?.round??a.savedRound;
  a.state=s;
  const p=me(a),changed=old?.round!==s.round;
  if(welcome||changed||s.startAt&&!old?.startAt){
    if(s.startAt)nameField.blur();
    a.nickname=p.nickname||'';
    if(document.activeElement!==nameField)nameField.value=a.nickname;
  }
  if(changed){
    stopTrack(a);stopFeast();clearInterval(a.back);
    a.packet=null;a.showing=false;a.tableIntent=undefined;
    a.sentFinish=a.sentTable=0;
    if(prior!==s.round)saveLog(a,null);
  }
  if(welcome||changed||s.startAt){
    const pending=!changed&&!s.startAt&&a.role===p.role?a.setting:null;
    resetRequests(a);
    a.setting=pending;
  }
  if(a.setting===p.ready)a.setting=null;
  syncActions(a);
  if(welcome||changed||p.role!==a.role){
    a.role=lastRole=p.role;remember(a);
  }
  if(a.changing===p.role){
    a.changing=null;
    if(a.want!==p.role)choose(a,a.want);
  }
  if(s.startAt){
    clearInterval(a.back);a.showing=false;
    if(s.dinner){
      if(a.load)stopTrack(a);
      if(s.dinner.phase==='intro'||s.dinner.phase==='waiting')results(a,s,true,true);
      else phase('dinner');
      showFeast({
        players:s.players.map(x=>({...x,name:label(s.players,x)})),dinner:s.dinner,me:a.id,profile:a.profile,
        now:()=>Date.now()+a.offset,count:s.course.dinnerRounds,
        grab:m=>{if(current===a&&a.connected)send(a,m)}
      });
      if(s.dinner.phase==='covered'&&a.paintedCover!==s.dinner.at){
        a.paintedCover=s.dinner.at;a.sentCover=0;
        confirmCover(a);
      }
      return;
    }
    if(p.finished||a.packet){
      return results(a,s,false);
    }
    if(a.started)return draw(a);
    phase('loading');
    enteringTrack(a);
  }else{
    if(changed&&s.previous&&prior===s.previous.round)results(a,s.previous,true);
    if(a.refresh){a.refresh=false;refreshProfile(a)}
    if(!a.showing)lobby(a);
    if(old?.host&&s.host&&old.host!==s.host){
      const host=s.players.find(x=>x.id===s.host);
      if(host)text(s.host===a.id?'你已成为房主':label(s.players,host)+' 已成为房主');
    }
    if(!a.changing&&isSelf(p.role)&&!a.choices.includes(p.role))choose(a,a.choices[0]);
  }
  if((a.loadRole!==p.role||s.startAt&&a.loadIssue==='failed'&&!old?.startAt)&&!a.changing)prepare(a);
  else if(s.startAt&&a.engine)begin(a);
}
function enteringTrack(a){
  hide('reloadRace',!a.loadIssue);
  const message=a.loadIssue==='failed'?'赛道加载失败，请重试。':
    a.loadIssue==='slow'?'赛道加载较慢，可继续等待或重试。':'正在进入赛道…';
  if(a.connected&&$('status').textContent!==message)text(message);
}
// A pending or rejected import is shared by URL for the life of this page.
// Keep the successful URL for subsequent roles and rounds.
let engineAttempt=0;
async function prepare(a){
  stopTrack(a);
  const load=a.load=new AbortController();
  const active=()=>current===a&&a.load===load&&!load.signal.aborted;
  const role=a.loadRole=a.role,course=a.state.course;
  $('progress').textContent='加载赛道…';
  if(a.state.startAt)enteringTrack(a);
  controls(a);
  const attempt=engineAttempt;
  let imported=false;
  function offerRetry(issue){
    if(!active())return;
    a.loadIssue=issue;
    if(!imported)engineAttempt=attempt+1;
    if(a.state.startAt)return enteringTrack(a);
    const retry=document.createElement('button');
    retry.textContent=issue==='failed'?'加载失败，点此重试':'加载较慢，点此重试';
    retry.onclick=()=>{if(active()&&a.loadIssue)prepare(a)};
    $('progress').replaceChildren(retry);
    controls(a);
  }
  // Keep waiting until the player retries. Starting the race while waiting
  // moves the retry action out of the lobby without resetting the deadline.
  const timer=a.trackTimer=setTimeout(()=>offerRetry('slow'),8000);
  try{
    const {prepareRace}=await import('./engine.js?v=night101'+(attempt?'&retry='+attempt:''));
    if(!active())return;
    imported=true;engineAttempt=attempt;
    const race=await prepareRace({
      role,course,signal:load.signal,inputsLog:getLog(a),
      starting:!!a.state.startAt,roomSignal:a.roomAudio.signal,
      audioEnabled:get('sound')!=='off',musicLevel:volume('music'),effectsLevel:volume('effects'),
      photo:selfKind(role)===a.profile?.kind?a.profile?.photo:null,
      getPeers:()=>nearby(a),
      onInput:log=>{if(active())saveLog(a,log)},
      progress:n=>{if(active()&&!a.loadIssue)$('progress').textContent='加载赛道 '+n+'%'},
      onFrame:f=>{
        if(!active()||a.packet||me(a).finished)return;
        me(a).last=f;
        if(a.connected)send(a,{t:'frame',...f});
        draw(a);
      },
      onFinish:f=>{
        if(!active()||a.packet)return;
        a.packet={...f,t:'finish'};
        syncActions(a);results(a,a.state,false);
      },
      onError:()=>{if(active())home('赛道绘制中断，请重新进入。',a.code)}
    });
    if(!active()){race.stop();return}
    a.engine=race;a.loadIssue=null;
    $('progress').textContent='全员同速';
    if(a.state.startAt)begin(a);
    else controls(a);
  }catch(e){
    if(!active())return;
    console.warn('Track preparation failed',e);
    offerRetry('failed');
  }finally{
    clearTimeout(timer);
  }
}
function begin(a){
  a.started=true;
  const at=a.state.startAt-a.offset;
  a.lastPong=a.lastPing=Date.now();
  send(a,{t:'ping',n:a.lastPing});
  phase('countdown');text('');draw(a);
  a.go=setTimeout(()=>{if(a===current&&a.started&&!a.packet)phase('running')},Math.max(0,at-Date.now()));
  a.engine.start(at,a.state.players.filter(p=>p.id!==a.id&&p.online).map(p=>p.role));
}
// Fit long or duplicate names into a seat without dropping the seat number.
// Measure only on roster/layout changes, never inside the animation loop.
function fitNames(container,selector){
  const sizes=Array.from(container.querySelectorAll(selector),box=>{
    const name=box.firstElementChild;
    return [name,Math.min(1,box.clientWidth/Math.max(1,name.offsetWidth))];
  });
  for(const [name,ratio] of sizes)name.style.transform=ratio<1?'scaleX('+ratio+')':'';
}
function fitRoster(){fitNames($('players'),'.member b')}
new ResizeObserver(fitRoster).observe($('players'));
// A rare nickname may load the extended pixel font after the seats appear.
document.fonts?.addEventListener('loadingdone',fitRoster);
function nearby(a){
  if(!a.connected||a!==current)return [];
  const now=performance.now();
  for(const peer of a.peers)peer.updateAge=Math.max(0,(now-peer.observedAt)/1000);
  return a.peers;
}
function connectionLabel(a){
  return a.connected?'':a.retryPaused?'网络中断':'重连中';
}
function draw(a){
  const s=a.state;
  const playing=s.players.filter(p=>!p.finished&&p.online);
  // Rank runners only at the same physics tick. Keep two seconds of
  // history for jitter. If someone falls further behind, label the gap
  // instead of telling both runners that they are in first place.
  const ticks=playing.map(p=>p.last?.seq||0);
  const latest=Math.max(0,...ticks);
  const delayed=p=>!p.finished&&(!p.online||latest-(p.last?.seq||0)>240);
  const syncing=!a.connected||s.players.some(delayed);
  const at=Math.min(latest,...ticks.filter(t=>latest-t<=240));

  const meters=new Map();
  for(const p of s.players){
    const f=p.last;
    let q=a.tracks.get(p.id);
    if(!q){q=[{seq:0,meters:0}];a.tracks.set(p.id,q)}
    if(f&&f.seq>q.at(-1).seq){q.push(f);if(q.length>13)q.shift()}
    const i=q.findIndex(x=>x.seq>=at);
    let m=f?.meters||0;
    if(!p.finished&&p.online&&i>0){
      const x=q[i-1],y=q[i];
      m=x.meters+(y.meters-x.meters)*(at-x.seq)/(y.seq-x.seq);
    }
    meters.set(p.id,m);
  }
  // Compare positions at the same tick so a slow socket doesn't make a
  // tied runner appear to trail. Local identity is excluded before rendering.
  const now=performance.now(),self=meters.get(a.id);
  a.peers=[];
  for(const p of s.players){
    if(p.id===a.id||p.finished||p.dnf||delayed(p))continue;
    const f=p.last,seq=f?.seq||0;
    a.peers.push({id:p.id,role:p.role,name:label(s.players,p),delta:meters.get(p.id)-self,
      pose:f?.pose||'run',air:f?.air,leap:f?.leap,pit:f?.pit,seq,
      observedAt:now-Math.max(0,(me(a).last?.seq||0)-seq)*1000/120});
  }
  // Round only after interpolation, with the same precision as the finish order.
  for(const [id,m] of meters)meters.set(id,tenthsOfMeter(m));
  const mine=meters.get(a.id);
  const others=s.players.filter(p=>p.id!==a.id&&!p.dnf);
  const pos=others.filter(p=>meters.get(p.id)>mine).length+1;
  const tie=others.some(p=>meters.get(p.id)===mine);
  $('place').textContent=!a.connected?'':syncing?'同步中':(tie?'并列第 ':'第 ')+pos+' 名';
  $('connected').textContent=connectionLabel(a);
}

function backToLobby(a){
  if(current!==a||a.state.startAt)return;
  a.showing=false;clearInterval(a.back);lobby(a);
}
function results(a,round,done,intro=false){
  if(round.course.dinnerRounds&&(!done||intro))warmFeast();
  if(!done&&a.load)stopTrack(a);
  a.showing=true;
  phase('result');
  if(a.connected)text('');
  const {course,players,ranking}=round;
  const mine=players.find(x=>x.id===a.id&&!x.left);
  const combined=done&&!intro&&!!round.dinner;
  $('finishTitle').textContent=combined?'本局成绩':done?'完赛排名':'正在结算';
  $('results').classList.toggle('combined',combined);
  if(combined)dinnerRanking(round,mine,label,(role,own)=>icon(a,role,own));
  else hide('dinnerSummary',true);
  hide('dinnerIntro',!intro);
  $('resultNote').textContent='第 '+round.round+' 局 · '+courseName(course);
  let prev,pos;
  $('ranking').replaceChildren(...ranking.map((id,i)=>{
    const p=players.find(x=>x.id===id),f=p.last;
    const row=document.createElement('div');
    row.className='standing'+(mine===p?' me':'');
    row.innerHTML='<b></b><img alt=""><div></div><span></span>';
    const distance=tenthsOfMeter(f?.meters||0);
    if(prev!==distance)pos=i+1;
    row.firstChild.textContent=!done||p.dnf?'–':pos;
    row.children[1].src=icon(a,p.role,p===mine);
    row.children[2].textContent=label(players,p)+(mine===p?' · 我':'');
    if(!p.finished||p.dnf)row.lastChild.textContent=p.dnf?'未完赛':p.online?'结算中':'重连中';
    else{
      const dist=document.createElement('strong'),items=document.createElement('small');
      dist.textContent=(distance/10).toFixed(1)+' 米';
      items.textContent='饮料 '+f.drinks+(course.hurdles?' · 撞栏 '+f.hits:'');
      row.lastChild.append(dist,items);
    }
    prev=distance;return row;
  }));
  const tenths=tenthsOfMeter(mine?.last?.meters||0);
  const waiting=!mine?.finished?'正在确认成绩…':course.dinnerRounds?'等好友完赛后一起开饭…':'等待全员结算…';
  $('laps').textContent=!done?waiting:!mine||mine.dnf?'':'我跑了 '+Math.floor(tenths/8000)+' 圈 + '+tenths%8000/10+' 米';
  if(round.dinnerReason)$('laps').textContent+=(round.dinnerReason==='left'?' 好友已退出':' 等待好友超时')+'，本次抢菜结束。';
  hide('backRoom',!done||intro);
  if(!done||intro)return;
  // The socket stays in the room. The local results view never blocks a new start.
  const until=Date.now()+8000;
  const countdown=()=>{
    const left=Math.ceil((until-Date.now())/1000);
    if(left<=0)return backToLobby(a);
    $('backRoom').textContent='回到房间（'+left+' 秒）';
  };
  clearInterval(a.back);countdown();a.back=setInterval(countdown,500);
}
$('previous').onclick=()=>results(current,current.state.previous,true);
$('reloadRace').onclick=()=>{
  const a=current;
  if(a?.loadIssue&&a.state.startAt)prepare(a);
};
$('backRoom').onclick=()=>backToLobby(current);
$('createRoom').onclick=()=>enter(newCode(),true);
$('roomInput').oninput=e=>{
  const field=e.target;
  if(/^\s*https?:\/\//i.test(field.value)){
    const code=invitationCode(field.value);
    if(code)field.value=code;
  }
  text('');
};
$('joinForm').onsubmit=e=>{
  e.preventDefault();const code=invitationCode($('roomInput').value);
  if(!code)return text('请输入 6 位邀请码，或粘贴完整的房间邀请链接。');
  $('roomInput').blur();enter(code);
};
$('instead').onclick=()=>{remember(null);home()};
$('exitRoom').onclick=()=>{
  // Cancel after join was sent but before welcome. WebSocket preserves order.
  if(current&&!current.connected&&pendingJoin?.key===current.key)send(current,{t:'leave'});
  home();
};
$('quit').onclick=()=>$('confirm').showModal();
$('stay').onclick=()=>$('confirm').close();
$('leave').onclick=()=>home();
async function copyInvite(value,label,notify){
  try{
    await navigator.clipboard.writeText(value);
    notify('已复制'+label+'，发给好友即可加入。');
  }catch{
    notify('长按复制'+label+' '+value);
  }
}
$('copy').onclick=()=>{
  const a=current;
  copyInvite(a.code,'邀请码',msg=>{if(current===a)text(msg)});
};
function canShare(data){
  try{return navigator.share&&(navigator.canShare?navigator.canShare(data):!data.files)}
  catch{return false}
}
let inviteAttempt=0;
function showInvite(a){
  const dialog=$('roomInvite'),image=$('inviteImage'),save=$('inviteSave');
  const url=shareUrl(a.code),link={title:'漫游家夜跑',text:'江湾体育场一起竞速，邀请码 '+a.code,url};
  const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1);
  const retryCard=$('inviteRetry');
  let objectUrl,timer;
  const clear=()=>{
    clearTimeout(timer);
    retryCard.onclick=null;
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    image.removeAttribute('src');save.removeAttribute('href');
    $('inviteShareImage').onclick=$('inviteShareLink').onclick=$('inviteCopyLink').onclick=null;
    dialog.onclose=null;
  };
  const active=()=>dialog.open&&dialog.onclose===clear&&current===a;
  const tip=msg=>{if(active())$('inviteTip').textContent=msg};
  async function share(data,fallback){
    try{await navigator.share(data)}
    catch(e){if(e.name!=='AbortError')tip(fallback)}
  }
  dialog.onclose=clear;
  $('inviteCopyLink').onclick=()=>copyInvite(url,'邀请链接',tip);
  $('inviteShareLink').onclick=()=>share(link,'分享未成功，可以复制链接发给好友。');
  hide('inviteShareLink',!canShare(link));
  image.hidden=save.hidden=$('inviteShareImage').hidden=true;
  dialog.showModal();
  retryCard.onclick=generate;
  async function generate(){
    retryCard.hidden=true;
    const loading='正在生成邀请图片…';
    tip(loading);
    // A pending or failed module is cached by its own URL in WebKit.
    // A reopened sheet must also be able to bypass a still pending request.
    let pending=true;
    const attempt=inviteAttempt++;
    const retry=attempt?'&retry='+attempt:'';
    try{
      const imageTask=Promise.all([
        import('./invite-card.js?v=night124'+retry),
        import('../vendor/qrcode-generator.js?v=night124'+retry)
      ]).then(([{createInviteCard},{qrcode}])=>{
        if(pending&&active())return createInviteCard({code:a.code,url,course:a.state.course,qrcode});
      });
      const blob=await Promise.race([imageTask,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('invite timeout')),10000);
      })]);
      if(!active())return;
      inviteAttempt=attempt;
      const name='漫游家夜跑-邀请-'+a.code+'.png';
      image.alt='江湾好友竞速，扫码加入房间，邀请码 '+a.code;
      // iOS needs a long-pressable image or a file-only share sheet to save to Photos.
      if(apple){
        const reader=new FileReader();
        reader.onload=()=>{if(active())image.src=reader.result};
        reader.onerror=()=>{if(active())image.src=objectUrl=URL.createObjectURL(blob)};
        reader.readAsDataURL(blob);
      }else image.src=objectUrl=URL.createObjectURL(blob);
      image.hidden=false;
      const files=window.File&&{files:[new File([blob],name,{type:'image/png'})]};
      if(files&&canShare(files)){
        $('inviteShareImage').onclick=()=>share(files,'请长按图片保存，再分享给好友。');
        hide('inviteShareImage',false);
      }else if(!apple){
        save.download=name;save.href=objectUrl;save.hidden=false;
      }
      if($('inviteTip').textContent===loading){
        tip(apple||matchMedia('(pointer:coarse)').matches?'好友扫码即可加入，长按图片可保存。':'把图片或链接发给好友，邀请他们加入。');
      }
    }catch{
      if(!active())return;
      retryCard.hidden=false;
      if($('inviteTip').textContent===loading)tip('图片生成失败，可复制链接或使用邀请码 '+a.code+'。');
    }finally{
      pending=false;
      clearTimeout(timer);
    }
  }
  generate();
}
$('shareLink').onclick=()=>showInvite(current);
$('inviteClose').onclick=()=>$('roomInvite').close();
window.addEventListener('pagehide',()=>{
  if(!current)return;
  current.suspended=true;
  clearTimeout(current.retry);
  current.disconnect?.();
});
window.addEventListener('pageshow',e=>{
  if(e.persisted&&current){current.suspended=false;resumeConnection()}
});
function canRestore(seat){
  return seat?.v===3&&valid(seat.code)&&Object.hasOwn(roles,seat.role)&&/^[a-f0-9]{32}$/.test(seat.key);
}
const restore=history.state?.nightRoom, pending=history.state?.nightJoin;
const rawCode=new URL(location.href).searchParams.get('room');
const code=invitationCode(rawCode||'');
if(canRestore(restore)&&restore.code===code)enter(code,false,restore);
else{
  if(validJoin(pending)&&(pending.create?rawCode===null:pending.code===code)){
    remember(null,pending);
    if(pending.create){
      selectEvent(pending.hurdles);
      adjust(pending.timeLimit-timeLimit);
      setMeal(!!pending.dinnerRounds,pending.dinnerRounds?pending.dinnerRounds-turns:0);
    }
  }else if(pending)remember(null);
  home(rawCode!==null&&!code?'邀请链接无效，请向房主索取新邀请。':'',code);
}
window.entryReady?.();
