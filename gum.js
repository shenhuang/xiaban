// One logical pixel is 1/64 of a runner. The left edge stays on the mouth
// while the bubble rounds out and rises a little under its own lift.
const {cos,sin,round,min,max,PI}=Math;
const rim='#b52573',pink='#ff52a0',light='#ffbbda',shine='#fffde9';
export const gumPop=1.03, gumEnd=1.4;
let layer,bubble;
function surface(size) {
  const c=document.createElement('canvas');
  c.width=c.height=size;
  const g=c.getContext('2d');
  g.imageSmoothingEnabled=false;
  return g;
}
function box(g,color,x,y,w=1,h=1) {
  g.fillStyle=color;
  g.fillRect(round(x),round(y),w,h);
}

// Paint each pixel only once to leave the middle translucent. Reflections
// on the two opposite rims keep their shape against both sky and ball pit.
function makeBubble() {
  const g=surface(40);
  for(let j=0;j<40;j++) for(let i=0;i<40;i++) {
    const x=i-19.5,y=j-19.5,d=Math.hypot(x,y);
    if(d>=20) continue;
    let c=d>18.6?rim:d>17.2?'#ff73ac':d>15.8?'#ff53a4db':
      d>13.5?'#ff76b5b8':'#ff8fc69c';
    if(d<=18.6 && d>16.9 && x+y<-7) c='#ffdaeb';
    if(d<=16.9 && d>14.9 && x+y>14) c='#ffb4bf';
    if(d<=13.5 && Math.hypot(x+3,y+4)<12) c='#ff9ad4a3';
    if(d<15 && d>11.8 && x< -2 && y< -4) c=shine;
    if(d<15.9 && d>14.2 && x>3 && y>6) c='#fff2ce';
    box(g,c,i,j);
  }
  box(g,shine,19,5,3,2);
  box(g,shine,5,18,2,3);
  box(g,'#fff4fc',27,29,2,2);
  return g.canvas;
}
function glint(g,x,y,r) {
  if(r<1) return;
  for(let i=-r;i<=r;i++) {
    const w=round(.82*r*(1-Math.abs(i)/r)**3);
    box(g,'#ff9d68',x-w-1,y+i,2*w+3);
    box(g,shine,x-w,y+i,2*w+1);
  }
}
function burst(g,p) {
  const fly=p*(2-p);
  // The rim tears into curved ribbons, then curls up into falling droplets.
  for(let i=0;i<11;i++) {
    const a=i*2*PI/11-.24;
    const r=17+(15+i*7%13)*fly;
    const half=round((i%3===0?1:4)*(1-p)**2);
    const size=round((i%2?1.9:1.2)*(1-p*p));
    const drift=p*sin(i*5)*7;
    const dy=p*p*9;
    for(let edge=1;edge>=0;edge--) {
      for(let j=-half;j<=half;j++) {
        const b=a+j*.052;
        const x=56+r*cos(b)+drift,y=53+r*sin(b)+dy;
        const w=size+edge;
        box(g,edge?rim:pink,x-w,y-w,2*w+1,2*w+1);
        if(!edge && size) box(g,light,x-1,y-size,2);
      }
    }
  }
  glint(g,56,53,round(12*max(0,1-3.5*p)));
  for(let i=0;i<5;i++) {
    const a=i*2*PI/5-.5,r=10+fly*(i%2?24:18);
    const s=round((i%2?5:7)*max(0,sin(PI*(p+.08-i*.04))));
    glint(g,56+cos(a)*r,53+sin(a)*r,s);
  }
}

export function drawGum(ctx,x,y,unit,age,reduced=false) {
  if(!(age>=0 && age<gumEnd)) return;
  const g=layer ||= surface(112);
  g.clearRect(0,0,112,112);
  const p=(age-gumPop)/(gumEnd-gumPop);
  if(p<0 || reduced) {
    const t=min(1,age/.90);
    const size=round(4+36*t*t*(3-2*t));
    const wobble=reduced?0:round(sin(age*17)*t);
    const h=size-wobble;
    g.drawImage(bubble ||= makeBubble(),36,56-round(h/2+3*t),size+wobble,h);
    if(!reduced && age>.62) glint(g,36+size*.86,56-h*.45,round(4*sin((age-.62)*7.6)));
  } else burst(g,p);
  const scale=unit/64;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  if(p>=0) ctx.globalAlpha*=reduced?1-p:min(1,(1-p)/.35);
  ctx.drawImage(g.canvas,round(x-36*scale),round(y-56*scale),round(112*scale),round(112*scale));
  ctx.restore();
}
