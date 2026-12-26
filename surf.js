import {candies,toyFish,milk,toyMenu} from './toys.js?v=night71';
import {nightLand,nightWater,nightMenu} from './nocturne-art.js?v=night83';
import {beachLight,clearDive,pearlDive,octopusLane,pairedDive,seaDanger,jellySlot,jellyLane} from './tide.js?v=night99';
import {canSwim,courseRandom,courseTier,layoutSpeed,metersPerUnit,placeDrink} from './race.js?v=night122';

// Seasonal visitor and the coastal runner share the same wave and portrait.
export const beachMeals=['grilled-fish','shrimp-skewer','tom-yum','lobster','fried-rice'];
export const reefMeals=['reef-fish','blue-fish','reef-puffer','reef-seahorse','reef-butterfly'];
export const fruitNames={banana:'香蕉',pineapple:'菠萝','dragon-fruit':'火龙果'};
export const fruits=Object.keys(fruitNames);
export const seafoodMenu={
  'grilled-fish':[14,'烤鱼多放孜然！'],'shrimp-skewer':[11,'烤虾串，再来三串！'],
  'tom-yum':[10,'冬阴功，酸到开胃！'],lobster:[14,'龙虾，一口一个！'],'fried-rice':[16,'炒饭要加双份蛋！'],
  'reef-fish':[9,'生鱼片自己游来了！'],'blue-fish':[8,'比我游得慢吧！'],
  'reef-puffer':[9,'河豚鼓起了小肚子！'],
  'reef-seahorse':[8,'海马的尾巴打了个卷！'],
  'reef-butterfly':[9,'蝴蝶鱼，海底也开花！']
};
// The two maps share timing and collision rules, but use separate menus.
const beach={land:beachMeals,water:reefMeals,heals:[...fruits,'pearl'],names:{...fruitNames,pearl:'珍珠'},menu:{...seafoodMenu,...nightMenu}};
const moon={...beach,land:nightLand,water:nightWater};
const playland={land:candies,water:toyFish,heals:[milk],names:{[milk]:'AD 钙奶'},menu:toyMenu};
export const supplies=(scene,night=false)=>scene==='playland' ? playland : night ? moon : beach;
export function encounterRoll(course,round,remainingChance=1) {
  // The surfer starts at 60 seconds, one draw later than other guests.
  if (round<2 || !['medium','hard','endless'].includes(course.id)) return null;
  const roll=course.duel ? {layoutRng:(course.duel.seed^Math.imul(round-1,0x9e3779b1))>>>0} : null;
  const chance=Math.min(25,10+(round-2)*5)/100;
  if (courseRandom(roll)*remainingChance>=chance) return null;
  return {at:round*30,age:0,claimed:false,hit:null};
}

export const breakerTime=1.4;
const landingLead=1.65;
// Leave the camera on the beach through CY's second leap and the splash.
// Keep the full transition at 168 game ticks, including in challenge replays.
export function sceneCut(seal,entering) {
  return seal && entering ? 1 : breakerTime/2;
}
function nextBreak(s,seconds) {
  // Follow the surfer's undisturbed 15 s shore / 12 s reef cycle.
  // Re-evaluate pace during endless mode's gradual acceleration.
  let meters=s.meters;
  for (let i=0;i<seconds;i++) meters+=layoutSpeed(s,meters)*metersPerUnit;
  return meters;
}
export function newSea(enabled=true,s,preview=false) {
  if (s?.runner) enabled=canSwim(s.scene,s.runner);
  const magic=s?.runner?.mermaid && s.scene==='beach';
  // CY skips the first shore leg only in an actual beach run. Stage 1 is
  // the daylight dive. Keep the starting side for replays after surfacing.
  const sealDive=!preview && s?.runner?.seal && s.scene==='beach';
  const wet=!!(magic || sealDive);
  const breakMeters=wet ? undefined : s?.runner?.seal ? 500 : s?.course?.duel && enabled ? nextBreak(s,15) : undefined;
  return {canSwim:enabled,wet,clock:0,duration:magic||!enabled?Infinity:wet?12:15,transition:0,entering:wet,swimSpeed:0,
    stage:sealDive?1:0,startedWet:wet,breakMeters,shoreTime:0,nextFruit:s?.scene==='playland'?6+courseRandom(s)*3:20+courseRandom(s)*26,fish:0,fruit:0,stings:0,spikes:0};
}

