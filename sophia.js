// The timer advances on the game's fixed clock, never on wall time.
export const heartsTime=3, thoughtTime=3;
export function newCrush() {
  return {phase:'waiting', elapsed:0, wait:15+10*Math.random(), stride:0};
}

export function crushSpeed(crush) {
  if (crush?.phase!=='hearts') return 1;
  const t=crush.elapsed/heartsTime;
  return .62-.48*t;
}

// Update after regular collisions. An actual fall takes precedence even on the
// last frame of the slowdown. A food hit alone doesn't interrupt the daydream.
export function afterRunning(s,dt,scale,tone,wantsLove=s.lives!==s.runner.maxLives) {
  const c=s.crush;
  c.stride+=dt*(12+s.velocity/scale)*scale;
  if (c.phase==='waiting') {
    if (!wantsLove) {
      if (c.elapsed>0) Object.assign(c,newCrush(),{stride:c.stride});
      return;
    }
    c.elapsed+=dt;
    if (c.elapsed+1e-7<c.wait) return;
    c.phase='hearts';
    c.elapsed=0;
    s.queued=0;
    s.messageTime=0;
    tone(523,784,.19,0,'sine',.14);
    return;
  }
  const beat=Math.floor(c.elapsed+1e-7);
  c.elapsed+=dt;
  if (c.elapsed+1e-7<heartsTime) {
    if (Math.floor(c.elapsed+1e-7)>beat) tone(659,988,.17,0,'sine',.14);
    return;
  }
  c.phase='thinking';
  c.elapsed=0;
  s.velocity=0;
  s.reaction=s.messageTime=0;
  s.hurt=s.shake=0;
  s.queuedLine=null;
  tone(659,1047,.21,0,'triangle',.12);
  tone(988,1319,.24,.12,'sine',.10);
}

// The street and the combo clock both stop for the three-second thought.
// Elapsed run time still counts towards the final pace.
export function think(s,dt) {
  s.time+=dt;
  s.crush.elapsed+=dt;
  if (s.crush.elapsed+1e-7<thoughtTime) return false;
  s.crush=newCrush();
  return true;
}

function box(ctx,x,y,w,h,c) {
  ctx.fillStyle=c;
  ctx.fillRect(x,y,w,h);
}
function disc(ctx,x,y,r,c) {
  ctx.fillStyle=c;
  ctx.beginPath();
  for (let i=-r;i<=r;i++) {
    const half=Math.round(Math.sqrt((r+.15)**2-i*i));
    ctx.rect(x-half,y+i,half*2+1,1);
  }
  ctx.fill();
}

const ink='#261c43', pearl='#fff9e9', gold='#ffbd35';
const cloud=[[15,31,13],[19,18,12],[30,14,12],[42,19,12],[47,32,12],
  [43,43,11],[30,47,11],[17,43,11]];
function puff(ctx,grow,color) {
  for (const [x,y,r] of cloud) disc(ctx,x,y,r+grow,color);
  box(ctx,16,17,29,28,color);
}
function star(ctx,x,y,r,color) {
  box(ctx,x,y-r,1,2*r+1,color);
  box(ctx,x-r,y,2*r+1,1,color);
  if (r>2) box(ctx,x-1,y-1,3,3,color);
}

// A translucent pearl for Sophia, the original pink cloud for 索菲亚.
function bubble(ctx,heart,t,prince) {
  if (prince) {
    const rim=ctx.createLinearGradient(0,4,0,56);
    for (const [stop,color] of [[0,'#fffff5'],[.26,'#94fff7'],[.69,'#bba9ff'],[1,'#ffa6d9']]) {
      rim.addColorStop(stop,color);
    }
    disc(ctx,30,30,30,ink);
    disc(ctx,30,30,29,rim);
    disc(ctx,30,30,27,'#ffffffb8');
    box(ctx,10,12,3,6,'#fff');box(ctx,12,10,3,5,'#fff');box(ctx,15,8,4,3,'#fff');
    box(ctx,7,20,2,3,'#fff');box(ctx,49,45,3,2,pearl);
    star(ctx,53,12,3,pearl);star(ctx,7,44,2,pearl);
  } else {
    puff(ctx,1,ink);puff(ctx,0,'#ff88b7');puff(ctx,-2,pearl);
  }
  for (const [x,y] of [[10,23],[49,19],[51,35]]) {
    const size=7+Math.round(Math.sin(t*5+x));
    ctx.drawImage(heart,x-size/2,y-size/2,size,size);
  }
}

