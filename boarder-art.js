import {drawTrail} from './afterimages.js?v=night88';
// The board and the two feet share one yaw transform. The torso, arms and
// helmet turn separately so the rider can spot the landing before the board.
import {poseLight} from './snow-effects.js?v=night92';
import {skiKit,skiHead,skiJacket,skiSleeve,fallenPair,twinRide} from './freestyle-art.js?v=night92';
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
function snowboard(c,head,base,gold=0) {
  if(head?.palette && head.kind!=='male')return fallenPair(c,head,gold);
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
  // Draw after the graphics, in the deck's local projection. The glow
  // belongs to the two edges, even while the board turns away from us.
  if (gold>0) {
    c.save();c.globalAlpha=gold;
    for (const [width,color] of [[20,'#ff9b233f'],[12,'#ffbd1680'],[6,'#ffc027'],[2.6,'#fffbd2']]) {
      c.strokeStyle=color;c.lineWidth=width;c.stroke(path(deck));
    }
    line(c,'#fffbd2',3,-55,9,-9,7,34,8,57,10);
    c.restore();
  }
}
// Match the other runners: an 80-pixel costume and a 160-pixel face.
// Draw the sticker between the back and front clothing layers at full size.
const w=152,h=144,ox=76,oy=112;
const frames=new Map();
let art,grid,layer;
const portraits=new WeakMap();
let serial=0;
function portraitID(source) {
  if (!source)return 0;
  if (!portraits.has(source))portraits.set(source,++serial);
  return portraits.get(source);
}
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
  if (head?.palette) {
    // Keep the visor at the same resolution as the original rider's face.
    // The rear view stays on the clipped layer when buried in powder.
    if (Math.cos(angle)<=0)return skiHead(c,head,x,y,angle,lean);
    stamp(c);
    const m=c.getTransform(),u=2/3;
    art.save();art.setTransform(m.a*u,m.b*u,m.c*u,m.d*u,m.e*u,m.f*u);
    art.lineJoin='bevel';art.lineCap='round';
    skiHead(art,head,x,y,angle,lean);art.restore();
    return;
  }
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
function jacket(c,head,x,y,turn,lean) {
  if(head?.palette)return skiJacket(c,head,x,y,turn,lean);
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
function sleeve(c,head,x,y,ex,ey,hx,hy) {
  if(head?.palette)return skiSleeve(c,head,x,y,ex,ey,hx,hy);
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
  snowboard(c,head,true);c.restore();
  sleeve(c,head,-13,hip-21,-27,hip-14,-39+6*Math.sin(t*8),hip-32);
  jacket(c,head,0,hip,.24,.03*walk);
  helmet(c,head,0,hip-46,-.1,-.07*walk);
  sleeve(c,head,14,hip-19,17,hip-6,26,hip-15);
}
// Time, hips and lean, board centre and two projected axes, head tilt,
// near and far elbows and gloves. The upper body leads, the board trails
// behind, then the knees fold under the coat after a single impact.
const spill=[
  [0,   -6,-20,.28,  0, -4,.83,.56,.09, -29,-44,-47,-54, 27,-37,44,-42],
  [.10, -4,-23,.48, -3, -6,.72,.56,.23, -24,-50,-41,-62, 32,-36,49,-39],
  [.21,  0,-24,.92,-11,-10,.58,.57,.69, -11,-49,-28,-57, 39,-23,56,-23],
  [.30,  0,-26,1.48,-19,-14,.37,.56,1.23, 3,-34,-14,-38, 37,-10,54,-7],
  [.34, -3,-31,1.84,-25,-17,.24,.53,1.51, 9,-18, -7,-18, 32,-10,49,-7],
  [.46,-10,-45,2.19,-39,-18,.14,.46,1.60, 6,-12,-11,-7, 24,-16,39,-8],
  [.65,-11,-43,2.16,-40,-14,.12,.46,1.58, 5,-11,-12,-7, 23,-15,38,-8],
  [1.27,-11,-43,2.16,-40,-14,.12,.46,1.58, 5,-11,-12,-7, 23,-15,38,-8],
  [1.48,-11,-38,1.98,-36,-14,.14,.53,1.38, 0,-15,  8,-7, 27,-15,38,-8],
  [1.66,-11,-28,1.51,-32,-11,.12,.65,.81, -3,-23, 9,-7, 26,-17,39,-8],
  [1.86,-10,-19,1.01,-24,-6,.04,.85,.29, -9,-25, 1,-7, 28,-25,40,-15],
  [2.03, -6,-22,.57,-12,-5,.02,.96,.12, -17,-27,-23,-17,26,-32,39,-34],
  [2.20, -2,-28,.14,  0,-4,0,1,.02, -27,-32,-38,-42, 23,-39,34,-55]
];
// Shape-preserving cubic interpolation. Arrive at the snow with momentum,
// stay at rest in the drift, then push up without springing back and forth.
function sampleSpill(t) {
  const j=spill.findIndex(row=>row[0]>t),a=spill[j-1],b=spill[j];
  const dt=b[0]-a[0],p=(t-a[0])/dt;
  return a.map((v,k)=>{
    const slope=(l,r)=>(r[k]-l[k])/(r[0]-l[0]);
    const tangent=(l,m,r)=>{
      if (!l || !r) return 0;
      const u=slope(l,m),w=slope(m,r);
      return u*w>0?2*u*w/(u+w):0;
    };
    return v+(b[k]-v)*p*p*(3-2*p)+p*(1-p)*dt*
      ((1-p)*tangent(spill[j-2],a,b)-p*tangent(a,b,spill[j+1]));
  });
}
function faceplant(c,head,age) {
  if (age>=2.2) return ride(c,head,0,'ride',0,false,1);
  const [,px,py,tilt,bx,by,a,span,lean,ex,ey,gx,gy,fx,fy,mx,my]=sampleSpill(age);
  const sin=Math.sin(tilt),cos=Math.cos(tilt);
  const hx=px+46*sin,hy=py-46*cos;
  const stuck=Math.max(0,Math.min(1,(age-.25)/.19,(1.74-age)/.36));
  const flail=Math.min(1,age/.35,(2.2-age)/.45);
  const crossed=Math.max(0,1-age/.34);
  function arm(d) {
    const offset=d*13*(1-1.46*stuck);
    const x=px+19*sin+offset*cos, y=py-19*cos+offset*sin;
    if (d>0) sleeve(c,head,x,y,fx,fy,mx,my);
    else sleeve(c,head,x,y,ex,ey,gx,gy);
  }
  arm(1);
  const f=Math.cos(a),s=Math.sin(a);
  // Roll the deck onto its long edge to match the soles of kneeling boots.
  // The ends remain level in the snow. Only the view of the base opens up.
  const roll=stuck*Math.PI/2,sole=a*(1-stuck)+roll;
  function deckView() {
    c.save();
    c.transform(span*f,span*s,-crossed-s*.27*(1-stuck)*(1-crossed),.27*f*(1-crossed)+.72*Math.sin(roll),bx,by);
    snowboard(c,head,stuck>.5);
    c.restore();
  }
  if (stuck<=.5) deckView();
  for (const d of [-1,1]) {
    const foot=d*(18+4*flail)*span;
    const x=bx+foot*f,y=by+foot*s-7*stuck;
    const ax=x+10*Math.sin(sole),ay=y-8*Math.cos(sole);
    const kx=((px+ax)*.5+d*7+6)*(1-stuck)+(-5+4*d)*stuck;
    const ky=((py+ay)*.5+4)*(1-stuck)+(-13+3*d)*stuck;
    trousers(c,px+d*7,py+3*stuck,kx,ky,ax,ay,d>0);
    c.save();c.translate(x,y);c.rotate(sole*(1-crossed));
    boot(c,0,0,stuck>.5 || crossed>.5?1:d);
    if (stuck>.5) {
      line(c,ink,5,-8,0,-9,-6,-9,-12);
      line(c,'#8297bc',2,-8,0,-9,-5,-9,-11);
      line(c,'#ffb634',2,-8,-7,-9,-10);
    }
    c.restore();
  }
  if (stuck>0) {
    // The folded seat fits between the waistband and the two thighs.
    c.save();c.translate(px-3,py);c.globalAlpha=stuck;
    fill(c,'#303550','M-16 10Q-22 -8 -12 -16Q0 -24 13 -10L16 8L9 17L-4 16Z',4);
    fill(c,'#535e80','M-15 8Q-20 -8 -9 -15Q2 -20 12 -8L13 6L8 13L-4 7Z');
    fill(c,'#707e9e','M-15 -4L-11 -12L-4 -16L5 -13L-2 -12L-9 -6Z');
    line(c,'#becded',2,-15,-6,-10,-13,-5,-15);
    line(c,'#282840',2,-8,-11,-11,-5,-9,5);
    fill(c,'#38405f','M-4 -7L6 -8L8 -1L4 3L-3 2Z',2);
    line(c,'#9fb6dc',2,-3,-6,2,-4,6,-7);
    disc(c,'#ffb12f',2,-3,1.5);
    c.restore();
  }
  if (stuck>.5) {
    deckView();
    // Powder gathers along the lower edge as the board digs in.
    c.save();c.translate(bx,0);c.scale(1,stuck);
    fill(c,'#9ec3ed','M-33 -4L-25 -9L-17 -6L-10 -7L-3 -4L7 -3L10 0L20 -1L25 4L6 4L-19 0L-31 0Z');
    fill(c,'#faffff','M-33 -3L-25 -7L-17 -4L-10 -5L-2 -2L5 -2L13 2L-10 0L-26 -1Z');
    c.restore();
  }
  jacket(c,head,px,py,.2+Math.PI*stuck,tilt);
  c.save();
  // The powder conceals the face only while he is buried.
  c.beginPath();c.rect(-95,-140,190,144);c.clip();
  if (age>=.36 && age<1.56) helmet(c,head,hx,hy,Math.PI,lean);
  else helmet(c,head,hx,hy,.31+.51*crossed+.56*stuck,lean);
  c.restore();
  if (age>=.31 && age<1.93) {
    const impact=age-.31;
    c.save();c.scale(1,Math.min(1,(1.93-age)/.42));
    crashPowder(c,6+Math.min(12,impact*24),31+10*Math.max(0,1-impact/.2));
    c.restore();
  }
  arm(-1);
  if (age>=1.56 && age<2.03) {
    c.save();c.globalAlpha=Math.min(1,(2.03-age)/.22);
    snowFace(c,hx,hy,lean);c.restore();
  }
}
function snowClump(c,x,y,r) {
  c.save();c.translate(x,y);c.scale(r/10,r/10);
  fill(c,'#6194cb','M-11 -4L-6 -9H4L11 -4V5L6 10H-6L-11 5Z');
  fill(c,'#bce2ff','M-10 -4L-5 -8H4L10 -3V4L5 8H-5L-10 4Z');
  fill(c,'#fff','M-10 -4L-5 -9H4L10 -4V1L4 4L-1 2L-6 5L-10 1Z');
  c.restore();
}
// The impact is frame 6 at 20 Hz. Share the drift and ballistic flakes
// with the head-first spin crash by translating the point of impact.
function crashPowder(c,i,x=36) {
  if (i<6) return;
  c.save();c.translate(x,0);
  const burst=(i-6)/12,puff=Math.max(0,1-Math.abs(i-8)/6);
  c.save();c.scale(1,.68+.34*puff);
  fill(c,'#6699d1','M-50 4V-2L-44 -6H-39Q-38 -16 -27 -14Q-20 -23 -11 -16Q0 -24 11 -13Q19 -17 25 -11Q37 -13 40 -4H48L51 3L46 8H34L29 11H17L8 13H-9L-15 11H-28L-33 9H-44Z');
  fill(c,'#b1dbff','M-48 3V-1L-39 -4Q-33 -17 -24 -11L-8 -14L7 -19L17 -9L32 -9L39 -2L47 -2L49 3L44 6H32L25 9H15L6 11H-8L-17 9H-29L-34 7H-44Z');
  fill(c,'#f8ffff','M-47 0L-43 -4H-37Q-36 -13 -26 -11Q-18 -21 -11 -14Q-2 -22 10 -11Q17 -15 24 -9Q35 -11 39 -2L47 -1L46 2H30L24 6H15L11 2H-1L-6 5H-19L-24 2L-29 4H-41Z');
  line(c,'#c3e6ff',2,-35,-4,-29,-6,-26,-4);
  line(c,'#85b5e8',2,-5,6,2,3,7,3);
  c.restore();
  if (puff>0) {
    c.save();c.translate(0,-7);c.scale(.88+.15*puff,puff);
    fill(c,'#78ace0','M-43 0Q-51 -8 -40 -17Q-39 -28 -28 -27L-25 -40L-16 -30Q-10 -44 -1 -33Q12 -33 13 -22Q21 -35 33 -27L39 -38L38 -23Q52 -20 43 -9Q45 -4 39 1L33 -4L12 -5L-13 4Z');
    fill(c,'#d2efff','M-40 0Q-47 -8 -38 -15Q-40 -25 -26 -24L-24 -34L-15 -26Q-9 -40 -2 -30Q10 -31 12 -18Q19 -32 33 -24L37 -31L36 -19Q48 -19 41 -10L37 0L33 -3L19 -1L12 -3L-14 6Z');
    fill(c,'#fff','M-41 2Q-44 -8 -36 -13Q-36 -25 -24 -21L-13 -15Q-15 -33 -3 -27Q8 -29 10 -16L4 -12L19 -11Q17 -23 29 -23Q34 -22 34 -16Q48 -16 37 0L33 3L22 0L13 7L-25 5Z');
    line(c,'#b8ddfc',2,-29,-17,-20,-14,-17,-8);
    line(c,'#b8ddfc',2,16,-6,25,-11,29,-9);
    c.restore();
  }
  for (let k=0;k<23;k++) {
    const t=burst*(1+(k%4)*.18);
    if (t<=0 || t>=1) continue;
    const reach=(k*43%121)-80;
    const px=reach*(.27+.98*t),py=-12-4*t*(1-t)*(28+k*31%74);
    const r=(2.4+k%4)*(1-.5*t);
    if (k%4===1) snowClump(c,px,py,r);
    else if (k%6===0) {
      for (const d of [4.9,2.5]) {
        const col=d>3?'#5195dd':'#fff';
        line(c,col,d,px-r,py,px+r,py);
        line(c,col,d,px,py-r,px,py+r);
      }
    } else {
      c.fillStyle='#619ade';c.fillRect(px-r,py-r+1,2*r,2*r+1);
      c.fillStyle=k%3===1?'#fcfeff':'#b4f1ff';c.fillRect(px-r,py-r,2*r,2*r);
    }
  }
  c.restore();
}
function snowFace(c,x,y,lean) {
  c.save();c.translate(x,y);c.rotate(lean);
  snowClump(c,-10,-26,6);snowClump(c,-2,-30,9);snowClump(c,9,-27,6);
  snowClump(c,18,-7,6);snowClump(c,14,-2,4);
  snowClump(c,-15,8,4);snowClump(c,-7,14,6);snowClump(c,3,13,7);
  snowClump(c,11,16,4);
  c.restore();
}
function headplant(c,head,age) {
  // The first picture is the last airborne pose. Drive the helmet into
  // powder, twist the bindings back and forth and pop free to the left.
  const i=Math.max(0,Math.min(30,Math.round(age*20)));
  if (i===30) return ride(c,head,0,'ride',0,false,1);
  const [hx,hy,lean,px,py,tilt,bx,by,a,width]=[
    [  0,-31,Math.PI, 0,-76,Math.PI, 0,-104,Math.PI,1],
    [  0,-21,3.13,   0,-65,3.14,  -1, -94,3.11, .98],
    [  0,-11,3.10,   1,-54,3.14,  -2, -80,3.06, .97],
    [  0, -4,3.13,   2,-44,3.18,   2, -68,3.24, .94],
    [  0, -5,3.17,   3,-48,3.21,   7, -75,3.51, .90],
    [  0, -4,3.20,   5,-49,3.25,  14, -80,3.78, .81],
    [  0, -4,3.16,   3,-48,3.21,   9, -79,3.64, .87],
    [  0, -4,3.12,  -2,-45,3.08,  -5, -72,3.02, .96],
    [  0, -4,3.09,  -6,-49,2.99, -16, -75,2.59, .85],
    [  0, -4,3.10,  -6,-50,3.0,  -17, -82,2.47, .72],
    [  0, -4,3.14,  -2,-46,3.08,  -7, -74,2.87, .85],
    [  0, -4,3.16,   3,-43,3.22,   8, -68,3.49, .93],
    [  0, -4,3.20,   5,-47,3.25,  16, -77,3.71, .85],
    [  0, -5,3.17,   1,-46,3.17,   8, -78,3.56, .91],
    [  0, -6,3.14,  -3,-45,3.08,  -6, -70,2.98, .87],
    [ -1,-10,3.15,   1,-54,3.18,   1, -87,3.14, .9],
    [ -8,-23,3.31,   4,-65,3.40,  12, -96,3.48, .86],
    [-25,-34,3.82,   6,-69,3.88,  27, -93,3.92, .62],
    [-38,-46,4.47,   4,-62,4.37,  34, -73,4.50, .67],
    [-41,-65,5.21,  -2,-46,5.15,  25, -40,5.15, .53],
    [-28,-69,5.89,  -6,-31,5.77,  20, -28,5.76, .63],
    [-18,-53,6.01,  -9,-10,6.07,   8, -10,6.28, .82],
    [-23,-60,5.95, -10,-14,6.00,   9, -11,6.25, .80],
    [-18,-56,6.16,  -9,-11,6.09,   8, -10,6.28, .81],
    [-17,-56,5.92,  -9,-11,6.10,   8, -10,6.28, .81],
    [-14,-57,6.43,  -8,-12,6.13,   7,  -9,6.28, .83],
    [ -9,-59,6.08,  -7,-14,6.23,   6,  -8,6.28, .86],
    [  1,-62,6.43,  -5,-17,6.43,   4,  -7,6.28, .91],
    [  8,-66,6.34,  -4,-21,6.55,   2,  -6,6.28, .95],
    [  8,-71,6.32,  -3,-25,6.50,   1,  -5,6.28, .98]
  ][i];
  const sunk=Math.max(0,Math.min(1,(i-1)/2,(17-i)/2));
  const seated=Math.max(0,Math.min(1,(i-18)/3,(30-i)/5));
  const f=Math.cos(a),s=Math.sin(a),g=Math.cos(tilt);
  // Open palms on either side of the mound. Each glove takes its turn
  // pawing at the snow before both press down to pull the helmet out.
  function arm(d) {
    const sx=px+14*d*g+19*Math.sin(tilt);
    const sy=py-19*g+14*d*Math.sin(tilt);
    if (i<17) {
      const flex=i>=4 && i<14?Math.max(0,d*Math.sin((i-3)*1.18)):0;
      const push=Math.min(1,i/2);
      sleeve(c,head,sx,sy,-d*(32+7*sunk),-46+push*29-16*flex,
        -d*(37+13*push+5*flex),-31+push*23-21*flex);
    } else if (i<21) {
      const [ex,ey,mx,my]=(d<0?
        [[-16,-29,-37,-14],[-19,-37,-11,-13],[-30,-26,-49,-28],[-37,-33,-59,-43]]:
        [[24,-42,47,-22],[7,-60,14,-83],[3,-71,6,-94],[15,-54,26,-80]])[i-17];
      sleeve(c,head,sx,sy,ex,ey,mx,my);
    } else {
      const p=Math.min(1,Math.max(0,(i-25)/5)),wobble=i<24?(24-i)*5:0;
      if (d<0) sleeve(c,head,sx,sy,-33+6*p,-14-17*p,-40+2*p,-8-34*p-wobble);
      else sleeve(c,head,sx,sy,20+3*p,-24-15*p,35,-29-26*p-wobble);
    }
  }
  arm(1);
  c.save();c.translate(bx,by);c.rotate(a);
  c.scale(width,.31+.29*sunk+.43*seated);snowboard(c,head,false);c.restore();
  for (const d of [-1,1]) {
    const foot=d*(18+5*sunk+4*seated)*width;
    const x=bx+foot*f,y=by+foot*s,ax=x+8*s,ay=y-8*f;
    const kx=(px+ax)*.5+d*f*(6+7*sunk)+6*seated;
    const ky=(py+ay)*.5-11*seated;
    trousers(c,px+7*d*g,py+6*d*Math.sin(tilt),kx,ky,ax,ay,d>0);
    c.save();c.translate(x,y);c.rotate(a);boot(c,0,0,d);c.restore();
  }
  jacket(c,head,px,py,.2,tilt);
  arm(-1);
  // Clip the submerged part of the helmet at ground level. Only expose
  // the face sticker again when it clears the drift.
  if (i>=2 && i<=15) {
    c.save();c.beginPath();c.rect(-54,-86,108,90);c.clip();
    helmet(c,head,hx,hy,Math.PI,lean);
    c.restore();
  } else {
    helmet(c,head,hx,hy,i<17?.2:-.09,lean);
    if (i>=17 && i<=24) snowFace(c,hx,hy,lean);
  }
  if (i>=1 && i<=19) {
    c.save();c.scale(.87,i<17?1:(20-i)/4);
    crashPowder(c,Math.min(18,5+i),0);
    c.restore();
  }
  if (sunk>0) {
    c.save();c.scale(1,sunk);
    fill(c,'#89b9e9','M-36 -6Q-42 -16 -27 -19Q-26 -31 -16 -27Q-6 -35 4 -27Q17 -34 21 -24Q34 -27 37 -13L34 -5L23 -2L-19 -1Z');
    fill(c,'#fcffff','M-37 -6Q-38 -16 -24 -16Q-23 -29 -14 -24Q-6 -32 4 -24Q16 -32 19 -20Q32 -25 36 -12L32 -4L17 1L-20 0Z');
    line(c,'#a9d5fa',2,-28,-13,-21,-14,-18,-19,-13,-17);
    line(c,'#a9d5fa',2,8,-7,14,-11,25,-10);
    c.restore();
  }
  // Snow flung by the gloves, the extraction, the seat and the head shake.
  for (const n of [4,7,11,16,21,25]) {
    const p=(i-n)/(n===25?5:6);
    if (p<0 || p>=1) continue;
    for (let k=0;k<6;k++) {
      const side=k%2?1:-1,off=n<16?(n===7?45:-45):n===25?-15:0;
      const x=off+side*(n===25?16:5)+side*p*(n<16?16+k*3:43+k*5);
      const y=(n===25?-70:-10)+p*p*(n===25?81:12)-4*p*(1-p)*(13+(k*11%31));
      snowClump(c,x,y,(1-p*.64)*(3+k%4));
    }
  }
}
function seated(c,head,t) {
  const hip=-11;
  sleeve(c,head,-18,hip-17,-33,-14,-37,-8);
  jacket(c,head,-9,hip,-.15,-.19);
  helmet(c,head,-17,hip-45,-.1,-.14+.04*Math.sin(18*t));
  sleeve(c,head,4,hip-17,20,hip-17,32,hip-25);
  for (const side of [-1,1]) trousers(c,-9+8*side,hip,4+16*side,-23,9+18*side,-12,true);
  c.save();c.translate(8,-10);c.scale(.81,.76);snowboard(c,head,false);c.restore();
  for (const i of [-1,1,0]) {
    const a=t*7+i*tau/3, x=-15+Math.cos(a)*28, y=-92+Math.sin(a)*5;
    c.save();c.translate(x,y);c.rotate(a*.5);
    fill(c,'#ffe349','M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z',2.5);c.restore();
  }
}
// A backside boardslide. The axis across the slope recedes diagonally
// into the scene, so both bindings and the near red tip stay visible.
function slideDeck(c,head,amount,gold) {
  const angle=Math.PI*.5*amount,side=Math.sin(angle),front=Math.cos(angle);
  const x=front+.38*side*(1-front), y=.42*side;
  c.save();
  c.transform(x,y,-side,.28*front,0,-4);
  snowboard(c,head,false,gold);
  c.restore();
  return [x,y];
}
function ride(c,head,t,pose,turns,boost,clearance,slide=0,gold=0) {
  const air=pose==='air',mix=(a,b)=>a+(b-a)*slide;
  const yaw=(turns-Math.round(turns))*(1-slide)*tau,s=Math.sin(yaw),f=Math.cos(yaw);
  const lift=air?Math.min(1,clearance/.22)*(1-slide):0;
  const pump=Math.sin(t*6),tuck=air?4*lift:boost?3:1.7*pump;
  const lean=mix(air?.12+.17*lift:boost?.28:.14+.06*pump,.28);
  const hip=mix(-28+tuck,-20+pump),px=mix(air?-3*f:-2,-6);
  const arm=(side)=>{
    const reach=air?36+lift*(side<0?16:-5):36;
    const handY=air?hip-20+lift*(side<0?-29:25):hip-(side<0?14:27)-4*pump;
    const back=side<0;
    sleeve(c,head,mix(px+15*side*f+lean*18,side*12),hip-19+s*side*2,
      mix(px+(25+lift*7)*side*f-6*s,back?-29:27),
      mix(hip-(air?13+lift*(back?20:-1):back?4:11)+s*side*5,hip-(back?24:17)),
      mix(px+reach*side*f-9*s,back?-47:44),mix(handY+s*side*7,hip-(back?34:22)+pump*2));
  };
  c.save();
  if (air) {
    c.translate(0,-40);c.rotate((-.29*f+.16*s)*lift);c.translate(0,40-6*lift);
  }
  const near=s<0?-1:1;
  arm(-near);
  // Hips and feet turn across the rail, shoulders stay open to the exit.
  let dx=f,dy=.28*s;
  if (slide) [dx,dy]=slideDeck(c,head,slide,gold);
  else {
    c.save();c.translate(0,-4);
    c.transform(f,dy,-s,.28*f*(1+lift),0,0);snowboard(c,head,air,gold);c.restore();
  }
  for (const side of [-near,near]) {
    const ax=(17+4*lift)*side*dx,ay=-4+20*side*dy;
    const kx=mix(f*side*(16+11*lift)-10*s+6*f,12+side*9);
    trousers(c,px+side*8*dx,hip,kx,hip+7-8*lift+s*side*3,ax,ay-7,side===near);
    boot(c,ax,ay,slide>.5?1:side*f<0?-1:1);
  }
  jacket(c,head,px,hip,mix(yaw+.31,.66),lean);
  arm(near);
  helmet(c,head,px+lean*39-2*s,hip-46,mix(yaw+.31,.82),lean*.48-.05);
  c.restore();
}
// Coordinates are in the same space as the jacket and boots. Each shape
// specifies the board centre, pitch and exposed base, the hips and twist,
// two bent knees, the free arm, and a grab measured along the board.
const grabs=[
  // Nose high, free arm swept back above the helmet.
  {deck:[21,-56,-1.25,1,.92],body:[-11,-43,-.26,.28,-.35],
   knees:[-27,-32,1,-69],free:[-47,-84,-71,-110],elbow:[27,-66],grip:40,side:1},
  // A low, wide split with one arm thrown straight up and a deep indy.
  {deck:[-6,-24,-.11,1,.92],body:[-9,-45,.33,.26,.21],
   knees:[-44,-55,33,-46],free:[43,-88,67,-103],elbow:[-35,-32],grip:-2,side:-1},
  // Tail to the shoulder, kick the nose down and reach across the sky.
  {deck:[-13,-50,.92,1,.95],body:[6,-48,.46,.36,.47],
   knees:[-7,-74,26,-31],free:[50,-78,77,-98],elbow:[-32,-58],grip:-47,side:-1},
  // Lay out into a bow, heels behind the hips and chest facing downhill.
  {deck:[-39,-62,1.38,.97,.96],body:[-1,-49,1.29,.62,.73],
   knees:[-8,-86,-3,-25],free:[39,-92,62,-110],elbow:[-17,-82],grip:-15,side:-1},
  // Invert the rider and sweep one glove down towards the snow.
  {deck:[8,-20,-.49,1,.94],body:[0,-53,.54,-.58,.4],
   knees:[-29,-27,30,-60],free:[-28,-93,-56,-125],elbow:[49,-56],grip:31,side:1}
];
function aerial(c,head,trick,amount,gold) {
  const g=grabs[trick-1],d=g.side;
  const mix=(a,b)=>a+(b-a)*amount;
  const tween=(a,b)=>a.map((v,i)=>mix(v,b[i]));
  const [x,y,a,length,depth]=tween([0,-9,-.21,1,.35],g.deck);
  const [px,py,lean,yaw,look]=tween([-4,-33,.21,.31,.06],g.body);
  const knees=tween([-21,-27,19,-30],g.knees);
  const co=Math.cos(a),si=Math.sin(a),r=Math.sin(lean),f=Math.cos(lean);
  const shoulder=k=>[px+20*r+13*k*f,py-20*f+13*k*r];
  const along=(s,v)=>[x+co*s*length-si*v,y+si*s*length+co*v];
  c.save();
  // The laid-out grab rolls past horizontal. In the inverted grab,
  // continue the rotation forwards instead of reversing it on release.
  const roll=trick===5?Math.PI*(2-amount):trick===4?.62*amount:trick===2?-.23*amount:0;
  if (roll) {
    c.translate(0,-52+(trick===4?12*amount:0));c.rotate(roll);c.translate(0,52);
  }
  const free=tween([-d*27,-53,-d*43,-62],g.free);
  sleeve(c,head,...shoulder(-d),...free);
  jacket(c,head,px,py,yaw,lean);
  for (const k of [-1,1]) {
    const [fx,fy]=along(k*mix(22,trick===2?31:22),-depth*10);
    const [kx,ky]=k<0?knees.slice(0,2):knees.slice(2);
    trousers(c,px+k*8*f,py+k*8*r,kx,ky,fx+8*si,fy-8*co,k>0);
    c.save();c.translate(fx,fy);c.rotate(a);boot(c,0,0,k);c.restore();
  }
  helmet(c,head,px+45*r,py-45*f,yaw,look);
  c.save();c.translate(x,y);c.rotate(a);c.scale(length,depth);
  snowboard(c,head,true,gold);
  line(c,'#89a4ca',1.8,-60,10,-46,11,-15,10,16,10,43,11);
  line(c,'#ccefff',1.8,-52,10,-28,10);
  c.restore();
  const hand=along(g.grip,Math.abs(g.grip)>50?-7:-depth*7);
  sleeve(c,head,...shoulder(d),...tween([d*29,-42],g.elbow),...tween([d*38,-35],hand));
  c.restore();
}
// Open the arms as the rider loses control. Throw the boots overhead
// first, then extend the body to meet the buried-helmet landing frame.
function tumble(c,head,p,gold) {
  const angle=Math.PI*(p*p*(3-2*p)),kick=Math.sin(p*Math.PI);
  c.save();c.translate(0,-54);c.rotate(angle);c.translate(0,54);
  const hip=-24-4*p;
  for(const d of [-1,1]) {
    sleeve(c,head,d*13,hip-19,d*(25+13*kick),-54+kick*d*8,
      d*(37+18*kick),-77+kick*(23+d*28));
    trousers(c,d*7,hip,d*(16+9*kick),hip+8,d*18,-11,d===1);
    boot(c,d*18,-4,d);
  }
  c.save();c.translate(0,-4);c.scale(1,.31);snowboard(c,head,false,gold);c.restore();
  jacket(c,head,0,hip,.2,0);
  helmet(c,head,0,hip-45,.2,-.16*kick);
  c.restore();
}
function spray(c,t,boost,rail,kind) {
  const sparks=kind==='bag'?['#8deaff','#f6ffff']:kind==='heli'?['#ff4f19','#ffbd71']:['#ffb321','#fff7b2'];
  for (let i=0;i<16;i++) {
    const age=(t*2.4+i*.618)%1;
    const x=-33-age*((boost?68:37)+i%6*4);
    const y=-4-age*(1-age)*(24+i%5*18);
    c.fillStyle=rail?sparks[1-i%2]:(i%4?'#fff':'#8dcaf9');
    c.fillRect(x,y,(i%3+2)*(boost?2.5:1),i%4+1);
  }
}

// Quantize motion like the other action sheets. Reuse the small frame buffers
// on long runs; only the snow spray follows the display refresh rate.
function sprite(head,pose,t,age,turns,boost,air,trick,slide,gold,kind,photo,stage,chain) {
  const rate=pose==='carry'?10:pose==='sit'?7:6;
  // Cache the still pause between the snow settling and the push up.
  const spillAge=age>=.82 && age<1.27?.82:age;
  const beat=pose==='air'?Math.round(turns*24)%24:pose==='tumble'?Math.round(age*18)
    :pose==='faceplant'?Math.round(spillAge*60):pose==='headplant'?Math.round(age*20):Math.floor(t*rate*8/tau)%8;
  const tilt=pose==='air'?Math.round(Math.min(1,air/.66)*4):0;
  // The real freeze and release window stay identical. Only the illustrated
  // follow-through differs within the remaining 320 ms of the trick.
  const steps=kind==='bag'?12:8;
  const hold=kind==='bag'?.045:kind==='heli'?.115:.08;
  const unwind=trick?Math.min(steps,Math.max(0,Math.round((age-hold)*48))):0;
  if (unwind===steps) trick=0;
  const cross=Math.round(slide*10),flash=Math.round(gold*4);
  // A challenge can show a local portrait and the same anonymous template
  // in one frame. Never reuse their faces or evict the whole pool on a swap.
  if (kind)head=skiKit(kind,photo,stage,chain,trick?0:beat);
  const source=kind?kind+':'+portraitID(photo)+':'+Number(stage>=.5)+':'+Number(head.stars):'ziwei:'+portraitID(head);
  if (kind && pose==='air')boost=false;
  const motion=trick?'freeze:'+trick+':'+unwind+':'+flash:pose+':'+beat+':'+tilt+':'+Number((pose==='ride'||pose==='rail')&&boost)+':'+cross+':'+flash;
  const key=source+':'+motion;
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
  if (kind && kind!=='male' && (pose==='ride' || pose==='rail' || pose==='air')) {
    const phase=pose==='air' && !trick?beat/24:0;
    twinRide(c,head,pose,trick?0:seconds,phase,boost,trick?1:tilt/4,trick?0:cross/10,flash/4,trick,1-unwind/steps,helmet);
  } else if (trick) aerial(c,head,trick,1-unwind/8,flash/4);
  else if (pose==='tumble') tumble(c,head,beat/18,flash/4);
  else if (pose==='headplant') headplant(c,head,beat/20);
  else if (pose==='carry') carry(c,head,seconds);
  else if (pose==='sit') seated(c,head,seconds);
  else if (pose==='faceplant') faceplant(c,head,beat/60);
  else ride(c,head,seconds,pose,pose==='air'?beat/24:0,boost,tilt*.055,cross/10,flash/4);
  stamp(c);frames.set(key,art);
  return art.canvas;
}
// y is the board contact line, already adjusted for a jump or rail.
export function drawBoarder(c,head,x,y,unit,t,{pose='ride',turns=0,age=0,air=1,boost=false,reduced=false,trick=0,diving=false,slide=pose==='rail'?1:0,gold=0,trail=false,kind='',photo=null,stage=0,chain=0,ghost=false,spot=0}={},fire=false,elapsed=0) {
  if (ghost) {
    photo=null;stage=chain=gold=0;fire=trail=false;
  }
  if (kind==='bag')fire=false;
  if (pose==='sit' || pose==='headplant' || pose==='faceplant')stage=0;
  if (diving && !reduced) pose='tumble';
  if (pose!=='air') trick=0;
  if (reduced) {t=turns=0;age=trick?0:pose==='headplant'?.45:pose==='faceplant'?.85:.9;}
  c.save();
  if (!ghost && !reduced && (pose==='ride'||pose==='rail')) {
    c.save();c.translate(x,y);c.scale(unit/100,unit/100);
    spray(c,t,boost,pose==='rail',kind);c.restore();
  }
  const sheet=sprite(head,pose,t,age,turns,boost,air,trick,reduced && pose!=='rail'?0:slide,gold,kind,photo,stage,chain);
  const u=unit/80;
  c.imageSmoothingEnabled=false;
  const left=Math.round(x-ox*u),top=Math.round(y)-oy*u;
  if (trail) drawTrail(c,unit,sheet,0,0,sheet.width,sheet.height,left,top,w*u,h*u);
  const echo=!ghost && !reduced && trick && elapsed<.16 && chain<=15;
  if (fire || echo) poseLight(c,sheet,left,top,w*u,h*u,echo?elapsed:null,fire?t:null,kind);
  c.drawImage(sheet,left,top,w*u,h*u);
  if (spot && !ghost) {
    // Catch the follow spot on the dancer herself, without washing out
    // transparent pixels, the ink outlines or the speed echoes behind her.
    c.globalCompositeOperation='screen';
    c.globalAlpha*=.28*spot;
    c.drawImage(sheet,left,top,w*u,h*u);
  }
  c.restore();
}

export function drawBoarderCard(canvas,art,t,{kind,photo}={}) {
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
  drawBoarder(c,art?.ziwei,x,base-air*unit,unit,t,
    {pose:height>0?'air':'ride',turns:jump*jump*(3-2*jump),air,kind,photo});
  c.restore();
}
