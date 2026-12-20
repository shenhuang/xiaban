import {runningLine} from './lane.js?v=night71';

// Paint strips once at the same pixel density as the other courses. The mural
// wraps behind the steel frame, and the moving cabins stay tied to the cable.
const {abs,ceil,floor,max,min,round,sin,PI}=Math;
const wrap=(x,w)=>x-w*floor(x/w);
function sheet(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}
function random(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function box(c,color,x,y,w=1,h=1) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function wash(c,y,h,...colors) {
  const paint=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>paint.addColorStop(i/(colors.length-1),col));
  box(c,paint,0,y,c.canvas.width,h);
}
function glow(c,x,y,r,light) {
  const halo=c.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,light+'c0');halo.addColorStop(1,light+'00');
  box(c,halo,x-r,y-r,r*2,r*2);
}
function line(c,col,x,y,u,v,d=1) {
  const n=max(1,ceil(max(abs(u-x),abs(v-y))));
  for(let i=0;i<=n;i++) box(c,col,x+(u-x)*i/n,y+(v-y)*i/n,d,d);
}
function poly(c,col,...points) {
  c.fillStyle=col;c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  c.fill();
}
function repeat(c,img,distance,y) {
  for(let x=-wrap(round(distance),img.width);x<c.canvas.width;x+=img.width) c.drawImage(img,x,y);
}

