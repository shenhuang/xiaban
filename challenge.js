// A versioned, self-contained race. The fragment stays on the device. Never
// put a saved run, local identifiers, preferences or unlocks in the link.
import {presets,paceScale,metersPerUnit} from './race.js?v=night22';
import {encodeGhost,decodeGhost,sampleGhost} from './ghost.js?v=night22';

const base='https://shenhuang.github.io/xiaban/?v=night22#c=';
// Stay below 500 ASCII characters, including the URL, header and checksum.
const header=40, maxTrace=293;
const maxCodeLength=Math.ceil((header+maxTrace+4)*4/3);
// Wire indices must stay stable even if the roster or menu is rearranged.
const roles=['lufei','bao','shiwu','nezha','cy','sophia','surf','chen','power','flight','duo'];
const maps=['shanghai','tokyo','festival','christmas','beach'];
const outcomes=[null,'well','spike','blast'];
const modes=['beginner','easy','medium','hard','endless','custom'];
const paces=['slow','medium','fast'], amounts=['none','few','normal','many'];
const duration=s=>Math.round((s.time-s.protectedStop)*paceScale);
const base64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');

// Detect a truncated or damaged scan. This is a friendly race, not verification
// of scores for a public leaderboard.
function checksum(bytes) {
  let h=2166136261;
  for (const byte of bytes.subarray(0,-4)) h=Math.imul(h^byte,16777619);
  return h>>>0;
}
export function makeChallengeUrl(s) {
  const c=s.course, d=c.duel;
  if (!d || s.traceUnavailable || !s.trace || !(s.time>0 && s.meters>0) || s.time>4294967) return null;
  try {
    const trace=encodeGhost(s,maxTrace);
    const data=new Uint8Array(header+trace.length+4), view=new DataView(data.buffer);
    const lastHit=s.finished || !s.fall ? null : s.fall.spike?'spike':s.fall.blast?'blast':'well';
    data.set([1,roles.indexOf(s.runner.id),roles.indexOf(d.ownerId),maps.indexOf(d.scene),
      modes.indexOf(c.id),d.day,paces.indexOf(c.pace) | amounts.indexOf(c.food)<<2 | amounts.indexOf(c.weights)<<4,
      Number(c.wells) | Number(c.coffee)<<1 | Number(c.fruit!==false)<<2 | outcomes.indexOf(lastHit)<<3]);
    view.setUint32(8,d.seed);
    view.setFloat64(12,c.target??0);
    view.setUint32(20,Math.round(s.time*1000));
    view.setFloat64(24,s.meters);
    view.setUint32(32,duration(s));
    view.setUint32(36,s.score);
    data.set(trace,header);
    view.setUint32(data.length-4,checksum(data));
    const code=base64(data);
    return readChallenge(code) ? base+code : null;
  } catch {return null;} // Older local saves can still export an ordinary poster.
}

export function readChallenge(code) {
  if (typeof code!=='string' || code.length>maxCodeLength || !/^[\w-]+$/.test(code)) return null;
  try {
    const data=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    if (data.length<=header+4 || data[0]!==1 || base64(data)!==code) return null;
    const view=new DataView(data.buffer);
    if (view.getUint32(data.length-4)!==checksum(data)) return null;
    const id=roles[data[1]], ownerId=roles[data[2]], scene=maps[data[3]], day=data[5];
    const preset=presets.find(p=>p.id===modes[data[4]]);
    const pace=paces[data[6]&3], food=amounts[(data[6]>>2)&3], weights=amounts[data[6]>>4];
    if (!id || !ownerId || !scene || !preset || day>6 || !pace || !weights || data[7]>31) return null;
    const rawTarget=view.getFloat64(12), target=rawTarget===0?null:rawTarget;
    if (preset.id==='custom' ? (target!==null && (!Number.isSafeInteger(target) || target<=0 || target%1000))
      : target!==preset.target) return null;
    const seconds=view.getUint32(20)/1000, meters=view.getFloat64(24);
    const total=view.getUint32(32), score=view.getUint32(36);
    if (!seconds || !Number.isFinite(meters) || meters<=0 || meters>seconds*70+1 ||
        (target!==null && meters>target) || total>Math.ceil(seconds*paceScale)+1 || !total) return null;
    const duel={seed:view.getUint32(8),ownerId,scene,day,code,locked:true};
    const course={...preset,duel,scene,target,pace,food,weights,
      wells:Boolean(data[7]&1),coffee:Boolean(data[7]&2),fruit:Boolean(data[7]&4)};
    const trace=decodeGhost(data.subarray(header,data.length-4),seconds,meters);
    return {id,course,trace,seconds,meters,total,score,lastHit:outcomes[data[7]>>3]};
  } catch {return null;}
}

