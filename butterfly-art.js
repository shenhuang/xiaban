// Poses use 100 units per swimmer. The avatar keeps its original face at
// double resolution, the limbs and racing kit share a coarser pixel grid.
import {drawSelf,selfFace} from './self-art.js?v=night41';
import {selfKind} from './self-runner.js?v=night101';

const ink='#181532',tan='#e79b66',shade='#b5604d',light='#ffd18d',glint='#fff4cb';
const black='#0c1020',carbon='#242b3c',silver='#bbcbd7',ice='#83f1ff';
const suits={
  male:['#25cfc9','#2075ac','#97fff3','#ff9141'],
  female:['#ff5080','#b12767','#ffa7b6','#ffe767'],
  heli:['#669282','#324960','#9ccb9c','#ffbf37'],
  bag:['#ffae37','#dd5939','#ffe580','#f44242']
};
// Keep the editor's crop, eye holes and empty visor. Photos live only on
// this drawing path; a public template always has its own anonymous head.
const heads=new WeakMap();
export function poolAvatar(runner,art,photo=null) {
  const kind=selfKind(runner.id);
  if (!kind) return art['surf-avatar'];
  const key=photo || suits[kind];
  let kit=heads.get(key);
  if (kit?.kind!==kind) {
    const {y,size}=selfFace(kind);
    const face=surface(192,176);
    drawSelf(face,kind,photo,0,'head');
    kit={kind,face:face.canvas,center:y+size/2,palette:suits[kind]};
    heads.set(key,kit);
  }
  return kit;
}
const tau=Math.PI*2;
const mix=(a,b,k)=>a+(b-a)*k;
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>clamp(v)**2*(3-2*clamp(v));
const tween=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function poseAt(keys,p) {
  const i=Math.min(keys.length-2,Math.floor(p*(keys.length-1)));
  return tween(keys[i],keys[i+1],p*(keys.length-1)-i);
}
const shapes=new Map();
function shape(d) {
  if(!shapes.has(d))shapes.set(d,new Path2D(d));
  return shapes.get(d);
}
function path(c,col,d,rim=0) {
  const p=shape(d);
  if(rim) {c.strokeStyle=ink;c.lineWidth=rim;c.stroke(p);}
  c.fillStyle=col;c.fill(p);
}
function line(c,col,size,...v) {
  c.beginPath();c.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2) c.lineTo(v[i],v[i+1]);
  c.strokeStyle=col;c.lineWidth=size;c.stroke();
}
function forward(c,x,y,x1,y1) {
  c.translate(x,y);c.rotate(Math.atan2(y1-y,x1-x));
}

function head(c,avatar,x,y,a,gasp) {
  c.save();c.translate(x,y);c.rotate(a);c.scale(.69,.69);
  if (avatar?.palette) {
    c.scale(.39,.39);
    c.drawImage(avatar.face,-104,-avatar.center);
    c.restore();
    return;
  }
  path(c,tan,'M-14 -8H12L13 9L7 17H-1L-10 11L-14 6Z',3);
  if(avatar) {
    c.save(); c.clip(shape('M-15 -11H14V8L11 14L7 18H-1L-11 13L-15 7Z'));
    c.drawImage(avatar,68,8,60,70,-15,-17,30,35);
    c.restore();
  } else line(c,ink,1.8,0,10,4,12,9,10);
  if(gasp) {
    path(c,'#470e2b','M-1 10L3 8H7L10 10L8 14H2Z',1.1);
    line(c,glint,1.2,1,10,8,10);line(c,'#fc8068',1.5,3,13,7,13);
  }
  // Smooth black silicone with a silver seam and a narrow mirrored lens.
  path(c,black,'M-15 6L-17 0V-8L-13 -15L-6 -19H4L11 -16L15 -10L16 -5L8 -6L-2 -5L-9 -2L-11 5Z',3.1);
  path(c,carbon,'M-15 -5L-12 -13L-6 -17H4L10 -14L13 -9L5 -11H-5L-11 -8Z');
  path(c,'#566378','M-12 -11L-6 -16H3L8 -14H-4Z');
  path(c,silver,'M-8 -14L-5 -16H2L-1 -15Z');
  path(c,silver,'M-15 -6L-11 -10L-4 -11L-8 -9H-11L-14 -5Z');
  line(c,black,3.4,-15,-2,-4,1,14,1);
  line(c,'#95a7ba',1.1,-15,-2,-6,.6);
  line(c,ink,2,-13,3,-6,2);
  for(const [cx,w] of [[-.7,1],[9.7,.80]]) {
    c.save();c.translate(cx,1.5);c.scale(w,1);
    path(c,silver,'M-5 -3L3 -3L5 -2V1L3 3H-2L-5 1Z',3.4);
    path(c,'#095195','M-4 -2H3L4 0L2 2H-2L-4 1Z');
    path(c,ice,'M-4 -2H3L0 1H-4Z');
    line(c,'#f3ffff',1.5,-3,0,-1,-2,1,-2);
    c.restore();
  }
  c.restore();
}