// Food and hazards use separate slots. On either side of a hazard there is
// room to change lanes. No food or bonus is spawned in the path of a breaker.
export function fillSea(s,metersPerUnit) {
  const a=s.sea, course=s.course;
  const finish=course.target===null ? Infinity : course.target/metersPerUnit;
  const lookAhead=course.energy && !course.legacyDrinks?9:s.seal && !a.wet?7.5:6;
  const end=a.breakMeters!=null
    ? Math.min(s.distance+lookAhead,a.breakMeters/metersPerUnit-.25*layoutSpeed(s,a.breakMeters))
    : s.distance+Math.min(lookAhead,(a.duration-a.clock-.25)*Math.max(2.475,s.velocity));
  const safe=course.id==='beginner' || course.id==='warmup';
  if (s.drinkAt<end*metersPerUnit) placeDrink(s,s.drinkAt/metersPerUnit);
  while (s.nextX<end && s.nextX<finish-.55) {
    const x=s.nextX, n=s.group++;
    // Plan from the route's nominal pace at each slot, independent of
    // the current player's speed after a slowdown.
    const tier=course.duel ? courseTier(course,x*metersPerUnit) : s.tier;
    const speed=course.duel ? layoutSpeed(s,x*metersPerUnit) : Math.max(2.475,s.velocity);
    const night=beachLight(s,(x-s.distance)/speed).night>=.5;
    const food=supplies(s.scene,night);
    const nearDrink=Math.abs(s.drinkAt/metersPerUnit-x)<1.4 ||
      s.weights.some(w=>w.drink && Math.abs(w.x-x)<1.4);
    const density=course.id==='endless' ? tier : course.food==='few'?0:course.food==='normal'?1:2;
    const interval=(1.64-.24*density)*(.976+courseRandom(s)*.048);
    const arrival=course.duel ? (a.slotTime ?? x/speed) : a.shoreTime+(x-s.distance)/speed;
    if (course.duel) a.slotTime=arrival+interval;
    s.nextX+=speed*interval;
    const extra=course.weights==='many' || course.weights==='normal' || course.id==='endless' && tier>.5;
    if (n%2===0) {
      if (course.food==='none') continue;
      const choices=a.wet?food.water:food.land;
      const kind=choices[s.nextFood++%choices.length];
      // Alternate accessible low meals and higher ones. Full stops and missed
      // jumps never leave the following meal hidden inside a hazard.
      const air=!safe && !nearDrink && n%6===2;
      s.foes.push({x,kind,air});
      continue;
    }
    // Each pool visit has its own clock. Reserve a clear bonus slot on
    // the first dive and every other dive after that, independent of pace.
    const poolTime=a.clock+(x-s.distance)/speed;
    const pearl=a.wet && night && !a.pearlPlaced && poolTime>=7.1 && pearlDive(s);
    const due=a.wet ? pearl || (s.scene==='playland' && a.stage%4===1 && a.poolHealStage!==a.stage && poolTime>=4)
                    : arrival>=a.nextFruit;
    const fruit=!nearDrink && due && course.fruit!==false;
    if (fruit) {
      const kind=pearl ? 'pearl' : s.scene==='playland' ? milk : fruits[Math.floor(courseRandom(s)*fruits.length)];
      s.foes.push({x,kind,air:pearl ? !octopusLane(s) : courseRandom(s)<.5});
      if (pearl) a.pearlPlaced=true;
      else if (a.wet) a.poolHealStage=a.stage;
      else a.nextFruit=arrival+31+courseRandom(s)*24;
    }
    const hazard=!safe && !fruit && (n===3 || (n>3 && n%4===3 && courseRandom(s)<.58+density*.18));
    // A custom run can explicitly turn off sea hazards.
    // Keep the original layout draws so changing only underwater difficulty
    // does not reroll future food, drinks, fruit or shore obstacles.
    const original=!nearDrink && hazard && (course.id!=='custom' || course.wells);
    const originalHigh=original && a.wet && courseRandom(s)<.48;
    const graded=a.wet && !night && s.scene==='beach' && course.seaLevel;
    const danger=graded ? jellySlot(s,n,x*metersPerUnit) && !nearDrink && !fruit && seaDanger(course) : original;
    const high=graded ? jellyLane(s,n) : originalHigh;
    // Only an early slot leaves time to dodge a separate ink jet before
    // the warning. Otherwise the octopus waits for the eel to clear.
    const octopus=night && a.wet && !a.octopusPlaced && poolTime<=3.15 &&
      !pairedDive(s) && !fruit && !nearDrink && seaDanger(course);
    if (octopus) {
      s.foes.push({x,kind:'octopus',air:octopusLane(s)});
      a.octopusPlaced=true;
    } else if (danger && !(night && a.wet)) {
      if (graded) a.jellies++;
      s.foes.push({x,kind:a.wet?'jellyfish':night?'crab':'urchin',air:high});
    }
    const elevated=!nearDrink && (octopus ? !octopusLane(s) : danger ? !high : s.rewardGroups%2===1);
    // A fruit replaces a bonus slot, keeping both lanes unobstructed.
    if (course.weights==='none') continue;
    if (!fruit) {
      const count=extra?3:1;
      for(let i=0;i<count;i++){
        const dx=(i-(count-1)/2)*.35;
        s.weights.push({x:x+dx,y:elevated?1.71-Math.abs(dx)*.33:.46,phase:i});
      }
      s.rewardGroups++;
    } else {
      // Keep the streak attainable on the same path as the fruit.
      const highFruit=s.foes.at(-1).air;
      s.weights.push({x:x-.67,y:highFruit?1.51:.46,phase:n});
    }
  }
  reserveEelLane(s);
}

