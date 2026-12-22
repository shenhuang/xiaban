import {drawWing} from './swan-wing.js?v=night95';
// The same fan of feathers stays attached to its shoulder while a swan
// takes shape. Everything is painted on the small stage canvas behind play.
const {cos,max,min,PI,round,sin}=Math;
const night={edge:'#b29afa',base:'#252049',fold:'#463177',shine:'#8868ca',tip:'#eadcff'};
const ice={edge:'#a5dfff',base:'#d5edff',fold:'#a9d8ff',shine:'#f6ffff',tip:'#ffffff'};
function ease(p) {
  const t=min(1,max(0,p));
  return t*t*(3-2*t);
}
function dot(c,col,x,y,s=1) {
  c.fillStyle=col;c.fillRect(round(x),round(y),s,s);
}
function flake(c,x,y) {
  c.beginPath();
  for(let j=0;j<6;j++) {
    const a=PI*j/3;
    c.moveTo(x,y);c.lineTo(x+3*cos(a),y+3*sin(a));
  }
  stroke(c,'#a1e6ff',1);
  dot(c,'#fff',x,y);
}

function gradient(c,y0,y1,...tints) {
  const g=c.createLinearGradient(0,y0,0,y1);
  tints.forEach((col,i)=>g.addColorStop(i/(tints.length-1),col));
  return g;
}
function stroke(c,col,width) {
  c.lineWidth=width;c.strokeStyle=col;c.stroke();
}
function fill(c,col) {
  c.fillStyle=col;c.fill();
}
function star(c,p,x,y,r) {
  c.save();c.translate(x,y);
  c.beginPath();
  for(let j=0;j<8;j++) {
    const a=j*PI/4,d=j%2?r*.21:r;
    c.lineTo(d*cos(a),d*sin(a)*(j%2?1:1.32));
  }
  c.closePath();
  fill(c,p===night?'#ffe493':'#d4ffff');
  dot(c,'white',0,0);
  c.restore();
}

// Endpoints of the flight feathers at the top and bottom of a stroke.
// The wrist follows the shoulder. The fine tips flex a little later.
const pinions=[
  [51,-68,70,-11],[58,-60,73,0],[62,-52,72,9],[65,-43,68,16],
  [65,-34,63,23],[62,-27,56,27],[57,-20,47,29],[51,-14,40,28],
  [42,-10,32,21],[34,-6,25,17],[25,-3,18,12],[16,0,12,8]
];
function wing(c,p,phase,far) {
  const dark=p===night;
  const elbow=cos(phase),wrist=cos(phase-.40);
  const ex=12-3*elbow,ey=-14-5*elbow;
  const wx=30-6*wrist,wy=-24-12*wrist;
  c.save();
  if(far) {
    c.translate(5,-2);c.rotate(.38);c.scale(.76,.94);
  }
  c.scale(-1,1);
  const rim=dark?'#ffe9a9':'#ffffff';
  const satin=gradient(c,-47,10,p.shine,p.fold,p.base,p.fold);
  c.lineJoin='round';
  const lineTint=dark?'#bb95ec':'#87bfea';
  for(let j=0;j<pinions.length;j++) {
    const f=j/pinions.length,lag=.5+.5*cos(phase-.58-f*.23);
    const [highX,highY,lowX,lowY]=pinions[j];
    const x=lowX+(highX-lowX)*lag,y=lowY+(highY-lowY)*lag;
    const rx=ex*(1-f),ry=ey*(1-f);
    const bow=3+lag*9,reach=.48+f*.12;
    const hx=rx+(x-rx)*reach,hy=ry+(y-ry)*reach;
    const cx=hx+(1-lag)*5,cy=hy+bow*(1-f);
    const shade=j%3?dark?'#b894f1':'#bcddff':rim;
    c.beginPath();c.moveTo(rx-6,ry+3);
    c.quadraticCurveTo(rx+6,ry-8,cx,cy-4);
    c.quadraticCurveTo(x-6,y+bow-2,x,y);
    c.bezierCurveTo(x-3,y+bow+7,cx+6,cy+8,rx-6,ry+3);
    c.closePath();stroke(c,lineTint,1.45);fill(c,satin);
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x-5,y+bow+2,cx+8,cy+5,rx+1,ry+3);
    c.quadraticCurveTo(cx+9,cy+9,x,y);
    fill(c,shade);
    if(!far && j%3===0)star(c,p,x-3,y+4,2.1);
  }
  // Satin coverts over the flight feathers, tapering into the shoulder.
  c.beginPath();c.moveTo(-6,1);
  c.bezierCurveTo(0,-13,ex,ey-5,wx,wy);
  c.quadraticCurveTo(wx+3,wy+9,wx+9,wy+12);
  c.quadraticCurveTo(wx+7,-2,9,5);
  c.closePath();fill(c,gradient(c,wy,3,p.shine,p.base,p.fold));
  for(let j=0;j<6;j++) {
    const f=j/6,dx=wx+6-f*17,dy=wy+3+f*(ey-wy+8);
    c.beginPath();c.moveTo(0,ey+8+f*11);
    c.quadraticCurveTo(dx-6,dy+7,dx+3,dy);
    c.quadraticCurveTo(dx-3,dy+11,0,ey+10+f*11);
    fill(c,j%2?p.fold:p.shine);
    if(j%2===0)star(c,p,dx,dy+2,1.75);
  }
  c.beginPath();c.moveTo(-4,0);c.bezierCurveTo(2,-11,ex,ey-5,wx,wy);
  stroke(c,rim,1.8);
  if(!far) {
    star(c,p,wx,wy,2.9);
    star(c,p,ex,ey+2,2.2);
  }
  c.restore();
}

