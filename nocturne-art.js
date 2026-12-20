// Beach after dark. Preserve the energy and calorie range of the day menu.
export const nightLand=['night-oyster','night-corn','night-scallop','night-coconut','night-ice'];
export const nightWater=['night-lantern','night-pinecone','night-shrimp','night-glass','night-cardinal'];
export const nightMenu={
  'night-oyster':[14,'生蚝要加双份蒜蓉！'],
  'night-corn':[11,'烤玉米，边跑边啃！'],
  'night-scallop':[10,'扇贝上的粉丝归我！'],
  'night-coconut':[14,'椰子冻，滑溜溜！'],
  'night-ice':[16,'芒果刨冰堆成了小山！'],
  'night-lantern':[9,'小灯笼，借个光！'],
  'night-pinecone':[8,'松球鱼的鳞片闪金光！'],
  'night-shrimp':[9,'夜光虾，尾巴亮啦！'],
  'night-glass':[8,'玻璃鱼，差点没看见！'],
  'night-cardinal':[9,'天竺鲷穿了件小礼服！']
};

export function drawFlyingFish(ctx,art,drink,x,y,size,t) {
  const gold=drink==='energy', sheet=art[gold?'fly-gold':'fly-blue'];
  if (!sheet) return;
  // A spread wing fills the whole sprite, unlike the narrow drink cans.
  const d=Math.round(size*.86);
  const halo=ctx.createRadialGradient(x,y,0,x,y,d*.8);
  halo.addColorStop(0,'#fff');
  halo.addColorStop(.46,gold?'#ffb31bc4':'#28d4ffdf');
  halo.addColorStop(1,gold?'#ff882200':'#004aff00');
  ctx.fillStyle=halo;
  ctx.fillRect(x-d,y-d,2*d,2*d);
  ctx.drawImage(sheet,Math.floor(t*10)%4*64,0,64,64,Math.round(x-d/2),Math.round(y-d/2),d,d);
}

// An octopus swims, jets ink to the left, then escapes to the right.
// The caller supplies the position throughout the escape.
export function drawOctopus(ctx,art,x,y,size,t,action='swim') {
  if (!art.octopus) return;
  const idle=action==='swim';
  const i=idle?Math.floor(t*9)%4:(action==='spray'?0:2)+Math.floor(t*17)%2;
  ctx.drawImage(art.octopus,i*64,idle?0:64,64,64,Math.round(x-size/2),Math.round(y-size/2),size,size);
}

