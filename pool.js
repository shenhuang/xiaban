import {drawDiver} from './diver-art.js?v=night56';
import {drawBallSplash} from './playland.js?v=night56';
import {courseRandom} from './race.js?v=night71';
import {breakerTime} from './surf.js?v=night71';

const cap=n=>Math.min(1,Math.max(0,n));

// One independent 50% draw per game minute. A private stream keeps the
// outcome fixed across frames and resumes without consuming layout rolls.
export function maskAge(seed,time) {
  const minute=Math.floor(time/60);
  const age=time-minute*60-3;
  if (age<=0 || age>=8) return 0;
  const roll={layoutRng:(seed^Math.imul(minute+1,0x85ebca6b))>>>0};
  return courseRandom(roll)<.5 ? age : 0;
}
// Away from the ball pit, a bunch of balloons carries the same mask.
function drawBalloons(ctx,block,age) {
  const ink='#231841';
  for (const [dx,dy,dark,light] of [
    [-12,-31,'#cf2260','#ff5e84'],[12,-33,'#2774bd','#56f1df'],[0,-40,'#f5812e','#ffde4c']
  ]) {
    const x=dx+Math.round(2*Math.sin(age*2.2+dy)), y=dy+Math.round(Math.cos(age*2.8+dx));
    ctx.beginPath();
    ctx.moveTo(x,y+10);
    ctx.quadraticCurveTo(x*.5+2,-18,dx*.45,-7);
    ctx.lineWidth=1.8;
    ctx.strokeStyle=ink;
    ctx.stroke();
    ctx.lineWidth=.8;
    ctx.strokeStyle='#fffbe3';
    ctx.stroke();
    block(ink,x-3,y+8,6,4);
    block(light,x-2,y+9,4,2);
    for (const [row,r] of [[-10,4],[-9,6],[-7,8],[-4,9],[4,8],[6,6],[8,4]]) {
      const h=row===-4?8:row===-7?3:2;
      block(ink,x-r,y+row,2*r,h);
      if (row>-10 && row<8) block(dark,x-r+2,y+row,2*r-4,h);
    }
    block(light,x-5,y-7,9,11);
    block(light,x-7,y-4,12,6);
    block(light,x-3,y-8,6,14);
    block('#fffde6',x-5,y-5,3,5);
    block('#fffde6',x-3,y-7,3,3);
    block('#fff3d2',x+4,y+2,1,2);
  }
}

export function drawMask(ctx,s,w,floor,unit,reduced,speech) {
  const age=maskAge(s.course.duel?.seed,s.time);
  if (!age) return;
  const amount=cap(Math.min(age,8-age)*2);
  const park=s.scene==='playland', compact=!park && floor<4.5*unit;
  const bob=reduced?0:unit*.045*Math.sin(age*3);
  const x=Math.round(w*(park ? .66 : reduced ? .64 : .70-.015*age));
  // Keep clear of both lanes. In short viewports the prompt sits beside the strings.
  const y=Math.round((park ? floor*.70-unit*.15*amount : floor*(compact ? .37 : .59))-bob);
  const scale=compact ? Math.max(1,Math.min(floor/230,unit/40)) : Math.max(1.6,Math.round(unit/43));
  const block=(color,x,y,w,h)=>{
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  };
  ctx.save();
  ctx.globalAlpha=amount;
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  const ink='#231841',white='#fffbe0';
  if (!park) drawBalloons(ctx,block,reduced?0:age);
  // A striped snorkel, two turquoise lenses and the nose pocket.
  block(ink,14,-14,6,21);
  block('#ff782c',16,-13,2,19);
  block(ink,13,-16,8,6);
  block('#ffe85e',14,-15,6,3);
  block(ink,-18,-6,36,12);
  block(ink,-15,-9,30,18);
  block('#f89917',-16,-5,32,10);
  block('#ffe44a',-14,-7,28,14);
  for (const d of [-1,1]) {
    ctx.save();
    ctx.scale(d,1);
    block(ink,1,-6,12,11);
    block(ink,0,-5,14,7);
    block('#0975ba',2,-4,10,8);
    block('#3ef0f0',2,-4,10,5);
    block(white,4,-4,5,2);
    block(white,3,-2,2,2);
    block(ink,1,5,5,3);
    ctx.restore();
  }
  block(ink,-3,2,6,8);
  block('#9cf1ff',-1,3,2,4);
  for(let i=0;i<3;i++) {
    const a=reduced?2:1+Math.round(1+Math.sin(age*5+i*2));
    const dx=i===1?24:-21+i*3,dy=i===0?-10:10-i*2;
    block(white,dx-a,dy,a*2+1,1);
    block(white,dx,dy-a,1,a*2+1);
  }
  ctx.restore();
  if (amount<.55) return;
  const top=y-(park?18:54)*scale;
  const bubble=compact ? speech('点我捡面镜！',x-26*scale-4*unit/5,y,'greeting')
                       : speech('点我捡面镜！',x,top,'greeting');
  return {body:{x:(s.reverse?w-x:x)-23*scale,y:top,w:46*scale,h:y+14*scale-top},bubble};
}

// The shared course clock cuts at 0.7 s. Fit the leap and the splash on
// either side of it without charging extra distance or a player jump.
export function drawPoolJump(ctx,art,s,w,floor,unit,x,reduced) {
  const {wet,entering,transition:t}=s.sea;
  const elapsed=entering?t:breakerTime-t;
  const u=cap(elapsed/.48), px=x+(w*.64-x)*u;
  const time=s.time;
  ctx.save();
  if (wet) {
    const depth=cap((elapsed-.7)/.7);
    const y=-unit*.4+(floor-unit*(entering?0:s.air)+unit*.4)*(1-(1-depth)**2);
    ctx.translate(x,y-unit*.46);
    if (!reduced) ctx.rotate((entering?1:-1)*(1-depth)**2);
    if (s.runner.diver) drawDiver(ctx,0,unit*.46,unit,time,{avatar:art['bao-avatar'],wet:true});
    else ctx.drawImage(art[s.runner.prefix+'swim'],Math.floor(time*9)%8*256,0,256,176,-unit*.8,-unit*.55,unit*1.6,unit*1.1);
  } else {
    const surface=floor*.71, size=unit*(1-.54*u);
    const py=floor+(surface-floor)*u-unit*((reduced ? .33 : .84)*4*u*(1-u)+s.air*(1-u));
    const sink=cap((elapsed-.48)/.12);
    ctx.beginPath();
    ctx.rect(0,0,w,floor+(surface-floor)*u+2);
    ctx.clip();
    ctx.translate(px,py+size*(sink*1.25-.5));
    if (!reduced) ctx.rotate(u*(entering ? .86 : -.57));
    if (s.runner.diver) drawDiver(ctx,0,size*.5,size,time,{avatar:art['bao-avatar'],jump:true});
    else ctx.drawImage(art[s.runner.prefix+'jogger'],9*192,0,192,176,-size*.6,-size*.55,size*1.2,size*1.1);
  }
  ctx.restore();
  if (!wet) drawBallSplash(ctx,w*.64,floor*.71,unit*.56,entering?t-.45:t-.81,reduced);
}