// Local x follows the spine from pelvis to shoulder. Only the swimmer
// standing on the starting block faces the camera.
function torso(c,[x,y],[sx,sy],front,suit) {
  c.save();forward(c,x,y,sx,sy);c.scale(Math.hypot(sx-x,sy-y)/27,1);
  if (suit) {
    // The four templates share a sleeveless racing suit with side panels.
    const [cloth,dark,shine,trim]=suit;
    if (front) {
      path(c,dark,'M-4 -9L6 -10L19 -15L25 -16L29 -10V10L25 16L19 15L6 10L-4 9Z',2.6);
      path(c,cloth,'M1 -5L17 -11L27 -11L24 0L27 11L17 11L1 5Z');
      path(c,shine,'M22 -10L25 -9L21 2L19 -5L7 -6Z');
      line(c,trim,2,3,-8,10,-8,16,-12);
      line(c,trim,2,3,8,10,8,16,12);
      line(c,black,2.3,28,-6,24,0,28,6);
    } else {
      path(c,dark,'M-4 -6L5 -6L18 -10L25 -11L30 -8L32 -3L30 5L24 8L16 7L10 6L-3 6Z',2.6);
      path(c,cloth,'M-1 -3L17 -8L28 -7L25 4L15 3L9 1L0 1Z');
      path(c,shine,'M3 -5L18 -9L25 -10L23 -7L16 -7L7 -3Z');
      line(c,trim,2,3,3,10,3,16,5,21,5);
    }
  } else if(front) {
    path(c,tan,'M-3 -9L6 -9L19 -16L24 -17L28 -14L30 -6V6L28 14L24 17L19 16L6 9L-3 9Z',2.6);
    for(const side of [-1,1]) {
      c.save();c.scale(1,side);
      // The collarbones and two obliques converge toward the waistband.
      path(c,shade,'M-2 8L6 7L15 10L21 15L15 14L5 9L-2 9Z');
      path(c,light,'M22 3L26 6L27 14L24 15L21 10Z');
      path(c,shade,'M17 1L15 7L18 12L14 9L14 4Z');
      path(c,light,'M14 2L11 6L6 7L10 4Z');
      line(c,light,1.4,26,1,28,7);
      line(c,shade,1.1,4,5,9,8);
      c.restore();
    }
    line(c,shade,1,7,0,13,0);
    line(c,shade,1.4,18,0,24,0);
  } else {
    // Back, lat and rib cage in profile. The lit edge runs along the
    // shoulder blade; the belly is a single recessed, shaded plane.
    path(c,tan,'M-4 -6L5 -6L18 -10L25 -11L30 -8L32 -3L30 5L24 8L16 7L10 6L-3 6Z',2.6);
    path(c,shade,'M-3 3L9 3L19 5L26 5L30 3L24 8L16 7L10 6L-3 6Z');
    path(c,'#994337','M14 5L21 6L24 8L16 7Z');
    path(c,light,'M3 -5L18 -9L25 -10L27 -8L18 -6L11 -3Z');
    path(c,shade,'M8 2L20 -3L26 -3L18 0Z');
    path(c,light,'M13 3L19 1L23 2L19 4Z');
  }
  c.restore();
}

