import {selfKind} from './self-runner.js?v=night101';
import {signature,spinHalo,grabElapsed,impact} from './snow-effects.js?v=night95';
import {drawBoarder} from './boarder-art.js?v=night97';
import {edgeFraction,edgePoints,railApproach,crossBoard,onEdge,atTopSpeed,trickTier,glowDuration,lateWindow,fallTime} from './snowboard.js?v=night92';
import {runningLine} from './lane.js?v=night71';
import {courseRandom} from './race.js?v=night123';

// Snow boxes and two types of rail. The dark top edge is the contact line.
const trims=[['#ed4864','#982f60'],['#ed772b','#993343'],['#7957dc','#473793'],['#179dad','#21518b']];
export function drawRail(c,x,y,w,h,u,kind,active,perfect=false,step=u) {
  const [paint,shade]=trims[kind],ink='#232044',r=Math.max(1,Math.round(u*.022));
  const box=(a,b,d,e,f)=>{c.fillStyle=f;c.fillRect(Math.round(a),Math.round(b),Math.round(d),Math.round(e));};
  c.save();c.translate(Math.round(x),Math.round(y));
  box(-2*r,h-r,w+7*r,3*r,'#638ad571');
  if (kind%2) {
    const posts=Math.max(2,Math.round(w/u)+1);
    for (let i=0;i<posts;i++) {
      const dx=4*r+(w-8*r)*i/(posts-1);
      box(dx-2*r,2*r,4*r,h-r,ink);
      box(dx-r,2*r,2*r,h-3*r,paint);
      box(dx-4*r,h-1.5*r,8*r,2*r,ink);
    }
  } else {
    box(0,0,w,h,ink);
    box(r,2*r,w-2*r,h-3*r,shade);
    box(r,2*r,w-2*r,h-5*r,paint);
    for(let i=9*r;i<w-7*r;i+=11*r) {
      box(i,3*r,r,h-4*r,shade);
      box(i+2*r,5*r,r,r,'#fff4bb');
    }
  }
  // Wide screens spread the rails out more than the rider. Give the
  // coping a bevelled lead-in so the nose still touches its top edge.
  const cap=Math.max(0,Math.round((step-u)*.62));
  box(-cap-r,0,w+cap+2*r,3*r,ink);
  box(-cap*.5-r,3*r,w+cap*.5+2*r,2*r,ink);
  box(-cap,r,w+cap,r,active?'#fff67c':'#f5ffff');
  box(-cap*.5,2*r,w+cap*.5,2*r,active?'#25edc8':paint);
  // The hazard tape and lift-off arrow mark the last section even before landing.
  const lip=w*edgeFraction;
  box(w-lip,0,lip,5*r,perfect?'#087378':ink);
  for (let i=w-lip+3*r;i<w-2*r;i+=5*r)
    for (let j=0;j<3;j++) box(i-j*r,r+j*r,2*r,r,perfect?'#9cfff1':'#ffe67d');
  const arrow=(color,d)=>{
    c.fillStyle=color;c.beginPath();
    c.moveTo(0,-6-d);c.lineTo(6+d,0);c.lineTo(3+d,0);
    c.lineTo(3+d,4+d);c.lineTo(-3-d,4+d);
    c.lineTo(-3-d,0);c.lineTo(-6-d,0);c.closePath();c.fill();
  };
  c.translate(w-lip*.5,-7*r);
  c.scale(r*.85,r*.85);arrow(ink,1.6);arrow(perfect?'#ffffff':active?'#89fff1':'#ffda54',0);
  c.restore();
}

// A reflection stays on the lip while the rider takes the gold edge away.
function lipLight(c,y,span,u,light,still) {
  const lip=span*edgeFraction,age=1-light;
  c.save();
  c.globalAlpha=light;
  c.translate(span,y);
  for(const [width,color] of [[.24,'#ff9a2538'],[.14,'#ffbf2766'],[.065,'#ffcd1b'],[.028,'#fffdd7']]) {
    c.fillStyle=color;
    c.fillRect(-lip-u*width/2,-u*width/2,lip+u*width,u*width);
  }
  if (!still) for(let i=0;i<7;i++){
    const dx=-lip*(i+.5)/7+age*u*(i%2?.18:-.12);
    const dy=-u*(.07+age*(.32+(i%3)*.21)),r=u*(i%3?.022:.041);
    c.fillStyle=i%2?'#ffe147':'#fffbc2';
    c.fillRect(dx-r,dy-r*.35,2*r,.7*r);
    c.fillRect(dx-r*.35,dy-r,.7*r,r*2);
  }
  c.restore();
}

function bonus(c,x,y,u,points,age,still) {
  c.save();
  const size=Math.round(Math.max(19,Math.min(39,u*.265)));
  c.textAlign='left';c.textBaseline='middle';c.font=size+'px Arcade, sans-serif';
  c.translate(Math.round(x+1.01*u),Math.round(y-u*(.53+(still?0:.19*age))));
  c.globalAlpha=Math.min(1,(1-age)*4);
  c.lineWidth=Math.max(4,size*.23);c.lineJoin='round';
  const edge=points===edgePoints;
  const label='+'+points+(edge?' 分':'');
  c.strokeStyle='#21183c';c.strokeText(label,0,0);
  c.fillStyle=edge?'#adfff5':'#fff16b';c.fillText(label,0,0);
  c.restore();
}

