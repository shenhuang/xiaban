// Illustrated course for this game's accelerated evening run.
function drawCourse(distance,district,tokyo,sea) {
  const canvas = document.getElementById('route');
  const ctx = canvas.getContext('2d');
  const {width, height} = canvas;
  function block(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function path(points, size, color) {
    for (let i=1; i<points.length; i++) {
      const [x,y] = points[i-1];
      const [dx,dy] = [points[i][0]-x,points[i][1]-y];
      const steps = Math.max(Math.abs(dx),Math.abs(dy));
      const offset = Math.floor(size/2);
      for (let step=0; step<=steps; step++) {
        block(x + step*dx/steps - offset, y + step*dy/steps - offset, size,size,color);
      }
    }
  }
  block(0,0,width,height,'#303b6c');
  for (let row=0; row<8; row++) {
    for (let col=-1; col<13; col++) {
      const x=col*33+(row%3)*6;
      const y=row*16;
      block(x,y,29,13,'#414f86');
      block(x+2,y+2,11,4,'#55639a');
      block(x+15,y+2,12,8,'#515e8d');
      if ((col+row)%4===0) block(x+3,y+8,6,2,'#9297b1');
    }
  }
  const river = [[-15,104],[21,92],[52,74],[87,56],[119,42],[144,35],
                 [185,33],[209,27],[239,15],[270,-6],[306,-30]];
  path(river,67,'#3a6884');
  path(river,61,'#1c6262');
  path(river,47,'#102b65');
  for (let i=0; i<80; i++) {
    const x=(i*47+3)%303;
    const y=(i*29+7)%105;
    if (ctx.getImageData(x,y,1,1).data[0] === 16) {
      block(x,y,i%5+2,1,i%3===0?'#4675b5':'#224587');
    }
  }
  const bridge = [[14,-10],[41,26],[55,39],[75,76],[107,118]];
  path(bridge,6,'#1d2246');
  path(bridge,4,'#8797bd');
  path(bridge,1,'#ead0a2');
  const street = [[106,112],[138,94],[195,86],[216,83],[256,58],[304,48],[324,29]];
  path(street,4,'#28335e');
  path(street,2,'#6576a9');
  for (const [x,y] of [[43,31],[61,24],[65,29],[130,87],[148,83],[152,86],[212,80],
                      [235,68],[262,60],[276,51],[281,53],[288,49],[303,23],[291,31]]) {
    block(x,y+2,2,5,'#1b2249');
    block(x-2,y,6,5,'#131f44');
    block(x-1,y-1,4,5,'#23876f');
    block(x,y-2,2,2,'#65c693');
  }
  const route = [[70,98],[82,91],[94,84],[99,80],[115,76],[125,71],[138,67],
                 [155,65],[168,67],[179,64],[192,64],[207,59],[224,56],[233,51],
                 [247,48],[260,40],[269,34],[283,22],[292,12]];
  path(route,8,'#102040');
  path(route,4,'#43f4d5');
  path(route.slice(7),4,'#85fb9f');
  path(route.slice(14),4,'#e1fb62');
  for (const [x,y] of [route[5],route[10],route[15]]) {
    block(x-2,y-2,5,5,'#0e2545');
    block(x-1,y-1,3,3,'#f4fff7');
  }
  function mark(x,y,fill) {
    block(x-6,y-4,13,9,'#171536');
    block(x-4,y-6,9,13,'#171536');
    block(x-5,y-3,11,7,'#fff9e1');
    block(x-3,y-5,7,11,'#fff9e1');
    block(x-3,y-3,7,7,fill);
  }
  if (sea) {
    block(0,0,width,height,'#114e85');
    for (let x=0;x<width;x+=2) {
      const y=Math.round(59+Math.cos(x*.033)*13+Math.sin(x*.081)*4);
      block(x,y-18,2,height,'#127da5');block(x,y-8,2,height,'#1fbabc');
      block(x,y-2,2,height,'#b7fff7');block(x,y,2,height,'#ffdd95');
      block(x,y+8,2,height,'#db9b67');
      if (x%12===0) block(x,(x*17)%36,6,1,'#91d8ea');
    }
    for (const [x,y] of [[14,75],[32,86],[68,97],[238,84],[278,94],[308,80]]) {
      block(x,y,3,11,'#783b44');block(x-5,y-1,13,4,'#176050');
      block(x-9,y+2,9,3,'#32b86c');block(x+3,y+2,8,3,'#22976b');block(x,y-6,4,6,'#7beb66');
    }
    const trip=[[29,66],[52,51],[83,44],[112,60],[151,77],[183,75],[217,51],[242,32],[274,25],[299,46]];
    path(trip,7,'#152852');path(trip,3,'#57fff0');
    mark(29,66,'#15bd87');mark(299,46,'#ff4968');
    ctx.textAlign='center';ctx.font='12px Arcade, sans-serif';
    placeName('浅海',96,22,'#a2f9ff');placeName('海滩',199,96,'#fff8db');
    canvas.setAttribute('aria-label',(sea.canSwim?'海岛跑泳':'海滩跑步')+'路线，'+(distance/1000).toFixed(2)+' 公里');
    return;
  }
  mark(70,98,'#15bd87');
  mark(292,12,'#ff4968');
  ctx.textAlign='center';
  ctx.font='12px Arcade, sans-serif';
  function placeName(name,x,y,fill) {
    ctx.fillStyle='#1b2247';
    ctx.fillText(name,x+1,y+1);
    ctx.fillStyle=fill;
    ctx.fillText(name,x,y);
  }
  placeName(tokyo?'隅田川':'黄浦江',133,42,'#91b3f1');
  placeName(district,240,89,'#dce5ff');
  canvas.setAttribute('aria-label',district+'像素路线示意图，' + (distance/1000).toFixed(2) + ' 公里');
}

function pad(value) { return String(value).padStart(2,'0'); }

export function renderRun({district,distance,best,lifts,jumps,duration,startedAt,comment,
                           course,finished,score,topCombo,calories,sweets,falls,speedFactor=1,fortune=false,coins=fortune,meals=0,punches=null,tokyo=false,sea=null}) {
  const total = Math.round(duration);
  const pace = Math.max(Math.round(300/speedFactor), Math.round(duration / (Math.max(1,distance)/1000)));
  const write = (id,value) => { document.getElementById(id).textContent=value; };
  const stamp = document.getElementById('runDate');
  stamp.dateTime = startedAt.toISOString();
  stamp.textContent = startedAt.getFullYear() + '年' + (startedAt.getMonth()+1) + '月' +
    startedAt.getDate() + '日  ' + pad(startedAt.getHours()) + ':' + pad(startedAt.getMinutes());
  const formatKm = m => [42195,21097.5].includes(m) ? String(m/1000) : (m/1000).toFixed(2);
  write('finalKm',formatKm(distance));
  write('finishState',course.name+' · '+(finished ? '完赛' : '结束'));
  write('resultScore',coins ? '收入 ¥'+score : score+' 分');
  write('comboBest',fortune && !lifts ? '吃了 '+meals+' 份' : '最高 '+topCombo+' 连击');
  write('comment',comment);
  write('duration',[Math.floor(total/3600), Math.floor(total/60)%60, total%60].map(pad).join(':'));
  write('pace',Math.floor(pace/60) + '′' + pad(pace%60) + '″');
  const burned = Math.round(calories);
  write('calories',fortune ? burned-sweets : Math.max(0,burned-sweets));
  const deduction=sea ? '美食 '+(meals-sea.fish)+' 份'+(sea.canSwim?' · 鱼 '+sea.fish+' 条':'')+' · 水果 '+sea.fruit+' 份' :
    fortune ? '吃了 '+meals+' 份，共 '+sweets+' 千卡' : '甜食抵扣 '+sweets+' 千卡';
  write('energyDetails','模拟消耗 '+burned+' 千卡'+(sea?'\n':' · ')+deduction);
  const pitCount = document.getElementById('pitCount');
  pitCount.hidden = sea ? !(sea.spikes+sea.stings) : !falls;
  pitCount.textContent = sea ? '踩刺 '+sea.spikes+(sea.canSwim?' · 被蜇 '+sea.stings:'') : '掉井 '+falls+' 次';
  write('actionType',punches===null ? '跳跃次数' : '出拳次数');
  write('jumps',punches ?? jumps);
  write('liftLabel',coins ? '捡到金币' : '举起哑铃');
  write('liftUnit',coins ? '枚' : '次');
  write('finalLifts',lifts);
  write('personalBest',formatKm(best));
  write('runTitle',sea?(sea.canSwim?'海岛跑泳':'海滩跑步'):district+'夜跑');
  drawCourse(distance,district,tokyo,sea);
}
