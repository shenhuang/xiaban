// Eight left-facing steps on the same 96 × 88 grid as the crawling companion.
// Each leg tracks its own knee, ankle and toe angle. Opposite legs are half a cycle apart.
const steps=[
  [40,66,34,77,.16],[42,69,45,77,0],[51,70,59,76,-.22],[61,65,70,68,-.74],
  [62,67,72,66,-1],[57,70,67,62,-1],[47,66,57,62,-.76],[40,61,42,71,-.24]
];
const swing=[[69,51,79,43],[69,54,78,46],[63,56,52,58],[55,58,43,54],
  [50,56,38,51],[51,57,39,54],[61,58,49,58],[67,55,77,48]];
const bob=[0,2,0,-2,0,2,0,-2];
const ink='#16132e', green='#477436', shade='#1c432a', lime='#8cc45f';
const skin='#eda878',sun='#ffd4a5';
let poses;

function paint(c,i) {
  function line(color,width,x,y,...points) {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.beginPath();
    c.moveTo(x,y);
    for(let j=0;j<points.length;j+=2) c.lineTo(points[j],points[j+1]);
    c.stroke();
  }
  function shape(color,path,outline=0) {
    const p=new Path2D(path);
    if (outline) {
      c.strokeStyle=ink;
      c.lineWidth=outline;
      c.stroke(p);
    }
    c.fillStyle=color;
    c.fill(p);
  }
  const h=bob[i];
  c.lineJoin=c.lineCap='round';
  function leg(front) {
    const [kx,ky,x,y,angle]=steps[front ? i : (i+4)%8], hip=front ? 53 : 45;
    line(ink,14,hip,58+h,kx,ky);
    line(ink,11,kx,ky,x,y);
    line(front?'#343343':'#242234',8,hip,58+h,kx,ky,x,y);
    if (front) line('#59586b',2,hip+2,61+h,kx+2,ky,x+1,y-2);
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    shape('#a9bde0','M4 -3H-3L-5 0L-10 2V5H4Z',4);
    shape(front?'#fff':'#e4ebff','M3 -3H-2L-4 0L-9 2V3H3Z');
    line('#1484a6',1.5,3,3,0,3,-3,1);
    line('#ff982d',2,3,-2,2,0);
    c.restore();
  }
  leg(false);
  leg(true);
  c.translate(0,h);

  // The open hand pivots at the elbow while the near arm pumps.
  line(ink,11,38,46,22,43);
  line(skin,7,38,46,22,43);
  c.save();
  c.translate(22,43);
  c.rotate([-.33,-.5,-.56,-.5,-.33,-.17,-.10,-.17][i]);
  line(ink,10,0,0,0,-14);
  line(skin,6,0,0,0,-14);
  line(sun,2,-2,-1,-2,-12);
  shape(skin,'M-3 -12L-6 -17L-8 -24H-6L-4 -20L-5 -28H-3L-1 -21V-30H1L2 -21L4 -28H6L5 -18L9 -21L10 -19L4 -12Z',3.5);
  line(sun,3,-3,-18,0,-15,3,-16);
  c.restore();

  shape(shade,'M40 40L29 39L28 49L36 51L36 61H62L60 44L55 40Z',5);
  shape(green,'M40 40L30 39L29 47L37 49V58H54L58 42Z');
  line(lime,2,31,41,39,42);
  line('#659846',2,38,55,47,56);
  const [ex,ey,wx,wy]=swing[i];
  line(ink,11,58,45,ex,ey,wx,wy);
  line(skin,7,58,45,ex,ey,wx,wy);
  const sx=58+(ex-58)*.76, sy=45+(ey-45)*.76;
  line(ink,14,58,45,sx,sy);
  line(shade,10,58,45,sx,sy);
  line(green,8,58,44,sx,sy-1);
  line(lime,2,58,42,sx,sy-3);
  line(ink,11,wx,wy,wx+1,wy);
  line(skin,7,wx,wy,wx+1,wy);
  line(sun,3,wx-1,wy-1,wx+1,wy-1);
}

export function drawZiwei(ctx,head,x,floorY,unit,seconds) {
  // Cache the pixel art once. Keep the photo at full resolution.
  if (!poses) {
    poses=document.createElement('canvas');
    poses.width=96*8;
    poses.height=88;
    const c=poses.getContext('2d');
    for (let i=0;i<8;i++) {
      c.save();
      c.translate(96*i,0);
      paint(c,i);
      c.restore();
    }
  }
  const frame=Math.floor(seconds*13)%8, k=unit/86;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(floorY));
  ctx.scale(k,k);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(poses,96*frame,0,96,88,-45,-84,96,88);
  ctx.translate(1,-63+bob[frame]);
  ctx.rotate(-.58+bob[frame]*.02);
  ctx.drawImage(head,-23,-23,46,46);
  ctx.restore();
}