// Long swept tail and a continuous curve from the breast into the neck.
// The two poses share a slender head so the silhouettes read at phone size.
const body=new Path2D('M-49 -2 Q-30 0 -18 -9 Q-11 -14 2 -12 C19 -14 2 -34 14 -48 C21 -57 33 -56 38 -50 Q40 -46 33 -46 C23 -50 15 -43 18 -32 C21 -21 25 -14 17 -5 C7 9 -12 8 -24 4 Q-35 2 -49 -2Z');
const light=new Path2D('M-40 -1 C-13 5 10 1 14 -12 C17 -23 5 -42 20 -49 C12 -39 17 -30 19 -22 C26 -1 4 15 -40 -1Z');
const crest=new Path2D('M9 -16 C16 -30 1 -44 22 -53 Q33 -56 38 -50 Q28 -54 22 -50 C8 -45 20 -22 9 -16');
const bill=new Path2D('M36 -50 Q42 -48 47 -42 Q41 -42 35 -46 Z');
const mask=new Path2D('M31 -50 Q37 -53 39 -49 L37 -45 L34 -46Z');
function paint(c,path,tint,outline,width=1) {
  if(outline) {c.strokeStyle=outline;c.lineWidth=width;c.stroke(path);}
  c.fillStyle=tint;c.fill(path);
}
function swan(c,p,phase) {
  const dark=p===night;
  c.save();c.lineJoin=c.lineCap='round';
  c.save();c.translate(0,-8);wing(c,p,phase+.42,true);c.restore();
  paint(c,body,gradient(c,-56,7,p.shine,p.base,p.base,p.fold),p.edge,2.75);
  paint(c,light,gradient(c,-40,6,p.tip,p.shine,p.fold));
  paint(c,crest,p.tip);
  paint(c,bill,dark?'#f15f58':'#ffad47','#361d3d',1.8);
  paint(c,mask,'#11112e');
  dot(c,dark?'#fff8c5':'#19152c',30,-51,2.5);
  c.beginPath();c.moveTo(-47,-2);c.bezierCurveTo(-32,1,-8,13,11,0);
  stroke(c,dark?'#ffe7b4':'#edffff',1.25);
  c.translate(1,-8);
  wing(c,p,phase,false);
  c.beginPath();c.moveTo(6,0);c.bezierCurveTo(-8,-12,-11,0,-35,-1);
  c.quadraticCurveTo(-10,12,6,0);fill(c,p.base);
  c.beginPath();c.moveTo(9,-3);c.quadraticCurveTo(1,6,-24,3);
  stroke(c,dark?'#ffd999':p.tip,1.7);
  star(c,p,4,1,3.7);
  c.restore();
}

