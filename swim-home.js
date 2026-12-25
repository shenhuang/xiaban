import {drawNatatorium,drawPoolSurface} from './natatorium.js?v=night118';
import {drawPoolside} from './butterfly-art.js?v=night118';

const {sin,cos,PI,min,max,round}=Math,tau=PI*2;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
const poses=['bench','edge','stretch'];
let remaining=[],last;

// Shuffle once per three visits. Keep the same swimmer on reloads of the
// artwork, font load and rotation. No race state or saved preferences.
export function nextPoolPose() {
  if (!remaining.length) remaining=poses.slice();
  const choices=remaining.filter(p=>p!==last);
  last=choices[Math.floor(Math.random()*choices.length)];
  remaining.splice(remaining.indexOf(last),1);
  return last;
}

// Fit between the logo and the launch buttons, including the bottom safe area.
// The same geometry positions the character selector and the swimmer.
export function poolHomeFrame(w,h,pose,limit,title) {
  const bench=pose==='bench',edge=pose==='edge';
  const beside=title && title.beside>=.175*w,short=h<440;
  const center=beside?min(.215*w,title.beside):.215*w;
  const floor=round(min(h*(short?.737:.764),limit-12));
  const headroom=max(h*(short?.458:.442),title&&!beside?title.below:0);
  const extent=bench?.828:edge?.88:1.024;
  const u=max(24,min((center-3)/(bench?.51:edge?.49:.54),(floor-headroom)/extent,334));
  const x=center-u*(bench?.12:edge?.04:0);
  const y=floor-u*(bench?.268:edge?.32:.464);
  const deck=edge?y+.065*u:floor;
  const unit=.76*u,line=round(deck+.08*unit);
  const wall=round(edge?x+.117*u:bench?x+.49*u:center+.66*u);
  return {pose,x,y,center,wall,line,unit,u,top:y-.56*u,bottom:min(limit-5,floor+7)};
}

// Elbow follows a curved path up from the knee. The fingertips meet the
// near corner of the mirrored lens, then the arm returns to its support.
function benchPose(t) {
  const k=t%5.8,reach=smooth((k-1.4)/.66)*(1-smooth((k-2.53)/.68));
  const lift=.8*sin(t*2.3)+2.2*reach;
  const face=[19-3*reach,-36-lift,.14+.1*reach+.033*sin(t*2)];
  const shoulder=[11-3*reach,-24-lift*.68];
  const tx=mix(32,face[0]-4,reach)+10*sin(PI*reach);
  const ty=mix(-7,face[1]-1,reach);
  const dx=tx-(shoulder[0]-2),dy=ty-(shoulder[1]-4);
  const wrist=Math.atan2(dy,dx)+Math.acos(min(1,Math.hypot(dx,dy)/38));
  return {hip:[0,0],shoulder,face,
    arm:[shoulder[0]-2+18*cos(wrist),shoulder[1]-4+18*sin(wrist),tx,ty],
    other:[24,-12,37,-6],leg:[21,-1,15,21,24,23],back:[24,-2,30,20,39,22.5]};
}

function edgePose(t) {
  const a=tau*t/1.62,lean=sin(2*t);
  function leg(far) {
    const q=a+(far?PI:0),swing=1.01-.82*cos(q);
    const kx=far?23:21,ky=(far?-3:0)-2.1*cos(q);
    const ax=kx+21*cos(swing),ay=ky+21*sin(swing);
    return [kx,ky,ax,ay,ax+9*cos(swing-.24),ay+9*sin(swing-.24)];
  }
  return {hip:[0,0],shoulder:[-7+lean,-25-.44*lean],face:[1+lean,-40-lean,.18+.07*sin(t*1.4)],
    arm:[-21,-12,-22,4.5,1],other:[5,-14,23,-6],leg:leg(false),back:leg(true)};
}

