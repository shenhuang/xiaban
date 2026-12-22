import {drawSnowHall} from './snow-hall.js?v=night74';
import {runningLine} from './lane.js?v=night71';
import {grabElapsed} from './snow-effects.js?v=night92';

// One background layer below the player, ghosts, rails and all play cues.
// Match the hall's virtual pixels and the two edges around the running line.
const {abs,ceil,cos,floor,max,min,PI,round,sin,sqrt}=Math;
const center=248,top=center-20,base=center+20;
const wrap=(n,m)=>n-m*floor(n/m);
function ease(n) {
  const k=min(1,max(0,n));
  return k*k*(3-2*k);
}
function sheet(w,h) {
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  return el.getContext('2d');
}
function rand(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function box(c,col,x,y,w=1,h=1) {
  c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function wash(c,y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  box(c,g,0,y,c.canvas.width,h);
}
function glow(c,x,y,r,col) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');
  box(c,g,x-r,y-r,r*2,r*2);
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
function repeat(c,img,distance,y=0) {
  for(let x=-wrap(round(distance),img.width);x<c.canvas.width;x+=img.width) c.drawImage(img,x,y);
}
function glint(c,x,y,r=2,col='#f2ffff') {
  box(c,col,x-r,y,r*2+1);box(c,col,x,y-r-1,1,r*2+3);box(c,'#fff',x,y);
}

const screens=new WeakMap();
export function drawSnowStage(ctx,w,h,floorY,unit,t,scroll,stepX,reduced,kind,b,heroX,air) {
  const ice=kind==='bag',stage=(ice||kind==='heli')?b.stage||0:0;
  const fade=reduced?+(stage>=.5):ease((stage-.24)/.36);
  if(fade<1) drawSnowHall(ctx,w,h,floorY,unit,t,scroll,stepX,reduced);
  const ground=runningLine(floorY,unit);
  if(stage<=0 || w<=0 || h<=0 || ground<=0) return;
  ctx.save();
  if(fade>0) {
    const scale=center/ground,width=max(1,round(w*scale)),height=max(1,round(h*scale));
    let scene=screens.get(ctx);
    if(!scene || scene.ice!==ice || scene.width!==width || scene.height!==height) {
      scene={ice,width,height,c:sheet(width,height),...scenery(ice,width,height)};
      screens.set(ctx,scene);
    }
    const offset=scroll*stepX*scale,now=reduced?0:t,drift=reduced?0:offset;
    const x=heroX*scale,u=unit*scale,y=center-air*u;
    const age=b.glow>0?grabElapsed(b):1;
    const {c}=scene;
    if(ice) theatre(scene,now,drift,b,age,reduced);
    else rooftop(scene,now,drift);
    repeat(c,scene.track,offset,top);
    snow(c,width,now,ice);
    if(ice) lights(scene,x,y,u,now,drift,b,age,reduced);
    else if(!reduced && b.chain>=10 && age<1) {
      if(b.chain>=15) airStrike(c,b,age);
      else twinGuns(c,x,y-u*.55,u,b,age);
    }
    if(scale>1 || ice) {
      const edge=ceil(scale);
      box(c,'#779dd8',0,top,width,edge);box(c,'#779dd8',0,base-edge,width,edge);
    }
    const alpha=ctx.globalAlpha;
    ctx.imageSmoothingEnabled=false;
    ctx.globalAlpha=alpha*fade;
    ctx.drawImage(c.canvas,0,0,w,h);
    ctx.globalAlpha=alpha;
  }
  if(!reduced && stage<1) {
    ctx.globalAlpha*=.79*ease(stage/.42)*(1-ease((stage-.42)/.58));
    box(ctx,'#070522',0,0,w,h);
  }
  ctx.restore();
}

function scenery(ice,w,h) {
  const sky=sheet(w,top),r=rand(71);
  const track=sheet(440,max(42,h-top));
  if(ice) {
    wash(sky,0,top,'#080729','#201b57','#443779','#6c6daf','#251448');
    proscenium(sky,w);
    wash(sky,0,top,'#08062390','#08052364','#08062a89');
    wash(track,0,40,'#35447f','#7282c4','#9baedd','#807bc3','#424184');
    wash(track,40,h-base,'#444488','#252453','#151332');
  } else {
    wash(sky,0,top,'#0a1234','#252765','#815280','#f99b82','#473261');
    const moon=round(w*.36);
    glow(sky,moon,71,41,'#ff9988');
    for(let y=-13;y<=13;y++) {
      const d=round(sqrt(177-y*y));
      box(sky,y>5?'#ffc88d':'#ffe0a0',moon-d,71+y,2*d+1);
    }
    for(let i=0;i<w/3;i++) {
      const x=r()*w,y=r()*112;
      if(i%4) box(sky,'#c3ecff94',x,y);
      else for(let j=0;j<5;j++) box(sky,'#9276b635',x+j*5,y+r()*4,r()*35+7,1+r());
    }
    wash(track,0,40,'#8da7d2','#dae4ff','#f4f7ff','#d4dfff','#879fd3');
    wash(track,40,h-base,'#a5b9e5','#546193','#232654');
  }
  for(let i=0;i<250;i++) {
    const x=r()*440,y=r()*(h-top);
    box(track,i%2?'#effeff69':'#4e6db635',x,y,r()*19+1);
    if(i%23===0) glint(track,x,y,1,'#eaffff8c');
  }
  for(const y of [0,39]) {
    box(track,'#779dd8',0,y,440);
    box(track,'#efffff',0,y===0?1:38,440);
  }
  if(ice) {
    for(let i=0;i<440;i++) {
      const y=49+round(((i-230)/38)**2);
      box(track,'#b4dfff88',i,y,1,2);box(track,'#6159b9',i,y+2);
      if(i%6===0) box(track,'#f6ffff42',i,y-7,1,4);
    }
    return {sky:sky.canvas,track:track.canvas,swans:swanPair(),crowd:[audience(false),audience(true)],
      house:houseLights(w),shade:sheet(w,h)};
  }
  for(let i=0;i<440;i+=55) {
    box(track,'#111334',i,52,55,64);
    box(track,'#5e6b95',i+1,52,54,3);box(track,'#c3deff',i,52,48);
    box(track,'#262e58',i+1,55,4,64);box(track,'#373e67',i+6,57,48,42);
    for(let k=0;k<4;k++) {
      line(track,'#1e2045',i+9+10*k,70,i+15+k*10,60,3);
      line(track,'#667198',i+9+10*k,73,i+15+k*10,63);
    }
    box(track,'#151232',i+13,54,28,6);box(track,'#ff6545',i+15,55,24,3);
    box(track,'#fff0b7',i+16,55,21);
    glow(track,i+26,56,13,'#ff4a38');
  }
  return {sky:sky.canvas,track:track.canvas,far:towers(true),near:towers(false),deck:parapet()};
}

function towers(far) {
  const c=sheet(432,top),r=rand(far?15:499);
  const tint=far?'#554479':'#262b5a',shade=far?'#403968':'#121d43';
  let x=0;
  while(x<432) {
    const w=round(13+r()*(far?14:32));
    const y=round((far?94:126)+r()*53);
    const bevel=round(w*.32);
    box(c,shade,x,y,w,top-y);
    box(c,tint,x,y,w-bevel,top-y);
    if(y<135) {
      for(let j=0;j<3;j++) box(c,tint,x+2*j+1,y-3-j*3,w-4*j-3,3);
      const m=x+round(w/2);
      box(c,shade,m,y-25,1,18);box(c,shade,m-3,y-15,1,9);
      box(c,'#ffdcb2',m,y-26);glow(c,m,y-26,4,'#ff4039');
    } else box(c,tint,x+2,y-4,w*.44,5);
    box(c,far?'#b37498':'#687bad',x,y,w-bevel);
    for(let i=2;i<w-2;i+=4) {
      const side=i>=w-bevel;
      for(let j=y+3;j<top;j+=5) {
        if(r()<.35) continue;
        const light=r();
        box(c,far?(light<.26?'#f19b9d':'#75649a'):
          (light<.13?'#ffc485':light<.47?'#67a6d6':side?'#414575':'#364478'),x+i,j,2,2);
      }
    }
    if(!far && r()<.5) {
      box(c,'#7baad1',x+w-4,y+2,1,24);
      for(let j=0;j<3;j++) box(c,'#df6380',x+1,y+14+j*3,w*.48);
    }
    x+=w+round(r()*7);
  }
  return c.canvas;
}

// Rooftop machinery and snowcaps stop at the rear edge of the piste.
function parapet() {
  const c=sheet(336,top),dark='#101835';
  for(const x of [21,208]) {
    for(const d of [-1,1]) {
      line(c,dark,x,119,x+12*d,209,2);
      for(let k=0;k<5;k++) line(c,dark,x-d*(1+k*2),135+k*14,x+d*(3+k*2),149+k*14);
    }
    box(c,dark,x,105,1,33);
    for(let j=0;j<4;j++) box(c,j%2?dark:'#aa405a',x-2,119+j*4,6,4);
    box(c,dark,x-5,115,11);box(c,'#ffce88',x,104,2,2);glow(c,x,105,6,'#ff2336');
  }
  for(let i=0;i<336;i++) {
    const t=wrap(i-21,336),p=t<187?t/187:(t-187)/149;
    box(c,dark,i,147+106*p*(1-p),1,2);box(c,'#283460',i,142+87*p*(1-p));
  }
  for(let i=0;i<336;i+=84) {
    box(c,dark,i,204,84,24);
    box(c,'#485684',i+1,205,82,10);box(c,'#869aca',i+2,205,76);
    for(let j=0;j<9;j++) box(c,'#252e56',i+4+j*8,208,6,4);
    box(c,'#acbce0',i,201,84,4);box(c,'#e9eaff',i+2,201,75,2);
    box(c,'#657ba9',i,219,84,3);box(c,'#d9f4ff',i,219,84);
    box(c,'#ff5b44',i+9,217,8,2);box(c,'#fff3b4',i+10,217,6);glow(c,i+13,218,9,'#ff2735');
    if(i===168) continue;
    const x=i+12,y=i?178:188;
    box(c,dark,x,y,45,24);box(c,'#2f416b',x+1,y+1,39,22);
    box(c,'#8ba4cf',x-2,y-1,47,3);box(c,'#d6eaff',x,y-2,43,2);
    for(let j=0;j<3;j++) {
      box(c,dark,x+4,y+4+3*j,20,2);
      box(c,'#af6479',x+30,y+5+3*j,5);
    }
    box(c,dark,x+49,y-8,8,34);box(c,'#3e4d7b',x+50,y-7,3,31);
    box(c,'#8eaacb',x+48,y-8,10,2);
  }
  return c.canvas;
}

function rooftop({c,width:w,sky,far,near,deck},t,d) {
  c.drawImage(sky,0,0);
  repeat(c,far,d*.022);
  repeat(c,near,d*.064);
  repeat(c,deck,d*.18);
  // Patrol silhouette with a rocking searchlight, skid gear and counter-rotor.
  const x=round(.59*w+sin(t*.86)*min(27,w*.115)),y=round(93+sin(t*1.9)*4);
  c.save();c.translate(x,y);
  const ink='#101433',metal='#373961',rim='#9ca8cc',aim=round(-52+sin(t*.7)*37);
  const beam=c.createLinearGradient(0,6,0,109);
  beam.addColorStop(0,'#ffffdbcc');beam.addColorStop(1,'#d2edff00');
  poly(c,beam,-12,6,-10,6,aim+19,109,aim-26,109);
  for(const k of [-9,5]) line(c,ink,k,4,k-1,11,2);
  box(c,ink,-16,11,29,2);box(c,rim,-16,10,24);box(c,ink,-18,9,3,3);
  poly(c,ink,6,-3,29,-8,32,-14,35,-14,33,-1,8,4);
  line(c,metal,10,-3,30,-7,2);line(c,'#e36156',19,-3,19,0,2);
  const a=floor(t*18)*PI/5;
  for(let i=0;i<3;i++) {
    const b=a+i*2*PI/3;
    line(c,ink,32,-6,32+6*cos(b),-6+6*sin(b),2);
  }
  box(c,'#ffe1a6',32,-6,2,2);
  box(c,ink,-2,-12,3,6);box(c,ink,-9,-9,17,6);
  box(c,metal,-8,-9,15,3);box(c,rim,-7,-9,12);
  box(c,ink,-15,-4,27,10);box(c,ink,-18,-2,4,7);
  box(c,ink,-11,-6,21,14);box(c,ink,-20,1,9,4);
  box(c,metal,-12,-5,21,9);box(c,ink,-3,-4,10,5);
  box(c,'#f3714c',-2,-3,8,2);box(c,'#efd48d',-2,-3,8);
  poly(c,'#8cd3ed',-17,0,-11,-5,-8,-5,-11,0);
  poly(c,'#4f83b6',-9,0,-6,-5,-4,-5,-4,0);
  box(c,'#dd4961',0,3,11,2);box(c,ink,1,4,11,2);
  const span=round(28*cos(a));
  box(c,'#c6daff5a',-28,-13,56);box(c,ink,-abs(span),-13,abs(span)*2,2);box(c,ink,-4,-14,8,2);
  glow(c,-11,6,8,'#fff5a8');box(c,'#fffde5',-13,6,4,2);
  if(sin(t*5)>.1) glow(c,33,-13,4,'#ff404b');
  c.restore();
}

// The duet stays in the opening between the rider and the far curtain,
// below the rank lettering. Its centre moves less on wide screens.
function lakeX(w) {
  const portrait=max(w*.5,min(w-56,w*.65)),wide=w*.475;
  return round(portrait+(wide-portrait)*ease((w-210)/190));
}
function proscenium(c,w) {
  const r=rand(817),m=lakeX(w);
  glow(c,m,89,69,'#767dd3');
  for(let i=0;i<w*.8;i++) {
    const x=r()*w,y=r()*134;
    if(i%16) box(c,'#d4eaff94',x,y);
    else glint(c,x,y,1,'#c2d9ffc2');
  }
  // Icy moon with a pearl rim and a few long ribbons of mist.
  glow(c,m,89,37,'#adcaff');
  for(let i=-18;i<=18;i++) {
    const a=round(sqrt(328-i*i));
    box(c,i>9?'#8b92d5':i>3?'#969fe5':'#a7b3ec',m-a,89+i,a*2+1);
    box(c,'#cbd7ff',m-a,89+i);box(c,'#cbd7ff',m+a,89+i);
  }
  for(let i=0;i<w/4;i++) {
    const x=r()*w,y=96+r()*28;
    box(c,i%2?'#acc0ff49':'#efe1ff38',x,y,4+r()*26);
  }
  // Distant tree-lined shore. Keep the lake luminous behind the black wing.
  for(let i=0;i<w;i++) {
    const y=round(121+5*sin(.04*i)+4*sin(.091*i));
    box(c,'#6377b5',i,y,1,139-y);
    if(i%3===0) {
      const h=round(7+r()*11+abs(i-m)/w*13);
      poly(c,'#3b4d8e',i-6,138,i,138-h,i+5,138);
    }
  }
  box(c,'#dafbff',0,136,w,2);
  wash(c,138,90,'#97bde8','#4057a3','#252c70','#161842');
  for(let y=138;y<188;y++) {
    const span=9+r()*(y-100)*.32;
    box(c,y%3?'#e1faff73':'#dae8ff3a',m-span*.5+r()*6-3,y,span);
    for(let i=0;i<w/31;i++) box(c,i%2?'#475cab82':'#d5eeff70',r()*w,y,1+r()*13);
  }
  // Silver ribs, pearled finials and crystal drops along the stage arch.
  const radius=min(round(w*.44),96);
  for(let i=-ceil(w/radius);i<=ceil(w/radius);i++) {
    const x=m+radius*(2*i+1);
    if(x < -radius || x > w+radius) continue;
    for(let j=-radius;j<radius;j++) {
      const a=round(36+54*(1-sqrt(1-((radius-abs(j))/radius)**2)));
      const k=round(58+23*cos(j/radius*PI));
      box(c,'#121239',x+j,0,1,a);
      box(c,'#7675c0',x+j,a,1,3);box(c,'#deedff',x+j,a);
      box(c,'#acaff9',x+j,a+5);box(c,'#9e8ee2',x+j,min(a,k)+1);
      if(abs(j)%6===0) box(c,'#feffff',x+j,a+5,1,2);
    }
    box(c,'#141638',x-4,82,9,111);box(c,'#53569c',x-2,86,5,104);
    box(c,'#e3ecff',x-2,86,1,104);box(c,'#afa8ec',x+2,86,1,104);
    box(c,'#d6e4ff',x-6,84,13,2);box(c,'#766bc4',x-5,87,11,2);
    for(const d of [-1,1])for(let k=1;k<=4;k++) {
      const sx=x+d*floor(radius*k*.13),y=86-k*6+(k%2?9:0);
      box(c,'#b8c9ff9c',sx,50,1,y-50);
      poly(c,'#c8ecff',sx,y-5,sx-2,y,sx,y+5,sx+2,y);
      glint(c,sx,y,k%2?2:1);glow(c,sx,y,9,'#adddff');
    }
  }
  for(let i=0;i<w;i++) {
    const d=min(i,w-i-1),fold=sin(i*.49)+sin(i*.15);
    const shade=fold<-.6?'#131336':fold<.5?'#1e2152':fold<1?'#343170':'#524993';
    const fall=round(27+9*cos((i-m)*PI/radius));
    box(c,shade,i,0,1,fall);box(c,'#b5abec',i,fall,1,2);
    if(d<37) {
      const end=round(34+76*(1-d/37)**.62);
      box(c,shade,i,0,1,end);
      box(c,'#d2d7ff',i,end,1,2);box(c,'#968ae4',i,end-4);
      if(d<10) box(c,shade,i,102,1,96);
    }
  }
  for(const side of [-1,1]) {
    const x=side<0?5:w-6;
    line(c,'#f9fbff',x-4,106,x+4,106-5*side,2);
    line(c,'#ada9ef',x-4,109,x+4,109-5*side);
    box(c,'#d4dcff',x,103,1,25);box(c,'#8379d8',x-1,124,3,7);
    glint(c,x,126);glow(c,x,126,12,'#a9d9ff');
  }
}

// Hand-drawn opposing silhouettes. The two S-curves nearly touch at
// the bills. Mirror just the pose; each bird has its own rim and plumage.
function swanPair() {
  const c=sheet(100,44);
  for(const black of [false,true]) {
    c.save();c.translate(50,43);if(black)c.scale(-1,1);
    const rim=black?'#d8dcff':'#a8adf4',deep=black?'#101431':'#c2d8ff';
    const mid=black?'#282657':'#e5f2ff',light=black?'#6458af':'#ffffff';
    function plume(shape,col,border,weight) {
      const path=new Path2D(shape);
      c.strokeStyle=border;c.lineWidth=weight;c.stroke(path);
      c.fillStyle=col;c.fill(path);
    }
    plume('M-42 -8 Q-20 -16 -16 -9 C-4 -18 -23 -22 -13 -32 Q-7 -37 -4 -31 L-3 -28 C-8 -31 -16 -29 -10 -20 Q1 -7 -14 -2 Q-27 3 -39 -3 Z',deep,rim,1.6);
    plume('M-16 -5 C-5 -15 -20 -21 -12 -31 Q-8 -34 -5 -30 C-12 -34 -17 -28 -11 -19 Q-2 -9 -16 -5',mid,mid,.9);
    plume('M-16 -6 C-21 -19 -37 -13 -44 -26 Q-45 -13 -37 -9 L-46 -12 Q-42 -5 -31 -4 L-42 -3 Q-28 0 -16 -6Z',mid,rim,1.4);
    plume('M-15 -6 Q-27 -15 -40 -19 Q-36 -12 -15 -6',light,light,.7);
    plume('M-14 -5 Q-29 -11 -38 -11 Q-34 -7 -14 -5',light,light,.8);
    line(c,light,-33,-5,-18,-5);box(c,light,-27,-3,10);
    box(c,black?'#e2f4ff':'#333565',-8,-31,2,2);
    line(c,black?'#ff8fa9':'#edb776',-4,-30,-1,-27,1.6);
    line(c,'#ffefcb',-4,-30,-2,-28);
    // A crystalline coronet catches the moon.
    for(let j=-1;j<=1;j++) box(c,'#fff5ce',-10+j*3,-38+abs(j)*2,1,4);
    box(c,'#ffc594',-13,-34,7);glint(c,-10,-39,1);
    c.restore();
  }
  return c.canvas;
}

function audience(up) {
  const c=sheet(198,48),r=rand(145);
  for(let row=0;row<2;row++) {
    const v=20+row*13;
    box(c,'#171735',0,v-6,198,14);
    for(let i=0;i<18;i++) {
      const x=i*11+(row%2)*5,y=v-6-round(r()*3)-(up?6:0);
      const hair=['#161532','#242048','#312c61','#493f7b'][floor(r()*4)];
      const cloth=['#24255a','#404277','#242054','#312957','#304379'][floor(r()*5)];
      const face=['#9d97c1','#7e76a2','#686393'][floor(r()*3)];
      const edge='#190d35';
      box(c,edge,x-5,y+4,11,16);box(c,cloth,x-4,y+4,9,15);
      box(c,'#897fe977',x-4,y+4,8,2);
      if(up) {
        for(const s of [-1,1]) {
          const raise=(i+row+(s<0))%3;
          line(c,cloth,x+s*3,y+5,x+s*5,y-4+raise,2);
          box(c,face,x+s*5,y-5+raise,2,2);
          line(c,'#e5c2ab80',x+2*s,y+4,x,y+7);
        }
        box(c,edge,x,y+9);box(c,edge,x,y+11);
      }
      box(c,hair,x-3,y-3,7,7);box(c,hair,x-2,y-4,5,2);
      box(c,face,x-2,y-1,5,4);box(c,face,x-1,y+3,3);
      box(c,'#fbd8a487',x-2,y-3,3);
      box(c,edge,x-1,y);box(c,edge,x+1,y);
      if(up) box(c,edge,x,y+2);
      box(c,'#201940',x-4,v+3,10,5);box(c,'#443e7d',x-3,v+3,8);
    }
  }
  box(c,'#15163f',0,36,198,12);box(c,'#8682c8',0,36,198,2);
  box(c,'#433879',0,40,198,2);box(c,'#abd3fa',0,47,198);
  for(let x=3;x<198;x+=11) {
    box(c,'#eef7ff',x,43,3,2);glow(c,x+1,43,5,'#7fc8f5');
  }
  return c.canvas;
}
function theatre({c,width:w,sky,crowd,swans},t,d,b,age,reduced) {
  c.drawImage(sky,0,0);
  const x=lakeX(w)-50+round(sin(t*.71)*2),y=round(158+sin(t*1.63));
  c.save();c.globalAlpha=.82;
  c.drawImage(swans,x,y-44);
  c.restore();
  // Slight horizontal ripples in the inverted, foreshortened reflections.
  c.save();
  for(let i=0;i<20;i++) {
    c.globalAlpha=.5-i*.021;
    c.drawImage(swans,0,42-2*i,100,2,x+round(2*sin(i*2+t*3)),y+i,100,1);
  }
  c.restore();
  for(let i=0;i<17;i++) {
    const px=x+3+wrap(i*17+t*2,95),py=y+2+i%7*3;
    box(c,'#dbf6ffab',px,py,4+i%5);
    if(sin(i+t*2)>.9) glint(c,px,py,1);
  }
  for(let i=0;i<w/37;i++) {
    const sy=wrap(79*i+13*t,182),sx=wrap(i*53-t*4+11*sin(i+t),w);
    c.save();c.translate(round(sx),round(sy));c.rotate(.35+sin(t+i));
    c.fillStyle=i%3?'#ecfdffda':'#534593';
    c.beginPath();c.moveTo(-6,1);c.quadraticCurveTo(0,-2,6,-4);
    c.quadraticCurveTo(5,3,-6,1);c.fill();
    line(c,'#d1e7ffad',-8,2,0,0);line(c,'#b0baf5',1,1,3,-2);
    c.restore();
  }
  repeat(c,crowd[0],d*.075,180);
  const rise=ovation(b.chain,age,reduced);
  if(rise>0) {
    c.save();c.globalAlpha=rise;
    repeat(c,crowd[1],d*.075,180);
    c.restore();
  }
  box(c,'#05051c55',0,180,w,39);
}

function snow(c,w,t,ice) {
  for(let i=0;i<w*.6;i++) {
    const speed=14+i%9*3;
    const y=wrap(i*i*7.3+t*speed*(ice?1:2.5),top);
    const x=wrap(i*73.8+(ice?sin(t*1.3+i)*9:-t*speed*2.25),w);
    box(c,i%3?'#e5f5ff94':'#fff',x,y);
    if(i%(ice?7:4)===0) {
      if(ice) glint(c,x,y,1,'#e5eeff91');
      else {
        box(c,'#cee5ff96',x+1,y-1);
        if(i%8===0) box(c,'#cee5ff5f',x+2,y-2);
      }
    }
  }
}

// Blue and lilac house lights at S. These pools are painted once, then
// dimmed together when a single follow spot takes over at SS.
function houseLights(w) {
  const c=sheet(w,base),n=max(3,round(w/65));
  for(let i=0;i<n;i++) {
    const x=round(w*(i+.5)/n),target=x+(i%2?-1:1)*23;
    const hue=i%2?'#be92ff':'#72c9ff',y=43+(i%2)*8;
    const g=c.createLinearGradient(0,y,0,center);
    g.addColorStop(0,hue+'6d');g.addColorStop(.5,hue+'2b');g.addColorStop(1,hue+'13');
    poly(c,g,x-2,y,x+2,y,target+41,center,target-41,center);
    poly(c,g,x-1,y,x+1,y,target+26,center,target-26,center);
    glow(c,x,y,19,hue);box(c,'#dbedff',x-3,y,7,2);
    glow(c,target,center,47,hue);
  }
  return c.canvas;
}
const ovation=(chain,age,reduced)=>chain===15&&!reduced?ease(age/.14)*(1-ease((age-.6)/.25)):0;
function glowSticks(c,t,d,chain,age,reduced) {
  const w=c.canvas.width,offset=round(d*.075),rise=ovation(chain,age,reduced);
  c.save();
  c.globalAlpha=chain>15||reduced?1:ease(age/.24);
  // The hands use the seat spacing and parallax of the two audience rows.
  // Neighbours move in time while each block has its own beat and colour.
  for(let row=0;row<2;row++) {
    for(let i=floor(offset/11)-1;i*11-offset<w+8;i++) {
      if(wrap(i+row,3)===1) continue;
      const group=floor(i/3)+row,side=wrap(i,2)?1:-1;
      const x=i*11+row*5-offset+side*4,y=196+row*13-round(6*rise)-wrap(i,3);
      const wave=sin(t*(5.7+wrap(group,3)*.57)+group*1.85+i*.26);
      const ripple=rise*max(0,1-abs(x/w-(age-.19)*2.1)*5);
      const ax=x+round(wave*(4+rise)),ay=y-round(9+rise*2-abs(wave)*2+8*ripple);
      if(ripple>.1) {
        glow(c,ax,ay,round(14*ripple),'#cff5ff');
        if(ripple>.65) glint(c,ax,ay,2);
      }
      const blue=wrap(group,2)===0;
      glow(c,(x+ax)/2,(y+ay)/2,7,blue?'#1c9ffa':'#db54ed');
      line(c,blue?'#2889ec':'#b250d6',x,y,ax,ay,2);
      line(c,blue?'#a0faff':'#ffb5ff',x,y,ax,ay);
      box(c,'#faffff',ax,ay);box(c,'#7977ae',x,y+1,2,2);
    }
  }
  c.globalAlpha=rise;
  if(rise>0) for(let i=0;i<w/32;i++) {
    const x=wrap(i*73+22,w),y=184+(i*23)%28;
    const k=(1+sin(age*18+i*2.3))*.5;
    if(k>.68) {glow(c,x,y,8*k,'#c7ecff');glint(c,x,y,round(k*3));}
  }
  c.restore();
}
// The beam dissolves into a circular pool of light centred on the torso.
// Both masks follow the current jump. The track never supplies an ellipse.
function followSpot(c,shade,x,y,u,w,h,beam,t,on) {
  const lamp=min(w*.52,x+u*.95),r=u*.79;
  shade.clearRect(0,0,w,h);
  box(shade,'#03031cce',0,0,w,top);
  box(shade,'#07092987',0,top,w,base-top);
  box(shade,'#05051f9e',0,base,w,h-base);
  const beamEnd=y-r*.17;
  function ray(ctx,col,width) {
    poly(ctx,col,lamp-2,0,lamp+2,0,x+width,beamEnd,x-width,beamEnd);
  }
  function pool(ctx,stops) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r*1.28);
    for(const [at,col] of stops) g.addColorStop(at,col);
    box(ctx,g,x-r*1.3,y-r*1.3,r*2.6,r*2.6);
  }
  if(on) {
    shade.save();
    shade.globalCompositeOperation='destination-out';
    for(const a of [.84,.75,.64]) ray(shade,'#00000020',r*a);
    pool(shade,[[0,'#fff'],[.70,'#fff'],[.78,'#ffffffb8'],[.81,'#ffffff35'],[1,'#ffffff00']]);
    shade.restore();
  }
  c.save();
  c.globalAlpha=beam;c.drawImage(shade.canvas,0,0);
  if(on) {
    const g=c.createLinearGradient(0,0,0,beamEnd);
    g.addColorStop(0,'#c3cdff9e');g.addColorStop(.56,'#c0b6ff70');g.addColorStop(1,'#d3eeff00');
    ray(c,g,r*.78);ray(c,g,r*.56);
    pool(c,[[0,'#fffaffeb'],[.46,'#e1f5ffcf'],[.70,'#c2d5ff9c'],[.765,'#e3f9ffb9'],[.79,'#a789fd32'],[1,'#7abfff00']]);
    for(let i=0;i<15;i++) {
      const p=wrap(i*.372+t*.12,1);
      const px=lamp+(x-lamp+sin(i*37+t)*r*.58)*p;
      box(c,'#e7fbffcc',px,beamEnd*p);
      if(i%5===0) glint(c,px,beamEnd*p,1,'#dfefff95');
    }
  }
  c.restore();
}

