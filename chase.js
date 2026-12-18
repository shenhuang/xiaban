// Exclusive course. Keep it out of the regular difficulty list and shared routes.
export const chaseCourse={
  id:'chase',name:'恶犬追逐',scene:'shanghai',target:null,pace:'slow',
  sport:true,energy:true,food:'none',weights:'none',coffee:true,wells:false
};
export const chaseTip='跳起喝饮料、跨路障。撞上会减速，被狗咬掉一颗心！';

export function newChase() {
  return {gap:.82,slow:0,cry:0,nextBark:.38,bark:0,warned:false,bumps:0,kits:0,bites:0};
}

export function validChase(s,course) {
  const dog=s.chase;
  const {target,coffee,scene}=course;
  return dog && typeof coffee==='boolean' &&
    (target===null || (target>=1000 && Number.isSafeInteger(target*10))) && [s.course,course].every(c=>
    Object.entries({...chaseCourse,target,coffee,scene}).every(([k,v])=>c[k]===v) &&
    c.duel?.ownerId==='chase' && c.duel.scene===c.scene && !c.duel.locked &&
    !c.timeLimit && !c.hurdles && !c.legacyDrinks) &&
    [dog.gap,dog.slow,dog.cry,dog.bark,dog.nextBark].every(n=>Number.isFinite(n) && n>=0) &&
    dog.gap<=1 && dog.slow<=1.2 && dog.cry<=1.15 && dog.bark<=.65 &&
    [dog.bumps,dog.bites,dog.kits].every(n=>Number.isSafeInteger(n) && n>=0) &&
    s.lives===4+dog.kits-dog.bites && (coffee || !dog.kits) && !s.fall && s.speedFactor===1.2;
}

// Alternate high cans with low barriers. Even at double speed there is time
// for a complete jump and landing between any two consecutive encounters.
export function fillChase(s,ahead,pace,random,metersPerUnit) {
  const end=((s.course.target ?? Infinity)-24)/metersPerUnit;
  while (s.nextX<ahead && s.nextX<end) {
    const x=s.nextX, i=s.group++;
    if (i%2===0) {
      const drink=i%4===0?'sport':'energy';
      s.weights.push({x,y:1.7,phase:i,drink});
    } else {
      s.foes.push({kind:'barrier',x,air:false});
      // A well-timed jump clears the barrier and collects the kit above it.
      if (s.course.coffee && i%12===7) s.weights.push({x,y:1.72,phase:i,heal:'medkit'});
    }
    s.nextX+=pace*(3.45+random(s)*1.05);
  }
}

