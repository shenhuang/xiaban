import {freezeTicks,glowDuration} from './snowboard.js?v=night91';

// The clock keeps ticking through the 15-step freeze without advancing
// physics. Saving and resuming a grab therefore preserves its entire beat.
export const grabElapsed=b=>(freezeTicks-(b.freeze||0))/120+glowDuration-b.glow;
const tau=2*Math.PI;
export function impact(t) {
  return t>0 && t<.16?Math.sin(t*Math.PI/.16)**2:0;
}

// Pixel glints converge and stop. The same single accent confirms both
// a grab on the slope and a repeat at the current rank.
export function focusLight(c,x,y,r,t,n) {
  const p=Math.min(1,t/.105),hit=impact(t);
  const px=Math.max(1,Math.round(r/28));
  c.save();c.translate(Math.round(x),Math.round(y));
  for (let i=0;i<n;i++) {
    const a=(i+.45)*tau/n,dx=Math.cos(a),dy=Math.sin(a);
    const d=r*(.49+.78*(1-p)**2+(i%2)*.09);
    for (let j=2;j>=0;j--) {
      const size=px*(j===0?2:1),m=d+j*(1-p)*.10*r;
      c.globalAlpha=(1-p*p)*(1-j*.32);
      c.fillStyle=j?'#ffb21c':'#fffddd';
      c.fillRect(Math.round(dx*m-size/2),Math.round(dy*m-size/2),size,size);
    }
  }
  c.globalAlpha=.64*hit;
  const light=c.createRadialGradient(0,0,0,0,0,r);
  light.addColorStop(0,'#ffffe4');light.addColorStop(.4,'#ffdf46');
  light.addColorStop(1,'#ffbe2200');
  c.fillStyle=light;c.fillRect(-r,-r,2*r,2*r);c.restore();
}

export function spinHalo(c,x,y,u,left,tier,still,elapsed) {
  if (!still && elapsed<.16) focusLight(c,x,y-u*.53,.67*u,elapsed,6+tier*2);
  const age=still?.22:1-left;
  const r=u*(.68+(still?0:.16*Math.max(0,1-elapsed/.10)**2));
  const px=Math.max(1,Math.round(u/64));
  c.save();
  c.translate(Math.round(x),Math.round(y-u*.53));
  c.globalAlpha=Math.min(1,left*2.25);
  const light=c.createRadialGradient(0,0,r*.26,0,0,r*1.19);
  light.addColorStop(0,'#fff8c9');
  light.addColorStop(.6,'#ffdf5e');
  light.addColorStop(1,'#ffb41c00');
  c.fillStyle=light;
  c.save();c.globalAlpha*=[.13,.20,.34,.66,.72,.75][tier];
  c.fillRect(-1.2*r,-1.2*r,2.4*r,2.4*r);
  c.restore();
  c.scale(px,px);
  const box=(a,b,w,h,tint)=>{
    c.fillStyle=tint;
    c.fillRect(Math.round(a),Math.round(b),w,h);
  };
  if (tier>=3) {
    for (const [size,color] of [[5,'#ffb32d42'],[3,'#ee981d'],[2,'#ffef76'],[1,'#fffeda']]) {
      for (let i=0;i<192;i++) {
        if (tier===3 && i%24>=18) continue;
        const a=i*tau/192+.16*age;
        box(Math.cos(a)*r/px-size/2,Math.sin(a)*r/px-size/2,size,size,color);
      }
    }
  }
  const count=[3,4,7,10,10,10][tier];
  for(let i=0;i<count;i++) {
    const a=(i+.5)*tau/count-.14*age;
    const d=r*(i%2?.93:1.04)/px;
    const dx=d*Math.cos(a),dy=d*Math.sin(a);
    const k=i%3===0 && tier>=2?3:2;
    box(dx-k-1,dy-1,2*k+3,3,'#ffa821');
    box(dx-1,dy-k-1,3,2*k+3,'#ffa821');
    box(dx-k,dy,k*2+1,1,'#fffde2');
    box(dx,dy-k,1,k*2+1,'#fffde2');
  }
  c.restore();
}

// Draw short tongues from the actual moving silhouette in a small pixel
// mask behind the suit. No screen-space flash or tint over the rider's face.
let mask;
export function poseLight(c,sheet,x,y,w,h,elapsed,fireTime) {
  if (!mask) {
    const buffer=document.createElement('canvas');
    buffer.width=76;buffer.height=72;
    mask=buffer.getContext('2d');
    mask.imageSmoothingEnabled=false;
  }
  mask.clearRect(0,0,76,72);
  mask.drawImage(sheet,0,0,76,72);
  mask.globalCompositeOperation='source-in';
  if (elapsed!=null) {
    // Scale the gold silhouette about the rider's chest, never the sprite.
    const spread=.18*Math.max(0,1-elapsed/.11)**2;
    mask.fillStyle=elapsed<.065?'#ffbf22':'#fff399';mask.fillRect(0,0,76,72);
    c.save();c.globalAlpha*=.36+.55*impact(elapsed);
    c.translate(x+w*.5,y+h*.49);
    c.scale(1+spread,1+spread);
    const rim=w*(.005+.009*impact(elapsed));
    for (const [dx,dy] of [[0,-rim],[0,rim],[rim,0],[-rim,0]])
      c.drawImage(mask.canvas,-w*.5+dx,-h*.49+dy,w,h);
    c.restore();
  }
  // The rank outlasts the grab. Follow the course clock for the flames
  // and keep a fixed frame when reduced motion is requested.
  if (fireTime!=null) {
    const phase=Math.floor(fireTime*18),px=w/76,py=h/72;
    for (const [scale,color] of [[1,'#ff920b'],[.7,'#ffda18'],[.38,'#fff697']]) {
      mask.fillStyle=color;mask.fillRect(0,0,76,72);
      // Offset the whole silhouette so the rim follows gloves, knees and
      // boots through a turn, including when the rider is upside down.
      for (const dx of [-1,1]) {
        c.drawImage(mask.canvas,x+dx*2.3*px*scale,y-1.7*py*scale,w,h);
        c.drawImage(mask.canvas,x+dx*1.6*px*scale,y+1.4*py*scale,w,h);
      }
      const drift=Math.round(scale*2);
      for (let i=5;i<71;i+=2) {
        const t=phase*.44+i*.55;
        const tip=Math.max(0,Math.cos(.87*i+.7*Math.sin(t)));
        const length=Math.round((3+tip*(4+2*Math.sin(t))+Math.cos(t*1.7))*scale);
        c.drawImage(mask.canvas,i,0,2,72,x+(i-drift)*px,y-length*py,2*px+.25,h);
      }
    }
  }
  mask.globalCompositeOperation='source-over';
}