// Two fans of curved flight feathers, each with its own hinge and a row
// of short coverts. The tips open last, then dissolve into falling stars.
function wings(c,x,y,u,age) {
  if(age>=.74) return;
  const open=ease(age/.23),fade=1-ease((age-.37)/.33);
  c.save();
  c.translate(round(x),round(y+.1*u));
  // Allow room for the lifted tips and their glints on portrait phones.
  const span=min(u,(x-3)/1.22);
  for(const side of [-1,1]) {
    const blue=side<0;
    const wing=blue?['#4250ae','#5e9ae2','#85e7ff','#e6ffff']:['#6040a6','#926aea','#e3a4ff','#fff1ff'];
    c.save();
    c.scale(side*(blue?span:min(u,span*1.11))/70,u/70);
    c.rotate(.36*(1-open)-.13*ease((age-.32)/.29));
    c.globalAlpha=fade;
    for(let j=0;j<10;j++) {
      const a=ease((age-j*.006)/.215),f=j/9;
      const dx=(22+49*a)*(1+.19*sin(f*PI)-.4*f*f);
      const dy=(-16-52*a)+f*(37+44*a);
      const root=5+f*8,elbow=12+14*a-6*f;
      // Serrated, overlapping primaries with a bright folded edge.
      c.beginPath();
      c.moveTo(root,2);
      c.bezierCurveTo(elbow,-15,dx*.77,dy*.45,dx,dy);
      c.quadraticCurveTo(dx,dy+13,dx*.76,dy*.67+7);
      c.quadraticCurveTo(elbow+7,19-j*.7,root,2);
      c.strokeStyle=wing[0];c.lineWidth=2.2;c.stroke();
      c.fillStyle=wing[1+j%2];c.fill();
      c.beginPath();c.moveTo(root+2,0);
      c.quadraticCurveTo(dx*.72,dy*.32,dx,dy);
      c.quadraticCurveTo(dx*.88,dy*.44,root+2,0);
      c.fillStyle=wing[3];c.fill();
      if(j%3===0) {
        glow(c,dx,dy,8,wing[2]);glint(c,dx,dy,2);
      }
    }
    for(let i=0;i<6;i++) {
      const dx=21+open*(22-i*1.7),dy=-30+8*i;
      poly(c,wing[0],4,3,dx-5,dy+1,dx,dy,dx-5,dy+8,19,10);
      poly(c,wing[2],5,1,dx-6,dy+1,dx,dy,dx-8,dy+7,16,6);
      line(c,wing[3],12,0,dx-1,dy);
    }
    c.restore();
  }
  c.restore();
}

