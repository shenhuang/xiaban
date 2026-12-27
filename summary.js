import {swimTime} from './swim.js?v=night122';
import {defaultSelfName} from './self-runner.js?v=night101';
import {snowName,goalName,edgePoints,trickTier,grades} from './snowboard.js?v=night92';
import {drinksFor} from './drinks.js?v=night32';
import {shortLink} from './invites.js?v=night124';
import {isDrinkTrack,timedSeconds,durationLabel,romancePresets} from './race.js?v=night124';

// Jiangwan's outer running loop. Only the result and poster use this estimate.
const stadiumLap=800;
function stadiumMap(meters,laps,partialLap) {
  const canvas=document.getElementById('route'), c=canvas.getContext('2d');
  const block=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const field='#12816c',cream='#ffe3b8';
  c.save();
  block(0,0,320,112,'#15264f');
  for (let y=2;y<112;y+=5) for (let x=y%2*4;x<320;x+=9)
    block(x,y,7,2,(x+y)%3?'#334677':'#516298');
  for (const [r,color] of [[53,'#151b45'],[50,'#798eca'],[47,'#532451'],[44,cream],[43,'#ce4d55'],[39,cream],[38,'#c34258'],[34,cream],[33,'#ad3755'],[29,cream],[28,field]]) {
    for(let i=-r;i<=r;i++) {
      const n=Math.round(Math.sqrt(r*r-i*i));
      block(83-n,56+i,154+n*2,1,color);
    }
  }
  for(let i=0;i<9;i++) block(92+16*i,29,8,55,'#198873');
  for(const y of [34,78]) block(92,y,136,1,'#70dca3');
  for(const x of [92,228]) block(x,34,1,44,'#70dca3');
  block(160,35,1,43,'#70dca3');
  for(const x of [92,211]){
    block(x,44,18,1,'#70dca3');block(x,68,18,1,'#70dca3');block(x===92?109:x,44,1,24,'#70dca3');
  }
  // Pixel-art center circle and kick-off spot.
  for(let i=0;i<64;i++) {
    const a=i*Math.PI/32;
    block(160+9*Math.cos(a),56+9*Math.sin(a),1,1,'#70dca3');
  }
  block(159,55,3,3,'#70dca3');
  const arc=36*Math.PI;
  // Share the same angular position across lanes. Keep a complete loop
  // visible even when the final, incomplete lap is only a few metres long.
  const length=308+arc*2, pos=partialLap/stadiumLap*length;
  const point=(d,r)=>{
    if (d<=154) return [83+d,56+r];
    d-=154;
    if (d<=arc) return [237+Math.sin(d/36)*r,56+Math.cos(d/36)*r];
    d-=arc;
    if (d<=154) return [237-d,56-r];
    d-=154;
    return [83-Math.sin(d/36)*r,56-Math.cos(d/36)*r];
  };
  function trail(end,r,color) {
    for (const half of [3,2]) for (let i=0;i<end;i++) {
      const [x,y]=point(i,r);
      block(x-half,y-half,2*half+1,2*half+1,half===3?'#192952':color);
    }
  }
  const mint='#54ffe0',gold='#ffdb5e';
  if (laps) {
    trail(length,40,mint);
    const label=laps+' 圈';
    c.font='16px Arcade, sans-serif';
    c.textAlign='center';
    c.textBaseline='middle';
    const half=Math.min(60,Math.ceil(c.measureText(label).width/2)+10);
    block(160-half,45,2*half,23,'#13304c');
    block(163-half,43,2*half-6,27,'#13304c');
    for (const edge of [160-half,157+half]) block(edge,50,3,13,mint);
    c.fillStyle=mint;
    c.fillText(label,160,57,2*half-14);
  }
  const lane=laps ? 32 : 36;
  if (partialLap) trail(pos,lane,gold);
  for(let y=0;y<6;y++) for(let x=0;x<2;x++) block(80+3*x,84+3*y,3,3,(x+y)%2?'#fff':'#20183c');
  const [x,y]=point(pos,laps && !partialLap ? 40 : lane);
  block(x-6,y-6,13,13,'#162051');block(x-4,y-4,9,9,partialLap?gold:'#fffce5');block(x-2,y-2,5,5,'#ff4762');
  c.restore();
  canvas.setAttribute('aria-label','江湾体育场，跑了 '+meters+' 米，完成 '+laps+' 圈，另跑 '+partialLap+' 米');
}