let kit;
export function medkitSprite() {
  if (kit) return kit;
  kit=document.createElement('canvas');
  kit.width=kit.height=24;
  const ctx=kit.getContext('2d'),ink='#211235';
  function box(x,y,w,h,color) {ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  box(7,1,10,7,ink);box(9,3,6,3,'#80effc');box(10,4,4,2,ink);
  box(1,7,22,14,ink);box(3,5,18,18,ink);
  box(3,8,18,11,'#77b0da');box(4,7,16,14,'#ceedff');
  box(4,8,16,10,'#fff9dc');box(4,19,16,2,'#66c6dc');
  box(10,8,4,11,'#e52b46');box(6,12,12,4,'#e52b46');
  box(10,8,4,1,'#ff6850');box(6,12,4,1,'#ff6850');
  return kit;
}
export const medkitIcon=()=>medkitSprite().toDataURL();

export function chaseScale(s) {
  const {cry,slow}=s.chase || s.dogVisit.dog;
  if (slow) return 1-.48*Math.min(1,slow*1.8);
  if (cry && !s.boost) return 1+.86*Math.min(1,cry*1.6);
  return 1;
}

// The camera compresses the lead into one visible stretch of road. Only
// active race time advances the pursuit, including the wind-up and recovery.
export function pursue(s,dt,pace,cue) {
  const dog=s.chase || s.dogVisit.dog;
  dog.cry=Math.max(0,dog.cry-dt);
  dog.slow=Math.max(0,dog.slow-dt);
  dog.bark=Math.max(0,dog.bark-dt);
  const closing=1.25+.18*Math.min(1,s.meters/6000);
  const relative=s.velocity/pace-closing;
  const speed=dog.cry ? 1.18 : .4;
  dog.gap=Math.max(0,Math.min(1,dog.gap+relative*speed*dt));
  if (dog.gap>.36) dog.warned=false;
  const warning=dog.gap<.185 && !dog.warned && !dog.cry;
  if (warning || s.time>=dog.nextBark) {
    if (warning) dog.warned=true;
    dog.bark=warning?.65:.375;
    dog.nextBark=s.time+1.35+2.5*dog.gap;
    cue(warning?'double':'bark',1-dog.gap);
  }
  // A high jump delays contact until the rear of the runner is in reach.
  // A can caught on that jump can still rescue him.
  if (dog.gap || s.air>.08 || s.invulnerable || s.boost || s.pit) return false;
  dog.bites++;
  dog.cry=1.15;
  dog.slow=dog.bark=0;
  dog.nextBark=s.time+1.58;
  cue('bite',1);
  return true;
}

export function dashOffset(dog,ko) {
  if (!dog.cry) return 0;
  const age=1.15-dog.cry+ko;
  return Math.min(1,age/.22)*Math.max(0,1-age/1.14)**2*.39;
}

export function drawHound(ctx,sheet,s,x,y,unit,t,shadow,preview) {
  const dog=s.chase || s.dogVisit.dog, age=1.15-dog.cry+s.ko;
  const gap=preview ? .28+.08*Math.sin(3*t) : dog.gap;
  const close=gap<.12 && !dog.cry;
  const snap=dog.cry && age<.17;
  const phase=1+(t+s.ko)*(preview?1.25:2.1)-.22*gap;
  const stride=Math.floor(12*phase)%12;
  const pant=Math.round(2+2*Math.sin(phase*Math.PI*1.6));
  const jaw=snap ? 0 : close || dog.bark>.49 || (dog.bark>.19 && dog.bark<=.375) ? 4 : pant;
  const scale=unit/103;
  // The last part of the approach is a low pounce. At closure the canine
  // tooth touches the hand at x - .17 and .26 runner heights off the road.
  const reach=close ? Math.max(0,1-gap/.12) : snap ? 1-age/.17 : 0;
  const muzzle=x-unit*(.24+.73*gap-.1*reach);
  const base=y+unit*.06-unit*.08*Math.sin(reach*Math.PI);
  shadow(muzzle-52*scale,unit*.38);
  ctx.drawImage(sheet,116*stride,76*jaw,116,76,Math.round(muzzle-105*scale),
    Math.round(base-71*scale),Math.round(116*scale),Math.round(76*scale));
}

// Amber lamp and diagonal tape distinguish street barriers from stadium hurdles.
export function drawBarrier(ctx,x,y,unit,t) {
  const k=unit/64,ink='#211634';
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  function box(x,y,w,h,c) {ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  box(-24,0,49,4,'#23102777');
  for (const a of [-14,14]) {
    box(a-3,-34,6,35,ink);box(a-1,-31,2,30,'#fe7531');
    box(a-7,-4,14,6,ink);box(a-5,-2,10,2,'#9badcc');
    box(a-5,-39,10,10,ink);box(a-3,-37,6,6,Math.sin(t*12)>0?'#fffb7b':'#ff6724');
  }
  box(-22,-30,44,21,ink);box(-20,-28,40,16,'#fff2c8');
  for (let j=0;j<16;j++) {
    for (let i=-20;i<20;i++) if ((i+32+Math.floor(j/2))%16<8)
      box(i,j-28,1,1,j<3?'#ff985a':'#f54022');
  }
  box(-20,-13,40,2,'#a04627');
  ctx.restore();
}

// Ordinary Chen has one chance per minute, separate from course generation.
// Once he has woken a dog the encounter never repeats in the same run.
export function validEncounter(s,runner) {
  const v=s.dogVisit;
  if (s.dogMet && runner.id!=='chen') return false;
  if (!v) return true;
  if (runner.id!=='chen' || !Number.isFinite(v.at) || v.at<0) return false;
  if (!v.dog) return !s.dogMet && v.woke==null;
  const d=v.dog;
  return s.dogMet && Number.isFinite(v.woke) && v.woke>=v.at && v.woke<=s.time &&
    [d.gap,d.cry,d.bark,d.nextBark].every(n=>Number.isFinite(n) && n>=0) &&
    d.gap<=3 && d.cry<=1.15 && d.bark<=.65 && (d.bites===0 || d.bites===1);
}

export function scheduleHound(s,minute,random) {
  s.nextDogRoll=(minute+1)*60;
  const stream={layoutRng:(s.course.duel.seed^Math.imul(minute+1,0x1211135f))>>>0};
  if (s.visitor || random(stream)>=Math.min(.5,.25+.05*minute)) return;
  const at=minute*60+5+random(stream)*5;
  s.dogVisit={at};
}

export function wakeHound(s) {
  const visit=s.dogVisit;
  visit.woke=s.time;
  visit.dog={...newChase(),gap:.46,nextBark:s.time+2.1};
  s.nextDogRoll=Infinity;
  s.dogMet=true;
}

function smooth(t) {
  const u=Math.min(1,Math.max(0,t));
  return u*u*(3-2*u);
}
export function encounterLead(s) {
  const v=s.dogVisit;
  if (!v?.dog) return 0;
  const age=s.time-v.woke;
  return smooth((age-.35)/1.05)*smooth((8.65-age)/1.1);
}

export function advanceHound(s,dt,pace,cue) {
  const v=s.dogVisit;
  if (!v.dog) {
    if (s.time>=v.at+6.5) s.dogVisit=null;
    return false;
  }
  const age=s.time-v.woke;
  if (age>=8.65) {s.dogVisit=null;return false;}
  if (age<1.32) {
    if (age>=.46 && !v.barked) {cue('bark',1);v.barked=true;}
    return false;
  }
  if (age>=7.4 || v.dog.bites) {
    v.dog.cry=Math.max(0,v.dog.cry-dt);
    v.dog.gap=Math.min(3,v.dog.gap+dt*.76);
    return false;
  }
  return pursue(s,dt,pace,cue);
}

export function drawEncounter(ctx,art,s,x,y,unit,width,shadow,speech) {
  const v=s.dogVisit;
  if (!v || s.time<v.at || s.pit || (!v.dog && !s.lives)) return;
  const time=(v.woke??s.time)-v.at,age=v.dog?s.time-v.woke:0;
  const h=unit*.83;
  const rest=width*.73+width*.42*(1-smooth(time/.77))-width*.085*time/6.5;
  const wake=smooth((age-.15)/1.15);
  const landing=x-.86*unit;
  const cx=rest*(1-wake)+landing*wake;
  const base=y+unit*.51*(1-wake);
  if (age>=1.3) {
    const retreat=smooth((age-7.4)/1.25);
    drawHound(ctx,art.hound,s,x-width*retreat,y,unit*.82,s.time,shadow,false);
    return;
  }
  const pose=age>=.65?5:age>=.46?4:age>=.30?3:age>=.16?2:v.dog?1:0;
  const slide=1-smooth((time-5.65)/.85);
  ctx.save();
  if (!v.dog) ctx.globalAlpha=slide;
  shadow(cx,h*.47);
  const lunge=age>.79;
  const beat=lunge?Math.floor(10+(age-.79)*24)%12:pose;
  const rise=lunge?Math.sin((age-.79)*Math.PI/.51)*h*.14:0;
  ctx.drawImage(lunge?art.hound:art['hound-rest'],116*beat,lunge?304:0,116,76,
    Math.round(cx-h*.56),Math.round(base-h*.71-rise),Math.round(h*1.12),Math.round(h*.74));
  if (!v.dog && time>.4 && slide>.1) {
    // The question belongs to Chen. A rising set of Zs marks the sleeping dog.
    const n=Math.max(2,Math.round(h/40));
    for (let i=0;i<3;i++) {
      const u=(i/3+time*.67)%1;
      const left=Math.round(cx+h*(.22+.22*u));
      const top=Math.round(base-h*(.49+.39*u));
      ctx.globalAlpha=slide*Math.min(1,(1-u)*4);
      for (const pad of [1,0]) {
        ctx.fillStyle=pad?'#211235':'#b9fff3';
        for (let row=0;row<5;row++) {
          const bar=row===0 || row===4;
          ctx.fillRect(left+(bar?0:4-row)*n-pad,top+row*n-pad,(bar?5:1)*n+2*pad,n+2*pad);
        }
      }
    }
    ctx.globalAlpha=slide;
    const bubble=speech('它不咬人吧？',x,y-unit*(1.19+s.air+(s.reaction>0?.47:0)),'greeting');
    ctx.restore();
    const mid=s.reverse?width-cx:cx;
    return {bubble,body:{x:mid-.62*h,y:base-h*.9,w:h*1.24,h:h*1.01}};
  }
  ctx.restore();
}