function silverStars(c,w,x,y,u,age) {
  const p=ease((age-.12)/.43),fade=1-ease((age-.54)/.32);
  if(!p || !fade) return;
  c.save();
  const span=w-x,sy=min(87,y-u*.56);
  let prev;
  // A chain of silver stars runs from the wing to the far curtain.
  for(let i=0;i<11;i++) {
    const k=i/10,px=x+k*span*.98,py=sy-23*sin(PI*k)+10*cos(i*2.1);
    const lit=ease((p-k*.87)/.13);
    if(!lit) break;
    c.globalAlpha=fade*lit;
    if(prev) line(c,'#c6eaff9c',...prev,px,py);
    glow(c,px,py,i%3?8:16,i%2?'#81dfff':'#d69bff');
    glint(c,px,py,i%3?2:5,i%2?'#f6e4ff':'#b8faff');
    prev=[px,py];
  }
  const r=rand(821);
  for(let i=0;i<ceil(w/6);i++) {
    const f=r(),a=(age-.18-f*.25-r()*.14)/.38;
    const sx=f*w,fall=82+82*r();
    if(a<=0 || a>=1) continue;
    const px=sx-26*a,py=sy-22+fall*a*a;
    c.globalAlpha=fade*sin(PI*a);
    const tint=i%2?'#f8caff':'#a5fcff';
    line(c,tint+'7a',px,py,px+2,py-12*a);
    if(i%3) box(c,tint,px,py,2,2);
    else {glow(c,px,py,9,tint);glint(c,px,py,3,tint);}
  }
  c.restore();
}

