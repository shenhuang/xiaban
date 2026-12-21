import {drawBoarder} from './boarder-art.js?v=night85';
import {edgeFraction,edgePoints,railApproach,crossBoard,onEdge,trickPoints,trickTier,glowDuration,lateWindow,fallTime} from './snowboard.js?v=night86';
import {runningLine} from './lane.js?v=night71';
import {courseRandom} from './race.js?v=night74';

// Snow boxes and two types of rail. The dark top edge is the contact line.
const trims=[['#ed4864','#982f60'],['#ed772b','#993343'],['#7957dc','#473793'],['#179dad','#21518b']];
function feature(c,x,y,w,h,u,kind,active,perfect=false,step=u) {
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

// Keep the original gold ring inside each larger burst. A second grab
// adds an icy outer orbit, then a third lights up the tips of a sunburst.
function spinHalo(c,x,y,u,left,still,tier) {
  const age=1-left/glowDuration;
  const step=Math.max(1,Math.round(u/46));
  const p=still?.42:1-(1-age)**3;
  const radius=(.61+.15*p)*u;
  const strength=still?.86:Math.min(1,(1-age)*2.35);
  c.save();
  c.translate(Math.round(x),Math.round(y-u*.53));
  c.globalAlpha=strength;
  const light=c.createRadialGradient(0,0,0,0,0,radius*1.27);
  light.addColorStop(0,'#fffce4');light.addColorStop(.47,'#ffe961');
  light.addColorStop(.7,'#ffb21e99');light.addColorStop(1,'#ff932200');
  c.fillStyle=light;
  c.fillRect(-1.3*radius,-1.3*radius,2.6*radius,2.6*radius);
  c.scale(step,step);
  const r=radius/step;
  const box=(x,y,w,h,color)=>{
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  };
  // Step along a rounded pixel circle so the arc thickness doesn't vary
  // with the viewport or angle. Leave a gap at the top for the score.
  const turn=Math.PI*2;
  if (tier>=2) {
    const hot=tier===3,outer=r*(1.21+p*.06),arc=hot?'#fa3658':'#355fff';
    const core=hot?'#ffdf52':'#65ffff';
    for (let i=0;i<144;i++) {
      if (i%24>=17 || Math.abs(i-108)<9) continue;
      const a=turn*i/144+.22-.45*p;
      const dx=Math.cos(a)*outer,dy=Math.sin(a)*outer;
      box(dx-1,dy-1,4,4,arc);
      box(dx,dy,2,2,core);
    }
    for (let i=0;i<12;i++) {
      if (i===9) continue;
      const a=turn*i/12+.08-.16*p;
      const length=hot?r*(.51+.34*p):r*.17;
      const n=Math.round(length*(i%2?.63:1));
      for (let j=0;j<n;j++) {
        const dist=outer-2+j;
        const k=1+Math.floor((hot?3:2)*(1-j/n));
        const dx=dist*Math.cos(a),dy=dist*Math.sin(a);
        box(dx-k,dy-k,k*2+1,k*2+1,arc);
        box(dx-k+1,dy-k+1,k*2-1,k*2-1,core);
      }
      if (hot) {
        const d=outer+n+3+4*p;
        box(d*Math.cos(a)-1,d*Math.sin(a)-1,3,3,'#fffecc');
      }
    }
  }
  for (let i=0;i<160;i++) {
    if (i%20>14 || Math.abs(i-120)<9) continue;
    const a=i*turn/160+p*.13;
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    box(dx-1,dy-1,3,3,'#ffa62f');
  }
  for (let i=0;i<160;i++) {
    if (i%20>14 || Math.abs(i-120)<9) continue;
    const a=i*turn/160+p*.13;
    box(Math.cos(a)*r-.5,Math.sin(a)*r-.5,2,2,'#fffcca');
  }
  for (let i=0;i<12;i++) {
    if (i===9) continue;
    const a=i*turn/12-.11+.23*p,reach=r*(i%2?1.16:.86)+2*p;
    const dx=Math.round(reach*Math.cos(a)),dy=Math.round(reach*Math.sin(a));
    const k=i%3?2:3;
    box(dx-k-1,dy-1,2*k+3,3,'#ed871a');
    box(dx-1,dy-k-1,3,2*k+3,'#ed871a');
    box(dx-k,dy,2*k+1,1,'#fff493');
    box(dx,dy-k,1,2*k+1,'#fff493');
    box(dx-1,dy-1,3,3,'#fffde6');
  }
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

// The rider's line stays conversational. Put points beside him so the
// timing cues, speech and pose never compete for the same bubble.
const boasts=['这招帅吧？','拍到了吗？','这张发我！','看我这腰！','倒着也帅！'];
function award(c,x,y,u,points,chain,age,still) {
  const font=Math.round(Math.max(19,Math.min(38,u*.26)));
  c.save();
  c.translate(Math.round(x+u*(chain?1.09:.81)),Math.round(y-u*(.66+(still?0:age*.3))));
  c.globalAlpha=Math.min(1,(1-age)*5);
  c.textAlign='left';c.textBaseline='middle';
  c.font=font+'px Arcade, sans-serif';
  c.lineWidth=Math.max(4,font*.22);c.lineJoin='round';
  const text='+'+points;
  c.strokeStyle='#221437';
  c.strokeText(text,0,0);
  c.fillStyle=chain===2?'#7effff':chain>=3?'#ffae71':'#fff16e';
  c.fillText(text,0,0);
  c.restore();
}

export function drawPark(c,head,s,w,floor,u,x,step,t,home,reduced,speech) {
  const line=runningLine(floor,u), b=s.board;
  const gold=Math.min(1,Math.max(0,(b.edgeFlash-.38)/.34));
  if (home) feature(c,.48*w,line-.34*u,.43*w,.34*u,u,0,false);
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
    feature(c,0,-h,span,h,u,rail.kind,active,active && onEdge(s),step);
    if (gold && rail.x===b.railFrom) lipLight(c,-h,span,u,gold,reduced);
    c.restore();
  }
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
  c.save();
  c.fillStyle='#2c418655';c.beginPath();
  c.ellipse(x,b.railEnd?y:line,u*(.5-.14*s.air),u*.045,0,0,Math.PI*2);c.fill();c.restore();
  const cue=b.cue && s.input!=null && !b.armed;
  if (cue) {
    c.save();
    c.translate(x,y-u*.53);
    c.lineWidth=Math.max(3,u*.052);
    c.strokeStyle='#683411';c.beginPath();c.arc(0,0,u*.62,0,Math.PI*2);c.stroke();
    c.strokeStyle='#ffe644';c.beginPath();
    c.arc(0,0,u*.62,-Math.PI/2,Math.PI*(1.5-2*(b.wait||0)/lateWindow));c.stroke();
    c.restore();
  }
  if (b.glow>0) spinHalo(c,x,y,u,b.glow,reduced,trickTier(b.chain));
  const trick=b.turns===3 && b.glow>glowDuration-.32?b.trick:0;
  const age=b.diving?Math.min(1,(s.leap-.38)/.37):trick?glowDuration-b.glow:fallTime(b)-b.down;
  const cross=b.railEnd?crossBoard(s.distance-b.railFrom):pose!=='air'?0:b.launch && s.leap<.18?1-s.leap/.18:railApproach(s);
  const slide=cross*cross*(3-2*cross);
  drawBoarder(c,head,x,y,u,t,{pose,trick,slide,gold,air:s.air,turns:b.turns,age,diving:b.diving,boost:s.velocity>2.63,reduced});
  if (home) return;
  const posed=b.glow>0 && b.turns===3 && !b.diving;
  if (posed && b.chain) award(c,x,y,u,trickPoints(b.chain),b.chain,1-b.glow/glowDuration,reduced);
  else if (b.edgeFlash>0 && b.perfects>(b.legacy?.perfects||0))
    award(c,x,y,u,edgePoints,0,1-b.edgeFlash/.9,reduced);
  let label='';
  if (b.down) label=b.headplant?'谁关的灯？':b.faceplant?'这段别发！':'哎哟，我的屁股！';
  else if (onEdge(s)) label='跳！';
  else if (b.railEnd) label=b.railEnd-s.distance<.5*s.velocity?'准备跳！':'稳住！';
  else if (b.diving) label='完了！';
  else if (cue) label='松手！';
  else if (posed) label=boasts[b.trick-1];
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