export function resultAgainst(s,rival) {
  if (!rival) return null;
  const distance=Math.round(s.meters*10)-Math.round(rival.meters*10);
  const time=rival.total-duration(s), score=s.score-rival.score;
  const lead=distance || time || score;
  const title=lead>0?'挑战成功':lead<0?'挑战惜败':'挑战平局';
  const detail=distance ? (distance>0?'多跑了 ':'少跑了 ')+Math.abs(distance)/10+' 米' :
    time ? (time>0?'快了 ':'慢了 ')+Math.abs(time)+' 秒' :
    score ? (score>0?'多拿了 ':'少拿了 ')+Math.abs(score)+' 分' : '距离、用时和得分都相同！';
  return {title,detail:'对阵'+rival.runner.name+'，'+detail};
}

export function showInvitation(rival,avatar,km) {
  const el=id=>document.getElementById(id);
  const c=rival.course;
  const scene={shanghai:'上海',tokyo:'东京',festival:'新年上海',christmas:'圣诞上海',beach:'海滩'}[c.scene];
  const pace=c.id==='endless'?'逐级提速':{slow:'慢速',medium:'中速',fast:'快速'}[c.pace];
  const target=c.target===null?'无限':c.target/1000+' km';
  const duration=[Math.floor(rival.total/3600),Math.floor(rival.total/60)%60,rival.total%60]
    .map(n=>String(n).padStart(2,'0')).join(':');
  el('rivalAvatar').src=avatar;
  el('rivalName').textContent=rival.runner.name+' · '+(c.target===rival.meters?'已完赛':'本局成绩');
  el('rivalKm').textContent=km+' km';
  el('rivalStats').textContent=duration+' · '+rival.score+' 分';
  el('duelCourse').textContent=[scene,c.name,target,pace].join(' · ');
  el('challengeInvite').showModal();
}