// A cut-glass blossom on the ice. Anchor it to the rink, independently of
// the circle following the dancer; a softer reflection spills below the lip.
function iceBloom(c,x,u,age) {
  const p=(age-.20)/.65;
  if(p<=0 || p>=1) return;
  const grow=ease(p*2.48),rad=u*1.79*grow;
  c.save();
  c.translate(round(x+.32*u),center);c.scale(1,.42);
  c.globalAlpha=.90*grow*(1-ease((p-.47)/.53));
  glow(c,0,0,rad*1.46,'#84faff');
  for(let layer=0;layer<2;layer++) {
    c.rotate(.19+.31*p);
    for(let i=0;i<12;i++) {
      c.rotate(PI/6);
      const l=rad*(layer?.62:1)*(i%2?.82:1);
      poly(c,layer?'#ffbcfcbe':'#8a72eca8',0,0,l*.61,-l*.154,l,0,l*.63,l*.158);
      poly(c,layer?'#ecbaff':'#7ae9ffed',0,0,l*.64,-l*.103,l,0,l*.52,l*.05);
      poly(c,'#f1feff',0,0,l*.6,-l*.034,l,0,l*.59,l*.036);
      line(c,'#ffffff',l*.62,-l*.15,l,0);
      line(c,'#d5fffa',l,0,l*.62,l*.15);
      glint(c,l,0,i%2?2:4);
    }
  }
  glow(c,0,0,rad*.4,'#efffff');
  glint(c,0,0,round(rad*.15));
  c.restore();
}