const lines={
  bag:['轻一点…','飞起来啦！','跟上拍子！','别眨眼！','谢幕！'],
  heli:['两翼展开！','拉升！','俯冲！','稳住机身！','好，收！']
};
const boasts=['这招帅吧？','拍到了吗？','这张发我！','看我这腰！','倒着也帅！'];

function riderMotion(s,line,u,x,reduced) {
  const b=s.board;
  const pose=b.down?b.headplant?'headplant':b.faceplant?'faceplant':'sit':s.leap>=0?'air':b.railEnd?'rail':'ride';
  let y=line-s.air*u;
  // Follow the forward flop just far enough to keep the tail on narrow screens.
  // Only move the artwork, shadow and caption. The rail stays where he left it.
  if (pose==='faceplant') {
    const age=fallTime(b)-b.down;
    const drop=Math.min(1,age/.31);
    const skid=Math.max(0,Math.min(1,(age-.30)/.19)),rise=Math.min(1,b.down/.78);
    if (!reduced && drop<1) {
      const rail=b.rails.find(r=>r.x===b.railFrom);
      y-=(rail?.height||0)*u*(1-drop*drop);
    }
    // Keep the helmet planted as the hips and tail carry forward.
    const slide=.12*drop+.30*skid*skid*(3-2*skid);
    x+=u*(reduced?.42:slide*rise*rise*(3-2*rise));
  }
  const trick=b.turns===3 && b.glow>glowDuration-.32?b.trick:0;
  const age=b.diving?Math.min(1,(s.leap-.38)/.37):trick?glowDuration-b.glow:fallTime(b)-b.down;
  const cross=b.railEnd?crossBoard(s.distance-b.railFrom):pose!=='air'?0:b.launch && s.leap<.18?1-s.leap/.18:railApproach(s);
  const slide=cross*cross*(3-2*cross);
  return {pose,x,y,trick,age,slide};
}