// Broken ridges on the wall catch the pink light on one side, blue on the other.
function peak(c,x,y,w,h,flip) {
  c.save();
  c.translate(x,y);c.scale((flip?-1:1)*w/200,h/100);
  poly(c,'#776bc3',-111,100,-55,47,-48,45,-39,33,-30,37,-21,23,-16,24,-3,2,
    0,0,13,15,19,16,32,37,37,34,43,38,59,60,71,56,110,100);
  poly(c,'#4055ad',0,0,13,15,19,16,32,37,38,34,49,51,71,66,104,100,
    -61,100,-18,66,-4,46,-9,43,2,20);
  poly(c,'#514ea6',0,0,2,20,-9,43,-3,46,-18,66,-60,100,-81,100,-31,62,-31,56,-3,16);
  poly(c,'#ffefdf',-106,95,-55,47,-48,45,-39,33,-30,37,-21,23,-16,24,-3,2,0,0,
    -2,13,-8,20,-13,33,-19,35,-31,53,-43,60,-37,51,-46,57,-63,77,-57,61,-73,71);
  poly(c,'#e6c9fc',-5,9,-24,35,-24,31,-33,44,-36,40,-48,52,-49,46,-55,48,-70,65,
    -57,58,-63,77,-46,57,-37,51,-43,60,-31,53,-19,35,-13,33,-8,20);
  poly(c,'#b5c7fa',0,0,13,15,19,16,32,37,38,34,44,38,57,57,38,42,41,54,32,43,28,44,
    17,25,13,23,19,42,10,33,6,18,1,13,-3,23);
  poly(c,'#94a4f0',-12,62,-3,46,-9,43,1,22,-2,42,5,49,1,47,-4,52,-5,58,-18,76);
  poly(c,'#8795e8',12,38,22,51,24,61,38,71,28,68,22,55,20,64,17,46);
  poly(c,'#bed5fc',-67,87,-33,62,-28,55,-27,59,-13,43,-22,58,-36,72,-35,67);
  poly(c,'#778ce3',-90,84,-63,66,-69,76,-61,73,-71,80,-74,87,-78,86,-98,100);
  poly(c,'#98baff',47,65,61,68,71,56,104,94,74,67,75,72,67,64,54,80,58,71);
  poly(c,'#324da2',21,80,7,53,7,65,-12,90,-7,80,-38,100,69,100,31,73,34,87,12,65);
  c.restore();
}
function mural() {
  const c=sheet(832,205),rng=random(412);
  wash(c,0,205,'#221f66','#4644a3','#9884eb','#ffa7bf','#fff1ca');
  for(let i=0;i<56;i++) {
    const x=rng()*832,y=80+rng()*70,w=10+rng()*66;
    for(let j=0;j<7;j++) box(c,'#fff6d72c',x+rng()*w,y+rng()*7,rng()*w*.69,1+rng()*1.6);
  }
  for(let i=0;i<200;i++) {
    const x=round(rng()*832),y=round(48+rng()*74);
    box(c,'#fffcdccc',x,y);
    if(i%11===0) {
      box(c,'#fff8ffc4',x-1,y,3);
      box(c,'#fff8ffc4',x,y-1,1,3);
    }
  }
  for(let x=0;x<832;x++) {
    const y=round(145+11*sin(x*PI/52)+4*sin(x*PI/16)+1.5*rng());
    box(c,'#bfb5f4',x,y,1,205-y);
    box(c,'#ffe0f1',x,y,1,1+rng()*3);
  }
  for (const [x,y,w,flip] of [[52,104,256,false],[206,127,202,true],[351,93,261,true],[508,117,240,false],[660,98,280,false],[789,130,190,true]]) {
    peak(c,x,y,w,205-y,flip);
    if(x<120) peak(c,x+832,y,w,205-y,flip);
    if(x>712) peak(c,x-832,y,w,205-y,flip);
  }
  wash(c,140,65,'#94c2ff00','#97c6ff8a','#bee1ff');
  return c.canvas;
}
function roof() {
  const c=sheet(192,206);
  // Ribbed roof panels and three tiers of triangulated steel.
  wash(c,0,54,'#111638','#202368','#433f93');
  for(let x=0;x<192;x+=8) {
    line(c,'#202155',x,0,x-8,53);
    line(c,'#393975',x+1,0,x-7,53);
  }
  for(let x=-60;x<192;x+=96) {
    poly(c,'#242557',x,0,x+10,0,x+51,58,x+46,58);
    line(c,'#7064bc',x+10,0,x+49,54,2);
    line(c,'#232457',x,0,x+39,54,2);
  }
  for(const [y,h] of [[8,11],[29,14],[50,13]]) {
    for(let x=0;x<192;x+=16) {
      const top=x%32?y:y+h;
      line(c,'#141643',x,top,x+16,y+y+h-top,2);
      line(c,'#6d68bd',x,top-1,x+16,y+y+h-top-1);
    }
    for(const yy of [y,y+h]) {
      box(c,'#171542',0,yy,192,3);
      box(c,'#5e67bb',0,yy,192,1);
    }
  }
  box(c,'#908bee',0,66,192,1);
  // Wall stanchion, gussets and a concealed blue strip light.
  box(c,'#37287a',132,63,9,142);
  box(c,'#7464ba',133,63,3,142);
  box(c,'#889ffc',132,63,1,142);
  box(c,'#322574',139,63,1,142);
  for(const side of [-1,1]) {
    line(c,'#27245e',135,92,135+side*28,64,3);
    line(c,'#6a6cc2',135,91,135+side*28,63);
  }
  for(let y=81;y<180;y+=29) {
    box(c,'#2f296d',131,y,11,3);
    box(c,'#8797e6',132,y,10,1);
    box(c,'#8cf7ff',133,y+6,1,18);
  }
  for(const [x,y] of [[14,44],[62,61],[110,44],[158,61]]) {
    box(c,'#201d52',x-1,y,2,7);
    box(c,'#191f47',x-6,y+6,12,5);
    box(c,'#98aaf4',x-5,y+6,10,1);
    poly(c,'#9fffff21',x-6,y+10,x+6,y+10,x+23,y+55,x-23,y+55);
    glow(c,x,y+11,20,'#8edbff');
    box(c,'#9cfaff',x-6,y+10,12,3);
    box(c,'#fffce5',x-4,y+10,8,2);
  }
  return c.canvas;
}

