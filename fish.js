// The searchlight, jacket opening and suit all use the same pixel badge.
const navy='#10153b',gold='#ffce38',white='#fffade';
let badge;
function fish(c,x,y,scale) {
  if (!badge) {
    badge=document.createElement('canvas');
    badge.width=18;badge.height=11;
    const b=badge.getContext('2d'),colors={'#':navy,y:'#ffdf31',o:'#fc6422',w:'#fffbc0'};
    [
      '.......#######....',
      '###...#ooyyyoo#...',
      '#wy###oywwwwyyo#..',
      '#yyy#oyyyyyy##yo#.',
      '.#yyyyyyyyyy##yy#.',
      '.#oyyyyyyyyyyyyyo#',
      '.#yyyyyyyyyyyyyo#.',
      '#yyy#oyyyyyyyyoo#.',
      '#yo###ooyyyyoo##..',
      '###...##oooo##....',
      '........####......'
    ].forEach((row,j)=>[...row].forEach((p,i)=>{
      if (colors[p]) { b.fillStyle=colors[p];b.fillRect(i,j,1,1); }
    }));
  }
  c.drawImage(badge,Math.round(x-9*scale),Math.round(y-5.5*scale),18*scale,11*scale);
}

function ease(t) {
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
function shape(c,fill,stroke,...points) {
  c.beginPath();
  for(let i=0;i<points.length;i+=2) c.lineTo(Math.round(points[i]),Math.round(points[i+1]));
  c.closePath();c.fillStyle=fill;c.fill();
  if (stroke) {c.lineWidth=2;c.strokeStyle=stroke;c.stroke();}
}
function circle(c,x,y,r,color) {
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function shine(c,x,y,r,color) {
  const glow=c.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
  circle(c,x,y,r,glow);
}
function star(c,x,y,s) {
  c.fillStyle=white;
  c.fillRect(x-1,y-s,2,2*s);
  c.fillRect(x-s,y-1,2*s,2);
  if (s>4) c.fillRect(x-2,y-2,4,4);
}

// Use a repeating skyline strip, with faster towers in the foreground.
// The little lit towers can stand in for the panorama while it loads.
function towers(c,w,h,t) {
  for (let i=0,x=-Math.floor(t*47)%47;x<w;i++,x+=47) {
    const n=(i+Math.floor(t))%5,y=h-[25,37,18,51,26][n];
    c.fillStyle='#111845';c.fillRect(x,y,42,h-y);c.fillRect(x+7,y-5,28,6);
    c.fillStyle='#576fca';c.fillRect(x,y,42,2);c.fillRect(x+40,y,2,h-y);
    for(let j=0;j<6;j++) {
      c.fillStyle=j===2?'#fba256':'#62bffe';
      for(let k=0;k<6;k++) if ((k*3+j+n)%4===0) c.fillRect(x+4+j*6,y+6+k*8,3,4);
    }
  }
}
export function drawFlightCard(canvas,sheet,city,t) {
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.imageSmoothingEnabled=false;
  c.fillStyle='#14296a';c.fillRect(0,0,w,h);
  if (city) {
    const span=Math.round(city.width*h/465);
    for(let x=-Math.floor(t*24)%span;x<w;x+=span)
      c.drawImage(city,0,0,city.width,465,x,0,span,h);
    c.fillStyle='#110e4844';c.fillRect(0,0,w,h);
  }
  for(let i=0;i<6;i++) {
    const x=w-Math.round(i*97+t*145)%(w+32);
    c.fillStyle=i%2?'#fcf6bba8':'#a1faff99';
    c.fillRect(x,26+i*19,10+(i%3)*6,2);
  }
  towers(c,w,h,t);
  const size=Math.min(w*.96,h*1.54);
  const x=(w-size)*.5+Math.sin(t*1.7)*size*.035, y=h*.47+Math.sin(2.9*t)*h*.048;
  shine(c,w*.52,y,size*.48,'#64e9ff9c');
  c.drawImage(sheet,256*(Math.floor(t*9)%4),0,256,176,Math.round(x),Math.round(y-size*80/256),size,size*176/256);
}

function terrace(c,city,t) {
  const sky=c.createLinearGradient(0,0,0,326);
  sky.addColorStop(0,'#060d3a');sky.addColorStop(60/326,'#081343');
  sky.addColorStop(.62,'#1864b8');sky.addColorStop(1,navy);
  c.fillStyle=sky;c.fillRect(0,0,360,326);
  if (city) {
    c.drawImage(city,280,0,1180,720,0,60,360,220);
    const fade=c.createLinearGradient(0,60,0,280);
    fade.addColorStop(0,'#081343');fade.addColorStop(.29,'#170e5244');fade.addColorStop(1,'#0b123790');
    c.fillStyle=fade;c.fillRect(0,60,360,220);
  } else towers(c,360,235,0);
  for(let i=0;i<70;i++) {
    const x=i*161%359,y=(i*i*37+19*i+7)%123;
    c.fillStyle=i%3?'#95c9fc':'#fef4bf';c.fillRect(x,y,1,1);
    if (i%9===1) star(c,x,y,Math.round(2+1.5*Math.sin(3*t+i)));
  }
  // Roof ledge, illuminated rail and perspective seams.
  c.fillStyle='#151e49';c.fillRect(0,267,360,59);c.fillRect(0,237,360,6);
  c.fillStyle='#98d5ff';c.fillRect(0,237,360,2);
  for(let x=6;x<360;x+=42){
    c.fillStyle=navy;c.fillRect(x,241,5,30);
    c.fillStyle='#487abb';c.fillRect(x,241,2,30);
  }
  c.fillStyle='#40548a';c.fillRect(0,271,360,55);
  c.fillStyle='#253467';c.fillRect(0,288,360,38);
  c.fillStyle='#16234d';c.fillRect(0,315,360,11);
  for (let i=-4;i<=4;i++) shape(c,navy,null,180+56*i,270,182+56*i,270,183+89*i,326,179+89*i,326);
  c.fillStyle='#7892d6';c.fillRect(0,271,360,2);c.fillRect(0,289,360,1);
  for(let i=0;i<6;i++){
    const x=10+i*61;
    c.fillStyle='#182252';c.fillRect(x,271,36,6);
    c.fillStyle='#58c9ff';c.fillRect(x+2,272,32,2);
    shine(c,x+18,271,19,'#28cfff66');
  }
}

function signal(c,t) {
  const lit=ease((t-.14)/.41),lock=ease((t-.22)/.78),focus=ease((t-.62)/.46);
  const x=49+52*lock,y=68+5*lock;
  c.save();c.globalAlpha=lit;
  const beam=c.createLinearGradient(x,y,56,240);
  beam.addColorStop(0,'#7af7ff44');beam.addColorStop(.6,'#56ddff77');beam.addColorStop(1,'#e4ffffee');
  shape(c,beam,null,x-55,y-8,x+54,y+12,71,231,42,225);
  shape(c,'#caffff40',null,x-53,y-6,x-45,y-6,49,227,42,226);
  shape(c,'#ffffff42',null,x+53,y+12,x+48,y+12,66,230,73,231);
  shine(c,x,y,99,'#55eaff');
  const radius=48+focus*6+Math.sin(3*t);
  circle(c,x,y,radius+3,'#8feeff90');
  circle(c,x,y,radius,white);
  circle(c,x,y,radius-3,'#1762ae');
  circle(c,x,y,radius-6,'#163474');
  shine(c,x,y,49,'#41cafcbc');
  c.globalAlpha=focus;
  fish(c,x,y,4);
  star(c,x+29,y-27,4);star(c,x-31,y+22,3);
  for(let i=0;i<10;i++) {
    const r=61+i%3*6,a=i*2.4+t*.13;
    star(c,Math.round(x+r*Math.cos(a)),Math.round(y+r*Math.sin(a)),Math.round(2+2*Math.sin(t*3+i)));
  }
  c.restore();

  // The lamp pivots on its trunnion as the beam sweeps up.
  c.fillStyle=navy;c.fillRect(16,278,78,10);c.fillRect(26,273,58,7);c.fillRect(46,250,18,28);
  c.fillStyle='#4966ac';c.fillRect(49,258,6,16);c.fillRect(29,275,51,3);
  c.save();c.translate(54,248);c.rotate(lock*.27);
  shape(c,'#283b77',navy,-19,-23,19,-23,16,9,10,16,-10,16,-16,9);
  c.fillStyle='#528bc3';c.fillRect(-15,-19,6,26);
  c.fillStyle=navy;c.fillRect(-24,-26,48,10);c.fillRect(7,-12,9,20);
  c.fillStyle='#738bd9';c.fillRect(-21,-20,42,2);
  for(let y=-10;y<7;y+=5) c.fillRect(9,y,6,2);
  circle(c,-3,3,8,navy);circle(c,-3,3,5,'#778dcf');circle(c,-3,3,2,white);
  c.globalAlpha=lit;
  c.fillStyle='#93faff';c.fillRect(-20,-27,40,7);
  c.fillStyle=white;c.fillRect(-18,-26,36,3);
  shine(c,0,-24,43,'#c9fffe');
  c.restore();
}

// Articulated hands move to the shirt placket before pulling both halves
// apart. The suit is painted underneath, so the badge is revealed gradually.
function actor(c,art,t) {
  const grip=ease((t-1.08)/.62),open=ease((t-1.78)/.83);
  const changed=open>.48, cape=ease((t-2.12)/.73);
  const breath=Math.round(1.5*Math.sin(t*3.3));
  const whiteShirt='#fffbf3',shade='#abbdeb',blue='#1667cb',red='#ed2c41';
  c.save();c.translate(231,204);
  c.fillStyle='#131941a8';c.fillRect(-57,95,119,9);c.fillRect(-68,98,139,4);
  if (cape>0) {
    const flutter=6*Math.sin(t*5),end=-45-cape*103;
    shape(c,'#871438',navy,-28,0,8,0,-24,74,-71,84,end+14,89,end,70+flutter);
    shape(c,red,navy,-31,-4,14,8,-49,61,end+10,78+flutter,end+19,60+flutter,end,47+flutter,
      end+32,49+flutter,end+67,29,-52,5);
    shape(c,'#ff795d',null,-36,1,end+65,35,end+29,53+flutter,end+68,43,-59,12);
    shape(c,'#b21c44',null,-27,8,end+74,53,end+33,66+flutter,end+93,55);
  }
  // Boots and a wide stance.
  for (const side of [-1,1]) {
    c.save();c.scale(side,1);
    shape(c,changed?blue:'#364276',navy,0,47,31,46,35,77,32,91,15,91,8,71,0,65);
    shape(c,changed?'#0e3c99':'#1f2452',null,3,53,18,65,20,82,13,76);
    shape(c,changed?red:whiteShirt,navy,12,changed?72:84,34,changed?67:83,37,86,46,91,46,99,11,99,9,93);
    c.fillStyle=changed?'#961237':'#6796cd';c.fillRect(12,94,33,4);
    c.fillStyle=changed?gold:'#01a9b6';c.fillRect(16,changed?76:88,14,3);
    c.restore();
  }
  c.translate(0,breath);
  shape(c,blue,navy,-29,-12,29,-12,44,5,38,23,30,59,0,66,-30,59,-38,23,-44,5);
  shape(c,'#268dec',null,-33,5,-23,-4,14,-4,27,14,10,40,-15,42,-33,26);
  shape(c,'#123683',null,-16,41,0,45,29,35,27,48,-27,48,-32,29);
  shape(c,changed?red:'#364276',navy,-32,46,31,46,30,59,0,65,-30,59);
  c.fillStyle=gold;c.fillRect(-30,48,60,4);c.fillRect(-8,46,16,9);
  c.fillStyle='#ff851a';c.fillRect(-5,48,10,5);
  fish(c,0,23,3);
  for (const side of [-1,1]) {
    c.save();c.scale(side,1);
    const pull=53*open,edge=31*open;
    const cuffX=48-grip*37+40*open,cuffY=46-grip*26-9*open;
    const elbowX=49+13*grip+16*open,elbowY=28+grip*12-6*open;
    // Both shirt panels fold back at the collar and flare at the hem.
    shape(c,shade,navy,edge-1,-9,36,-4,45,11,47+23*open,59,10+27*open,56,edge-1,54);
    shape(c,whiteShirt,null,edge,-8,34,-3,41,5,41+24*open,50,edge+2,54);
    shape(c,'#05867c',null,edge+1,36,40+12*open,14,41+13*open,26,edge+1,46);
    shape(c,whiteShirt,navy,edge,-10,32,-6,35+25*open,7,14+pull,26,edge,14);
    shape(c,'#7495ce',null,edge+2,14,14+pull,26,edge+3,35);
    if (side===1 && open<.38) {
      c.fillStyle=navy;
      for(let y=19;y<54;y+=10)c.fillRect(Math.round(edge),y,3,4);
    }
    // Deep outlines under the folded sleeve, with a contrasting teal cuff.
    c.lineJoin=c.lineCap='round';
    for(const [color,width] of [[navy,24],[shade,20],[whiteShirt,15]]) {
      c.beginPath();c.moveTo(37,6);c.lineTo(elbowX,elbowY);c.lineTo(cuffX,cuffY);
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    shape(c,'#708bce',null,elbowX-5,elbowY+5,elbowX+6,elbowY+3,elbowX+2,elbowY+7,elbowX-4,elbowY+7);
    circle(c,cuffX+(elbowX-cuffX)*.32,cuffY+(elbowY-cuffY)*.32,10,'#148689');
    c.translate(Math.round(cuffX),Math.round(cuffY));
    shape(c,'#cf6f4c',navy,-9,-6,-5,-10,6,-10,10,-5,10,6,5,10,-6,10,-10,5);
    c.fillStyle='#ffbb80';c.fillRect(-8,-5,15,9);c.fillRect(-5,-8,10,4);
    c.fillStyle='#ffdc9b';c.fillRect(-5,-7,8,3);
    c.fillStyle='#a95143';c.fillRect(-7,3,9,2);
    c.restore();
  }
  // Clip along the chin so the original portrait's shirt stays out of view.
  c.save();
  c.translate(0,4-5*grip+4*Math.sin(Math.PI*open));
  c.rotate(-.14*ease((t-.46)/.52)*(1-grip)+.06*open);
  c.scale(1.26,1.26);
  c.beginPath();
  for (const [x,y] of [[-48,-97],[49,-97],[49,-23],[29,-8],[12,0],[-5,0],[-34,-15],[-48,-24]]) c.lineTo(x,y);
  c.closePath();c.clip();
  if (!changed) c.scale(-1,1);
  c.drawImage(art[changed?'flight-avatar':'shiwu-avatar'],-100,-93);
  c.restore();
  if (t>2.15) {
    const flash=Math.max(0,1-Math.abs(t-2.36)/.29);
    if (flash) shine(c,0,23,94*flash,'#fffccc');
    const burst=ease((t-2.2)/.64);
    if (burst<1) for(let i=0;i<17;i++) {
      const a=i*2.4,d=(42+burst*89)*(1+i%2*.35);
      star(c,Math.round(Math.cos(a)*d),Math.round(23+Math.sin(a)*d),Math.round((1-burst)*7));
    }
    star(c,18,11,Math.round(2+2*Math.cos(t*5)));
  }
  c.restore();
}

export function showFishStory(art,city,tip,tone,motion,preview) {
  const dialog=document.getElementById('fishStory');
  const c=dialog.querySelector('canvas').getContext('2d');
  const next=document.getElementById('fishContinue'),replay=document.getElementById('fishReplay');
  document.getElementById('fishTip').textContent=tip;
  next.textContent=preview?'回到首页':'查看成绩';
  c.imageSmoothingEnabled=false;
  let frame,elapsed,last;
  function play(now) {
    if (!dialog.open) return;
    const dt=Math.min(.1,(now-last)/1000);
    if (dt>=1/30 || !elapsed || motion.matches) {
      const previous=elapsed;
      elapsed=motion.matches?3.3:elapsed+dt;
      last=now;
      terrace(c,city(),elapsed);
      signal(c,elapsed);
      actor(c,art,elapsed);
      dialog.classList.toggle('speaking',elapsed>=1.04);
      if (!motion.matches && previous<.76 && elapsed>=.76) tone(450,940,.21,0,'sine',.085);
      if (previous<2.36 && elapsed>=2.36) {
        [523,659,784,1047].forEach((hz,i)=>tone(hz,hz,.25,i*.083,'triangle',.075));
      }
    }
    if (!motion.matches) frame=requestAnimationFrame(play);
  }
  function restart() {
    cancelAnimationFrame(frame);
    last=performance.now();elapsed=0;
    replay.hidden=motion.matches;
    play(last);
  }
  next.onclick=()=>dialog.close();
  replay.onclick=restart;
  motion.addEventListener('change',restart);
  dialog.onclose=()=>{
    cancelAnimationFrame(frame);
    motion.removeEventListener('change',restart);
    next.onclick=replay.onclick=dialog.onclose=null;
  };
  dialog.showModal();
  restart();
}
