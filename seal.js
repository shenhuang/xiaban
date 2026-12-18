import {advanceRun,courseRandom,metersPerUnit,refreshPace} from './race.js?v=night50';
import {drawSeal,drawPenguin,sealCarry} from './seal-art.js?v=night50';

export function initSeal(s) {
  s.hungerRemaining=s.mealCapacity=100;
  // Give the opening leap a visible target without spending the layout RNG.
  if (s.scene==='beach' && s.course.weights!=='none')
    s.weights.push({x:3.74,y:.46,phase:0,penguin:true});
  s.seal={charge:0,duration:1,range:0,peak:0,land:0,fish:0,blue:false,groups:0};
}

export function spendEnergy(s,cost,damage) {
  if (!s.hungry) return;
  s.hungerRemaining-=cost;
  if (s.hungerRemaining<=1e-7) {
    s.hungerRemaining=100;
    damage('hunger');
  }
}

// The preview and the leap use the same world coordinates. A drink picked
// up in midair changes the following leap, never the chosen landing point.
function arc(s,charge) {
  const shore=s.sea?.breakMeters ?? Infinity;
  const remaining=Math.max(0,shore-s.meters)/metersPerUnit;
  const span=.38+3.77*charge;
  const range=remaining-span<.20 ? remaining : span;
  return {range,peak:.22+1.34*charge};
}
export function launchSeal(s,damage,bounce) {
  const a=s.seal;
  const charge=Math.max(.10,a.charge);
  // A tap can begin and end between consecutive animation frames.
  if (charge>a.charge) spendEnergy(s,(charge-a.charge)*20,damage);
  a.charge=0;
  s.input=null;
  if (!s.lives) return;
  refreshPace(s);
  Object.assign(a,arc(s,charge));
  a.duration=(.32+.64*charge)*2.475/s.velocity;
  a.land=0;
  s.leap=0;
  s.jumps++;
  bounce(charge);
}

export function advanceSeal(s,dt,damage,bounce,land) {
  const a=s.seal;
  if (s.input!=null && s.leap<0) {
    const delta=Math.min(1-a.charge,dt);
    a.charge+=delta;
    spendEnergy(s,20*delta,damage);
    if (!s.lives) return;
    if (a.charge>=1-1e-7) launchSeal(s,damage,bounce);
  }
  if (s.leap<0) {
    advanceRun(s,dt,1,0);
    return;
  }
  // Keep the last partial step inside the projected parabola.
  const step=Math.min(dt,a.duration-s.leap);
  advanceRun(s,dt,1,a.range/a.duration*step/dt);
  s.leap+=step;
  const u=s.leap/a.duration;
  s.air=4*a.peak*u*(1-u);
  if (u>=1-1e-7) {
    s.leap=-1;
    s.air=0;
    a.land=.65;
    land();
  }
}

// Replace whole reward trails, leaving the shared generator and all
// bottles, fruit and hazards in exactly the same sequence for challengers.
export function penguins(s,dt) {
  const a=s.seal;
  for (const w of s.weights) {
    if (w.heal || w.drink || w.eaten) continue;
    if (!w.penguin) {
      if (w.phase || a.groups++%(s.course.weights==='few'?2:3)!==0) {
        w.eaten=true;
        continue;
      }
      w.penguin=true;
    }
    if (w.x-s.distance<2.24 && w.flee==null) w.flee=0;
    if (w.flee==null) continue;
    w.flee+=dt;
    if (w.flee>.14 && w.flee<1.22) {
      const sprint=Math.min(1,(w.flee-.14)*6,(1.22-w.flee)*4);
      w.x+=dt*1.85*sprint;
    }
  }
}

let icon;
export function penguinIcon() {
  if (!icon) {
    const c=document.createElement('canvas');
    c.width=c.height=80;
    drawPenguin(c.getContext('2d'),40,40,69,0,false,true);
    icon=c.toDataURL();
  }
  return icon;
}

