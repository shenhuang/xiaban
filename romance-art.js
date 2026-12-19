// The panorama, its skyline illuminations and their reflections share the
// original 2160 × 720 coordinates. The choreography runs in viewport space
// above the moving skyline, so every formation also fits on a narrow phone.
const turn=Math.PI*2, {sin,cos,round}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const ink='#341441',ruby='#b81355',rose='#ff386a',pink='#ff98cf',gold='#ffce6f',cream='#fff3ca',ice='#b4f2ff';
function canvas(w,h) {
  const a=document.createElement('canvas');
  a.width=w;a.height=h;
  return a;
}
function rect(c,color,x,y,w,h) {
  c.fillStyle=color;c.fillRect(round(x),round(y),w,h);
}
function dot(c,color,x,y,s) {
  rect(c,color,x-s/2,y-s/2,s,s);
}
function gleam(c,x,y,r,color=cream) {
  const k=Math.max(1,round(r/4));
  rect(c,color,x-k/2,y-r,k,2*r+1);
  rect(c,color,x-r,y-k/2,2*r+1,k);
  dot(c,'#fff',x,y,k*2+1);
}
function glow(c,x,y,r,color,alpha) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  const prev=c.globalAlpha;
  c.globalAlpha=alpha*prev;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  c.globalAlpha=prev;
}
// A pixel heart with domed shoulders. Coordinates refer to its centre.
function heart(c,x,y,s,color) {
  for(let i=0;i<9;i++) {
    const a=i===0?4:i<4?5:8-i;
    if (i<2) {
      rect(c,color,x-a*s,y+(i-4)*s,(a+i-1)*s,s);
      rect(c,color,x+(2-i)*s,y+(i-4)*s,(a+i-1)*s,s);
    } else rect(c,color,x-a*s,y+(i-4)*s,(2*a+1)*s,s);
  }
}
function flower(c,x,y) {
  rect(c,'#17334d',x-6,y,12,4);rect(c,'#22a57e',x-5,y+1,9,2);
  dot(c,ink,x,y,8);dot(c,ruby,x,y,7);
  rect(c,rose,x-3,y-2,7,4);rect(c,'#ffabc1',x-2,y-3,4,2);
  rect(c,'#ffe4cc',x-2,y-2,1,3);rect(c,ruby,x,y-1,2,2);
}
function strand(c,x,y,span,rise,sag,frame) {
  for (let j=0;j<=span;j++) {
    const t=j/span,py=y+round(t*rise+sag*sin(Math.PI*t));
    rect(c,ink,x+j,py,1,3);rect(c,gold,x+j,py,1,1);
    if (j%7!==3) continue;
    const on=(Math.floor(j/7)+frame)%4===0;
    dot(c,rose,x+j,py+3,4);dot(c,on?'#fff':cream,x+j,py+3,on?3:2);
  }
}