// Cache only the current transparent frame. Both the waterline and the road
// view use the same outline, independently of the player's animation sheets.
function ghostFrame(rival,art,name,col,w,h,row=0) {
  const key=name+':'+col+':'+row;
  if (rival.frameKey!==key) {
    const frame=rival.frame??=document.createElement('canvas');
    if (frame.width!==w || frame.height!==h) {frame.width=w;frame.height=h;}
    const c=frame.getContext('2d');
    c.clearRect(0,0,w,h);
    c.save();
    c.imageSmoothingEnabled=false;
    const stamp=(x,y)=>name==='sophia-think' ? c.drawImage(art[name],x,y,w,h) :
      c.drawImage(art[name],col*w,row*h,w,h,x,y,w,h);
    stamp(-3,0);stamp(3,0);stamp(0,-3);stamp(0,3);
    c.globalCompositeOperation='source-in';
    c.fillStyle='#7dffff';
    c.fillRect(0,0,w,h);
    c.globalCompositeOperation='source-over';
    c.globalAlpha=.62;
    stamp(0,0);
    c.restore();
    rival.frameKey=key;
  }
  return rival.frame;
}
// Both runners use the same floor. A horizontal offset keeps a tie visible.
// Nothing drawn here is fed back to hit tests or to the random layout stream.
export function drawGhost(ctx,art,rival,s,view,status) {
  const {unit,width,stepX,heroX,floorY,pixel}=view;
  const end=s.time>=rival.seconds;
  const g=sampleGhost(rival.trace,Math.min(s.time,rival.seconds));
  // A submerged player can only see another swimmer, never a runner on land.
  const underwater=Boolean(s.sea?.wet);
  const hidden=underwater && !(rival.runner.surf && g.wet);
  if (status.hidden!==hidden) status.hidden=hidden;
  if (hidden) return;
  const delta=s.meters-(end?rival.meters:g.meters);
  const gap=Math.round(Math.abs(delta));
  const text=(end?(rival.course.target===rival.meters?'对手完赛':'对手止步'):'幽灵 · '+rival.runner.name)
    +'  '+(gap?(delta>0?'我领先 ':'我落后 ')+gap+' m':'并肩');
  if (status.textContent!==text) status.textContent=text;
  if (s.sea && !underwater && rival.runner.surf && (g.wet || g.transition)) {
    return drawSurfaceGhost(ctx,art,rival,view,s,g,delta,end);
  }
  const rawX=heroX-delta/metersPerUnit*stepX+unit*.55;
  const x=clamp(rawX,unit*.38,width-unit*.38);
  const edge=x!==rawX;
  const y=floorY-unit*(end?0:g.air);
  const body=(rival.runner.power?view.powerScale:1)*unit;
  const hit=end ? rival.lastHit : g.fallKind;
  if (hit && (end || g.fall)) {
    const at=end?rival.seconds:g.fall[0];
    return drawGhostFall(ctx,art,rival,view,rawX,body,hit,at,s.time-at,end);
  }
  const z=body/160;
  const t=Math.min(s.time,rival.seconds);
  let name=rival.runner.prefix+'jogger', w=192,h=176;
  // Drive the stride from recorded travel, including the post-fall slowdown.
  let col=end || g.thinking ? 0 : Math.floor(g.meters/metersPerUnit*4.35)%8;
  if (!end && g.air>0 && g.moveIndex>=0) {
    const hold=rival.trace.moves[g.moveIndex][1];
    col=g.moveAge<.32?8:g.moveAge<.55+hold?9:10;
  }
  let row=0;
  if (end && rival.meters!==rival.course.target) {
    row=3;
    col=Math.min(5,Math.floor((s.time-rival.seconds)*8.5));
  } else if (g.wet && rival.runner.surf && art['surf-swim']) {
    name='surf-swim';w=256;col=Math.floor(t*8)%8;
  } else if (g.punch && art['power-punch']) {
    name='power-punch';w=256;h=240;
    col=Math.min(5,Math.floor(g.moveAge/.046));
    row=g.moveIndex%2;
  } else if (g.hovering && art['flight-flight']) {
    name='flight-flight';w=256;col=Math.floor(t*9)%4;
  } else if (g.thinking && art['sophia-think']) {
    name='sophia-think';col=0;
  }
  const frame=ghostFrame(rival,art,name,col,w,h,row);
  ctx.save();
  if (!g.wet && !g.pit) {
    const half=body*(.35-.08*g.air);
    ctx.fillStyle='#31567794';
    ctx.fillRect(Math.round(x-half),Math.round(floorY+pixel),Math.round(half*2),4*pixel);
    ctx.fillStyle='#94faff94';
    ctx.fillRect(Math.round(x-half*.8),Math.round(floorY+pixel),Math.round(half*1.6),pixel);
  }
  ctx.translate(Math.round(x),Math.round(y));
  ctx.globalAlpha=end||g.transition ? .36 : .68;
  const height=Math.round(h*z), span=Math.round(height*w/h);
  ctx.drawImage(frame,Math.round(-span/2),Math.round(-height*(h-8)/h+pixel*2),span,height);
  ctx.globalAlpha=.93;
  ctx.translate(0,-height-9*z);
  if (edge) ctx.rotate(rawX<x?Math.PI/2:-Math.PI/2);
  for (let i=0;i<3;i++) {
    ctx.fillStyle=i===0?'#1d295c':'#8bffff';
    ctx.fillRect((-10+i*2)*z,(i*4-2)*z,(20-i*4)*z,4*z);
  }
  ctx.restore();
}

