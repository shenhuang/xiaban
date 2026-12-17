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

// Only room.expires is private. While covered, neither the item nor the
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
  if (diners.length<2) return false;
  const d=room.dinner;
  if (!d) {
    const scene=shanghaiScene(now);
    room.dinner={
      turn:1,winner:null,result:null,skip:null,
      season:scene==='shanghai'?'normal':scene,
      scores:Object.fromEntries(diners.map(p=>[p.id,0]))
    };
    stage(room,'intro',now,4000);
  } else if (now>=room.expires) {
    if (d.phase==='covered') {
      d.food=drawFood(d.season);
      d.token=crypto.randomUUID();
      stage(room,'open',now,3000);
    } else if (d.phase==='open') {
      outcome(room,now,null,'miss');
    } else {
      if (d.phase==='outcome') {
        if (d.turn>=room.course.dinnerRounds) return false;
        d.turn++;
        d.skip=d.result==='boom'?d.winner:null;
        d.winner=d.result=null;
        delete d.food;
      }
      stage(room,'covered',now,1300+Math.floor(Math.random()*2301));
    }
  }
  return true;
}

export function grab(room,player,message,now) {
  const d=room.dinner;
  if (d?.phase!=='open' || now>=room.expires || message.turn!==d.turn ||
      message.token!==d.token || player.left || d.skip===player.id) return false;
  const result=d.food==='firecracker'?'boom':
    d.food==='lamb' && player.role==='lufei'?'reject':'eat';
  // Change phase before any I/O. A second click, including on a reconnected
  // socket, can never score the same dish again.
  outcome(room,now,player.id,result);
  return true;
}