// Illustrated course for this game's accelerated evening run.
function drawCourse(distance,district,tokyo,sea,park,romance) {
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
  if (park) {
    block(0,0,width,height,'#453079');
    for (let y=0;y<112;y+=15) for (let x=-6;x<width;x+=16) {
      const dx=x+(y%2)*8, fill=['#a24b8d','#425ba5','#327b9d','#8150a9'][(x+6)/16%4^y%4];
      block(dx+3,y,8,14,fill);block(dx,y+3,14,8,fill);
      block(dx+3,y+2,4,2,'#ffffff44');
    }
    for (const x of [220,268]) {
      block(x,36,21,38,'#ffb563');block(x+5,48,11,14,'#603887');
      block(x+10,6,2,21,'#fff6aa');block(x+12,6,11,6,'#ff7493');
      for(let n=0;n<8;n++) block(x+9-n*2,18+n*2,3+n*4,2,'#fb6091');
    }
    block(239,43,31,29,'#eb738e');block(248,51,13,21,'#513172');
    block(0,80,320,32,'#32285f');
    for (let x=0;x<320;x+=32) block(x,76,30,6,x%64?'#fd8bb7':'#75e3e8');
    const trip=sea?.canSwim ? [[20,75],[68,75],[99,32],[153,32],[181,75],[238,75],[299,75]]
      : [[20,75],[299,75]];
    path(trip,8,'#201a52');path(trip,4,'#fff389');
    mark(20,75,'#15bd87');mark(299,75,'#ff4968');
    ctx.textAlign='center';ctx.font='12px Arcade, sans-serif';
    placeName('波波球海',126,19,'#e6ffff');placeName('淘气堡',255,102,'#ffe4ac');
    canvas.setAttribute('aria-label','淘气堡'+(sea?.canSwim?'跑泳':'跑步')+'路线，'+(distance/1000).toFixed(2)+' 公里');
    return;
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
  const riverPixels=ctx.getImageData(0,0,width,height).data;
  for (let i=0; i<80; i++) {
    const x=(i*47+3)%303;
    const y=(i*29+7)%105;
    if (riverPixels[(y*width+x)*4] === 16) {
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
  path(route,4,romance?'#ff78ae':'#43f4d5');
  path(route.slice(7),4,romance?'#ff9ec6':'#85fb9f');
  path(route.slice(14),4,romance?'#ffd6b3':'#e1fb62');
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
  if (romance) {
    const earned=romancePresets.filter(p=>p.target<=distance);
    if (earned.length) {
      const last=earned[earned.length-1];
      const label=(last.target/1000).toFixed(2);
      block(6,6,78,27,'#201433');block(8,8,74,23,'#ffb6c5');block(10,10,70,19,'#831f57');
      const heart=['0110110','1111111','1111111','0111110','0011100','0001000'];
      earned.forEach((_,i)=>heart.forEach((row,y)=>[...row].forEach((v,x)=>{
        if (v==='1') block(13+x*2+(earned.length-1-i)*4,14+y*2,2,2,i===earned.length-1?'#fff0a4':'#ff6191');
      })));
      placeName(label,60,24,'#fff3df');
    }
  }
  canvas.setAttribute('aria-label',district+'像素路线示意图，' + (distance/1000).toFixed(2) + ' 公里');
}

function pad(value) { return String(value).padStart(2,'0'); }

// A bar is the lead on touching the wall, not the time gained on that length.
// Both clocks have already been rounded to the hundredths shown to players.
function poolMap(run) {
  const route=document.getElementById('route');
  const b=run.swimmer,other=run.poolRival;
  run.drawBackdrop(route.getContext('2d'),route.width,route.height);
  route.setAttribute('aria-label','室内泳池，蝶泳 '+run.distance+' 米');
  if (!b.splits?.length || other?.splits?.length!==b.splits.length) return;
  const rows=b.splits.map((time,i)=>{
    const rival=other.splits[i],gap=rival-time;
    return {meters:(i+1)*b.poolLength,me:swimTime(time/100),other:swimTime(rival/100),gap,
      delta:gap===0?'持平':(gap>0?'领先 ':'落后 ')+(Math.abs(gap)/100).toFixed(2)+' 秒'};
  });
  const rival=other.personal?'原纪录':'好友';
  const canvas=document.createElement('canvas');
  canvas.id='poolChart';
  canvas.width=220;
  canvas.height=112;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',rows.map(r=>r.meters+' 米，本局 '+r.me+'，'+rival+' '+r.other+'，'+r.delta).join('。'));
  route.after(canvas);
  const c=canvas.getContext('2d');
  const mint='#88ffdf',coral='#ff9b87',paper='#fff7dc';
  function rect(x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  function text(value,x,y,color,max=54) {
    c.fillStyle=color;
    c.fillText(value,x,y,max);
  }
  rect(0,0,220,112,'#10173e');
  c.font='14px Arcade, sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  text('每 50 米',38,12,paper,64);
  text('领先',104,12,mint);
  text('落后',153,12,coral);
  text('(秒)',195,12,paper);
  for (const [x,color] of [[78,mint],[127,coral]]) rect(x,8,8,8,color);
  const size=176/rows.length,peak=Math.max(1,...rows.map(r=>Math.abs(r.gap)));
  const every=Math.ceil(35/size);
  rect(10,56,200,2,'#57679f');
  rows.forEach(({meters,gap},i)=>{
    const x=Math.round(22+(i+.5)*size),half=Math.min(12,Math.floor(size*.34));
    const h=Math.max(2,Math.round(Math.abs(gap)/peak*18));
    const color=gap===0?paper:gap>0?mint:coral;
    rect(x-half,gap===0?56:gap>0?56-h:58,2*half,h,color);
    if ((rows.length-1-i)%every===0) {
      text((Math.abs(gap)/100).toFixed(2),x,gap<0?84:30,color,Math.min(40,size*every-2));
      text(meters,x,102,'#bdccf9',32);
    }
  });
  return rows;
}

// WebKit can cache a failed import for the life of the page. Keep both
// modules self-contained and change only the URL that failed or timed out.
function posterModule(url) {
  let attempt=0,request;
  async function load() {
    const src=url+(attempt?'&retry='+attempt:'');
    let timer;
    try {
      return await Promise.race([
        import(src),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('recap timeout')),10000);})
      ]);
    } catch (error) {
      request=null;
      attempt++;
      throw error;
    } finally {clearTimeout(timer);}
  }
  return ()=>request??=load();
}
const loadRecap=posterModule('./recap.js?v=night125');
const loadQr=posterModule('./vendor/qrcode-generator.js?v=night124');

