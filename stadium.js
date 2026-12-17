// Jiangwan at dusk. Paint the detailed stands and skyline once, then move the
// infield and lane markings independently. The poster uses the same scenery.
let background, pitch, track;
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
  // Steel floodlight towers.
  function tower(x,top) {
    for (let i=-1;i<=1;i+=2) {
      box(x+i*3,top,2,228-top,night);
      box(x+i*3,top,1,228-top,'#657abe');
    }
    for (let i=0;i<224-top;i++) box(x+Math.abs(i%12-6)-2,top+i,2,1,'#373d80');
    box(x-16,top-18,34,19,night);
    box(x-15,top-17,32,16,'#658dcd');
    halo(x,top-8,54,'#a6f9ffad');
    for (let i=0;i<6;i++) for (let j=0;j<3;j++) {
      const l=x-14+5*i,h=top-16+5*j;
      box(l,h,4,4,'#9adfff');box(l,h,4,3,'#fffde8');
    }
    halo(x,top-8,23,'#ddffffb0');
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
  box(mid-39,174,78,14,'#502343');box(mid-38,175,76,12,'#762c46');
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold 11px "PingFang SC", sans-serif';
  c.fillStyle='#ffdf90';c.fillText('江湾体育场',mid,181,73);
  for(let i=0;i<8;i++) {
    box(mid-65-i*3,230+3*i,130+i*6,3,'#45447b');
    box(mid-65-i*3,230+3*i,130+i*6,1,'#8581ae');
  }
  for(let i=-1;i<=1;i+=2) for(let x=16;x<78;x+=16) {
    box(mid+x*i,228,1,24,'#20245d');
    box(mid+x*i,228,1,1,light);
  }
  box(0,252,width,21,'#172455');box(0,252,width,2,'#a4b8e6');
  for(let x=mid%54-54;x<width;x+=54) {
    box(x,256,51,9,'#354894');
    for(let i=0;i<4;i++) for(let y=-3;y<=3;y++)
      box(x+7+i*10-Math.abs(y),260+y,5,1,i===0?'#49dbc6':i===1?'#77f5e4':'#d8ffeb');
  }
  box(0,266,width,2,'#ffc5ac');box(0,268,width,4,'#a7466f');
  return c.canvas;
}

function infield() {
  const c=layer(480,62);
  const {box,rand,sky}=painter(c);
  sky(0,62,['#197678','#26ad87','#4aca88','#168470']);
  for(let i=0;i<8;i++) box(i*60,0,30,62,'#baff8c28');
  for(let i=0;i<700;i++) box(rand(480),rand(62),1+rand(5),1,'#14376126');
  for(const y of [3,53]) box(0,y,480,1,'#edffb9');
  for(let y=0;y<50;y++) {
    box(240,3+y,2,1,'#efffce');
    if (y>=12 && y<=38) {
      const dx=Math.sqrt(1-((y-25)/13)**2)*53;
      for (const sign of [-1,1]) box(240+sign*dx,y+3,3,1,'#efffce');
    }
  }
  box(0,59,480,2,'#c9efa0');box(0,61,480,1,'#304b67');
  return c.canvas;
}
function runningTrack() {
  const c=layer(480,128);
  const {box,rand,sky}=painter(c);
  sky(0,128,['#bf4858','#f46b55','#da4a51','#992c4f','#642454']);
  for (let i=0;i<1350;i++) box(rand(480),rand(128),1+rand(4),1,rand(2)?'#ffda9b33':'#61164638');
  const lines=[1,14,33,59,93,127];
  for(let i=0;i<lines.length;i++) {
    const y=lines[i];
    box(0,y,480,1,'#a6385b');box(0,y+1,480,i<3?2:3,'#ffedcc');
    if (!i) continue;
    const top=lines[i-1]+3, h=y-top;
    const x=90-i*17;
    for(let j=0;j<h;j++) box(x+Math.round(j*.25),top+j,2,1,'#fff5d6');
    c.font='italic bold '+Math.round(h*.88)+'px sans-serif';
    c.fillStyle='#ffeacd';c.fillText(String(i),x-13,top+h-1);
    for(let k=1;k<=3;k++) box(x+120*k,top,9,2,k===2?'#ffdc58':'#ffe6ce');
  }
  return c.canvas;
}
export function drawStadium(ctx,w,h,floor,scroll,step,time=0) {
  const unit=h/432;
  const scale=Math.min(unit,w/203);
  const width=Math.max(232,Math.ceil(w/scale)+30);
  if (!background || background.width!==width) background=grandstand(width);
  pitch??=infield();
  track??=runningTrack();
  const ground=Math.round(floor-23*unit);
  const turf=Math.round(ground-53*unit);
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
  function strip(canvas,y,height,offset) {
    const span=Math.max(1,Math.round(canvas.width*unit));
    for(let x=-((Math.round(offset)%span+span)%span);x<w;x+=span)
      ctx.drawImage(canvas,x,y,span,height);
  }
  strip(pitch,turf,ground-turf,scroll*step*.20);
  strip(track,ground,h-ground,scroll*step);
}
