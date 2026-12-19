// Pixel gym for Power's card. Background equipment is static, while the
// weight arm and foreshortened fist use separate animation controls.
const ink='#130e25';
let scenery;
function gym(width) {
  if (scenery?.width===width) return scenery;
  const scene=document.createElement('canvas');
  scene.width=width;scene.height=160;
  const c=scene.getContext('2d'), w=width/2;
  c.scale(2,2);
  const bar=(color,x,y,a,b)=>{
    c.fillStyle=color;
    c.fillRect(x,y,a,b);
  };
  // Bright window panes behind the darker steel frame.
  bar('#152043',0,0,w,80);
  bar('#365c9a',0,9,w,48);
  bar('#527abc',0,22,w,33);
  bar('#77a6d9',0,37,w,16);
  for (let i=-5;i<w;i+=27) {
    bar('#1d366c',i,8,3,48);bar('#2b4d82',i+3,8,1,48);
    for (let j=0;j<14;j++) bar('#699ed3',i+6+j,36-j,4,1);
    bar('#22355b',i+8,1,3,8);
  }
  bar('#24365e',0,29,w,2);
  bar('#303353',0,51,w,11);bar('#64779a',0,51,w,1);
  bar('#101535',0,60,w,3);
  // Rubber flooring and perspective seams.
  bar('#444279',0,63,w,17);
  for (const y of [63,68,76]) {
    bar('#27294f',0,y,w,1);bar('#555685',0,y+1,w,1);
  }
  for (let x=-32;x<w+32;x+=25) {
    for(let i=0;i<17;i++)bar('#252547',Math.round(x+(x-w/2)*i*.013),63+i,2,1);
  }
  // Ceiling rails and fluorescent strips.
  bar('#0d1432',0,7,w,3);bar('#3b4a7e',0,6,w,1);
  for(let i=5;i<w;i+=34) {
    bar('#0c1731',i-2,4,26,5);bar('#55cfff',i,5,22,3);
    bar('#edffff',i+1,5,20,2);
  }
  // Left squat rack, loaded barbell and low bench.
  for (const x of [10,30]) {
    bar('#111534',x-2,20,6,46);bar('#5279a9',x-1,22,2,41);
    bar('#abc7df',x-1,22,1,41);
    for(let y=24;y<59;y+=6)bar('#151c40',x-1,y,2,2);
    bar('#111534',x-4,64,10,3);
  }
  bar('#101535',8,19,26,4);bar('#879bc3',9,19,23,1);
  bar('#161738',0,45,41,5);bar('#e7e2db',0,46,41,2);
  for (const sign of [-1,1]) {
    const x=20+sign*14;
    bar('#110e29',x-4,40,9,15);bar('#110e29',x-2,37,5,21);
    bar('#b83640',x-1,39,3,17);bar('#ff874e',x-1,39,2,14);
    bar('#ffc76d',x-1,40,2,3);
    bar('#f4c36e',x+sign*3,42,1,11);
  }
  bar('#0d1131',5,61,4,10);bar('#0d1131',25,61,4,10);
  bar('#0d1131',2,58,29,6);bar('#97518a',3,59,27,2);
  bar('#ee7d85',4,59,25,1);
  // Kettlebell in front of the bench.
  bar(ink,2,74,17,2);
  bar(ink,6,55,9,3);bar(ink,4,57,3,8);bar(ink,14,57,3,8);
  bar('#adccff',6,56,9,1);bar('#7f96f6',5,58,1,5);
  bar(ink,3,66,15,6);bar(ink,4,64,13,9);bar(ink,6,62,9,13);
  bar('#43478c',5,66,11,6);bar('#43478c',7,64,7,10);
  bar('#707cec',6,66,8,5);bar('#707cec',7,64,6,5);
  bar('#d8daff',7,65,3,2);bar('#9cc4ff',6,67,2,2);
  // Heavy bag, hanging from twin steel chains.
  const bx=Math.round(w-11);
  bar('#1b1c38',bx-2,0,5,12);bar('#7e9dbe',bx-1,1,2,10);
  for(let i=0;i<11;i++){
    for(const sign of [-1,1]) {
      const x=bx+sign*Math.round(i*.59);
      bar('#191632',x-1,10+i,3,1);
      if(i%3)bar('#b9c7da',x,10+i,1,1);
    }
  }
  bar('#1a1026',bx-6,18,13,38);bar('#1a1026',bx-8,20,17,34);
  bar('#901537',bx-6,21,13,32);bar('#ed3655',bx-5,22,8,30);
  bar('#ff816a',bx-4,24,2,24);
  bar('#ffad85',bx-4,29,1,10);
  bar('#81122f',bx+4,29,1,17);
  for(const y of [23,47]){
    bar('#6f173b',bx-6,y,13,5);bar('#fff2c8',bx-6,y+1,10,3);
    bar('#ca8191',bx+4,y+1,3,3);
  }
  scenery=scene;
  return scene;
}

