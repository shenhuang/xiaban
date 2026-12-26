import {circle,tap,lift} from './gestures.js?v=night120';
import {swimIcon,wallSign} from './swim-icons.js?v=night120';
import {diveAngle,diveGrade,diveBands,breathTarget,breathGrade} from './swim.js?v=night122';

// Draw in screen coordinates. The fixed target and the symbols stay legible
// even when the camera is moving or the player has reduced motion enabled.
const {PI,sin,cos,min,max,round}=Math,tau=PI*2;
const navy='#081435',gold='#ffcd32',ice='#6ffaff',white='#fffff4';
// Launch and breathing share one palette. Wall timing keeps its gold rings.
const hot='#ff334f',scarlet='#ff5263';
export const gradeInk=grade=>grade==='PERFECT'?scarlet:grade==='GREAT'?gold:ice;
const clamp=x=>max(0,min(1,x));
export function words(c,text,x,y,size,color=white,limit) {
  c.font=round(size)+'px Arcade, sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  c.lineJoin='round';
  c.lineWidth=max(3,round(size*.18));
  c.strokeStyle=navy;
  c.fillStyle=color;
  c.strokeText(text,round(x),round(y+1),limit);
  c.fillText(text,round(x),round(y),limit);
}
function band(c,x,y,w,h,color) {
  const k=min(h*.34,w*.2);
  c.fillStyle=color;
  c.beginPath();
  c.moveTo(x+k,y);c.lineTo(x+w,y);c.lineTo(x+w-k,y+h);c.lineTo(x,y+h);
  c.closePath();c.fill();
}
// The gauge shows the angle of entry, measured down from horizontal.
// Anchor it above the shoulder so the red midpoint sits at the waterline.
export function diveCue(c,b,w,h,f,reduced,demo,missed=false) {
  const size=demo?11:min(32,max(15,min(w,h)*.054));
  const x=f.x+max(f.u*.52,f.u*.35+13);
  const r=max(1,min(w-x-size*3.35,h*.445,300)),unit=max(demo?.72:1,r/138);
  const angle=p=>diveAngle(p)*PI/180,middle=angle(.5);
  const y=f.line-r*sin(middle);
  const {greatStart:a,perfectStart:g,perfectEnd:z,greatEnd:e}=diveBands(b.version);
  const ready=b.phase==='ready',grade=diveGrade(b.p,b.version),perfect=!ready&&grade==='PERFECT';
  const tint=ready?white:gradeInk(grade),bandWidth=max(demo?7:10,.105*r);
  c.save();
  c.translate(x,y);
  c.beginPath();c.moveTo(0,0);
  c.arc(0,0,r,angle(0),angle(1));c.closePath();
  c.fillStyle='#03133475';c.fill();
  circle(c,r,bandWidth+7*unit,navy,angle(0)-.025,angle(1)+.025);
  for (const [lo,hi,col] of [[0,a,ice],[a,g,gold],[g,z,hot],[z,e,gold],[e,1,ice]]) {
    circle(c,r,bandWidth,col,angle(lo)+.008,angle(hi)-.008);
    circle(c,r+bandWidth*.33,bandWidth*.22,'#fff9',angle(lo)+.008,angle(hi)-.008);
  }
  // A fixed sight mark on the far side of the rail leaves room for
  // the moving arrowhead. Its tip touches the centre of the red arc.
  c.save();
  c.rotate(middle);
  const edge=r+bandWidth*.5;
  c.strokeStyle=navy;c.lineWidth=unit*2.5;c.lineJoin='round';
  c.beginPath();c.moveTo(edge,0);c.lineTo(edge+unit*11,-unit*7);
  c.lineTo(edge+unit*11,unit*7);c.closePath();
  c.fillStyle=perfect?white:hot;c.stroke();c.fill();
  c.restore();
  if (!ready) {
    // A short trailing sector makes the one-way sweep visible in motion.
    if (!reduced && b.version>=11 && b.p>0) {
      c.beginPath();c.moveTo(0,0);
      c.arc(0,0,r-bandWidth,angle(max(0,b.p-.14)),angle(b.p));
      c.closePath();c.fillStyle='#d7ffff58';c.fill();
    }
    c.save();
    c.rotate(angle(b.p));
    c.strokeStyle=navy;c.lineWidth=3*unit;c.lineJoin='round';
    c.beginPath();c.moveTo(0,-3*unit);
    c.lineTo(r-bandWidth*1.4,-2*unit);c.lineTo(r-bandWidth*1.4,-7*unit);
    c.lineTo(r,0);c.lineTo(r-bandWidth*1.4,7*unit);
    c.lineTo(r-bandWidth*1.4,2*unit);c.lineTo(0,3*unit);
    c.closePath();c.fillStyle=perfect?scarlet:white;c.stroke();c.fill();
    c.restore();
    const tx=.07*r,ty=.9*r;
    band(c,tx-1.56*size,ty-.74*size,3.12*size,1.48*size,navy);
    words(c,round(diveAngle(b.p))+'°',tx,ty,size,tint);
  }
  circle(c,6*unit,9*unit,navy);
  circle(c,6*unit,3*unit,tint);
  circle(c,1.5*unit,3*unit,white);
  const mark=r+size*2.46,mx=mark*cos(middle),my=mark*sin(middle),handSize=size*1.56;
  if (b.held) lift(c,mx,my,handSize,reduced,b.clock);
  else if (perfect && !missed) tap(c,mx,my,handSize,scarlet,sin(PI*(b.p-g)/(z-g))**2,reduced);
  c.restore();
}
// Older races start at the lights. Keep the same release and tap signs.
export function startLights(c,b,x,y,size,reduced) {
  const go=b.phase==='start',tint=go?'#75ffb3':b.phase==='false'?scarlet:gold;
  band(c,x-2.5*size,y-.9*size,5*size,1.8*size,navy);
  for (let i=-1;i<=1;i++) {
    c.beginPath();
    c.arc(x+i*size*1.26,y,size*.49,0,tau);
    c.fillStyle=b.phase==='block'?'#5475a3':tint;c.fill();
  }
  if (b.held) lift(c,x+3.55*size,y,size,reduced,b.clock);
  else if (go) tap(c,x+3.55*size,y,size,tint,1,reduced);
}

