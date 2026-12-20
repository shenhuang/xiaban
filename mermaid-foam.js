import {drawPlayBall} from './playland.js?v=night74';

// Dissolve only the final pose. The mask and bubble origins both come from
// the actual opaque parts of the sticker. No gameplay RNG or clock advances.
export const foamSeconds=1.65;
const {round,sin,cos,PI}=Math;
const clamp=x=>Math.min(1,Math.max(0,x));
let last;
function silhouette(sheet,wet,frame) {
  if (last?.sheet===sheet && last.frame===frame) return last;
  const canvas=document.createElement('canvas');
  const w=canvas.width=wet?256:192,h=canvas.height=176;
  const c=canvas.getContext('2d');
  c.drawImage(sheet,frame*w,wet?h:2*h,w,h,0,0,w,h);
  const pixels=c.getImageData(0,0,w,h).data;
  const pieces=[];
  for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8) {
    // Break from tail to crown in the water and shoes to crown on land.
    const along=wet ? .51*x/w+.49*(1-y/h) : 1-y/h;
    const seed=((x*173+y*239+x*y*13)%1009)/1009;
    const start=.08+.68*along+.12*seed;
    const bubble=pixels[((y+4)*w+x+4)*4+3]>118 && seed>.69;
    pieces.push({x,y,start,seed,bubble});
  }
  return last={sheet,frame,canvas,c,w,h,pieces};
}

function pearl(c,x,y,r,p,seed) {
  const light=seed>.91?'#fff1fc':'#daffff';
  const square=(x,y,size,color)=>{
    c.fillStyle=color;
    c.fillRect(round(x),round(y),size,size);
  };
  if (p>.85) {
    const a=(p-.85)/.15;
    for(let i=0;i<4;i++){
      const t=i*PI/2+seed*6;
      square(x+r*cos(t)*(1+a),y+r*sin(t)*(1+a),2,light);
    }
    return;
  }
  // A stepped rim, transparent centre, two reflected points of light.
  const n=Math.max(2,round(r/2));
  for(let j=-n;j<=n;j++){
    const side=round(Math.sqrt(n*n-j*j));
    for(let i=-side;i<=side;i++){
      if(i*i+j*j<(n-1)*(n-1))continue;
      square(x+2*i,y+2*j,2,i+j<=0 ? light : seed>.91?'#dcabff':'#59e5f9');
    }
  }
  if (n>2) square(x-n+1,y-n,3,'#ffffff');
}
// In the playground, pieces turn into the pool's solid vinyl balls.
// Use the actual mat as the bounce plane even if Sophia fell in mid-air.
function scatter(c,x,y,p,seed,floor,still) {
  const radius=8+5*sin(seed*73)**2;
  const style=Math.floor(seed*293)%6;
  if (!still) {
    const speed=132+155*cos(seed*104)**2;
    const gravity=1210;
    const bottom=Math.max(y,floor-radius);
    const impact=Math.sqrt(speed*speed+2*gravity*(bottom-y));
    const time=(speed+impact)/gravity;
    x+=sin(seed*322)*p*148;
    if (p<time) y+=p*(.5*gravity*p-speed);
    else {
      const after=p-time;
      y=bottom+Math.min(0,after*(.5*gravity*after-impact*.43));
    }
  }
  drawPlayBall(c,style,x,y,radius*clamp(p*9)*clamp((1-p)*4));
}
export function drawFoam(ctx,sheet,wet,frame,bounds,age,still,ballFloor) {
  const {canvas,c,w,h,pieces}=silhouette(sheet,wet,frame);
  const [x,y,width,height]=bounds;
  const t=age/foamSeconds;
  const floor=ballFloor==null?null:(ballFloor-y)*h/height;
  if (t>=1) return;
  c.clearRect(0,0,w,h);
  c.drawImage(sheet,frame*w,wet?h:2*h,w,h,0,0,w,h);
  c.globalCompositeOperation='source-atop';
  for(const cell of pieces) {
    const p=t*1.75-cell.start;
    if (p<-.08) continue;
    if (p>.075) c.clearRect(cell.x,cell.y,8,8);
    else {
      c.globalAlpha=clamp((p+.08)*7.5);
      c.fillStyle=p>.025?'#f6ffff':floor==null?'#5ff5fa':cell.seed<.5?'#ff80aa':'#ffe975';
      c.fillRect(cell.x,cell.y,8,8);
    }
  }
  c.globalAlpha=1;
  c.globalCompositeOperation='source-over';
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(width/w,height/h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(canvas,0,0);
  for(const {x,y,start,seed,bubble} of pieces){
    if (!bubble) continue;
    const p=(t*1.75-start)/(.62+.25*sin(seed*59)**2);
    if (p<=0 || p>=1) continue;
    ctx.globalAlpha=clamp((1-p)*5);
    if (floor!=null) {
      scatter(ctx,x+4,y+4,p,seed,floor,still);
      continue;
    }
    const spread=still?0:sin(seed*322)*p*61+sin(p*6+seed*39)*9;
    const rise=still?0:p*(52+106*cos(seed*104)**2);
    pearl(ctx,x+spread,y-rise,(4+6*sin(seed*73)**2)*clamp(p*9),p,seed);
  }
  ctx.restore();
}
