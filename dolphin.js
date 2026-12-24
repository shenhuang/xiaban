// The halo shares the swimmer's 100-unit skeleton and camera. A single
// translucent layer keeps overlapping fins from turning opaque.
const {min,max,abs,hypot}=Math;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
// Leave space below the hips for both flukes during the vertical tuck.
const half=112;
let layer;

export function dolphinLight(b,reduced) {
  // The approach runs in slow motion. Carry the incoming definition to
  // the plant, then let the push take it up to the brightest rim.
  const entry=b.wallPace??5.4;
  const pace=b.phase==='turn'?mix(entry,4.38+6.18*b.drive,ease(b.p)):b.phase==='wall'?entry:b.speed;
  const detail=ease((pace-4)/1.35);
  const burst=reduced?0:ease((pace-5.4)/3.5);
  const launch=b.phase==='dive'?ease((b.p-.10)/.26):1;
  const alpha=ease(b.flow??0)*launch*(.23+.36*detail+.12*burst)*(reduced?.72:1);
  return {alpha,detail,burst};
}

// Mid-turn the sprite changes facing. Keep all guides in the incoming
// frame until the tail has followed the nose through the bend.
const tuck=[
  [69,-3, 49,-1, 25,-2, 0,1, -21,3, -43,2, -64,1],
  [33,-55, 24,-32, 13,-15, 0,1, -6,21, -14,43, -18,59],
  [-36,-55, -10,-48, -2,-25, -9,-1, -5,16, 10,21, 17,9],
  [-68,-32, -40,-27, -17,-15, 0,1, 11,12, 25,13, 34,3],
  [-96,-3, -60,-1, -25,-2, 0,1, 21,3, 43,2, 64,1]
];
function spline(a,b,c,d,t) {
  return mix(b,c,t*t*(3-2*t))+.5*t*(1-t)*((c-a)*(1-t)-(d-b)*t);
}
function guides(v,pose,p) {
  if (pose==='turn') {
    const i=min(3,Math.floor(p*4));
    return tuck[i].map((x,j)=>spline(tuck[max(i-1,0)][j],x,tuck[i+1][j],tuck[min(i+2,4)][j],p*4-i));
  }
  const [fx,fy]=v.face,[sx,sy]=v.shoulder,[hx,hy]=v.hip;
  const [kx,ky,ax,ay,tx,ty]=v.leg;
  const hand=ease((v.arm[2]-sx-24)/20);
  const nose=mix(.82*fy+.18*sy,mix(fy,v.arm[3],.72),hand);
  const fold=pose==='glide'?ease(p):0;
  // Smooth the two hinges of the kick into one continuous tail stock.
  const knee=mix(ky,(hy+ay)/2,.52),ankle=mix(ay,(ky+ty)/2,.55);
  return [mix(96,69,fold),nose,fx+21-11*fold,mix(fy,nose,.58),sx,sy-1,hx,hy,
    kx,knee-1, ax,ankle-1, tx-12,ty+.36*(ty-ay)];
}