// A single low-resolution surface holds the eel, including the travelling
// wave along its spine. Quantize poses, never movement along the course.
let eel;
function eelFrame(w,frame,warning) {
  const h=68;
  if (!eel || eel.canvas.width!==w) {
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=h;
    eel={canvas,c:canvas.getContext('2d')};
  }
  if (eel.frame===frame && eel.warning===warning) return eel.canvas;
  const c=eel.c, tau=Math.PI*2, phase=frame*tau/16;
  const line='#100f17', back='#2e292a', flank='#524b3c', grey='#867a5e';
  const sand='#b7a983', belly='#e0d3ad', ivory='#fff6db';
  function rect(color,x,y,width,height) {
    c.fillStyle=color;
    c.fillRect(x,y,width,height);
  }
  c.clearRect(0,0,w,h);
  const nod=Math.round(Math.sin(phase)*1.3);
  // During the warning only the first 46 pixels are visible. Keep the
  // snout, teeth and eye inside that crop, then hinge the jaw wider.
  const gape=(warning?12:21)+Math.round(Math.sin(phase*2)*(warning?2:3));
  const jaw=(x,open)=>26+nod+Math.round(x*.19+open*(1-x/35));
  for(let x=0;x<w;x++) {
    const neck=Math.min(1,x/54), u=Math.max(0,(x-50)/(w-50));
    const bend=Math.min(1,Math.max(0,(x-45)/70));
    const wave=Math.sin((x-45)*.043-phase);
    const y=34+Math.round((1-neck)*(nod-6)+bend*(8+9*u)*wave);
    const tail=Math.min(1,(w-x)/Math.max(8,w*.29));
    const r=Math.max(1,Math.round((14-6*u)*Math.sqrt(tail)));
    const brow=Math.round(3*Math.sin(neck*Math.PI));
    const top=y-r-brow+Math.round(10*Math.max(0,1-x/21)**2);
    const bottom=y+r;
    // A low, continuous dorsal fin follows the spine. The mottling stays
    // attached to the skin as it bends, including on the trailing tail.
    const fin=Math.min(top-8,Math.round(Math.min(1,u*6)*Math.min(5,r*.48)));
    rect(line,x,top-fin,1,bottom-top+fin+1);
    if(r<2) continue;
    if(fin>0) {
      rect('#937c54',x,top-fin+1,1,fin);
      rect('#4f4539',x,top-fin+2,1,fin-1);
    }
    rect(back,x,top+1,1,bottom-top-1);
    rect('#8e8265',x,top+1,1,1);
    rect(flank,x,top+Math.ceil((y-top)*.29),1,r);
    rect(grey,x,y-Math.round(r*.12),1,r);
    const side=y+Math.round(r*.29);
    rect(sand,x,side,1,bottom-side-1);
    rect(belly,x,y+Math.round(r*.57),1,Math.max(1,Math.round(r*.25)));
    if(x<35) {
      const upper=jaw(x,0), lower=jaw(x,gape);
      const chin=Math.round((30+nod+gape)*(1-x/35)+bottom*x/35);
      c.clearRect(x,upper,1,h-upper);
      const gap=Math.round(11*(1-x/35));
      if(x>=gap){
        rect(line,x,upper,1,lower-upper+1);
        if(x>=gap+2)rect('#451922',x,upper+1,1,Math.max(0,lower-upper-1));
      }
      rect(line,x,upper-2,1,3);
      rect('#a86358',x,upper-1,1,1);
      if(x>1) {
        rect(line,x,lower,1,chin-lower+1);
        rect('#a86358',x,lower+1,1,1);
        rect(sand,x,lower+2,1,chin-lower-2);
        rect(belly,x,chin-2,1,1);
      }
    } else if(r>3) {
      const dark=Math.sin(x*.34)+Math.sin(x*.79)+.6*Math.sin(x*.15);
      const spot=Math.round(r*(.36+.18*Math.cos(x*.23)));
      const depth=Math.round(r*Math.max(0,dark+.39)*.22);
      if(depth)rect('#302b2a',x,y-spot,1,depth);
      if(x%11===3 || x%13===5)rect(sand,x,y-spot-2,1,1);
      if(x%7===4)rect(flank,x,side,1,1);
      if(x%19<3 && r>6)rect(grey,x,side,1,2);
    }
  }
  for(const [tip,size,up] of [[5,7,0],[12,5,0],[18,4,0],[24,3,0],[9,5,1],[15,4,1],[21,3,1]]) {
    for(let i=-2;i<=2;i++) {
      const x=tip+i, root=jaw(x,up?gape:0);
      const height=Math.max(1,size-Math.abs(i)*Math.round(size/3));
      rect(i===2?'#c4ad90':ivory,x,up?root-height+1:root,1,height);
    }
  }
  // The brow shades a recessed amber eye. A tiny highlight keeps the
  // forward-looking pupil legible on a phone.
  const eye=21+nod;
  rect(line,5,eye,3,2);
  rect(sand,6,eye-1,2,1);
  for(let i=0;i<12;i++) {
    const x=14+i,dy=Math.round(Math.sqrt(36-(i-6)**2));
    const brow=1-Math.round(.48*i);
    rect(line,x,eye+brow-2,1,dy-brow+3);
    rect(grey,x,eye+brow-3,1,1);
    if(dy>1)rect('#be6e2b',x,eye+brow,1,dy-brow);
    if(dy>2)rect('#f4b44d',x,eye+brow+1,1,dy-brow-2);
  }
  rect(line,17,eye,5,3);
  rect(line,18,eye-1,3,5);
  rect(ivory,18,eye,2,1);
  rect(back,30,eye+1,3,2);
  rect(sand,28,eye+4,2,1);
  rect(line,36,eye+1,2,1);
  for(let i=0;i<10;i++){
    const x=40+Math.round(2*Math.sin(i*.41));
    rect(line,x,29+i,2,1);
    rect(sand,x+2,29+i,1,1);
  }
  // A swept pectoral fin folds against the flank during the lunge.
  const flap=Math.sin(phase+.9);
  const span=warning?17:24, drop=Math.round((warning?15:9)-4*flap);
  for(let i=0;i<=span;i++){
    const u=i/span, x=47+i,y=36+Math.round(drop*u);
    const r=Math.round(6*Math.sin(Math.PI*(.1+u*.9))*(1-u*.35));
    rect(line,x,y-r,1,2*r+1);
    if(r>1) {
      rect(flank,x,y-r+1,1,2*r-1);
      rect('#a99b78',x,y-r+1,1,1);
      rect('#413731',x,y+r-1,1,1);
    }
  }
  eel.frame=frame;
  eel.warning=warning;
  return eel.canvas;
}

