// Keep the course's two pickup slots. On the sand they carry island
// drinks. The reef continues to use the blue and gold flying fish.
export const juice={
  sport:{name:'椰汁',art:'juice-coconut',counter:'coconut',jumps:3},
  energy:{name:'芒果汁',art:'juice-mango',counter:'mango',jumps:1}
};
export const mangoFactor=1.2;
export const juiceIcon=kind=>'./assets/'+juice[kind].art+'.png';

// Both can be saved for the same launch. Receiving another cup of the
// same flavour refreshes the remaining uses instead of stacking them.
export function takeJuice(s,kind) {
  const {counter,jumps}=juice[kind];
  if (kind==='energy' || s.hungry) s.seal[counter]=jumps;
}
export function validJuice(s) {
  return Object.entries(juice).every(([kind,{counter,jumps}])=>{
    const left=s.seal[counter];
    return left===undefined || (s.scene==='beach' && s.course[kind] &&
      Number.isInteger(left) && left>=0 && left<=jumps);
  });
}
export function showJuice($,s) {
  const gauge=$('juiceGauge');
  const a=s.seal;
  const visible=!!(a && !s.sea?.wet && (a.coconut || a.mango));
  if (gauge.hidden===visible) gauge.hidden=!visible;
  if (!visible) return;
  for (const kind of ['sport','energy']) {
    const {name,counter}=juice[kind], n=a[counter]||0;
    const label=$(counter+'Count');
    if (label.dataset.left===String(n)) continue;
    label.dataset.left=n;
    label.hidden=!n;
    if (n) {
      label.firstElementChild.src=juiceIcon(kind);
      label.lastElementChild.textContent=n+' 跳';
      label.setAttribute('aria-label',name+'还剩 '+n+' 跳');
    }
  }
}

export function drawJuice(ctx,art,kind,x,y,size,t) {
  const cup=art[juice[kind].art];
  if (!cup) return;
  const blue=kind==='sport', r=Math.round(.5*size);
  ctx.save();
  ctx.translate(x,y);
  const halo=ctx.createRadialGradient(0,0,0,0,0,.78*size);
  halo.addColorStop(0,'#fff');
  halo.addColorStop(.57,blue?'#3ddaffdc':'#ffb72ada');
  halo.addColorStop(1,'#ffffff00');
  ctx.fillStyle=halo;
  ctx.fillRect(-size,-size,2*size,2*size);
  ctx.drawImage(cup,-r,-r,2*r,2*r);
  const px=Math.max(1,Math.round(.038*size));
  for (let i=0;i<3;i++) {
    const u=(i/3+t*.85)%1, dx=Math.round((i===1?-.44:.4)*size), dy=Math.round((.51-u)*size);
    ctx.globalAlpha=Math.sin(Math.PI*u);
    ctx.fillStyle=blue?'#dcffff':'#fff9ad';
    ctx.fillRect(dx-px,dy,3*px,px);
    ctx.fillRect(dx,dy-px,px,3*px);
  }
  ctx.restore();
}