function pine(c,x,y,h,rng) {
  box(c,'#424481',x-1,y-6,2,6);
  for(let i=2;i>=0;i--) {
    const k=y-h+round(h*.205*i),size=round(h*(.34+.09*i));
    for(let j=0;j<size;j++) {
      const r=round(j*.41+rng()*.9), col=j<size*.66?'#e8f9ff':j<size*.77?'#90bfff':'#2f5194';
      box(c,col,x-r,k+j,r*2+1);
      if(j>2)box(c,j<size*.64?'#b6daff':'#4866b0',x+1,k+j,r);
    }
  }
}
function chalet(c,x,y) {
  c.save();c.translate(x,y);
  box(c,'#5f416c',-20,-21,40,21);
  box(c,'#895986',-19,-20,37,20);
  for(let i=0;i<5;i++) box(c,'#714e7a',-19,-16+i*4,37,1);
  for(let i=-16;i<17;i+=8) {
    if (!i) {
      box(c,'#4d3d70',-3,-13,7,13);
      box(c,'#ffcf8a',-2,-12,5,5);
      box(c,'#ffcb7d',1,-4,1,1);
      continue;
    }
    box(c,'#443666',i-3,-15,7,10);
    box(c,'#ffad77',i-2,-14,5,8);
    box(c,'#fff9b4',i-2,-14,5,4);
    box(c,'#aa5d5e',i,-14,1,8);
    glow(c,i,-11,6,'#ffad55');
  }
  box(c,'#554174',10,-34,5,12);
  box(c,'#ecfaff',9,-35,7,2);
  poly(c,'#4d3d70',-25,-17,0,-37,25,-17);
  for(const d of [-1,1]) {
    line(c,'#a0b6ea',-2,-38,25*d-2,-19,4);
    line(c,'#fff9fa',-1,-39,25*d-1,-20,3);
    for(let i=3;i<24;i+=4)box(c,i%8===3?'#ff9585':'#ffea9e',i*d,-32+i*.66,2,2);
  }
  box(c,'#ffc18a',-2,-27,5,6);box(c,'#fffdb3',-1,-26,3,4);
  c.restore();
}
function foothills() {
  const c=sheet(544,229),rng=random(309);
  for(let x=0;x<544;x++) {
    const ridge=round(194+7*sin(x*PI/136)+3*sin(x*PI/68));
    box(c,'#98b7ee',x,ridge-rng()*7,1,44);
    box(c,'#cce7ff',x,ridge,1,41);
    box(c,'#fdfaff',x,ridge,1,3);
  }
  for(let x=10;x<536;x+=13) pine(c,x,200+6*sin(x*PI/136),12+round(22*rng()),rng);
  chalet(c,124,207);chalet(c,399,201);
  for(const x of [9,29,46,83,94,158,174,196,243,284,313,331,362,423,446,483,505,533])
    pine(c,x,211+3*sin(x*PI/68),20+round(28*rng()),rng);
  for(let x=0;x<544;x++) {
    const y=round(207+3*sin(PI*x/68)+2*sin(PI*x/136));
    box(c,'#eef7ff',x,y,1,24);
    box(c,'#a9d7ff',x,y+4,1,20);
    box(c,'#c6e6ff',x,y+7,1,18);
  }
  return c.canvas;
}

