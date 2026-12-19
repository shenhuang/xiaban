// Christmas sailing, in the same 128px cells as ferry.png. Bake the lights
// into its four frames so the hull, flags and water reflections stay in sync.
let sheet;
export function christmasFerry(ferry,reduced) {
  if (sheet) return sheet;
  sheet=document.createElement('canvas');
  sheet.width=ferry.width;
  sheet.height=ferry.height+24;
  const c=sheet.getContext('2d');
  c.drawImage(ferry,0,24);
  for (let i=0;i<4;i++) {
    c.setTransform(1,0,0,1,i*128,24);
    trim(c,reduced?0:i);
  }
  return sheet;
}

const deep='#102043',pine='#00504c',leaf='#008755',mint='#2bd796';
const red='#fc284b',wine='#9b103d',gold='#ffbb32',glow='#fff994',snow='#fffbec';
const bulbs=[red,glow,'#58edff',gold,'#ff81dc'];
function trim(c,frame) {
  function box(color,x,y,w,h) {
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  function light(x,y,n) {
    const on=(n+frame)%4===0;
    box(on?glow:bulbs[n%bulbs.length],x-1,y-1,3,3);
    if (on) {
      box(snow,x-2,y,5,1);
      box(snow,x,y-2,1,5);
    }
  }

  // The aft deck carries a snow-tipped spruce with three stepped branches.
  box(deep,27,9,7,7);
  box(gold,29,9,3,6);
  for (const [y,r] of [[-14,8],[-8,11],[-2,14]]) {
    for (let j=0;j<=r;j++) {
      box(deep,29-j,y+j,3+2*j,3);
      box(j<r/2?mint:leaf,30-j,y+j,1+2*j,2);
      box(pine,30+Math.floor(j*.44),y+j,Math.ceil(j*.56)+1,2);
      if (j%4<2) box(snow,30-j,y+j,3,1);
    }
    for (let j=-r+1;j<r;j+=6) light(30+j,y+r-1-Math.floor(Math.abs(j)/3),j+r);
  }
  // Gold star and white core, kept clear of the roof of the wheelhouse.
  const star=[0,1,1,2,7,6,5,4,3,3,4,4,5];
  for (let pass=0;pass<2;pass++) {
    const d=1-pass;
    star.forEach((r,i)=>box(pass?gold:deep,30-r-d,i-22-d,1+2*(r+d),1+2*d));
  }
  box(pine,29,-11,3,2);
  box(pine,27,-10,7,1);
  box(glow,29,-20,3,8);
  box(glow,26,-18,9,4);
  box(snow,29,-18,3,3);
  // Bulbs arc between the spruce and the mast above the bridge.
  for (let i=0;i<24;i++) {
    const y=-7+Math.round(i*.4+5*Math.sin(i*Math.PI/23));
    box(deep,37+i,y,1,2);
    box(gold,37+i,y,1,1);
    if (i%6===2) light(37+i,y+2,2+(i-2)/6);
  }

  // The second rail alternates fir swags with strings of small bulbs.
  for (let i=0;i<3;i++) {
    const x=18+26*i;
    for (let j=0;j<=26;j++) {
      const y=16+Math.round(4*Math.sin(j*Math.PI/26));
      box(deep,x+j,y,1,5);
      box(pine,x+j,y+1,1,3);
      box(mint,x+j,y+1,1,1);
      if (j%6===1) light(x+j,y+3,i*4+(j-1)/6);
    }
    box(wine,x-2,15,6,5);
    box(red,x-2,15,5,3);
    box(glow,x,16,1,1);
  }

  // Presents tied to the forward deck.
  for (const [x,y,color,tie] of [[99,17,red,glow],[109,21,mint,snow]]) {
    box(deep,x-1,y-1,12,32-y);
    box(color,x,y,10,31-y);
    box(tie,x+4,y,2,31-y);
    box(tie,x,y+2,10,2);
    box(gold,x+1,y-3,3,3);
    box(gold,x+6,y-3,3,3);
    box(snow,x+4,y-1,2,2);
  }
  // A festive red sheer stripe, gold trim and portholes.
  box(wine,7,36,100,5);
  box(red,8,36,103,3);
  box(glow,8,36,103,1);
  box(gold,10,40,94,1);
  for (let x=14;x<106;x+=9) box(snow,x,37,3,2);

  // A large wreath on the facing side, open at the centre.
  for (let i=0;i<24;i++) {
    const x=65+Math.round(8*Math.cos(i*Math.PI/12));
    const y=27+Math.round(8*Math.sin(i*Math.PI/12));
    box(pine,x-3,y-2,6,6);
    box(i%2?leaf:mint,x-2,y-2,4,4);
  }
  for (let i=1;i<=7;i++) {
    const a=i*Math.PI/4;
    const x=65+Math.round(8*Math.sin(a)),y=27-Math.round(8*Math.cos(a));
    light(x,y,i%2?0:1);
  }
  for (const x of [58,66]) {
    box(wine,x,16,7,7);
    box(red,x,16,7,5);
    box('#ffa2a0',x+1,16,4,1);
  }
  box(gold,64,18,3,4);
}
