import {createProgress} from '../progression.js?v=night23';
const $=id=>document.getElementById(id);
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from(random(6),x=>alphabet[x%32]).join('');
const newKey=()=>Array.from(random(16),x=>x.toString(16).padStart(2,'0')).join('');
const valid=s=>/^[A-Z0-9]{6}$/.test(s);
const get=k=>{try{return localStorage.getItem('xiaban:'+k)}catch{return null}};
const progress=createProgress(get,()=>{},Number(get('night-best'))||0);
const roles={lufei:'璐飞',bao:'堡主',shiwu:'十五',nezha:'哪吒',cy:'CY',sophia:'Sophia',chen:'小陈',surf:'大聪明',power:'璐飞',flight:'十五',duo:'哪吒'};
const forms={lufei:'power',shiwu:'flight',nezha:'duo'};
const bases=['lufei','bao','shiwu','nezha','cy','sophia','chen'].filter(x=>progress.available(x)).sort((a,b)=>progress.order(a)-progress.order(b));
if(get('unlocked-surf')==='yes')bases.push('surf');
const form=id=>get('unlocked-'+id)==='yes'?forms[id]:null;
const face=id=>form(id)&&get('form-'+id)===form(id)?form(id):id;
const saved=get('runner');
let role=bases.map(face).find(x=>x===saved)||face(bases[0]);
const icon=x=>'./assets/'+(x==='lufei'?'':x+'-')+'avatar.png'+(x==='bao'?'?v=night12':'');
const codeFromUrl=()=>new URL(location.href).searchParams.get('room')?.toUpperCase();
function showRole(){
  for(const b of $('roles').children){
    const current=b.dataset.role;
    b.setAttribute('aria-pressed',String(current===role));
    if (b.firstChild.getAttribute('src')!==icon(current)) b.firstChild.src=icon(current);
  }
}
for(const base of bases){
  const b=document.createElement('button'),img=new Image();
  b.dataset.role=face(base);img.alt='';b.append(img,roles[base]);
  b.onclick=()=>{
    if(role===b.dataset.role&&form(base))b.dataset.role=role===base?form(base):base;
    role=b.dataset.role;showRole();
  };
  $('roles').append(b);
}
showRole();
for(const group of ['scene','length'])for(const button of $(group).querySelectorAll('button')){
  button.onclick=()=>{for(const b of $(group).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))};
}
const chosen=k=>$(k).querySelector('[aria-pressed=true]').dataset.value;
const urls=location.hostname==='127.0.0.1'||location.hostname==='localhost'?['ws://127.0.0.1:8793/room/']:
  ['wss://xiaban-rooms.pages.dev/room/','wss://xiaban-rooms.shenhuang-games.workers.dev/room/'];