// Follow the chest as the legs rise in the jeté and the stag leap. The
// pose blends back into the glide on the same clock as the dancer.
const chestLift=[0,.06,.26,.13,0,.23];
function lights({c,house,shade,width:w,height:h},x,y,u,t,d,b,age,reduced) {
  const {chain}=b;
  const beam=chain<7?1:chain<10?0:chain===10&&!reduced?ease(age/.64):1;
  if(beam<1) {
    c.save();c.globalAlpha=1-beam;c.drawImage(house,0,0);c.restore();
  }
  if(!beam) return;
  const lift=reduced?0:(chestLift[b.trick]||0)*(1-ease((age-.17)/.25));
  const cy=y-u*(.54+lift);
  followSpot(c,shade,x,cy,u,w,h,beam,t,chain>=10);
  if(chain<15) return;
  const first=chain===15&&!reduced;
  if(first) {
    silverStars(c,w,x,cy,u,age);
    iceBloom(c,x,u,age);
  }
  glowSticks(c,t,d,chain,age,reduced);
  if(first) wings(c,x,cy,u,age);
  for(let i=0;i<8;i++) {
    const p=wrap(i/8+t*1.4,1),d=p*u*1.5;
    const h=sin(p*5+t*3+i)*u*.14;
    if(i%3) box(c,'#a8feff',x-d,y-h,2,2);
    else glint(c,x-d,y-h,2,'#e5ffff');
  }
  if(chain>15 && !reduced && age<.31) {
    const p=age/.31,rad=u*.36*ease(p*2.7);
    c.save();c.globalAlpha=.75*(1-ease((p-.45)/.55));
    for(let i=0;i<6;i++) {
      const a=i*PI/3+p*.34;
      glint(c,x+rad*cos(a),y+rad*sin(a),2,'#baeeff');
    }
    c.restore();
  }
}