function portrait(ctx,t,prince) {
  const rect=(...args)=>box(ctx,...args);
  const hair='#3e2a4f', glint='#785479', ruby='#d32958', shade='#a5bde6';
  // Jacket, lapels, and a hand extending from the royal cape.
  if (prince) {
    const reach=Math.round(4*Math.min(1,Math.max(0,(t-.58)*1.3)));
    rect(19,42,25,9,ink);rect(38,45,11,8,ink);rect(39,51,6,3,ink);
    rect(20,43,23,7,ruby);rect(39,46,9,6,ruby);rect(40,50,4,3,'#a91c52');
    rect(44,47,2,3,'#ff5582');
    rect(20,45,9,7,ink);rect(16-reach,47,10+reach,6,ink);
    rect(17-reach,48,10+reach,4,pearl);rect(17-reach,51,7+reach,1,shade);
    rect(16-reach,48,3,4,gold);
    rect(11-reach,47,6,5,ink);rect(10-reach,46,3,4,ink);rect(14-reach,45,3,4,ink);
    rect(12-reach,48,4,3,'#ffbf9b');rect(11-reach,47,2,2,pearl);rect(15-reach,46,1,3,pearl);
  }
  rect(24,40,13,15,ink);rect(20,43,21,10,ink);rect(18,45,25,6,ink);
  rect(21,44,19,8,prince?shade:'#4353ae');rect(19,46,23,4,prince?pearl:'#6188ef');
  rect(25,43,11,11,prince?pearl:'#7fb5ff');
  rect(26,42,9,4,ink);rect(28,44,5,3,pearl);rect(29,46,3,2,pearl);
  if (prince) {
    for (const x of [19,36]) {
      rect(x,44,6,4,ink);rect(x,44,6,2,gold);rect(x+1,44,4,1,pearl);
      for (let i=0;i<3;i++) rect(x+i*2,46,1,3,gold);
    }
    for (let k=0;k<5;k++) rect(33-k*2,45+k*2,3,2,ruby);
    rect(29,44,3,3,gold);rect(30,45,1,1,'#36d7da');
    rect(33,51,2,2,gold);rect(28,48,2,2,gold);
  } else {
    rect(21,45,4,1,'#a3eaff');rect(36,45,4,1,'#a3eaff');
    rect(29,48,3,6,'#5975cc');rect(30,49,1,1,pearl);rect(30,52,1,1,pearl);
  }
  // Round cheeks and a tapered jaw shared by both costumes.
  const shadow='#ece7ff';
  rect(17,19,27,12,ink);rect(19,16,23,18,ink);rect(22,14,17,8,ink);
  rect(25,12,11,4,ink);rect(16,28,29,7,ink);rect(17,29,27,4,'#ffc0a3');
  rect(19,23,23,14,ink);rect(21,35,19,5,ink);rect(23,37,15,4,ink);
  rect(20,20,21,16,shadow);rect(22,34,17,5,shadow);rect(24,38,13,2,shadow);
  rect(27,39,7,2,shadow);rect(21,20,19,15,'#fff');rect(23,34,15,4,'#fff');
  rect(25,37,11,2,'#fff');rect(28,38,5,2,'#fff');
  // Swept fringe, leaving the central column clear for the vertical label.
  rect(26,13,9,5,hair);rect(23,15,15,5,hair);rect(20,17,21,3,hair);
  rect(18,20,4,8,hair);rect(21,19,4,5,hair);rect(24,19,2,3,hair);
  rect(36,18,4,5,hair);rect(39,20,4,8,hair);rect(38,22,3,3,hair);
  rect(20,20,3,2,glint);rect(22,18,5,2,glint);rect(26,16,4,2,glint);
  rect(36,17,3,2,glint);rect(39,19,2,2,glint);
  if (prince) {
    rect(22,8,3,6,ink);rect(36,8,3,6,ink);rect(29,6,3,8,ink);
    rect(24,10,13,6,ink);rect(27,9,7,4,ink);
    rect(23,9,1,2,gold);rect(37,9,1,2,gold);rect(30,7,1,3,gold);
    rect(25,11,11,4,gold);rect(28,10,5,3,gold);rect(25,14,11,1,'#fff688');
    rect(29,11,3,2,ruby);rect(26,12,1,1,pearl);rect(34,12,1,1,pearl);
  }
}

