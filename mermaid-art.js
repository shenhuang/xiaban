// Units for the vignette follow the 192 x 176 sticker sheet. In the game
// the anchors follow the runner's feet, as they do for jumps and swimming.
const {sin,cos,PI,round}=Math;
const clamp=v=>Math.min(1,Math.max(0,v));
function block(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),w,h);
}
function star(c,x,y,r,tint='#fffbd7') {
  const p=Math.max(1,round(r/4));
  block(c,x-p,y-r,p*2,r*2+1,tint);
  block(c,x-r,y-p,r*2+1,p*2,tint);
  block(c,x-p,y-p,2*p+1,2*p+1,'#ffffff');
}

let bottle;
function glass() {
  if (bottle) return bottle;
  bottle=document.createElement('canvas');
  bottle.width=32;bottle.height=36;
  const c=bottle.getContext('2d'), ink='#2c164c';
  const box=(...a)=>block(c,...a);
  for (const [y,h,w] of [[0,6,5],[4,6,7],[8,6,5],[12,4,8],[14,4,11],[17,12,14],[28,4,12],[31,3,10],[33,2,7]]) {
    box(16-w,y,w*2,h,ink);
  }
  for (const [y,h,w] of [[6,2,5],[8,6,3],[14,3,6],[16,3,9],[19,9,12],[28,2,10],[30,2,8],[32,1,6]]) {
    box(16-w,y,w*2,h,'#83ebf9');
  }
  box(13,2,6,3,'#ff9153');box(13,2,5,1,'#fff9aa');box(11,6,7,2,'#fff4ac');
  box(13,9,3,4,'#eaffff');box(11,11,10,2,'#bc4d43');box(12,11,6,2,'#ffe459');
  box(8,18,14,6,'#ffe6fe');box(11,15,8,3,'#e8fcff');
  box(5,21,22,6,'#a436ce');box(7,27,18,2,'#912ebb');box(9,29,14,2,'#9020a2');
  box(6,20,12,5,'#f54fcf');box(15,19,10,6,'#fd65ca');box(8,24,14,4,'#e93eb7');
  box(13,21,3,5,'#fff7b4');box(18,21,3,5,'#fff7b4');box(14,23,6,4,'#fff7b4');box(16,27,2,1,'#fff7b4');
  box(7,18,3,6,'#ffffff');box(9,17,3,3,'#ffffff');box(24,25,2,3,'#ffbfff');
  return bottle;
}

export function drawBottle(c,x,y,unit,t,secret,still) {
  const size=unit*(secret ? .55 : .45);
  c.save();
  c.translate(round(x),round(y+(still?0:sin(t*4)*size*.073)));
  const halo=c.createRadialGradient(0,0,0,0,0,size*.85);
  halo.addColorStop(0,'#fffbd6');halo.addColorStop(.42,'#ffbad1cc');halo.addColorStop(1,'#ff65f000');
  c.fillStyle=halo;c.fillRect(-size,-size,size*2,size*2);
  c.rotate(still ? .15 : .14+.1*sin(t*3));
  c.imageSmoothingEnabled=false;
  c.drawImage(glass(),-size*.44,-size*.5,size*.88,size);
  for (let i=0;i<(secret?7:3);i++) {
    const a=i*2.43+.44+ (still?0:t*.8);
    const r=size*(.56+.06*sin(i));
    star(c,cos(a)*r,sin(a)*r,round(size*(still ? .07 : .075+.04*sin(t*5+i*2))),i%2?'#ffffa1':'#fff');
  }
  c.restore();
}

export function drawScales(c,x,y,u,t,v,still) {
  c.save();
  const amount=1-v/20;
  for (let i=0;i<12;i++) {
    const p=(i*.39+(still?0:t*1.65))%1;
    c.globalAlpha=(1-p)*(.55+.45*amount);
    star(c,x+(.24-p*.8)*u,y-(.044+p*(i%3)*.19)*u,round(u*.048),i%3?'#59fff9':'#fff9ca');
  }
  c.restore();
}

