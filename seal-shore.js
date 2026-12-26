import {drawBallSplash} from './playland.js?v=night74';
import {drawSeal} from './seal-art.js?v=night55';
import {breakerTime,sceneCut} from './surf.js?v=night99';
import {clearWater} from './coast.js?v=night121';

// Times are relative to the game's saved tide clock. Neither the second
// bounce nor the return from the reef is a scored, energy-consuming jump.
export const diveHop=.15;
const plunge=.74, breach=.82;
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,u)=>a+(b-a)*u;
function ease(x) { const u=clamp(x); return u*u*(3-2*u); }
export function waterCover(sea) {
  return .5+(sea.transition-sceneCut(true,sea.entering))/.29;
}
export function crossingSound(sea,dt) {
  const t=sea.transition+1e-7;
  const crossed=at=>t>=at && t-dt<at;
  if (sea.entering) return crossed(diveHop)?'hop':crossed(plunge)?'plunge':null;
  return crossed(breach)?'breach':null;
}

// Animate the spray in a small local pixel grid. The same contact point
// anchors the horizontal rings, falling droplets and both fans of foam.
function splash(ctx,x,y,size,age,reduced) {
  if (age<0 || age>.56) return;
  const k=Math.max(1,size/32), u=age/.56;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(k,k);
  const block=(color,x,y,w,h)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  };
  const white='#f6fffe',foam='#72fffa',blue='#028ed3';
  ctx.globalAlpha=1-ease((u-.5)*2);
  for (let ring=0;ring<2;ring++) {
    const radius=10+u*33-ring*8;
    for (let i=0;i<52;i++) {
      if ((i+ring)%7<2) continue;
      const a=i*Math.PI/26, rx=radius*Math.cos(a),ry=radius*.15*Math.sin(a);
      block(blue,rx,ry+1,4,1);
      block(i%4?white:foam,rx,ry,4,1);
    }
  }
  const crest=clamp(age/.27);
  if (crest<1) {
    for (let i=-17;i<=17;i++) {
      const side=i/17;
      const h=Math.round((1-crest)*3+4*crest*(1-crest)*(10+13*Math.sin(side*4)**2+3*Math.cos(i*6.6)));
      if (h<1) continue;
      const dx=side*(8+crest*21);
      block(blue,dx,-h,3,h+1);
      block(foam,dx,-h,3,Math.ceil(h*.61));
      block(white,dx,-h-1,3,3);
    }
  }
  if (!reduced) for (let i=0;i<28;i++) {
    const phase=age/(.24+.028*(i%9));
    if (phase>=1) continue;
    const dx=(i%2?-1:1)*(4+(16+i*19%26)*phase);
    const dy=-4*phase*(1-phase)*(8+i*13%27);
    block(foam,dx,dy,2,3);
    block(white,dx,dy,2,1);
  }
  ctx.restore();
}

function inReef(ctx,avatar,s,w,f,unit,x,reduced) {
  const a=s.sea,cut=sceneCut(true,true);
  const u=a.entering ? clamp((a.transition-cut)/(breakerTime-cut)) : clamp(a.transition/.56);
  // Rotate about the belly. On exit even the trailing flippers clear the
  // top of the display before the wave passes over the camera.
  const depth=a.entering ? 1-(1-u)**2 : u*(.28+.72*u);
  const cy=a.entering ? mix(-unit*.82,f-.45*unit,depth)
                      : mix(f-(s.air+.45)*unit,-unit,depth);
  const cx=a.entering ? x*(.79+.21*u) : x+w*.21*u;
  const tilt=a.entering ? 1.05*(1-ease(u)) : -1.34*ease(u*2.6);
  if (!reduced) for (let i=0;i<14;i++) {
    const r=(i*.618+s.time*1.75)%1;
    const side=Math.max(2,Math.round(unit*(.065-.04*r)));
    const px=cx-unit*(.3+.44*r)*Math.cos(tilt)+unit*.12*Math.sin(i*13+u*6);
    const py=cy-unit*(.4+.84*r)*Math.sin(tilt)-unit*.15*r;
    ctx.strokeStyle='#caffffbc';ctx.lineWidth=Math.max(1,side/3);
    ctx.strokeRect(Math.round(px),Math.round(py),side,side);
  }
  ctx.save();
  ctx.translate(cx,cy);
  ctx.rotate(tilt);
  drawSeal(ctx,avatar,0,unit*.45,unit,s.time,{wet:true,fish:s.seal.fish,blue:s.seal.blue});
  ctx.restore();
}

export function drawCrossing(ctx,avatar,s,w,f,unit,x,shadow,reduced) {
  const {entering,transition:t,wet}=s.sea;
  if (wet) return inReef(ctx,avatar,s,w,f,unit,x,reduced);
  if (entering && t<diveHop) {
    shadow(x,unit*.35);
    drawSeal(ctx,avatar,x,f,unit,s.time,{land:.65-t});
    return;
  }
  // The beach extends to .865 f, and the horizon is at .573 f. The seal
  // recedes to about one third of her original size between those lines.
  const surface=.704*f, farSize=unit*.34;
  const target=clearWater(w,entering ? mix(x,w*.83,.55) : x-w*.24,farSize*1.14);
  const u=entering ? clamp((t-diveHop)/(plunge-diveHop)) : clamp((t-breach)/(breakerTime-breach));
  const distant=entering ? u : 1-u;
  const size=mix(unit,farSize,distant);
  const px=mix(x,target,distant);
  const age=t-(entering?plunge:breach);
  const lift=4*u*(1-u)*unit*(reduced?.63:1.02);
  const sink=entering ? clamp(age/.112) : 1-clamp((age+.02)/.094);
  const py=mix(f,surface,distant)-lift+sink*farSize*1.3;
  if (distant<.32) {
    ctx.save();
    ctx.globalAlpha=1-ease(distant/.32);
    shadow(x,unit*(.35-.5*distant));
    ctx.restore();
  }
  if (sink<1) {
    ctx.save();
    if (distant>.72) {
      ctx.beginPath();
      ctx.rect(0,0,w,surface+1);
      ctx.clip();
    }
    ctx.translate(px,py-size*.41);
    const turn=(entering?target-x:x-target)<-unit*.48;
    ctx.rotate((turn?-1:1)*(entering?.67:-.6)*ease((distant-.5)*2));
    drawSeal(ctx,avatar,0,size*.41,size,s.time,{jump:u,flip:turn && distant>.25});
    ctx.restore();
  }
  if (s.scene==='playland') return drawBallSplash(ctx,target,surface,farSize,age,reduced);
  splash(ctx,target,surface,farSize,age,reduced);
  if (!entering && !reduced && u>0 && u<.92) {
    // Beads fall behind the wet coat on the way back to the sand.
    for (let i=1;i<15;i++) {
      const lag=i*.021, b=u-lag;
      if (b<0) continue;
      const dx=mix(target,x,b)-unit*(.23+.14*Math.sin(i*4));
      const dy=mix(surface,f,b)-4*b*(1-b)*unit+unit*(lag*2.4+.09*Math.sin(i));
      if (dy>mix(surface,f,b)) continue;
      const side=Math.max(2,Math.round(unit*.032));
      ctx.fillStyle='#80e9ff';ctx.fillRect(dx,dy,side,side*1.7);
      ctx.fillStyle='#ffffff';ctx.fillRect(dx,dy,side,side);
    }
  }
}