export function stumble(c,b,x,y,size,reduced) {
  const slip=b.phase!=='choke';
  const t=slip?b.clock-b.resultAt:b.phaseTime;
  const z=reduced?size:size*(1+.15*sin(PI*clamp(t/.24)));
  c.save();c.translate(round(x),round(y));
  band(c,-1.19*z,-.77*z,2.38*z,1.54*z,navy);
  swimIcon(c,slip?'slip':'choke',0,0,z);
  if (!slip) {
    c.fillStyle=scarlet;
    c.fillRect(-1.10*z,.64*z,1.88*z*(1-b.p),max(2,z*.085));
  }
  c.restore();
}

function streaks(c,r,phase,strength,impact) {
  c.save();
  c.globalAlpha*=strength;
  for (let i=0;i<40;i++) {
    const a=i*2.39996,k=(i*.34+phase)%1;
    const near=r*(impact?.84+phase*1.7+k:1.4+k*2.85),far=near+r*(.28+i%6*.21);
    const dx=cos(a),dy=sin(a),d=r*(i%4===2?.094:.043);
    c.fillStyle=i%3===0?(impact?gold:ice):'#ffffffb8';
    c.beginPath();c.moveTo(near*dx,near*dy);
    c.lineTo(far*dx-dy*d,far*dy+dx*d);
    c.lineTo(far*dx+dy*d,far*dy-dx*d);
    c.fill();
  }
  c.restore();
}
function focus(c,w,h,r,t) {
  if (t<=0) return;
  c.save();
  c.globalAlpha=t;
  const shade=c.createRadialGradient(0,0,r*.5,0,0,max(w,h)*.58);
  shade.addColorStop(0,'#000c2d0a');
  shade.addColorStop(.48,'#06113581');
  shade.addColorStop(1,'#040924e6');
  c.fillStyle=shade;
  c.fillRect(-w,-h,w*2,h*2);
  c.restore();
}
// Replace the oxygen display before zooming in. The moving chevrons
// point to this length's wall. The hand appears only once a tap can count.
export function approachCue(c,b,w,h,f,reduced,demo,finish,duel=false) {
  const size=demo?17:min(46,max(24,min(w,h)*.073));
  const x=demo && finish?w-43:max(2*size,min(w-2*size,f.meterX));
  // Leave the far lane unobstructed when the opponent kicks towards us.
  const y=demo && finish?19:duel && !demo?f.line+min(h*.214,f.u*1.22):f.line-max(f.u*.96,size*1.92);
  wallSign(c,x,y,size,f.dir,finish,b.phaseTime,reduced);
  if (!finish && b.held) {
    const handX=x<w/2?x+size*2.63:x-size*2.63;
    lift(c,handX,y,size,reduced,b.clock);
  }
}
function target(c,b,r,good,reduced) {
  const d=max(1.4,r*.067),diff=(b.wallStart+b.wallEnd)/2-b.p;
  const moving=r*(reduced?1.86:3.65)**(diff/.42),color=good?gold:ice;
  // Gold strike zone with four inward-pointing marks. The contracting
  // leading edge passes all the way through and keeps shrinking if missed.
  circle(c,r,d*3.7,navy);
  circle(c,r,d*2,gold);
  circle(c,r-d,d*.56,white);
  c.save();
  for(let i=0;i<4;i++) {
    c.rotate(PI*.5);
    const x=r+d*(good?1.4:2.8);
    c.fillStyle=gold;c.strokeStyle=navy;c.lineWidth=d*.67;
    c.beginPath();c.moveTo(x,0);c.lineTo(x+d*3.4,-d*2.25);
    c.lineTo(x+d*3.4,d*2.25);c.closePath();c.stroke();c.fill();
  }
  c.restore();
  circle(c,moving,d*4,good?'#ffac344a':'#68f6ff52');
  circle(c,moving,d*2.2,navy);
  circle(c,moving,d*1.37,good?white:ice);
  if(moving>r*1.13) for(let i=0;i<4;i++) {
    const a=i*PI*.5+.29;
    circle(c,moving+d*1.97,d*.78,white,a,a+.91);
  }
  if(b.held) lift(c,0,0,r*.86,reduced,b.clock);
  else if(b.p>=b.wallReady) tap(c,0,0,r*.88,color,(.5+.5*cos(tau*diff/.21))**2,reduced);
}
export function wallCue(c,b,w,h,f,reduced,demo) {
  const {targetX:x,targetY:y,close}=f,wall=b.phase==='wall';
  const active=wall&&b.wallTap==null;
  const r=min(w,h)*(demo?.128:.108),age=b.clock-b.resultAt;
  const miss=b.result==='MISS',perfect=b.result==='PERFECT';
  const good=b.p>=b.wallStart && b.p<=b.wallEnd;
  c.save();
  c.translate(x,y);
  if (active) {
    const show=clamp((b.p-.105)/.092);
    focus(c,w,h,r,close*.95);
    if (!reduced) streaks(c,r,b.p*1.6,.44*close,false);
    c.save();
    c.globalAlpha*=show;
    target(c,b,r,good,reduced);
    c.restore();
  } else if (!miss && !reduced && age>=0 && age<.30) {
    const t=age/.30;
    const tint=perfect?gold:ice;
    focus(c,w,h,r,close*(1-t));
    streaks(c,r,t,1-t,true);
    c.globalAlpha*=(1-t)**2;
    circle(c,r*(1+2*t),r*.27,tint);
    circle(c,r*(1+2*t),r*.13,white);
    circle(c,r*(.78+1.1*t),r*.05,white);
    c.fillStyle=perfect?'#fff5ad75':'#b5f6ff55';
    c.fillRect(-w,-h,2*w,2*h);
  }
  c.restore();
}
// The red cap is short. Use the entire yellow approach to preview the
// tap, then drain the red ring over the exact remaining PERFECT time.
export function breathCue(c,b,w,h,f,reduced,demo,missed=false) {
  const {goldStart:a,goldEnd:z,oxygen:n}=b,breathing=b.phase==='breath';
  const target=breathTarget(b),stop=b.version>=7?1:z;
  const grade=breathGrade(b),ready=!breathing && grade==='PERFECT';
  const late=!breathing && n>stop,prepare=!breathing && n>=a && n<target;
  const size=demo?11:min(29,max(15,min(w,h)*.046));
  const span=min(w*.48,size*10),d=max(7,round(size*.65));
  const r=demo?16:size*1.26;
  const badge=demo?13:round(size*1.16);
  const left=round(max(badge*2.22+5,min(w-span-2.65*r,f.meterX-span*.5)));
  const y=round(f.line-max(f.u*(demo?.86:.98),d*3.6));
  c.save();
  c.translate(left,y);
  const accent=ready?scarlet:prepare||late?gold:ice;
  const ox=-badge*1.04;
  band(c,ox-badge*1.08,d*.5-badge*.76,badge*2.36,badge*1.52,navy);
  swimIcon(c,'air',ox,d*.5,badge);
  c.fillStyle=accent;
  c.fillRect(ox-.95*badge,d*.5+badge*.61,1.7*badge,max(1,round(badge*.09)));
  c.fillStyle=navy;c.fillRect(-3,-3,span+6,d+6);
  c.fillStyle='#1f4067';c.fillRect(0,0,span,d);
  c.fillStyle='#3de8e8';c.fillRect(0,0,min(a,n)*span,d);
  c.fillStyle=gold;c.fillRect(a*span,0,(1-a)*span,d);
  if (n>a) {
    c.fillStyle='#fff397';c.fillRect(a*span,0,(n-a)*span,d);
  }
  c.fillStyle=hot;c.fillRect(target*span,0,(stop-target)*span,d);
  if (n>target) {
    c.fillStyle='#ff8494';c.fillRect(target*span,0,(min(stop,n)-target)*span,d);
  }
  c.fillStyle='#ffffff66';c.fillRect(0,0,span,d*.26);
  c.fillStyle=navy;
  for (const edge of [a,z]) if(edge<1)c.fillRect(round(edge*span)-1,0,2,d);
  c.fillRect(n*span-2.5,-5,5,d+10);
  c.fillStyle=white;c.fillRect(n*span-1,-4,2,d+8);
  // Keep the actual contact point visible while the oxygen bar resets.
  if (breathing) {
    const hit=round(span*b.spent);
    c.fillStyle=navy;
    c.fillRect(hit-4,-d,9,d);
    c.fillStyle=gradeInk(b.result);
    c.fillRect(hit-2,2-d,5,d-4);
  }
  const age=b.phaseTime;
  const progress=clamp((n-a+.16)/.16);
  const blink=breathing && b.spent>=a && age<.24;
  if ((!breathing && progress>0)||blink) {
    const x=min(span+1.28*r,w-left-1.32*r);
    c.translate(x,d*.5);
    if (blink) {
      c.globalAlpha=1-age/.24;
      circle(c,r*(reduced?1:1+age*4),size*.22,gradeInk(b.result));
    } else {
      c.globalAlpha=clamp(progress*3);
      c.fillStyle=navy;
      c.beginPath();c.arc(0,0,r,0,tau);c.fill();
      circle(c,r,3,'#0c2544');
      circle(c,r*.90,2,'#457797');
      if (ready||late) {
        const remaining=late?(1-n)/(1-stop):(stop-n)/(stop-target);
        const tint=late?gold:scarlet;
        circle(c,r,2.5,tint);
        circle(c,r*.90,size*.18,tint,-PI/2,-PI/2+tau*remaining);
        if (b.held) lift(c,0,0,r*.87,reduced,b.clock);
        else if(!missed) tap(c,0,0,r*.9,tint,sin(PI*remaining)**2,reduced);
      } else {
        const lead=prepare?(target-n)/(target-a):1,tint=prepare?gold:ice;
        const radius=r*(reduced?1:1+.24*(1-progress+lead));
        circle(c,radius,2.2,tint);
        for(const dir of [-1,1]) {
          c.save();c.scale(dir,1);
          c.strokeStyle=tint;c.lineWidth=size*.18;
          c.beginPath();c.moveTo(.54*r,-.29*r);c.lineTo(.24*r,0);c.lineTo(.54*r,.29*r);c.stroke();
          c.restore();
        }
      }
    }
  }
  c.restore();
}
