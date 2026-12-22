import {freezeTicks,glowDuration} from './snowboard.js?v=night92';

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
export function poseLight(c,sheet,x,y,w,h,elapsed,fireTime,kind) {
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
    // The silhouette moves, never the actual rider.
    const ice=kind==='bag',steel=kind==='heli';
    const spread=ice?.035:steel?0:.18*Math.max(0,1-elapsed/.11)**2;
    mask.fillStyle=ice?'#d0faff':steel?'#ff7638':elapsed<.065?'#ffbf22':'#fff399';
    mask.fillRect(0,0,76,72);
    c.save();c.globalAlpha*=ice?.47*Math.sin(Math.PI*elapsed/.16):.36+.55*impact(elapsed);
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
    const steel=kind==='heli';
    const layers=steel?[[1,'#f43117'],[.55,'#ff8e35'],[.23,'#ffe4aa']]:
      [[1,'#ff920b'],[.7,'#ffda18'],[.38,'#fff697']];
    for (const [scale,color] of layers) {
      mask.fillStyle=color;mask.fillRect(0,0,76,72);
      // Offset the whole silhouette so the rim follows gloves, knees and
      // boots through a turn, including when the rider is upside down.
      for (const dx of [-1,1]) {
        c.drawImage(mask.canvas,x+dx*2.3*px*scale,y-1.7*py*scale,w,h);
        c.drawImage(mask.canvas,x+dx*1.6*px*scale,y+1.4*py*scale,w,h);
      }
      if (steel) {
        // Short pulses of exhaust vent aft, parallel to the direction of travel.
        for (let j=24;j<52;j+=4) {
          const thrust=(j+phase)%5;
          c.drawImage(mask.canvas,0,j,76,2,x-(5+thrust)*px*scale,y+j*py,w,py*2);
        }
        continue;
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

// An unfolding fan of pixel feathers and a pair of breech blocks give
// the two special riders distinct rhythms inside the same release window.
export function signature(c,x,y,u,kind,tier,elapsed,still) {
  const ice=kind==='bag',t=still?.18:elapsed;
  const life=ice?.62:.42;
  if (t>=life) return;
  c.save();
  c.translate(Math.round(x),Math.round(y-u*.53));
  c.scale(u/80,u/80);
  const fade=Math.min(1,(life-t)/(ice?.35:.21));
  const box=(tint,a,b,w=1,h=1)=>{
    c.fillStyle=tint;
    c.fillRect(Math.round(a),Math.round(b),w,h);
  };
  if (ice) {
    const p=Math.min(1,t/.32);
    const lift=p*p*(3-2*p);
    // The outer quills trace a wing. The shorter ones open slightly later.
    const fan=[1,2,3,4,5,6][tier];
    for (const side of [-1,1]) {
      c.save();c.scale(side,1);
      for(let j=fan-1;j>=0;j--) {
        const w=50+11*lift-j*3,tip=2-33*lift+j*8;
        const alpha=fade*(.48+.07*tier)*(1-j*.07);
        c.globalAlpha=alpha;
        for(let i=0;i<=w;i+=2) {
          const q=i/w;
          const dy=18+(tip-18)*q+Math.sin(q*Math.PI)*(6+j);
          const h=1+Math.round(6*Math.sin(Math.PI*q));
          box('#7464cb',i,dy+1,2,h+1);
          box(j%2?'#adccff':'#98edff',i,dy,2,h);
          box('#ffffff',i,dy-1,2,2);
        }
        const sx=w+3,sy=tip-4;
        box('#eeffff',sx-2,sy,5,1);box('#fff',sx,sy-3,1,7);
      }
      c.restore();
    }
    // Tiny feathers drift up after the pose, without another flash.
    for (let i=0;i<2+tier;i++) {
      const a=i*2.4,xx=Math.cos(a)*57+5*Math.sin(a+6*t),yy=34*Math.sin(a)+18-88*t;
      c.globalAlpha=fade*.9;
      box('#97c2ff',xx-2,yy,4,2);
      box('#fff',xx,yy-2,2,3);
      box('#eadaff',xx-3,yy+2,2,1);
    }
  } else {
    const close=Math.max(0,1-t/.082)**2;
    const lock=Math.max(0,1-Math.abs(t-.086)/.060);
    // Contract sharply to a hard stop, with a single recoil at contact.
    const span=47+Math.round(19*close-3*lock);
    for (const side of [-1,1]) {
      c.save();c.scale(side,1);
      c.globalAlpha=fade;
      for(const sign of [-1,1]) {
        c.save();c.scale(1,sign);
        const reach=8+2*tier;
        box('#0e1932',span-reach,32,reach+3,6);
        box('#0e1932',span-3,22,6,12);
        box('#7892a5',span-reach+1,33,reach+1,4);
        box('#c6e3f0',span-2,23,4,13);
        box('#ff5921',span-reach+2,32,reach-1,2);
        box('#ffb453',span-4,24,2,9);
        if (lock>.2) box('#fffce2',span-reach,32,reach,2);
        c.restore();
      }
      for(let j=0;j<tier;j++)
        box(lock>.25?'#fff8cf':'#ff6935',span+1,-(tier-1)*3+j*6,6,3);
      if (t>.075 && !still) {
        const d=(t-.075)*105;
        for(let j=0;j<3+tier;j++){
          const a=j*2.4,dx=span-5+d*Math.cos(a),dy=(j%2?31:-31)+d*Math.sin(a)+d*d*.018;
          box('#ff4c0b',dx-2,dy,5,2);
          box('#fff0ac',dx,dy,3);
        }
      }
      c.restore();
    }
  }
  c.restore();
}