let rail,car,ship;
export function roseRail(original) {
  if (rail) return rail;
  rail=canvas(original.width,original.height);
  const c=rail.getContext('2d');
  c.drawImage(original,0,0);
  // Extend a repeat in both directions to join the vines at the tile seam.
  for (const x of [-71,25,121]) {
    strand(c,x,6,96,0,9,0);
    for(const dx of [-6,5])flower(c,x+dx,9);
    flower(c,x,5);
  }
  return rail;
}
export function roseCar(original) {
  if (car) return car;
  car=canvas(original.width,original.height);
  const c=car.getContext('2d');
  c.drawImage(original,0,0);
  for (let i=0;i<4;i++) {
    c.setTransform(1,0,0,1,i*car.width/4,0);
    strand(c,6,30,45,-4,1,i);
    for (const [x,y] of [[17,27],[25,27],[32,26],[23,22],[110,18],[121,18],[115,14],[127,21]]) flower(c,x,y);
    heart(c,73,36,1,cream);
  }
  return car;
}
export function roseFerry(original,qixi,still) {
  if (ship && ship.qixi===qixi) return ship;
  ship=canvas(original.width,original.height+24);
  ship.qixi=qixi;
  const c=ship.getContext('2d');
  c.drawImage(original,0,24);
  for (let i=0;i<4;i++) {
    const j=still?0:i;
    c.setTransform(1,0,0,1,i*128,24);
    rect(c,ruby,7,36,103,5);rect(c,pink,8,36,103,2);rect(c,gold,10,40,94,1);
    for (let k=0;k<10;k++)rect(c,cream,14+k*9,37,4,2);
    for (const x of [17,44,71]) {
      strand(c,x,16,27,0,4,j);flower(c,x,17);
    }
    flower(c,97,17);flower(c,105,25);flower(c,113,26);
    if (qixi) {
      // A lantern canopy with upturned corners and a double gold ridge.
      for(let x=15;x<99;x++) {
        const a=Math.abs(x-57)/42;
        const y=round(-10+9*a-7*a**6);
        rect(c,ink,x,y,1,6);rect(c,x%4===0?'#ff794c':ruby,x,y+1,1,4);
        rect(c,gold,x,y+4,1,1);
      }
      for (const x of [19,36,57,78,95]) {
        rect(c,ruby,x-1,-2,3,17);
        dot(c,ink,x,5,11);dot(c,rose,x,5,9);
        rect(c,cream,x-2,1,4,7);rect(c,gold,x-2,11,4,2);
      }
      gleam(c,57,-12,4);
    } else {
      rect(c,ink,30,-1,4,16);rect(c,gold,31,-1,2,16);
      strand(c,35,-5,33,7,6,j);
      glow(c,32,-6,21,rose,.68);
      heart(c,31,-4,3,ink);heart(c,31,-6,3,rose);
      heart(c,32,-6,2,cream);heart(c,32,-6,1,ruby);
      gleam(c,j<2?21:40,j<2?-14:-13,j%2?3:4);
    }
  }
  return ship;
}

// Tint only the local copy used by this map. The normal Shanghai route and
// character portraits can share the decoded Lujiazui image unchanged.
let panorama;
const signs=[[142,384,2],[825,357,3],[1131,309,2],[1382,158,3],[1725,362,3]];
export function romanticSkyline(source,qixi) {
  if (panorama && panorama.qixi===qixi) return panorama;
  panorama=canvas(source.width,source.height);
  panorama.qixi=qixi;
  const c=panorama.getContext('2d');
  c.drawImage(source,0,0);
  const tint=c.createLinearGradient(0,0,0,720);
  const palette=qixi?['#272579','#685cd5','#6065e7','#f794d6','#624fe3','#262276']:
    ['#34247d','#9739ab','#fc429b','#ffac72','#ef409b','#502791'];
  [0,145,330,476,549,720].forEach((y,i)=>tint.addColorStop(y/720,palette[i]));
  c.globalCompositeOperation='color';
  c.globalAlpha=qixi?.47:.60;c.fillStyle=tint;c.fillRect(0,0,panorama.width,720);
  c.globalCompositeOperation='screen';c.globalAlpha=qixi?.13:.17;
  c.fillRect(0,0,panorama.width,720);
  c.globalAlpha=1;
  c.globalCompositeOperation='source-over';
  for (const [x,y,s] of signs) {
    glow(c,x,y,10*s,'#ff2862',.85);
    heart(c,x,y,s,ruby);heart(c,x,y-s,s,cream);
    heart(c,x,y-s,s-1,rose);
  }
  return panorama;
}
function shimmer(c,x,y,w,t,color) {
  const a=c.globalAlpha;
  for (let i=0;i<24;i++) {
    const wave=sin(i*4.1+t*3);
    c.globalAlpha=a*(1-i/26)*(.45+.27*wave);
    rect(c,i%5===1?cream:color,x+w*(.39*sin(i*25.7+t)+.08*wave)-w*.21,y+i*6,w*(.16+.37*((i*19)%13)/13),1+i%3);
  }
  c.globalAlpha=a;
}
export function romanticLights(c,offset,scale,w,h,t,{crush},still) {
  c.save();c.translate(-offset*scale,0);c.scale(scale,h/720);
  const first=offset, last=first+w/scale;
  c.globalCompositeOperation='lighter';
  for(const [x,y,s] of signs) {
    if (x<first-50 || x>last+50) continue;
    const a=.5+.5*sin(t*2+x);
    glow(c,x,y,s*10,rose,.16+.17*a);
    if(a>.7)gleam(c,x+s*4,y-4*s,round(a*4));
    shimmer(c,x,500,36,t,pink);
  }
  // A wave of rose-coloured lights runs block by block during Sophia's
  // three beats of slowing down and lingers through the thought bubble.
  if (crush && crush.phase!=='waiting') {
    const dreaming=crush.phase==='thinking', u=still?1.3:crush.elapsed;
    for(let x=round(first/72)*72;x<=last+72;x+=72) {
      const v=(x-first)*scale/w;
      const a=dreaming ? 1-ease((u-2.54)*2.2) : ease(u-v*1.7)*(.52+.37*sin(turn*(u-v)));
      c.globalAlpha=clamp(a);
      glow(c,x,388,122,rose,.50);
      shimmer(c,x,499,75,t,rose);
      for(let i=0;i<6;i++) {
        const y=327+(i*13+x*11)%123;
        rect(c,pink,x+i*9-24,y,3,8);
      }
    }
  }
  c.restore();
}

