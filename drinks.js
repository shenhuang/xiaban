// Only the simulation clock advances a boost, never wall time.
export const drinks={
  sport:{name:'运动饮料',seconds:5,extra:.5},
  energy:{name:'能量饮料',seconds:3,extra:1}
};
// Races started before night32 retain both their peaks and their easing.
export const legacyDrinks={
  sport:{...drinks.sport,extra:.2},
  energy:{...drinks.energy,extra:.35}
};
export const drinksFor=course=>course?.legacyDrinks ? legacyDrinks : drinks;
const smooth=u=>u*u*(3-2*u);
export function boostExtra({kind,elapsed,from},spec=drinks) {
  const {seconds,extra}=spec[kind];
  if (elapsed>=seconds) return 0;
  if (spec!==legacyDrinks) return extra;
  if (elapsed<.4) return from+(extra-from)*smooth(elapsed/.4);
  if (elapsed>seconds-.6) return extra*smooth((seconds-elapsed)/.6);
  return extra;
}
export function takeDrink(s,kind) {
  const active=s.boost, spec=drinksFor(s.course);
  // Compare rated strength even during the ramp up and the final fade.
  // A weaker pickup must leave the active clock and replay segment intact.
  if (active && active.elapsed<spec[active.kind].seconds &&
      spec[active.kind].extra>spec[kind].extra) return false;
  const from=active && spec===legacyDrinks ? boostExtra(active,spec) : 0;
  s.boost={kind,elapsed:0,from};
  return true;
}

// Original 24-pixel sprites. Draw on demand so neither the menu nor a shared
// replay needs more asset requests. The server also uses this module headless.
const cache=new Map();
function sprite(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=24;
  const c=canvas.getContext('2d');
  const ink='#161338',ice='#ecffff',blue='#148aff',aqua='#4ce6ff';
  function block(x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  if (kind==='sport') {
    block(8,0,8,7,ink);block(9,1,6,3,'#e44734');block(9,1,6,1,'#ffae54');
    block(10,2,1,2,'#fffaab');block(10,5,4,2,ice);
    block(6,6,12,17,ink);block(5,8,14,13,ink);block(7,23,10,1,ink);
    block(8,7,8,15,blue);block(7,8,10,13,blue);block(6,9,12,11,'#204bce');
    block(8,7,7,2,ice);block(7,8,9,2,aqua);block(7,9,2,11,ice);
    block(6,11,12,7,'#102d90');block(6,11,2,7,blue);
    block(10,10,4,2,ice);block(9,11,2,2,ice);block(13,11,2,2,ice);
    block(8,12,2,2,ice);block(14,12,2,2,ice);
    block(10,14,4,2,aqua);block(9,15,2,2,aqua);block(13,15,2,2,aqua);
    block(8,16,2,2,aqua);block(14,16,2,2,aqua);
    block(9,19,7,2,blue);block(7,20,9,1,aqua);block(8,21,3,1,ice);
  } else {
    block(5,2,14,21,ink);block(4,5,16,15,ink);
    block(6,3,12,2,'#9d92ba');block(6,3,11,1,ice);block(8,4,4,1,ink);
    block(6,6,12,15,'#c43e19');block(5,6,12,13,'#ff9029');
    block(6,6,9,13,'#ffcd28');block(7,6,2,13,'#fff587');
    block(6,20,12,2,'#a888b9');block(7,20,10,1,ice);block(8,21,3,1,ice);
    block(5,9,14,8,'#bd3033');block(6,9,2,8,'#fd5940');
    block(10,6,6,4,ink);block(9,9,6,2,ink);block(8,11,9,3,ink);
    block(11,14,5,2,ink);block(10,16,4,2,ink);block(10,18,2,1,ink);
    block(11,7,4,2,ice);block(10,9,3,3,ice);block(9,12,7,1,'#fff997');
    block(12,13,3,2,'#fff997');block(11,15,2,2,'#ffdf3e');
  }
  cache.set(kind,canvas);
  return canvas;
}
export function drinkIcon(kind) {return sprite(kind).toDataURL();}
export function drawDrink(ctx,kind,x,y,size,t) {
  const gold=kind==='energy';
  ctx.save();
  ctx.translate(x,y);
  const halo=ctx.createRadialGradient(0,0,0,0,0,size*.78);
  halo.addColorStop(0,'#ffffff');
  halo.addColorStop(.54,gold?'#ffb92fc4':'#37e4ffe0');
  halo.addColorStop(1,'#ffffff00');
  ctx.fillStyle=halo;
  ctx.fillRect(-size,-size,2*size,2*size);
  const r=Math.round(size*.5);
  ctx.drawImage(sprite(kind),-r,-r,r*2,r*2);
  for (let i=0;i<3;i++) {
    const u=(i/3+t*1.15)%1;
    const px=Math.round((i===1?-.43:.41)*size),py=Math.round((.44-u)*size);
    const w=Math.max(1,Math.round(.049*size));
    ctx.fillStyle=gold?'#fff791':'#ccffff';
    ctx.globalAlpha=.9*Math.sin(u*Math.PI);
    ctx.fillRect(px-w,py,w*3,w);
    ctx.fillRect(px,py-w,w,w*3);
  }
  ctx.restore();
}

// Pixel streaks stay behind the runner, including on the mirrored return leg.
export function drawBoost(ctx,kind,x,y,size,t,reduceMotion) {
  const gold=kind==='energy',scale=size/64;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(scale,scale);
  const base=ctx.globalAlpha;
  for(let i=0;i<5;i++) {
    const u=reduceMotion?.35:(t*(gold?3.8:2.65)+i*.373)%1;
    const left=-Math.round(25+u*25+(i%2)*6),top=i*8-15;
    const length=-left-8;
    ctx.globalAlpha=base*(.85-u*.46);
    ctx.fillStyle=gold?'#ff8214':'#009ffc';
    ctx.fillRect(left,top,length,4);
    ctx.fillStyle=gold?'#ffed58':'#74f7ff';
    ctx.fillRect(left+3,top,length-3,2);
    if (i%2) {
      ctx.fillStyle='#fffbe3';
      ctx.fillRect(left+6,top,length-6,1);
    }
    ctx.fillRect(left-6,top,3,2);
    if (gold && i%2===0) {
      ctx.fillStyle='#fff8ac';
      ctx.fillRect(left+5,top-2,3,3);
      ctx.fillRect(left+7,top-4,7,2);
      ctx.fillRect(left+3,top+2,3,3);
    }
  }
  ctx.restore();
}