// Luminous filaments leave the tail in a tapering arc. The specks follow the
// arc at different speeds so the trail keeps moving as the bird dissolves.
function wake(c,p,u,travel,t) {
  const dark=p===night;
  const len=u*(1.28+travel*1.31);
  const dust=dark?'#ffd898':'#ccf8ff';
  const glow=c.createRadialGradient(0,-u*.24,1,0,-u*.24,u*.72);
  glow.addColorStop(0,dark?'#a061ec8a':'#91ebff5b');
  glow.addColorStop(1,'#a586ff00');
  c.fillStyle=glow;c.fillRect(-u,-u,2*u,2*u);
  const curve=f=>u*(.12+.54*f*f+.21*sin(5.7*f+t*2.5));
  for(let j=0;j<3;j++) {
    const g=c.createLinearGradient(0,0,-len,0);
    g.addColorStop(0,dark?'#edc1ff':'#ffffff');
    g.addColorStop(.39,j===0?dust:dark?'#c084ffeb':'#a2dcffff');
    g.addColorStop(1,'#eedcff00');
    c.beginPath();c.moveTo(0,0);
    for(let i=1;i<=20;i++) {
      const f=i/20;
      c.lineTo(-f*len,curve(f)*f*(.56+j*.42));
    }
    stroke(c,g,j===0?1.55:.91);
  }
  for(let j=0;j<39;j++) {
    const f=(t*1.1+j*.321)%1;
    const x=-f*len,y=curve(f)*f+sin(28*f+j)*(.05+.16*f)*u;
    c.save();c.globalAlpha*=sin(PI*f);
    if(j%7===0) {
      if(dark)star(c,p,x,y,2.3);
      else flake(c,x,y);
    } else dot(c,j%3?dust:p.tip,x,y,j%4?1:1.6);
    c.restore();
  }
}

function bird(c,p,x,y,u,t,encore) {
  const left=p===night,side=left?-1:1,w=c.canvas.width;
  const morph=encore?0:ease((t-.35)/.28);
  const lift=encore?0:ease((t-.34)/.37);
  const glide=encore?0:max(0,(t-.67)/.95);
  const phase=(t-.67)*PI*3.65+(left?0:.56);
  const wideView=ease((x/u-.98)/.51);
  const start=left?min((.32+.16*wideView)*x,u*.97):min((w-x)*.45,1.43*u);
  const path=(left?x:w-x)+u*.82-start;
  const dx=start*lift+path*(left?glide**3:glide**1.8);
  // On a wide stage both top corners are occupied. The black wing
  // levels out below the hearts, the white bird banks under the rank.
  const rise=sin(glide*PI);
  const portrait=(left?122-41*glide:165-54*glide)-9*rise;
  const landscape=left?106-6*glide:165-20*rise+43*ease((glide-.36)/.35);
  const dy=portrait+(landscape-portrait)*wideView+3*sin(phase);
  const bx=x+side*dx,by=(y+.09*u)*(1-lift)+dy*lift;
  const flySize=min(u*(.0123-(left?.00155:.0006)*wideView),x/87);
  const span=min(u,(x-3)/1.22);
  const wide=(left?span:min(u,span*1.1))/70;
  const scale=encore?.89:1;
  const opacity=encore?.91*(1-ease((t-.26)/.29)):1;
  c.save();
  c.globalAlpha=opacity;
  if(morph>.1) {
    c.save();c.globalAlpha*=morph*(1-ease((glide-.72)/.28));
    c.translate(bx,by);c.scale(side,1);
    wake(c,p,u,glide,t);
    const size=flySize*(.69+.31*morph)*(1-.24*glide);
    c.scale(size,size);
    c.rotate(-.08-.13*glide+.04*sin(phase));
    swan(c,p,phase);
    c.restore();
  }
  if(morph<1) {
    c.translate(round(bx),round(by));
    const k=scale*(1-.55*morph);
    c.scale(side*k*wide,k*u/70);
    c.rotate(-1.1*morph);
    c.globalAlpha*=(1-morph);
    drawWing(c,left,ease(t/.20),t);
  }
  c.restore();
}
export function swanFlight(c,x,y,u,b,age) {
  const encore=b.chain>15;
  // Old saves have no entry tick. Use the active pose, never replay a
  // completed entrance. Later moves only reopen the feathers.
  let elapsed=age;
  if(!encore) {
    if(Number.isSafeInteger(b.swanTick) && b.ticks>=b.swanTick) elapsed=(b.ticks-b.swanTick)/120;
    else if(!b.glow) return;
  }
  if(elapsed>=(encore?.55:1.62)) return;
  bird(c,night,x,y,u,elapsed,encore);
  bird(c,ice,x,y,u,elapsed,encore);
}
