import {spriteUrl} from './assets.js?v=night75';
import {legs,relayClock,relayTotal} from './relay.js?v=night125';

const portraits=['surf-avatar','avatar','ziwei-avatar'];
const cues=['红区轻点','跳栏捡饮料','跳上滑轨'];
const instructions=[
  '未解锁角色可临时上场。\n比总用时，交棒和暂停不计时。',
  '江湾体育场 · 轻点跳过栏架，捡饮料加速。',
  '滑轨末端再跳。四心耗尽可重试第三棒。'
];

export function createRelayPanel({onStart,onExit}) {
  const dialog=document.createElement('dialog');
  dialog.id='relayPanel';
  dialog.setAttribute('aria-labelledby','relayTitle');
  dialog.setAttribute('aria-describedby','relayStanding relayTip');
  dialog.innerHTML=`<div class="choicePanel">
    <h2 id="relayTitle"></h2>
    <div id="relayStanding"></div>
    <table aria-label="铁人三项分棒成绩">
      <thead><tr><th scope="col">接力顺序</th><th scope="col"></th><th scope="col">好友</th></tr></thead>
      <tbody>${legs.map((leg,i)=>`
        <tr>
          <th scope="row"><div><b>${i+1}</b><img alt=""><span>${leg.name}<small>${leg.sport} ${leg.meters} 米</small></span></div></th>
          <td></td><td></td>
        </tr>`).join('')}
      </tbody>
    </table>
    <p id="relayTip"></p>
    <div class="relayActions">
      <button id="relayExit" type="button"></button>
      <button id="relayShare" class="action" type="button" hidden>晒战报</button>
      <button id="relayStart" class="action" type="button" autofocus><span></span></button>
    </div>
  </div>`;
  document.body.append(dialog);
  const find=id=>dialog.querySelector('#'+id);
  const start=find('relayStart'),exit=find('relayExit'),share=find('relayShare');
  start.onclick=onStart;
  exit.onclick=onExit;
  dialog.oncancel=e=>{e.preventDefault();onExit();};

  function show({times=[],opponent=null,best=0,failed=false,invite=false}) {
    const stage=times.length,finished=stage===legs.length;
    const total=relayTotal(times),target=opponent && relayTotal(opponent.slice(0,stage||legs.length));
    find('relayTitle').textContent=failed?'第三棒失利':finished?'铁人三项完赛':invite?'铁人三项挑战':
      stage?legs[stage].name+'接棒':'铁人三项';
    const standing=find('relayStanding');
    standing.textContent=stage?(finished?'总用时 ':'累计 ')+relayClock(total):'一人连赛三棒';
    if (stage && opponent) {
      const delta=total-target;
      const result=delta<0?'领先 ':'落后 ';
      const difference=!delta?(finished?'平局':'持平'):result+(Math.abs(delta)/100).toFixed(2)+' 秒';
      standing.textContent+=' · '+difference;
    } else if (opponent) standing.textContent+=' · 好友 '+relayClock(target);
    else if (best) standing.textContent+=' · 最佳 '+relayClock(best);
    const table=dialog.querySelector('table');
    table.rows[0].cells[1].textContent=stage?'我的用时':'操作';
    for (const row of table.rows) row.cells[2].hidden=!opponent;
    for (const [i,portrait] of portraits.entries()) {
      const row=table.rows[i+1],avatar=row.querySelector('img');
      if (!avatar.src || avatar.complete && !avatar.naturalWidth) avatar.src=spriteUrl(portrait);
      row.classList.toggle('nextLeg',stage===i);
      row.cells[1].textContent=!stage?cues[i]:i<stage?relayClock(times[i]):failed?'未完赛':i===stage?'接棒':'--';
      row.cells[2].textContent=opponent?relayClock(opponent[i]):'';
    }
    find('relayTip').textContent=finished?
      (opponent?'好友总用时 '+relayClock(target)+(best?' · 最佳 '+relayClock(best):''):'晒战报，邀好友挑战同一条赛道！'):
      failed?'前两棒成绩保留，退出将放弃本场。':instructions[stage];
    start.firstElementChild.textContent=finished?'再来一场':failed?'重试第三棒':invite?'接受挑战':
      stage?'开始第'+(stage===1?'二':'三')+'棒':'开始第一棒';
    exit.textContent=finished?'返回首页':stage?'放弃比赛':invite?'拒绝挑战':'返回首页';
    share.hidden=!finished;
    dialog.showModal();
    start.focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  return {show,dialog,close:()=>{share.onclick=null;dialog.close();}};
}
