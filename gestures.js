// Shared pixel gestures for live QTEs and the pause lessons.
const {PI,sin,cos,min,max,round}=Math,tau=PI*2;
const navy='#081435',gold='#ffcd32',ice='#6ffaff';
const clamp=x=>max(0,min(1,x));
export function circle(c,r,d,col,start=0,end=tau) {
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
export function tap(c,x,y,r,tint,beat,reduced) {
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
// Held touches need a release before the next down edge can count.
// Reverse the gesture and show an upward arrow instead of a ripple.
let raised;
export function lift(c,x,y,r,reduced,clock) {
  if (!raised) {
    raised=document.createElement('canvas');
    raised.width=raised.height=24;
    const g=raised.getContext('2d');
    g.imageSmoothingEnabled=false;
    hand ||= glove();
    g.drawImage(hand,0,4,18,20);
    for (const [color,extra] of [[navy,1],[gold,0]]) {
      g.fillStyle=color;
      g.fillRect(17-extra,2-extra,3+2*extra,11+2*extra);
      for (let i=0;i<4;i++) g.fillRect(17-i-extra,1+i-extra,3+2*i+2*extra,2+2*extra);
    }
  }
  const side=max(22,round(r*1.48));
  const t=reduced?1:.5-.5*cos(9*clock);
  c.drawImage(raised,round(x-side*.5),round(y-side*(.43+.18*t)),side,side);
}

// A single downward pulse, a sustained contact, or a raised fingertip.
export function lessonGesture(c,kind,age,still) {
  const hold=kind==='按住',release=kind==='松手';
  c.save();
  c.translate(294,26);
  c.fillStyle='#091337de';
  c.beginPath();c.arc(0,0,21,0,tau);c.fill();
  circle(c,19,2,hold?ice:gold);
  if (release) lift(c,0,0,18,still,min(age,.35));
  else if (hold) {
    const pulse=still?1:.5+.5*cos(8*age);
    c.fillStyle=ice;
    c.beginPath();c.arc(0,-6,6+pulse*2,0,tau);c.fill();
    hand ||= glove();
    c.drawImage(hand,-9,-7,20,22);
  } else tap(c,0,0,19,gold,clamp(1.3-age*2.5),still);
  c.restore();
}
