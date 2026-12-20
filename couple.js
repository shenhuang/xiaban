// A tiny side-view embrace. One grid square is 1/80 of the running unit.
const ink='#201333',skin='#ffcc99',light='#ffe1b4',shade='#e5856b',cream='#fff6db';
const rose='#f03462',ruby='#a8184a',pink='#ff8b9a',blue='#329cee',deep='#1655a9';
const poses=[];

function pose(frame) {
  const tile=document.createElement('canvas');
  tile.width=70;tile.height=68;
  const c=tile.getContext('2d');
  c.translate(2,2);
  const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  // Fill the centre of each pixel, including diagonal hems and bent elbows.
  function shape(color,...v) {
    c.fillStyle=color;
    const ys=v.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
        const a=v[j+1],b=v[i+1];
        if((a>y)===(b>y))continue;
        cuts.push(Math.round(v[j]+(v[i]-v[j])*(y+.5-a)/(b-a)));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)c.fillRect(cuts[i],y,cuts[i+1]-cuts[i],1);
    }
  }
  const lean=[2,0,-1,-1,-1,-1,-1,-1,-1,-1,0,2][frame];
  const lift=[0,1,3,5,7,8,8,8,7,5,3,1][frame];
  const wind=Math.round(lift/4);
  const chestnut='#62283f',copper='#a64849',shine='#f78c61';
  // Hair flows behind the shoulder and skirt as she leans in.
  shape(ink,42,17,62,17,62,31,65,40-wind,62,45,52,48,40,41);
  shape(chestnut,45,20,60,20,60,31,63,40-wind,60,44,53,46,42,40);
  shape(copper,53,21,59,20,57,31,61,41-wind,57,44,53,40,55,33);
  shape(shine,57,31,58,33,61,40-wind,59,40-wind);

  // His shoes stay planted. Her outside heel kicks up during the kiss.
  shape(ink,14,43,31,43,32,60,35,61,35,65,24,65,22,55,19,60,22,61,22,65,9,65,9,60);
  shape('#434177',15,46,29,45,30,59,25,59,23,50,20,50,17,59,11,59);
  shape('#7777bd',16,47,19,47,14,57,12,57);
  for(const x of [11,25]){
    box(cream,x,60,6,3);box(cream,x,62,9,2);box(blue,x+1,61,4,1);
  }
  box(ink,38,49,8,15);box(skin,40,51,4,10);
  box(ink,34,61,12,4);box(rose,36,62,9,2);box(cream,37,62,2,1);
  const toe=62-lift,foot=52+lift;
  shape(ink,41,50,49,48,51,54,foot+2,toe-4,foot+3,toe+2,48,61);
  shape(skin,44,50,48,50,50,56,foot,toe-2,foot,toe+1,49,59);
  shape(ink,foot-4,toe-2,foot+2,toe-4,foot+5,toe+1,foot-3,toe+3,foot-5,toe+1);
  shape(rose,foot-3,toe-1,foot+1,toe-3,foot+3,toe+1,foot-3,toe+2);
  box(cream,foot-2,toe,2,1);

  // Blue jacket and the flared skirt with a scalloped cream trim.
  shape(ink,16,27,27,27,34,34,33,47,11,48,12,34);
  shape(blue,17,29,26,29,32,34,31,44,13,46,14,35);
  shape(cream,24,29,29,31,32,39,29,42);
  shape(deep,19,29,24,29,28,41,21,34,23,33);
  shape(ink,37,28,48,28,50,37,49,40,57,51,49,55,39,55,29,52,34,41,32,36);
  shape(cream,38,30,46,30,48,40,55,50,48,53,39,53,31,51,36,40);
  shape(rose,38,31,46,31,47,40,54,49,47,51,39,51,32,49,36,40,34,36);
  shape(pink,45,42,47,43,51,49,48,50);
  shape(ruby,39,43,42,42,40,51,36,50);
  box(cream,41,48,2,2);box(cream,34,47,2,2);

  // Her hand on his shoulder, his arm around her waist.
  shape(ink,17,32,20,29,28,30,33,34,41,31,47,35,39,40,31,40,24,35,18,36);
  shape(light,19,32,22,31,27,32,33,35,40,33,43,36,37,38,32,38,24,33,19,34);
  shape(ink,44,29,50,31,51,37,46,40,39,39,38,34);
  shape(pink,44,30,48,32,49,36,45,38,40,37,40,34);
  box(cream,40,35,2,3);
  shape(ink,15,32,22,31,27,39,40,40,44,39,48,41,47,45,40,46,24,45,16,40);
  shape(deep,17,33,21,33,26,40,39,41,39,44,25,44,18,39);
  shape(blue,17,33,21,33,26,40,38,41,37,43,25,42,18,38);
  box('#8fe5ff',18,34,3,2);box(cream,37,41,3,3);
  box(skin,40,41,6,3);box(light,42,40,3,2);

  // Mirrored three-quarter profiles. The lips touch at the middle of the tile.
  function face(her) {
    c.save();
    c.translate(her?66+lean:-lean,her?1:0);
    if(her)c.scale(-1,1);
    const base=her?chestnut:'#30224a',mid=her?copper:'#494079',glint=her?shine:'#8e7cc0';
    shape(ink,3,12,6,6,12,3,18,1,26,4,31,10,30,16,32,20,32,25,28,30,20,31,12,28,6,29,4,23);
    shape(shade,10,14,24,8,28,12,29,17,31,20,30,25,27,29,19,29,11,25);
    shape(light,14,15,25,9,28,12,29,17,31,19,30,24,28,27,23,28,16,26,15,23);
    shape(base,4,13,8,6,17,3,24,5,29,9,29,14,23,11,20,15,16,17,14,23,11,26,7,27,5,22);
    shape(mid,5,15,9,7,17,4,25,6,29,11,22,8,16,11,12,17,8,22);
    shape(glint,7,12,11,7,18,5,21,6,14,8,10,12);
    box(glint,6,14,3,2);box(mid,21,7,4,2);
    if(her){
      shape(ink,3,10,1,7,2,4,7,4,10,7,14,5,15,10,11,14,7,12,4,16,1,14);
      shape(rose,4,9,3,5,7,6,10,9,13,7,13,10,10,12,7,10,3,14,2,13);
      box(cream,6,8,3,3);box(pink,3,6,3,1);
    } else {
      shape(ink,6,10,3,5,11,6,17,1,25,2,30,6,32,4,32,10,28,14,23,11,19,15,17,13);
      shape(base,7,8,15,4,22,3,29,8,31,7,28,12,23,9,17,13);
      shape(mid,13,6,20,3,24,5,20,6,15,10);
      box(glint,19,5,4,1);
    }
    box(shade,10,19,5,5);box(skin,10,19,4,4);box(light,11,19,3,2);
    // Closed eyes, a blush and a little pucker.
    box(base,22,14,5,1);box(base,21,15,2,1);
    box(ink,22,18,5,2);box(ink,21,17,2,2);box(ink,26,17,2,2);
    if(her)box(ink,19,16,3,2);
    box('#ff887e',16,21,6,3);box('#ffb89d',17,21,2,1);
    box(ruby,30,her?21:22,2,2);box(rose,31,her?21:22,1,1);
    c.restore();
  }
  face(false);face(true);
  box(skin,18,31,6,3);box(light,19,31,5,2);
  // A light outer keyline separates the couple from the night skyline.
  c.resetTransform();
  c.globalCompositeOperation='destination-over';
  c.beginPath();c.rect(0,0,70,68);c.rect(27,14,16,26);c.clip('evenodd');
  const ring=document.createElement('canvas');
  ring.width=tile.width;ring.height=tile.height;
  const rc=ring.getContext('2d');
  rc.drawImage(tile,0,0);
  rc.globalCompositeOperation='source-in';rc.fillStyle='#ffe2ce';rc.fillRect(0,0,ring.width,ring.height);
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(ring,dx,dy);
  return tile;
}

