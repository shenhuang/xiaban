import {trackTop} from './lane.js?v=night71';
// Jiangwan at dusk. Paint the detailed stands and skyline once, then move the
// infield and lane markings independently. The poster uses the same scenery.
let background, pitch, pitchSport, track, fence;
function layer(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}
function painter(c) {
  const box=(x,y,w,h,color)=>{
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  function halo(x,y,r,color) {
    const gradient=c.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,'transparent');
    box(x-r,y-r,r*2,r*2,gradient);
  }
  function sky(y,h,colors) {
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    box(0,y,c.canvas.width,h,g);
  }
  let seed=2835;
  const rand=n=>Math.floor(n*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  return {box,halo,sky,rand};
}

function grandstand(width) {
  const c=layer(width,273);
  const {box,sky,halo,rand}=painter(c);
  const mid=Math.floor(width/2), night='#18194c', light='#fff4c2';
  sky(0,222,['#050939','#111663','#262299','#6042d5','#cd53bc','#ff876e']);
  for (let i=0;i<width*.55;i++) {
    const x=rand(width),y=rand(150);
    box(x,y,1,1,['#9278d5','#b8ddff','#716bc9'][rand(3)]);
    if (i%13===0) {
      halo(x,y,7,'#ffdb974f');
      box(x-1,y,3,1,light);box(x,y-1,1,3,light);
    }
  }
  const moon=mid+Math.min(124,Math.floor(width*.16));
  halo(moon,64,32,'#ffcad93d');
  for (let y=-10;y<=10;y++) {
    const d=Math.round(Math.sqrt(105-y*y));
    const slice=y>6?d*2:Math.min(d*2,Math.max(0,d+4-Math.round(Math.sqrt(Math.max(0,115-(y+4)**2)))));
    box(moon+d-slice,64+y,slice,1,y<3?'#fff6d3':'#ffcd75');
  }
  // Drifting banks of violet with pink rim light.
  for (let i=0;i<width/26;i++) {
    const x=rand(width+90)-45,y=86+rand(108),s=6+rand(11);
    if (Math.abs(x-mid)<38 && y<130) continue;
    for (let j=0;j<10;j++) {
      const a=x+rand(76)-38, r=2+rand(s);
      for (let k=0;k<=r;k+=2) {
        const d=Math.round(1.35*Math.sqrt(r*r-k*k));
        box(a-d,y-k,2*d,2,k>=r-2?'#ff95a59c':k>=r-5?'#d65bc896':'#5732b0b0');
      }
      box(a-20,y+2+rand(4),12+rand(40),1,'#f98fbc55');
    }
  }
  // Window grids and roof lights around Wujiaochang.
  for (let plane=0;plane<2;plane++) {
    for (let x=0;x<width;) {
      const w=9+rand(17),top=157+rand(47)+plane*13;
      const face=plane?'#292564':'#6147a0';
      box(x,top,w,70,face);box(x,top,4,70,plane?'#201e55':'#503896');
      box(x+3,top-3,w-6,3,face);box(x+4,top-3,w-8,1,'#ffab99');
      for (let yy=top+3;yy<225;yy+=4) for (let j=5;j<w-1;j+=3)
        if (rand(3)) box(x+j,yy,2,2,['#ffca97','#8989ec','#6277d8','#ff9295'][rand(4)]);
      x+=w+rand(11);
    }
  }
  for (let i=0;i<width/2;i++) {
    const x=rand(width),y=208+rand(15),r=2+rand(6);
    box(x+1,y-2,r,4,'#345171');box(x,y,r+2,16,night);
  }
  // Warm floodlights on copper-coloured pylons.
  function tower(x,top) {
    box(x-4,top,9,224-top,'#402848');
    box(x-3,top,6,224-top,'#914455');
    box(x-2,top,3,224-top,'#d5744c');
    box(x-2,top,1,46,'#ffc780');
    for(let y=top+8;y<211;y+=24) {
      box(x-4,y,8,2,'#432943');box(x-3,y,5,1,'#e39a75');
    }
    box(x-16,top-18,34,19,night);
    box(x-15,top-17,32,16,'#658dcd');
    halo(x,top-8,58,'#ffe89ebf');
    for (let i=0;i<6;i++) for (let j=0;j<3;j++) {
      const l=x-14+5*i,h=top-16+5*j;
      box(l,h,4,4,'#ffda92');box(l,h,4,3,'#fffde8');
    }
    halo(x,top-8,28,'#ffffcec8');
    box(x-22,top-10,45,1,'#e7ffff82');
    box(x-7,top-24,1,30,'#e7ffff80');
  }
  const spread=Math.min(193,Math.round((width-42)*.407));
  for (const sign of [-1,1]) {
    tower(mid+sign*spread,137);
    for(let x=spread+267;x<mid;x+=285) tower(mid+sign*x,146);
  }
  // Curving rows of stone terraces, stairways, railings and clusters of fans.
  const shirts=['#747bc1','#9c709d','#f3918c','#5b66a0','#f5c38f','#478cc2','#323269'];
  for (let x=0;x<width;x+=2) {
    const dy=Math.round(9*Math.cos((x-mid)/135));
    const aisle=(Math.abs(x-mid)+7)%69<8;
    box(x,210+dy,2,63-dy,night);
    box(x,211+dy,2,2,'#fab08a');
    box(x,214+dy,2,3,'#6664a1');
    for (let j=0;j<8;j++) {
      const y=219+dy+j*6;
      box(x,y,2,2,aisle?'#baa2a1':'#6369a8');
      box(x,y+2,2,1,aisle?'#8e83ad':'#39457c');
      if (!aisle && rand(4)) {
        box(x,y-2,2,3,shirts[rand(7)]);
        box(x,y-3,1,1,rand(3)?'#ffc59b':'#292354');
      }
    }
  }
  // Three recessed arches, stepped stone piers and glazed cornices.
  function arch(x,y,r,h,color) {
    box(x-r,y,2*r,h,color);
    for (let i=1;i<r;i++) {
      const a=Math.round(Math.sqrt(r*r-i*i));
      box(x-a,y-i,2*a,1,color);
    }
  }
  box(mid-62,189,124,62,'#30234e');
  box(mid-47,171,94,74,'#805770');
  box(mid-45,173,90,69,'#ffa964');
  box(mid-44,175,88,66,'#c78674');
  for(let y=178;y<=236;y+=4) box(mid-44,y,88,1,'#af6b6b');
  for(const dx of [-29,0,29]) {
    const x=mid+dx,y=dx?207:203,r=dx?10:12;
    arch(x,y,r+3,40,'#ffca86');
    arch(x,y,r+1,40,'#965870');
    arch(x,y,r,40,'#482e61');
    arch(x,y+2,r-2,36,'#191b50');
    for(let k=-r+3;k<=r-3;k+=3) box(x+k,y+2,1,27,'#59548c');
    box(x-r+2,y+8,r*2-4,1,'#746799');
    box(x-1,y-4,2,4,light);halo(x,y,13,'#ff9f4db0');
  }
  for (const side of [-1,1]) {
    const x=mid+side*51;
    box(x-9,163,18,82,'#4d3462');
    box(x-8,165,15,79,'#b97977');box(x-7,165,9,79,'#edab80');
    box(x-5,175,8,54,'#936276');box(x-4,176,6,53,'#ca8574');
    for (let i=-1;i<=1;i++) box(x-2+2*i,184+Math.abs(i)*3,2,11-Math.abs(i)*6,'#ffd493');
    box(x-9,171,17,2,'#ffd78c');
    box(x-9,221,18,3,'#ffcf93');
    box(x-10,163,20,3,night);box(x-9,162,18,2,'#4a778e');
    box(x-8,161,16,1,light);
    box(x-4,158,8,3,'#ffcb80');box(x-3,156,6,2,'#4799a2');
    box(x,137,1,19,'#ded9ff');box(x+1,138,9,5,'#ff4264');box(x+10,140,6,4,'#e83051');
    box(x+2,139,4,1,light);
  }
  box(mid-44,168,88,4,night);
  for(let i=0;i<46;i++) {
    const y=163-Math.round(7*(i/45)**7);
    for (const sign of [-1,1]) {
      const x=mid+i*sign;
      box(x,y,1,170-y,i%3?'#276487':'#429799');
      box(x,y,1,1,'#ffce85');box(x,169,1,2,'#fff1ae');
    }
  }
  // Lit clerestory above the three archways.
  for(let dx=-33;dx<=33;dx+=11) {
    box(mid+dx-4,176,9,10,'#733e57');
    box(mid+dx-3,177,7,8,'#37305a');
    box(mid+dx-2,178,2,6,'#ffcc72');
    box(mid+dx+1,178,2,6,'#ffecab');
    box(mid+dx-4,186,9,1,'#ffd087');
  }
  for(let i=0;i<8;i++) {
    box(mid-65-i*3,230+3*i,130+i*6,3,'#45447b');
    box(mid-65-i*3,230+3*i,130+i*6,1,'#8581ae');
  }
  for(let i=-1;i<=1;i+=2) for(let x=16;x<78;x+=16) {
    box(mid+x*i,228,1,24,'#20245d');
    box(mid+x*i,228,1,1,light);
  }
  box(0,252,width,21,'#312c4a');box(0,252,width,2,'#b2afbc');
  for(let x=mid%54-54;x<width;x+=54) {
    box(x,256,51,9,'#93565c');
    for(let i=0;i<3;i++) {
      box(x+4+i*16,256,11,9,'#282943');
      for(let j=0;j<4;j++) box(x+4+i*16,256+2*j,11,1,'#697086');
    }
    box(x,246,1,7,'#60617a');
    box(x,246,54,1,'#beb5a0');
    box(x+22,248,10,5,'#28656b');box(x+25,249,4,1,'#e6efbc');
  }
  box(0,266,width,2,'#ffc5ac');box(0,268,width,4,'#a7466f');
  return c.canvas;
}

// All positions on the grass are independent of the runner's physics.
// Project the same match into a tighter view when the phone is upright.
function infield(w,sport) {
  const c=layer(w,72);
  const {box,rand,sky}=painter(c);
  const middle=w/2, line='#d8efbb', grass='#397856';
  const half=middle-22, rugby=sport===2, disc=sport===3;
  sky(0,72,['#435e46','#739945','#80a343','#618d3c','#426734']);
  for(let i=-10;i<10;i++) box(middle+i*half/5,0,half/10,72,'#d5f75d27');
  for(let i=0;i<w*2;i++) box(rand(w),rand(72),1+rand(4),1,rand(2)?'#e8e9a737':'#142f4c29');
  for(const y of [4,62]) box(22,y,w-44,1,line);
  for(const x of disc?[22,w-22]:[22,middle,w-22]) box(x,4,1,59,line);
  if (!rugby && !disc) {
    c.strokeStyle=line;c.lineWidth=1.2;
    c.beginPath();c.ellipse(middle,33,half*.18,9,0,0,2*Math.PI);c.stroke();
    box(middle-1,32,3,2,line);
  }
  for(let side of [-1,1]) {
    const goal=middle+half*side;
    if (disc) {
      const zone=middle+half*.68*side;
      box(zone,4,1,59,line);
      for (const x of [goal,zone]) for (const y of [4,62]) {
        box(x-4,y-1,9,2,'#553334');
        box(x-2,y-4,5,4,'#ff671b');box(x-1,y-6,3,3,'#ff9725');
        box(x-2,y-3,5,1,'#fff5d4');
      }
      continue;
    }
    if (rugby) {
      for(let y=6;y<62;y+=6) {
        box(middle+side*half*.22,y,1,3,line);
        box(middle+side*half*.67,y,1,3,line);
      }
      for (let off of [-6,6]) {
        const x=goal+off*side;
        box(x-1,1,3,34+off,'#2b3e56');box(x,1,2,33+off,'#fff4c4');
        box(x-1,25+off,4,10,'#255ba4');box(x,25+off,2,10,'#81caff');
      }
      box(goal-6,14,14,2,'#fffaca');
    } else {
      const depth=Math.round(half*.22);
      for(const y of [16,50]) box(goal-(side>0?depth:0),y,depth,1,line);
      box(goal-side*depth,16,1,35,line);
      for(const y of [23,43]) box(goal-(side>0?12:0),y,12,1,line);
      if (sport) {
        const x=side>0?goal-3:goal-12;
        box(x,10,16,31,'#d9fbff4d');
        for(let j=3;j<16;j+=4) box(x+j,10,1,30,'#edf7ff99');
        for(let j=4;j<30;j+=4) box(x,10+j,16,1,'#edf7ff99');
        box(x,9,16,2,'#fff6d6');box(x,10,2,31,'#ffedce');box(x+14,10,2,31,'#fff9db');
        box(x+2,11,12,1,'#343963aa');
      }
    }
    box(goal-1,1,2,6,grass);box(goal,0,5,3,'#fff396');
  }
  // Grass verge and slotted drainage channel just inside lane one.
  box(0,65,w,7,'#365337');
  for(let i=0;i<w;i+=2) box(i,64+rand(4),2,2,rand(2)?'#9fa954':'#597242');
  box(0,68,w,4,'#635657');box(0,68,w,1,'#b29878');
  for(let x=0;x<w;x+=5) box(x,69,3,2,'#333343');
  return c.canvas;
}

// The near net slides past faster than the far touchline. Cache the fine mesh
// at double resolution so its strands never become stripes over the players.
function wireFence() {
  const c=layer(384,140);
  const {box}=painter(c);
  for(let x=0;x<384;x+=192) {
    for (let i=0;i<192;i++) {
      const dip=Math.round(5*Math.sin(i*Math.PI/192));
      box(x+i,dip+7,1,2,'#0c423ccc');
      box(x+i,dip+6,1,1,'#91c6a7aa');
      for(let y=17;y<=132;y+=10)
        box(x+i,y+Math.round(dip*(132-y)/125),1,1,'#0937336b');
      if (i%10===6) box(x+i,9+dip,1,125-dip,'#08333279');
    }
    box(x,131,192,3,'#082d31b8');
    box(x,4,8,133,'#082730');box(x+1,2,6,3,'#082730');
    box(x+2,4,5,130,'#17574f');box(x+2,4,2,129,'#377f6d');
    box(x+2,2,4,1,'#8cc8a4');
    for(const y of [8,72,128]) {
      box(x,y,9,2,'#092e32');box(x+1,y-1,5,1,'#8bba95');
    }
    box(x,134,12,3,'#172f2c');
  }
  return c.canvas;
}

// Friends on the infield wear their own clothes. Keep the outfit with the
// person across passes, direction changes and the depth sort.
const outfits=[
  // top, shadow, trousers, hair, outerwear, hairstyle
  ['#ffbd44','#c5612d','#253653','#35233b','hoodie','short'],
  ['#fff0c7','#bb9282','#34649b','#492539','tee','pony'],
  ['#e96652','#913444','#3b3147','#231d32','plaid','short'],
  ['#70baad','#1c7669','#bd8256','#492539','jacket','cap'],
  ['#f89bb9','#ac476b','#53407a','#301e39','sweater','bun'],
  ['#6d9cde','#345090','#593b49','#231d32','jacket','short'],
  ['#ae89ef','#67429a','#253e69','#442237','hoodie','pony'],
  ['#fef1d7','#363063','#965f4c','#2e1e38','stripe','short'],
  ['#2e3b57','#1e1b3e','#b89768','#211e30','tee','cap'],
  ['#f89650','#b14739','#314873','#412335','jacket','bun']
];
const discFriends=[0,1,6,3,7,2];
const sprites=new Map();
function friendSprite(id,pose) {
  const key=id*10+pose;
  if (sprites.has(key)) return sprites.get(key);
  const c=layer(24,26);
  const {box}=painter(c);
  const [top,shade,pants,hair,style,cut]=outfits[id], ink='#231d37', white='#fff5dc';
  const skin=id%3===0?'#d98958':'#ffbf87';
  const stride=[0,2,4,2,0,-3,5,3,3,4][pose];
  const bob=pose===2 || pose===5 ? -1 : 0;
  function limb(a,b,d,e,color,size=2) {
    const n=Math.max(1,Math.abs(a-d),Math.abs(b-e));
    for(let i=0;i<=n;i++) box(a+(d-a)*i/n,b+(e-b)*i/n,size,size,color);
  }
  // Loose jeans and chinos over low sneakers, with a bent trailing knee.
  for (const side of [-1,1]) {
    const knee=11+side*stride, high=side*stride>0, kick=pose===6 && high;
    const foot=kick?22:knee+(high?1:stride?-3:0);
    const bottom=kick?16:!high && Math.abs(stride)>2?19:23;
    const leg=side<0?ink:pants;
    limb(10,15+bob,knee,high?17:19,leg,3);
    limb(knee,high?17:19,foot-1,bottom-2,leg,3);
    box(foot-2,bottom-1,4,2,ink);box(foot-2,bottom,5,1,white);
  }
  box(9,14+bob,7,3,pants);
  box(8,8+bob,10,8,shade);box(10,8+bob,8,7,top);
  if (style==='hoodie') {
    box(6,7+bob,7,4,shade);box(7,7+bob,5,2,top);
    box(15,9+bob,1,3,white);box(13,13+bob,4,2,shade);
  } else if (style==='jacket' || style==='plaid') {
    if (style==='plaid') {
      for (const y of [10,13]) box(9,y+bob,9,1,shade);
      box(12,8+bob,1,7,shade);
    }
    box(14,8+bob,3,7,white);box(13,8+bob,1,7,shade);
  } else if (style==='stripe') {
    for (const y of [10,13]) box(9,y+bob,9,1,shade);
  } else {
    box(13,8+bob,4,1,skin);
    box(15,11+bob,2,2,style==='tee'?shade:white);
  }
  box(11,2+bob,7,6,hair);box(13,4+bob,5,4,skin);
  box(16,5+bob,1,1,ink);box(12,1+bob,5,2,hair);
  if (cut==='cap') {
    box(10,1+bob,8,3,'#ad4038');box(11,3+bob,10,1,'#ff925f');
  } else if (cut==='pony') {
    box(8,3+bob,4,2,hair);box(6,4+bob,4,3,hair);
    box(5,6+2*bob,3,2,hair);box(10,3+bob,1,2,'#ff8676');
  } else if (cut==='bun') {
    box(8,1+bob,5,4,hair);box(9,bob,3,1,hair);box(11,3+bob,1,2,'#f4aa52');
  } else box(14,3+bob,2,2,hair);
  const reach=pose===8 || pose===9, high=pose===9;
  const elbow=reach?17:pose===7?14:11-stride;
  const ey=(reach?(high?7:10):12)+bob;
  const hand=reach?21:pose===7?18:elbow+3, hy=(reach?(high?4:10):11)+bob;
  if (reach) {limb(10,9,5,12,shade,3);limb(5,13,3,12,skin);}
  limb(reach?14:10,9+bob,elbow,ey,shade,3);
  limb(elbow,ey+1,hand,hy,style==='tee'?skin:top);
  box(hand,hy,2,2,skin);
  sprites.set(key,c.canvas);
  return c.canvas;
}

// Each side gets a possession. Football ends with a shot at the keeper;
// rugby moves down a staggered line in backward passes before a long kick.
const footballX=[-159,-95,-32,43,107], footballY=[32,21,45,18,41,34,24,50,28,45];
const rugbyGap=[0,17,29,48,60], rugbyY=[17,29,35,48,54,53,41,33,26,15];
function matchFrame(sport,seconds) {
  const rugby=sport===2, beat=rugby?1.54:1.38;
  const t=seconds/beat, step=Math.floor(t)%10, u=t%1;
  const owner=step, next=(step+1)%10;
  const players=[], phase=t*Math.PI/5;
  for(let i=0;i<10;i++) {
    const k=i%5, side=i<5?1:-1, keep=!rugby && !k;
    const run=phase-1.55+(i%4-1.5)*.21;
    const x=rugby ? 103*Math.sin(phase-1.43)-side*rugbyGap[k]+5*Math.sin(t*2+i)
      : side*footballX[k]+(keep?2:25)*Math.sin(run)+7*Math.sin(2.15*t+i);
    const row=rugby ? rugbyY[i] : footballY[i];
    const y=row+Math.sin(2*t+i)*(keep?5:3);
    const dir=rugby || keep || i===owner || (i===next && u>.5) ? side :
      Math.cos(run)+Math.cos(2.15*t+i)>0 ? 1 : -1;
    let pose=Math.floor(seconds*11+i*1.6)%6;
    const passing=u>.48 && u<.64;
    if (i===owner && rugby && u<.5) pose=7;
    if (i===owner && passing && (!rugby || k===4)) pose=6;
    players.push({x,y,dir,pose,outfit:i});
  }
  const a=players[owner], b=players[next];
  const f=Math.max(0,2*u-1), kick=owner%5===4;
  const x=a.x+(b.x-a.x)*f;
  const offset=(a.dir+(b.dir-a.dir)*f)*(rugby?5:9);
  const y=a.y+(b.y-a.y)*f;
  const arc=4*f*(1-f)*(kick?23:rugby?5:12);
  const z=(rugby?12:3+Math.abs(Math.sin(t*8))*2)+arc;
  players.sort((a,b)=>a.y-b.y);
  return {x,y,z,offset,players};
}
// Six friends cut into space in turn. Anchor each throw to the place the
// receiver will reach, so the disc glides independently of their stride.
const discX=[-125,-26,65,125,23,-74], discY=[32,53,26,39,54,26];
const passSeconds=2;
function discFrame(seconds) {
  const t=seconds/passSeconds, from=Math.floor(t)%6, to=(from+1)%6, u=t%1;
  const players=[];
  for (let i=0;i<6;i++) {
    const age=(from-i+6)%6+u; // beats since this player's catch
    const outgoing=Math.sign(discX[(i+1)%6]-discX[i]);
    const incoming=Math.sign(discX[(i+5)%6]-discX[i]);
    const cut=Math.PI*Math.max(0,age-.46)/(6-.46);
    const x=discX[i]+outgoing*18*Math.sin(cut*2);
    const y=discY[i]+(discY[i]<40?9:-9)*Math.sin(cut)**2;
    const near=age>5?age-6:age;
    const lift=i%3===1 ? 7*Math.max(0,1-(near/.16)**2) : 0;
    let dir=outgoing, pose=Math.floor(seconds*10+i*1.7)%6;
    if (Math.abs(near)<.16) { dir=incoming;pose=9; }
    else if (age<.30) pose=7;
    else if (age<.46) pose=8;
    else dir=Math.cos(cut*2)>0?outgoing:-outgoing;
    players.push({x,y,dir,pose,lift,outfit:discFriends[i]});
  }
  const v=Math.max(0,(u-.34)/.66), f=v*(1.2-.2*v);
  const arc=4*f*(1-f), high=to%3===1;
  const x=discX[from]+(discX[to]-discX[from])*f;
  const y=discY[from]+(discY[to]-discY[from])*f;
  // Bring the disc down from the catch, pivot, then extend to release.
  const gather=Math.min(1,Math.max(0,(u-.10)/.12));
  const extend=Math.min(1,Math.max(0,(u-.26)/.08));
  const dir=Math.sign(discX[to]-discX[from]);
  const back=Math.sign(discX[(from+5)%6]-discX[from]);
  const hand=20-7*gather+2*extend+players[from].lift;
  const reach=back*10*(1-gather)+dir*(6*gather+4*extend);
  const z=hand*(1-f)+(high?27:20)*f+arc*(high?13:8);
  const offset=reach*(1-f)-f*dir*10;
  const disc={tilt:dir*arc*(f-.65)*.45,trail:dir*arc,spin:Math.floor(seconds*18)%6};
  players.sort((a,b)=>a.y-b.y);
  return {x,y,z,offset,players,disc};
}
function drawMatch(ctx,frame,rugby,unit,sx,mid,top,width) {
  const X=x=>Math.round(mid+x*sx), Y=y=>Math.round(top+y*unit);
  for (const p of frame.players) {
    const x=X(p.x),y=Y(p.y),r=unit*(.72+p.y*.005);
    const w=Math.round(24*r),h=Math.round(26*r);
    if (x<-w || x>width+w) continue;
    ctx.fillStyle='#13393577';
    ctx.fillRect(x-Math.round(7*r),y-Math.round(2*r),Math.round(14*r),Math.max(1,Math.round(3*r)));
    ctx.save();ctx.translate(x,y-Math.round((p.lift || 0)*r));
    if (p.dir<0)ctx.scale(-1,1);
    ctx.drawImage(friendSprite(p.outfit,p.pose),-Math.floor(w/2),1-h,w,h);
    ctx.restore();
  }
  const ballX=X(frame.x), ground=Y(frame.y), size=unit*(.72+frame.y*.005);
  const small=(x,y,w,h,color)=>{
    ctx.fillStyle=color;ctx.fillRect(Math.round(x*size),Math.round(y*size),Math.ceil(w*size),Math.ceil(h*size));
  };
  ctx.save();ctx.translate(ballX+Math.round(size*frame.offset),ground);
  small(-4,-1,9,2,'#1e342d77');
  ctx.translate(0,-Math.round(frame.z*size));
  if (frame.disc) {
    const {tilt,trail,spin}=frame.disc;
    ctx.rotate(tilt);
    if (Math.abs(trail)>.2) {
      const length=Math.round(12*Math.abs(trail));
      small(trail>0?-7-length:7,0,length,1,'#fffcbbac');
      small(trail>0?-10-length*.5:10,2,length*.5,1,'#faffda85');
    }
    small(-8,-1,16,3,'#402049');small(-6,-2,12,5,'#402049');
    small(-7,0,14,1,'#ff6425');small(-6,1,12,1,'#ff8925');
    small(-6,-1,12,2,'#ffec36');small(-4,-2,8,2,'#fffed2');
    small(-6+spin*2,1,2,1,'#ffeed5');
  } else if (rugby) {
    ctx.rotate(-.38);
    small(-6,-2,12,5,'#472138');small(-4,-3,8,7,'#472138');
    small(-5,-1,10,3,'#b95225');small(-3,-2,6,5,'#ee8636');
    small(-4,-1,1,3,'#fff6d4');small(3,-1,1,3,'#fff6d4');small(-2,-1,4,1,'#fff6d4');
  } else {
    small(-4,-2,9,5,'#1f2044');small(-2,-4,5,9,'#1f2044');small(-3,-3,7,7,'#1f2044');
    small(-3,-2,7,5,'#fffce6');small(-2,-3,5,7,'#fffce6');
    small(-1,-1,3,2,'#28263b');small(-2,2,2,1,'#28263b');small(1,-3,2,1,'#28263b');
  }
  ctx.restore();
}
function runningTrack() {
  const c=layer(480,128);
  const {box,rand,sky}=painter(c);
  // Lane numbers and staggered starting marks occur once at the origin.
  // Only the rubber, lane dividers and small distance ticks tile.
  const start=layer(104,128),stripe=painter(start).box;
  sky(0,128,['#8f3c4b','#cc5945','#b84a40','#842c40','#542035']);
  for (let i=0;i<1350;i++) box(rand(480),rand(128),1+rand(4),1,rand(2)?'#ffda9b2d':'#61164632');
  const lines=[1,14,33,59,93,127];
  for(let i=0;i<lines.length;i++) {
    const y=lines[i];
    box(0,y,480,1,'#a6385b');box(0,y+1,480,i<3?2:3,'#f9d6b7');
    if (!i) continue;
    const top=lines[i-1]+3, h=y-top;
    const x=90-i*17;
    for(let j=0;j<h;j++) stripe(x+16+Math.round(j*.25),top+j,2,1,'#fff5d6');
    start.font='italic bold '+Math.round(h*.88)+'px sans-serif';
    start.fillStyle='#ffeacd';start.fillText(String(i),x+3,top+h-1);
    for(let k=1;k<=3;k++) box(x+120*k,top,9,2,k===2?'#ffdc58':'#ffe6ce');
  }
  return {surface:c.canvas,start:start.canvas};
}
export function drawStadium(ctx,w,h,floor,scroll,step,time=0,seed=0) {
  const unit=h/432;
  const scale=Math.min(unit,w/203);
  const width=Math.max(232,Math.ceil(w/scale)+30);
  // Use half the quiet nights for disc practice. Existing football (1)
  // and rugby (2) invitations still show the same match.
  const sport=seed%6===3 ? 3 : seed%3;
  if (!background || background.width!==width) background=grandstand(width);
  const fieldWidth=Math.max(388,Math.ceil(w/unit)+40);
  if (!pitch || pitch.width!==fieldWidth || pitchSport!==sport) {
    pitch=infield(fieldWidth,sport);
    pitchSport=sport;
  }
  track??=runningTrack();
  fence??=wireFence();
  const ground=trackTop(h,floor,true);
  const turf=Math.round(ground-72*unit);
  const shift=Math.round(10*scale*Math.sin(scroll*.044));
  const bw=Math.ceil(width*scale);
  ctx.drawImage(background,Math.round((w-bw)/2)-shift,0,bw,turf+1);
  if (time) {
    ctx.fillStyle='#fff8c8';
    for (let i=1;i<16;i++) {
      if (Math.sin(time*2.8+i*4.1)>.68)
        ctx.fillRect(Math.round(w*((i*17)%23)/23)-shift,Math.round(turf*(.82+(i%4)*.021)),2*scale,scale);
    }
  }
  const phase=time+(seed%17)*.72;
  const frame=sport===3?discFrame(phase):sport && matchFrame(sport,phase);
  const sx=unit*(fieldWidth-44)/344;
  const span=Math.ceil(fieldWidth*unit);
  // Pan gently with the attack, not with each kick or pass.
  const follow=Math.min(1,Math.max(0,span-w-2*Math.ceil(10*scale))/(200*unit));
  const halfCycle=sport===3 ? passSeconds*3 : sport===2?7.7:6.9;
  const pan=frame ? -Math.cos(phase*Math.PI/halfCycle)*follow*(sport===3?80:100) : 0;
  const left=Math.min(0,Math.max(w-span,Math.round((w-span)/2-pan*unit-shift)));
  ctx.drawImage(pitch,left,turf,span,ground-turf);
  if (frame) drawMatch(ctx,frame,sport===2,unit,sx,left+span/2,turf,w);
  function strip(canvas,y,height,offset,span) {
    for(let x=-((Math.round(offset)%span+span)%span);x<w;x+=span)
      ctx.drawImage(canvas,x,y,span,height);
  }
  // Sub-pixel filtering is confined to the net so it stays legible in
  // landscape without aliasing across the ball and player sprites.
  const spacing=Math.min(144*unit,Math.max(96*unit,w/6));
  const smoothing=ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled=true;
  strip(fence,turf,ground-turf-2*unit,scroll*Math.min(step,160*unit)*.36-29*unit,Math.max(1,Math.round(spacing*2)));
  ctx.imageSmoothingEnabled=smoothing;
  strip(track.surface,ground,h-ground,scroll*step,Math.max(1,Math.round(track.surface.width*unit)));
  const origin=Math.round(-scroll*step),startWidth=Math.round(track.start.width*unit);
  if(scroll>=0&&origin+startWidth>0)ctx.drawImage(track.start,origin,ground,startWidth,h-ground);
}
