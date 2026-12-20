// The playground is built from repeating pixel-art strips. The near edge of
// the mat shares the track camera. The castle and pool recede behind it.
const {abs,ceil,cos,max,min,round,sin,sqrt,PI}=Math;
const wrap=(n,w)=>n-w*Math.floor(n/w);
const clamp=x=>max(0,min(1,x));
function surface(w,h) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const g=c.getContext('2d');
  g.imageSmoothingEnabled=false;
  return g;
}
function random(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function box(c,color,x,y,w=1,h=1) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function stripe(c,y,h,colors) {
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  box(c,g,0,y,c.canvas.width,h);
}
function dot(c,col,x,y,rx,ry=rx) {
  const r=round(ry);
  for(let i=-r;i<=r;i++) {
    const u=round(rx*sqrt(1-(i/(r+.18))**2));
    box(c,col,x-u,y+i,2*u+1);
  }
}
function plus(c,x,y,r) {
  box(c,'#fffee9',x-r,y,2*r+1);
  box(c,'#fff9d6',x,y-r,1,2*r+1);
}
function tile(c,strip,offset,y) {
  const a=strip.canvas;
  for (let x=-wrap(round(offset),a.width);x<c.canvas.width;x+=a.width) c.drawImage(a,x,y);
}

// Vinyl has a bright rim, a soft reflected band, and a cool contact shadow.
const pink=['#ac418f','#e05195','#ff80aa','#ffabc5','#ffe5db'];
const violet=['#5f49b2','#8063de','#ad8afa','#d6baff','#fff0ff'];
const blue=['#2565b6','#308cdb','#52c6fe','#8deaff','#e2feff'];
const mint=['#208ab3','#1db5c3','#32e5ce','#8affd9','#edfff1'];
const gold=['#da6681','#f79447','#ffc543','#ffe975','#fffac7'];
const red=['#aa3b89','#e73575','#ff5961','#ff9375','#fff2b8'];
const colors=[pink,blue,gold,mint,violet,red];
function pad(c,p,x,y,w,h) {
  box(c,p[0],x+2,y,w-4,h);
  box(c,p[0],x,y+2,w,h-4);
  box(c,p[1],x+1,y+1,w-2,h-3);
  box(c,p[2],x+2,y+1,w-4,h-5);
  box(c,p[3],x+2,y+1,w-5,2);
  box(c,p[3],x+2,y+2,2,h-7);
  box(c,p[4],x+3,y+2,min(6,w-6));
}
function paintBall(c,p,x,y,r) {
  dot(c,p[0],x,y,r);
  dot(c,p[1],x,y-.09*r,r*.96,r*.89);
  dot(c,p[2],x-.08*r,y-.24*r,r*.81,r*.71);
  dot(c,p[3],x-.25*r,y-.45*r,r*.57,r*.39);
  dot(c,p[4],x-.39*r,y-.56*r,r*.29,r*.15);
  if(r>6) {
    box(c,p[4],x+.10*r,y-.55*r,2);
    box(c,p[2],x+.38*r,y+.61*r,r*.27);
  }
}
// Each row holds six equal-size spheres. Row r is 2r+1 pixels tall,
// so the previous rows occupy exactly r² pixels. Drawing a whole pool
// needs one copy per ball, including on the first frame of a transition.
let atlas;
function ballSheet() {
  const c=surface(45*colors.length,23*23);
  for(let r=2;r<=22;r++) colors.forEach((p,i)=>paintBall(c,p,45*i+r,r*r+r,r));
  return c.canvas;
}
function ball(c,p,x,y,r) {
  const size=2*r+1;
  c.drawImage(atlas ||= ballSheet(),45*colors.indexOf(p),r*r,size,size,round(x)-r,round(y)-r,size,size);
}
function bead(c,style,x,y,r) {
  const size=max(3,round(r)*2+1);
  c.drawImage(atlas ||= ballSheet(),45*style,144,25,25,round(x-r),round(y-r),size,size);
}
export {bead as drawPlayBall};
function star(c,x,y) {
  const rows=[0,1,1,2,6,5,4,3,3,4,4,4];
  for(let i=0;i<12;i++) {
    const w=rows[i], yy=y+i-6;
    const d=max(0,i-8);
    for(const dir of [-1,1]) box(c,i<5?'#fff7a6':i>8?'#ffab42':'#ffde55',x+(dir<0?-w:d),yy,w+1-d);
  }
  box(c,'#fffefa',x-4,y-2,5);
  for(const d of [-1,1]) box(c,'#a44866',x+2*d,y-1,1,2);
}
function garland(c,y) {
  for(let x=0;x<c.canvas.width;x++) {
    const v=y+19*sin(PI*x/144)**2;
    box(c,'#f59bdf',x,v,1,2);
    box(c,'#fff8db',x,v);
    if(x%18!==9) continue;
    const p=colors[(x-9)/18%6];
    for(let i=0;i<12;i++) {
      const w=6-Math.floor(i/2);
      box(c,p[1],x-w,v+i+1,w*2);
      box(c,p[3],x-w,v+i+1,w);
    }
  }
}
function wall() {
  const c=surface(432,200), rng=random(57);
  stripe(c,0,200,['#302569','#6b4eba','#b379e1','#ffb1d5','#fff8ca']);
  for(let i=0;i<228;i++) {
    const x=rng()*432,y=rng()*149;
    if(i%13) box(c,'#fff5f7ad',x,y);
    else plus(c,x,y,1+(i%2));
  }
  for(let x=20;x<432;x+=48) {
    const h=14+round(rng()*38);
    box(c,'#f2c0ff75',x,0,1,h);
    if((x-20)%96) star(c,x,h+5);
    else ball(c,colors[(x-20)/48%6],x,h,3);
  }
  garland(c,29);
  for(let x=-9;x<=441;x+=9) {
    const y=129+14*cos(PI*x/108);
    dot(c,'#ffeada9c',x,y,9,9+rng()*10);
    dot(c,'#ffd3e8',x,y+5,10,8+rng()*9);
  }
  return c;
}
function arch(c,x,y,r,h,col) {
  dot(c,col,x,y,r);
  box(c,col,x-r,y,2*r+1,h);
}
function tower(c,x,y,p,q) {
  pad(c,p,x-12,y,25,120-y);
  pad(c,q,x-15,y-3,31,9);
  pad(c,q,x-14,y+27,29,7);
  arch(c,x,y+16,6,8,p[4]);
  arch(c,x,y+16,5,7,p[1]);
  arch(c,x,y+16,4,6,'#704593');
  box(c,'#ac6dc3',x-3,y+16,2,5);
  box(c,q[4],x,y-42,1,20);
  for(let i=0;i<14;i++) box(c,q[i<2?1:2],x+i+1,y-43+round(i*.25),1,8-i*.51);
  ball(c,gold,x,y-44,2);
  for(let i=0;i<=24;i++) {
    const w=round(2+14*(i/24)**1.36);
    box(c,q[0],x-w,y+i-29,w*2+1);
    box(c,q[1],x-w+1,y+i-29,w*1.8);
    box(c,q[2],x-w+2,y+i-29,w*1.24);
    box(c,q[3],x-w*.64,y+i-29,w*.45);
    if(i===14 || i===15)box(c,'#fff4ba',x-w,y+i-29,2*w+1);
  }
  pad(c,gold,x-17,y-6,35,7);
}
function castle(c,x,y,p,q) {
  pad(c,p,x-32,y+4,65,96-y);
  for(let j=-2;j<=2;j++) pad(c,p,x+j*13-5,y-6,11,16);
  pad(c,q,x-33,y+7,66,9);
  for(let j=-2;j<=2;j++) dot(c,'#fffad2',x+j*12,y+11,1);
  tower(c,x-37,y+6,p,q);
  tower(c,x+37,y+6,p,q);
  ball(c,q,x,y+5,13);
  ball(c,gold,x,y+5,10);
  dot(c,'#ff9056',x,y+5,8);
  star(c,x,y+5);
  arch(c,x,y+38,20,32,p[4]);
  arch(c,x,y+38,18,32,q[2]);
  arch(c,x,y+38,15,32,q[0]);
  arch(c,x,y+39,14,31,'#714693');
}
// Two rounded rails and a bright chute seen from the side.
function slide(c,x,y,d,p,q) {
  const curve=j=>{
    const u=clamp(j/48);
    return y+round((106-y)*u*u*(3-2*u));
  };
  for(let j=0;j<54;j++) {
    const a=x+d*(j+11),v=curve(j);
    dot(c,q[0],a,v,5);
    dot(c,q[2],a,v-1,4);
    box(c,q[3],a-2,v-4,4,2);
  }
  for(let j=-11;j<=62;j++) {
    const a=x+d*j,v=curve(j+11)+7,top=curve(j-11)+1;
    box(c,p[1],a,top,1,v-top);
    box(c,p[2],a,top+2,1,v-top-4);
    box(c,p[3],a,top+3,1,2);
    box(c,p[4],a,curve(j)+3);
  }
  for(let j=0;j<54;j++) {
    const a=x+d*(j-11),v=curve(j)+6;
    dot(c,q[0],a,v,5);
    dot(c,q[2],a,v-1,4);
  }
  for(let j=0;j<54;j++) {
    const a=x+d*(j-11),v=curve(j)+6;
    box(c,q[1],a,v+1,1,3);
    box(c,q[2],a,v-4,1,5);
    box(c,q[3],a,v-4,1,3);
    if(j%15<10) box(c,q[4],a,v-4);
  }
}
function softPlay() {
  const c=surface(600,126);
  for(let x=0;x<600;x+=60) {
    box(c,'#af76d3',x,43,60,80);
    for(let i=0;i<60;i++) for(let j=0;j<80;j++) {
      if((i+j)%10===0 || (i-j)%10===0) box(c,'#ffc9e3',x+i,j+43);
    }
    const p=colors[x/60%4];
    pad(c,p,x,37,60,12);
    pad(c,p,x,74,60,9);
    pad(c,p,x,33,10,88);
    ball(c,gold,x+5,35,5);
  }
  for(const x of [155,365,548]) {
    for(let i=0;i<6;i++) {
      const r=48-i*6;
      arch(c,x,82,r,38,colors[[0,2,3,1,4,4][i]][i===5?0:2]);
    }
  }
  slide(c,220,51,-1,blue,gold);
  slide(c,290,60,1,pink,mint);
  // Giant padded rabbit rings the entrance of the crawl tunnel.
  for(const d of [-1,1]){
    dot(c,'#fff6da',254+d*15,38,10,31);
    dot(c,'#ff99be',254+d*15,37,6,24);
  }
  dot(c,'#fff6da',254,70,42,36);
  for(const d of [-1,1]){
    dot(c,'#75366e',254+d*14,55,3,5);
    box(c,'#fffbee',253+d*14,52,2,2);
    dot(c,pink[3],254+d*24,61,5,3);
  }
  dot(c,pink[2],254,60,4,2);
  arch(c,254,94,28,27,pink[2]);
  arch(c,254,94,22,27,pink[0]);
  arch(c,254,94,18,27,'#69488c');
  castle(c,62,48,gold,pink);
  castle(c,462,52,mint,violet);
  slide(c,62,82,1,gold,pink);
  slide(c,462,86,-1,mint,pink);
  return c;
}
function pit() {
  const c=surface(480,70), rng=random(753);
  box(c,'#8552b7',0,12,480,58);
  for(let j=0;j<9;j++) {
    const step=j<4?8:12;
    for(let x=0;x<480;x+=step) {
      const y=10+sin(x*PI/80)*2+j*5+rng()*5;
      const r=round((j<4?4:6)+rng()*2), p=colors[Math.floor(rng()*6)];
      ball(c,p,x,y,r);
      if(x<=r)ball(c,p,x+480,y,r);
    }
  }
  for(let x=0;x<480;x+=60) {
    pad(c,blue,x,50,60,20);
    pad(c,mint,x,48,60,11);
  }
  return c;
}
// Centre the foot/shadow baseline between the two padded rails. The running
// surface extends equally far on either side without moving any hitboxes.
const halfMat=22;
function mat() {
  const c=surface(432,100);
  const front=2*halfMat;
  stripe(c,0,front+1,['#e6937d','#ffc996','#ffedbc','#ffde9c','#ffaf7c']);
  stripe(c,front,100-front,['#de678f','#67379a','#302454']);
  for(let j=0;j<6;j++) {
    const x=j*72;
    for(let y=0;y<front;y++) {
      box(c,'#ed9675',x+27-y*.6,y,2);
      box(c,'#fff2b1',x+30-y*.6,y,1);
    }
    const p=[pink,blue,violet,mint,pink,gold][j];
    pad(c,p,x,front+3,72,41);
    pad(c,gold,x,front,72,10);
    star(c,x+36,front+22);
    for(let d=10;d<=60;d+=45) {
      box(c,p[3],x+d,front+20,8,3);
      box(c,p[3],x+d+2,front+24,4,1);
    }
  }
  stripe(c,front+21,79-front,['#54288200','#352768b5','#302454']);
  return c;
}

let park,pool,surge,screen,wipe;
function onDeck(c,f,t,scroll,ground) {
  const a=park ||= {wall:wall(),castle:softPlay(),pit:pit(),mat:mat()};
  tile(c,a.wall,scroll*1.9,0);
  tile(c,a.castle,scroll*5.3,52);
  tile(c,a.pit,scroll*10.2,153);
  stripe(c,91,120,['#ffa5f300','#fad8fc1f','#fff1cf4a']);
  const start=f-halfMat;
  box(c,'#cc6e9c',0,start-8,c.canvas.width,12);
  for(let x=-wrap(round(ground*.68),72);x<c.canvas.width;x+=72)
    pad(c,pink,x,start-11,72,14);
  tile(c,a.mat,ground,start);
  for(let i=0;i<c.canvas.width/21;i++) {
    const x=wrap(97*i-scroll*5.3,c.canvas.width+12)-6;
    const y=54+i*23%124;
    const r=1+round(1.4*sin(i*7+3*t));
    if(r>0)plus(c,x,y,r);
  }
}

// Balls below the rim catch the overhead light along their top edges. The
// far layer stays in blue shadow to keep the swimmers and prizes legible.
function ballPool() {
  const c=surface(480,320), rng=random(908);
  stripe(c,0,320,['#224a9e','#52cbef','#337cd6','#5049b0','#352284','#1d1856']);
  const rays=surface(480,192);
  for(let i=0;i<15;i++) {
    const x=rng()*480, width=rng()*22+2;
    for(let y=0;y<192;y++) {
      const px=wrap(round(x-y*.36),480), w=round(width+y*.05);
      box(rays,'#b7ffff',px,y,w);
      if(px+w>480) box(rays,'#b7ffff',0,y,px+w-480);
    }
  }
  rays.globalCompositeOperation='destination-in';
  stripe(rays,0,192,['#ffffff68','#ffffff21','#ffffff00']);
  for(let j=0;j<12;j++) {
    for(let x=6;x<480;x+=16) {
      const y=78+j*17+8*sin(x*PI/120)+rng()*19;
      c.globalAlpha=.04+rng()*.101;
      const p=colors[Math.floor(rng()*6)],r=round(4+rng()*5);
      ball(c,p,x,y,r);
    }
  }
  c.globalAlpha=1;
  const edge=surface(480,320);
  for(const d of [-1,1]) {
    for(let j=0;j<9;j++) {
      const dx=j<3?10:j<5?16:24;
      for(let x=round(rng()*dx);x<480;x+=dx) {
        const y=(d===1?256:48)+d*(j*10+sin(x*PI/48)*7+5*cos(x*PI/120)+rng()*14);
        const r=round(dx*.6+2*rng()),p=colors[Math.floor(rng()*6)];
        ball(edge,p,x,y,r);
        if(x<=r) ball(edge,p,x+480,y,r);
        if(x+r>=480) ball(edge,p,x-480,y,r);
      }
    }
  }
  edge.globalCompositeOperation='source-atop';
  stripe(edge,0,80,['#2c2372af','#20428818','#2384cfd5']);
  stripe(edge,235,85,['#36228ce3','#392a8c61','#1e145dcf']);
  return {back:c,edge,rays};
}

// Generate the same staggered bed in world space on every visit. Only the
// balls within reach need velocity. A damped spring closes the wake after
// each pass and keeps its shape when the swimmer suddenly changes depth.
let wake=new Map(), previousTime=-1, previousOffset=0;
function swimThrough(c,t,offset,cx,cy,u,reduced) {
  const dt=t-previousTime;
  if (dt<0 || dt>.15 || abs(offset-previousOffset)>u*.7) wake.clear();
  previousTime=t;
  previousOffset=offset;
  const dx=max(14,u*.39), dy=max(14,u*.40);
  const col=Math.floor(offset/dx)-2;
  const count=ceil(c.canvas.width/dx)+4;
  const rows=ceil(2.9*u/dy);
  for(let i=col;i<col+count;i++) {
    for(let j=0;j<rows;j++) {
      const key=i*16+j, k=wrap(key*17471,3571);
      if(k%5===0) continue;
      const x=(i+(j%2)*.5+(k%11)*.03)*dx-offset;
      const y=252-(j+(k%7)*.104)*dy+(reduced?0:1.6*sin(t*2.2+k));
      const ux=(x-cx)/u, uy=(y-cy)/u;
      const r=(.24+(k%9)*.023)*dx;
      const dist=sqrt(ux*ux*.88+uy*uy*1.24);
      const inside=dist<1.05+r/u;
      let b=wake.get(key);
      if (inside && !b) {
        b={x:0,y:0,vx:0,vy:0,hit:0};
        wake.set(key,b);
      }
      if(b && dt>0) {
        const push=clamp((1.05+r/u-dist)*2);
        // Pass over or under the mask, then drift back to the original row.
        if(!b.side || abs(uy)>.31) b.side=uy>0?1:-1;
        const tx=push*max(0,ux+.19)*.54;
        const rim=.42+r/u+.14*(1-abs(ux))+(k%6)*.056;
        const ty=push*b.side*max(0,rim-abs(uy));
        const steps=ceil(min(dt,.08)*100), h=min(dt,.08)/steps;
        for(let n=0;n<steps;n++) {
          b.vx+=((tx-b.x)*300-b.vx*22)*h;
          b.vy+=((ty-b.y)*300-b.vy*22)*h;
          b.x+=b.vx*h;b.y+=b.vy*h;
        }
        b.hit=max(push,b.hit-dt*1.9);
      }
      const lift=b?.hit || 0;
      c.globalAlpha=.24+(reduced?.35:.66)*lift;
      bead(c,k%6,x+(b?.x || 0)*u,y+(b?.y || 0)*u,r+lift*1.4);
    }
  }
  c.globalAlpha=1;
  for (const key of wake.keys()) if(key<col*16 || key>=(col+count)*16) wake.delete(key);
}
function underwater(c,t,d,x,y,u,reduced) {
  const a=pool ||= ballPool();
  tile(c,a.back,d*3.4,0);
  c.globalAlpha=reduced?.55:.8+.2*sin(t*1.7);
  tile(c,a.rays,d*4.5+(reduced?0:sin(t*.7)*5),0);
  c.globalAlpha=1;
  tile(c,a.edge,d*9.5,0);
  if(!reduced) for(let i=0;i<c.canvas.width/14;i++) {
    const x=wrap(37*i-d*9.5,c.canvas.width+12)-6;
    const r=round(1.5*sin(t*3+i*8.5));
    if(r>0) plus(c,x,31+i*13%26,r);
  }
  for(let i=0;i<c.canvas.width*.23;i++) {
    const px=wrap(i*41.65-d*(i%5+2),c.canvas.width+10)-5;
    const py=320-wrap(i*59.43+(reduced?0:t)*(3+i%11),320);
    box(c,i%4===0?'#fffae8b3':'#c6fdff8a',px,py,1+i%2,1+i%2);
  }
  swimThrough(c,t,d*u*.87,x,y,u,reduced);
}

export function drawPlayland(ctx,w,h,floorY,unit,t,scroll,wet,stepX=w*.27,heroX=w*.21,air=0,reduced=false) {
  if(w<=0 || h<=0 || floorY<=0) return;
  const scale=245/floorY, width=max(1,round(w*scale)), height=round(h*scale);
  if(!screen || screen.canvas.width!==width || screen.canvas.height!==height) {
    screen=surface(width,height);
    wake.clear();
  }
  if(height>317) box(screen,wet?'#1d1856':'#302454',0,317,width,height-317);
  if(wet) underwater(screen,t,scroll,heroX*scale,245-unit*(air+.45)*scale,unit*scale,reduced);
  else onDeck(screen,245,reduced?0:t,scroll,stepX*scroll*scale);
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(screen.canvas,0,0,w,h);
  ctx.restore();
}

// One bank of coloured balls rolls past the camera. The continuous opaque
// centre hides the cut even on CY's shorter transition.
function wave() {
  const c=surface(480,480), rng=random(713);
  box(c,'#493889',0,48,480,384);
  for(let j=0;j<21;j++) {
    for(let i=0;i<16;i++) {
      const x=i*30+(j%2?15:0);
      const y=40+20*j+11*sin(x*PI/120)+rng()*8;
      const p=colors[Math.floor(rng()*6)],r=round(19+rng()*4);
      ball(c,p,x,y,r);
      if(x<r) ball(c,p,x+480,y,r);
      if(x+r>=480) ball(c,p,x-480,y,r);
    }
  }
  return c;
}
export function drawBallWipe(ctx,w,h,floorY,unit,t,progress,entering) {
  if(!(progress>0 && progress<1) || w<=0 || h<=0) return;
  surge ||= wave();
  const y=(entering?1-progress:progress)*800-480;
  // Compose before scaling. Adjacent fractional destination rectangles
  // would otherwise leave hairline gaps on wide screens at the scene cut.
  const width=ceil(w*320/h);
  if(!wipe || wipe.canvas.width!==width) wipe=surface(width,320);
  wipe.clearRect(0,0,width,320);
  tile(wipe,surge,progress*96,round(y));
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(wipe.canvas,0,0,w,h);
  ctx.restore();
}
export function drawBallSplash(ctx,x,y,size,age,reduced) {
  if(age<0 || age>.58) return;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  for(let i=0;i<(reduced?6:20);i++) {
    const p=age/(.36+.026*(i%9));
    if(p>=1) continue;
    const px=x+(i%2?1:-1)*size*(.10+p*(.55+i%7*.15));
    const py=y-size*(4*p*(1-p)*(.19+(i*13%17)*.06)-p*.08);
    bead(ctx,i%6,px,py,size*(.075+(i%4)*.023)*(1-p**4));
  }
  ctx.restore();
}

let card;
export function drawPlayCard(ctx,t) {
  if(!card) {
    card=surface(96,144);
    stripe(card,0,144,['#5436a8','#ff9bbc','#ffdf87','#6136a6']);
    castle(card,47,46,gold,pink);
    slide(card,48,81,1,gold,pink);
    tile(card,pit(),0,70);
    stripe(card,82,62,['#2c185400','#381356dc','#2d185d']);
  }
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(card.canvas,0,0);
  for(let i=0;i<8;i++) {
    const p=wrap(t*.68+i*.42,1);
    const x=i%2 ? 5+12*p : 90-13*p;
    bead(ctx,i%6,x,87-4*p*(1-p)*(18+i%5*10),3+i%3);
  }
  for(let i=0;i<7;i++) {
    if(sin(t*3+i*18)>0) plus(ctx,10+i*13,3+i*9%21,1);
  }
  ctx.restore();
}