export function aimSeal(ctx,s,x,y,unit,stepX) {
  const {range,peak}=arc(s,Math.max(.1,s.seal.charge));
  const span=range*stepX;
  const dot=Math.max(3,Math.round(unit*.041));
  const n=Math.max(6,Math.round((span+peak*unit*1.5)/(dot*3.5)));
  const tip=Math.round(x+span);
  const dive=s.sea && Math.abs(s.sea.breakMeters-s.meters-range*metersPerUnit)<1e-5;
  ctx.save();
  // Outline both the points and the landing mark against bright sand.
  for (let pass=0;pass<2;pass++) {
    ctx.fillStyle=pass?'#fff8a8':'#201947';
    const r=pass?dot:dot*1.8;
    for(let i=1;i<n;i++) {
      const u=i/n, py=y-4*peak*u*(1-u)*unit;
      const side=Math.round(r*(i%3?1:1.45));
      ctx.fillRect(Math.round(x+span*u-side/2),Math.round(py-side/2),side,side);
    }
    ctx.strokeStyle=pass?(dive?'#69ffff':'#ffde54'):'#201947';
    ctx.lineWidth=pass?dot*.76:dot*1.6;
    ctx.beginPath();
    ctx.ellipse(tip,y,unit*.18,unit*.052,0,0,2*Math.PI);
    ctx.stroke();
  }
  if (dive) {
    for (let i=-2;i<=2;i++) {
      ctx.fillStyle=i%2?'#efffff':'#0694e4';
      ctx.fillRect(tip+(i-.5)*dot*2,y-(2+Math.abs(i)%2)*dot,dot*2,dot*2);
    }
  }
  ctx.restore();
}

export function drawChick(ctx,w,x,y,unit,t) {
  const age=w.flee;
  const scared=age!=null && age<1.22;
  const swimming=scared && age>.14;
  ctx.save();
  ctx.translate(x,y);
  if (swimming) {
    for(let i=0;i<3;i++) {
      const phase=(age*3+i/3)%1;
      ctx.fillStyle='#d4fbff';
      const side=Math.max(2,unit*.048*(1-phase));
      ctx.fillRect(-unit*(.19+phase*.35),unit*(.04+.09*Math.sin(phase*6)),side,side);
    }
    ctx.rotate(.85+.13*Math.sin(t*17));
  }
  drawPenguin(ctx,0,0,unit*.46,t,scared,!(age>.14));
  ctx.restore();
  if (scared && age<.75) {
    const p=Math.max(2,Math.round(unit*.026));
    const top=Math.round(y-unit*(.42+Math.min(.07,age*.5)));
    ctx.fillStyle='#211531';ctx.fillRect(x-2*p,top-p,4*p,9*p);
    ctx.fillStyle='#ffe559';ctx.fillRect(x-p,top,2*p,4*p);ctx.fillRect(x-p,top+5*p,2*p,2*p);
  }
}

export const sealReply='难道这就是无法上吊之人？';
export function tryVisit(s) {
  const entry=(s.sea.stage+1)/2;
  const random=s.course.duel ? {layoutRng:(s.course.duel.seed^Math.imul(entry,0x7f4a7c15))>>>0} : null;
  if (courseRandom(random)<Math.min(25,entry*5)/100) s.sealVisit={at:s.time};
}
const cap=x=>Math.max(0,Math.min(1,x));
const meetX=(age,w,u)=>w*.67+(w*.33+u*.64)*(1-cap(age/1.12))**2-(w*.67+u*.65)*cap((age-5.6)/1.4)**2;
const meetY=age=>.72+.17*Math.sin(3.5*age);

export function drawSealVisit(ctx,faces,s,width,floor,unit,hero,speech) {
  const v=s.sealVisit, age=s.time-v.at;
  if (!v.joinedAt) {
    const x=meetX(age,width,unit), y=floor-meetY(age)*unit;
    drawSeal(ctx,faces,x,y,unit,s.time,{wet:true,flip:true,carry:true});
    const center=s.reverse?width-x:x;
    const bubble=age>.45 && age<5.9 && speech(age<3.8?'我正在努力成为一只小海豹':'点我打招呼！',x,y-unit*1.05,'greeting');
    return {body:{x:center-unit*.65,y:y-unit,w:unit*1.3,h:unit*1.12},bubble};
  }
  const elapsed=s.time-v.joinedAt, start=v.joinedAt-v.at;
  const sx=meetX(start,width,unit), sy=floor-meetY(start)*unit;
  const f=1-(1-cap(elapsed/.74))**2;
  const x=sx+(hero+unit*1.38-sx)*f;
  const y=sy+(floor-(s.air+.10+.08*Math.sin(5*s.time))*unit-sy)*f;
  drawSeal(ctx,faces,x,y,unit*.92,s.time,{wet:true,flip:elapsed<.18});
  if (elapsed<1.3) {
    const t=elapsed/1.3;
    const pos=sealCarry(v.joinedAt,{wet:true,flip:true,carry:true});
    drawPenguin(ctx,sx+pos.x*unit-(sx+unit)*t*t,sy+unit*(pos.y+.45*Math.sin(t*5)),unit*pos.size,s.time,true,true);
  }
}
