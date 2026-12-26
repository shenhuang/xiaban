import {mangoFactor} from './juice.js?v=night99';
import {isWaterScene,foodFor,advanceRun,courseRandom,metersPerUnit,refreshPace,stopTime} from './race.js?v=night124';
import {drawSeal,drawPenguin,drawToyPenguin,swimPenguin,sealCarry} from './seal-art.js?v=night55';

const chickHeight=.21, chickGap=1.38;
// Percent per full charge and per active second underwater.
export const sealCost={charge:25,swim:7.5};

export function initSeal(s) {
  s.hungerRemaining=s.mealCapacity=100;
  // Ordinary city routes reserve an empty first group for running. At
  // medium/fast pace the first meal can then be over four full jumps
  // away. Give CY one low snack without changing the shared layout RNG.
  if (s.hungry && !s.holiday && !isWaterScene(s.scene) && s.nextX>12.5 &&
      (s.course.food==='normal' || s.course.food==='many')) {
    s.foes.push({x:9.8,kind:foodFor(s.runner,s.course)[0],air:false});
  }
  // Give the opening leap a visible target without spending the layout RNG.
  if (isWaterScene(s.scene) && s.course.weights!=='none')
    s.weights.push({x:3.74,y:chickHeight,phase:0,penguin:true,toy:s.scene==='playland'});
  s.seal={charge:0,duration:1,range:0,peak:0,land:0,fish:0,blue:false,groups:0};
}

export function spendEnergy(s,cost,damage) {
  if (!s.hungry) return;
  s.hungerRemaining-=cost;
  // On land the last 25% buys the whole fourth jump. It can still
  // reach a meal. Only an additional charge would overdraw the bar.
  if (s.sea?.wet ? s.hungerRemaining<=1e-7 : s.hungerRemaining< -1e-7) {
    s.hungerRemaining=100;
    damage('hunger');
  } else if (s.hungerRemaining<1e-7) s.hungerRemaining=0;
}

// The preview and the leap use the same world coordinates. A drink picked
// up in midair changes the following leap, never the chosen landing point.
function arc(charge,seal) {
  const factor=seal.mango ? mangoFactor : 1;
  return {range:(.38+3.77*charge)*factor,peak:(.22+1.34*charge)*factor};
}
export const chargeCost=s=>sealCost.charge*(s.seal.coconut && !s.sea?.wet ? .5 : 1);
// A fixed camera for the entire arc. Only pan after contact, with the sand,
// pickups and CY's shadow all measured from the same origin. Old checkpoints
// without a camera anchor can reconstruct the current jump from its phase.
// Reserve room before a cup is collected. Changing the camera scale
// mid-flight would move the landing point on screen.
export const frameSpan=s=>s.scene==='beach' && s.course.energy ? 4.15*mangoFactor+.20 : 4.35;
export function sealLead(s) {
  if (!s.seal || s.sea?.wet) return 0;
  const a=s.seal, x=s.fall ? s.fall.start : s.distance;
  const delta=Number.isFinite(a.camera) ? x-a.camera : a.range*(s.leap<0 ? 1 : s.leap/a.duration);
  const age=s.fall ? (s.lives ? stopTime-s.pit : s.ko) : s.leap>=0 ? 0 : .65-a.land;
  const u=cap((age-.045)/.40);
  return Math.min(frameSpan(s),Math.max(0,delta))*(1-u*u*(3-2*u));
}
export function launchSeal(s,damage,bounce) {
  const a=s.seal;
  const charge=a.pending ?? Math.max(.10,a.charge);
  const shot=arc(charge,a), lead=sealLead(s);
  s.input=null;
  // A very early tap is retained until its landing fits inside the frame.
  if (lead+shot.range>frameSpan(s)) {
    a.pending=charge;
    return;
  }
  a.pending=null;
  a.camera=s.distance-lead;
  // A tap can begin and end between consecutive animation frames.
  if (charge>a.charge) spendEnergy(s,(charge-a.charge)*chargeCost(s),damage);
  a.charge=0;
  if (!s.lives) return;
  refreshPace(s);
  // Queued taps and cancelled charges do not use a jump.
  if (a.coconut) a.coconut--;
  if (a.mango) a.mango--;
  Object.assign(a,shot);
  a.duration=(.32+.64*charge)*2.475/s.velocity;
  a.land=0;
  s.leap=0;
  s.jumps++;
  bounce(charge);
}