// The same line goes on the result screen and the exported picture. Only
// describe things that happened to the player, never undiscovered characters.
function runQuip(r,km) {
  const {runner,finished,culprit,sea,falls,lifts,meals,topCombo,score,thoughtHeals,scene}=r;
  if (!runner) return r.comment;
  const who=runner.name;
  if (!finished) {
    if (culprit==='couple') return '单身狗受到暴击，今天的狗粮管饱。';
    if (culprit==='magic') return '魔法耗尽，没跑到下一瓶药水。';
    if (culprit==='kfc-bucket') return who+'跑了 '+km+' 公里，还是没跑过全家桶。';
    if (culprit==='hunger') return score && r.coins ? '揣着 ¥'+score+'，竟然饿倒在路边。' :
      meals ? '吃了 '+meals+' 份，还是没撑到下一摊。' : '体力耗尽，肚子先打卡下班了。';
    if (culprit==='well') return '第 '+falls+' 次掉井。'+who+'决定改练跳水。';
    if (scene==='playland' && culprit==='urchin') return '被小丑盒吓了 '+sea.spikes+' 次，下次我先跳！';
    if (scene==='playland' && culprit==='jellyfish') return '撞了 '+sea.stings+' 次充气水母，弹得比球还高！';
    if (culprit==='urchin') return '海胆扎了 '+sea.spikes+' 次，脚底按摩到此结束。';
    if (culprit==='crab') return '螃蟹夹住了脚趾，夜宵先吃到我了。';
    if (culprit==='eel') return '下次一定等整条鳗鱼游过去！';
    if (culprit==='jellyfish') return '水母给我充了 '+sea.stings+' 次电，怎么还关机了？';
    if (culprit==='firecracker') return '鞭炮一响，'+who+'原地放假。';
    if (runner.id==='nezha') return '出门八颗心，吃了 '+meals+' 份，空着血条回家。';
    if (runner.id==='chen') return '小陈跑了 '+km+' 公里。人快，夜宵扣心更快。';
    if (runner.daydream && thoughtHeals) return '想他 '+thoughtHeals+' 次都挺过来了，没挺过这一口。';
    if (runner.flight) return r.comment;
    if (runner.steadyPace) return '配速没掉，心掉光了。'+who+'申请加餐。';
    if (runner.power && r.punches) return '出了 '+r.punches+' 拳，最后一口还是自己吃了。';
    if (runner.duo) return '说好一起跑，怎么 '+meals+' 份都算我账上？';
    if (culprit==='boba') return '跑了 '+km+' 公里，奶茶追上来只用了三分糖。';
    if (culprit==='cake') return '第 '+meals+' 份夜宵，蛋糕给我画了个句号。';
    if (scene==='tokyo') return '跑了 '+km+' 公里，还是绕回了东京小吃街。';
    return '跑到 '+km+' 公里，'+r.comment;
  }
  if (scene==='romance' && finished && !r.course.timeLimit) {
    const lines={2140:'心动这一刻，烟花刚好开了。',5200:'跑了 5.20 公里，整座上海都在说爱你。',7700:'踏过星河，在鹊桥上见了一面。',13140:'把一生一世，跑成了 13.14 公里。'};
    if (lines[r.distance]) return runner.daydream && r.distance===13140?'算了，还是跑步靠谱。':lines[r.distance];
  }
  if (r.course.timeLimit) return '时间到！'+who+'在 '+durationLabel(r.course.timeLimit)+'里跑了 '+km+' 公里。';
  if (runner.mermaid && scene==='beach') return sea.stage ?
    '为了前男友，上岸跑了 '+Math.ceil(sea.stage/2)+' 次。' : '鱼尾一摆，直接游到了终点！';
  if (runner.mermaid && scene!=='playland' && r.potionCount) return '喝了 '+r.potionCount+' 瓶药水，保住了双腿！';
  if (runner.daydream && thoughtHeals) return '想了前男友 '+thoughtHeals+' 次，回了 '+thoughtHeals+' 颗心。值了。';
  if (runner.flight) return '人到终点了，披风还在后面。';
  if (runner.steadyPace && falls) return '掉井 '+falls+' 次，配速照旧。井盖先服了。';
  if (scene==='playland') {
    if (runner.seal && lifts) return '弹了 '+r.jumps+' 次，收集到 '+lifts+' 只玩具企鹅！';
    if (sea?.fish) return '在波波球海里捞到 '+sea.fish+' 条充气鱼！';
    return meals?'一路吃了 '+meals+' 颗糖，跑完还想再玩一圈！':'淘气堡玩了 '+km+' 公里，还没玩够！';
  }
  if (runner.seal) return lifts ? '弹了 '+r.jumps+' 次，吞下了 '+lifts+' 只企鹅！' : '努力成为小海豹的第 '+r.jumps+' 跳！';
  if (runner.fortune && score) return 'CY 这一趟赚了 ¥'+score+'，夜宵我请！';
  if (runner.power && r.punches) return '打完 '+r.punches+' 拳，差点忘了今天报的是跑步。';
  if (sea?.fish) return '游了一圈，海里少了 '+sea.fish+' 条鱼。';
  if (sea?.fruit) return '捡了 '+sea.fruit+' 份水果，海风负责吹干汗。';
  if (sea) return '海边吃了 '+meals+' 份，顺路跑了 '+km+' 公里。';
  if (scene==='christmas' && meals) return '雪地里吃了 '+meals+' 份，圣诞老人说我挺能装。';
  if (scene==='festival' && score) return '红包到手 ¥'+score+'，这趟拜年没白跑！';
  if (runner.id==='chen') return '小陈跑完 '+km+' 公里，风还在找停车位。';
  if (falls) return '掉了 '+falls+' 次井，顺便考察了地下路线。';
  if (topCombo>=25) return topCombo+' 连击！'+who+'的手比腿先练出了肌肉。';
  if (runner.id==='bao' && scene==='tokyo') return '堡主跑完东京湾，旋转寿司还在原地转。';
  if (r.lives===1) return '就剩一颗心，省着用还真跑完了！';
  if (scene==='romance' && lifts && !r.coins) return '收集了 '+lifts+' 颗爱心，装满了口袋！';
  if (lifts && !r.coins) return '举了 '+lifts+' 次哑铃，健身卡又白办了。';
  if (meals) return '吃了 '+meals+' 份夜宵，终点居然没有打包盒。';
  return r.comment;
}