let envelope;
function balloon(c,x,y,k,t) {
  if (!envelope) {
    envelope=canvas(60,70);
    const b=envelope.getContext('2d');
    b.translate(30,0);
    // Forty horizontal gores define the heart-shaped envelope. The central
    // fold and both highlights narrow into the brass collar above the basket.
    for(let y=0;y<=40;y++) {
      const top=y<12;
      const side=top?round(Math.sqrt(144-(12-y)**2)):12;
      const r=y<19?13+side:round(25-21*((y-19)/21)**1.21);
      const inner=top?13-side:0;
      for (const d of [-1,1]) {
        const strip=(a,z,color)=>rect(b,color,d>0?a:-z,y,z-a+1,1);
        strip(Math.max(0,inner-1),r+1,ink);
        if (!y) continue;
        strip(inner,r,ruby);
        strip(inner+(top?1:0),r-2,'#fd3869');
        const fold=round(r*.65);
        if (fold>=inner) {
          strip(fold-1,fold+1,'#ec2265');
          if(d<0 && y<28) strip(fold+2,Math.min(r-2,fold+4),'#fe7595');
        }
        if(!top)strip(0,round(r*.23),d<0?'#ff7191':'#ff4676');
      }
    }
    for(let j=-22;j<=22;j++) {
      const y=round(21+4*cos(j*Math.PI/11));
      rect(b,cream,j,y,1,2);
      if(j%11===0)dot(b,gold,j,y+1,3);
    }
    rect(b,pink,-18,5,7,2);rect(b,pink,-20,7,6,3);rect(b,cream,-17,6,4,2);
    rect(b,cream,11,4,5,1);rect(b,cream,-22,10,2,3);
    heart(b,0,16,1,cream);
    rect(b,ink,-6,40,13,5);rect(b,gold,-5,41,11,2);
    for (const d of [-1,1]) {
      for(let y=0;y<29;y++)rect(b,ink,d*round(8+(29-y)*.34),y+29,1,1);
      rect(b,ink,d*3-3,51,6,9);
      rect(b,ink,d*3-2,49,4,2);rect(b,'#ffd293',d*3-2,53,4,3);
      rect(b,d>0?pink:ice,d*3-2,56,4,3);
    }
    rect(b,ink,-9,58,18,5);rect(b,ink,-7,63,14,5);
    rect(b,gold,-8,59,16,2);rect(b,'#d56749',-6,62,12,4);
    for(let i=-4;i<=4;i+=4)rect(b,gold,i,62,1,4);
  }
  const bob=round(3*sin(t*1.41));
  c.save();c.translate(round(x),round(y));c.scale(k,k);
  glow(c,0,bob+20,40,pink,.18);
  c.drawImage(envelope,-30,bob);
  if(sin(t*2)>.25)gleam(c,-16,bob+8,3);
  c.restore();
}
function magpie(c,x,y,k,t,dir) {
  c.save();c.translate(round(x),round(y));c.scale(k*dir,k);
  const n=round(6*sin(t*10));
  // Fan tail, blue-green flight feathers, white belly and black cap.
  rect(c,ink,-7,-2,14,5);rect(c,'#1b2775',-12,-3,7,3);
  rect(c,ink,-15,-4,6,2);rect(c,ice,-13,-3,4,1);
  rect(c,cream,-3,1,8,2);rect(c,ink,4,-5,5,6);
  rect(c,gold,9,-2,3,2);dot(c,cream,7,-3,1);
  for(let j=0;j<9;j++) {
    const d=round(n*j/7);
    rect(c,ink,-j,d-3,2,5-j%2);
    rect(c,j<4?ice:'#6b93fc',-j,d-2,2,2);
  }
  c.restore();
}
function cupid(c,x,y,k,t,age) {
  c.save();c.translate(round(x),round(y));c.scale(k,k);
  const wing=round(4*sin(t*13));
  for(let i=0;i<5;i++) {
    const z=-17+2*i,v=6-i*2+wing;
    rect(c,'#8862c4',z,v-6,13-i,5);rect(c,cream,z,v-6,13-i,3);
  }
  rect(c,'#ffca9e',-13,8,10,3);rect(c,'#ffca9e',-14,6,3,4);
  rect(c,pink,-10,4,12,6);rect(c,cream,-7,2,10,4);
  rect(c,'#ffca9e',-1,3,11,2);
  dot(c,ink,1,-2,13);dot(c,'#ffd5af',2,-1,10);
  for (const [x,y] of [[-6,-4],[-5,-7],[-1,-9],[3,-8],[6,-6],[-6,0]]) {
    dot(c,'#d67539',x,y,6);dot(c,gold,x,y-1,5);dot(c,cream,x-1,y-2,2);
  }
  rect(c,ink,4,-3,2,3);rect(c,'#ff8173',1,0,3,2);
  rect(c,cream,0,-15,10,1);rect(c,gold,-2,-14,14,1);
  for(let j=-8;j<=8;j++) {
    rect(c,gold,10+round(4*cos(j*Math.PI/16)),j+3,2,1);
    rect(c,cream,10,j+3,1,1);
  }
  const arrow=age*age*34;
  rect(c,gold,6+arrow,2,18,2);heart(c,24+arrow,3,1,rose);dot(c,cream,22+arrow,1,2);
  c.restore();
}
// A sparse diagonal Milky Way with deterministic star clusters.
function milkyWay(c,w,h,t) {
  const y=h*.23, k=Math.min(h/390,w/380);
  c.save();
  c.translate(w*.5,y);c.scale(w,h);c.transform(1,-.19,0,1,0,0);
  const band=c.createLinearGradient(0,-.20,0,.20);
  band.addColorStop(0,'#4049ff00');band.addColorStop(.4,'#b18cff45');
  band.addColorStop(.53,'#ffd8f54d');band.addColorStop(1,'#6f84ff00');
  c.fillStyle=band;c.fillRect(-.5,-.2,1,.4);
  c.restore();
  for(let i=0;i<166;i++) {
    const u=((i*127)%167)/167;
    const x=u*w,dy=(.5-u)*.19+sin(i*64.6)*cos(i*12.5)*.11;
    if(i%23===0)gleam(c,x,y+h*dy,2+sin(i+t*2),ice);
    else dot(c,i%3?ice:cream,x,y+h*dy,k*(i%5?.94:1.8));
  }
}
function passing(c,w,h,t,qixi) {
  const k=Math.min(w/373,h/420);
  if (qixi) {
    milkyWay(c,w,h,t);
    for(let i=0;i<2;i++) {
      const x=(w+100)*((t/13+.25-.07*i)%1)-50;
      magpie(c,x,h*(.255-.06*i+.045*sin(i+t*.9)),1.55*k,t+.18*i,1);
    }
  } else {
    const a=(t/36+.64)%1;
    balloon(c,a*(w+92*k)-46*k,h*(.31-a*.23+.028*cos(t*.36)),1.25*k,t);
    const age=(t+6)%28-9;
    if (age>=0 && age<=8) {
      cupid(c,(w+96*k)*age/8-48*k,h*(.21+.046*sin(t*1.7)),1.65*k,t,Math.max(0,age-2.75));
    }
  }
  const n=Math.min(40,round(w/21));
  for (let i=0;i<n;i++) {
    const v=(i*.391+t*(.046+i%3*.023))%1;
    const x=(w+48)*((i*.756+.2+t*.027)%1)+12*sin(i*7+v*19)-24;
    const y=round(h*v*.91)-4;
    const p=round(k*(1.5+i%4*.7))||1;
    if (qixi) gleam(c,x,y,p,ice);
    else {
      const j=sin(t*2.4+i);
      rect(c,'#ff557f',x,y,p+1,p);
      rect(c,i%3?pink:'#ffdacb',x+j*p,y-p,p*1.1,p*1.5);
      rect(c,pink,x+j*p*1.65,y-p*1.37,p,p);
      if(p>=3)rect(c,'#ffe0dd',x+j*p,y-1,p*.55,p*.55);
    }
  }
}

