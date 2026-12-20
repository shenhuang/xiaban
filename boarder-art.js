// The board and the two feet share one yaw transform. The torso, arms and
// helmet turn separately so the rider can spot the landing before the board.
import {drawSnowHall} from './snow-hall.js?v=night74';
import {runningLine} from './lane.js?v=night71';

const ink='#17142b', shell='#29293f', light='#565973';
const grape='#80419f', deep='#542870', lilac='#be84df', ice='#d3edff';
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

// The green nose and hazard-striped tail in the reference are visible both
// edge-on and face-on. The same deck is carried in the Christmas encounter.
const deck='M-64 0Q-64 -12 -53 -12L-29 -10H28L53 -12Q64 -12 64 0Q64 12 53 12L28 10H-29L-53 12Q-64 12 -64 0Z';
function snowboard(c,bindings) {
  fill(c,'#1fd4a4',deck,4.5);
  c.save();c.clip(path(deck));
  fill(c,'#119a82','M-64 12V1L-30 7L4 -7L18 -4L57 -8L64 -12V12Z');
  fill(c,ink,'M-69 -16H5L-7 12H-69Z');
  fill(c,'#ffcf24','M-69 -16H-19L-31 16H-69Z');
  for (let i=-75;i<=-36;i+=8) line(c,shell,4,i,14,i+11,-14);
  line(c,'#ff723a',3,-14,13,-3,-13);
  line(c,'#fff4d6',1,-10,11,-1,-11);
  line(c,'#c8ffde',2,32,3,39,-4,44,1,49,-4,56,3);
  line(c,'#b9ffdb',1.6,5,-9,33,-9,55,-11,60,-9);
  line(c,'#ffed79',1.6,-62,-9,-45,-10,-28,-9);
  c.restore();
  if (bindings) {
    for (const side of [-1,1]) {
      c.save();c.translate(21*side,0);c.rotate(.3*side);
      fill(c,'#474b69','M-7 -10H7V10H-7Z',4);
      line(c,ink,6,-7,5,6,5,10,-7);
      line(c,'#c3d9e8',2,-6,4,6,4,8,-3);
      line(c,ink,5,-5,-5,4,-5);
      line(c,'#ff9a35',2,-5,-6,-1,-6);
      c.restore();
    }
  }
}
function helmet(c,head,x,y,angle,lean) {
  const front=Math.cos(angle),side=Math.sin(angle);
  c.save();c.translate(x,y);c.rotate(lean);
  // Earpieces sit behind the face. Leave the smile and jaw unobstructed.
  fill(c,shell,'M-26 0Q-28 -25 0 -27Q26 -26 26 -2V10L21 17H-21L-26 10Z',4);
  if (front>0 && head) {
    c.save();c.translate(12*side,1);c.scale(.32+.68*front,1);
    c.rotate(-.58);c.drawImage(head,-26,-26,52,52);
    c.restore();
  } else {
    fill(c,shell,'M-25 -3H25L22 14L14 22L-14 22L-22 14Z',3);
    line(c,light,2,-17,17,15,17);
  }
  fill(c,shell,'M-27 1Q-28 -26 -2 -28Q24 -30 27 -4L26 2L18 -5H-18Z',4);
  fill(c,'#43455d','M-23 -9Q-11 -35 13 -21L6 -19L0 -11Z');
  line(c,'#79839a',2,-20,-14,-15,-20,-7,-23);
  line(c,ink,2,2,-23,7,-22,10,-18);
  line(c,ink,2,9,-22,14,-20,17,-16);
  line(c,ink,10,-24,0,24,0);
  line(c,'#e6e4ea',6,-25,0,25,0);
  for (const x of [-24,-19,-14,14,19,24]) line(c,shell,3,x-1,2,x+1,-2);
  if (front>-.38) {
    c.translate(16*side,0);
    c.scale(.22+.78*Math.max(0,front),1);
    const lens='M-22 -6L-19 -9H17L22 -6L21 7L17 11H8L2 6H-1L-6 11H-16L-21 7Z';
    fill(c,ice,lens,6);
    c.clip(path(lens));
    const mirror=c.createLinearGradient(0,-9,0,12);
    mirror.addColorStop(0,'#46517c');mirror.addColorStop(.42,'#bfc8e2');
    mirror.addColorStop(.54,'#f5eef5');mirror.addColorStop(1,'#8889ab');
    fill(c,mirror,lens);
    fill(c,'#647398','M-23 2L-17 -1L-8 4L-3 0L1 2L8 -3L19 2L23 -1V15H-23Z');
    fill(c,'#fff9','M-18 0L-9 -5L-6 -3L-1 -6L4 -1L9 -3L16 3L6 1L-1 3L-8 -1Z');
    fill(c,'#ffffff85','M-11 -10H-5L-12 12H-18ZM-3 -11H-1L-7 12H-9Z');
    line(c,'#f9ffff',1.8,-20,-4,-18,-7,14,-7);
    line(c,'#fffaea',2,18,-5,20,-4);
  }
  c.restore();
}
function jacket(c,x,y,turn,lean) {
  c.save();c.translate(x,y);c.rotate(lean);
  c.scale(.79+.21*Math.abs(Math.cos(turn)),1);
  fill(c,deep,'M-17 -24L-10 -30H12L18 -24L16 -12L20 -2L11 2H-14L-20 0L-16 -9Z',4);
  fill(c,grape,'M-12 -19L16 -20L15 -13L18 -3L3 0L-15 -2Z');
  fill(c,shell,'M-17 -22L-12 -31H9L18 -25L16 -17L3 -14L-15 -18Z',2);
  line(c,lilac,2,-13,-11,-9,-6);
  line(c,light,2,-13,-24,-4,-22);
  if (Math.cos(turn)>0) {
    const z=13*Math.sin(turn);
    line(c,deep,4,z,-23,z+1,-14,z,-1);
    line(c,ice,1.6,z,-23,z+1,-14,z,-1);
    if (z>-6) {
      line(c,ice,1.5,z-8,-13,z-10,-5);
      line(c,'#fff',2,z-4,-19,z-2,-19);
    }
  } else line(c,light,2,-12,-22,-8,-19,7,-19,12,-23);
  c.restore();
}
function boot(c,x,y,side,board=true) {
  c.save();c.translate(x,y);c.scale(side,1);
  fill(c,'#34324c','M-6 -11H4L5 -6L10 -4V0H-7Z',3.5);
  line(c,'#99a2c6',2,-5,-8,4,-8);
  line(c,board?'#ef8737':ice,2,-4,-4,6,-5);
  line(c,'#b9cee3',1.6,-5,-1,8,-1);c.restore();
}
function sleeve(c,x,y,ex,ey,hx,hy) {
  line(c,ink,16,x,y,ex,ey,hx,hy);
  line(c,shell,12,x,y,ex,ey,hx,hy);
  line(c,light,2,x,y-3,ex,ey-4);
  line(c,grape,10,ex,ey,(hx+ex)*.5,(hy+ey)*.5);
  line(c,lilac,2,ex,ey-3,(hx+ex)*.5,(hy+ey)*.5-3);
  disc(c,ink,hx,hy,7.3);disc(c,shell,hx,hy,5.3);
  line(c,light,2,hx-3,hy-2,hx+1,hy-3);
}
function trousers(c,x,y,kx,ky,ax,ay,near) {
  line(c,ink,19,x,y,kx,ky,ax,ay);
  line(c,near?'#3c4059':shell,15,x,y,kx,ky,ax,ay);
  line(c,near?'#666987':light,3,x+5,y,kx+4,ky,ax+4,ay-2);
  line(c,shell,2,kx-5,ky,kx,ky-2);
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
  helmet(c,head,0,hip-47,-.1,-.07*walk);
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
  const hip=-31+tuck,px=air?-3*f:-2;
  const arm=(side)=>{
    const reach=air?28:43;
    const handY=air?(side<0?hip+11:hip-20):rail?hip-22:hip-(side<0?8:25)-4*pump;
    sleeve(c,px+15*side*f+lean*18,hip-19+s*side*2,
      px+28*side*f-6*s,hip-(air?8:14)+s*side*5,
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
    const ax=20*side*f,ay=-4+5.6*side*s;
    const kx=f*side*(air?25:18)-10*s+6*f;
    trousers(c,px+side*8*f,hip,kx,hip+9+s*side*3,ax,ay-7,side===near);
    boot(c,ax,ay,side*f<0?-1:1);
  }
  jacket(c,px,hip,yaw+.31,lean);
  arm(near);
  helmet(c,head,px+lean*39-2*s,hip-44,yaw+.31,lean*.48-.05);
  c.restore();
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

// y is the board's contact line, already adjusted for jump or rail height.
export function drawBoarder(c,head,x,y,unit,t,{pose='ride',turns=0,age=.9,air=1,boost=false,reduced=false}={}) {
  c.save();c.translate(x,y);c.scale(unit/100,unit/100);
  c.lineCap=c.lineJoin='round';
  if (reduced) {t=0;turns=0;}
  if (pose==='carry') carry(c,head,t);
  else if (pose==='sit') seated(c,head,t);
  else if (pose==='faceplant') faceplant(c,head,reduced?.9:age);
  else {
    if (!reduced && pose!=='air') spray(c,t,boost,pose==='rail');
    ride(c,head,t,pose,turns,boost,air);
  }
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