function magicRing(c,x,y,u,p,still) {
  c.save();
  c.translate(x,y);
  const alpha=sin(PI*p);
  c.globalAlpha=alpha;
  for (let i=0;i<32;i++) {
    const a=PI*2*i/32+(still?0:p*4);
    const r=u*(.45+.14*sin(i*5+p*6)+.12*alpha);
    star(c,r*cos(a),r*sin(a),round(u*(.02+.046*(.5+.5*sin(i*7+p*9)))),['#ffe986','#dbffff','#ffb6ee'][i%3]);
  }
  c.globalAlpha=Math.max(0,1-6*Math.abs(p-.5))*.85;
  const r=.88*u;
  const glow=c.createRadialGradient(0,0,r*.23,0,0,r);
  glow.addColorStop(0,'#fffde9');glow.addColorStop(1,'#ffcee800');
  c.fillStyle=glow;c.fillRect(-r,-r,r*2,r*2);
  c.restore();
}

export function drawChange(c,art,x,floor,u,progress,entering,still,air) {
  const p=entering?1-progress:progress;
  const width=1.6*u, height=1.1*u;
  const arc=4*p*(1-p);
  const cx=x+Math.max(0,width/2-x)*(1-p)+u*arc*(still?0:.37);
  // Leave the reef at the upper lane and return to the lower lane.
  const lane=entering ? air*Math.max(0,2*p-1) : 1.42*(1-p);
  const y=floor-u*(lane+arc*(still?0:1.08));
  if (p<.5) {
    const frame=still ? 4 : Math.min(7,Math.floor(16*p));
    c.drawImage(art['mermaid-swim'],frame*256,3*176,256,176,
      round(cx-width/2),round(y-height*.95),round(width),round(height));
  } else {
    const frame=p<.66?8:p<.83?9:10;
    c.drawImage(art['mermaid-jogger'],frame*192,0,192,176,
      round(cx-.6*u),round(y-height*.95),round(1.2*u),round(height));
  }
  magicRing(c,cx,y-.49*u,u,p,still);
}