export function drawCrush(ctx,c,heart,x,y,unit,width,height,reverse,still,mermaid=false,wet=false) {
  const t=still ? 1.5 : c.elapsed;
  ctx.save();
  if (reverse) {
    ctx.translate(width,0);
    ctx.scale(-1,1);
    x=width-x;
  }
  const dir=reverse ? -1 : 1, room=reverse ? width-x : x;
  if (c.phase==='hearts') {
    const base=y-unit*1.07;
    // Keep rising hearts clear of the life counter on small landscape screens.
    const lead=wet ? dir*unit*(room<115 && base-unit*.77<152 ? .56 : .15) : 0;
    for (let i=0;i<6;i++) {
      const u=still ? (i+.5)/6 : (t*.88+i/6)%1;
      const ease=1-Math.pow(1-u,2);
      const size=Math.round(unit*(.11+.12*(1-u)));
      const dx=unit*((i%2?1:-1)*(.12+.22*ease)+Math.sin(t*4+i)*.06);
      ctx.globalAlpha=Math.min(1,(1-u)*4);
      ctx.drawImage(heart,Math.round(x+lead+dx-size/2),Math.round(base-unit*.62*u-size),size,size);
    }
    ctx.restore();
    return;
  }
  const scale=Math.min(Math.max(1.39,unit/64),height*.29/61);
  const bob=still ? 0 : Math.round(1.4*scale*Math.sin(3.9*t));
  // When the swimmer is high on a short screen, move the bubble beside her.
  const top=Math.min(92,height*.26);
  const upperEdge=y-1.18*unit-61*scale;
  const side=upperEdge<top;
  const offset=side ? .85*unit+32*scale : Math.max(.42*unit,upperEdge<158 ? 96+31*scale-room : 0);
  let cx=Math.round(Math.max(32*scale+4,Math.min(width-32*scale-4,x+dir*offset)));
  let cy=Math.round(side ? Math.max(top+31*scale,y-.86*unit) : y-1.18*unit-31*scale)+bob;
  const ax=x+dir*unit*(wet ? .45 : side ? .3 : 0);
  const ay=y-unit*(wet ? .94 : side ? .87 : 1.02);
  // Meet her fingertip at 2.55 s. Approach along the heart trail even when
  // the bubble had to move sideways to clear the HUD.
  const reach=wet ? Math.min(1,Math.max(0,(t-2.25)/.30)) : 0;
  const close=reach*reach*(3-2*reach);
  const dist=Math.hypot(cx-ax,cy-ay);
  const move=close*Math.max(0,1-31*scale/dist);
  cx+=(ax-cx)*move;
  cy+=(ay-cy)*move;
  const pop=Math.max(0,Math.min(1,(t-thoughtTime+.46)/.46));
  ctx.globalAlpha=(1-Math.min(1,pop*2))*(1-close);
  for (let i=1;i<=3;i++) {
    const u=(1-31*scale/dist)*i/4;
    if (u<=0 || t<i*.05) continue;
    const size=Math.round(scale*(3+i));
    ctx.drawImage(heart,Math.round(ax+(cx-ax)*u-size/2),Math.round(ay+(cy-ay)*u-size/2),size,size);
  }
  ctx.globalAlpha=1-Math.min(1,pop*2);
  ctx.translate(cx,cy);
  if (t>.13 && pop<.5) {
    const k=scale*(.63+.37*Math.min(1,(t-.13)/.2)+pop*.21);
    ctx.save();
    ctx.scale(k,k);
    ctx.translate(-30.5,-30.5);
    bubble(ctx,heart,t,mermaid);
    if (reverse) {ctx.translate(61,0);ctx.scale(-1,1);}
    portrait(ctx,t,mermaid);
    ctx.restore();
    // Compress the glyphs vertically so the name fits the face in either direction.
    ctx.save();
    ctx.scale(k,.74*k);
    ctx.fillStyle=ink;
    ctx.font='8px Arcade, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    for (let i=0;i<3;i++) ctx.fillText('前男友'[i],0,(i-1)*8.2-.15);
    ctx.restore();
  }
  if (pop>0) {
    ctx.scale(scale,scale);
    ctx.globalAlpha=Math.min(1,(1-pop)*2);
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6+.27, r=21+(i%3+3)*5*pop;
      star(ctx,Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r),
        Math.ceil((1-pop)*(3+i%2)),i%2?'#fff584':'#fff');
    }
  }
  ctx.restore();
}