// In the beach camera the recorded dive is seen from shore. Keep the swimmer
// between the horizon (0.573 of floorY) and the moving surf (0.865).
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,p)=>a+(b-a)*p;
function drawSurfaceGhost(ctx,art,rival,view,s,g,delta,end) {
  const {unit,width,heroX,stepX,floorY,pixel,reduceMotion}=view;
  const t=Math.min(s.time,rival.seconds);
  const [start,finish,kind]=g.tide;
  const entering=kind===2, duration=finish-start, elapsed=t-start;
  const phase=clamp(elapsed/duration);
  const p=entering ? clamp(phase/.67) : clamp((phase-.16)/.79);
  const depth=entering?p:1-p;
  // During a wave the recording stands still while the shore runner keeps
  // moving. Take off from the last road position, land at the current one.
  const gap=delta-(entering?s.velocity*metersPerUnit*elapsed:0);
  const raw=heroX-gap/metersPerUnit*stepX+unit*.55;
  const landX=clamp(raw,unit*.38,width-unit*.38);
  const waterX=width*(.54-clamp(delta/600,-.21,.19));
  const x=mix(landX,waterX,depth);
  const size=unit;
  const clock=reduceMotion?t*.35:t;
  const surfaceY=floorY*.748+unit*.025*Math.sin(clock*4.3);
  const leap=4*p*(1-p)*unit*(reduceMotion ? .24 : .73);
  const y=mix(floorY-unit*.5+pixel*2,surfaceY-size*.094,depth)-leap;
  const stroke=depth>.71;
  const col=stroke ? Math.floor(t*9)%8 : p<.28?8:p<.63?9:10;
  const frame=ghostFrame(rival,art,stroke?'surf-swim':'surf-jogger',col,stroke?256:192,176);
  const z=size/160, w=Math.round(frame.width*z), h=Math.round(176*z);
  const left=Math.round(x-w/2), top=Math.round(y-h/2);
  const impact=(phase-(entering ? .61 : .11))*duration;
  const burst=impact>=0 && impact<.73 ? Math.sin(Math.PI*impact/.73) : 0;
  const foam=Math.max(burst,clamp((depth-.82)/.18));
  ctx.save();
  if (foam) {
    ctx.fillStyle='#026c9bb3';
    ctx.fillRect(waterX-size*.84,surfaceY-2*pixel,size*1.64,4*pixel);
  }
  ctx.globalAlpha=end ? .35 : .82;
  if (stroke) {
    // Clip at the chest, leaving a faint refracted silhouette below the foam.
    const visible=clamp(Math.round(surfaceY)-top,1,h);
    const cut=frame.height*visible/h;
    ctx.drawImage(frame,0,0,frame.width,cut,left,top,w,visible);
    if (visible<h) {
      ctx.globalAlpha=.13;
      ctx.drawImage(frame,0,cut,frame.width,frame.height-cut,left-2,top+visible,w,h-visible);
    }
  } else ctx.drawImage(frame,left,top,w,h);
  if (foam) drawWake(ctx,waterX,surfaceY,unit,clock,foam,burst,reduceMotion);
  ctx.restore();
}

// A short, broken white crest, trailing foam and ballistic spray at both
// contacts with the water. All animation follows the pausable run clock.
function drawWake(ctx,x,y,size,t,foam,burst,reduced) {
  ctx.translate(Math.round(x),Math.round(y));
  const u=size/64;
  const dot=(a,b,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(a*u),Math.round(b*u),Math.max(1,Math.ceil(w*u)),Math.max(1,Math.ceil(h*u)));
  };
  ctx.globalAlpha=foam;
  for (let j=-31;j<=25;j++) {
    const k=j*2, wave=t*10+j*.66;
    const crest=(1-Math.abs(j)/32)*(2+1.4*Math.sin(wave)+1.5*Math.cos(wave*.6));
    const h=Math.max(0,crest)+burst*Math.max(0,11-Math.abs(Math.abs(k)-39));
    dot(k,-h,2,h+4,'#068ac3');
    dot(k,-h,2,h+2,'#45e4ec');
    if (j%4 || Math.sin(wave)>.1) dot(k,-h-1,2,2,'#f2ffff');
    if (j%3===0) dot(k-5,5+Math.sin(wave),3,1,'#cbfffb');
  }
  for (let j=0;j<(reduced?9:31);j++) {
    const phase=(t*(1.3+j%5*.14)+j*.687)%1;
    const dir=j%2?1:-1;
    const reach=dir*(23+j%14+phase*(10+15*burst))-phase*8;
    const rise=4*phase*(1-phase)*(4+j%7+burst*(8+j%17));
    dot(reach,-rise-1,1+j%3,1+j%3,j%3?'#ffffff':'#91ffff');
  }
}

