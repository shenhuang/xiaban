// Seasonal visitor and the coastal runner share the same wave and portrait.
export const beachMeals=['lobster','scallop','crab','fishballs','seafood'];
export const reefMeals=['reef-fish','blue-fish'];
export const fruits=['pineapple','mango'];
export const marineArt=[...beachMeals,...reefMeals,...fruits,'jellyfish','urchin','surf-cry','surf-swim'];
export const seafoodMenu={
  lobster:[14,'龙虾，一口一个！'],scallop:[9,'蒜蓉多放！'],crab:[12,'横着走也没用！'],
  fishballs:[11,'鱼丸，弹到我了！'],seafood:[16,'面里要有一整片海！'],
  'reef-fish':[9,'生鱼片自己游来了！'],'blue-fish':[8,'比我游得慢吧！']
};
export function encounterRoll(course) {
  if (!['medium','hard','endless'].includes(course.id) || Math.random()>=.01) return null;
  return {at:8+16*Math.random(),age:0,claimed:false,hit:null};
}

export const breakerTime=1.4;
export function newSea() {
  return {wet:false, clock:0, duration:15, transition:0, entering:false, swimSpeed:0,
    stage:0, shoreTime:0, nextFruit:20+Math.random()*26, fish:0, fruit:0, stings:0, spikes:0};
}

// Food and hazards use separate slots. On either side of a hazard there is
// room to change lanes. No food or bonus is spawned in the path of a breaker.
export function fillSea(s,metersPerUnit) {
  const a=s.sea, course=s.course;
  const finish=course.target===null ? Infinity : course.target/metersPerUnit;
  const density=course.id==='endless' ? s.tier : course.food==='few'?0:course.food==='normal'?1:2;
  const speed=Math.max(2.475,s.velocity);
  const interval=1.64-.24*density;
  const end=s.distance+Math.min(6,(a.duration-a.clock-.25)*speed);
  const safe=course.id==='beginner';
  while (s.nextX<end && s.nextX<finish-.55) {
    const x=s.nextX, n=s.group++;
    s.nextX+=speed*interval*(.976+Math.random()*.048);
    const lead=(x-s.distance)/speed;
    const extra=course.weights==='many' || course.weights==='normal' || course.id==='endless' && s.tier>.5;
    if (n%2===0) {
      const choices=a.wet?reefMeals:beachMeals;
      const kind=choices[s.nextFood++%choices.length];
      // Alternate accessible low meals and higher ones. Full stops and missed
      // jumps never leave the following meal hidden inside a hazard.
      const air=!safe && n%6===2;
      s.foes.push({x,kind,air});
      continue;
    }
    const fruit=!a.wet && a.shoreTime+lead>=a.nextFruit && course.fruit!==false;
    if (fruit) {
      s.foes.push({x,kind:fruits[Math.floor(Math.random()*2)],air:Math.random()<.5});
      a.nextFruit=a.shoreTime+lead+31+Math.random()*24;
    }
    const hazard=!safe && !fruit && (n===3 || (n>3 && n%4===3 && Math.random()<.58+density*.18));
    // A custom run can explicitly turn off sea hazards.
    const danger=hazard && (course.id!=='custom' || course.wells);
    const high=danger && a.wet && Math.random()<.48;
    if (danger) s.foes.push({x,kind:a.wet?'jellyfish':'urchin',air:high});
    const elevated=danger ? !high : s.rewardGroups%2===1;
    // A fruit replaces a bonus slot, keeping both lanes unobstructed.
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
}

export function advanceTide(s,dt,release,splash,say) {
  const a=s.sea;
  if (!a.transition) {
    a.clock+=dt;
    if (!a.wet) a.shoreTime+=dt;
    if (a.clock+1e-7<a.duration) return false;
    a.entering=!a.wet;
    a.transition=dt;
    release();
    s.queued=s.messageTime=0;
    splash();
  } else a.transition+=dt;
  s.time+=dt;
  if (a.transition>=breakerTime/2 && a.entering!==a.wet) {
    a.wet=a.entering;
    a.clock=0;
    a.stage++;
    a.duration=a.wet ? 12 : 15;
    a.swimSpeed=0;
    s.air=0; s.leap=-1; s.hurt=s.reaction=s.smile=0;
    s.foes=[];s.weights=[];s.effects=[];s.group=0;
    s.nextX=s.distance+1.38*s.velocity;
    // A wave can remove the last pickup of a stage just before it arrives.
    // Spare the current combo until the first new trail is reachable.
    if (s.streak) s.comboRemaining=s.comboDuration;
  }
  if (a.transition>=breakerTime-1e-7) {
    a.transition=0;
    say(a.wet?'按住上浮，松开下潜！':s.course.id==='beginner'||(s.course.id==='custom'&&!s.course.wells)?'上岸吃海鲜！':'上岸！当心海胆！',1.65);
  }
  return true;
}
export function swim(s,dt) {
  const a=s.sea;
  const direction=s.input ? 1 : -1;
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
