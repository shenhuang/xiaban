// Coordinates match the 2560 × 720 river panoramas. Motion is entirely a
// function of active game time so pausing never advances a burst or a cabin.
const turn=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));
const lanterns=[[12,92,1.15],[409,67,1.37],[442,24,.8],[903,58,1.53],[927,31,.71],
  [1371,35,1.25],[1869,60,1.48],[1903,28,.82],[2285,30,1.1],[2538,56,1.62]];
const colors=['#ffbd48','#ff587d','#ffbf79','#a1ecff','#ff88e5'];
const flashes=[[73,143,62],[324,115,65],[390,214,40],[539,197,74],[693,118,103],
  [815,158,52],[965,118,66],[1100,178,68],[1252,118,60],[1388,193,47],[1537,145,102],
  [1675,94,69],[1825,182,62],[2018,121,97],[2188,164,72],[2315,202,51],[2430,111,91],[2512,228,42]];
// Precompute three-dimensional spark directions, projected onto the skyline.
const rays=Array.from({length:116},(_,i)=>{
  const angle=i*2.3999632, z=(2*i+1)/116-1;
  const spread=Math.sqrt(1-z*z)*(.91+.12*Math.sin(i*18.51));
  return {dx:Math.cos(angle)*spread,dy:Math.sin(angle)*spread,
    drag:1.85+.25*Math.sin(i*4.13),life:1.15+.84*((i*43)%109)/109};
});
function dot(c,x,y,size,color) {
  c.fillStyle=color;
  c.fillRect(Math.round(x-size/2),Math.round(y-size/2),size,size);
}
function glow(c,x,y,r,color,strength) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.globalAlpha=strength;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function burst(c,x,y,r,t,index) {
  const duration=4.9+.32*(index%3);
  const clock=t+1.33+index*2.37;
  const cycle=Math.floor(clock/duration);
  const age=clock%duration-.88;
  if (age>2.15) return;
  const color=colors[(index+cycle)%colors.length];
  const drift=6*Math.sin(cycle*3+index*5);
  x+=drift;y+=12*Math.cos(cycle*5+index);
  if (age<0) {
    for (let i=0;i<17;i++) {
      const f=clamp(1+(age-i*.013)/.88);
      const px=x+drift*(1-f)*2, py=y+(312-y)*(1-f)*(1-.48*f);
      c.globalAlpha=(1-i/17)*f;
      dot(c,px+Math.sin(i*17)*i*.09,py,i===0?3:1.5,i<3?'#fff8bd':color);
      if (i===0) glow(c,px,py,7,'#fff185',.55*f);
    }
    return;
  }
  const hot=Math.exp(-age*4);
  const brightness=clamp(1-age*.58);
  glow(c,x,y,r*1.38,color,brightness*.21+hot*.35);
  glow(c,x,y,5+hot*20,'#fff4ba',hot);
  for (let i=0;i<rays.length;i++) {
    const ray=rays[i];
    if (age>=ray.life) continue;
    const length=r*(1-Math.exp(-age*ray.drag));
    const tipX=x+ray.dx*length+age*age*drift*.5;
    const tipY=y+ray.dy*length+age*age*17;
    const alpha=clamp((ray.life-age)*1.85)*(.76+.23*Math.sin(i*6.73+t*18));
    c.globalAlpha=alpha;
    dot(c,tipX,tipY,i%5===0?2.4:1.7,i%4===0?color:'#fff7b8');
    if (i%3===0 && age>1) continue;
    const tail=Math.max(0,age-.055-.15*brightness);
    const l0=r*(1-Math.exp(-tail*ray.drag));
    const x0=x+ray.dx*l0+tail*tail*drift*.5;
    const y0=y+ray.dy*l0+tail*tail*17;
    c.strokeStyle=i%3?color:'#ffe69a';
    c.lineWidth=i%5===0?1.4:.95;c.globalAlpha=alpha*.79;
    c.beginPath();c.moveTo(x0,y0);c.lineTo(tipX,tipY);c.stroke();
  }
  // Shimmer follows the burst in the water and dies away with it.
  for(let j=0;j<25;j++) {
    const v=j/25,xx=x+Math.sin(j*67+t*3.3)*(6+v*38);
    c.fillStyle=j%4===0?'#ffedb7':color;
    c.globalAlpha=(hot+.72*brightness)*(.15+.23*Math.cos(j*3.4+t*7)**2)*(1-v*.82);
    c.fillRect(xx-6,498+j*6+Math.sin(t*2+j)*2,7+(j%7)*3,1+j%3);
  }
}
function lantern(c,x,y,k,t) {
  c.save();
  c.translate(x,0);c.rotate(.082*Math.sin(t*1.5+x*.12));
  c.strokeStyle='#dc7634';c.lineWidth=1.7;c.beginPath();c.moveTo(0,0);c.lineTo(0,y);c.stroke();
  c.translate(0,y);c.scale(k,k);
  glow(c,0,0,31,'#ff4528',.45+.09*Math.sin(t*3+x));c.globalAlpha=1;
  for (const [rx,ry,color] of [[17,15,'#81192b'],[16,14,'#eb1528'],[12,13,'#ff3919'],[6,13,'#ff6223']]) {
    c.beginPath();c.ellipse(0,0,rx,ry,0,0,turn);c.fillStyle=color;c.fill();
    c.lineWidth=1.2;c.strokeStyle=rx===17?'#590c2a':'#ff9340';c.stroke();
  }
  c.fillStyle='#ffcc57';c.fillRect(-7,-16,14,3);c.fillRect(-7,13,14,3);
  c.fillStyle='#ffe590';c.fillRect(-6,-15,8,1);c.fillRect(-6,13,11,1);
  c.translate(0,16);c.rotate(.2*Math.sin(t*2.35+x*.16));
  dot(c,0,3,4,'#ffe877');
  for (let i=-2;i<=2;i++){
    c.fillStyle=i%2?'#f73919':'#ffc13d';c.fillRect(1.5*i,5,1.2,9-Math.abs(i));
  }
  c.restore();
}
export function festivalSky(c,offset,span,t) {
  c.save();c.globalCompositeOperation='lighter';
  for(const [i,[x,y,r]] of flashes.entries()) {
    if (x+r+20>=offset && x-r-20<=offset+span) burst(c,x,y,r,t,i);
  }
  // Little sky lanterns rise slowly, separate from the hanging ones.
  for (let i=0;i<24;i++) {
    const a=(t*.037+i*.38)%1;
    const x=i*109+20+Math.sin(i+t*.6)*8;
    if (x<offset-12||x>offset+span+12) continue;
    const y=309-a*292;
    const v=Math.min(1,5*a,5*(1-a));
    glow(c,x,y,9,'#ff6d1f',v*.36);
    c.globalAlpha=v;
    dot(c,x,y,4,'#ff6719');dot(c,x,y+2,1.7,'#fff3b6');
  }
  c.restore();
  for(const [x,y,k] of lanterns) {
    if (x+40>=offset && x-40<=offset+span) lantern(c,x,y,k,t);
  }
}
export function ferrisWheel(c,t) {
  c.save();c.translate(1780,365);
  const lights=['#ff86b9','#99fff3','#ff9ff8','#fff9b2','#a5a4ff'];
  const spin=turn*t/42;
  for (const r of [73,81]) {
    c.lineWidth=r===73?1.5:3;c.strokeStyle=r===73?'#fb9bda':'#ffb5e7';
    c.beginPath();c.arc(0,0,r,0,turn);c.stroke();
  }
  for (let i=0;i<48;i++){
    const a=spin+i*turn/48,dx=Math.cos(a),dy=Math.sin(a);
    const color=lights[i%lights.length];
    c.strokeStyle=color;c.lineWidth=1;c.beginPath();
    c.moveTo(dx*81,dy*81);c.lineTo(73*Math.cos(a+.13),73*Math.sin(a+.13));
    if(i%2===0)c.lineTo(10*dx,10*dy);
    c.stroke();
    if(i%3===0) {
      const x=dx*82,y=dy*82;
      // Cabins remain upright as the attachment point rotates.
      glow(c,x,y,12,color,.55);c.globalAlpha=1;
      c.fillStyle='#251743';c.fillRect(x-5,y-3,10,9);
      c.fillStyle=color;c.fillRect(x-4,y-2,8,7);c.fillStyle='#fff7df';c.fillRect(x-3,y-1,6,3);
    } else dot(c,dx*81,dy*81,2.5,color);
  }
  c.restore();
}