// A tapered muscle with the highlight turned towards the pool lights.
function muscle(c,x,y,tx,ty,r,s,far,outline) {
  const len=Math.hypot(tx-x,ty-y);
  c.save();forward(c,x,y,tx,ty);
  if(tx<x)c.scale(1,-1);
  if(outline) {line(c,ink,2*s+2.8,0,0,len,0);line(c,ink,2*r+2.8,0,0,len*.43,0);}
  else {
    const base=far?shade:tan;
    line(c,far?'#893e47':shade,2*s,0,0,len,0);
    line(c,far?'#893e47':shade,2*r,0,0,len*.43,0);
    line(c,base,r*1.45,0,-r*.24,len*.47,-r*.24);
    line(c,base,s*1.4,len*.43,-s*.25,len,-s*.25);
    if(!far)line(c,light,1.25,0,-r*.8,len*.4,-r*.75,len*.65,-s*.7);
  }
  c.restore();
}
function arm(c,[x,y],[ex,ey,tx,ty,grip=0],far,folded=false) {
  const a=(1-grip)*Math.atan2(ty-ey,tx-ex),wx=tx-6*Math.cos(a),wy=ty-6*Math.sin(a);
  // A folded forearm needs its own contour where it passes the biceps.
  if (folded) for(const outline of [true,false]) muscle(c,x,y,ex,ey,4.5,3,far,outline);
  for(const outline of [true,false]) {
    if (!folded) muscle(c,x,y,ex,ey,4.5,3,far,outline);
    muscle(c,ex,ey,wx,wy,3.2,1.95,far,outline);
    line(c,outline?ink:far?shade:tan,outline?6.5:3.9,wx,wy,tx-2.4*Math.cos(a),ty-2.4*Math.sin(a));
  }
  if(!far)line(c,light,1.4,wx,wy-1.2,tx-2*Math.cos(a),ty-2*Math.sin(a)-1);
}
function leg(c,[x,y],[kx,ky,ax,ay,tx,ty],far,suit) {
  for(const outline of [true,false]){
    muscle(c,kx,ky,ax,ay,4.05,2.45,far,outline);
    line(c,outline?ink:far?shade:tan,outline?7:4.3,ax,ay,tx,ty);
  }
  c.save();forward(c,x,y,kx,ky);
  const len=Math.max(12,Math.hypot(kx-x,ky-y));
  c.scale(len/20,kx<x?-1:1);
  // Compression jammers taper to a bonded seam just above the knee.
  path(c,black,'M-4 -6L3 -7L11 -6L19 -4V4L7 6L-4 5Z',2.5);
  if(!far){
    path(c,carbon,'M-3 -5L3 -6L13 -5L18 -4V-2L10 -3L4 0H-2Z');
    path(c,'#414c5f','M-3 -5L4 -6L14 -5L7 -4L2 -2Z');
    path(c,suit?suit[0]:silver,'M-3 -4L3 -4L8 -1L18 0L18 1L7 0L2 -2L-3 -2Z');
    line(c,'#7d8c9c',1,18,-4,18,3);
  }
  c.restore();
}