export function renderRun(run) {
  const {district,distance,best,lifts,jumps,duration,startedAt,course,finished,score,topCombo,calories,
    sweets,falls,speedFactor=1,fortune=false,coins=fortune,meals=0,punches=null,tokyo=false,sea=null}=run;
  const park=run.scene==='playland';
  const timed=Boolean(course.timeLimit), sprint=isDrinkTrack(course);
  const timeGoal=timed?durationLabel(course.timeLimit):'';
  const total = run.board?Math.round(run.elapsed):timed ? timedSeconds(run.elapsed,course.timeLimit) : Math.round(duration);
  const spec=drinksFor(course);
  const fastest=1+(course.energy ? spec.energy.extra : course.sport ? spec.sport.extra : 0);
  const pace = Math.max(Math.round(300/(speedFactor*fastest)), Math.round(duration / (Math.max(1,distance)/1000)));
  const write = (id,value) => { document.getElementById(id).textContent=value; };
  const localName=run.runner.self && run.runner.name!==defaultSelfName ? run.runner.name : '';
  write('reportRunner',localName);
  document.getElementById('reportRunner').hidden=!localName;
  const stamp = document.getElementById('runDate');
  stamp.dateTime = startedAt.toISOString();
  stamp.textContent = startedAt.getFullYear() + '年' + (startedAt.getMonth()+1) + '月' +
    startedAt.getDate() + '日  ' + pad(startedAt.getHours()) + ':' + pad(startedAt.getMinutes());
  const formatKm = m => [42195,21097.5].includes(m) ? String(m/1000) : (m/1000).toFixed(2);
  const snow=run.board;
  document.getElementById('poolChart')?.remove();
  let swimRows;
  write('resultUnit',snow?'分':'公里');
  write('paceUnit',snow?'圈':'/km');
  write('calorieLabel',snow?'障碍滑行':'净消耗');
  write('calorieUnit',snow?'米':'千卡');
  write('bestLabel',snow?'同目标最高':'最佳距离');
  write('jumpUnit',run.swimmer && !run.swimmer.turns?'趟':'次');
  write('bestUnit',snow?'分':'km');
  document.querySelector('#retry span').textContent=snow?'再滑一次':'再跑一次';
  write('duration',[Math.floor(total/3600), Math.floor(total/60)%60, total%60].map(pad).join(':'));
  if (run.swimmer) {
    const b=run.swimmer;
    write('runTitle','室内泳池 · 蝶泳');
    write('finishState',run.duelResult?.title ?? (course.name+' · 完赛'));
    write('finalKm',distance);
    write('resultUnit','米');
    write('resultScore',swimTime(b.time));
    write('comboBest',b.lengths+' 趟');
    document.getElementById('pitCount').hidden=true;
    write('comment',run.duelResult?.detail ?? (b.chokes?'下一趟，进红区就换气！':b.turns && b.perfectTurns===b.turns?'每次都蹬准了，像海豚一样快！':'触壁！下次再快一点。'));
    write('durationLabel','完赛用时');
    write('duration',swimTime(b.time));
    const aimed=b.angle!=null;
    write('paceLabel',b.slipped?'跳发':aimed?'入水角度':'出发反应');
    write('pace',b.slipped?'脚滑':aimed?b.angle.toFixed(1):b.reaction.toFixed(2));
    write('paceUnit',b.slipped?'':aimed?'°':'秒');
    write('calorieLabel','平均速度');
    write('calories',(distance/b.time).toFixed(2));
    write('calorieUnit','m/s');
    write('liftLabel','完美换气');
    write('finalLifts',b.breaths?b.perfectBreaths+' / '+b.breaths:'0');
    write('liftUnit','次');
    write('actionType',b.turns?'完美蹬壁':'游泳趟数');
    write('jumps',b.turns?b.perfectTurns+' / '+b.turns:b.lengths);
    write('bestLabel',b.target===null?'最远距离':'同程最快');
    write('personalBest',b.target===null?run.poolBest:swimTime(run.poolBest));
    write('bestUnit',b.target===null?'米':'');
    write('energyDetails',(b.reaction==null?'':'抢跳 '+b.falseStarts+' 次 · ')+'呛水 '+b.chokes+' 次');
    document.querySelector('#retry span').textContent=run.duelResult?'再战一次':'再游一次';
    swimRows=poolMap(run);
  } else if (snow) {
    write('runTitle',snowName(run.runner));
    write('finishState',run.duelResult?.title ?? (goalName(course)+' · '+(finished?timed?'时间到':'完赛':'心用完了')));
    write('finalKm',score);
    write('resultScore','滑了 '+Math.floor(distance)+' 米');
    write('comboBest','摔倒 '+falls+' 次');
    document.getElementById('pitCount').hidden=true;
    const rank=grades[trickTier(snow.bestChain)];
    write('comment',run.duelResult?.detail ?? (rank?'一口气连了 '+snow.bestChain+' 招，拿了个 '+rank+'！':
      snow.bestChain===2?'一口气连了 2 招，拍到了吧？':
      snow.grabs?falls?'耍帅那段发我，摔的那段别发！':'刚才那一跳，够帅吧？':
      falls?'雪有点凉，再滑一趟！':snow.perfects?'刚好踩着斜纹，起飞！':'下一趟，给你看个绝招！'));
    write('durationLabel','滑雪时长');
    write('paceLabel','空中转体');
    write('pace',snow.spins);
    write('calories',Math.floor(snow.slid*10)/10);
    const edges=(snow.perfects||0)-(snow.legacy?.perfects||0);
    const carried=snow.legacy?'原有 '+snow.legacy.score+' 分 · ':'';
    write('energyDetails',carried+'压线 '+edges+' 次 +'+edges*edgePoints+' · 动作 '+snow.grabs+' 次 +'+snow.grabScore);
    write('actionType','跳跃次数');
    write('jumps',jumps);
    write('liftLabel','滑上障碍');
    write('liftUnit','次');
    write('finalLifts',snow.grinds);
    write('personalBest',run.personalScore);
    const route=document.getElementById('route');
    run.drawBackdrop(route.getContext('2d'),route.width,route.height);
    route.setAttribute('aria-label','室内雪场，滑行 '+Math.floor(distance)+' 米');
  } else {
    write('finalKm',formatKm(distance));
    const event=course.hurdles?'跨栏':course.id==='sprint'?'竞速':'限时';
    const mode=run.chase ? course.name : timed ? event+' '+timeGoal : course.hurdles?'自定义跨栏':course.name;
    write('finishState',run.duelResult?.title ?? (mode+' · '+(finished ? '完赛' : '结束')));
    // Round once so the marker returns to the start when the displayed lap rolls over.
    const tenths=Math.round(distance*10), meters=tenths/10;
    const laps=Math.floor(tenths/(stadiumLap*10)), partialLap=(tenths%(stadiumLap*10))/10;
    // Use the actual course after challenge rules and character overrides.
    // Keep earned points on older saved runs even if the preset has changed.
    const unscored=!sprint && !run.chase && course.weights==='none' && !score && !lifts;
    if (unscored) {
      write('resultScore',meters+' 米');
      write('comboBest',timed?'限时 '+timeGoal:course.target?'目标 '+course.target+' 米':'不限距离');
      write('liftLabel','剩余心数');
      write('liftUnit','颗');
      write('finalLifts',run.lives);
    } else {
      write('resultScore',run.chase ? '被咬 '+run.chase.bites+' 次' : sprint ? meters+' 米' : coins ? '收入 ¥'+score : score+' 分');
      write('comboBest',run.chase ? (park?'AD 钙奶':'医药包')+'补心 '+run.chase.kits+' 次' : sprint ? laps+' 圈 + '+partialLap+' 米' : fortune && !lifts ? '吃了 '+meals+' 份' : '最高 '+topCombo+' 连击');
      write('liftLabel',sprint?(park?'加速风车':run.scene==='beach'?'海岛果汁':'加速饮料'):run.runner.seal?(park?'玩具企鹅':'捉到企鹅'):coins ? '捡到金币' : run.scene==='romance'?'收集爱心':park?'收集奖券':'举起哑铃');
      write('liftUnit',sprint?(park?'个':'份'):run.runner.seal?'只':coins ? '枚' : run.scene==='romance'?'颗':park?'张':'次');
      write('finalLifts',sprint?run.drinks:lifts);
    }
    const sprintLine=course.hurdles ? (run.hurdleHits?'跨过 '+run.hurdlesCleared+' 道栏，撞倒 '+run.hurdleHits+' 道。':'稳稳跨过 '+run.hurdlesCleared+' 道栏，一次都没碰！') : run.drinks?'风从耳边追上来，我又加了一档！':'这一路没借风，全靠两条腿。';
    write('comment',run.chase ? (finished ? '冲过终点！终于听不见狗叫了。' : '下次换条路，这条路有狗！') : run.duelResult?.detail ?? (sprint && run.culprit!=='magic'?sprintLine:runQuip(run,formatKm(distance))));
    write('durationLabel',timed?'实跑时长':'运动时长');
    write('paceLabel',timed?'模拟配速':'平均配速');
    write('pace',Math.floor(pace/60) + '′' + pad(pace%60) + '″');
    const burned = Math.round(calories);
    write('calories',fortune ? burned-sweets : Math.max(0,burned-sweets));
    const deduction=park && sea ? '糖果 '+(meals-sea.fish)+(sea.canSwim?' · 充气鱼 '+sea.fish:'')+' · AD 钙奶 '+sea.fruit :
      sea ? '美食 '+(meals-sea.fish)+' 份'+(sea.canSwim?' · 鱼 '+sea.fish+' 条':'')+' · 水果 '+sea.fruit+' 份'+(sea.pearls?' · 珍珠 '+sea.pearls:'') :
      fortune ? '吃了 '+meals+' 份，共 '+sweets+' 千卡' : '甜食抵扣 '+sweets+' 千卡';
    const magic=run.potionCount==null ? '' : ' · 药水 '+run.potionCount+' 瓶';
    write('energyDetails','模拟消耗 '+burned+' 千卡'+magic+(sprint?'':(sea?'\n':' · ')+deduction));
    const pitCount = document.getElementById('pitCount');
    const setbacks=run.chase ? (run.chase.bumps?'撞路障 '+run.chase.bumps+' 次':'') : park && sea ? '小丑盒 '+sea.spikes+(sea.canSwim?' · 撞水母 '+sea.stings:'') : sea ?
      [['踩刺',sea.spikes],['被蜇',sea.stings],['蟹钳',sea.crabs],['鳗鱼',sea.shocks],['中墨',sea.inks]]
        .filter(([,count])=>count).map(([name,count])=>name+' '+count).join(' · ') :
      [falls?'掉井 '+falls+' 次':'',run.hurdleHits?'撞栏 '+run.hurdleHits+' 次':''].filter(Boolean).join(' · ');
    pitCount.hidden = park && sea ? !(sea.spikes+sea.stings) : !setbacks;
    pitCount.textContent = setbacks;
    write('actionType',punches===null ? '跳跃次数' : '出拳次数');
    write('jumps',punches ?? jumps);
    write('personalBest',formatKm(best));
    write('runTitle',park?'淘气堡'+(sea?.canSwim?'跑泳':'跑步'):run.scene==='stadium'?district:sea?(run.runner.seal?'海豹跳水':sea.canSwim?'海岛跑泳':'海滩跑步'):district+(run.runner.seal?'弹跳':'夜跑'));
    if (run.scene==='stadium') stadiumMap(meters,laps,partialLap);
    else drawCourse(distance,district,tokyo,sea || run.scene==='beach',park,run.scene==='romance');
  }
  document.getElementById('summary').classList.toggle('poolRace',!!swimRows);
  bindRecap(document.getElementById('makeRecap'),{...run,swimRows,timeGoal},()=>!document.getElementById('report').hidden);
}

export function bindRecap(button,run,visible) {
  button.disabled=false;
  button.textContent='晒战报';
  let sharedLink;
  button.onclick=async function open(){
    button.disabled=true;
    button.textContent='生成中';
    try {
      // A module failure may arrive before or after the short link. Reuse
      // its pending or successful request only for this result.
      sharedLink??=shortLink(run.challengeUrl).catch(()=>{sharedLink=null;return null;});
      const [{openRecap},{qrcode},link]=await Promise.all([loadRecap(),loadQr(),sharedLink]);
      if (button.onclick!==open || !visible()) return;
      openRecap({...run,challengeUrl:link || run.challengeUrl},qrcode);
      if (!link && run.challengeUrl) {
        const notice=document.createElement('span');
        notice.className='shortUnavailable';
        notice.textContent='短码服务暂时连不上，已使用完整挑战链接。返回后可重试。';
        document.querySelector('#recap [role=status]').after(notice);
      }
    } catch {
      if (button.onclick===open) button.textContent='重试战报';
    } finally {
      if (button.onclick===open) {
        button.disabled=false;
        if (button.textContent==='生成中') button.textContent='晒战报';
      }
    }
  };
}