// Reuse the original falling, seated and recoil poses. Only clip the sprite
// below the road on a fall. The recovery pose has the normal body scale.
function drawGhostFall(ctx,art,rival,view,rawX,body,hit,at,age,terminal) {
  const {floorY,width,unit,pixel,shoreRows,sinkTime,respawnAt,reduceMotion,panStart,stopTime}=view;
  const runner=rival.runner, well=hit==='well', spike=hit==='spike';
  const k=body/160, w=Math.round(192*k), h=Math.round(176*k);
  const air=sampleGhost(rival.trace,Math.max(0,at-1/120)).air;
  const seatedAt=well?respawnAt:spike ? .53 : .57;
  // Set the runner down on the far side of the opening, as on the live track.
  const pan=clamp((age-panStart)/(stopTime-panStart));
  const offset=well && age>=seatedAt ? 1.16*unit*(1-pan*pan*(3-2*pan)) : 0;
  const x=clamp(rawX+offset,unit*.38,width-unit*.38);
  ctx.save();
  ctx.translate(Math.round(x),floorY);
  ctx.globalAlpha=terminal ? .48 : .76;
  if (well && age<respawnAt) {
    // A cyan ripple marks the replay's impact, without placing a second hazard.
    ctx.fillStyle='#49e2ff';
    ctx.fillRect(-body*.32,0,body*.64,2*pixel);
    if (age<sinkTime) {
      const phase=age/sinkTime;
      const frame=runner.tokyo?ghostFrame(rival,art,'bao-fall',0,192,176):
        ghostFrame(rival,art,runner.prefix+'jogger',1,192,176,3);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w,-h*3,2*w,h*3+pixel);
      ctx.clip();
      const drop=(1.22+air)*phase*phase-air;
      ctx.drawImage(frame,-w/2,-168*k+body*drop,w,h);
      ctx.restore();
    }
  } else if (!well && age<seatedAt) {
    const phase=age/seatedAt;
    const frame=ghostFrame(rival,art,runner.prefix+'jogger',9,192,176,2);
    ctx.save();
    ctx.translate(0,-body*(.5+air*(1-phase)+3.6*phase*(1-phase)));
    if (!reduceMotion) ctx.rotate(-.54*Math.sin(phase*Math.PI));
    ctx.drawImage(frame,-w/2,-h/2,w,h);
    ctx.restore();
  } else if (!terminal || !well) {
    const sheet=spike ? (runner.surf?'surf-cry':'shore-hurt') :
      runner.surf?'surf-sit':runner.power?'shore-hurt':runner.prefix+'cry';
    const row=sheet==='shore-hurt'?shoreRows.indexOf(runner.id):0;
    const seated=age-seatedAt;
    const frame=ghostFrame(rival,art,sheet,Math.floor(seated*6)%4,192,176,row);
    const rise=well?body*.12*clamp(1-seated/.16):0;
    ctx.fillStyle='#38517294';
    ctx.fillRect(-body*.4,pixel,body*.8,pixel*4);
    ctx.drawImage(frame,-w/2,-168*k+pixel*2-rise,w,h);
    if (seated<.38 && !reduceMotion) {
      ctx.fillStyle='#acffff';
      for (let i=0;i<7;i++) {
        const a=i/7*Math.PI*2, r=body*(.4+.66*seated);
        ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r-body*.42,2*pixel,2*pixel);
      }
    }
  }
  if (well && runner.tokyo && age<stopTime) {
    const fly=clamp(age/.79), comeBack=clamp((age-1.67)/.28);
    ctx.translate(body*.62*fly*(1-comeBack)+(age<seatedAt?1.16*unit*fly:0),-body*(.1+.8*comeBack+(1-fly)*(.74+air+fly*2.25)));
    if (!reduceMotion) ctx.rotate(Math.PI*2*fly);
    ctx.drawImage(art['bao-hat'],-96*k,-30*k,w,h);
  }
  ctx.restore();
}