// Two distinct bearings per grab. Use saved cosmetic values for deterministic
// variation: don't consume the race PRNG or look up a target on the course.
function twinGuns(c,x,y,u,b,age) {
  if(age>=.55) return;
  const w=c.canvas.width,r=rand((b.grabs*23+b.trick)*947),p=age/.55;
  c.save();
  c.globalAlpha=1-ease((p-.76)/.24);
  for(let i=0;i<2;i++) {
    const t=(p-.16*i)/.8;
    const dx=i===0?(w-x)*(.6+r()*.35):x*(r()*.58-.90);
    const dy=i===0?90+r()*95-y:44+r()*48-y;
    if(t<0 || t>1) continue;
    const px=k=>x+dx*k,py=k=>y+dy*k-40*k*(1-k);
    const q=t/.58;
    if(q<1.28) {
      for(let j=0;j<5;j++) {
        const a=q-j*.06;
        if(a<0 || a>1) continue;
        line(c,['#fff7b1','#ffab4d','#fa5036','#f2594480','#eb715a51'][j],
             px(a),py(a),px(max(0,a-.06)),py(max(0,a-.06)),j<2?2:1);
      }
      if(q<1) {
        glow(c,px(q),py(q),7,'#ff6f33');box(c,'#fffde3',px(q)-1,py(q)-1,4,3);
      }
    }
    if(q>=1) {
      const v=(t-.58)/.42;
      const rad=min(15,u*.34)*(.3+.7*ease(v*1.8));
      const tx=px(1),ty=py(1);
      c.save();c.globalAlpha*=1-ease((v-.45)/.55);
      glow(c,tx,ty,rad*1.5,'#ff6736');
      for(let j=0;j<10;j++) {
        const a=j*PI/5+i,d=rad*(1-.3*(j%2));
        const ax=d*cos(a),ay=d*sin(a);
        line(c,j%2?'#ff793d':'#fff196',tx+ax*v,ty+ay*v,tx+ax,ty+ay,2);
      }
      glint(c,tx,ty,round(5*(1-v)),'#fff8b7');
      c.restore();
    }
  }
  c.restore();
}