// Walk towards a stationary seal too. Start at a fixed approach distance
// (not the preload boundary, which changes with drinks and camera width).
// Stop on contact so the hit remains anchored throughout the fall.
export function crawlCrabs(s,dt) {
  for (const f of s.foes) {
    if (f.kind!=='crab' || f.passed || f.eaten || f.x-s.distance>5.6) continue;
    f.x-=dt*(s.seal?1:.68);
  }
}

// Move the actual pickups as well as the sprites, including objects that
// were in view before the warning. Pearls and ordinary points stay put.
export function reserveEelLane(s) {
  const a=s.sea;
  if (!a?.eel || !a.wet || s.scene!=='beach') return;
  const air=!a.eel.air;
  for (const f of s.foes) {
    if (f.kind==='octopus' || nightWater.includes(f.kind) || reefMeals.includes(f.kind)) f.air=air;
  }
  for (const w of s.weights) if (w.drink) w.y=air?1.65:.46;
  // A night73 checkpoint can contain a departing octopus in the warning.
  if (a.spray && a.spray.air!==air) delete a.spray;
}

export function advanceTide(s,dt,release,splash,say) {
  const a=s.sea;
  if (!a.transition) {
    a.clock+=dt;
    if (!a.wet && a.breakMeters==null) a.shoreTime+=dt;
    if (!a.canSwim) return false;
    if (s.seal && s.leap>=0) return false;
    if (s.magic ? !s.magic.crossing : a.breakMeters!=null ? s.meters+1e-7<a.breakMeters : a.clock+1e-7<a.duration) return false;
    if (!a.wet && a.breakMeters!=null) a.shoreTime+=a.duration;
    a.entering=!a.wet;
    a.transition=dt;
    release();
    s.queued=s.messageTime=0;
    if (!s.seal) splash(a.entering?'in':'out');
  } else a.transition+=dt;
  s.time+=dt;
  if (s.seal) {
    s.seal.fish=Math.max(0,s.seal.fish-dt);
    s.shake=Math.max(0,s.shake-dt);
    s.effects=s.effects.filter(p=>{
      p.age+=dt;
      p.x+=p.dx*dt;
      p.y+=p.dy*dt;
      return p.age<p.life;
    });
  }
  if (a.transition+1e-7>=sceneCut(s.seal,a.entering) && a.entering!==a.wet) {
    a.wet=a.entering;
    if (s.scene==='beach') clearDive(a);
    a.clock=0;
    a.stage++;
    a.duration=s.magic ? Infinity : a.wet ? 12 : 15;
    if (s.magic) s.magic.bottle=null;
    // CY dives after 500 m of jumps, but always gets twelve seconds underwater.
    if (s.runner.seal) {
      a.breakMeters=a.wet ? undefined : s.meters+500;
      s.seal.land=a.wet ? 0 : .65;
      s.seal.fish=0;
      s.seal.bite=null;
      s.seal.camera=s.distance-(a.wet ? 0 : landingLead);
    } else if (a.breakMeters!=null) a.breakMeters=nextBreak(s,a.duration);
    if (!a.wet && a.breakMeters!=null) a.shoreLength=a.breakMeters-s.meters;
    a.swimSpeed=0;
    s.air=0; s.leap=-1; s.hurt=s.reaction=s.smile=0;
    s.foes=[];s.weights=[];s.effects=[];s.group=0;
    s.nextX=s.distance+1.38*(s.course.duel ? layoutSpeed(s,s.meters) : s.velocity);
    if (s.course.duel) a.slotTime=a.shoreTime+1.38;
    // A wave can remove the last pickup of a stage just before it arrives.
    // Spare the current combo until the first new trail is reachable.
    if (s.streak) s.comboRemaining=s.comboDuration;
  }
  if (a.transition>=breakerTime-1e-7) {
    a.transition=0;
    if (s.magic) s.magic.crossing=false;
    const night=beachLight(s).night>.5;
    say(a.wet ? night && seaDanger(s.course)?'鳗鱼探头，换道等尾巴游过！':'按住上浮，松开下潜！':
      s.magic?'变出双腿啦！接住魔法药水。':s.runner.seal?'上岸啦，按住蓄力！':s.scene==='playland'?'回到淘气堡啦！':
      !seaDanger(s.course)?s.course.food==='none'?'上岸啦！':'上岸开饭！':
      s.course.tide==='cycle'?'上岸！留神海胆和螃蟹！':night?'上岸！当心螃蟹！':'上岸！当心海胆！',1.65);
  }
  return true;
}
export function swim(s,dt) {
  const a=s.sea;
  const direction=s.input || s.crush?.phase==='hearts' ? 1 : -1;
  a.swimSpeed+=(direction*3.95-a.swimSpeed)*Math.min(1,dt*15);
  s.air=Math.max(0,Math.min(1.42,s.air+dt*a.swimSpeed));
  if (s.air===0 || s.air===1.42) a.swimSpeed=0;
  s.dustIn-=dt;
  if (s.dustIn<=0) {
    s.dustIn=.095;
    s.effects.push({kind:'bubble',age:0,life:.75,x:-.42,y:s.air+.38,dx:-1.2,dy:.83,size:.035+.024*Math.sin(s.time*7)});
  }
}

