// The race uses real metres. Project them to a long lane, easing the last
// eight metres into a shorter glide so the wall arrives without a camera cut.
import {swimEnd,swimTempo,diveAngle} from './swim.js?v=night122';

const {min,max,sin,cos,PI,round}=Math,tau=2*PI;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
export const kickCycle=(p,beats=4)=>p*(1.3-.3*p)*beats%1;
export const kickBeats=b=>b.version>=4&&!b.perfectFlow?(b.drive<.4?2:3):4;
// Approximate when the extended fingertips cross the surface, from
// 91% through a shallow dive to 58% through a steep one.
export const diveContact=b=>b.angle==null?.67:.56+.35*Math.exp(-(b.angle-12)/17);
// Shallow entries skim forward. A steep entry needs more lift off the
// block before the hips roll over. Positive screen angles point down.
export const launchHeading=entry=>(18-.75*entry)*PI/180;
function distance(m,scale,near) {
  const d=max(0,m-42);
  return m*scale-(scale-near)*(d<=6?d*d/12:d-3);
}
// Compress both ends equally in a race. At the same pool tile swimmers
// on opposite lengths must meet even though they face different walls.
function raceDistance(m,scale,near) {
  return m<8 ? distance(50,scale,near)-distance(50-m,scale,near)
    :distance(m,scale,near)-5*(scale-near);
}
function follow(x,limit,margin) {
  const t=clamp((x-limit+margin)/(2*margin));
  return x<limit-margin?x:limit-margin*(1-t)**2;
}
export function poolFrame(b,w,h,reduced,finishTime=0,lane=null) {
  const {phase,stroke}=b,wall=phase==='wall',turn=phase==='turn',finish=phase==='finish';
  // Keep the same stroke amplitude and wake at the new top speed.
  const speed=b.speed/swimTempo(b);
  const size=min(w*.227,h*(lane?.19:.25),270),far=lane==='far';
  const line=round(h*(lane?.655:.58)-(far?max(size*1.58,h*.18):0)),u=far?.86*size:size;
  // A wider field keeps the other lane visible through small timing errors.
  const scale=reduced?max(size*.54,w*.08):lane?max(size*.80,w*.12):max(size*1.92,w*.27);
  const project=lane?raceDistance:distance;
  const near=min(.39*size,scale),span=project(b.poolLength,scale,near);
  const ppm=span/b.poolLength;
  const staging=phase==='ready'||phase==='aim'||phase==='set'||phase==='block'||phase==='start'||phase==='false';
  const end=turn||finish,length=b.lengths-(end?1:0);
  const dir=length%2?-1:1;
  const m=b.meters-length*b.poolLength,final=(length+1)*b.poolLength===swimEnd(b);
  const approach=final?b.poolLength:b.poolLength-2;
  // Keep a constant lane scale. Speed changes the action, not the position
  // of the tiles. The fade also smooths a sudden loss of momentum.
  const power=b.version>=4?.58*ease((speed-1)/4)+.42*ease(b.flow):1;
  const intensity=clamp(speed/5.4)*(.33+.67*power);
  const beats=kickBeats(b);
  let p=b.p,cycle=stroke,pose=phase,dy=0,impulse=0,pitch;
  // Keep the hand entry and the first underwater beat on the same arc.
  // Only the opening dive takes its angle from the pointer.
  const angled=b.angle!=null && !length && (phase==='dive'||phase==='kick');
  const angle=angled?b.angle*PI/180:0,steep=sin(angle)**2;
  const depth=angled?.025+.81*steep:.24;
  const travel=project(m,scale,near);
  let path=travel+u*(.56-1.28*ease(m/approach));
  let rush=.72*intensity,close=0,flip=false;
  if (staging) {
    if (phase==='start' || phase==='aim' && b.version<11) pose='set';
    dy=phase==='false'?-.76+1.21*ease(p*1.85):-.36;
    path=phase==='false'?u*(-.09+1.08*ease(p*1.6)):0;
  } else if (phase==='slip') {
    // Lose the back foot first. Let the hips pass the edge before dropping.
    path=u*(-.14+.7*ease(p));
    const skid=-.78+.075*ease(p/.43);
    dy=skid+(-.78+.68*p*p-.045*sin(PI*p)-skid)*ease((p-.34)/.35);
  } else if (phase==='splash') {
    dy=-.1+.58*ease(p/.27)-.48*ease((p-.44)/.56);
  } else if (phase==='dive') {
    path=travel+u*(-.18+.74*p);
    dy=-.77+(.77+depth)*p-(angled?.3+2.7*steep:1.96)*p*(1-p);
    if (b.version>=11) {
      // The front toes stay on the edge while the hips drive forwards.
      // Project the rest of the flight from the point of full extension.
      cycle=(b.angle-diveAngle(0))/(diveAngle(1)-diveAngle(0));
      path=p<=.16?u*(-.18+.51*(p/.16)**2):
        .33*u+(travel/p+.23*u)*(p-.16)/.84;
    } else cycle=null;
    if (angled) {
      // Keep the toes planted through extension. After the push from the
      // block, tip down to the angle of entry shown on the gauge.
      const heading=launchHeading(b.angle),push=b.version>=11?.16:0;
      const run=max(0,path/u-(push?.33:-.18));
      const arc=-.77+Math.tan(heading)*follow(run,.62,.24);
      dy=arc+(dy-arc)*ease((p-.30)/.26);
      const enter=ease((p-.34)/.27);
      pitch=heading*ease((p-push)/(.33-push))*(1-enter)+angle*enter*(1-.52*ease((p-.83)/.17));
    }
    rush=power*ease(p*2);
  } else if (phase==='kick') {
    cycle=kickCycle(p,beats);
    const snap=sin(tau*(cycle-.62)),arc=sin(PI*p);
    if (angled) pitch=.48*angle*(1-ease(p/.13));
    dy=(length?.20:depth)*(1-p)+arc*(.29+.38*power+.164*power*sin(tau*(cycle-.13)));
    impulse=.17*u*snap*intensity*ease(p*9)*ease((1-p)*6);
    rush=power*min(1,speed/7.5);
  } else if (wall||turn) {
    // Plant both soles before the rings meet. Keep the foot position fixed
    // at the centre throughout the QTE. On contact recoil, then snap wide.
    close=wall?ease((p-.025)/(b.version>=12?.30:.23)):1-ease((p-.19)/.78);
    rush=0;
    if (wall && p<.14) {
      const q=p/.14;
      path=span-u*.72-2*near*(1-q)**2;
      pose='glide';
      cycle=stroke+(1-stroke)*ease(q);
      p=q;
    } else {
      const plant=k=>.50+.095*ease((k-.40)/.60);
      const locked=b.version>=3 && b.wallTap!=null?max(.62,b.wallTap):1;
      p=turn?plant(locked)+(1-plant(locked))*ease((p-.13)/.87)
        :p<.40?.5*ease((p-.14)/.26):plant(p);
      pose='turn';
      flip=p>=.5;
      path=span-u*(flip?.26+.60*(p-.5):.72-.92*p);
      dy=.20*p;
    }
  } else if (phase==='choke') {
    dy=.55*sin(PI*p)+.025*sin(PI*p*8);
  } else if (finish) {
    // Stay in the last length's coordinate system. The hands keep the
    // same contact point as the final glide while the hips swing under.
    path=span-.72*u;
    pose='hang';
    p=clamp(finishTime/.84);
    close=ease((finishTime-.06)/.74);
    rush=0;
  } else if (swimEnd(b)-b.meters<1.5) {
    pose='glide';
    p=1-clamp((swimEnd(b)-b.meters)/1.5);
    rush*=1-ease(p);
  } else {
    const q=b.breathCycle;
    pose=q!=null&&q>0?'breath':'fly';
    p=pose==='breath'?.18+(q-.18)*ease((b.clock-b.resultAt)/.09):cycle;
    const strength=ease((m-5)/3)*ease(((final?48.5:48)-m)/1.55)*intensity;
    // Coast into the catch, drive through the pull and skim into entry.
    // The forward impulse is split between swimmer travel and scrolling.
    const a=tau*(cycle-.435);
    impulse=u*strength*(.171*sin(a)+.078*sin(2*a+.65));
    dy=strength*(.137*cos(tau*(cycle-.135))+.037*sin(2*a)-.051*cos(tau*cycle));
    if (pose==='breath') dy-=.045*sin(PI*clamp((p-.18)/.54))**2;
    rush*=ease(((final?48.5:48)-m)/1.45);
  }
  if (reduced) {impulse=0;close=0;rush=0;}
  // Approach the wall framing in screen space. Interpolating a large
  // world offset near the end would drag the swimmer backwards on phones.
  const stop=.76*w-span,start=(length?.24:.28)*w;
  const arrival=.76*w-.72*u-(final?0:2*near);
  const focus=.425*w+(arrival-.425*w)*ease((m-14)/(approach-14));
  const pan=follow(focus-path-.48*impulse,start,w*.054);
  const cam=staging?start:wall||end?stop:max(stop,pan);
  const origin=dir>0?cam:w-cam-span;
  const x=dir>0?cam+path+impulse:w-cam-path-impulse;
  const meterX=x-dir*.52*impulse;
  const magnification=finish?(lane?min(1.85,.237*h/u):min(2.14,.48*h/u)):min(h<440?2.43:3.18,.632*w/u);
  const zoom=1+close*(magnification-1);
  const wallX=(dir>0?.76:.24)*w,wallY=line+.087*u;
  const centerX=finish?w*.5+dir*max(.33*u*magnification,w*(.5-.24*magnification)):w*.5;
  const centerY=finish?h*(lane?.64:.53)+.087*u*magnification:h*(h<440?.568:.536);
  const targetX=wallX+(centerX-wallX)*close,targetY=wallY+(centerY-wallY)*close;
  return {line,u,ppm,origin,x,meterX,dy,dir:flip?-dir:dir,pose,p,pitch,cycle,intensity,power,beats,
    rush:dir*rush,zoom,close,wallX,wallY,targetX,targetY};
}