function heart(ctx,x,y,k,pale) {
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  for(const [dy,w] of [[-4,3],[-3,5],[-2,5],[-1,5],[0,4],[1,3],[2,2],[3,1],[4,0]]){
    const split=dy===-4;
    ctx.fillStyle=ink;
    if(split){ctx.fillRect(-4,dy,3,1);ctx.fillRect(2,dy,3,1);}
    else ctx.fillRect(-w,dy,2*w+1,1);
    if(dy===4 || split)continue;
    ctx.fillStyle=pale?'#ff7bab':'#ff244f';
    if(dy===-3){ctx.fillRect(-4,dy,3,1);ctx.fillRect(2,dy,3,1);}
    else ctx.fillRect(1-w,dy,2*w-1,1);
  }
  ctx.fillStyle=cream;ctx.fillRect(-3,-2,2,1);
  ctx.restore();
}

export function drawCouple(ctx,x,floorY,unit,t,reduceMotion) {
  const phase=reduceMotion ? .5 : t*.55%1;
  const frame=Math.floor(phase*12),k=unit/80;
  const poseImage=poses[frame]??=pose(frame);
  ctx.save();
  ctx.translate(Math.round(x),Math.round(floorY));
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#1a092c88';ctx.beginPath();ctx.ellipse(0,-k,30*k,3*k,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(poseImage,-35*k,-68*k,70*k,68*k);
  for(let i=0;i<3;i++){
    const p=(phase+i/3)%1;
    ctx.save();
    ctx.globalAlpha*=Math.min(1,p*8,(1-p)*8);
    heart(ctx,Math.round(Math.sin(i*2.2)*17*k*(.55+p)),Math.round((-70-14*p)*k),
      k*((i===0?1:.66)+.25*Math.sin(Math.PI*p)),i===1);
    ctx.restore();
  }
  ctx.restore();
}
