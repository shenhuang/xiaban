// The runner and their ghost use the same clock, in seconds from impact.
// Local offsets are in runner heights, before the track's direction flip.
export function hurdlePose(elapsed,air=0) {
  const drop=Math.min(1,elapsed/.36), rise=Math.max(0,Math.min(1,(elapsed-1.58)/.37));
  const seated=drop===1 && rise===0;
  const back=.14*drop*(1-rise);
  const lift=(1-drop)*(air+.75*drop)+.29*rise*(1-rise);
  const angle=-.58*Math.sin(Math.PI*drop)-.21*Math.sin(Math.PI*rise);
  const frame=seated ? Math.floor(elapsed*6)%4 : rise ? Math.floor(rise*3) : 10;
  return {seated,frame,row:seated || rise>.55?0:2,lift,back,angle};
}

// Side view of a weighted L-frame. The rear upright sits slightly higher
// on the lane. Rotate both uprights about their feet as the bar tips over.
export function drawHurdle(ctx,x,y,unit,tip=0) {
  const k=unit/64;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(k,k);
  ctx.fillStyle='#39162960';
  ctx.beginPath();ctx.ellipse(-3+tip*18,2,26+tip*11,4,.08,0,2*Math.PI);ctx.fill();
  function box(x,y,w,h,color) {
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  }
  const dark='#231a3f';
  for (let side of [-1,1]) {
    ctx.save();
    ctx.translate(10*side,side*3);
    box(-18,-2,23,5,dark);box(-17,-1,21,2,'#dbecff');
    box(-17,-1,5,2,'#41ccff');
    ctx.rotate(tip*1.49);
    box(-3,-34,6,35,dark);
    box(-2,-32,4,31,side<0?'#467abc':'#35aaff');
    box(-1,-32,2,26,'#d2faff');
    box(-2,-13,4,4,dark);box(-1,-12,2,2,'#ffbf42');
    ctx.restore();
  }
  ctx.translate(34*Math.sin(tip*1.49),-34*Math.cos(tip*1.49));
  ctx.transform(1,.22,0,1,0,0);
  box(-19,-5,38,10,dark);box(-17,-4,34,7,'#fff6d5');
  box(-17,2,34,1,'#bd977b');
  for (const left of [-16,-3,10]) {
    box(left,-4,6,7,'#e32336');box(left,-4,6,2,'#ff7453');
  }
  ctx.restore();
}
