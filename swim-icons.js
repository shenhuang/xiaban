// Small, hand-pixelled signs. Render once at native resolution so the
// symbols use the same silhouettes on the pool deck and in the lesson.
const ink='#081435',paper='#fffff4',gold='#ffcd32',ice='#6ffaff',red='#ff5263';
const icons=new Map();
function sign(name) {
  const image=document.createElement('canvas');
  image.width=24;image.height=16;
  const c=image.getContext('2d');
  function box(color,x,y,w,h) {
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function ring(x,y,size) {
    box(paper,x+1,y,size-2,size);
    box(paper,x,y+1,size,size-2);
    box(ink,x+1,y+1,size-2,size-2);
  }
  if (name==='turn') {
    // Arrival at the tile wall, hook back towards the next length.
    box(ice,20,0,3,16);
    for (const y of [3,7,11]) box('#2461a6',20,y,3,1);
    box(gold,2,2,13,3);
    box(gold,13,3,4,3);
    box(gold,15,5,3,5);
    box(gold,13,9,4,3);
    box(gold,5,10,10,3);
    for(let i=0;i<5;i++) box(paper,1+i,11-i,2,1+i*2);
    box(paper,7,10,4,3);
  } else if (name==='flag') {
    box(gold,3,1,2,15);box(paper,3,1,1,15);
    for (let j=0;j<3;j++) for(let i=0;i<5;i++) {
      const x=5+3*i,y=1+3*j+(i===2?1:i>2?2:0);
      box((i+j)%2?ink:paper,x,y,3,3);
      if (j===2) box(gold,x,y+3,3,1);
    }
  } else if (name==='slip') {
    for (let i=0;i<9;i++) {
      box(red,7+i,i,3,1);box(red,15-i,i,3,1);
    }
    for(let i=0;i<3;i++) {
      box(ice,1+i*8,11,5,2);box(ice,5+i*8,13,3,2);
    }
  } else {
    // O2 and two air bubbles. Show a red slash when the tank is empty.
    box(paper,3,3,7,10);box(paper,2,4,9,8);
    box(ink,4,5,5,6);
    box(paper,12,8,5,1);box(paper,16,9,1,2);
    box(paper,12,10,5,1);box(paper,12,11,1,2);box(paper,12,13,5,1);
    ring(14,1,4);ring(20,5,3);
    if(name==='choke') for(let i=0;i<15;i++){
      box(ink,17-i,i,5,1);box(red,18-i,i,3,1);
    }
  }
  icons.set(name,image);
  return image;
}
export function swimIcon(c,name,x,y,height) {
  const h=Math.round(height),w=Math.round(1.5*h);
  c.imageSmoothingEnabled=false;
  c.drawImage(icons.get(name)||sign(name),Math.round(x-w/2),Math.round(y-h/2),w,h);
}

// Motion ticks lead the eye towards the correct wall. The turn arrow
// mirrors with the swimmer. A chequered flag always means no more taps.
export function wallSign(c,x,y,height,dir,finish,time,reduced,done=false) {
  const color=done?gold:finish?ice:gold;
  c.save();c.translate(Math.round(x),Math.round(y));
  c.scale(dir,1);
  const half=(done?1.14:1.77)*height;
  c.beginPath();
  c.moveTo(-half+.34*height,-.72*height);c.lineTo(half,-.72*height);
  c.lineTo(half-.34*height,.72*height);c.lineTo(-half,.72*height);
  c.closePath();c.fillStyle=ink;c.fill();
  c.lineWidth=Math.max(2,height*.085);c.strokeStyle=color;
  c.beginPath();c.moveTo(-half+.10*height,.66*height);c.lineTo(half-.37*height,.66*height);c.stroke();
  if (!done) {
    for (let i=0;i<3;i++) {
      const dx=(-1.32+.39*i)*height;
      c.globalAlpha=reduced?1:.32+.68*(.5+.5*Math.cos(time*11-i*1.5));
      c.lineWidth=.14*height;
      c.beginPath();c.moveTo(dx,-.3*height);c.lineTo(dx+.22*height,0);
      c.lineTo(dx,.3*height);c.stroke();
    }
    c.globalAlpha=1;
  }
  swimIcon(c,finish?'flag':'turn',done?0:.65*height,0,height);
  c.restore();
}

// A segmented speedometer, shared by the three timing examples.
export function lessonPace(c,speed,maxSpeed,color) {
  c.save();c.translate(104,111);
  c.fillStyle=ink;c.fillRect(-26,0,148,16);
  c.strokeStyle=color;c.lineWidth=2;
  const p=Math.min(1,speed/maxSpeed);
  c.beginPath();c.arc(-12,11,8,Math.PI,2*Math.PI);c.stroke();
  c.beginPath();c.moveTo(-12,11);c.lineTo(-12-7*Math.cos(p*Math.PI),11-7*Math.sin(p*Math.PI));c.stroke();
  const n=Math.round(13*p);
  for (let i=0;i<13;i++) {
    c.fillStyle=i<n?color:'#324775';c.fillRect(3+i*9,4,7,8);
  }
  c.restore();
}