// Normalized outline, with equal-time samples redistributed away from the
// two cusps. Keep drone and spark counts independent of the device's DPR.
const contour=Array.from({length:84},(_,i)=>{
  const a=i*turn/84+.22*sin(i*turn/42);
  return [sin(a)**3,(2-13*cos(a)+5*cos(2*a)+2*cos(3*a)+cos(4*a))/16];
});
function fountain(c,cx,cy,r,color,t) {
  if (t<0 || t>3) return;
  if (t<.48) {
    const q=1-t/.48;
    for (let i=0;i<14;i++) {
      const u=q+i*.016;
      dot(c,i>3?color:cream,cx+30*sin(u),cy+210*u**1.45,5-i*.27);
    }
    return;
  }
  const s=t-.48, reach=1-Math.exp(-s*4.1);
  glow(c,cx,cy,r*1.5,color,.44*(1-s/2.6));
  glow(c,cx,cy,34,color,.74*Math.exp(-s*6));
  const alpha=c.globalAlpha;
  c.save();
  for (let i=0;i<contour.length;i++) {
    const [dx,dy]=contour[i];
    const a=sin(i*23.8);
    c.globalAlpha=alpha*ease((2.45+.22*a-s)*1.2);
    // Short outward comet tails burn out before the heart falls away.
    if (i%3===0) {
      const d=r*(1.13+.19*a),l=d*reach;
      const start=d*(1-Math.exp(-Math.max(0,s-.22)*3.4));
      const height=s*s*(14+a*6);
      c.strokeStyle=color;c.lineWidth=1.25;
      c.beginPath();c.moveTo(cx+dx*start,cy+dy*start+height*.73);
      c.lineTo(cx+dx*l,cy+dy*l+height);c.stroke();
      dot(c,i%2?gold:'#fff',cx+dx*l,cy+dy*l+height,1.9);
    }
    const d=r*(1+a*.02);
    if(i%2===0)dot(c,color+'49',cx+d*reach*dx,cy+d*reach*dy+s*s*(5+a*3),8);
    for (let j=0;j<4;j++) {
      const u=Math.max(0,s-j*.05),p=j===0?reach:1-Math.exp(-u*4.1);
      const x=cx+d*p*dx,y=cy+d*p*dy+u*u*(5+a*3);
      dot(c,j===0&&i%4?cream:color,x,y,3.6-j*.7);
    }
    const mid=reach*d*(.58+.17*sin(i*13));
    if(i%2===0)dot(c,i%3?gold:pink,cx+mid*dx,cy+mid*dy+s*s*6,1.8);
    if(i%9===0)gleam(c,cx+d*reach*dx,cy+d*reach*dy+s*s*6,2.5+sin(t*8+i*1.2));
  }
  c.restore();
}
const numerals={
  0:['01110','11011','11011','11011','11011','11011','01110'],
  1:['00110','01110','00110','00110','00110','00110','01111'],
  2:['11110','00011','00011','01110','11000','11000','11111'],
  3:['11110','00011','00011','01110','00011','00011','11110'],
  4:['11011','11011','11011','11111','00011','00011','00011'],
  5:['11111','11000','11000','11110','00011','00011','11110']
};
function digit(c,n,x,y,p,bulb) {
  const map=numerals[n];
  for (let j=0;j<7;j++)for (let i=0;i<5;i++) {
    if (map[j][i]==='1')bulb(c,x+(i-2)*p,y+(j-3)*p);
  }
}
function towers(c,t,base) {
  for(let i=0;i<3;i++) {
    const x=(i-1)*100,y=i===1?-14:0;
    const a=ease((t-i*.27)*1.6);
    if(!a)continue;
    c.save();c.globalAlpha*=a;
    const peak=y-67;
    const beam=c.createLinearGradient(0,peak-60,0,peak);
    beam.addColorStop(0,'#ff82d100');beam.addColorStop(1,'#ffd7a6a8');
    for(const j of [-1,1]) {
      const dx=j*42*sin(t*2+.8*i);
      c.beginPath();c.moveTo(x+j*27,peak);
      c.lineTo(x+dx-30,peak-73);c.lineTo(x+dx+30,peak-73);
      c.fillStyle=beam;c.fill();
    }
    const fade=c.createLinearGradient(0,peak,0,base);
    fade.addColorStop(0,'#391451');fade.addColorStop(.74,'#35175bf0');fade.addColorStop(1,'#66174b00');
    rect(c,fade,x-47,peak,94,base-peak);
    rect(c,cream,x-46,peak,92,2);rect(c,pink,x-40,peak-5,80,4);
    rect(c,'#7e3972',x-33,peak-11,66,6);rect(c,gold,x-32,peak-11,64,2);
    for(const edge of [x-47,x+44]) {
      rect(c,pink,edge,peak,3,131);rect(c,'#b857bf',edge+1,peak+131,1,18);
    }
    for(let j=0;peak+12+j*9<base-12;j++) {
      for(let k=0;k<9;k++) {
        const v=sin(j*2+k*5+t*2),lower=j>13;
        dot(c,lower?(v>.32?'#ffda8da6':'#9681ff68'):v>.47?'#ffd09c4f':'#7749a855',
          x+(k-4)*9,peak+12+j*9,lower?4:5);
      }
    }
    glow(c,x,y,80,rose,.64);
    digit(c,[5,2,0][i],x,y,14,(c,xx,yy)=>{
      dot(c,rose,xx,yy,14);
      dot(c,(sin(t*4+yy*.05)>.37?'#fff':cream),xx,yy,11);
      dot(c,'#fff7ba',xx+2,yy+2,2);
    });
    gleam(c,x-40+80*((t*.37+i*.4)%1),peak,6);
    c.restore();
  }
}
// Two small silhouettes walk in from opposite sides of the bridge.
function lovers(c,x,y,dir,skirt,t) {
  c.save();c.translate(x,y);c.scale(dir,1);
  const robe=skirt?'#d94782':'#40397b',silk=skirt?pink:ice;
  const step=x<24&&x>-24?0:round(2*sin(14*t));
  for(const side of [-1,1])rect(c,ink,side*4-2+step*side,-9,4,9);
  rect(c,ink,-7,-39,14,14);rect(c,ink,-6,-42,10,8);
  rect(c,'#ffcca6',0,-36,7,9);dot(c,ink,4,-33,2);
  if(skirt) {
    dot(c,ink,-7,-41,8);dot(c,gold,-10,-42,3);
    rect(c,ink,-10,-35,6,18);
    for(let j=0;j<6;j++)rect(c,robe,-9-j,-16+j*2,17+j*2,3);
    rect(c,silk,-13,-5,25,2);
  } else {
    rect(c,ink,-7,-46,10,6);rect(c,gold,-5,-43,9,2);
    rect(c,robe,-7,-17,14,12);
  }
  rect(c,robe,-7,-27,14,13);rect(c,silk,-7,-18,13,2);
  rect(c,silk,1,-25,5,3);rect(c,robe,2,-23,9,5);
  rect(c,'#ffcca6',10,-23,5,3);
  c.restore();
}
function bridge(c,t) {
  const arrival=ease((t-.26)/2.39),a=clamp(t/.9);
  glow(c,0,-40,103,ice,.38);
  // The lovers' meeting point is silhouetted against a rising full moon.
  const cy=-36+47*(1-a);
  for(let y=-45;y<=45;y++) {
    const half=round(Math.sqrt(45.4**2-y*y));
    rect(c,y<-28?'#fffef2':cream,-half,cy+y,half*2,1);
  }
  for (let i=0;i<27;i++) {
    const u=(i-13)/13;
    const v=ease((t-Math.abs(1-Math.abs(u))*.82)/1.25);
    const side=i<13?-1:1;
    const x=155*u+(1-v)*side*91;
    const y=15+53*u*u-(1-v)*(35+31*sin(i*2));
    magpie(c,x,y,(i%2?.79:.91),t+i*.4,-side);
  }
  for(let x=-169;x<=169;x+=2) {
    const u=x/169;
    if (Math.abs(u)<1-ease((t-.27)/1.63))continue;
    const y=5+59*u*u;
    rect(c,'#8eabff',x,y-5,2,6);rect(c,cream,x,y-4,2,2);
    if (x%12===1 || x%12===-1)gleam(c,x,y+1,3);
    dot(c,x%3===0?pink:ice,x,y+25+sin(t*2+u*8)*4,2);
  }
  for(const side of [-1,1]) {
    const x=side*(13+123*(1-arrival));
    const y=59*(x/169)**2;
    lovers(c,x,y,-side,side===1,t);
  }
  if(arrival>.88) {
    heart(c,0,-61,2,rose);
    gleam(c,8,-69,4);
  }
}
function droneForm(c,t) {
  // Fly from dispersed low launch positions into interlocking rose and
  // gold hearts. The numeral LEDs join in a second wave.
  let i=0;
  function light(x,y,color,delay) {
    ++i;
    const p=ease((t-delay-.36*sin(i*3))/1.25);
    const xx=x+(1-p)*(166*sin(i*27)-x);
    const yy=y+(1-p)*(87+41*cos(i*17)-y);
    const d=3.6+.55*cos(i*16+t*4);
    dot(c,color,xx,yy,d+1.5);
    dot(c,cream,xx,yy,d-.5);
    if(i%17===0 && sin(i*13+t*4)>.74)gleam(c,xx,yy,5);
  }
  for(const dir of [-1,1]) {
    glow(c,48*dir,-30,81,dir<0?rose:gold,.33);
    for(const [x,y] of contour)light(dir*48+x*67,y*48-41,dir<0?'#ff499b':gold,0);
  }
  for(let j=0;j<4;j++)digit(c,[1,3,1,4][j],(j-1.5)*58,58,8,(c,x,y)=>light(x,y,ice,.53));
}
function stage(c,w,h,t,show,poster) {
  // The shared poster reserves the upper left for its title.
  const centreX=w*(poster?.727:.5);
  const k=Math.min(w/382,h/547);
  const centre=h*(w>h*1.5?.395:.345);
  const tint=c.createLinearGradient(0,0,0,h*.77);
  tint.addColorStop(0,'#1208355a');tint.addColorStop(.39,'#150938cc');
  tint.addColorStop(.78,'#20093e6b');tint.addColorStop(1,'#33134b00');
  c.fillStyle=tint;c.fillRect(0,0,w,h*.77);
  if(show===7700)milkyWay(c,w,h,t);
  c.save();c.translate(centreX,centre);c.scale(k,k);
  if (show===2140) {
    fountain(c,-94,8,70,rose,t);
    fountain(c,95,6,68,gold,t-.61);
    fountain(c,0,-15,88,'#ff56b5',t-1.64);
  }
  if (show===5200)towers(c,t,(h*.684-centre)/k);
  if (show===7700)bridge(c,t);
  if (show===13140)droneForm(c,t);
  c.restore();
  c.save();c.translate(centreX,h*.687);c.scale(k,h/720);
  for(let x=-130;x<=130;x+=65)shimmer(c,x,4,64,t,show===7700?ice:pink);
  c.restore();
}
function heartbeat(c,w,h,crush,still) {
  const t=still?1.38:crush.elapsed;
  const k=Math.min(w/365,h/563);
  const x=w*.55,y=h*.38;
  const p=1+.054*cos(t*turn*1.5);
  c.save();c.globalAlpha*=clamp(9*(3-t));
  c.translate(x,y);c.scale(k*p,k*p);
  glow(c,0,0,130,rose,.63);
  for (let i=0;i<contour.length;i++) {
    const [u,v]=contour[i];
    const f=ease((t-.2*Math.abs(u))/.65);
    const px=89*u, py=73*v*f+(1-f)*120;
    dot(c,rose,px,py,8);dot(c,cream,px,py,4);
    if(i%8===0)gleam(c,px,py,4);
  }
  c.restore();
  if(t>2.09) {
    const u=ease((t-2.09)/.9),xx=x+(w*.09-x)*u,yy=y+(.06*h-y)*u;
    glow(c,xx,yy,31*k,pink,.67);gleam(c,xx,yy,10*k);
  }
}
export function romanticSky(c,w,h,time,{show,elapsed=0,qixi,crush,poster},still) {
  c.save();c.imageSmoothingEnabled=false;
  const t=still?2.65:elapsed;
  const fade=show?ease(t/.42)*ease((4.8-t)/.4):0;
  if (fade<1) {
    c.globalAlpha=1-fade;
    passing(c,w,h,time,qixi);
    if (crush?.phase==='thinking')heartbeat(c,w,h,crush,still);
  }
  if (fade>0) {
    c.save();c.globalAlpha=fade;
    stage(c,w,h,t,show,poster);
    c.restore();
  }
  c.restore();
}