// One small pixel flipbook shared by all the impacts. Animate the hot core
// first, then vent smoke through the gaps as the rim breaks into embers.
const detonation=[];
function blastFrame(frame) {
  if(detonation[frame]) return detonation[frame];
  const c=sheet(96,96),t=frame/22,r=rand(193);
  const swell=1-(1-min(1,t*3))**3,spread=5+16*swell+6*t;
  const disc=(color,x,y,d)=>{
    const rad=round(d);
    if(rad<1) return;
    for(let j=-rad;j<=rad;j++) {
      const half=round(sqrt(rad*rad-j*j));
      box(c,color,x-half,y+j,2*half+1);
    }
  };
  const cloud=[];
  for(let i=0;i<9;i++) {
    const a=(i+r()*.4)*PI*2/9,dist=spread*(.62+r()*.28);
    cloud.push([48+dist*cos(a),50+dist*sin(a)-13*t*t,(.6+r()*.4)*(5+14*swell-8*t*t)]);
  }
  // Paint each contour across all lobes before the next colour.
  for(const [color,inset,dy] of [['#292039',0,1],['#57283d',2,-1],['#a84037',4+12*t*t,-2],
      ['#ff6123',5+8*t,-1],['#ffb52e',7+9*t,1],['#fff58c',9+11*t,2]]) {
    for(const [x,y,d] of cloud) disc(color,x,y,d-inset);
  }
  const heat=1-ease((t-.18)/.58);
  const radius=(10+16*swell)*heat;
  disc('#ff7922',48,50,radius);
  disc('#ffda40',48,50,radius*.89);
  disc('#ffffbc',48,50,radius*.7);
  if(t<.32) {
    const reach=round(44-55*t);
    box(c,'#fffde0',48-reach,49,reach*2,3);
    box(c,'white',48,50-reach,2,reach*2);
  }
  for(let i=0;i<17;i++) {
    const a=i*2.4,d=(26+17*r())*(.2+.8*swell)+t*3;
    const x=47+d*cos(a),y=47+d*sin(a)*.88-24*t*(1-t);
    line(c,i%3?'#ff7528':'#ffe470',x,y,x-8*heat*cos(a),y-8*heat*sin(a),i%2+1);
    box(c,'#fff7a4',x,y,2,2);
  }
  return detonation[frame]=c.canvas;
}

