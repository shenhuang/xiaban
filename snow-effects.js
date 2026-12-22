import {freezeTicks,glowDuration,trickTier} from './snowboard.js?v=night87';

// Keep the snowboard and the rider legible. The first two rewards are
// glints, the third a broken ring and the last two the same narrow gold rim.
const tau=2*Math.PI;
export function spinHalo(c,x,y,u,left,tier,still) {
  const age=still?.22:1-left;
  const r=u*(.64+.095*(1-(1-age)**3));
  const px=Math.max(1,Math.round(u/64));
  c.save();
  c.translate(Math.round(x),Math.round(y-u*.53));
  c.globalAlpha=Math.min(1,left*2.25);
  const light=c.createRadialGradient(0,0,r*.26,0,0,r*1.19);
  light.addColorStop(0,'#fff8c9');
  light.addColorStop(.6,'#ffdf5e');
  light.addColorStop(1,'#ffb41c00');
  c.fillStyle=light;
  c.save();c.globalAlpha*=[0,.18,.34,.71,.77,.77][tier];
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
  const count=[0,4,7,10,10,10][tier];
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

// Slanted arcade letters drawn on a ten-by-fourteen grid. Layer the
// outlines before filling the faces so adjacent S's share one shadow.
const letters={
  B:'M0 0H9V1H10V6H9V8H10V13H9V14H0ZM3 3V6H7V3ZM3 8V11H7V8Z',
  A:'M0 14V4H1V2H2V0H8V2H9V4H10V14H7V10H3V14ZM3 7H7V4H6V3H4V4H3Z',
  S:'M1 0H10V3H3V5H4V6H9V7H10V13H9V14H0V11H7V9H6V8H1V7H0V1H1Z'
};
const glyphs={};
function flames(c,width,elapsed,fierce) {
  const n=fierce?8:3;
  for(let i=0;i<n;i++) {
    const x=(i+.5)*width/n;
    const t=elapsed*22+i*4.7;
    const h=(fierce?6:5)+(i%3===0?1:0)+Math.round(1.3*Math.sin(t)+Math.sin(.62*t+1));
    const bend=Math.round(Math.sin(t*.62)*1.4);
    c.fillStyle='#f5980a';c.fillRect(x-2.5,3-h,5,h);
    c.fillRect(x-1.4+bend,1-h,2.8,3);
    c.fillRect(x-.6+bend,-h,1.2,2);
    c.fillStyle='#ffe21f';c.fillRect(x-1.6,4-h,3.2,h);
    c.fillRect(x-.7+bend,2-h,1.4,3);
    c.fillStyle='#fff8af';c.fillRect(x-.7,5-h,1.4,h);
    if (fierce && Math.sin(t)>.35) {
      c.fillStyle='#fff7a2';c.fillRect(x+bend*2,-h-3,1.5,1.5);
    }
  }
}
// Keep the grade and the rider in sync through the brief pose freeze,
// including the remaining ticks when resuming a saved run.
export const grabElapsed=b=>(freezeTicks-(b.freeze||0))/120+glowDuration-b.glow;
const grades=['','','B','A','S','SSS'];
export function updateSnowScore(canvas,b,still) {
  const tier=b.glow>0 ? trickTier(b.chain) : 0;
  const elapsed=grabElapsed(b);
  const hud=canvas.parentElement;
  const pulse=Math.max(0,1-Math.min(elapsed,.9-(b.edgeFlash||0))/.30);
  hud.classList.toggle('scoring',pulse>0);
  // Pulse the number alone. The grade has its own entrance, with room
  // for the widest outline even on narrow phones.
  if (!still && pulse) hud.style.setProperty('--score-pop',1+.10*pulse*pulse);
  else if (hud.style.length) hud.style.removeProperty('--score-pop');
  const name=grades[tier];
  if (!name) {
    if (!canvas.hidden) canvas.hidden=true;
    return;
  }
  if (canvas.hidden) canvas.hidden=false;
  if (canvas.getAttribute('aria-label')!==name) canvas.setAttribute('aria-label',name);
  const c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  const glyph=glyphs[name[0]] ||= new Path2D(letters[name[0]]);
  const width=name.length*11-1;
  const k=tier>=4?3.85:4;
  const t=still?.25:elapsed;
  const punch=tier>=4 && !still?Math.max(0,1-t/.20):0;
  const scale=1+.43*punch*punch;
  const cool=tier===2;
  c.save();
  c.translate(canvas.width/2,110);
  c.globalAlpha=Math.min(1,b.glow/.12);
  // The large faint copies arrive just behind the shrinking letter.
  const stamp=(size,alpha,echo)=>{
    c.save();c.scale(k*size,k*size);c.globalAlpha*=alpha;
    c.transform(1,0,-.19,1,-width/2+1.33,-7);
    c.lineJoin='round';
    const print=(fill,stroke,weight)=>{
      c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=weight;
      for(let i=0;i<name.length;i++) {
        c.save();c.translate(i*11,0);
        if (weight) c.stroke(glyph);
        c.fill(glyph,'evenodd');
        c.restore();
      }
    };
    if (echo) print('#fff4a1','#ffb30c',1.8);
    else {
      if (tier>=4) flames(c,width,t,tier===5);
      const face=c.createLinearGradient(0,0,0,14);
      face.addColorStop(0,'#fff');
      face.addColorStop(.4,cool?'#baffff':'#fff8a0');
      face.addColorStop(.52,cool?'#50c7ff':'#ffad12');
      face.addColorStop(1,cool?'#e4fff9':'#fff475');
      c.save();c.translate(0,1);print('#40214a','#281936',3);c.restore();
      print('#573426','#281936',2.5);
      print(face,cool?'#67eeff':'#ffe346',.6);
    }
    c.restore();
  };
  if(punch>0) {
    stamp(scale+.53,.17*punch,true);
    stamp(scale+.26,.35*punch,true);
  }
  stamp(scale,1,false);
  c.restore();
}

// Draw short tongues from the actual moving silhouette in a small pixel
// mask behind the suit. No screen-space flash or tint over the rider's face.
let mask;
export function bodyFire(c,sheet,x,y,w,h,elapsed,strength) {
  if (!mask) {
    const buffer=document.createElement('canvas');
    buffer.width=76;buffer.height=72;
    mask=buffer.getContext('2d');
    mask.imageSmoothingEnabled=false;
  }
  mask.clearRect(0,0,76,72);
  mask.drawImage(sheet,0,0,76,72);
  mask.globalCompositeOperation='source-in';
  c.save();
  c.globalAlpha*=strength;
  for(const [height,color] of [[1,'#ffac09'],[.66,'#ffe239'],[.36,'#fffba5']]) {
    mask.fillStyle=color;mask.fillRect(0,0,76,72);
    // Wrap both shoulders with a thin edge. Stagger the tips and let
    // them trail slightly uphill as they rise.
    for (const side of [-1,1]) {
      c.drawImage(mask.canvas,17,4,42,49,x+(17+side*height*2)*w/76,y+(4-2*height)*h/72,w*42/76,h*49/72);
    }
    for(let i=17;i<59;i++) {
      const t=elapsed*19+i*.55;
      const tip=Math.max(0,Math.cos(1.41*i+.6*Math.sin(t)));
      const length=(3+tip*(5+3*Math.sin(t))+1.4*Math.cos(t*1.7))*height;
      const dx=Math.round(-length*.24);
      c.drawImage(mask.canvas,i,0,1,54,x+(i+dx)*w/76,y-Math.round(length)*h/72,w/76+.35,h*54/72);
    }
  }
  c.restore();
  mask.globalCompositeOperation='source-over';
}
