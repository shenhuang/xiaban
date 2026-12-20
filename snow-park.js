import {drawBoarder} from './boarder-art.js?v=night74';
import {runningLine} from './lane.js?v=night71';
import {courseRandom} from './race.js?v=night74';

// Snow boxes and two types of rail. The dark top edge is the contact line.
const trims=[['#ed4864','#982f60'],['#ed772b','#993343'],['#7957dc','#473793'],['#179dad','#21518b']];
function feature(c,x,y,w,h,u,kind,active) {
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
  box(-r,0,w+2*r,5*r,ink);
  box(0,r,w,r,active?'#fff67c':'#f5ffff');
  box(0,2*r,w,2*r,active?'#25edc8':paint);
  // The hazard tape and lift-off arrow mark the last section even before landing.
  const lip=Math.min(w*.28,u*.56);
  box(w-lip,0,lip,5*r,ink);
  for (let i=w-lip+3*r;i<w-2*r;i+=5*r)
    for (let j=0;j<3;j++) box(i-j*r,r+j*r,2*r,r,'#ffe67d');
  const arrow=(color,d)=>{
    c.fillStyle=color;c.beginPath();
    c.moveTo(0,-6-d);c.lineTo(6+d,0);c.lineTo(3+d,0);
    c.lineTo(3+d,4+d);c.lineTo(-3-d,4+d);
    c.lineTo(-3-d,0);c.lineTo(-6-d,0);c.closePath();c.fill();
  };
  c.translate(w-lip*.5,-7*r);
  c.scale(r*.85,r*.85);arrow(ink,1.6);arrow(active?'#89fff1':'#ffda54',0);
  c.restore();
}

export function drawPark(c,head,s,w,floor,u,x,step,t,home,reduced,speech) {
  const line=runningLine(floor,u), b=s.board;
  if (home) feature(c,.48*w,line-.34*u,.43*w,.34*u,u,0,false);
  else for (const rail of b.rails) {
    const left=x+(rail.x-s.distance)*step, span=rail.width*step;
    if (left>w+u*.1 || left+span<-u*.1) continue;
    const h=rail.height*u;
    // A knocked-over box folds into the snow so it cannot hit twice.
    const scale=rail.hit?Math.max(0,(b.down-.51)/.39):1;
    if (!scale) continue;
    c.save();
    c.translate(left,line);
    c.scale(1,scale);
    feature(c,0,-h,span,h,u,rail.kind,b.railEnd===rail.x+rail.width);
    c.restore();
  }
  const pose=b.down?b.faceplant?'faceplant':'sit':s.leap>=0?'air':b.railEnd?'rail':'ride';
  const y=line-s.air*u;
  c.save();
  c.fillStyle='#2c418655';c.beginPath();
  c.ellipse(x,b.railEnd?y:line,u*(.5-.14*s.air),u*.045,0,0,Math.PI*2);c.fill();c.restore();
  drawBoarder(c,head,x,y,u,t,{pose,air:s.air,turns:b.turns,age:.9-b.down,boost:!!b.boost,reduced});
  if (home) return;
  let label='';
  if (b.down) label=b.label;
  else if (b.railEnd) label=(b.railEnd-s.distance<.5*s.velocity?'再跳！':'滑行 ')+'+'+(s.score-b.railStart);
  else if (b.turns>=1) label=Math.floor(b.turns)*360+'°';
  else if (b.fade>0) label=b.label;
  else if (!s.jumps && t<3) label='轻点跳，长按转圈';
  if (label) speech(label,x+u*.12,y-u*(b.down?.95:1.19),b.down?'pain':b.railEnd?'greeting':'note');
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
