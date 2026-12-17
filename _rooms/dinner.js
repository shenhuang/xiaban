import { shanghaiScene } from '../calendar.js';

const dishes={
  normal:['chicken','burger','cake','skewers','sushi','shrimp-skewer','lamb'],
  christmas:['gingerbread','xmas-cake','roast-turkey','xmas-pudding','candy-cane'],
  festival:['jiaozi','tangyuan','niangao','fish','orange']
};

function drawFood(season) {
  if (Math.random()<.2) return 'firecracker';
  const menu=dishes[season];
  return menu[Math.floor(Math.random()*menu.length)];
}

// The exact reveal time stays private. While covered, neither the item nor the
// one-use token exists yet, and the public timer cannot reveal the deadline.
function stage(room,phase,now,duration) {
  room.expires=now+duration;
  Object.assign(room.dinner,{phase,at:now,until:phase==='covered'?0:room.expires});
}

function outcome(room,now,winner,result) {
  const dinner=room.dinner;
  delete dinner.token;
  dinner.winner=winner;
  dinner.result=result;
  if (result==='eat') dinner.scores[winner]++;
  if (result==='boom') dinner.scores[winner]--;
  stage(room,'outcome',now,2600);
}

// Called synchronously in the coordinator, including on reconnect. A phase
// transition is committed with the roster and the new durable alarm.
export function continueDinner(room,now) {
  if (!room.course.dinnerRounds) return false;
  const diners=room.players.filter(p=>!p.left);
  if (diners.length<2) {
    room.dinnerReason='left';
    return false;
  }
  if (!room.dinner) {
    const scene=shanghaiScene(now);
    room.dinner={
      turn:1,winner:null,result:null,skip:null,
      season:scene==='shanghai'?'normal':scene,
      scores:Object.fromEntries(diners.map(p=>[p.id,0]))
    };
  }
  const d=room.dinner;
  // Once revealed, a dish and its scoring window are irrevocable.
  if (d.phase==='open') {
    if (now>=room.expires) outcome(room,now,null,'miss');
    return true;
  }
  if (d.phase==='outcome') {
    if (now<room.expires) return true;
    if (d.turn>=room.course.dinnerRounds) return false;
    d.turn++;
    d.skip=d.result==='boom'?d.winner:null;
    d.winner=d.result=null;
    delete d.food;
    delete d.phase;
  }

  // An apparently open phone socket may have stopped receiving downstream
  // data. Never spend a turn on a cover the player did not receive.
  if (d.phase==='covered' && now>=room.expires) {
    for (const p of diners) if (p.coverAck && p.coverAt!==d.at) p.tableReady=false;
  }
  // Old v3 clients are implicitly present. New clients acknowledge the
  // current connection only when visible and ready to receive input.
  const absent=diners.filter(p=>p.tableReady===false);
  const enough=diners.length-absent.length>=2;
  if (!enough || absent.some(p=>!p.deferred)) {
    // Share the first deadline with finish delivery. Preserve elapsed wait
    // across reconnects, interrupted countdowns and coordinator restarts.
    room.tableWaitAt??=now;
    const cap=d.turn===1?(room.finishUntil??Infinity):Infinity;
    const until=Math.min(cap,room.tableWaitAt+(enough?15000:30000));
    if (now<until) {
      if (d.phase!=='waiting') d.at=now;
      d.phase='waiting';
      d.waiting=absent.map(p=>p.id);
      d.until=room.expires=until;
      return true;
    }
    if (!enough) {
      room.dinnerReason='timeout';
      return false;
    }
    // Don't hold every course for the same absent player in a larger group.
    for (const p of absent) p.deferred=true;
  }
  delete d.waiting;
  if (!d.phase || d.phase==='waiting') {
    if (d.turn===1) stage(room,'intro',now,4000);
    else stage(room,'covered',now,1300+Math.floor(Math.random()*2301));
  } else if (now>=room.expires) {
    if (d.phase==='covered') {
      delete room.tableWaitAt;
      d.food=drawFood(d.season);
      d.token=crypto.randomUUID();
      stage(room,'open',now,3000);
    } else stage(room,'covered',now,1300+Math.floor(Math.random()*2301));
  }
  return true;
}

export function grab(room,player,message,now) {
  const d=room.dinner;
  if (d?.phase!=='open' || now>=room.expires || message.turn!==d.turn ||
      message.token!==d.token || player.left || player.tableReady===false || d.skip===player.id) return false;
  const result=d.food==='firecracker'?'boom':
    d.food==='lamb' && player.role==='lufei'?'reject':'eat';
  // Change phase before any I/O. A second click, including on a reconnected
  // socket, can never score the same dish again.
  outcome(room,now,player.id,result);
  return true;
}