function stretchPose(t) {
  // Both arms open, swing forward and cross at different heights.
  const k=t%4.4,open=smooth(k/.83)*(1-smooth((k-1.07)/.75))+
    smooth((k-2.36)/.79)*(1-smooth((k-3.32)/.88));
  const cross=smooth((k-1.06)/.73)*(1-smooth((k-2.36)/.75));
  const sy=-26-.75*sin(t*2.85)-cross;
  function arm(side) {
    // Lead with the hands. Drop the elbows as they pass the camera so
    // the forearms never disappear behind a head-on projection.
    const across=side<0,bend=sin(PI*cross),rise=sin(PI*open)*(1-bend);
    return [side*(21+12*open-19*cross+4*bend+2*rise),sy+20-15*open-(across?19:10)*cross+12*bend+3*rise,
      side*(18+34*open-36*cross-16*bend*open+6*rise),sy+39-36*open-(across?41:32)*cross+7*rise];
  }
  return {hip:[0,0],shoulder:[0,sy],face:[2,sy-15,.05+.12*cross],
    arm:arm(-1),other:arm(1),leg:[9,23,11,43,19,43],back:[-10,22,-13,42,-19,42]};
}

function box(c,col,x,y,w,h) {
  c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function bench(c) {
  // Varnished slats, steel braces and a folded striped towel.
  box(c,'#102e5f59',-40,26,81,2);
  for (const x of [-32,3]) {
    box(c,'#0c2954',x,9,5,18);
    box(c,'#699aca',x+1,11,3,14);
    box(c,'#d4fbff',x+1,11,1,13);
    box(c,'#112749',x-3,24,11,3);
    box(c,'#77aec9',x-2,24,9,1);
  }
  box(c,'#132746',-39,5,52,7);
  box(c,'#a44f32',-38,6,50,5);
  box(c,'#fa9e46',-38,6,50,3);
  box(c,'#fff0aa',-38,6,50,1);
  box(c,'#713a39',-34,8,2,2);box(c,'#713a39',7,8,2,2);
  box(c,'#22385d',-26,2,17,17);
  box(c,'#76dce5',-25,3,15,15);
  box(c,'#ecffff',-25,3,12,14);
  box(c,'#bbecff',-22,4,2,13);
  box(c,'#23a8bb',-25,12,15,2);
  box(c,'#198aa3',-25,15,15,1);
}

function ripples(c,t,v) {
  for(const leg of [v.leg,v.back]) {
    const toe=leg[4],lift=smooth((18-leg[5])/13);
    for(let i=0;i<3;i++) {
      const x=toe-9+i*6+2*sin(7*t+i);
      box(c,i===0?'#9ffbff':'#fff',x,12+i%2,5,1);
      if (lift>0) box(c,'#e7ffff',x+i*2,11-lift*(i===1?10:5),2,2);
    }
  }
}
export function drawPoolHome(c,w,h,avatar,time,reduced,layout) {
  const {pose,x,y,u,unit,wall,line}=layout;
  const t=reduced?0:time,ppm=max(.5*u,w*.06);
  const edge=pose==='edge',seated=pose==='bench';
  const v=edge?edgePose(t):seated?benchPose(t):stretchPose(t);
  c.save();c.imageSmoothingEnabled=false;
  drawNatatorium(c,w,h,line,unit,wall,ppm,t,reduced,null,pose==='stretch');
  c.save();c.translate(x,y);c.scale(u/100,u/100);
  if (seated) bench(c);
  if (!edge) {
    const fy=seated?26:46;
    for(const a of [v.leg,v.back])box(c,'#0d357673',min(a[2],a[4])-3,fy-1,15,2);
  }
  c.restore();
  drawPoolside(c,avatar,pose,v,x,y,u,line);
  drawPoolSurface(c,w,h,line,unit,wall,ppm,t,reduced);
  if(edge) {
    c.translate(x,y);c.scale(u/100,u/100);
    ripples(c,t,v);
  }
  c.restore();
}