export function advanceSeal(s,dt,damage,bounce,land) {
  const a=s.seal;
  a.land=Math.max(0,a.land-dt);
  if (a.pending) launchSeal(s,damage,bounce);
  else if (s.input!=null && s.leap<0) {
    const delta=Math.min(1-a.charge,dt);
    a.charge+=delta;
    spendEnergy(s,chargeCost(s)*delta,damage);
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
  const a=s.seal, wet=s.sea?.wet;
  const heal=!wet && s.weights.find(w=>w.heal && w.y<1);
  const obstacles=heal ? [heal,...s.foes] : s.foes;
  for (const w of s.weights) {
    if (w.heal || w.drink || w.eaten) continue;
    if (!w.penguin) {
      if (w.phase || a.groups++%(s.course.weights==='few'?2:3)!==0) {
        w.eaten=true;
        continue;
      }
      w.penguin=true;
      if (s.scene==='playland') w.toy=true;
    }
    // A high trail may sit directly above a well, an urchin or a meal.
    // Move the chick into the clear as it spawns, then limit its sprint.
    if (!wet && w.y!==chickHeight) {
      w.y=chickHeight;
      for (const o of obstacles) {
        if (!o.air && Math.abs(w.x-o.x)<chickGap) w.x=o.x+(o.heal ? -chickGap : chickGap);
      }
    }
    // A toy stays at its spawn point, even when CY is within reach.
    if (w.toy) continue;
    if (wet) w.x+=dt*.32;
    if (w.x-s.distance<2.24 && w.flee==null) w.flee=0;
    if (w.flee==null) continue;
    w.flee+=dt;
    if (w.flee>.14 && w.flee<1.22) {
      const sprint=Math.min(1,(w.flee-.14)*6,(1.22-w.flee)*4);
      let step=dt*(wet?1.53:1.85)*sprint;
      if (!wet) for (const o of obstacles) {
        if (!o.air && o.x>w.x) step=Math.min(step,Math.max(0,o.x-w.x-chickGap));
      }
      w.x+=step;
    }
  }
}

const icons=new Map();
export function penguinIcon(toy=false) {
  if (!icons.has(toy)) {
    const c=document.createElement('canvas');
    c.width=c.height=80;
    if (toy) drawToyPenguin(c.getContext('2d'),40,40,69);
    else drawPenguin(c.getContext('2d'),40,40,69,0,false,true);
    icons.set(toy,c.toDataURL());
  }
  return icons.get(toy);
}

export function aimSeal(ctx,s,x,y,unit,stepX) {
  const {range,peak}=arc(Math.max(.1,s.seal.charge),s.seal);
  const span=range*stepX;
  const dot=Math.max(3,Math.round(unit*.041));
  const n=Math.max(6,Math.round((span+peak*unit*1.5)/(dot*3.5)));
  const tip=Math.round(x+span);
  const landing=s.meters+range*metersPerUnit;
  const dive=s.sea && landing+1e-7>=s.sea.breakMeters && landing<(s.course.target ?? Infinity)-1e-7;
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

export function alarmMark(ctx,x,y,unit,age) {
  const p=Math.max(2,Math.round(unit*.026));
  const top=Math.round(y-unit*Math.min(.045,age*.5));
  ctx.fillStyle='#211531';ctx.fillRect(x-2*p,top-p,4*p,9*p);
  ctx.fillStyle='#ffe559';ctx.fillRect(x-p,top,2*p,4*p);ctx.fillRect(x-p,top+5*p,2*p,2*p);
}

export function drawChick(ctx,w,x,y,unit,t,wet,lift=0) {
  const age=w.flee;
  const scared=age!=null && age<1.22;
  if (!wet) {
    ctx.fillStyle='#2e163c74';
    ctx.fillRect(x-unit*.14,y+unit*.014,unit*.28,unit*.048);
    ctx.fillRect(x-unit*.19,y+unit*.024,unit*.38,unit*.028);
    y-=unit*(chickHeight+lift);
  }
  if (w.toy) return drawToyPenguin(ctx,x,y,unit*.46);
  if (wet) swimPenguin(ctx,x,y,unit*.46,t,scared);
  else drawPenguin(ctx,x,y,unit*.46,t,scared,!(age>.14));
  if (!w.eaten && scared && age<.75) {
    alarmMark(ctx,x,y-unit*(wet?.42:.48),unit,age);
  }
}

// A title-screen pantomime. Neither the course clock nor the real pickup
// moves, and the small sidestep stays inside the difficulty button.
export function drawSealTease(ctx,faces,x,chickX,floor,unit,t,age,shadow) {
  const ramp=(from,to)=>{
    const u=cap((age-from)/(to-from));
    return u*u*(3-2*u);
  };
  const wind=ramp(.08,.50)*(1-ramp(.50,.66));
  const peek=ramp(.47,.68)*(1-ramp(1.32,1.72));
  const cx=x+unit*(.14*peek-.042*wind);
  const grimace=ramp(.55,.69)*(1-ramp(1.28,1.48));
  const land=age>1.48 ? Math.max(0,2.13-age) : 0;
  shadow(cx,unit*.35);
  drawSeal(ctx,faces,cx,floor,unit,t,{charge:.68*wind,land,grimace});
  // The chick sees the face, springs backwards and glances back before
  // waddling to its mark. Its shadow stays on the ground during the hop.
  const startle=age-.72;
  const flee=startle>=0 && startle<.81 ? startle : undefined;
  const step=ramp(2.05,2.96);
  const hop=cap(startle/.36);
  const lift=.20*4*hop*(1-hop)+.031*Math.abs(Math.sin(step*4*Math.PI));
  const px=chickX+unit*.235*(.56*ramp(.74,1.08)+.44*ramp(1.08,1.5)-step);
  drawChick(ctx,{flee},px,floor,unit,t,false,lift);
}

export const sealReply='难道这就是无法上吊之人？';
export function tryVisit(s) {
  // The mermaid's opening swim on the beach counts as dive one (stage
  // zero). In Playland her first swim is stage one, like other swimmers.
  const entry=Math.floor(s.sea.stage/2)+(s.runner.mermaid?0:1);
  if (!entry) return;
  const random=s.course.duel ? {layoutRng:(s.course.duel.seed^Math.imul(entry,0x7f4a7c15))>>>0} : null;
  if (courseRandom(random)<Math.min(25,entry*5)/100) s.sealVisit={at:s.time};
}
const cap=x=>Math.max(0,Math.min(1,x));
const meetX=(age,w,u)=>w*.67+(w*.33+u*.64)*(1-cap(age/1.12))**2-(w*.67+u*.65)*cap((age-5.6)/1.4)**2;
const meetY=age=>.72+.17*Math.sin(3.5*age);

export function drawSealVisit(ctx,faces,s,width,floor,unit,hero,speech) {
  const v=s.sealVisit, age=s.time-v.at;
  const toy=s.scene==='playland';
  if (!v.joinedAt) {
    const x=meetX(age,width,unit), y=floor-meetY(age)*unit;
    drawSeal(ctx,faces,x,y,unit,s.time,{wet:true,flip:true,carry:true,toy});
    const center=s.reverse?width-x:x;
    const bubble=age>.45 && age<5.9 && speech(age<3.8?'我正在努力成为一只小海豹':'点我打招呼！',x,y-unit*1.15,'greeting');
    return {body:{x:center-unit*.65,y:y-unit,w:unit*1.3,h:unit*1.12},bubble};
  }
  const elapsed=s.time-v.joinedAt, start=v.joinedAt-v.at;
  const sx=meetX(start,width,unit), sy=floor-meetY(start)*unit;
  const f=1-(1-cap(elapsed/.74))**2;
  const x=sx+(hero+unit*1.38-sx)*f;
  const y=sy+(floor-(s.air+.10+.08*Math.sin(5*s.time))*unit-sy)*f;
  drawSeal(ctx,faces,x,y,unit*.92,s.time,{wet:true,flip:elapsed<.18,carry:toy,toy});
  if (!toy && elapsed<1.3) {
    const t=elapsed/1.3;
    const pos=sealCarry(v.joinedAt,{wet:true,flip:true,carry:true});
    const px=sx+pos.x*unit-(sx+unit)*t*(.38+.62*t);
    // Slip through the gap between the swimmer's head and his reply.
    const startY=sy+unit*pos.y;
    const py=startY+(floor-unit*(1.01+s.air)-startY)*cap(t/.43);
    swimPenguin(ctx,px,py,unit*pos.size,s.time,true,true);
  }
}
