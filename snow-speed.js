import {kmhPerUnit,topKmh,atTopSpeed} from './snowboard.js?v=night92';

// Pixel rectangles for the left half and centre of the 44 × 24 dial.
const ticks=[
  [5,17,6,3], [6,13,4,3,9,14,3,2], [9,10,3,3,11,11,2,3],
  [12,7,3,3,14,9,2,3], [16,5,3,3,17,7,2,3], [20,4,4,5]
];

// Roots follow the arch from left to right. The tips bend back in the
// slipstream, with a shorter bright core inside each tongue of flame.
const roots=[[6,39,13],[10,32,18],[14,26,12],[20,23,17],[26,21,10],
  [32,21,17],[39,25,12],[46,30,17],[50,39,14]];
const heat=['#e54a16','#ff920b','#ffda18','#fff697'];
function burn(c,frame) {
  c.clearRect(0,0,56,42);
  for(let layer=0;layer<heat.length;layer++) {
    c.fillStyle=heat[layer];
    for(const [x,y,h] of roots) {
      const phase=frame*.54+x*1.3;
      const height=h+Math.round(2*Math.sin(phase)+Math.cos(phase*1.7));
      for(let i=0;i<height-layer*3;i++) {
        const u=i/height;
        const bend=Math.round(u*(2*Math.sin(phase-6*u)-3*u));
        const width=Math.max(1,Math.round(5*(1-u)+1-layer));
        c.fillRect(x+bend-width,y-i,2*width,1);
      }
    }
  }
  for(const x of [12,26,44]) {
    const rise=(frame+x)%10;
    c.fillStyle=rise<5?'#ffdf36':'#ff9323';
    c.fillRect(x-Math.floor(rise/3),10+Math.abs(x-26)/2-rise,2,2);
  }
}

// The dial shares the board's real limit. Reserve the gold rim for the
// same instant the board lights up, even when the speed rounds up early.
export function updateSnowSpeed(canvas,fire,s,reduceMotion) {
  const full=atTopSpeed(s);
  // The needle stops at the limit. The fire keeps the course clock, so
  // a trick freeze or a pause holds the exact same frame.
  if (fire.hidden===full) fire.hidden=!full;
  if (full) {
    const frame=reduceMotion?0:Math.floor(s.time*16);
    if (fire.dataset.frame!==String(frame)) {
      burn(fire.getContext('2d'),frame);
      fire.dataset.frame=frame;
    }
  }
  const speed=full?topKmh:Math.min(topKmh-.1,Math.round(s.velocity*kmhPerUnit*10)/10);
  if (canvas.getAttribute('aria-valuenow')===String(speed)) return;
  if (!canvas.hasAttribute('aria-valuemax')) canvas.setAttribute('aria-valuemax',topKmh);
  canvas.setAttribute('aria-valuenow',speed);

  const c=canvas.getContext('2d'),fraction=speed/topKmh;
  c.clearRect(0,0,44,24);
  const ink='#171437';
  // Concentric, stepped arcs keep the rim continuous on a small screen.
  for(const [radius,color] of [[22,ink],[20,full?'#ffce34':'#729adb'],[18,'#1b2850']]) {
    c.fillStyle=color;
    for(let y=0;y<radius;y++) {
      const half=Math.round(Math.sqrt(radius*radius-(y+.5)**2));
      c.fillRect(22-half,21-y,2*half,1);
    }
  }
  c.fillStyle=ink;c.fillRect(0,21,44,2);
  // Mirror five ticks around the centre block. The needle points to
  // the current sector, with the final red mark reserved for full speed.
  for(let i=0;i<11;i++) {
    c.fillStyle=i+1>fraction*11?'#53658d':i<5?'#4deaff':i<8?'#74ffcb':i<10?'#ffe457':'#ff6e37';
    const tick=ticks[Math.min(i,10-i)];
    for(let j=0;j<tick.length;j+=4) {
      const x=tick[j],w=tick[j+2];
      c.fillRect(i>5?44-x-w:x,tick[j+1],w,tick[j+3]);
    }
  }
  const angle=Math.PI*(.05+.90*fraction);
  const dx=-Math.cos(angle),dy=-Math.sin(angle);
  for(const size of [4,2]) {
    c.fillStyle=size===4?ink:full?'#fff697':'#fff';
    for(let r=0;r<=14;r++)
      c.fillRect(22-size/2+Math.round(dx*r),20-size/2+Math.round(dy*r),size,size);
  }
  c.fillStyle=ink;c.fillRect(18,17,8,7);
  c.fillStyle=full?'#fff68a':'#ffb336';c.fillRect(20,18,4,4);
  c.fillStyle='#fff';c.fillRect(20,18,2,2);
}