function bomb(c,x,y,rad,elapsed,full) {
  const flight=full?.17:.09,life=full?.35:.18;
  if(elapsed < -flight || elapsed>=life) return;
  if(elapsed<0) {
    const k=-elapsed/flight,dy=k*(full?y+24:51);
    const px=x+dy*.32,py=y-dy,tail=full?57:22;
    // White nose, orange exhaust, tapering smoke. No whole-screen flash.
    for(let j=0;j<4;j++) {
      const d=tail*j*.25;
      line(c,['#fffacf','#ffad3c','#ff5e2cba','#ffc79659'][j],
        px+d*.32,py-d,px+(d+tail*.25)*.32,py-d-tail*.25,j===0&&full?3:j<2?2:1);
    }
    glow(c,px,py,full?9:5,'#ff692f');
    box(c,'#ffffe4',px,py,full?4:2,full?6:3);
    return;
  }
  const t=elapsed/life;
  c.save();
  c.globalAlpha*=1-ease((t-.48)/.52);
  if(t<.55) glow(c,x,y,rad*1.7*(1-t),'#ff7c29');
  const side=round(rad*2.4),half=round(side/2);
  c.translate(round(x),round(y));
  if(round(x+y)%2) c.scale(-1,1);
  c.drawImage(blastFrame(floor(t*22)),-half,-half,side,side);
  // Fragments fan up from the impact, then arc back down under gravity.
  if(full) for(let i=0;i<6;i++) {
    const speed=rad*(1.4+.23*(i%3)),a=(i+.5)*PI/6;
    const vx=speed*cos(a),vy=-speed*(sin(a)+.54);
    const dx=vx*t,dy=vy*t+1.9*rad*t*t;
    line(c,'#ad3e21',dx,dy,dx-.12*vx,dy-.12*(vy+3.8*rad*t),2);
    box(c,'#ffb039',dx,dy,3,2);box(c,'#fff0a4',dx,dy);
  }
  c.restore();
}

// Staggered salvos sweep the skyline at three depths. Coordinates are in
// stage pixels, not world metres. No gameplay RNG, hitboxes or camera shake.
function airStrike(c,b,age) {
  const full=b.chain===15;
  if(age>=(full?.85:.36)) return;
  const w=c.canvas.width,h=c.canvas.height,r=rand((b.grabs*23+b.trick)*947);
  c.save();
  c.imageSmoothingEnabled=false;
  if(full) {
    const heat=ease(age/.22)*(1-ease((age-.45)/.34));
    c.globalAlpha=heat;
    wash(c,0,top,'#3116315c','#bf34261c','#ff652579');
    wash(c,top,40,'#ff853994','#ffd1763b','#ff7c3a65');
    c.globalAlpha=1;
    for(let row=0;row<3;row++) {
      const count=max(3,ceil(w/(54+15*row)));
      for(let i=0;i<count;i++) {
        const f=(i+.22+.56*r())/count,depth=(row%2?1-f:f);
        const y=52+row*69+r()*(row===2?24:48);
        const radius=(24+row*11)*(.8+r()*.32);
        bomb(c,f*w,y,radius,age-(.11+.114*row+.135*depth+.02*r()),true);
      }
    }
    // The near parapet catches the final wave, leaving the lane clear.
    const n=max(2,ceil(w/132));
    for(let i=0;i<n;i++) {
      bomb(c,(i+.21+r()*.58)*w/n,h+4,43+r()*12,age-(.44+.055*r()),true);
    }
  } else {
    c.globalAlpha=.74;
    bomb(c,w*(.12+.24*r()),75+60*r(),11,age-.09,false);
    bomb(c,w*(.67+.23*r()),113+63*r(),13,age-.17,false);
  }
  c.restore();
}
