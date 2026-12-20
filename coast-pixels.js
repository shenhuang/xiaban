// Shared pixel primitives. All layers draw on the same low resolution grid.
const {round,ceil,abs}=Math;
export const wrap=(n,w)=>n-w*Math.floor(n/w);

export function random(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function surface(w,h) {
  const el=document.createElement('canvas');
  el.width=w; el.height=h;
  return el.getContext('2d');
}
export function rect(c,color,x,y,w=1,h=1) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
export function gradient(c,y,h,colors) {
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  rect(c,g,0,y,c.canvas.width,h);
}
// Hard-edged ellipses double as leafy crowns, rocks and rolling foam.
export function oval(c,color,x,y,rx,ry) {
  ry=Math.max(1,round(ry));
  c.fillStyle=color;
  for(let i=-ry;i<=ry;i++) {
    const k=round(rx*Math.sqrt(1-(i/(ry+.2))**2));
    c.fillRect(round(x)-k,round(y)+i,2*k+1,1);
  }
}
export function line(c,color,x,y,a,b,thickness=1) {
  const n=ceil(Math.max(abs(a-x),abs(b-y))) || 1;
  c.fillStyle=color;
  for(let i=0;i<=n;i++) c.fillRect(round(x+(a-x)*i/n),round(y+(b-y)*i/n),thickness,thickness);
}
export function glow(c,x,y,r,light,edge='#fffeec00') {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,light);
  g.addColorStop(1,edge);
  rect(c,g,x-r,y-r,r*2,r*2);
}
export function tile(c,strip,scroll,y=0) {
  const image=strip.canvas;
  for(let x=-wrap(round(scroll),image.width);x<c.canvas.width;x+=image.width) c.drawImage(image,x,y);
}
export function shine(c,x,y,r=2,color='#fffdd5') {
  rect(c,color,x-r,y,r*2+1);
  rect(c,color,x,y-r,1,r*2+1);
}
