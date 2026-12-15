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
export function afterRunning(s,dt,scale,tone) {
  const c=s.crush;
  c.stride+=dt*(12+s.velocity/scale)*scale;
  if (c.phase==='waiting') {
    if (s.lives===s.runner.maxLives) {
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
  for (let i=-r;i<=r;i++) {
    const half=Math.round(Math.sqrt((r+.15)**2-i*i));
    ctx.fillRect(x-half,y+i,half*2+1,1);
  }
}

const navy='#291937', white='#fff9eb';
const cloud=[[17,34,16],[26,20,15],[41,16,15],[56,21,15],[65,36,15],
  [59,47,15],[41,49,15],[25,47,15],[17,42,12]];
function puff(ctx,grow,color) {
  for (const [x,y,r] of cloud) disc(ctx,x,y,r+grow,color);
  box(ctx,18,18,46,30,color);
}

// A white, anonymous face acts as the name plate. Keep its lettering upright
// on both legs of the endless course.
function portrait(ctx,scale,t,heart,still) {
  const dark='#15142f', hair='#33284d', shine='#544167', jacket='#536bd0';
  const rect=(...args)=>box(ctx,...args);
  ctx.save();
  ctx.scale(scale,scale);
  puff(ctx,1,navy);
  puff(ctx,0,'#ff99bd');
  puff(ctx,-2,white);
  for (const [x,y] of [[10,29],[63,21],[66,41]]) {
    const n=still ? 8 : 7+Math.round(Math.sin(t*5+x));
    ctx.drawImage(heart,x,y,n,n);
  }
  // Shoulders, shirt collar and neck.
  rect(27,49,29,8,dark);rect(24,52,35,5,dark);rect(21,55,41,4,dark);
  rect(28,51,27,5,jacket);rect(25,54,33,4,jacket);rect(23,56,37,2,jacket);
  rect(33,49,16,5,dark);rect(36,50,10,3,'#ffdac9');rect(38,53,6,2,white);
  rect(39,55,4,3,white);rect(29,53,3,2,'#a9dfff');rect(50,53,3,2,'#a9dfff');
  // Short tousled hair and ears around a deliberately blank white face.
  rect(18,20,46,23,dark);rect(23,14,36,34,dark);rect(29,10,25,41,dark);
  rect(37,7,11,4,dark);rect(52,9,5,8,dark);rect(18,16,10,6,dark);
  rect(17,32,49,9,dark);rect(18,34,47,5,'#ffd4c5');
  rect(21,23,40,20,'#e5def8');rect(24,42,34,4,'#e5def8');rect(30,45,23,4,'#e5def8');
  rect(22,23,38,18,'#fff');rect(25,39,32,5,'#fff');rect(32,43,19,4,'#fff');
  rect(20,20,43,7,hair);rect(24,16,34,7,hair);rect(30,12,23,5,hair);
  rect(39,10,7,4,hair);rect(53,12,2,6,hair);rect(20,18,8,4,hair);
  rect(20,25,6,5,hair);rect(26,24,6,4,hair);rect(36,24,7,4,hair);
  rect(43,23,5,3,'#fff');rect(46,24,4,3,'#fff');rect(57,23,5,6,hair);
  rect(27,18,9,2,shine);rect(32,16,9,2,shine);rect(49,18,6,2,shine);
  rect(42,11,3,2,shine);rect(23,22,3,2,shine);
  ctx.restore();
  ctx.fillStyle=navy;
  ctx.font=Math.floor(11.8*scale)+'px Arcade, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText('前男友',41*scale,35.8*scale,37*scale);
}

export function drawCrush(ctx,c,heart,x,y,unit,width,height,reverse,still) {
  const t=c.elapsed;
  ctx.save();
  if (reverse) {
    ctx.translate(width,0);
    ctx.scale(-1,1);
    x=width-x;
  }
  if (c.phase==='hearts') {
    const base=y-unit*1.07;
    for (let i=0;i<6;i++) {
      const u=still ? (i+.5)/6 : (t*.88+i/6)%1;
      const ease=1-Math.pow(1-u,2);
      const size=Math.round(unit*(.11+.12*(1-u)));
      const dx=unit*((i%2?1:-1)*(.12+.22*ease)+Math.sin(t*4+i)*.06);
      ctx.globalAlpha=Math.min(1,(1-u)*4);
      ctx.drawImage(heart,Math.round(x+dx-size/2),Math.round(base-unit*.62*u-size),size,size);
    }
    ctx.restore();
    return;
  }
  const scale=Math.min(Math.max(1.48,unit/53),height*.35/68);
  const bob=still ? 0 : Math.round(2*scale*Math.sin(3.9*t));
  const center=Math.round(Math.max(44*scale+4,Math.min(width-44*scale-4,x+(reverse?-1:1)*unit*.43)));
  const bottom=Math.round(y-unit*1.22)+bob;
  const grow=still ? 1 : Math.min(t/.19,1);
  for (let i=0;i<2;i++) {
    const r=Math.round(scale*(i+1.7));
    const xx=Math.round(x+(center-x)*(i+1)*.26);
    const yy=Math.round(y-unit*(1.055+i*.10));
    disc(ctx,xx,yy,r+2,navy);
    disc(ctx,xx,yy,r,white);
  }
  if (grow>0) {
    ctx.translate(center,bottom);
    const k=.62+.38*grow;
    ctx.scale(k,k);
    ctx.translate(-41*scale,-64*scale);
    portrait(ctx,scale,t,heart,still);
  }
  ctx.restore();
}