function polygon(c,color,...points) {
  c.fillStyle=color;c.beginPath();
  for (let i=0;i<points.length;i+=2) c.lineTo(Math.round(points[i]),Math.round(points[i+1]));
  c.closePath();c.fill();
}
function glint(c,x,y,r) {
  c.fillStyle='#fffec1';
  c.fillRect(x-r,y-1,2*r+1,2);c.fillRect(x-1,y-r,2,2*r+1);
  c.fillStyle='white';c.fillRect(x-2,y-2,4,4);
}
function fist(c,x,y,reach) {
  const p=(...pts)=>polygon(c,...pts);
  const light='#ffbb6c',skin='#e98b4c',shadow='#963634';
  // The foreshortened forearm runs up from the bent elbow to the knuckles.
  const back=reach*7;
  p(ink,116,64,124,67,126,74,123,80,x,82+back,x-3,y-9-back);
  p(shadow,116,66,123,69,124,74,121,78,x,80+back,x,y-7-back);
  p(skin,115,67,121,69,122,73,117,76,x,76,x,y-6-back);
  p(light,116,68,119,69,120,71,x,72-back,x,y-5-back);
  // The thumb folds over the lower edge of the four fingers.
  c.save();c.translate(x,y);
  const k=.4+reach*(.9+reach*.75);
  c.scale(k,k);
  c.rotate((1-reach)*.22);
  p(ink,-21,-9,-16,-16,-9,-16,-6,-19,1,-19,4,-17,10,-17,13,-15,17,-15,21,-10,21,5,17,12,8,17,-10,17,-18,12,-21,5);
  p(shadow,-19,-8,-15,-14,-9,-14,-6,-17,1,-17,4,-15,10,-15,12,-13,16,-13,19,-9,19,4,16,10,7,15,-9,15,-16,10,-19,4);
  p(skin,-19,-8,-15,-14,-9,-14,-6,-17,1,-17,4,-15,10,-15,12,-13,16,-13,19,-9,19,1,15,4,10,2,4,4,0,2,-5,4,-11,2,-16,4,-19,1);
  for(const [left,top,right] of [[-18,-11,-11],[-9,-14,0],[1,-12,9],[10,-10,17]]) {
    p(light,left,top+3,left+3,top,right-1,top,right,top+6,right-3,0,left+1,-1);
    p('#ffe6a1',left+1,top+3,left+3,top,right-1,top,right-1,top+2,left+4,top+2,left+2,top+5);
    if(right<17)p('#642232',right,top,right+1,top+1,right+2,-1,right,3,right-1,1);
  }
  p('#4d1c2b',-16,3,-11,0,-6,2,4,5,10,3,17,5,14,9,9,11,-4,11,-15,8);
  p(skin,-16,5,-13,3,-6,5,6,7,8,10,5,13,-8,13,-15,9);
  p(light,-14,5,-12,4,6,8,5,11,-8,9);
  c.restore();
}

export function drawGymCard(canvas,art,t,punch=0) {
  const c=canvas.getContext('2d'),w=canvas.width;
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(gym(w),0,0);
  const scale=Math.min(1.44,w/134);
  c.translate(Math.round(w*.5-66*scale),Math.round(155-105*scale));c.scale(scale,scale);
  c.fillStyle='#0c1038bb';c.fillRect(45,99,69,6);c.fillRect(51,97,56,9);
  const actor=art['gym-power'];
  if (actor) {
    const lift=Math.round(5.5+5.5*Math.cos((t-1.8)*4.15));
    c.drawImage(actor,lift%4*272,Math.floor(lift/4)*216,272,216,0,0,136,108);
    if(lift===11) glint(c,92,41,4);
    const x=Math.round(104-39*punch), y=Math.round(76-16*punch*punch);
    if (punch>.36) {
      for(let i=0;i<14;i++) {
        c.save();c.translate(x,y);c.rotate(i*.449);
        polygon(c,i%2?'#fff9a8':'#ffa62d',27*punch,0,44*punch,-3,Math.round((i%3===0?77:60)*punch),0,44*punch,3);
        c.restore();
      }
    }
    fist(c,x,y,punch);
  } else if (art['power-avatar']) c.drawImage(art['power-avatar'],12,2,114,104);
  c.restore();
}