export function drawPark(c,head,s,w,floor,u,x,step,t,mode,reduced,speech,profile,ghost) {
  const home=mode==='ready';
  const line=runningLine(floor,u), b=s.board;
  const gold=Math.min(1,Math.max(0,(b.edgeFlash-.38)/.34));
  const fast=atTopSpeed(s);
  const tier=trickTier(b.chain);
  const elapsed=grabElapsed(b);
  if (home) drawRail(c,.48*w,line-.34*u,.43*w,.34*u,u,0,false);
  else for (const rail of b.rails) {
    const left=x+(rail.x-s.distance)*step, span=rail.width*step;
    if (left>w+u*.1 || left+span<-u*.1) continue;
    const h=rail.height*u;
    // A knocked-over box folds into the snow so it cannot hit twice.
    const scale=!rail.hit?1:b.diving?Math.min(1,s.air/rail.height)
      :b.faceplant?0:Math.max(0,(b.down-.51)/.39);
    if (!scale) continue;
    c.save();
    c.translate(left,line);
    c.scale(1,scale);
    const active=b.railEnd===rail.x+rail.width;
    drawRail(c,0,-h,span,h,u,rail.kind,active,active && onEdge(s),step);
    if (gold && rail.x===b.railFrom) lipLight(c,-h,span,u,gold,reduced);
    c.restore();
  }
  if (!home && ghost) {
    const delta=(ghost.distance-s.distance)*step;
    // Stagger matching lines smoothly. A half-tick lead must never swap sides.
    const gx=x+delta+.46*u*Math.max(0,1-Math.abs(delta)/u);
    if (gx>-u && gx<w+u) {
      const g=riderMotion(ghost,line,u,gx,reduced);
      c.save();
      // Gaps respond to each rider's own speed. Give a separated rail
      // a faint contact edge, never another playable obstacle or trail.
      if (ghost.board.railEnd && !b.rails.some(r=>!r.hit && Math.abs(r.height-ghost.air)<.01 &&
        gx>=x+(r.x-s.distance)*step && gx<=x+(r.x+r.width-s.distance)*step)) {
        c.fillStyle='#26397775';
        c.fillRect(gx-.4*u,g.y,.8*u,3);
        c.fillStyle='#abfcffac';
        c.fillRect(gx-.4*u,g.y,.8*u,1);
      }
      c.globalAlpha=.48;
      drawBoarder(c,head,g.x,g.y,u,ghost.time,{...g,air:ghost.air,turns:ghost.board.turns,
        diving:ghost.board.diving,kind:selfKind(ghost.runner.id),ghost:true,reduced});
      c.restore();
    }
  }
  const motion=riderMotion(s,line,u,x,reduced);
  const {pose,trick,slide,y}=motion;
  x=motion.x;
  c.save();
  c.fillStyle='#2c418655';c.beginPath();
  c.ellipse(x,b.railEnd?y:line,u*(.5-.14*s.air),u*.045,0,0,Math.PI*2);c.fill();c.restore();
  const kind=profile?.kind,ice=kind==='bag',steel=kind==='heli';
  const cue=b.cue && s.input!=null && !b.armed;
  if (cue) {
    c.save();
    c.translate(x,y-u*.53);
    c.lineWidth=Math.max(3,u*.052);
    c.strokeStyle=ice?'#373377':steel?'#201e35':'#683411';c.beginPath();c.arc(0,0,u*.62,0,Math.PI*2);c.stroke();
    c.strokeStyle=ice?'#baffff':steel?'#ff8e42':'#ffe644';c.beginPath();
    c.arc(0,0,u*.62,-Math.PI/2,Math.PI*(1.5-2*(b.wait||0)/lateWindow));c.stroke();
    c.restore();
  }
  const encore=b.chain>15;
  if (b.glow>0 && !encore && !(ice && tier===5)) {
    if (ice || steel) signature(c,x,y,u,kind,tier,elapsed,reduced,b.chain);
    else spinHalo(c,x,y,u,b.glow/glowDuration,tier,reduced,elapsed);
  }
  const trail=mode==='running' && fast && !reduced && !b.diving && !b.down;
  const spot=ice && b.chain>=10?(b.chain===10&&!reduced?Math.min(1,elapsed/.64):1):0;
  // The fifteenth pose starts in white. Change only the costume as the
  // two swans leave the shoulders; rank and score already belong to SSS.
  const outfit=ice && b.chain===15 && !reduced && elapsed<.55-1e-8?13:b.chain;
  const options={...motion,...profile,spot,stage:b.stage||0,chain:outfit,trail,gold:fast?1:gold,air:s.air,turns:b.turns,diving:b.diving,boost:s.velocity>2.63,reduced};
  // Float into the extension or recoil once, without changing collisions.
  const accent=trick && !reduced && !encore;
  const lift=accent && ice?Math.sin(Math.PI*Math.min(1,elapsed/.42)):0;
  const kick=accent && !ice?impact(elapsed):0;
  const dip=ice?-.043*lift:steel?.042*kick:.023*kick;
  drawBoarder(c,head,x-(steel?.052*u*kick:0),y+Math.round(u*dip),u,t,options,tier===5 && !ice,elapsed);
  if (home) return;
  const posed=b.glow>0 && b.turns===3 && !b.diving;
  if (b.glow>0 && b.lastAward && elapsed<.60) bonus(c,x,y,u,b.lastAward,elapsed/.60,reduced);
  else if (b.edgeFlash>.40 && b.perfects>(b.legacy?.perfects||0))
    bonus(c,x,y,u,edgePoints,(.9-b.edgeFlash)/.50,reduced);
  let label='';
  if (b.down) label=b.headplant?'谁关的灯？':b.faceplant?'这段别发！':'哎哟，我的屁股！';
  else if (onEdge(s)) label='跳！';
  else if (b.railEnd) label=b.railEnd-s.distance<.5*s.velocity?'准备跳！':'稳住！';
  else if (b.diving) label='完了！';
  else if (cue) label='松手！';
  else if (posed) label=(lines[kind]||boasts)[b.trick-1];
  else if (b.turns>=1) label=b.turns>=2 && s.input!=null?'准备松手':Math.floor(b.turns)*360+'°';
  else if (b.edgeFlash>0) label='刚刚好！';
  else if (!s.jumps && t<3) label='轻点跳，长按转圈';
  if (label) {
    const top=y-u*(posed?1.43:b.down&&!b.headplant?.95:1.26);
    const side=top<82 && !b.down;
    speech(label,x+u*(side?1.26:.12),side?y-u:top,b.down||b.diving?'pain':b.railEnd||cue?'greeting':'note');
  }
}

// This is a separate character, not the wave that unlocks Nezha's companion.
// Use a private seed and defer the walk if another clickable guest is on screen.
export function christmasVisit(s,round,busy) {
  const roll={layoutRng:((s.course.duel?.seed||0)^Math.imul(round,0x528f372d))>>>0};
  if (courseRandom(roll)<.5) s.boardGuest={at:round*30+(busy?11:0)};
}
export function drawBoardGuest(c,head,s,w,floor,u,speech) {
  const v=s.boardGuest,age=s.time-v.at;
  if (age<0 || age>=7 || !head) return;
  const k=u*.91, line=runningLine(floor,u)-.18*u;
  const x=w*(.73-.032*age)+(w*.27+k)*Math.max(0,1-age)**2-(w*.55+k)*Math.max(0,(age-5.4)/1.6)**2;
  c.save();
  c.fillStyle='#24224c55';c.fillRect(x-k*.36,line-k*.025,k*.74,k*.06);
  drawBoarder(c,head,x,line,k,age,{pose:'carry'});
  c.restore();
  const center=s.reverse?w-x:x;
  const bubble=age>.48 && age<5.9 && speech(v.claimed?'子葳已解锁！':'点我去滑雪！',x,line-1.22*k,'greeting');
  return {bubble,body:{x:center-.72*k,y:line-1.14*k,w:1.44*k,h:1.2*k}};
}