// A pixel crest curls behind the feet and breaks outward in independent plumes.
export function drawRider(ctx,img,x,y,size,t,amount=1) {
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(x),Math.round(y));
  const u=size/80;
  const block=(x,y,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(Math.floor(x*u),Math.floor(y*u),Math.ceil(w*u),Math.ceil(h*u));
  };
  for(let layer=0;layer<2;layer++) {
    for (let i=-71;i<=71;i+=2) {
      const k=Math.abs(i)/71,offset=i*.14+t*4;
      const base=3+2*Math.sin(offset*.7);
      const edge=Math.round(Math.max(0,1-k*k)*((layer?10:18)+3*Math.sin(offset)+2*Math.sin(2.4*offset)));
      const w=2,top=base-edge;
      block(i,top,w,edge+2,layer?'#007eb9':'#26ddf2');
      block(i,top,w,Math.min(edge+2,3),layer?'#58eaff':'#f1fffc');
      if (i%6===1) block(i,base-3,w,3,'#92fffb');
    }
  }
  const top=-11+Math.sin(t*4)*2;
  const span=96*amount;
  ctx.drawImage(img,Math.round(-span*u/2),Math.round((top-84*amount)*u),Math.round(span*u),Math.round(88*amount*u));
  for(let i=0;i<44;i++){
    const a=(i*.337+t*(.81+(i%5)*.08))%1;
    const side=i%2?1:-1,amp=8+i%13;
    const px=side*(14+a*(28+i%22)),py=top+12*a-4*a*(1-a)*amp;
    block(px,py,i%3+1.5,i%4+1,i%3===0?'#83edff':'#f3ffff');
  }
  for(let x=-46;x<47;x+=3) {
    const top=-7+Math.sin(t*6+x*.26)*2+Math.sin(t*3+x*.76)*1.9;
    block(x,top,3,4,'#fbffff');
    block(x,top+4,3,2,'#70fbf1');
  }
  ctx.restore();
}