// Relative elbow and fingertip positions, separation, chest and pelvis.
// Project the recovery across the shoulders, foreshortened at mid-sweep.
// Elbows lead the hands clear of the water; fingertips lead the next dive.
const stroke=[
  [22,-11,46, -4,2, 4, 0],[22,-10,45,  1,2, 8,-4],
  [21, -6,40, 11,3,10,-4],[18,  0,28, 22,4, 9, 0],
  [15,  6,14, 26,5, 5, 5],[ 8, 11, -5,30,5, 0, 9],
  [-4, 11,-24,25,4,-5, 9],[-16, 7,-38,15,3,-9, 7],
  [-21, 0,-44, 3,3,-11,5],[-20,-6,-42,-4,3,-11,2],
  [-14,-10,-33,-5,4,-10,0],[-1,-15,-17,-5,5,-8,-1],
  [ 12,-19,  5,-5,6,-5, 0],[18,-18,30,-8,5,-3,2],
  [ 22,-14,43,-9,3,-1, 4],[22,-12,46, -7,2, 1,3]
];
function sweep(p) {
  const n=stroke.length,k=p*n,i=Math.floor(k),t=k-i;
  const at=offset=>stroke[(i+n+offset)%n];
  const a=at(-1),b=at(0),d=at(2);
  return at(1).map((v,j)=>{
    const m=(v-a[j])*.5,h=(d[j]-b[j])*.5;
    return b[j]+(v-b[j])*t*t*(3-2*t)+t*(1-t)*(m*(1-t)-h*t);
  });
}

// Start a downbeat with the thighs, then open the knees and whip the toes
// through. Build each segment from its angle to avoid stretching the shins.
function tail(y,thigh,shin,foot) {
  const kx=-21.5*Math.cos(thigh),ky=y+21.5*Math.sin(thigh);
  const ax=kx-21.5*Math.cos(shin),ay=ky+21.5*Math.sin(shin);
  const tx=ax-9*Math.cos(foot),ty=ay+9*Math.sin(foot);
  return {leg:[kx,ky,ax,ay,tx,ty],back:[kx+1,ky-3,ax+1,ay-3,tx+1,ty-3]};
}
function butterfly(p,breath,power) {
  // At an easy pace, linger at full extension. Keep hand entry and exit
  // locked to the same beats, even as power changes during a stroke.
  const glide=1-power,q=p-.045*glide*Math.sin(tau*p);
  const [x,y,tx,ty,d,chest,hip]=sweep(q);
  const pull=.72+.28*power;
  const pelvis=hip*pull+5.5*glide;
  const sy=chest*pull-3*breath,dy=sy-pelvis;
  const sx=Math.sqrt(26*26-dy*dy);
  const hand=m=>[sx+x,sy+y*pull+d*m,sx+tx+d*.4*m,sy+ty*pull+d*m];
  const lift=(1-Math.cos(tau*q))*.5;
  const face=[sx+15+breath,sy+3+dy*.23-9*breath,1.20-.34*lift-.82*breath];
  const a=tau*q*2,kick=.5+.5*power;
  const thigh=.15+kick*.35*Math.cos(a-.32);
  const flex=kick*.68*(.5+.5*Math.cos(a+1.31))**2;
  const shin=thigh-flex;
  return {hip:[0,pelvis],shoulder:[sx,sy],face,arm:hand(1),other:hand(-1),gasp:breath>.45,
    ...tail(pelvis,thigh,shin,shin-kick*.35*Math.cos(a+1.7))};
}
function dolphin(a,power) {
  // A travelling wave runs from the hands to the feet. Keep a short
  // streamline across the stroke seam to match the push off the wall.
  const drive=(.62+.38*power)*(1-(.5+.5*Math.cos(a))**4);
  const wave=lag=>drive*Math.sin(a-tau*lag);
  const sy=-1+8*wave(.03),hy=1+8.5*wave(.29);
  const sx=Math.sqrt(24*24-(sy-hy)**2);
  const elbow=-10+10*wave(-.02),tip=-6+11*wave(-.10);
  const whip=a+.40*Math.sin(a-tau*.615);
  const thigh=.11+.60*drive*Math.sin(whip-tau*.426);
  const flex=.2+drive*(1.07*(.5+.5*Math.cos(whip-tau*.530))**2-.18);
  const shin=thigh-flex;
  return {hip:[0,hy],shoulder:[sx,sy],face:[sx+15,sy+3+4*wave(-.07),1.14+.2*wave(.1)],
    arm:[sx+22,elbow,sx+46,tip],other:[sx+22,elbow-4,sx+46,tip-4],
    ...tail(hy,thigh,shin,shin-.44*drive*Math.sin(whip-tau*.31))};
}
const set={
  hip:[-18,-41],shoulder:[4,-31],face:[17,-26,.84],arm:[1,-17,1,-1],other:[13,-16,4,-1],
  leg:[-2,-24,-10,-4,-2,-3.5],back:[-19,-20,-37,-7,-30,-3.5]
};
// Block poses share planted feet and hooked fingertips. The swimmer
// lowers his chest first, then raises the hips and rolls over the toes.
const stand={
  hip:[-19,-42],shoulder:[-14,-68],face:[-6,-82,.18],arm:[-22,-50,-18,-27],other:[-2,-51,3,-30],
  leg:[-7,-24,-10,-4,-2,-3.5],back:[-20,-21,-37,-7,-30,-3.5]
};
const fold={...stand,hip:[-22,-37],shoulder:[-2,-53],face:[12,-55,.48],
  arm:[-9,-34,-1,-12],other:[9,-34,6,-12],leg:[-4,-23,-10,-4,-2,-3.5]};