// x is the front of the snout. The full length includes the head.
export function drawEel(ctx,x,y,unit,t,length,warning=false) {
  const w=Math.max(62,Math.round(length*52/unit));
  const sheet=eelFrame(w,Math.floor(t*16)%16,warning);
  ctx.drawImage(sheet,Math.round(x),Math.round(y-unit*34/52),Math.round(length),Math.round(unit*68/52));
}

// The droplets share a round brush regardless of aspect ratio. Compose all
// impacts on one pixel grid before fading, so overlaps stay a single colour.
let inkMask;
function stamp(c,x,y,r,angle) {
  const dot=(cx,cy,radius)=>{
    const a=Math.round(cx),b=Math.round(cy);
    for (let j=-Math.floor(radius);j<=radius;j++) {
      const dx=Math.round(Math.sqrt(radius*radius-j*j));
      c.fillRect(a-dx,b+j,2*dx+1,1);
    }
  };
  dot(x,y,.96*r);
  // Uneven lobes, tapered jets and isolated flecks around each impact.
  for (let i=0;i<13;i++) {
    const a=angle+i*.483+.142*Math.sin(5*i+angle);
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    const shape=Math.cos(4*i+angle),size=.24+.086*shape;
    dot(x+.82*dx,y+.82*dy,r*size);
    const dist=1.22+.37*(.5+.5*Math.sin(i*2.93+angle));
    if (i%3!==1) {
      const n=Math.ceil((dist-.78)*r);
      for (let j=0;j<n;j++) {
        const u=j/n,k=.78+(dist-.78)*u;
        dot(x+dx*k,y+dy*k,r*(.042+(.23+.06*shape)*(1-u)**3));
      }
      dot(x+dx*dist,y+dy*dist,r*(.10+.047*shape));
    }
    const k=dist+.20+.15*shape;
    dot(x+k*(dx-.18*dy),y+k*(dy+.18*dx),r*(.073+.04*Math.sin(11*i+angle)));
    if(i%2===0) dot(x+1.24*(dx+.17*dy),y+1.24*(dy-.17*dx),r*.052);
  }
}

export function drawInk(ctx,width,height,progress) {
  if (!(progress>0 && progress<1))return;
  const short=Math.min(width,height);
  const px=Math.max(2,Math.round(short/130));
  const w=Math.ceil(width/px),h=Math.ceil(height/px);
  const tick=Math.min(12,Math.floor(progress*100));
  if (!inkMask || inkMask.width!==w || inkMask.height!==h) {
    inkMask=document.createElement('canvas');
    inkMask.width=w;inkMask.height=h;
  }
  if (tick!==inkMask.tick) {
    const c=inkMask.getContext('2d');
    c.clearRect(0,0,w,h);
    c.fillStyle='#070710';
    const portrait=w<h;
    const span=Math.max(w,h),unit=Math.min(w,h);
    const count=Math.min(4,Math.max(2,Math.round(span/unit*1.42)));
    for (let i=0;i<count;i++) {
      const u=Math.min(1,Math.max(0,(tick-2*i)/6));
      if (!u) continue;
      const along=span*(portrait ? .74-(count===2?.48:.55)*i/(count-1) :
        (i+.54+.055*Math.sin(i*6.9))/count);
      const across=unit*(portrait?[.278,.701,.362,.591]:[.602,.36,.568,.44])[i];
      const r=unit*(portrait?[.335,.298,.235,.18]:[.352,.292,.313,.22])[i];
      stamp(c,portrait?across:along,portrait?along:across,r*(1-(1-u)**3),i*2.37+.47);
    }
    inkMask.tick=tick;
  }
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha*=Math.min(1,(1-progress)*4);
  ctx.drawImage(inkMask,0,0,w*px,h*px);
  ctx.restore();
}