const navy='#252451';
function cabin(dark,mid,bright) {
  const c=sheet(36,47);
  // The hanger pivots above the roof; the two little wheels sit on the rope.
  line(c,navy,16,2,22,7,3);line(c,navy,22,7,17,15,3);
  line(c,'#b1ceec',17,3,22,7);line(c,'#bacbe7',22,8,18,14);
  for(const x of [12,20]) {
    box(c,navy,x,0,5,4);box(c,'#9aaddb',x+1,1,3,1);
  }
  box(c,navy,12,3,13,2);box(c,navy,12,12,12,3);
  box(c,navy,7,14,22,31);box(c,navy,4,16,28,27);
  box(c,navy,2,19,32,22);box(c,navy,1,22,34,16);
  box(c,'#442556',8,43,20,3);
  box(c,dark,5,17,26,25);box(c,dark,3,21,30,19);
  box(c,mid,4,34,27,6);box(c,mid,6,40,22,2);
  box(c,bright,5,34,3,6);box(c,bright,8,40,5);
  box(c,'#fff1c7',4,35,28,2);
  box(c,mid,5,16,26,3);box(c,bright,6,16,19,2);
  box(c,'#fff3e3',8,15,17);box(c,'#fff6b2',6,17,6);
  box(c,'#381e4e',3,20,30,14);box(c,'#352457',5,19,26,14);
  for(const x of [4,13,24]) {
    const w=x===13?9:8;
    box(c,'#4798df',x,21,w,11);
    box(c,'#254594',x,21,w,3);
    box(c,'#83e6fc',x,28,w,4);
    line(c,'#c8feff',x+4,22,x+1,27);
    line(c,'#afffff',x+6,22,x+2,29);
  }
  for(const x of [8,17,27]) {
    box(c,navy,x-2,25,5,5);
    box(c,x===17?'#ee5279':'#7754c5',x-1,25,3);
    box(c,'#ffce9a',x-1,27,3,2);
    box(c,navy,x+1,27);box(c,navy,x-1,27);
    box(c,navy,x-3,30,6,2);
    box(c,x===17?'#ffcf62':'#72dcfc',x-2,30,4);
  }
  box(c,dark,15,34,6,6);
  box(c,'#ffeeca',16,35,4,3);box(c,'#ffeeca',17,34,2,5);
  box(c,'#fffefa',5,35,3);
  return c.canvas;
}
function lift(c,distance,t,cars) {
  const w=c.canvas.width;
  const pitch=min(.15,44/w);
  const cable=x=>round(95+(x-w*.5)*pitch+6*sin(PI*wrap(x+distance+44,344)/344));
  for(let x=wrap(-distance-44,344)-344;x<w+16;x+=344) {
    const y=cable(x);
    box(c,'#3b4085',x-4,y,9,212-y);
    box(c,'#6979bd',x-3,y,5,212-y);
    box(c,'#b4d4fa',x-3,y,2,212-y);
    for(const dir of [-1,1]) {
      line(c,navy,x,y+17,x+dir*12,y,2);
      box(c,'#fd965d',x+dir*10-1,y-3,3,4);
    }
    box(c,navy,x-14,y-1,29,4);box(c,'#adbceb',x-13,y,27);
    box(c,'#3c62b6',x-8,192,17,22);box(c,'#579deb',x-7,193,9,21);
  }
  for(let x=0;x<w;) {
    const y=cable(x),start=x;
    while(++x<w && cable(x)===y) {}
    box(c,'#372457',start,y,x-start,2);box(c,'#ffe3c6',start,y+2,x-start);
  }
  // Never let the smallest viewport fall between cabins.
  const gap=min(166,max(100,round(w*.81)));
  const start=w*.61-t*10-distance;
  for(let i=ceil((-start-18)/gap);start+i*gap<w+18;i++) {
    const x=round(start+i*gap);
    c.drawImage(cars[wrap(i,cars.length)],x-18,cable(x)-2);
  }
}
function fence() {
  const c=sheet(288,43);
  for(let x=0;x<288;x+=48) {
    // Seams, vinyl highlights and the snow banked up along the foot.
    box(c,'#2546a3',x,18,48,23);box(c,'#3477df',x+1,17,46,21);
    box(c,'#194cc0',x+3,19,43,17);box(c,'#2261d8',x+4,19,40,15);
    box(c,'#5dafff',x+2,18,44,2);box(c,'#91d9ff',x+2,17,37);
    box(c,'#284eaa',x,33,48,4);
    box(c,'#2359d0',x+5,30,39,4);
    box(c,'#347bdf',x+4,20,40,2);
    box(c,'#347bdf',x+4,22,2,8);
    if(x%96===0) for(const k of [16,24]) {
      line(c,'#6fceff',x+k,22,x+k+5,26,2);
      line(c,'#6fceff',x+k+5,26,x+k,30,2);
    }
    if(x%144===48) {
      box(c,'#f25862',x+11,1,2,17);
      box(c,'#fff5a6',x+11,7,2,5);
      poly(c,'#ff756c',x+13,1,x+31,5,x+13,10);
      box(c,'#fffeba',x+14,2,2,6);
    }
    for(let i=x;i<x+48;i++) {
      const y=round(35+1.3*sin(i*PI/12)+1.1*sin(i*PI/8));
      box(c,'#85baf8',i,y,1,43-y);
      box(c,'#d3eeff',i,y,1,2);
    }
  }
  return c.canvas;
}