const crouch={...set,hip:[-23,-34],shoulder:[-1,-35],face:[13,-30,.8],
  leg:[-5,-22,-10,-4,-2,-3.5],back:[-18,-18,-37,-7,-30,-3.5]};
const lean={...set,hip:[-14,-42],shoulder:[9,-30],face:[22,-25,1],arm:[3,-17,1,-1],
  leg:[1,-24,-10,-4,-2,-3.5],back:[-18,-21,-37,-7,-30,-3.5]};
const aim=p=>p<.5?blend(crouch,set,p*2):blend(set,lean,p*2-1);
const reach={hip:[0,1],shoulder:[24,-1],face:[39,2,1.14],
  arm:[46,-10,70,-6],other:[46,-14,70,-10],leg:[-21,4,-43,2,-52.5,1]};
// Change from block coordinates to the moving hip pivot, preserving
// the joint positions at release (the last face coordinate is an angle).
function fromBlock(v,x,y) {
  const out={};
  for(const key in v) out[key]=v[key].map((n,i)=>key==='face'&&i===2?n:n+(i%2?y:x));
  return out;
}
const skid=fromBlock(lean,14,42);
const takeoff={
  hip:[0,0],shoulder:[26,-1],face:[40,2,.92],arm:[40,13,61,21],other:[44,5,66,13],
  leg:[-12,17,-27,31,-35,37.5],back:[-16,14,-35,20,-44,24]
};
const flail={
  hip:[0,0],shoulder:[24,2],face:[37,-6,.08],arm:[6,-12,-15,-22],other:[36,-14,55,-26],
  leg:[3,21,-17,28,-24,31],back:[-21,6,-37,-9,-44,-16]
};
const belly={
  hip:[0,0],shoulder:[25,5],face:[40,8,.85],arm:[12,-13,-3,-29],other:[46,2,66,9],
  leg:[-21,3,-39,-8,-46,-14],back:[-17,-13,-23,-33,-29,-41]
};
function blend(a,b,k) {
  const v={};
  for(const f of ['hip','shoulder','face','arm','leg','back','other']){
    const fallback=f==='back'?'leg':'arm';
    v[f]=tween(a[f]||a[fallback],b[f]||b[fallback],k);
  }
  return v;
}
// The wall is at x=72 and the lip at y=-10. Settle the palms flat on
// that edge, then bend the elbows as the chest comes in under the hands.
function hang(p,t) {
  const grip=ease(p/.22),rise=ease((p-.035)/.69),lift=ease((p-.06)/.78);
  const breath=rise*Math.sin(tau*(t-.47)/1.22);
  const sx=24+20*rise,sy=-1-11*rise-1.65*breath;
  const hip=[sx-24*Math.cos(lift*1.33),sy+2+24*Math.sin(lift*1.33)];
  const hand=far=>{
    const start=far?reach.other:reach.arm;
    const tx=far?78:75.5,ty=far?-14.5:-12.15;
    const x=sx-(far?0:2),y=sy-4,dx=tx-6-x,dy=ty-y;
    const bend=Math.sqrt(Math.max(0,(far?16.5:20)**2/(dx*dx+dy*dy)-.25));
    const elbow=[x+dx*.5-dy*bend,y+dy*.5+dx*bend];
    return [...tween(start,[...elbow,tx,ty],grip),grip];
  };
  // The knees fold first. The lower legs trail and drift apart as
  // forward momentum dies away. Leave the toes free to float.
  const leg=far=>{
    const trail=far?.085:0,settle=ease((p-.58)/.42);
    const thigh=.14+(far?1.74:2.23)*ease((p-trail)/.66)-.18*settle+.05*breath;
    const shin=-.09+(far?.71:1.02)*ease((p-.12-trail)/.71)-.09*breath;
    const foot=shin-.32+.12*breath;
    const x=hip[0]-21.5*Math.cos(thigh),y=hip[1]+21.5*Math.sin(thigh);
    const ax=x-21.5*Math.cos(shin),ay=y+21.5*Math.sin(shin);
    return tween(reach.leg,[x,y,ax,ay,ax-9*Math.cos(foot),ay+9*Math.sin(foot)],ease(p*6));
  };
  const face=[sx+15-10*rise,sy+3-19*rise-1.4*breath,1.14-.98*rise-.12*breath];
  return {hip,shoulder:[sx,sy],face,gasp:rise>.62&&breath>-.28,
    arm:hand(false),other:hand(true),leg:leg(false),back:leg(true)};
}
function action(pose,p,t,cycle,power) {
  const a=p*tau;
  if(pose==='hang')return hang(p,t);
  if(pose==='ready'){
    const q=ease(p);
    return q<.5?blend(stand,fold,q*2):blend(fold,crouch,q*2-1);
  }
  if(pose==='aim')return aim(p);
  if(pose==='slip'){
    const k=ease(p/.43),swing=Math.sin(Math.PI*k);
    const v=p<.43?blend(skid,flail,k):blend(flail,belly,ease((p-.43)/.57));
    v.arm[0]-=5*swing; v.arm[2]-=9*swing; v.arm[3]+=11*swing;
    v.other[0]+=10*swing; v.other[2]+=24*swing; v.other[3]+=5*swing;
    v.leg[0]+=3*swing; v.leg[1]+=2*swing;
    v.gasp=p>.14;
    return v;
  }
  if(pose==='splash'){
    const pull=Math.sin(a*2);
    const sink={hip:[0,1],shoulder:[22,-11],face:[32,-22,.15],arm:[7,-2,15,17],
      other:[39,2,55,-8],leg:[-7,21,-28,24,-36,19],back:[-20,11,-38,1,-45,-5]};
    const v=blend(belly,sink,ease(p/.42));
    v.arm[2]+=12*pull; v.other[3]-=9*pull; v.leg[3]+=8*pull; v.leg[5]+=9*pull;
    return blend(v,butterfly(0,0,0),ease((p-.52)/.48));
  }
  if(pose==='set')return set;
  if(pose==='block'){
    const lift=ease(p*4)*(1-ease((p-.72)*4)),sway=Math.sin(t*4);
    return {hip:[-17,-45],shoulder:[-17,-71+sway],face:[-14,-86+sway,.10],
      leg:[-9,-23,-9,-4,-2,-3.5],back:[-25,-24,-32,-4,-26,-3.5],
      arm:tween([-42,-51,-38,-33],[-43,-74,-21,-85],lift),other:[8,-51,7,-34]};
  }
  if(pose==='fly'||pose==='breath')return butterfly(cycle,pose==='breath'?ease((p-.18)/.28)*(1-ease((p-.50)/.22)):0,power);
  if(pose==='glide')return blend(butterfly(cycle,0,power),reach,ease(p));
  if(pose==='drift')return {hip:[0,7],shoulder:[20,-5],face:[29,-19,-.2],
    leg:[-17,17,-35,14,-45,16],arm:[30,10,47,9+4*Math.sin(a)],other:[31,4,47,5-3*Math.sin(a)]};
  if(pose==='choke'||pose==='false'){
    const f=Math.sin(a*4);
    return {hip:[0,6],shoulder:[13,-15],face:[16,-33,-.22+.2*f],arm:[-4,-15+9*f,-19,-29+15*f],
      other:[27,-13-9*f,44,-26-15*f],leg:[8,23,-12,32,-12,38],back:[-15,14,-33,11,-40,6],
      gasp:true,rotate:pose==='false'?p*1.36:0};
  }
  if(pose==='kick'){
    // p covers the whole dive; cycle is one beat. Meet the first catch
    // with arms extended and carry its velocity through the surface.
    const v=dolphin((cycle??p)*tau,power);
    if(cycle==null||p<=.92)return v;
    return blend(v,butterfly(1-(1-p)*2,0,power),ease((p-.92)/.08));
  }
  if(pose==='turn'){
    // The stage reverses direction at mid-turn. Tuck both legs before
    // swapping sides, then drive the soles back into the wall.
    const tuck={hip:[0,1],shoulder:[0,-23],face:[1,-41,.08],arm:[-18,-14,-7,0],
      other:[20,-16,24,0],leg:[-6,18,19,3,22.5,-5],back:[-4,22,17,8,20,0]};
    if(p<.5) {
      const v=blend(reach,tuck,p*2);
      v.leg=poseAt([reach.leg,[-6,18,-26,31,-37,36],[3,20,-11,38,-17,48],
        [6,19,13,37,19,42],tuck.leg],2*p);
      v.back=v.leg.map((n,i)=>n+(i%2?3:-3));
      return v;
    }
    const leave={...reach,leg:[-21,3,-44,0,-52.5,1],back:[-19,-3,-40,-4,-51,-4]};
    const v=blend({...tuck,arm:[12,-13,26,-7],other:[-20,-16,-21,0],
      leg:[6,18,-19,3,-22.5,-5],back:[4,22,-17,8,-20,0]},leave,p*2-1);
    v.leg[1]+=5*Math.sin(Math.PI*(2*p-1));
    return v;
  }
  if(pose==='dive') {
    if(cycle!=null) {
      if(p>=.16)return blend(takeoff,reach,ease((p-.16)/.17));
      // The board ends two units beyond the front toe. Rotate both
      // knees towards extension while driving the arms from the grips.
      const k=(p/.16)**2,bend=Math.sin(Math.PI*k);
      const v=blend(fromBlock(aim(cycle),18,41),takeoff,k);
      v.leg[0]+=5*bend; v.leg[1]+=3*bend;
      v.arm[1]+=4*bend; v.arm[3]+=8*bend; v.other[3]+=6*bend;
      return v;
    }
    const launch=fromBlock(set,18,41);
    return {...blend(launch,reach,ease(p*3)),
      rotate:-.35*ease(p*3)+.89*ease((p-.31)/.47)-.54*ease((p-.8)/.2)};
  }
  return reach;
}

