// A small, silent chase in the portrait slot. The game and the card use the
// same art but independent clocks. Draw at a fixed height and adapt to the
// available width, keeping Chen and the dog in proportion on short screens.
export function drawChaseCard(canvas,art,t) {
  const h=168, w=Math.round(h*canvas.clientWidth/canvas.clientHeight);
  if (!Number.isFinite(w) || w<1) return;
  if (canvas.width!==w || canvas.height!==h) {
    canvas.width=w;
    canvas.height=h;
  }
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const sprint=t*15;
  const beat=Math.floor(sprint)%8;
  const lunge=Math.max(0,Math.sin(t*3.9))**4;
  const snap=Math.max(0,Math.sin(t*3.9-.38))**6;
  const phase=(t*2.05)%1;
  const mouth=Math.round(4*(1-snap)*(.72+.28*Math.sin(t*12)));
  const gold='#fff7ad';
  function block(x,y,width,height,color) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(width),height);
  }
  ctx.clearRect(0,0,w,h);
  // A few long, broken highlights read as motion even at 55 CSS pixels.
  for (let i=0;i<12;i++) {
    const u=(i*.618+t*(i%3+2)*.51)%1;
    const x=w-u*(w+116);
    const y=8+i*11;
    const color=['#ffe88f','#cf2048','#fffeba'][i%3];
    ctx.globalAlpha=i%3===1?.57:.84;
    block(x,y,32+i%5*13,3+i%3,color);
    block(x+94,y,11,3,color);
  }
  ctx.globalAlpha=1;
  block(0,h-13,w,6,'#fff491');
  block(0,h-7,w,7,'#dc2754');
  const x=Math.round(w*.69+5*lunge);
  const nose=Math.round(x-51+14*lunge);
  const dogSize=Math.min(1.38,w/162);
  ctx.drawImage(art.hound,Math.floor(phase*12)*116,mouth*76,116,76,
    Math.round(nose-105*dogSize),Math.round(157-72*dogSize-12*lunge),
    Math.round(116*dogSize),Math.round(76*dogSize));
  ctx.drawImage(art['home-chen'],beat*192,0,192,176,x-91,-3,182,167);

  // Blue drops fly backwards, clear of the check mark and both faces.
  for (let i=0;i<2;i++) {
    const u=(t*2.22+i*.5)%1;
    const left=x-46-27*u, top=40-19*u+i*12;
    block(left-3,top,12,14,'#133468');
    block(left,top-4,12,12,'#133468');
    block(left,top+2,7,9,'#34eaff');
    block(left+5,top,5,6,gold);
  }
}