const center=248,half=20;
function piste() {
  const c=sheet(464,142),rng=random(534);
  wash(c,0,2*half,'#bdd9ff','#e8f5ff','#fffffa','#ffeef9','#cfdeff');
  wash(c,2*half,102,'#c7defd','#a8c4f4','#8389cc','#312966');
  for(let i=0;i<256;i++) {
    const y=rng()*106,x=rng()*464;
    box(c,i%2?'#ffffff6d':'#828ec926',x,y,2+rng()*(y<40?15:28));
  }
  // Pairs of old ski tracks cross the corduroy below the player.
  for(let y=45;y<100;y+=3) box(c,'#e2f6ff44',0,y,464);
  for(let i=0;i<464;i++) {
    const y=round(46+((i-240)/28)**2*.87);
    for(const delta of [0,6]) {
      box(c,'#9ebbf3',i,y+delta,1,2);
      box(c,'#e3f5ff',i,y+delta+2);
    }
  }
  for(let i=0;i<18;i++) {
    const x=round(rng()*464),y=48+round(rng()*32);
    box(c,'#d5edff',x-1,y,3);box(c,'#fff',x,y-1,1,3);
  }
  // Two uninterrupted groomed edges are equally far from the board.
  box(c,'#7fabeb',0,0,464);box(c,'#7fabeb',0,2*half-1,464);
  box(c,'#f5fbff',0,1,464);box(c,'#f5fbff',0,2*half-2,464);
  return c.canvas;
}

let layers;
const screens=new WeakMap();
export function drawSnowHall(ctx,w,h,floorY,unit,t,scroll,stepX=w*.27,reduced=false) {
  const ground=runningLine(floorY,unit);
  if(w<=0 || h<=0 || ground<=0) return;
  const scale=center/ground,width=max(1,round(w*scale)),height=max(1,round(h*scale));
  let c=screens.get(ctx);
  if(!c || c.canvas.width!==width || c.canvas.height!==height) {
    c=sheet(width,height);
    screens.set(ctx,c);
  }
  layers||={wall:mural(),ceiling:roof(),trees:foothills(),pads:fence(),snow:piste(),
    cars:[cabin('#a2295a','#fc4c57','#ff9892'),cabin('#ca474f','#ff962c','#ffce4c')]};
  const offset=scroll*stepX*scale,drift=reduced?0:offset;
  repeat(c,layers.wall,drift*.025,0);
  repeat(c,layers.ceiling,drift*.025,0);
  repeat(c,layers.trees,drift*.095,0);
  lift(c,round(drift*.155),reduced?0:t,layers.cars);
  repeat(c,layers.pads,drift*.42,center-half-43);
  repeat(c,layers.snow,offset,center-half);
  if(scale>1) {
    const edge=ceil(scale);
    box(c,'#7fabeb',0,center-half,width,edge);
    box(c,'#7fabeb',0,center+half-edge,width,edge);
  }
  if(height>center-half+layers.snow.height) box(c,'#312966',0,center-half+layers.snow.height,width,height);
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(c.canvas,0,0,w,h);
  ctx.restore();
}
