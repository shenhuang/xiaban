// Score hearts have their own sprite. Red hearts still mark lives and healing.
export const loveHeart='love-heart';
export const pickupSprite=kind=>kind==='heart'?loveHeart:kind;

// Share the drink timing and collision box. Only the pinwheel art changes.
export const pinwheelId=kind=>kind==='energy'?'gold-pinwheel':'blue-pinwheel';
export const pinwheelName=kind=>kind==='energy'?'金色风车':'蓝色风车';
export function drawPinwheel(ctx,art,kind,x,y,size,t=0) {
  const gold=kind==='energy';
  const sheet=art[pinwheelId(kind)+'-spin'];
  // The four sails repeat every quarter turn. The shaft stays still.
  const frame=Math.floor(t*(gold?38:26))%12;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  const halo=ctx.createRadialGradient(0,0,0,0,0,size*.77);
  halo.addColorStop(0,'#ffffff');
  halo.addColorStop(.50,gold?'#ffba3fe0':'#47daffe0');
  halo.addColorStop(1,'#ffffff00');
  ctx.fillStyle=halo;
  ctx.fillRect(-size,-size,2*size,2*size);
  ctx.imageSmoothingEnabled=false;
  const r=Math.round(size*.5);
  ctx.drawImage(sheet,frame*48,0,48,48,-r,-r,2*r,2*r);
  const alpha=ctx.globalAlpha;
  for (let i=0;i<3;i++) {
    const u=(i/3+t*1.15)%1;
    const px=Math.round((i===1?-.49:.47)*size),py=Math.round((.44-u)*size);
    const w=Math.max(1,Math.round(.044*size));
    ctx.fillStyle=gold?'#fff6a3':'#ddffff';
    ctx.globalAlpha=alpha*Math.sin(u*Math.PI);
    ctx.fillRect(px-w,py,w*3,w);
    ctx.fillRect(px,py-w,w,w*3);
  }
  ctx.restore();
}