export function drawVisitor(ctx,v,img,w,floor,unit,reverse,label) {
  v.hit=null;
  if (!img || v.age<=0 || v.age>=7) return;
  const t=v.age, r=Math.max(0,Math.min(1,t/1.38,(7-t)/1.35));
  const e=r*r*(3-2*r);
  const size=unit*(.39+.57*e),x=w*(.82-.19*e);
  const y=floor-unit*(.91-.56*e)+Math.sin(t*3)*unit*.032;
  ctx.save();
  const visible=1-Math.pow(1-e,2);
  ctx.beginPath();ctx.rect(0,y-size*(.22+1.06*visible),w,size*1.5);ctx.clip();
  ctx.globalAlpha=Math.min(1,r*3);
  drawRider(ctx,img,x,y,size,t,visible);
  ctx.restore();
  const width=Math.max(54,size*1.35), height=Math.max(54,size*1.24);
  const prompt=r>.66 ? Math.max(35,size*.43) : 0;
  v.hit={x:(reverse?w-x:x)-width/2,y:y-height-prompt,w:width,h:height+prompt};
  if (r>.66) label(v.claimed?'回首页找我！':'点我！',x,y-size*1.24);
}

// Two counter-rotating curls. Fill on a small pixel grid so the highlights
// and the spray keep their stepped edges at phone sizes.
function crest(c,t,phase) {
  const pulse=(1+Math.sin(t*3+phase))*.5;
  const x=21+8*pulse, y=32+15*(1-pulse);
  const path=(color,shift)=>{
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(-3,103);
    c.lineTo(-3,y+24+shift);
    c.bezierCurveTo(0,y-5+shift,x+6,y-25+shift,x+13,y+shift);
    c.quadraticCurveTo(x+18,y+10+shift,x+9,y+14+shift);
    c.bezierCurveTo(x+13,y-3+shift,x-9,y+1+shift,x-6,y+17+shift);
    c.quadraticCurveTo(x-2,y+36+shift,57,89+shift);
    c.lineTo(57,104);c.closePath();c.fill();
  };
  path('#7ffbff',-3);path('#efffff',-1);path('#20d9e2',4);
  path('#0c88c8',9);path('#1055aa',15);path('#17357c',21);
  for(let i=0;i<20;i++) {
    const p=i/19;
    const a=-2.96+p*3.16;
    const px=Math.round(x-3+Math.cos(a)*16);
    const py=Math.round(y+3+Math.sin(a)*14+Math.sin(i*3+t*6+phase)*1.3);
    const n=2+(i%3);
    c.fillStyle=i%3?'#fffde2':'#b5ffff';
    c.fillRect(px,py,n+1,n);
    c.fillRect(px-1,py+1,n+3,2);
  }
  for (let i=0;i<22;i++) {
    const u=(i*.618+t*.78+phase)%1;
    const px=x-11+i%12+u*(8+i%9*2.6), py=y-8-4*u*(1-u)*(9+i%17)+u*13;
    c.fillStyle=i%2?'#8cfffd':'#fffdef';
    c.fillRect(Math.round(px),Math.round(py),i%3+1,i%3+1);
  }
}
export function drawSurfCard(card,t) {
  const back=card.querySelector('.breakers'),front=card.querySelector('.rider');
  const portrait=card.querySelector('.portrait');
  if(!portrait.naturalWidth || !front || !back) return;
  const c=back.getContext('2d'),r=front.getContext('2d');
  c.clearRect(0,0,96,144);
  c.save();crest(c,t,0);
  c.translate(96,0);c.scale(-1,1);crest(c,t,1.35);c.restore();
  for (let x=0;x<96;x+=2) {
    const d=Math.abs(x-48);
    const y=Math.round(82+5*Math.sin(t*3.2-d*.12)+2*Math.cos(t*6-x*.38));
    for(const [offset,color] of [[0,'#f0ffff'],[3,'#4deef1'],[7,'#027ac3'],[11,'#123e83'],[16,'#0f225e']]) {
      c.fillStyle=color;c.fillRect(x,y+offset,2,144-y-offset);
    }
  }
  for(let i=0;i<16;i++){
    const x=Math.round(48+(i%2?1:-1)*((t*21+i*7.5)%49));
    const y=Math.round(90+5*Math.cos(i+t*3)+i%8*6);
    c.fillStyle='#3db0cf88';c.fillRect(x,y,4,1);
  }
  r.clearRect(0,0,132,126);
  drawRider(r,portrait,66,110+3*Math.sin(t*3.2),87,t);
}
