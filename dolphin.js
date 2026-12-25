// The halo shares the swimmer's 100-unit skeleton and camera. A single
// translucent layer keeps overlapping fins from turning opaque.
import {swimTempo} from './swim.js?v=night116';

const {min,max,abs,hypot}=Math;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
// Leave space below the hips for both flukes during the vertical tuck.
const half=144,tau=2*Math.PI;
let layer,mist;

// The faint silhouette uses the same full body as the detailed dolphin.
// Preserve the entry tier through slow motion.
const dark={level:0,alpha:0},ghost={level:1,alpha:.34},full={level:2,alpha:.65};
export function dolphinLight(b) {
  if (!b.flow || b.phase==='finish' || b.phase==='choke' ||
      (b.phase==='dive' && b.p<.12)) return dark;
  if (!b.perfectFlow) return b.flow>.45?ghost:dark;
  const tempo=swimTempo(b),entry=b.wallPace??5.4*tempo;
  const pace=b.phase==='turn'?mix(entry,(4.38+6.18*b.drive)*tempo,ease(b.p)):b.phase==='wall'?entry:b.speed;
  return b.flow<.65 || pace<5.05*tempo?ghost:full;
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
function guides(v,pose,p,beat,motion) {
  if (pose==='turn') {
    // Sweep into the turn nose first. The flukes follow after the torso
    // has already started to straighten into the push.
    return tuck[0].map((_,j)=>{
      const time=p+motion*.075*Math.sin(Math.PI*p)*(1-j/6.5);
      const i=min(3,Math.floor(time*4));
      return spline(tuck[max(i-1,0)][j],tuck[i][j],tuck[i+1][j],tuck[min(i+2,4)][j],time*4-i);
    });
  }
  const [fx,fy]=v.face,[sx,sy]=v.shoulder,[hx,hy]=v.hip;
  const [kx,ky,ax,ay,tx,ty]=v.leg;
  const fold=pose==='glide'?ease(p):0;
  const wave=lag=>motion*Math.sin(tau*(beat-lag));
  const lift=pose==='breath'?ease((p-.18)/.26)*(1-ease((p-.48)/.24)):0;
  const nose=mix(.55*fy+.45*sy-5+8*wave(-.14)-8*lift,-3,fold);
  // Keep the swimmer in the core of a longer, more elastic spine.
  // The wave grows from the shoulders to the tip of the tail.
  const knee=mix(ky,(hy+ay)/2,.62),ankle=mix(ay,(ky+ty)/2,.62);
  return [mix(96,69,fold),nose,fx+21-11*fold,mix(fy,nose,.65),sx,sy*.7-2+4*wave(.04),
    hx,hy*.66+6*wave(.28),kx,knee*.59+9*wave(.44),
    ax,ankle*.51+14*wave(.61),tx-12,ty*.44+19*wave(.75)];
}

function silhouette(v,pose,p,beat,motion,level,burst) {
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
  const turn=pose==='turn',guidesXY=guides(v,pose,p,beat,motion);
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
  // Keep a dark edge against the bright surface, with an icy inner rim.
  const blue='#102d83',navy='#001345',mint='#54fffa',white='#f6ffff';
  function fill(color,path,edge=false) {
    c.beginPath();
    for(let i=0;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
    c.closePath();
    if(edge && level===2) {
      c.lineWidth=10;c.strokeStyle='#42edff50';c.stroke();
      c.lineWidth=6;c.strokeStyle=navy;c.stroke();
      c.lineWidth=3.6;c.strokeStyle=mint;c.stroke();
    }
    c.fillStyle=color;c.fill();
  }
  function project(points,edge=false) {
    const xy=[];
    for(let j=0;j<points.length;j+=2){
      const q=path[points[j]],d=points[j+1]*(edge?1:q.bank);
      xy.push(q.x-q.dy*d,q.y+q.dx*d);
    }
    return xy;
  }
  function body(color,points,edge=false) {
    fill(color,project(points,edge),edge);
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
  const spread=1+.19*abs(path[100].dy);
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

  if (level===1) {
    // Shade the whole animal, then soften it as a single layer. The
    // flukes and head show through, the flank fades into the water.
    const tint=c.createLinearGradient(path[0].x,path[0].y,path[100].x,path[100].y);
    for (const [at,color] of [[0,'#103786bb'],[.18,'#032970'],[.38,'#136cc577'],
        [.55,'#06479bea'],[.76,'#339ddd49'],[1,'#003a87de']]) tint.addColorStop(at,color);
    c.globalCompositeOperation='source-in';
    c.fillStyle=tint;c.fillRect(-half,-half,half*2,half*2);
    c.globalCompositeOperation='source-atop';
    body('#a3fbff85',[0,4,16,5,29,4,47,0,69,3,94,4,78,13,36,22,10,12]);
    body('#72f6ff88',[9,-2,14,-14,21,-20,43,-22,54,-16,35,-14,18,-10]);
    c.restore();
    // A low-resolution pass gives soft edges on mobile canvases even
    // when the game disables interpolation for its pixel sprites.
    const size=96;
    if (!mist) {
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=size;
      mist=canvas.getContext('2d');
      mist.globalCompositeOperation='copy';
    }
    mist.drawImage(c.canvas,0,0,size,size);
    c.clearRect(0,0,half*2,half*2);
    c.drawImage(mist.canvas,0,0,half*2,half*2);
    return;
  }
  body('#007fde',[9,-2,14,-14,21,-18,36,-19,55,-16,68,-13,93,-5,77,-6,57,-7,41,-10,24,-11,16,-9]);
  body('#41e2f2',[0,5,10,7,23,9,46,7,63,6,82,7,66,11,50,16,35,19,24,17,12,11]);
  fin(31,10*flipper,flipper,navy,wing);
  fin(53,-12*bank,bank,'#00b7db',[12,-1,1,-18,-10,-24,-23,-25,-11,-19,-5,-9,-2,-4]);
  for(const sign of [-1,1])fin(100,0,sign*spread,'#00aeeb',[2,3,-7,16,-23,23,-15,15,-9,5]);

  body(white,[0,0,9,-2,11,-10,14,-15,21,-19,33,-20,22,-16,15,-12,12,-7,10,0]);
  body(white,[1,5,14,8,22,8,32,7,24,11,13,10]);
  body(white,[58,-16,78,-11,94,-5,76,-8]);
  body(navy,[10,2,13,-3,17,-2,15,3,12,4]);
  body(mint,[2,6,9,7,15,5,11,9]);
  body(white,[47,17,65,13,83,8,72,12,58,16]);
  fin(53,-12*bank,bank,white,[8,-7,1,-18,-10,-24,-23,-25,-11,-21,-3,-15]);
  fin(31,10*flipper,flipper,mint,[7,3,4,11,-4,19,-19,25,-6,17,3,8]);
  for(const sign of [-1,1])fin(100,0,sign*spread,white,[2,4,-7,16,-26,24,-14,17,-5,10]);
  // The eye and swept-back crest stay visible beyond the goggles.
  body('#ffda6b',[12,1,13,-2,15,-1,14,2]);
  body(white,[12,0,13,-2,14,0]);
  if(!burst) {c.restore();return path[100];}
  body('#fffac0',[20,-19,39,-20,56,-17,38,-17]);
  fin(53,-12*bank,bank,white,[3,-5,-4,-15,-12,-20,-7,-12]);
  for(const sign of [-1,1])fin(100,0,sign*spread,white,[-6,7,-16,15,-10,8,-5,4]);
  body(white,[55,15,76,10,92,5,75,8]);
  c.restore();
  return path[100];
}

export function drawDolphin(c,b,f,v,reduced) {
  const {level,alpha}=dolphinLight(b);
  if(!alpha)return;
  const {u,x,dir,origin,ppm,dy,pose,p,cycle}=f;
  const kick=pose==='kick',turn=pose==='turn',dive=pose==='dive';
  const beat=kick?cycle:dive?p:cycle*2;
  const motion=reduced?0:pose==='glide'?1-ease(p):dive?ease((p-.40)/.6)
    :kick&&b.lengths?ease(p/.11):1;
  const burst=!reduced && (kick||dive);
  const tail=silhouette(v,pose,p,beat,motion,level,burst);
  c.save();
  c.beginPath();
  c.rect((origin-x)*dir,-2*u,b.poolLength*ppm*dir,4*u);
  c.clip();
  c.translate(0,u*dy);
  c.rotate(v.rotate||0);
  // Make space for the nose on approach. Open out along the push,
  // after the feet and the QTE ring have separated.
  const facing=turn && p>=.5?-1:1;
  const open=turn?ease((p-.58)/.42):pose==='glide'?1-ease(p):1;
  const scale=(1+.28*open)*u/100;
  c.scale(facing*scale,scale);
  c.globalAlpha*=alpha;
  // Two tapered pressure trails fan out from the last tail beats.
  // They use stroke time, so pause, saves and the two lanes stay in sync.
  if (tail && motion && !turn && !dive) {
    const wave=k=>Math.sin(tau*(beat-.75-k*.36));
    for(const side of [-1,1]) {
      const startX=tail.x-12*tail.dx-side*14*tail.dy;
      const startY=tail.y-12*tail.dy+side*14*tail.dx;
      const length=burst?87:60;
      c.beginPath();
      for(let i=0;i<=24;i++) {
        const k=i<=12?i/12:(24-i)/12;
        const y=startY+motion*(10*(wave(k)-wave(0))+side*k*12);
        c.lineTo(startX-length*k,y+(i<=12?-1:1)*motion*(1-k)*(burst?2.8:1.9));
      }
      c.fillStyle=side===1?'#cfffff':'#51faff';
      c.fill();
    }
  }
  c.drawImage(layer.canvas,-half,-half);
  c.restore();
}
