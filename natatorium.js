// Indoor long-course pool. Pan the glass wall and the stands independently
// of the racing lane. Only the two end walls and floor markings use metres.
const {sin,cos,round,ceil,floor,min,max,PI}=Math;
const surface=184;
function layer(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}
function box(c,col,x,y,w=1,h=1) {
  c.fillStyle=col;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function line(c,col,x,y,u,v,d=1) {
  const n=max(1,ceil(max(Math.abs(u-x),Math.abs(v-y))));
  for(let i=0;i<=n;i++) box(c,col,x+(u-x)*i/n,y+(v-y)*i/n,d,d);
}
function wash(c,y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  box(c,g,0,y,c.canvas.width,h);
}
function repeat(c,img,x,y) {
  const start=round(x)%img.width;
  for(let left=start>0?start-img.width:start;left<c.canvas.width;left+=img.width) {
    c.drawImage(img,left,y);
  }
}
function rng(seed) {
  return n=>floor(n*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
}

function glasshouse() {
  const c=layer(672,136),random=rng(91);
  wash(c,0,136,'#3078db','#4dbaff','#a6efff','#fff4cb');
  // Banks of bright summer clouds, with the city just visible beyond.
  for(const [x,y,w] of [[20,75,34],[73,67,20],[172,88,49],[277,60,29],[375,81,21],[516,70,58],[641,87,45]]) {
    for(let j=0;j<10;j++) {
      const radius=3+random(5)+round(.15*w),cx=x+random(2*w)-w,cy=y-random(9);
      for(let i=0;i<radius;i+=2) {
        const d=floor(1.3*Math.sqrt(radius*radius-i*i));
        box(c,i>radius*.62?'#fffde5':i>radius*.27?'#ebffff':'#d4f6ff',cx-d,cy-i,2*d,2+i);
      }
    }
    for(let j=0;j<14;j++) box(c,'#efffff98',x-w+random(w*2),y+random(5),4+random(25));
  }
  for(let x=0;x<672;) {
    const top=84+random(19),w=6+random(16);
    box(c,'#84c9ea',x,top,w,45);
    box(c,'#a0dffa',x+1,top,w-5,45);
    if(random(2))box(c,'#c3f6ff',x+2,top-3,w-6,3);
    for(let k=top+3;k<114;k+=4) box(c,'#e7ffff88',x+1,k,w-5);
    x+=w+1;
  }
  for(let j=0;j<2;j++) for(let x=0;x<672;x+=3) {
    const y=97+6*j+3*sin(x/12)+random(7);
    box(c,j?'#4fbdd4':'#75e0d7',x,y,8,27);
    box(c,j?'#66d8d7':'#b0f9dc',x+2,y-2,4,2);
  }
  for(let x=0;x<672;x+=28) {
    box(c,'#73b6de',x,33,2,96);
    box(c,'#dbfffe',x,33,1,96);
  }
  for(const y of [53,88,116]) {
    box(c,'#68adde',0,y,672,2);
    box(c,'#c8fcff',0,y,672);
  }
  // Gusseted columns, alternating light and shadow in the roof trusses.
  for(let x=-4;x<=672;x+=112) {
    for(const side of [-1,1]) {
      line(c,'#427dc6',x+2,62,x+32*side+2,31,4);
      line(c,'#9ddfff',x+3,65,x+32*side+3,34,2);
    }
    box(c,'#2e5c9f',x,28,9,100);
    box(c,'#5798d8',x+1,28,6,100);
    box(c,'#c2f4ff',x,29,2,99);
    for(let y=57;y<125;y+=26) {
      box(c,'#3064aa',x-1,y,11,3);
      box(c,'#89c4f2',x-1,y,11);
    }
  }
  wash(c,0,32,'#111e55','#22498d','#4b97cd');
  for(let x=-42;x<684;x+=14) {
    line(c,'#172e66',x,0,x+13,12,2);
    line(c,'#3261a0',x+1,0,x+14,12);
    line(c,'#163670',x,x%28?12:28,x+14,x%28?28:12,3);
    line(c,'#608bd4',x,x%28?12:28,x+14,x%28?28:12);
  }
  for(const y of [8,26,33]) {
    box(c,'#132f65',0,y,672,5);
    box(c,'#416da8',0,y,672);
    box(c,'#629ddd',0,y+4,672);
  }
  for(let x=0;x<672;x+=56) {
    box(c,'#183767',x+17,29,22,5);
    box(c,'#5cb6ec',x+18,31,20,3);
    box(c,'#eafffe',x+19,32,18,2);
    const glow=c.createRadialGradient(x+28,34,0,x+28,34,18);
    glow.addColorStop(0,'#d3fffa9e');glow.addColorStop(1,'#d3fffa00');
    box(c,glow,x+10,16,36,36);
  }
  return c.canvas;
}

function sun() {
  const c=layer(224,148);
  for(let y=0;y<148;y++) {
    const x=round(144-y*.6);
    box(c,'#fffee42d',x,y,35);
    box(c,'#fffde042',x,y,12);
    box(c,'#fffff559',x-7,y,3);
    box(c,'#fffee42e',x+46,y,12);
  }
  return c.canvas;
}

// Coloured backstroke pennants on a bowed cable.
function flags() {
  const c=layer(224,36),y=i=>round(2+13*sin(PI*i/224));
  const colors=['#ef4e50','#ffb323','#1778ed','#f7e9fc','#11bdd2','#ff6551','#ffcb34','#1975eb'];
  for(let i=0;i<224;i++) box(c,'#305584',i,y(i),1,1);
  for(let i=7;i<224;i+=14) {
    const col=colors[floor(i/14)%8],top=y(i)+1;
    for(let j=0;j<13;j++) {
      const r=floor((12-j)*.45);
      box(c,col,i-r,top+j,r*2+1);
      box(c,'#162d7d38',i-r,top+j,r);
      if(j<9) box(c,'#ffffff7d',i+r,top+j);
    }
    box(c,'#ffffffae',i-5,top,11);
  }
  return c.canvas;
}
function stands() {
  const c=layer(384,48);
  box(c,'#ceeafc',0,9,384,39);
  for(let x=0;x<384;x+=96) {
    for(let j=0;j<4;j++) {
      const y=7+j*5;
      box(c,'#335d9c',x,y,84,7);
      for(let i=x;i<x+84;i+=7) {
        const light=(i-x)/7+j*1.3;
        const col=light>7 && light<10?'#acf2ff':x===192?'#35ccdd':'#4995db';
        box(c,col,i+1,y,5,4);box(c,col,i,y+2,7,2);
        box(c,'#d9faff88',i+1,y,5);
        box(c,'#1338824f',i+1,y+3,5);
      }
      box(c,'#f3fcff',x+84,y,12,2);
      box(c,'#79afe3',x+84,y+2,12,3);
    }
    for(let i=x;i<x+96;i+=24) box(c,'#326daa',i,0,1,8);
    box(c,'#477fbb',x,0,96);
    box(c,'#f6ffff',x,1,96);
    box(c,'#ffffff',x,6,96);
  }
  // Poolside wave emblems and rescue rings.
  box(c,'#2c589a',0,25,384,15);
  for(let x=0;x<384;x+=64) {
    box(c,x%128?'#0474c0':'#1463b5',x+1,26,63,13);
    for(let i=0;i<63;i++) {
      const y=31+round(2*sin(i*PI/15.5));
      box(c,'#18b4d0',x+i+1,y,1,39-y);
      box(c,'#b7f7ee',x+i+1,y);
      box(c,'#6bdfee',x+i+1,y+3);
    }
  }
  for(const x of [20,212]) {
    for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++) {
      const radius=i*i+j*j;
      if(radius<13 || radius>50)continue;
      const col=Math.abs(i)<2||Math.abs(j)<2?'#fffcec':'#ff694e';
      box(c,radius<17||radius>42?'#933f53':col,x+i,29+j);
    }
  }
  box(c,'#fffcef',0,40,384,3);
  box(c,'#aad9e9',0,43,384,3);
  for(let x=0;x<384;x+=8) box(c,'#7aafcd',x,43,1,3);
  box(c,'#2872b5',0,46,384,2);
  for(const x of [92,102,332,342]) {
    box(c,'#4680aa',x,37,3,11);box(c,'#fff',x,37,1,11);
    box(c,'#83aad3',x-5,35,7,2);box(c,'#fff',x-5,35,6);
    box(c,'#4a93b7',x-6,37,2,4);box(c,'#fff',x-6,37,1,4);
  }
  return c.canvas;
}

function lanes() {
  const c=layer(336,33),random=rng(710);
  wash(c,0,33,'#36bde8','#7de9fc','#16cedf','#69f3ed');
  for(let i=0;i<180;i++) box(c,i%4?'#efffff7d':'#1282c07d',random(336),random(33),random(17)+2);
  for(let x=0;x<336;x+=56)for(let j=0;j<9;j++)
    box(c,'#135eae50',x+random(8),j*3,4+random(12),2);
  for(const [y,pitch,col] of [[4,4,'#008cc6'],[10,6,'#1678c6'],[20,8,'#ff9751']]) {
    box(c,'#025a9699',0,y+2,336,2);
    for(let i=0;i<336;i+=pitch) {
      const color=i%(pitch*7)<pitch*2?'#fffde8':col;
      box(c,color,i,y,pitch-1,3);
      box(c,'#ffffff96',i+1,y,pitch-3);
      box(c,'#2057a060',i,y+2,pitch-1);
    }
  }
  return c.canvas;
}

// Broad colour groups keep the closest lane divider readable when the
// camera crosses more than one float in a single frame.
function divider() {
  const c=layer(288,9);
  for(let x=0;x<288;x+=12) {
    const white=x%96<24,tip=x<24;
    box(c,'#10468177',x,5,12,4);
    box(c,'#246694',x,2,12,5);
    box(c,tip?'#fff699':white?'#faffee':'#ffd691',x,0,12,4);
    box(c,tip?'#ffc431':white?'#bbfaff':'#ff7941',x,2,12,3);
    box(c,tip?'#e58930':white?'#67cadc':'#cf4a37',x,5,12);
    box(c,'#ffffeee6',x+1,0,9);
    box(c,'#83276140',x+11,1,1,5);
  }
  return c.canvas;
}

// Pre-filter the fast layers horizontally. Keep sharp vertical edges and
// the tracks aligned with the same world positions as the stationary art.
function shutter(tile,radius) {
  const c=layer(tile.width,tile.height);
  for(let x=-radius;x<=radius;x++) {
    c.globalAlpha=1/(radius+x+1);
    repeat(c,tile,x,0);
  }
  return c.canvas;
}

function streams() {
  const c=layer(384,112),random=rng(824);
  for(let i=0;i<26;i++) {
    const w=14+random(68),x=random(382-w),y=i<10?random(18):21+random(90);
    const g=c.createLinearGradient(x,0,x+w,0);
    g.addColorStop(0,'#c8ffffce');g.addColorStop(1,'#a3faff00');
    box(c,g,x,y,w);
    if(i%3===0) box(c,'#e5fffe',x-2,y,4);
  }
  return c.canvas;
}

// Refracted light, with the bright lines joining up at the edges of the tile.
function water() {
  const c=layer(256,196),random=rng(255);
  wash(c,0,196,'#62f4f2','#009fdc','#095db5','#123994','#102a72');
  for(let x=-128;x<384;x+=128)for(const [dx,w,a] of [[35,24,13],[62,9,20],[111,12,8]])
    for(let y=0;y<154;y++) box(c,'rgba(192,255,245,'+a*(154-y)/15400+')',x+dx-y*.44,y,w+y*.14);
  for(let i=0;i<240;i++) box(c,'#ecfffd42',random(256),random(118),i%3?1:2);
  for(let y=45;y<196;y+=12) {
    box(c,'#13499b46',0,y,256);
    box(c,'#74faff29',0,y+1,256);
  }
  for(let x=0;x<256;x+=16) {
    box(c,'#13499b33',x,45,1,151);
    box(c,'#78faff29',x+1,45,1,151);
  }
  return c.canvas;
}
function floorTiles() {
  const c=layer(256,34);
  wash(c,0,34,'#088ece','#0969b1','#1b438d');
  for(let x=-16;x<=272;x+=16) {
    line(c,'#15659f',x,0,x+10,34);
    line(c,'#83faff42',x+1,0,x+11,34);
  }
  for(const y of [0,4,9,15,22,31]) {
    box(c,'#09477f8f',0,y,256);
    box(c,'#5bd6f866',0,y+1,256);
  }
  return c.canvas;
}
function glints() {
  const c=layer(256,152);
  for(let x=0;x<256;x++) for(let y=0;y<152;y++) {
    const a=x*PI/128,b=y*.26;
    const value=sin(6*a+1.7*sin(5*a-b)+sin(3*a+b*.7))+cos(b+sin(b*.7+7*a)+sin(5*a));
    if(Math.abs(value)<.13) box(c,'#e2fff9',x,y);
  }
  return c.canvas;
}
function tileWall() {
  const c=layer(60,224);
  wash(c,0,224,'#b7eeff','#64c2ea','#3385c9','#22559d');
  for(let x=0;x<60;x+=10) {
    for(let y=4;y<224;y+=10) {
      box(c,'#1053a134',x,y,10);box(c,'#1053a134',x,y,1,10);
      box(c,'#ffffff56',x+1,y+1,9);box(c,'#ffffff45',x+1,y+2,1,8);
      box(c,'#ffffff3a',x+1,y+9,9);
    }
    box(c,'#d8e7f5',x,0,9,3);
  }
  // A blue ceramic band below the white coping.
  box(c,'#fffff6',0,0,60);box(c,'#4c8bb5',0,3,60);
  box(c,'#064c9f7d',0,4,60,10);
  box(c,'#0d94da',0,17,60,3);
  box(c,'#d7ffff',0,20,60,2);
  box(c,'#3386c7',0,22,60,1);
  return c.canvas;
}
function endWall(c,x,width,height,unit,side) {
  c.save();
  c.translate(x,0);c.scale(side*unit/50,unit/50);
  const span=ceil(width*50/unit),depth=ceil(height*50/unit);
  for(let i=0;i<span;i+=60) c.drawImage(art.tiles,-60-i,-4);
  const shadow=c.createLinearGradient(0,0,0,depth);
  shadow.addColorStop(0,'#00256d00');shadow.addColorStop(1,'#081f568c');
  box(c,shadow,-span,0,span,depth);
  box(c,'#3974ad',-4,0,4,depth);
  box(c,'#203862',-2,0,2,depth);
  box(c,'#0a234f',-4,9,4,5);
  box(c,'#0a234f',-4,42,4,5);
  box(c,'#fffce9',-4,-5,4,5);
  c.restore();
}
// Cache the plate upright so that the lane number never reads backwards.
function platform(side,far=false) {
  const c=layer(28,14);
  c.translate(14,0);c.scale(side,1);
  box(c,'#102c58',-11,12,22,2);
  box(c,'#87b4df',-10,12,20);
  box(c,'#102c58',-8,2,16,11);
  box(c,'#cceeff',-7,3,14,9);
  box(c,'#fffff8',-6,4,11,8);
  box(c,'#4385b8',6,4,3,7);
  box(c,'#e3faff',7,4,1,7);
  box(c,'#103264',-14,0,28,4);
  box(c,'#26cfff',-13,0,26);
  box(c,'#fffef3',-13,2,26);
  box(c,'#80b5dd',-7,4,14);
  c.scale(side,1);
  if (far) {
    for(const y of [5,8,11])box(c,'#163370',-3,y,6,1);
    box(c,'#163370',-3,5,2,4);box(c,'#163370',1,8,2,4);
  } else {
    box(c,'#163370',-3,5,2,5);box(c,'#163370',-3,8,6,2);box(c,'#163370',0,5,2,7);
  }
  return c.canvas;
}
// A shallower second lane sits between the stands and the near waterline.
// Both rows of touch pads and diving blocks share their world coordinates.
function extraLane(ctx,w,line,origin,ppm,far) {
  const depth=line-far.line,u=far.u,scale=depth/96,right=origin+50*ppm;
  const row=art.second??={start:platform(1,true),finish:platform(-1,true)};
  ctx.save();ctx.translate(0,far.line);
  ctx.save();ctx.scale(scale,scale);
  const x=round(origin/scale),span=ceil(w/scale);
  for(let left=x%256-256;left<span;left+=256) {
    ctx.drawImage(art.water,0,0,256,96,left,0,256,96);
    box(ctx,'#0534714d',left,1,256,95);
  }
  for(let left=x%288-288;left<span;left+=288)
    ctx.drawImage(art.racing.divider,left,83);
  box(ctx,'#c7ffff',0,0,span,2);
  ctx.restore();
  if(origin>0) {
    endWall(ctx,origin,origin,depth,u,1);
    ctx.drawImage(row.start,origin-.56*u,-.36*u,.56*u,.28*u);
  }
  if(right<w) {
    endWall(ctx,right,w-right,depth,u,-1);
    ctx.drawImage(row.finish,right,-.36*u,.56*u,.28*u);
  }
  ctx.restore();
}
let art;
const screens=new WeakMap();
export function drawNatatorium(ctx,w,h,line,u,origin,ppm,t,reduced=false,rush=null,blocks=true,far=null) {
  if(w<=0 || h<=line || line<=0 || u<=0) return;
  art||={hall:glasshouse(),flags:flags(),stands:stands(),lanes:lanes(),sun:sun(),water:water(),
    floor:floorTiles(),glints:glints(),tiles:tileWall(),start:platform(1),finish:platform(-1)};
  // Previews omit rush. During races the sign gives the travel direction,
  // and the magnitude controls exposure without changing any world offsets.
  const race=rush!==null,fast=reduced?0:min(1,Math.abs(rush));
  if (race && !art.racing) art.racing={divider:divider(),streams:streams(),
    lanes:shutter(art.lanes,2),water:shutter(art.water,3),floor:shutter(art.floor,4)};
  const scale=surface/line,width=round(w*scale),height=round(h*scale);
  let c=screens.get(ctx);
  if(!c || c.canvas.width!==width || c.canvas.height!==height) {
    c=layer(width,height);screens.set(ctx,c);
  }
  const left=origin*scale,right=(origin+50*ppm)*scale,unit=u*scale;
  const pan=reduced?0:left,time=reduced?0:t;
  c.imageSmoothingEnabled=false;
  const distance=race?pan*.63:pan;
  repeat(c,art.hall,distance*.08,0);
  repeat(c,art.flags,distance*.16,52);
  repeat(c,art.stands,distance*.28,104);
  repeat(c,art.lanes,distance*.66,152);
  if(fast) {
    c.globalAlpha=min(.90,fast*1.10);
    repeat(c,art.racing.lanes,distance*.66,152);
    c.globalAlpha=1;
  }
  if(race) repeat(c,art.racing.divider,pan*.79,171);
  repeat(c,art.sun,distance*.08,38);
  const depth=height-surface;
  if(depth>196) box(c,'#102a72',0,surface+196,width,depth-196);
  repeat(c,art.water,left,surface);
  repeat(c,art.floor,left,height-34);
  if(fast) {
    c.globalAlpha=min(1,fast*1.1);
    repeat(c,art.racing.water,left,surface);
    repeat(c,art.racing.floor,left,height-34);
    c.globalAlpha=1;
  }
  c.save();c.translate(0,surface);
  const end=round(2*ppm*scale),stripe=depth-18;
  box(c,'#08285d',left+end,stripe,right-left-end*2,6);
  for(const x of [left+end,right-end]) box(c,'#08285d',x-3,stripe-8,6,22);
  if(race) {
    const step=ppm*scale;
    // Elongated one-metre inlays, softer at launch to avoid flashing.
    c.globalAlpha=.8-.24*fast;
    for(let m=3;m<48;m++) {
      const x=left+m*step;
      if(x < -step || x>width) continue;
      const len=step*.28;
      box(c,'#0399d6',x,stripe+8,len+4,4);
      box(c,'#63e2f2',x,stripe+8,len,2);
      box(c,'#99fbff97',x,stripe-5,len*.48,2);
    }
    c.globalAlpha=1;
  }
  // Five-metre tile groups and paired lane marks make pace legible even
  // where the hall and the underwater light pattern are nearly uniform.
  for(let m=5;m<50;m+=5) {
    const x=left+m*ppm*scale;
    if (x < -20 || x>width+20) continue;
    const d=m%10?3:6;
    box(c,'#063e903b',x-d,45,d*2,depth-79);
    box(c,'#93f8ff42',x-d+1,45,1,depth-79);
    for (const offset of [-1,1]) {
      box(c,'#07356d',x+offset*d-1,stripe-5,3,16);
      box(c,'#79daea',x+offset*d-1,stripe-5,3,2);
    }
  }
  c.globalAlpha=.14-.10*fast;
  repeat(c,art.glints,left+sin(1.5*time)*4,0);
  c.globalAlpha=.07-.05*fast;
  repeat(c,art.glints,left+25+cos(2*time)*4,0);
  if(fast) {
    // The streaks are in front of the pool tiles but behind the swimmer.
    c.save();
    if(rush<0) { c.translate(width,0); c.scale(-1,1); }
    const travel=rush<0?-left:left;
    c.globalAlpha=.78*fast;
    repeat(c,art.racing.streams,travel*1.15,3);
    c.beginPath();c.rect(0,-32,width,30);c.clip();
    c.globalAlpha=.48*fast;
    repeat(c,art.racing.streams,travel*.71,-32);
    c.restore();
  }
  c.globalAlpha=1;
  box(c,'#9afbf6',0,0,width,2);
  for(let i=-2;i<width/9+2;i++) {
    const x=i*9+round(left%9);
    box(c,'#ebffffc7',x,round(1.5*sin(x*.17+time*4)),5+2*sin(time*2+x*.4));
  }
  if(left>=0) endWall(c,round(left),left,depth,unit,1);
  if(right<=width) endWall(c,round(right),width-right,depth,unit,-1);
  c.restore();
  ctx.save();ctx.imageSmoothingEnabled=false;
  if (far) {
    ctx.drawImage(c.canvas,0,0,width,surface,0,0,w,far.line);
    const shade=ctx.createLinearGradient(0,far.line*.48,0,far.line);
    shade.addColorStop(0,'#09235d00');shade.addColorStop(1,'#09235db8');
    box(ctx,shade,0,0,w,far.line);
    extraLane(ctx,w,line,origin,ppm,far);
    ctx.drawImage(c.canvas,0,surface,width,depth,0,line,w,h-line);
  } else ctx.drawImage(c.canvas,0,0,w,h);
  if (blocks) {
    // Use the swimmer's exact foot coordinates, even on a fractional pixel.
    const top=line-.36*u;
    if(origin>0) ctx.drawImage(art.start,origin-.56*u,top,.56*u,.28*u);
    if(origin+ppm*50<w) ctx.drawImage(art.finish,origin+ppm*50,top,.56*u,.28*u);
  }
  ctx.restore();
}

export function drawPoolSurface(ctx,w,h,line,u,origin,ppm,t,reduced=false) {
  const scale=u/50,time=reduced?0:t;
  if(scale<=0 || line>=h) return;
  ctx.save();
  const left=max(0,origin),right=min(w,origin+ppm*50);
  ctx.translate(origin,line);ctx.scale(scale,scale);
  for(let i=ceil((left-origin)/scale/6);i*6+5<(right-origin)/scale;i++)
    box(ctx,i%3?'#ffffffe0':'#afffffc7',i*6,sin(i*1.39+3*time),3+sin(i+5*time));
  ctx.restore();
}