// The horizon, cloud banks, whitecaps and dark volcanic ledge are shared
// between the card and the unlock scene. Never scale a face non-uniformly.
function beach(c,w,h,t) {
  const horizon=round(h*.49);
  const sky=c.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,'#3084dc');sky.addColorStop(1,'#a9ecff');
  c.fillStyle=sky;c.fillRect(0,0,w,horizon);
  const scale=h/160;
  c.save();c.scale(scale,scale);
  for (let i=0;i<4;i++) {
    const x=(t*1.9+13+i*98)%(w/scale+82)-43,y=[29,54,20,65][i];
    for (const [dx,dy,l,r] of [[0,0,58,4],[5,-5,41,7],[15,-11,22,8],[21,-14,11,5],[35,-7,7,3],[53,4,12,2]]) {
      block(c,x+dx,y+dy,l,r,'#fcffff');
    }
    block(c,x+4,y+2,46,3,'#cef4ff');
    block(c,x-5,y+6,19,2,'#d8fbff');
  }
  c.restore();
  const sea=c.createLinearGradient(0,horizon,0,h);
  sea.addColorStop(0,'#1066b1');sea.addColorStop(.28,'#09bddd');sea.addColorStop(.68,'#60e8de');sea.addColorStop(1,'#d1fbf2');
  c.fillStyle=sea;c.fillRect(0,horizon,w,h-horizon);
  for (let i=0;i<62;i++) {
    const x=(i*71+t*(4+i%7))%(w+26)-22;
    const y=horizon+(i*13)%(h-horizon)+sin(i+t*3);
    block(c,x,y,round((3+i%17)*scale),round(1.5*scale),i%5===1?'#e9fff9':'#acfffa70');
  }
}
function ledge(c,t,half) {
  const rock=['#2e2950','#514260','#816572','#b88b7b','#f6c89d'];
  for (const [x,y,w,h,k] of [
    [12,134,90,38,0],[6,141,108,26,0],[-6,154,130,10,0],[24,128,66,12,0],
    [14,136,81,28,1],[10,144,19,15,2],[18,133,51,12,3],[34,130,50,6,4],
    [9,141,33,6,3],[3,151,29,9,1],[17,148,13,5,3],[36,139,17,13,2],
    [56,139,19,4,1],[56,143,8,10,2],[79,146,18,7,2],[91,144,8,9,1],
    [84,151,27,8,1],[102,153,14,8,2],[98,150,7,4,3],[2,155,10,4,3],
    [25,135,7,4,4],[40,146,5,4,1],[17,154,4,4,2],[48,158,6,2,2]
  ]) block(c,x,y,w,h,rock[k]);
  for (let i=23-Math.ceil(half/4);i<=24+Math.ceil(half/4);i++) {
    const y=165+2*sin(t*3+i*.54)+sin(t*5-i*.33)*2;
    block(c,i*4,y,5,42,'#25bdcd');block(c,i*4,y,5,4,'#eefffd');
    if (i%3===0) block(c,i*4,y+8,7,2,'#97fff1');
  }
}
export function drawMermaidCard(canvas,art,t,opening=1) {
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.save();
  c.imageSmoothingEnabled=false;
  beach(c,w,h,t);
  const z=Math.min(w/192,h/184);
  c.translate(round(w/2-z*96),round(h-z*177));
  c.scale(z,z);
  ledge(c,t,w/(2*z));
  const jump=sin(opening*PI);
  if (opening<.5) {
    c.drawImage(art['home-sophia'],Math.floor(t*10)%8*192,0,192,176,
      6,-13-round(14*jump),150,138);
    drawBottle(c,149-48*jump,76-26*jump,102,t,true,false);
  } else {
    const frame=Math.floor(t*5)%8;
    c.drawImage(art['mermaid-sit'],frame*192,0,192,176,0,-round(14*jump),192,176);
  }
  if (opening<1) magicRing(c,94,76,126,opening,false);
  else {
    for (let j=0;j<5;j++) {
      const p=(t*.32+j*.21)%1;
      const dx=151+20*sin(j*2+p*2);
      c.globalAlpha=sin(p*PI);
      star(c,dx,83-64*p,3+j%3,j%2?'#ffdf88':'#f8ffff');
    }
    c.globalAlpha=1;
    for (let i=0;i<7;i++) {
      const p=(i*.431+t*.68)%1;
      block(c,154+i*5,162-sin(PI*p)*12,3,3,'#f9ffff');
    }
  }
  c.restore();
}

export function showMermaidStory(art,tone,motion,tip) {
  const dialog=document.getElementById('mermaidStory');
  const canvas=dialog.querySelector('canvas');
  dialog.querySelector('p').textContent=tip;
  const close=document.getElementById('mermaidContinue');
  let start=performance.now(),request;
  function show(now) {
    const t=Math.max(0,(now-start)/1000);
    drawMermaidCard(canvas,art,motion.matches?1.8:t,motion.matches?1:clamp((t-.4)/1.6));
    if (!motion.matches && dialog.open) request=requestAnimationFrame(show);
  }
  function replay() {
    cancelAnimationFrame(request);
    start=performance.now();
    show(start);
    if (!motion.matches) [659,784,988,1318].forEach((n,i)=>tone(n,n,.24,.87+i*.108,'sine',.10));
  }
  dialog.onclose=()=>cancelAnimationFrame(request);
  close.onclick=()=>dialog.close();
  const again=document.getElementById('mermaidReplay');
  again.hidden=motion.matches;
  again.onclick=replay;
  dialog.showModal();
  replay();
}