const sceneName=c=>c.scene==='beach'?'海滩':'上海';
const courseName=c=>sceneName(c)+' · '+c.target/1000+' 公里 · 快速';
const me=a=>a.state.players.find(p=>p.id===a.id);
function name(a,p){
  const label=roles[p.role];
  const repeated=a.state.players.some(x=>x.id!==p.id&&roles[x.role]===label);
  return label+(repeated?' #'+p.id:'')+(p.id===a.id?' · 我':'');
}
const text=t=>{$('status').textContent=t};
const hide=(id,hidden)=>$(id).hidden=hidden;
let current=null;
function phase(v){
  document.body.dataset.phase=v;
  const active=['countdown','running'].includes(v);
  hide('entry',v!=='home');
  hide('lobby',v!=='lobby'&&v!=='loading');
  hide('exitRoom',v==='home'||active);
  hide('results',v!=='result');
  hide('front',active);
  hide('raceRoot',!active);
  hide('leader',!active);
  hide('quit',!active);
  $('exitRoom').textContent=v==='loading'?'取消':v==='result'?'返回大厅':'退出房间';
  if(!active)$('confirm').close();
}
function shareUrl(code){
  const u=new URL(location.pathname,location.href);
  if(code)u.searchParams.set('room',code);
  return u.href;
}
function remember(a){
  try{
    // Per-history-entry identity stays on this tab. Invitation links carry just the room code.
    history.replaceState(a?{nightRoom:{code:a.code,key:a.key,role:a.role}}:null,'',shareUrl(a?.code));
  }catch{}
}
function saveLog(a,log){
  try{sessionStorage.setItem('night-run-room:'+a.key,JSON.stringify(log))}catch{}
}
function getLog(a){
  try{return JSON.parse(sessionStorage.getItem('night-run-room:'+a.key))||[]}catch{return []}
}
function home(msg='',invite=''){
  const a=current;
  current=null;
  if(a){
    clearTimeout(a.retry);clearTimeout(a.timeout);clearTimeout(a.go);clearInterval(a.watch);
    send(a,{t:'leave'});a.ws?.close();a.engine?.stop();
    try{sessionStorage.removeItem('night-run-room:'+a.key)}catch{}
    remember(null);
  }
  $('players').replaceChildren();$('board').replaceChildren();$('ranking').replaceChildren();
  $('roomInput').value=valid(invite)?invite:'';
  hide('hostOptions',!!$('roomInput').value);hide('instead',!$('roomInput').value);
  $('createRoom').disabled=$('joinRoom').disabled=false;
  phase('home');text(msg);
}
function send(a,m){
  if(a.ws?.readyState===1)a.ws.send(JSON.stringify(m));
}
const errors={
  missing:'没有找到这个房间，请确认房间号。',full:'房间已满，最多 8 人。',busy:'两个内测房间都在使用中，请稍后重试。',
  expired:'房间已结束，请重新建房。',started:'这场比赛已经开跑了。',join:'无法加入，请重新选择角色。',host:'只有房主可以开跑。',
  players:'至少需要两位玩家。',ready:'请等所有队员准备好。',course:'这条赛道暂不可用。',limit:'连接过于频繁，请稍后重试。',
  exists:'房间号已被使用，请重新建房。'
};
function connect(a){
  if(current!==a)return;
  const ws=a.ws=new WebSocket(urls[a.route]+a.code);
  let welcomed=false;
  const active=()=>a===current&&ws===a.ws;
  a.timeout=setTimeout(()=>{if(!welcomed)disconnect()},a.route?3200:5200);
  ws.onopen=()=>{
    if(active())send(a,{t:'join',role:a.role,key:a.key,create:a.create,scene:a.scene,target:a.target});
  };
  ws.onmessage=e=>{
    if(!active())return;
    const m=JSON.parse(e.data);
    if(m.t==='error'){
      if(m.code==='exists'&&a.create&&a.tries++<2){
        a.code=newCode();ws.close();clearTimeout(a.timeout);connect(a);return;
      }
      if(m.code==='expired'&&a.result)return;
      if(m.code==='host'||m.code==='ready'||m.code==='players'){text(errors[m.code]);return}
      if(m.code==='early')return;
      home(errors[m.code]||'联机中断，请重新进入。');return;
    }
    if(m.t==='pong'){
      const now=Date.now(),rtt=now-m.n;
      a.lastPong=Math.max(a.lastPong,m.n);
      if(!a.started&&rtt<a.rtt){a.rtt=rtt;a.offset=m.now-(now+m.n)/2}
      return;
    }
    if(m.t==='welcome'){
      clearTimeout(a.timeout);a.connected=welcomed=true;a.create=false;
      a.lastPong=a.lastPing=Date.now();
      a.id=m.id;a.fails=0;remember(a);text('');
      for(const ms of [0,160,400])setTimeout(()=>{if(active())send(a,{t:'ping',n:Date.now()})},ms);
    }
    if(m.state){
      a.state=m.state;
      if(m.t==='welcome'&&a.packet&&!me(a).finished)send(a,a.packet);
      if(m.t==='welcome'&&a.engine&&!a.state.startAt)send(a,{t:'ready'});
      update(a);
    }
    if(m.t==='frame'){
      const p=a.state.players.find(p=>p.id===m.id);
      if(p&&!p.finished)p.last=m;
    }
  };
  // A silent mobile connection can spend many seconds waiting for the
  // closing handshake. Retire it now and ignore any messages that arrive late.
  function disconnect(){
    if(!active())return;
    a.ws=null;
    clearTimeout(a.timeout);
    a.connected=false;
    if(ws.readyState<2)ws.close();
    if(a.result&&a.state.players.every(p=>p.finished))return;
    if(!welcomed){
      a.route=(a.route+1)%urls.length;
      if(++a.fails>=(a.id?5:3)){home('连不上房间服务，请检查网络后重试。');return}
    }
    $('startRoom').disabled=true;
    $('connected').textContent='重连中';
    text(a.id?'网络中断，正在重连…':'正在尝试重新连接…');
    a.retry=setTimeout(()=>connect(a),welcomed?400:350*a.fails);
  }
  a.disconnect=ws.onclose=disconnect;
}
function enter(code,create=false,restore=null){
  if(current)return;
  const a=current={code,create,role:restore?.role||role,key:restore?.key||newKey(),tries:0,
    scene:chosen('scene'),target:+chosen('length'),fails:0,route:0,rtt:Infinity,offset:0};
  phase('loading');text('正在连接好友房…');
  $('roomCode').textContent=code;$('courseDetail').textContent='';$('progress').textContent='';
  $('roomSize').textContent='队员';$('startRoom').disabled=true;
  $('startRoom').textContent='连接中…';hide('copy',true);
  connect(a);
  a.watch=setInterval(()=>{
    if(!a.connected||a.result&&a.state.players.every(p=>p.finished))return;
    const now=Date.now(),race=!!a.state?.startAt;
    if(!race&&document.visibilityState!=='visible')return;
    if(now-a.lastPong>(race?4900:19000))return a.disconnect();
    if(now-a.lastPing>=(race?1750:7400)){
      a.lastPing=now;
      send(a,{t:'ping',n:now});
    }
  },1000);
}
function update(a){
  const s=a.state,p=me(a);
  if(p.finished||a.packet)return result(a);
  if(!a.loading){
    a.loading=true;phase('lobby');hide('copy',false);
    $('roomCode').textContent=a.code;$('courseDetail').textContent=courseName(s.course);
    prepare(a);
  }
  if(s.startAt){
    if(a.engine&&!a.started)begin(a);
    else if(a.started)draw(a);
    return;
  }
  const host=s.host===a.id,ready=s.players.every(x=>x.ready&&x.online);
  $('roomSize').textContent='队员 '+s.players.length+' / 8';
  $('players').replaceChildren(...s.players.map(x=>{
    const row=document.createElement('div');
    row.className='member'+(x.id===a.id?' me':'');
    row.innerHTML='<img alt=""><b></b><span></span>';
    row.children[0].src=icon(x.role);
    row.children[1].textContent=name(a,x)+(x.id===s.host?' · 房主':'');
    row.lastChild.className=x.online&&x.ready?'':'wait';
    row.lastChild.textContent=x.online?(x.ready?'已就绪':'准备中'):'重连中';
    return row;
  }));
  $('startRoom').disabled=!a.connected||!host||!ready||s.players.length<2;
  $('startRoom').textContent=!host?'等待房主开跑':s.players.length<2?'等待好友加入':!ready?'等待全员就绪':'一起开跑';
}
async function prepare(a){
  try{
    const {prepareRace}=await import('./engine.js?v=1');
    if(a!==current)return;
    const race=await prepareRace({
      role:a.role,course:a.state.course,inputsLog:getLog(a),
      onInput:log=>{if(a===current)saveLog(a,log)},
      progress:n=>{if(a===current)$('progress').textContent=n===100?'准备完成':'准备赛道 '+n+'%'},
      onFrame:f=>{
        if(a!==current||a.result)return;
        const p=me(a);
        if(p.finished)return;
        p.last=f;
        if(a.connected)send(a,{t:'frame',...f});
        draw(a);
      },
      onFinish:f=>{
        if(a!==current)return;
        a.packet={...f,t:'finish'};
        send(a,a.packet);result(a);
      },
      onError:()=>{if(a===current)home('赛道绘制中断，请重新进入。')}
    });
    if(current!==a||a.result){race.stop();return}
    a.engine=race;
    if(a.state.startAt)begin(a);
    else if(a.connected)send(a,{t:'ready'});
  }catch(e){
    if(a!==current)return;
    text('赛道加载中断，请刷新页面重试。');$('progress').textContent='加载失败';
    $('startRoom').disabled=true;
    console.warn('Track preparation failed',e);
  }
}
function begin(a){
  a.started=true;
  const at=a.state.startAt-a.offset;
  a.lastPong=a.lastPing=Date.now();
  send(a,{t:'ping',n:a.lastPing});
  $('trackName').textContent=sceneName(a.state.course)+' '+a.state.course.target/1000+' km';
  $('leader').classList.toggle('coast',a.state.course.scene==='beach');
  phase('countdown');text('');
  draw(a);
  a.go=setTimeout(()=>{if(a===current&&!a.result)phase('running')},Math.max(0,at-Date.now()));
  a.engine.start(at);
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
  if(!a.tracks)a.tracks=new Map();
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
    meters.set(p.id,Math.round(m));
  }
  if(!$('board').children.length){
    for(const p of s.players){
      const c=document.createElement('div');
      c.className='peer'+(p.id===a.id?' me':'');
      c.innerHTML='<img><i></i><span></span><em></em>';
      c.firstChild.src=icon(p.role);c.firstChild.alt=name(a,p);
      $('board').append(c);
    }
  }
  s.players.forEach((p,i)=>{
    const c=$('board').children[i],m=meters.get(p.id);
    const ahead=x=>!x.dnf&&meters.get(x.id)>m;
    const pos=s.players.filter(ahead).length+1;
    c.children[1].textContent=p.dnf||syncing?'–':pos;
    c.children[2].textContent=p.dnf?'退出':p.finished?'结束':!p.online?'离线':delayed(p)?'延迟':m+'m';
    c.lastChild.style.transform='scaleX('+Math.min(1,m/s.course.target)+')';
    c.dataset.pose=p.last?.pose||'run';
    if(p.id===a.id)$('place').textContent=syncing?'同步中':(s.players.some(x=>x!==p&&!x.dnf&&meters.get(x.id)===m)?'并列第 ':'第 ')+pos+' 名';
  });
  $('connected').textContent=a.connected?s.players.filter(p=>p.online).length+'/'+s.players.length+' 在线':'重连中';
}
function result(a){
  const s=a.state,done=s.players.every(p=>p.finished);
  if(!a.result){
    a.result=true;clearTimeout(a.go);a.engine?.stop();phase('result');text('');
  }
  $('finishTitle').textContent=done?'完赛排名':'本局成绩';
  $('resultNote').textContent=courseName(s.course)+(done?'':' · '+s.players.filter(x=>x.finished).length+'/'+s.players.length+' 已结束');
  let prev,pos;
  $('ranking').replaceChildren(...s.ranking.map((id,i)=>{
    const p=s.players.find(x=>x.id===id),f=p.last;
    const row=document.createElement('div');
    row.className='standing'+(a.id===id?' me':'');
    row.innerHTML='<b></b><img alt=""><div></div><span></span>';
    if(!prev||!f||prev.score!==f.score||prev.ms!==f.ms||Math.round(prev.meters*10)!==Math.round(f.meters*10))pos=i+1;
    row.firstChild.textContent=!p.finished||p.dnf?'–':pos;
    row.children[1].src=icon(p.role);
    row.children[2].textContent=name(a,p);
    row.lastChild.textContent=p.dnf?'已退出':!p.finished?(p.online?'比赛中':'重连中'):
      Math.round(f.meters)+'m · '+(f.ms/1000).toFixed(2)+'s · '+f.score+'分';
    prev=f;return row;
  }));
  if(done){clearInterval(a.watch);text('');send(a,{t:'leave'})}
}
$('createRoom').onclick=()=>enter(newCode(),true);
$('joinForm').onsubmit=e=>{
  e.preventDefault();const code=$('roomInput').value.toUpperCase().replace(/\s/g,'');
  if(!valid(code))return text('请输入 6 位房间号。');
  $('roomInput').blur();enter(code);
};
$('instead').onclick=()=>{remember(null);home()};
$('startRoom').onclick=()=>{if(current&&!$('startRoom').disabled){$('startRoom').disabled=true;send(current,{t:'start'})}};
$('exitRoom').onclick=()=>home();
$('quit').onclick=()=>$('confirm').showModal();
$('stay').onclick=()=>$('confirm').close();
$('leave').onclick=()=>home();
$('copy').onclick=async()=>{
  if(!current)return;
  const a=current,link=shareUrl(a.code);
  try{await navigator.clipboard.writeText(link);if(current===a)text('已复制邀请链接，发给好友即可加入。')}
  catch{if(current===a)text('请发送房间号 '+a.code+' 或复制此链接 '+link)}
};
window.addEventListener('pagehide',()=>{if(current)current.ws?.close()});
window.addEventListener('pageshow',e=>{if(e.persisted&&current)location.reload()});
const restore=history.state?.nightRoom;
const code=codeFromUrl();
if(restore&&restore.code===code&&valid(code)&&roles[restore.role]&&/^[a-f0-9]{32}$/.test(restore.key))enter(code,false,restore);
else home('',code);
