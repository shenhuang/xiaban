import {diveAngle,diveGrade,diveBands,breathTarget,breathGrade} from './swim.js?v=night119';
import {launchHeading} from './swim-camera.js?v=night119';

// Draw in screen coordinates. The fixed target and the words stay legible
// even when the camera is moving or the player has reduced motion enabled.
const {PI,sin,cos,min,max,round}=Math,tau=PI*2;
const navy='#081435',gold='#ffcd32',ice='#6ffaff',white='#fffff4',red='#ff795d';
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
function circle(c,r,d,col,start=0,end=tau) {
  c.beginPath();
  c.arc(0,0,max(1,r),start,end);
  c.strokeStyle=col;
  c.lineWidth=d;
  c.stroke();
}
// The same pixel glove for all three gestures. Keep the fingertip over
// the mark while the wrist lifts, compresses and springs back.
let hand;
function glove() {
  const img=document.createElement('canvas');
  img.width=20;img.height=22;
  const c=img.getContext('2d'),ink={x:'#161431',w:'#fffff7',s:'#a3c2eb',d:'#5677ac'};
  [
    '       xxx',
    '      xwwwx',
    '      xwwwx',
    '      xwwwx',
    '      xwwwx',
    '      xwwwxxxx',
    '      xwwwxwwxxxx',
    '      xwwwxwwxwwxxx',
    '  xxx xwwwxwwxwwxwsx',
    ' xwwwxxwwwswwswwswsx',
    ' xwwwwxwwwwwwwwwwwsx',
    ' xswwwwwwwwwwwwwwwsx',
    '  xswwwwwwwwwwwwwssx',
    '   xswwwwwwwwwwwwssx',
    '    xswwwwwwwwwwssx',
    '     xwwwwwwwwwssx',
    '      xssssssssdxx',
    '      xxxxxxxxxxx',
    '      xwwwwwwwwsx',
    '      xssssssssdx',
    '      xxxxxxxxxxx'
  ].forEach((row,y)=>[...row].forEach((key,x)=>{
    if(key!==' ') {c.fillStyle=ink[key];c.fillRect(x,y,1,1);}
  }));
  return img;
}
function tap(c,x,y,r,tint,beat,reduced) {
  const press=reduced?1:clamp(beat),tip=-.27*r;
  const width=round(max(18,r*1.17)*(1-.09*press)),height=round(width*1.1);
  c.save();
  c.translate(x,y);
  c.imageSmoothingEnabled=false;
  c.save();
  c.globalAlpha*=clamp(press*3);
  c.translate(0,tip);
  const radius=r*(.18+.09*press);
  circle(c,radius,max(3,.16*r),navy);
  circle(c,radius,max(1.5,.084*r),tint);
  if (press>.38) {
    c.beginPath();
    for(const a of [-1,0,1]) {
      const u=sin(a),v=-cos(a),end=r*(.44+.15*press);
      c.moveTo(u*r*.37,v*r*.37);c.lineTo(u*end,v*end);
    }
    c.lineWidth=max(3,r*.15);c.strokeStyle=navy;c.stroke();
    c.lineWidth=max(1.6,r*.075);c.strokeStyle=tint;c.stroke();
  }
  c.restore();
  hand ||= glove();
  c.drawImage(hand,round(-width*.425),round(tip-.36*r*(1-press)),width,height);
  c.restore();
}
// Point along the push off the block. Label the later angle of entry
// separately, clear of both ends of the sweep.
export function diveCue(c,b,w,h,f,reduced,demo) {
  const size=min(32,max(15,min(w,h)*.054));
  const x=f.x+max(f.u*.52,f.u*.35+13),y=f.line-f.u*.77;
  const r=max(1,min(w-x-size*4.05,h*(demo?.4:.34),280)),unit=max(demo?.72:1,r/138);
  const hintY=min(.89*h,f.line+max(1.25*f.u,r*.77));
  if (b.phase==='ready') {
    if (!demo) words(c,b.held?'先松手，再点一下':'只有一次，进红区轻点',w*.5,hintY,size,white,w*.9);
    return;
  }
  const {greatStart:a,perfectStart:g,perfectEnd:z,greatEnd:e}=diveBands(b.version);
  const angle=p=>launchHeading(diveAngle(p));
  const grade=diveGrade(b.p,b.version),perfect=grade==='PERFECT';
  const tint=gradeInk(grade);
  const bandWidth=max(10,.105*r);
  c.save();
  c.translate(x,y);
  c.beginPath();c.moveTo(0,0);
  c.arc(0,0,r,angle(1),angle(0));c.closePath();
  c.fillStyle='#03133475';c.fill();
  circle(c,r,bandWidth+7*unit,navy,angle(1)-.025,angle(0)+.025);
  for (const [lo,hi,col] of [[0,a,ice],[a,g,gold],[g,z,hot],[z,e,gold],[e,1,ice]]) {
    circle(c,r,bandWidth,col,angle(hi)+.008,angle(lo)-.008);
    circle(c,r+bandWidth*.33,bandWidth*.22,'#fff9',angle(hi)+.008,angle(lo)-.008);
  }
  // A fixed sight mark on the far side of the rail leaves room for
  // the moving arrowhead. Its tip touches the centre of the red arc.
  c.save();
  c.rotate(angle(.5));
  const edge=r+bandWidth*.5;
  c.strokeStyle=navy;c.lineWidth=unit*2.5;c.lineJoin='round';
  c.beginPath();c.moveTo(edge,0);c.lineTo(edge+unit*11,-unit*7);
  c.lineTo(edge+unit*11,unit*7);c.closePath();
  c.fillStyle=perfect?white:hot;c.stroke();c.fill();
  c.restore();
  c.save();
  c.rotate(angle(b.p));
  c.strokeStyle=navy;c.lineWidth=3*unit;c.lineJoin='round';
  c.beginPath();c.moveTo(0,-3*unit);
  c.lineTo(r-bandWidth*1.4,-2*unit);c.lineTo(r-bandWidth*1.4,-7*unit);
  c.lineTo(r,0);c.lineTo(r-bandWidth*1.4,7*unit);
  c.lineTo(r-bandWidth*1.4,2*unit);c.lineTo(0,3*unit);
  c.closePath();c.fillStyle=perfect?scarlet:white;c.stroke();c.fill();
  c.restore();
  circle(c,6*unit,9*unit,navy);
  circle(c,6*unit,3*unit,tint);
  circle(c,1.5*unit,3*unit,white);
  if (perfect && !b.held) {
    const mark=r+size*2.46;
    tap(c,mark*cos(angle(.5)),mark*sin(angle(.5)),size*(demo?1.22:1.56),scarlet,
      sin(PI*(b.p-g)/(z-g))**2,reduced);
  }
  if (!demo) {
    const tx=.52*r,ty=.15*r+1.35*size;
    band(c,tx-2.65*size,ty-.74*size,5.3*size,1.48*size,navy);
    words(c,'入水 '+round(diveAngle(b.p))+'°',tx,ty,size,tint);
    const hint=b.held?'先松手，再点一下':b.version>=11?'只有一次，进红区轻点':'指针进红区，轻点跳发';
    words(c,hint,w*.5-x,hintY-y,size,perfect?scarlet:white,w*.9);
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
export function approachCue(c,b,w,h,f,reduced,demo,finish) {
  const s=demo?13:min(32,max(16,min(w,h)*.054)),d=f.dir;
  const y=f.line-max(f.u*.93,s*2.62);
  const x=max(s*3.9,min(w-s*3.9,f.meterX));
  c.save();
  c.translate(round(x),round(y));
  const color=finish?ice:gold;
  band(c,-s*3.65,-s*.84,s*7.3,s*1.68,navy);
  band(c,-s*3.55,s*.69,s*6.96,s*.15,color);
  words(c,finish?'最后冲刺':'准备蹬壁',-d*.84*s,-s*.06,s,white,s*4.25);
  c.scale(d,1);
  for(let i=0;i<3;i++) {
    const offset=s*(1.5+i*.49);
    c.globalAlpha=reduced?1:.32+.68*(.5+.5*cos(b.phaseTime*11-i*1.5));
    c.strokeStyle=color;c.lineWidth=s*.21;c.beginPath();
    c.moveTo(offset,-.43*s);c.lineTo(offset+.31*s,-.06*s);c.lineTo(offset,.31*s);
    c.stroke();
  }
  c.restore();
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
  if(b.held) words(c,'松手',0,0,r*.52,red);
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
    if (!demo) {
      const size=min(r*.51,33),label=good?'蹬壁！':'蹬壁';
      const by=min(h*.885-y,r*1.84);
      band(c,-size*2.12,by-size*.76,size*4.24,size*1.52,navy);
      band(c,-size*1.97,by+size*.61,size*3.71,size*.14,good?gold:ice);
      words(c,label,0,by,size,good?gold:white);
    }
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
export function breathCue(c,b,w,h,f,reduced,demo) {
  const {goldStart:a,goldEnd:z,oxygen:n}=b,breathing=b.phase==='breath';
  const target=breathTarget(b),stop=b.version>=7?1:z;
  const grade=breathGrade(b),ready=!breathing && grade==='PERFECT';
  const late=!breathing && n>stop,prepare=!breathing && n>=a && n<target;
  const size=demo?11:min(29,max(15,min(w,h)*.046));
  const span=min(w*.48,size*10),d=max(7,round(size*.65));
  const r=demo?16:size*1.26;
  const left=round(max(8,min(w-span-2.65*r,f.meterX-span*.5)));
  const y=round(f.line-max(f.u*(demo?.86:.98),d*3.6));
  c.save();
  c.translate(left,y);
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
  if (!demo || ready || late) {
    const age=b.phaseTime;
    const label=late?'快换气！':ready?'换气！':prepare?'准备换气':'氧气';
    if(!demo && !breathing) words(c,label,span*.28,-size*1.13,size,ready?scarlet:late||prepare?gold:white,span*.64);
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
          tap(c,0,0,r*.9,tint,sin(PI*remaining)**2,reduced);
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
  }
  c.restore();
}