let grid,layer,rim;
function surface(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  c.lineCap='round';c.lineJoin='round';
  return c;
}
function paint(avatar,pose,v,oy,water) {
  const [hx,hy]=v.hip,[sx,sy]=v.shoulder;
  const back=v.back||v.leg.map((n,i)=>n+(i%2?-4:3));
  const other=v.other||v.arm.map((n,i)=>n+(i%2?-5:-2));
  grid ||= surface(168,144);layer ||= surface(336,288);
  const c=grid;
  c.clearRect(0,0,168,144);layer.clearRect(0,0,336,288);
  c.save();c.translate(84,oy);c.rotate(v.rotate||0);
  const front=pose==='block'||pose==='stretch';
  leg(c,front?[hx-4,hy+3]:[hx,hy-1.5],back,true);
  if (pose!=='stretch') arm(c,front?[sx+15,sy+3]:[sx,sy-4],other,!front);
  const [fx,fy]=v.face;
  line(c,ink,11,sx,sy,fx,fy);
  line(c,shade,8.5,sx,sy,fx,fy);
  line(c,tan,5,sx,sy-2,fx,fy-2);
  torso(c,v.hip,v.shoulder,front,avatar?.palette);
  leg(c,front?[hx+4,hy+3]:[hx,hy+1],v.leg,false,avatar?.palette);
  if (pose==='stretch') arm(c,[sx+15,sy+3],other,false,true);
  const near=target=>arm(target,front?[sx-15,sy+3]:[sx-2,sy-4],v.arm,false,pose==='stretch');
  // The camera sees the right arm crossing the temple on recovery.
  layer.drawImage(c.canvas,0,0,336,288);
  layer.save();layer.scale(2,2);layer.translate(84,oy);layer.rotate(v.rotate||0);
  head(layer,avatar,...v.face,v.gasp);
  near(layer);
  layer.restore();c.restore();
  if(water<288) {
    // Tint only the part below the lane surface. Keep the cap and
    // goggle highlights bright even during the underwater kick.
    layer.save();
    layer.globalCompositeOperation='source-atop';
    layer.fillStyle='#139bff38';layer.fillRect(0,water,336,288);
    layer.fillStyle='#96fff89c';layer.fillRect(0,water,336,3);
    layer.restore();
  }
}

