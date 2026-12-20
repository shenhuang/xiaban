// The board and the two feet share one yaw transform. The torso, arms and
// helmet turn separately so the rider can spot the landing before the board.
import {drawSnowHall} from './snow-hall.js?v=night74';
import {runningLine} from './lane.js?v=night71';

const ink='#17142b', shell='#29293f', light='#565973';
const cloth='#dee2ec', shadow='#828da7', snow='#fffdf5', ice='#d3edff';
const tau=2*Math.PI;
const paths=new Map();
function path(d) {
  if (!paths.has(d)) paths.set(d,new Path2D(d));
  return paths.get(d);
}
function fill(c,color,d,rim=0) {
  const p=path(d);
  if (rim) {c.strokeStyle=ink;c.lineWidth=rim;c.stroke(p);}
  c.fillStyle=color;c.fill(p);
}
function line(c,color,width,...points) {
  c.beginPath();c.moveTo(points[0],points[1]);
  for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function disc(c,color,x,y,r) {
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
}

// The carried board faces out base-first. Wrap the red base over the raised
// nose so the same arrowhead is legible when the deck is nearly edge-on.
const deck='M-64 -7Q-64 -12.5 -58 -12.5Q0 -7.5 58 -12.5Q64 -12.5 64 -7V7Q64 12.5 58 12.5Q0 7.5 -58 12.5Q-64 12.5 -64 7Z';
function snowboard(c,base) {
  const black='#090913';
  fill(c,black,deck,4.5);
  c.save();c.clip(path(deck));
  fill(c,'#222333','M-64 -13H48L34 -7L-42 -8L-64 -6Z');
  fill(c,'#282533','M-61 -13H-53V13H-61Z');
  fill(c,'#514855','M-59 -13H-56V13H-59Z');
  line(c,'#868294',1.7,-61,-10,-56,-11,-28,-9,8,-9);
  line(c,'#612531',1.5,-60,11,-27,9,19,9,45,11);
  if (!base) {
    // Twin insert rows and a small red brush mark on the topsheet.
    c.fillStyle='#f1f0eb';
    for (const sign of [-1,1]) for (let i=0;i<4;i++) {
      const x=sign*(17+3.5*i)-.9;
      c.fillRect(x,-3,1.8,1.8);
      c.fillRect(x,1.2,1.8,1.8);
    }
    line(c,'#e12935',2.3,-52,5,-45,2,-47,6,-37,1);
    line(c,'#ff684a',1.5,-40,5,-35,3);
    line(c,'#93929a',1.4,-3,4,4,4);
  }
  fill(c,'#ed1422','M31 -14Q38 4 54 14H65V-14Z');
  fill(c,'#ff4330','M48 -14H64V14H54L48 9Z');
  fill(c,'#ff7443','M52 -14H59V14H52Z');
  fill(c,'#ff955d','M54 -14H57V14H54Z');
  fill(c,'#db0718','M61 -14H65V14H61Z');
  line(c,'#ffb07a',1.8,43,-10,58,-11,61,-10);
  fill(c,black,'M30 -8H40L36 -13H40L45 -8H48L44 -13H48L54 -6L48 1H44L48 -4H45L40 1H36L40 -4H30Z');
  c.restore();
}
// Match the other runners: an 80-pixel costume and a 160-pixel face.
// Draw the sticker between the back and front clothing layers at full size.
const w=152,h=108,ox=76,oy=96;
const frames=new Map();
let art,grid,layer,cachedHead;
function surface(width,height) {
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const c=canvas.getContext('2d');
  c.imageSmoothingEnabled=false;
  return c;
}
function stamp(c) {
  grid.clearRect(0,0,w,h);
  grid.drawImage(c.canvas,0,0,w,h);
  art.drawImage(grid.canvas,0,0,w*2,h*2);
  c.save();c.resetTransform();c.clearRect(0,0,w*3,h*3);c.restore();
}
function face(c,head) {
  stamp(c);
  const m=c.getTransform(),u=2/3;
  art.save();art.setTransform(m.a*u,m.b*u,m.c*u,m.d*u,m.e*u,m.f*u);
  art.rotate(-.58);art.drawImage(head,-28,-28,56,56);
  art.globalCompositeOperation='lighter';
  art.globalAlpha=.34;art.drawImage(head,-28,-28,56,56);
  art.restore();
}

function helmet(c,head,x,y,angle,lean) {
  const front=Math.cos(angle),side=Math.sin(angle);
  c.save();c.translate(x,y);c.rotate(lean);
  fill(c,shell,'M-25 -6L-21 -16L-9 -25H8L20 -16L25 -6V10L19 16H-19L-25 10Z',5);
  if (front>0 && head) {
    c.save();c.translate(12*side,0);c.scale(.44+.56*front,1);
    face(c,head);c.restore();
  } else {
    fill(c,shell,'M-24 -5H24L21 14L14 21H-14L-21 14Z',4);
    fill(c,'#424960','M-16 -5H23L20 12L14 17H-5L-16 10Z');
    line(c,'#7988a2',2,-11,17,11,17,18,11);
    line(c,ink,3,-11,10,-5,10);
    line(c,ink,3,0,10,6,10);
  }
  fill(c,'#242539','M-26 1L-26 -12L-20 -22L-12 -27L-6 -29H8L16 -26L23 -20L26 -11V1L20 -5L7 -8H-7L-20 -5Z',5);
  fill(c,'#454d64','M-23 -8L-19 -19L-10 -26H8L19 -20L8 -21L-3 -17L-7 -12Z');
  line(c,'#8792ae',2.5,-21,-15,-16,-22,-9,-26,2,-26);
  line(c,'#fff5dc',2,-16,-22,-11,-25);
  line(c,ink,2,5,-25,11,-23,14,-19);
  line(c,ink,2,14,-23,19,-20,21,-16);
  line(c,'#555c74',2,-22,-4,-13,-8,4,-10,16,-7,22,-4);
  // Keep the pale strap outside the lens. Two thin glints leave the eyes
  // and the prescription frames visible through the lightly smoked glass.
  const visible=front>-.38,middle=15*side,span=.27+.73*Math.max(0,front);
  for (const d of [-1,1]) {
    const end=visible?middle+18*d*span:0;
    line(c,ink,11,d*24,2,end,2);
    line(c,'#fffbef',7,d*25,2,end,2);
    if ((25*d-end)*d>5) {
      line(c,ink,2,d*24,4,d*22,0);
      line(c,ink,2,d*22,4,d*24,0);
    }
  }
  if (visible) {
    c.translate(middle,3);
    c.scale(span,1);
    const lens='M-22 -5L-18 -9L-9 -10H9L18 -9L22 -5V4L17 9H8L2 5H-2L-8 9H-17L-22 4Z';
    const p=path(lens);
    c.strokeStyle=ink;c.lineWidth=5;c.stroke(p);
    c.strokeStyle='#adb9cb';c.lineWidth=2.5;c.stroke(p);
    c.clip(p);
    fill(c,'#4253732c',lens);
    fill(c,'#181e394d','M-24 -12H24V-4L7 -6H-7L-24 -4Z');
    fill(c,'#f0f7ff55','M-12 -10H-8L-17 8H-21ZM11 -10H13L5 7H3Z');
    line(c,'#faffff',1.8,-21,-3,-18,-7,-9,-8,-5,-8);
    line(c,'#f9fcff',1.6,-16,7,-9,7,-5,5);
    line(c,'#fff9e5',2,15,-7,18,-6,20,-4);
    line(c,'#fffbf1',1.6,12,7,16,7,19,4);
  }
  c.restore();
}

function leaves(c,x,y,turn) {
  c.save();c.translate(x,y);c.rotate(turn);
  fill(c,'#a7aebe','M-5 2L-3 -1L0 -2L2 1L-2 2ZM1 1L2 -3L5 -4L4 -1Z');
  line(c,'#788799',1.3,-2,4,1,1,5,1);
  c.restore();
}
function jacket(c,x,y,turn,lean) {
  c.save();c.translate(x,y);c.rotate(lean);
  c.scale(.84+.16*Math.abs(Math.cos(turn)),1);
  fill(c,shadow,'M-18 -23L-10 -30H12L18 -24L16 -12L19 -2L13 2H-14L-20 0L-16 -9Z',5);
  fill(c,cloth,'M-13 -21L16 -21L15 -13L17 -3L3 0L-15 -2L-12 -9Z');
  fill(c,snow,'M-8 -19L15 -17L13 -6L2 -9L-7 -7Z');
  leaves(c,-10,-6,.5);leaves(c,10,-6,-.6);
  leaves(c,0,-14,1.2);
  fill(c,cloth,'M-17 -19L-13 -30H11L17 -25L14 -17L1 -13L-13 -15Z',3.2);
  line(c,snow,3,-14,-21,-4,-17,3,-16,14,-21);
  line(c,'#f9faff',1.6,-14,-2,3,0,14,-2);
  if (Math.cos(turn)>0) {
    const z=12*Math.sin(turn);
    line(c,'#8c97ae',3,z,-20,z-1,-11,z-1,-1);
    line(c,ink,4,z,-20,z,-15);
    line(c,'#de8626',3,z,-17,z,-10);
    line(c,'#ffdc42',1.8,z+1,-17,z+1,-11);
    if (z>-4) {
      line(c,ink,3.5,z-14,-12,z-6,-13);
      line(c,shell,2,z-12,-12,z-13,-4);
      line(c,'#ffbc29',2.4,z-12,-10,z-12,-6);
    }
  } else {
    line(c,shadow,2,-12,-22,-8,-19,7,-19,12,-23);
    leaves(c,-7,-15,-.5);
  }
  c.restore();
}
function boot(c,x,y,side,board=true) {
  c.save();c.translate(x,y);c.scale(side,1);
  fill(c,'#2c3453','M-7 -12H4L5 -7L11 -4V0H-7Z',4.5);
  fill(c,'#57617f','M-5 -9H2L4 -5L9 -4L8 -2H-5Z');
  line(c,'#b5c8e2',2,-5,-10,4,-10);
  line(c,board?'#ff9f42':ice,2.4,-5,-5,4,-6);
  line(c,'#fff9da',2.4,-5,-1,9,-1);
  line(c,'#619bd0',2,-4,-2,0,-2);c.restore();
}
function sleeve(c,x,y,ex,ey,hx,hy) {
  line(c,ink,17,x,y,ex,ey,hx,hy);
  line(c,shadow,12,x,y,ex,ey,hx,hy);
  line(c,cloth,9,x,y-1,ex,ey-1,hx,hy-1);
  line(c,snow,3,x,y-4,ex,ey-4,hx,hy-4);
  leaves(c,ex,ey-1,.6);
  line(c,light,2,ex-2,ey+3,ex+2,ey+2);
  c.save();c.translate(hx,hy);
  fill(c,shell,'M-5 -3L-2 -6H3L6 -3V2L3 5H-3L-5 3Z',4.6);
  fill(c,'#616f91','M-4 -2L-2 -4H3L4 -1L1 1H-4Z');
  line(c,ice,2,-2,-3,1,-3);c.restore();
}
function trousers(c,x,y,kx,ky,ax,ay,near) {
  line(c,ink,18,x,y,kx,ky,ax,ay);
  line(c,near?'#363858':shell,13,x,y,kx,ky,ax,ay);
  line(c,near?'#505779':'#373b5c',7,x+2,y,kx+2,ky,ax+1,ay-2);
  line(c,near?'#98a6cf':'#6d7395',2,x+5,y,kx+5,ky,ax+4,ay-2);
  line(c,ink,2,kx-5,ky+1,kx,ky-2);
  line(c,light,2,kx,ky+2,kx+4,ky+1);
}

function carry(c,head,t) {
  const walk=Math.sin(t*10),hip=-29+1.8*Math.abs(walk);
  for (const side of [1,-1]) {
    const stride=walk*side,ay=-1-6*Math.max(0,-side*Math.cos(t*10));
    trousers(c,6*side,hip,5*side+6*stride,hip+11,7*side+11*stride,ay-7,side===-1);
    boot(c,7*side+11*stride,ay,1,false);
  }
  // Keep the board behind his right hand; the other glove waves hello.
  c.save();c.translate(35,hip-29);c.rotate(-1.45+.03*walk);c.scale(.81,.94);
  snowboard(c,true);c.restore();
  sleeve(c,-13,hip-21,-27,hip-14,-39+6*Math.sin(t*8),hip-32);
  jacket(c,0,hip,.24,.03*walk);
  helmet(c,head,0,hip-46,-.1,-.07*walk);
  sleeve(c,14,hip-19,17,hip-6,26,hip-15);
}
// Overrunning a rail sends him head first into powder. The hips drop as
// the knees bend behind him, kicking the tail up on impact.
function faceplant(c,head,age) {
  const p=Math.min(1,age/.28);
  const bounce=Math.sin(Math.max(0,Math.min(1,(age-.28)/.22))*Math.PI);
  const tilt=p*1.29+.12-bounce*.16, hip=-31+11*p;
  const x=-2+41*Math.sin(tilt),y=hip-44*Math.cos(tilt);
  const angle=p*1.05+.22*bounce;
  const ax=-32*p,ay=-4-38*p-6*bounce-5*Math.sin(p*Math.PI);
  sleeve(c,12,hip-18+18*p,25+14*p,hip-18+21*p,41+21*p,hip-22+29*p);
  for (const side of [1,-1]) {
    const span=side*20*(1-.48*p);
    const bx=ax+span*Math.cos(angle),by=ay+span*Math.sin(angle);
    trousers(c,-2+side*7,hip,side*17*(1-p)-19*p,hip+9-11*p,bx,by-7,side<0);
    c.save();c.translate(bx,by);c.rotate(angle);boot(c,0,0,side);c.restore();
  }
  c.save();c.translate(ax,ay);c.rotate(angle);
  c.scale(1-.48*p,.23+.42*p);snowboard(c,false);c.restore();
  jacket(c,-2,hip,.22,tilt);
  helmet(c,head,x,y,.3+.53*p,tilt-.09);
  sleeve(c,-13+27*p,hip-18+23*p,-28+54*p,hip-10+13*p,-42+81*p,hip-8+16*p);
  if (p<.93) return;
  const burst=Math.min(1,(age-.26)/.44);
  for (let i=0;i<9;i++) {
    const x=10+i*7,y=-4-3*Math.sin(i*7);
    disc(c,'#92bde9',x,y,8);
  }
  for (let i=0;i<9;i++) {
    const x=10+i*7,y=-4-3*Math.sin(i*7);
    disc(c,'#f8ffff',x,y-3,7.5);
    if (burst<1) {
      c.fillStyle=i%3?'#fff':'#9fcbff';
      c.fillRect(x+burst*(i*10-33),y-burst*(1-burst)*(48+i%7*23),4,4);
    }
  }
}
function seated(c,head,t) {
  const hip=-11;
  sleeve(c,-18,hip-17,-33,-14,-37,-8);
  jacket(c,-9,hip,-.15,-.19);
  helmet(c,head,-17,hip-45,-.1,-.14+.04*Math.sin(18*t));
  sleeve(c,4,hip-17,20,hip-17,32,hip-25);
  for (const side of [-1,1]) trousers(c,-9+8*side,hip,4+16*side,-23,9+18*side,-12,true);
  c.save();c.translate(8,-10);c.scale(.81,.76);snowboard(c,false);c.restore();
  for (const i of [-1,1,0]) {
    const a=t*7+i*tau/3, x=-15+Math.cos(a)*28, y=-92+Math.sin(a)*5;
    c.save();c.translate(x,y);c.rotate(a*.5);
    fill(c,'#ffe349','M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z',2.5);c.restore();
  }
}
function ride(c,head,t,pose,turns,boost,clearance) {
  const air=pose==='air',rail=pose==='rail';
  const yaw=turns*tau,s=Math.sin(yaw),f=Math.cos(yaw);
  const pump=Math.sin(t*6),tuck=air?5:boost?3:1.7*pump;
  const lean=air?.15:rail?-.12:boost?.28:.14+.06*pump;
  const hip=-28+tuck,px=air?-3*f:-2;
  const arm=(side)=>{
    const reach=air?27:36;
    const handY=air?(side<0?hip+11:hip-20):rail?hip-22:hip-(side<0?14:27)-4*pump;
    sleeve(c,px+15*side*f+lean*18,hip-19+s*side*2,
      px+25*side*f-6*s,hip-(air?8:side<0?4:11)+s*side*5,
      px+reach*side*f-9*s,handY+s*side*7);
  };
  c.save();
  if (air) {
    const tilt=Math.min(1,clearance/.22);
    c.translate(0,-37);c.rotate((-.2*f+.1*s)*tilt);c.translate(0,37);
  }
  const near=s<0?-1:1;
  arm(-near);
  // Orthographic projection preserves board depth at quarter turns.
  c.save();c.translate(0,-4);
  c.transform(f,.28*s,-s,.28*f,0,0);snowboard(c,false);c.restore();
  for (const side of [-near,near]) {
    const ax=17*side*f,ay=-4+5.6*side*s;
    const kx=f*side*(air?20:16)-10*s+6*f;
    trousers(c,px+side*8*f,hip,kx,hip+7+s*side*3,ax,ay-7,side===near);
    boot(c,ax,ay,side*f<0?-1:1);
  }
  jacket(c,px,hip,yaw+.31,lean);
  arm(near);
  helmet(c,head,px+lean*39-2*s,hip-46,yaw+.31,lean*.48-.05);
  c.restore();
}
// Each freeze holds a camera-facing frame even if it was triggered while the
// rider's back was turned. Locate the boots and grabbing hand on one deck.
function freeze(c,head,trick) {
  const grab=trick===1,point=trick===2;
  const angle=grab?-.32:point?.19:-.065;
  const base=grab?-12:point?-8:-5;
  const stance=grab?19:point?18:23;
  const hip=grab?-33:point?-35:-37;
  const lean=grab?.36:point?-.07:.025;
  const hx=grab?15:point?-4:0,hy=hip-(grab?41:44);
  const boardY=x=>base+x*Math.tan(angle);
  c.save();c.translate(0,base);c.rotate(angle);c.scale(1,grab?.48:.36);
  snowboard(c,false);c.restore();
  for (const d of [-1,1]) {
    const foot=d*stance,fy=boardY(foot);
    const knee=grab?d*22+5:point?d*17+4:d*21;
    trousers(c,d*8,hip,knee,hip+7+(fy-base)*.5,foot,fy-7,d>0);
    c.save();c.translate(foot,fy);c.rotate(angle);
    boot(c,0,0,d);c.restore();
  }
  if (grab) {
    sleeve(c,-8,hip-19,-28,-62,-41,-83);
  } else if (point) {
    sleeve(c,12,hip-19,34,-59,53,-66);
    line(c,ink,9,54,-67,65,-71);
    line(c,light,4,54,-67,65,-71);
    line(c,ice,1.7,58,-70,64,-72);
  } else {
    for (const d of [-1,1]) {
      sleeve(c,d*14,hip-19,d*34,-64,d*50,-79);
      line(c,ink,7,d*51,-88,d*51,-79,d*60,-83);
      line(c,light,3,d*51,-88,d*51,-79,d*60,-83);
      line(c,ice,1.7,d*50,-88,d*50,-85);
      line(c,ice,1.7,d*57,-83,d*59,-84);
    }
  }
  jacket(c,0,hip,.26,lean);
  if (grab) sleeve(c,18,hip-19,33,-42,38,boardY(38));
  helmet(c,head,hx,hy,grab?.35:point?.16:-.12,grab?.14:point?-.1:.1);
  if (point) sleeve(c,-15,hip-14,-37,-55,hx-22,hy+3);
}
function spray(c,t,boost,rail) {
  for (let i=0;i<16;i++) {
    const age=(t*2.4+i*.618)%1;
    const x=-33-age*((boost?68:37)+i%6*4);
    const y=-4-age*(1-age)*(24+i%5*18);
    c.fillStyle=rail?(i%2?'#ffb321':'#fff7b2'):(i%4?'#fff':'#8dcaf9');
    c.fillRect(x,y,(i%3+2)*(boost?2.5:1),i%4+1);
  }
}

// Quantize motion like the other action sheets. Reuse the small frame buffers
// on long runs; only the snow spray follows the display refresh rate.
function sprite(head,pose,t,age,turns,boost,air,trick) {
  const rate=pose==='carry'?10:pose==='sit'?7:6;
  const beat=pose==='air'?Math.round(turns*24)%24:pose==='faceplant'?Math.round(age*20):Math.floor(t*rate*8/tau)%8;
  const tilt=pose==='air'?Math.round(Math.min(1,air/.22)*4):0;
  const key=trick?'freeze:'+trick:pose+':'+beat+':'+tilt+':'+Number((pose==='ride'||pose==='rail')&&boost);
  if (head!==cachedHead) {frames.clear();cachedHead=head;}
  const last=frames.get(key);
  if (last) return last.canvas;
  if (frames.size<48) art=surface(w*2,h*2);
  else {
    const first=frames.keys().next().value;
    art=frames.get(first);
    frames.delete(first);
    art.clearRect(0,0,w*2,h*2);
  }
  grid ||= surface(w,h);
  const c=layer ||= surface(w*3,h*3);
  c.setTransform(2.4,0,0,2.4,ox*3,oy*3);
  c.lineCap='round';c.lineJoin='bevel';
  const seconds=beat*tau/(rate*8);
  if (trick) freeze(c,head,trick);
  else if (pose==='carry') carry(c,head,seconds);
  else if (pose==='sit') seated(c,head,seconds);
  else if (pose==='faceplant') faceplant(c,head,beat/20);
  else ride(c,head,seconds,pose,pose==='air'?beat/24:0,boost,tilt*.055);
  stamp(c);frames.set(key,art);
  return art.canvas;
}
// y is the board contact line, already adjusted for a jump or rail.
export function drawBoarder(c,head,x,y,unit,t,{pose='ride',turns=0,age=.9,air=1,boost=false,reduced=false,trick=0}={}) {
  if (pose!=='air') trick=0;
  if (reduced) {t=turns=0;age=.9;}
  c.save();
  if (!reduced && (pose==='ride'||pose==='rail')) {
    c.save();c.translate(x,y);c.scale(unit/100,unit/100);
    spray(c,t,boost,pose==='rail');c.restore();
  }
  const sheet=sprite(head,pose,t,age,turns,boost,air,trick);
  const u=unit/80;
  c.imageSmoothingEnabled=false;
  c.drawImage(sheet,Math.round(x-ox*u),Math.round(y)-oy*u,w*u,h*u);
  c.restore();
}

export function drawBoarderCard(canvas,art,t) {
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const unit=Math.min(w*.64,h*.67),x=w/2,floor=Math.round(h*.83);
  const base=runningLine(floor,unit);
  const jump=Math.min(1,Math.max(0,(t%4.6-2.6)/1.35));
  const height=4*jump*(1-jump);
  c.save();
  drawSnowHall(c,w,h,floor,unit,t,t*1.3,x);
  c.fillStyle='#3654896b';c.beginPath();
  c.ellipse(x,base,unit*(.5-height*.15),unit*.045,0,0,tau);c.fill();
  const air=height*Math.min(.35,base/unit-1.07);
  drawBoarder(c,art.ziwei,x,base-air*unit,unit,t,
    {pose:height>0?'air':'ride',turns:jump*jump*(3-2*jump),air});
  c.restore();
}
