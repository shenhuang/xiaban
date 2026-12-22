import {drawWing} from './swan-wing.js?v=night95';
// The same fan of feathers stays attached to its shoulder while a swan
// takes shape. Everything is painted on the small stage canvas behind play.
const {cos,max,min,PI,round,sin}=Math;
const night={edge:'#b29afa',ink:'#16132f',base:'#252049',fold:'#463177',shine:'#8868ca',tip:'#eadcff'};
const ice={edge:'#a5dfff',ink:'#5381ba',base:'#d5edff',fold:'#a9d8ff',shine:'#f6ffff',tip:'#ffffff'};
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

// Keep a bent elbow even on the downstroke, and sweep the primaries
// behind the body. The far side leads the near side by part of a beat.
function beat(c,p,phase) {
  const raised=.5+.5*cos(phase);
  c.save();
  c.transform(-.5,-.027*sin(phase),.035*sin(phase),.22+.34*raised,0,0);
  c.rotate(.28-.42*raised);
  drawWing(c,p===night,1,phase*.16,true);
  c.restore();
}

// A crown, a curved swan neck and a soft, high breast. The rising wing
// sits between the tail and the neck, so the outline stays legible.
const shape=new Path2D('M-37 -13 C-20 -10 -13 -17 5 -10 C15 -7 3 -21 8 -31 C12 -40 25 -42 29 -32 Q31 -24 21 -27 C12 -29 24 -13 21 -3 C20 13 1 17 -15 10 Q-27 6 -33 -1 L-26 0 Q-34 -4 -37 -13Z');
const breast=new Path2D('M-26 0 Q-7 10 9 3 Q18 0 18 -11 Q24 2 12 8 Q-7 18 -26 0');
const neck=new Path2D('M10 -7 C16 -12 2 -25 13 -34 Q19 -39 25 -33 C14 -34 13 -27 16 -18 Q23 -3 9 1 Q14 -2 10 -7');
const bill=new Path2D('M27 -32 Q33 -31 38 -23 Q30 -25 26 -28 Z');
const cheek=new Path2D('M22 -31 Q26 -33 28 -31 L27 -27 Z');
const mantle=new Path2D('M-26 -3 Q-6 -24 12 -5 Q8 7 -16 5 L-10 2 Q-19 3 -27 0 L-20 -1Z');
function paint(c,path,tint,outline,width=1) {
  if(outline) {c.strokeStyle=outline;c.lineWidth=width;c.stroke(path);}
  c.fillStyle=tint;c.fill(path);
}
function swan(c,p,phase) {
  const dark=p===night;
  c.save();c.lineJoin='round';
  c.save();c.translate(5,-8);c.scale(.73,.83);c.rotate(.26);
  beat(c,p,phase+.55);c.restore();
  paint(c,shape,gradient(c,-36,14,p.fold,p.base,p.ink),p.edge,2.4);
  paint(c,breast,p.fold);
  paint(c,neck,p.shine);
  paint(c,bill,dark?'#f15f58':'#ffad47','#341e36',1.7);
  paint(c,cheek,'#120f2f');
  dot(c,dark?'#fff4c8':'#111333',22,-33,3.2);
  dot(c,'#fff',22,-33,1.15);
  // The tiara and the tiny pendant flash on the upstroke.
  c.beginPath();c.moveTo(12,-37);c.lineTo(9,-44);c.lineTo(15,-41);
  c.lineTo(17,-48);c.lineTo(20,-41);c.lineTo(25,-44);c.lineTo(23,-37);c.closePath();
  stroke(c,'#644375',1.6);fill(c,'#ffe58c');
  star(c,p,17,-46,3);
  c.beginPath();c.moveTo(11,-11);c.quadraticCurveTo(17,-12,21,-16);
  stroke(c,'#ffde93',1.65);
  star(c,p,18,-10,2.7);
  paint(c,mantle,gradient(c,-12,5,p.shine,p.base,p.fold));
  c.translate(6,-4);
  beat(c,p,phase);
  c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(-8,-14,-24,-8);
  c.quadraticCurveTo(-10,4,1,0);fill(c,p.fold);
  c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(-9,-7,-24,-8);
  stroke(c,dark?'#f5ca7d':p.tip,1.6);
  for(let i=0;i<3;i++) star(c,p,-6-i*6,-4-i,1.9);
  c.restore();
}

function wake(c,p,x,y,u,travel) {
  const side=p===night?-1:1;
  const len=u*(1.05+travel*1.22);
  c.save();c.translate(x,y);c.scale(-side,1);
  const glow=c.createRadialGradient(0,-u*.18,0,0,-u*.18,u*.69);
  glow.addColorStop(0,p===night?'#b47cffac':'#81d9ff91');
  glow.addColorStop(1,'#927fff00');
  c.fillStyle=glow;c.fillRect(-u,-u,2*u,2*u);
  for(let i=0;i<2;i++) {
    const g=c.createLinearGradient(0,0,len,0);
    g.addColorStop(0,p===night?i?'#ddb8ffaf':'#ffe593c4':'#defcffbc');
    g.addColorStop(1,'#cde5ff00');
    c.beginPath();c.moveTo(0,1);
    c.bezierCurveTo(.5*len,0,.65*len,u*(i?.16:.35),len,3);
    stroke(c,g,1.1);
  }
  for(let i=1;i<12;i++) {
    const a=(travel*1.45+i*.17)%1;
    const d=(.2+.8*a)*len;
    c.globalAlpha=(1-a*a)*min(1,a*7);
    const v=sin(d/u*4+i)*u*.09+u*(a*.35);
    if(i%3) dot(c,p.tip,d,v);else if(side<0) star(c,p,d,v,2.4);
    else flake(c,d,v);
  }
  c.restore();
}

function bird(c,p,x,y,u,t,encore) {
  const left=p===night,side=left?-1:1,w=c.canvas.width;
  const morph=encore?0:ease((t-.33)/.30);
  const lift=encore?0:ease((t-.32)/.35);
  const glide=encore?0:max(0,(t-.69)/.9);
  const phase=(t-.65)*PI*3.75+(left?0:.46);
  const wideView=ease((x/u-.98)/.51);
  const start=left?min((.31+.17*wideView)*x,u*.97):min((w-x)*.43,1.43*u);
  const path=(left?x:w-x)+u*.82-start;
  const dx=start*lift+path*(left?glide**3:glide**1.7);
  const arc=119-31*glide-13*sin(PI*glide);
  const dy=(left?arc+(87-arc)*wideView:157-11*glide-13*sin(PI*glide))+3*sin(phase);
  const bx=x+side*dx,by=(y+.09*u)*(1-lift)+dy*lift;
  const flySize=min(u*.015,x/74);
  const span=min(u,(x-3)/1.22);
  const wide=(left?span:min(u,span*1.1))/70;
  const scale=encore?.89:1;
  const opacity=encore?.91*(1-ease((t-.26)/.29)):1;
  c.save();
  c.globalAlpha=opacity;
  if(morph>.1) {
    c.save();c.globalAlpha=morph;
    wake(c,p,bx,by,u,glide);
    c.translate(round(bx),round(by));
    c.scale(side*flySize*morph,flySize*morph);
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