let lastAvatar,lastPose,lastWater,lastJoints;
export function drawButterfly(ctx,avatar,x,y,u,pose,p,t,reduced,waterY=Infinity,cycle=pose==='kick'?null:p,power=1,underlay=null,pitch,ghost=false) {
  const oy=pose==='block'||pose==='ready'||pose==='set'||pose==='aim'?111:72;
  const water=Math.round(2*(oy+100*(waterY-y)/u));
  // Waiting on the block and gliding up to a turn use the same sprite
  // for many frames. Reuse the working canvas without keeping an atlas.
  if(ghost || lastAvatar!==avatar || lastPose!==pose || lastWater!==water || (pose!=='set' && pose!=='reach')) {
    lastJoints=action(pose,clamp(p),reduced?0:t,cycle,clamp(power));
    if(pitch!=null)lastJoints.rotate=pitch;
    paint(avatar,pose,lastJoints,oy,water);
    lastAvatar=avatar;lastPose=pose;lastWater=water;
  }
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(underlay)underlay(ctx,lastJoints);
  const k=u/100;
  if (ghost) {
    // Give the far swimmer a navy keyline against the bright stands.
    // Tint the fully composed swimmer once so joints never show through.
    rim ||= surface(336,288);
    rim.clearRect(0,0,336,288);
    const r=Math.max(3,Math.round(185/u));
    rim.drawImage(layer.canvas,r,0);rim.drawImage(layer.canvas,-r,0);
    rim.drawImage(layer.canvas,0,r);rim.drawImage(layer.canvas,0,-r);
    rim.globalCompositeOperation='source-in';
    rim.fillStyle='#091647';rim.fillRect(0,0,336,288);
    rim.globalCompositeOperation='source-over';
    layer.save();layer.globalCompositeOperation='source-atop';
    layer.fillStyle='#a2edff99';layer.fillRect(0,0,336,288);
    layer.restore();
    rim.drawImage(layer.canvas,0,0);
    lastPose=null;
    ctx.globalAlpha*=.82;
  }
  ctx.drawImage(ghost?rim.canvas:layer.canvas,x-84*k,y-oy*k,168*k,144*k);
  ctx.restore();
}

// Poolside poses share the racing suit, face, limb proportions and water tint.
export function drawPoolside(ctx,avatar,pose,joints,x,y,u,line) {
  const k=u/100;
  paint(avatar,pose,joints,72,Math.round(2*(72+(line-y)/k)));
  lastPose=null;
  ctx.drawImage(layer.canvas,x-84*k,y-72*k,168*k,144*k);
}