function silhouette(v,pose,p,detail,burst) {
  if (!layer) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=half*2;
    layer=canvas.getContext('2d');
    layer.lineJoin='round';
  }
  const c=layer;
  c.clearRect(0,0,half*2,half*2);
  c.save();
  c.translate(half,half);
  const turn=pose==='turn',guidesXY=guides(v,pose,p);
  const at=(i,j)=>guidesXY[2*min(6,max(0,i))+j];
  const axis=(i,j,t)=>spline(at(i-1,j),at(i,j),at(i+1,j),at(i+2,j),t);
  const path=[];
  for(let i=0;i<=100;i++) {
    const s=i*.06,k=min(5,Math.floor(s)),t=s-k;
    const bank=turn?1-2*ease((p-.26-.003*i)/.28):1;
    path.push({x:axis(k,0,t),y:axis(k,1,t),bank});
  }
  for(let i=0;i<=100;i++) {
    const a=path[max(0,i-4)],b=path[min(100,i+4)];
    const len=hypot(a.x-b.x,a.y-b.y)||1;
    path[i].dx=(a.x-b.x)/len;path[i].dy=(a.y-b.y)/len;
  }
  // A dark outer stroke holds the shape against both the white wake
  // and the bright lane divider. Build finer facets as pace increases.
  const blue='#053394',navy='#001345',mint='#54fffa',white='#f6ffff';
  function fill(color,path,edge=false) {
    c.beginPath();
    for(let i=0;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
    c.closePath();
    if(edge) {
      if(detail>0) {
        c.globalAlpha=.23*detail+.14*burst;
        c.lineWidth=9+3*burst;c.strokeStyle=mint;c.stroke();
        c.globalAlpha=1;
      }
      c.lineWidth=5.4+2*detail;c.strokeStyle=navy;c.stroke();
      c.lineWidth=1.9+2.5*detail;c.strokeStyle=mint;c.stroke();
    }
    c.fillStyle=color;c.fill();
  }
  function body(color,points,edge=false) {
    const xy=[];
    for(let j=0;j<points.length;j+=2){
      const q=path[points[j]],d=points[j+1]*(edge?1:q.bank);
      xy.push(q.x-q.dy*d,q.y+q.dx*d);
    }
    fill(color,xy,edge);
  }
  function fin(i,d,bank,color,points,edge=false) {
    if(abs(bank)<.025)return;
    const q=path[i];
    c.save();
    c.transform(q.dx,q.dy,-q.dy*bank,q.dx*bank,q.x-q.dy*d,q.y+q.dx*d);
    fill(color,points,edge);
    c.restore();
  }
  const bank=path[53].bank,flipper=path[31].bank;
  const spread=1+.23*abs(path[100].dy);
  const dorsal=[17,0,8,-9,1,-18,-10,-24,-23,-25,-16,-18,-13,-11,-15,-4,-23,3,16,5];
  const wing=[8,-1,5,9,-2,18,-14,25,-23,26,-15,17,-10,6,-8,-1];
  for(const sign of [-1,1]) {
    fin(100,0,sign*spread,blue,[5,0,0,8,-8,17,-20,23,-28,24,-20,16,-15,6,-16,0],true);
  }
  fin(53,-12*bank,bank,blue,dorsal,true);
  fin(31,10*flipper,flipper,blue,wing,true);
  const profile=[[0,0,6],[2,-1,7],[9,-2,9],[11,-10,10],[14,-15,12],[20,-19,16],
    [28,-20,19],[36,-20,20],[44,-19,19],[54,-17,16],[64,-15,14],[74,-12,11],
    [84,-8,8],[94,-5,5],[100,-4,4]];
  const outline=[];
  for(const [i,a,b] of profile) outline.push(i,mix(a,-b,.5-.5*path[i].bank));
  for(let j=profile.length-1;j>=0;j--) {
    const [i,a,b]=profile[j];
    outline.push(i,mix(b,-a,.5-.5*path[i].bank));
  }
  body(blue,outline,true);
  c.globalAlpha=ease(detail*1.9);
  body('#007fde',[9,-2,14,-14,21,-18,36,-19,55,-16,68,-13,93,-5,77,-6,57,-7,41,-10,24,-11,16,-9]);
  body('#41e2f2',[0,5,10,7,23,9,46,7,63,6,82,7,66,11,50,16,35,19,24,17,12,11]);
  fin(31,10*flipper,flipper,navy,wing);
  fin(53,-12*bank,bank,'#00b7db',[12,-1,1,-18,-10,-24,-23,-25,-11,-19,-5,-9,-2,-4]);
  for(const sign of [-1,1])fin(100,0,sign*spread,'#00aeeb',[2,3,-7,16,-23,23,-15,15,-9,5]);
  c.globalAlpha=ease((detail-.26)/.74);
  body(white,[0,0,9,-2,11,-10,14,-15,21,-19,33,-20,22,-16,15,-12,12,-7,10,0]);
  body(white,[1,5,14,8,22,8,32,7,24,11,13,10]);
  body(white,[58,-16,78,-11,94,-5,76,-8]);
  body(navy,[10,2,13,-3,17,-2,15,3,12,4]);
  body(white,[12,1,13,-2,15,-1,14,2]);
  body(mint,[2,6,9,7,15,5,11,9]);
  body(white,[47,17,65,13,83,8,72,12,58,16]);
  fin(53,-12*bank,bank,white,[8,-7,1,-18,-10,-24,-23,-25,-11,-21,-3,-15]);
  fin(31,10*flipper,flipper,mint,[7,3,4,11,-4,19,-19,25,-6,17,3,8]);
  for(const sign of [-1,1])fin(100,0,sign*spread,white,[2,4,-7,16,-26,24,-14,17,-5,10]);
  c.globalAlpha=burst;
  body('#fffac0',[20,-19,39,-20,56,-17,38,-17]);
  fin(53,-12*bank,bank,white,[3,-5,-4,-15,-12,-20,-7,-12]);
  for(const sign of [-1,1])fin(100,0,sign*spread,white,[-6,7,-16,15,-10,8,-5,4]);
  body(white,[55,15,76,10,92,5,75,8]);
  c.restore();
}

export function drawDolphin(c,b,f,v,reduced) {
  const {alpha,detail,burst}=dolphinLight(b,reduced);
  if(!alpha)return;
  const {u,x,dir,origin,ppm,dy,pose,p}=f;
  silhouette(v,pose,p,detail,burst);
  c.save();
  c.beginPath();
  c.rect((origin-x)*dir,-2*u,b.poolLength*ppm*dir,4*u);
  c.clip();
  c.translate(0,u*dy);
  c.rotate(v.rotate||0);
  const facing=pose==='turn' && p>=.5?-1:1;
  c.scale(facing*u/100,u/100);
  c.globalAlpha*=alpha;
  c.drawImage(layer.canvas,-half,-half);
  c.restore();
}
