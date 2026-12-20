import {spriteUrl} from '../assets.js?v=night75';
import {selfKind} from '../self-runner.js?v=night44';
import {selfSheet} from '../self-art.js?v=night41';
import {restaurant} from './restaurant.js?v=table1';
import {banquetTable} from './banquet-table.js?v=table1';

// The room clock drives the whole scene. Rendering a frame is also safe after a
// reconnect, a skipped animation frame, or a viewport change in mid-flight.
const menus={
  normal:['chicken','burger','cake','skewers','sushi','shrimp-skewer'],
  christmas:['gingerbread','xmas-cake','roast-turkey','xmas-pudding','candy-cane'],
  festival:['jiaozi','tangyuan','niangao','fish','orange']
};
// Avatar atlas coordinates for mouth, eyes and shirt sleeve.
const faces={
  'self-male':[104,69,104,44,'#25cfc9'],'self-female':[104,69,104,44,'#ff5080'],
  'self-heli':[104,76,104,55,'#669282'],'self-bag':[104,75,104,52,'#ffae37'],
  lufei:[120,75,113,46,'#ff8f33'],bao:[111,74,108,58,'#ffca2f'],
  shiwu:[118,74,113,55,'#fff4e9'],nezha:[108,72,111,49,'#3d72f8'],
  cy:[98,75,98,57,'#fa2653'],sophia:[109,75,105,55,'#8cedcc'],
  chen:[99,74,99,54,'#325b9d'],ziwei:[101,73,102,54,'#232739'],surf:[103,62,101,45,'#e59969']
};
const ink='#191336',gold='#ffcf68',ivory='#fff6d2',aqua='#84ffdc';
const {PI,sin,cos,round,min,max,abs,sqrt}=Math;
const clamp=(n,a=0,b=1)=>max(a,min(b,n));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const font='-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
function surface(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c;
}
function box(c,color,x,y,w,h){
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function panel(c,color,x,y,w,h,r=2){
  box(c,color,x+r,y,w-2*r,h);
  box(c,color,x,y+r,w,h-2*r);
}
function oval(c,color,x,y,w,h){
  w=max(1,round(w));h=max(1,round(h));
  c.fillStyle=color;
  for(let k=0;k<h;k++){
    const half=round(w*sqrt(1-(k/h)**2));
    c.fillRect(round(x)-half,round(y)-k,half*2,2*k+1);
  }
}
function glint(c,x,y,s,color=ivory){
  box(c,color,x-s*2,y-s/2,s*4,s);
  box(c,color,x-s/2,y-s*2,s,s*4);
}
function layout(w,h,count){
  // The far edge of the table is the waist line for every guest. Even on a
  // narrow phone, reserve a full place setting in a single row for each seat.
  const wide=w/h>1.32;
  const rim=round(h*(wide?.535:count===2?.49:.46));
  const cx=w/2,cy=round(h*(wide?.806:.702));
  const dish=round(min(w*(count===2?.53:.48),(cy-rim)*(count===3?1.22:1.55),(h-cy)*2.48));
  const s=clamp(min((rim-(wide?38:47))/161,(w-4)/(count*139)),.24,1.36);
  const step=min((w-2)/count,wide?max(144,s*212):s*178);
  const seats=Array.from({length:count},(_,i)=>{
    const x=round(cx+(i-(count-1)/2)*step);
    return {x,y:rim,s,dir:x<=cx?1:-1,maxLabel:Math.floor(step)-5,index:i};
  });
  return {w,h,rim,cx,cy,dish,seats,wide};
}
function room(scene,season,dpr){
  const {w,h,rim,seats}=scene;
  const grid=clamp(min(w,h)/218,1.28,2.6);
  const window=surface(round(w/grid),round(rim/grid));
  const decor=window.getContext('2d');
  decor.imageSmoothingEnabled=false;
  restaurant(decor,window.width,window.height,season);
  const back=surface(round(w*dpr),round(h*dpr)),front=surface(back.width,back.height);
  const behind=back.getContext('2d'),table=front.getContext('2d');
  for(const ctx of [behind,table]){
    ctx.setTransform(back.width/w,0,0,back.height/h,0,0);
    ctx.imageSmoothingEnabled=false;
  }
  behind.drawImage(window,0,0,w,rim+1);
  for(const {x,y,s} of seats){
    const wood=season==='festival'?'#b64232':'#834333';
    const fabric=season==='normal'?'#116464':season==='festival'?'#b31f39':'#276046';
    behind.save();behind.translate(x,y);behind.scale(s,s);
    panel(behind,ink,-56,-87,112,110,10);
    panel(behind,wood,-53,-84,106,108,8);
    panel(behind,'#cf8651',-49,-81,98,103,7);
    panel(behind,'#52213a',-46,-78,92,100,6);
    panel(behind,fabric,-42,-75,84,100,5);
    for(const k of [-1,1]){
      const dx=k*55;
      panel(behind,ink,dx-6,-84,12,88,2);
      box(behind,wood,dx-3,-80,6,81);
      panel(behind,ink,dx-7,-90,14,13,3);
      panel(behind,'#d99143',dx-5,-88,10,9,3);
      box(behind,gold,dx-3,-87,5,4);
      box(behind,gold,dx-4,-74,8,3);
    }
    behind.restore();
  }
  banquetTable(table,scene,season);
  return {back,front};
}


function makeLid(){
  const canvas=surface(84,63),c=canvas.getContext('2d');
  const arc=(color,x,y,r,h)=>oval(c,color,x,y,r,h);
  arc(ink,42,44,39,35);arc('#385592',42,44,37,33);
  arc('#7399ce',40,43,34,32);arc('#a0d8f3',37,42,30,31);
  arc('#cff6fa',34,41,24,29);arc('#ebfffb',30,35,15,20);
  arc('#a7ddf5',31,36,13,17);arc('#fffffa',20,31,4,8);
  box(c,'#a0d8f3',21,26,22,18);
  box(c,'#d6ffff',19,27,6,9);box(c,ivory,20,25,6,5);
  box(c,'#516fb6',66,31,4,14);box(c,'#ecfdff',70,33,2,10);
  // Close the dome at its rolled metal lip.
  c.clearRect(0,46,84,17);
  arc(ink,42,46,42,12);arc('#4765a0',42,45,40,11);
  arc('#92b4ea',42,44,39,10);
  arc('#f0feff',42,44,38,9);arc('#88b8df',42,43,37,8);
  arc('#a1d4f1',40,41,29,8);
  arc('#43517d',42,12,12,3);arc(gold,42,11,11,2);
  box(c,ink,38,6,8,5);box(c,'#ff982c',40,6,4,5);
  arc(ink,42,5,8,5);arc('#f15d23',42,5,6,4);
  arc('#ffbe3b',42,4,6,3);box(c,ivory,38,2,6,2);
  glint(c,61,23,2);glint(c,19,37,1);glint(c,27,22,2);
  return canvas;
}
// The server's existing penalty token is shared by all three seasonal menus.
// Keep the stem, highlights and curved tip readable even on the fork.
function makePepper(){
  const canvas=surface(36,36),c=canvas.getContext('2d');
  const rows=[
    '                            ##',
    '                          ##gg#',
    '                        ##gLLg#',
    '                       #gLLgg#',
    '                      #gLg###',
    '                     #gLg#',
    '                  ####gLg###',
    '                ##hgggLLgggg#',
    '               #hggLLLLLgggh##',
    '              #hr#gggLggLghrrh#',
    '             #hrro##gg#gg#orrh#',
    '             #roooor##rr#rrrrbh#',
    '            #rowworrrrrrrrrrbbh#',
    '            #rowworrroorrrrbbbh#',
    '            #roworrroorrrrrbbh#',
    '           #rooorrrrrrrrrrbbbh#',
    '           #roorrrrrrrrrrbbbh#',
    '          #roorrrrrrrrrrbbbbh#',
    '          #rorrrrrrrrrrbbbbh#',
    '         #roorrrrrrrrrbbbbh#',
    '        #roorrrrrrrrrbbbbh#',
    '       #roorrrrrrrrbbbbbh#',
    '      #roorrrrrrrrbbbbhh#',
    '    ##rorrrrrrrrbbbbhh##',
    '  ##rorrrrrrrrbbbbhh##',
    ' #rorrrrrrrrbbbbhh##',
    '#rrrrrrrrbbbbhh###',
    '##bbbbbbbhhh###',
    '  ##########'];
  const colors={'#':ink,h:'#7a1234',b:'#bc1233',r:'#ff2930',o:'#ff7940',w:'#fff6b8',g:'#118943',L:'#9ff32a'};
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(ch!==' ')box(c,colors[ch],x+2,y+4,1,1);
  }));
  return canvas;
}

function makeLamb(){
  const canvas=surface(38,35),c=canvas.getContext('2d');
  const map=[
    '                          ####   ',
    '                         #....#  ',
    '                         #..###  ',
    '                        #..#..#  ',
    '                      ##..#...#  ',
    '                     #...#.oo#   ',
    '                ### #...#o###    ',
    '          ######.oo#...#o#       ',
    '        ##....oo.oo...#o#        ',
    '       #..oooo..o....#o#         ',
    '      #..oorrrooooo..o#          ',
    '    ##.oorrrrroo...oo#           ',
    '   #..oorrr##rrroooor#           ',
    '  #..oorr##b#rrrrrrrb#           ',
    ' #..orr##bb#rr##rrrbb#           ',
    ' #.ooraab##r##b#rrbbr#           ',
    '#.oorraaaarrb##rrrroo#           ',
    '#.orraaa##rrrraarroo.#           ',
    '#.oraaa#..##aa##ro..o#           ',
    '#.oraaa#...####.r..oo#           ',
    '#.ooraa#bbb#...#..oo#            ',
    '#o.orraa###r###r.oo#             ',
    ' #o..orrrrrrroo.oo#              ',
    ' #oo...ooooo...oo#               ',
    '  ##ooo.....ooo##                ',
    '    ###ooooo###                  ',
    '       #####                     '];
  const palette={'#':ink,'.':ivory,o:'#f5a252',r:'#ad3127',a:'#e85934',b:'#641936'};
  map.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')box(c,palette[v],i+2,j+4,1,1)}));
  glint(c,8,8,1,gold);glint(c,31,22,1,gold);
  return canvas;
}

function line(c,color,width,x,y,x2,y2){
  c.strokeStyle=color;c.lineWidth=width;
  c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
}
function arm(c,seat,side,wx,wy,bend){
  const {role,soot,s}=seat;
  const [base,shade,trim]=costumes[role];
  const [x,y]=seat.shoulder;
  const sx=x+side*34*s,sy=y-36*s;
  const ex=mix(x+side*47*s,mix(sx,wx,.18)-side*5*s,bend);
  const ey=mix(seat.y+2*s,mix(sy,wy,.57)+5*s,bend);
  const skin=soot?'#392b37':role==='surf'?'#e59364':'#ffbb80';
  c.save();
  c.lineCap='round';
  // The two cuffs, elbow and palm sit across the rim on the table surface.
  line(c,ink,26*s,sx,sy,ex,ey);
  line(c,soot?'#21182c':shade,20*s,sx,sy,ex,ey);
  line(c,soot?'#35253a':base,16*s,sx-s,sy-s,ex-s,ey-s);
  line(c,soot?'#493948':trim,5*s,sx+side*3*s,sy-2*s,ex+side*3*s,ey-3*s);
  line(c,ink,21*s,ex,ey,wx,wy);
  line(c,soot?'#241c32':'#bd5f48',15*s,ex,ey,wx,wy);
  line(c,skin,12*s,ex,ey-2*s,wx,wy-2*s);
  if(role!=='surf'){
    const t=.27;
    line(c,ink,24*s,ex,ey,mix(ex,wx,t),mix(ey,wy,t));
    line(c,soot?'#35253a':base,19*s,ex,ey,mix(ex,wx,t),mix(ey,wy,t));
    line(c,soot?'#493948':trim,6*s,ex,ey-s,mix(ex,wx,t),mix(ey,wy,t)-s);
  }
  c.restore();
}
function fingers(c,seat,x,y,side,holding){
  const {s,soot}=seat;
  c.save();c.translate(x,y);c.scale(s*side,s);
  const shadow=soot?'#23192f':'#ba6446',skin=soot?'#463443':'#ffc08a';
  panel(c,ink,-12,-11,26,23,5);
  panel(c,shadow,-9,-8,20,17,4);
  panel(c,skin,-8,-8,18,13,4);
  box(c,soot?'#645365':'#ffe0b0',-6,-6,10,3);
  if(holding){
    panel(c,shadow,-2,-3,14,6);
    box(c,skin,-1,-4,11,4);
  }else{
    for(const k of [-3,3])box(c,shadow,k,2,2,6);
  }
  c.restore();
}
function restHand(c,seat,side){
  const {x,y,s}=seat;
  const wx=x+side*s*30,wy=y+5*s;
  oval(c,'#331a354a',x+side*s*39,y+s*10,24*s,6*s);
  arm(c,seat,side,wx,wy,0);
  fingers(c,seat,wx,wy,side,false);
}
function fork(c,seat,target,time){
  const {x,y,s,dir}=seat;
  const reach=target?.reach||0,lift=target?.lift||0;
  const idle=1-reach-lift;
  const impactX=target?.cx||0,impactY=target?.cy||0;
  const sx=x+dir*s*32,sy=y-20*s;
  // During the reach the forearm projects toward the viewer. Bring the
  // wrist back alongside the cheek as the tines arrive at the mouth.
  const extension=clamp(.58-24*s/max(1,Math.hypot(impactX-sx,impactY-sy)),.30,.45);
  const wristX=idle*(x+dir*41*s)+reach*mix(sx,impactX,extension)+lift*(x+dir*52*s);
  const wristY=idle*(y+s*(-13+sin(time*3+seat.id)*2))+reach*mix(sy,impactY,extension)+lift*(y-17*s);
  const dx=idle*(wristX+s*dir*16)+(1-idle)*(target?.x||0);
  const dy=idle*(wristY-s*57)+(1-idle)*(target?.y||0);
  const angle=Math.atan2(dy-wristY,dx-wristX),len=Math.hypot(dy-wristY,dx-wristX);
  arm(c,seat,dir,wristX,wristY,reach);
  const size=s*(1+reach*.18);
  c.save();
  c.translate(wristX,wristY);c.rotate(angle);c.scale(size,size);
  const tip=len/size;
  box(c,ink,-14,-5,tip+1,10);box(c,'#5992b0',-12,-3,tip,6);
  box(c,ivory,-12,-3,tip-2,3);
  box(c,'#be452b',-12,-3,26,6);box(c,gold,-12,-3,25,3);
  box(c,gold,13,-5,4,10);
  panel(c,ink,tip-24,-12,12,24,4);
  panel(c,'#94bed8',tip-21,-9,11,18,3);
  for(const offset of [-8,0,8]){
    box(c,ink,tip-16,offset-4,17,8);
    box(c,ivory,tip-18,offset-2,17,4);
  }
  c.restore();
  fingers(c,seat,wristX,wristY,dir,true);
}

function express(c,role,mood,t){
  const [mx,my,ex,ey]=faces[role];
  if(mood==='soot'||mood==='hot'){
    for(const x of [-1,1]){
      const dx=ex+14*x;
      line(c,ivory,4,dx-x*7,ey-5,dx+x*7,ey);
      line(c,ivory,4,dx-x*7,ey+5,dx+x*7,ey);
      line(c,'#39aefb',7,dx,ey+4,dx+x*14,ey+30);
      line(c,'#aaefff',3,dx,ey+4,dx+x*14,ey+30);
      const f=(t*4+x*.2)%1;
      panel(c,'#39aefb',dx+x*(14+25*f)-5,ey+30+44*f*f,10,12);
    }
    panel(c,ink,mx-13,my-7,26,16,4);box(c,ivory,mx-10,my-5,20,4);
    box(c,'#ff6a74',mx-7,my+3,14,4);
    return;
  }
  if(mood==='envy'){
    for(const x of [-1,1]){
      const dx=ex+14*x;
      panel(c,ink,dx-9,ey-10,18,20,4);
      glint(c,dx,ey,3.4+sin(t*11)*.7,'#ffdd42');
      box(c,'#fff',dx-2,ey-2,4,4);
    }
    panel(c,ink,mx-10,my-5,20,11,3);
    box(c,'#ff8a94',mx-6,my,12,4);
    const h=17+sin(t*8)*5;
    box(c,'#56d8ff',mx+5,my+2,5,h);
    panel(c,'#a5f9ff',mx+3,my+h,9,9);
    return;
  }
  if(mood==='reject'){
    for(const x of [-1,1]){
      const dx=ex+14*x;
      line(c,ink,6,dx-x*9,ey+3,dx+x*10,ey-5);
      line(c,ink,4,dx-x*10,ey,dx+x*9,ey+8);
    }
    panel(c,'#7a984c',mx-19,my-8,38,16,3);
    for(let j=-4;j<=4;j++)box(c,ink,mx+j*4-2,my+abs(j)*2-7,5,6);
    for(let j=0;j<3;j++)box(c,'#4edc95',ex-28+j*6,ey-22,3,12+j*2);
    panel(c,'#6ce3d8',ex+36,ey-8+4*sin(t*7),9,12);
    return;
  }
  const h=mood==='bite'?12:8+round(sin(t*18)*4);
  for(const x of [-1,1]){
    const dx=ex+14*x;
    line(c,ink,5,dx-9,ey+3,dx-1,ey-4);
    line(c,ink,5,dx-1,ey-4,dx+9,ey+3);
    panel(c,'#ff8477',dx+x*7-6,ey+9,12,6);
  }
  panel(c,ink,mx-16,my-h,32,h*2+3,5);
  box(c,ivory,mx-12,my-h+3,24,4);
  panel(c,'#ff7180',mx-10,my+1,20,h-1);
}
// Seated costumes are drawn independently of the running sprites. The only
// part taken from the selection portraits is the head (including hair/hats).
// Coordinates are measured in each original 192×176 portrait.
const headMask=[0,0,192,0,192,176,0,176];
const costumes={
  'self-male':['#25cfc9','#2075ac','#97fff3',104,93,1,headMask],
  'self-female':['#ff5080','#b12767','#ffa7b6',104,93,1,headMask],
  'self-heli':['#669282','#324960','#9ccb9c',104,93,1,headMask],
  'self-bag':['#ffae37','#dd5939','#ffe580',104,93,1,headMask],
  lufei: ['#ff8734','#cf3c26','#ffbd50',102,92,1.02,
    [50,0,155,0,155,83,138,95,121,99,98,97,81,90,74,96,54,87]],
  bao: ['#ffca27','#c66d1f','#ffe680',98,91,.98,
    [33,0,165,0,165,51,132,52,141,87,130,94,121,89,108,96,84,91,78,85,43,96,31,56]],
  shiwu: ['#faf6eb','#8baaba','#ffffff',101,92,1.06,
    [48,0,147,0,147,86,128,96,112,98,85,87,64,80,49,57]],
  nezha: ['#1972df','#213276','#79ccff',97,92,1.04,
    [43,0,144,0,144,57,133,63,131,84,114,96,87,91,73,84,66,91,42,86]],
  cy: ['#ed2858','#981440','#ff6b6a',98,95,1.02,
    [48,0,145,0,145,90,130,86,125,82,111,98,80,98,72,83,64,91,48,87]],
  sophia: ['#91ddbb','#398f97','#d6ffe0',98,88,1.03,
    [43,0,152,0,152,89,129,95,117,86,105,92,83,87,51,98,44,85]],
  chen: ['#255080','#182649','#608bc0',100,91,1.06,
    [57,0,141,0,141,68,116,90,99,96,85,93,65,72,57,38]],
  ziwei: ['#232739','#101424','#44495a',99,91,1.05,
    [60,0,141,0,141,67,122,78,111,91,94,97,79,91,70,79,60,57]],
  surf: ['#df8e5c','#a54f45','#ffc486',98,74,1.21,
    [62,0,138,0,129,63,111,81,84,77,69,65,65,42]]
};
function poly(c,color,points){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fillStyle=color;c.fill();
}
function tunic(c,role,soot){
  const [base,shade,trim]=costumes[role];
  const main=soot?'#271e30':base,dark=soot?'#100f23':shade,light=soot?'#473445':trim;
  // Broad shoulders with a seated waist disappearing behind the table lip.
  poly(c,ink,[-48,12,-48,-30,-44,-45,-35,-54,-20,-58,-15,-69,15,-69,19,-58,35,-54,44,-45,48,-30,48,12]);
  poly(c,dark,[-44,12,-44,-32,-39,-45,-29,-51,29,-51,40,-45,44,-32,44,12]);
  poly(c,main,[-32,4,-32,-32,-40,-38,-34,-48,-21,-53,24,-53,37,-47,41,-34,33,-27,33,8]);
  box(c,light,-27,-48,53,4);
  poly(c,ink,[-19,-65,18,-65,20,-53,10,-44,-9,-44,-20,-52]);
  poly(c,soot?'#3b2c35':'#ef9662',[-14,-68,14,-68,15,-54,8,-48,-7,-48,-15,-54]);
  if(soot)return;
  // Details echo each runner's outfit, without any part of the standing pose.
  if(role==='surf'){
    poly(c,shade,[-28,-42,-16,-35,-3,-34,0,-28,3,-34,18,-35,30,-42,21,-31,2,-29,2,-12,-2,-12,-2,-29,-22,-31]);
    for(const x of [-26,8])box(c,light,x,-26,18,4);
    box(c,shade,-28,-12,55,3);
    return;
  }
  if(role==='nezha'||role==='shiwu'){
    for(const x of [-24,15]){
      box(c,ink,x,-54,11,45);
      box(c,role==='nezha'?'#0954b3':'#0c826e',x+2,-53,7,42);
      box(c,gold,x+4,-34,4,4);
    }
    if(role==='nezha'){
      panel(c,ink,-27,-31,55,41,4);panel(c,main,-24,-27,49,36,4);
      box(c,shade,-14,-22,28,14);box(c,trim,-12,-21,24,3);
    }else{
      poly(c,'#e3376e',[-10,-37,-3,-37,0,-33,4,-37,12,-37,12,-29,0,-17,-10,-29]);
      box(c,ivory,-7,-35,5,4);
    }
  }else if(role==='cy'){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      poly(c,'#ac1039',[17,-54,30,-50,8,-19,0,-25]);
      line(c,gold,4,0,-26,22,-52);
      for(let i=0;i<4;i++)panel(c,'#4d1832',side>0?24:22,-52+i*11,13,12,3);
      c.restore();
    }
    oval(c,ink,0,-20,15,15);oval(c,gold,0,-20,12,12);
    box(c,'#dc6331',-5,-25,10,10);box(c,ivory,-6,-28,12,3);
  }else if(role==='ziwei'){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      poly(c,light,[1,-40,18,-55,26,-52,8,-34]);
      box(c,'#b9c3df',8,-37,2,16);
      c.restore();
    }
  }else if(role==='chen'){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      poly(c,light,[0,-37,16,-54,28,-50,17,-31]);
      c.restore();
    }
    box(c,ink,0,-35,3,40);
    for(const y of [-30,-20,-10])box(c,ivory,3,y,3,3);
  }else if(role==='sophia'){
    panel(c,ink,-19,-38,38,29,7);panel(c,ivory,-16,-35,32,24,6);
    for(const x of [-11,5])box(c,ink,x,-25,4,5);
    box(c,gold,-3,-20,6,3);
    panel(c,'#dd3256',4,-39,17,10,3);
  }else if(role==='bao'){
    box(c,'#166f66',-17,-34,34,6);box(c,'#166f66',-11,-27,22,12);
    box(c,'#126759',-17,-14,34,4);box(c,ivory,-7,-25,6,4);
  }else{
    poly(c,light,[-28,-31,-8,-20,26,-38,27,-32,-9,-11,-28,-25]);
    box(c,shade,-23,-9,47,4);glint(c,19,-31,2.5);
  }
}
function character(c,seat,art,mood,time,bend){
  const {x,y,s,dir,role}=seat;
  const [mx,my]=faces[role];
  const [, , ,ax,ay,size,mask]=costumes[role];
  const bounce=mood==='laugh'?abs(sin(time*12))*7:mood==='eat'?abs(sin(time*9))*4:0;
  const shift=mood==='soot'?sin(time*60)*3:mood==='reject'?-8:0;
  const nod=sin(time*3.1+seat.id)*1.5-bounce;
  seat.soot=mood==='soot';
  seat.lean=dir*7*bend;
  // A tilted head, a separate torso and a forward lean make the mouth and
  // the moving utensil meet in the same coordinate system.
  const dx=shift+2*bend,dy=-57+nod+6*bend;
  const tilt=mood==='reject'?-.24:mood==='laugh'?-.1: .035+.14*bend+sin(time*2.7+seat.id)*.026;
  const a=cos(tilt)*size,b=sin(tilt)*size;
  const tx=x+s*seat.lean,ty=y+s*(bend*5+nod*.32);
  seat.shoulder=[tx,ty];
  seat.mouth=[tx+dir*s*(dx+(mx-ax)*a-(my-ay)*b),ty+s*(dy+(mx-ax)*b+(my-ay)*a)];
  c.save();
  c.translate(tx,ty);c.scale(s*dir,s);
  tunic(c,role,seat.soot);
  c.translate(dx,dy);c.rotate(tilt);c.scale(size,size);c.translate(-ax,-ay);
  if(art){
    c.save();
    c.beginPath();c.moveTo(mask[0],mask[1]);
    for(let i=2;i<mask.length;i+=2)c.lineTo(mask[i],mask[i+1]);
    c.closePath();c.clip();
    c.drawImage(art,0,0,192,176);
    c.restore();
  }else{
    oval(c,ink,ax,ay-41,44,44);oval(c,'#ffbc8b',ax,ay-39,38,36);
    box(c,ink,ax-13,ay-46,7,10);box(c,ink,ax+15,ay-46,7,10);
  }
  if(mood&&(!selfKind(role)||mood==='hot'||mood==='soot'))express(c,role,mood,time);
  c.restore();
}

function seatLabel(c,seat,dinner,me){
  const {x,y,s,id,name,maxLabel,online}=seat;
  const self=id===me,skip=dinner.skip===id;
  const points=dinner.scores?.[id]||0;
  const note=online===false?'离线':skip?'休息':'';
  const stack=maxLabel<150&&y-156*s>=45;
  const size=!stack&&maxLabel<150?12:round(clamp(maxLabel*.115,11,14));
  const score=(note?note+' ':'')+points+(stack?' 分':'');
  const h=size+(stack?23:10),z=max(2,round(y-156*s-h-6));
  c.save();
  c.font='bold '+size+'px '+font;
  const nameWidth=round(c.measureText(name).width);
  const smallScore=stack||note&&maxLabel<180;
  if(smallScore)c.font='bold 11px '+font;
  const sw=round(c.measureText(score).width)+9;
  c.font='bold '+size+'px '+font;
  const wide=min(maxLabel,nameWidth+(stack?14:sw+19));
  const width=stack?min(maxLabel,max(wide,sw+4,53)):wide;
  const left=round(x-width/2),right=left+width;
  panel(c,ink,left-1,z-1,width+2,h+4);
  panel(c,self?gold:'#89aeb7',left,z,width,h);
  panel(c,self?'#ffdf86':'#142340',left+1,z+1,width-2,h-2);
  c.textBaseline='middle';c.textAlign='center';
  c.fillStyle=self?ink:'#fffdea';
  c.fillText(name,stack?x:left+(width-sw-3)/2,stack?z+size/2+4:z+h/2+.5,stack?width-6:width-sw-10);
  const badge=note?'#842943':'#123e4a';
  if(stack)panel(c,badge,left+2,z+size+7,width-4,h-size-9);
  else panel(c,badge,right-sw-3,z+3,sw,h-6);
  c.fillStyle=note?ivory:points<0?'#ff9989':aqua;
  if(smallScore)c.font='bold 11px '+font;
  c.fillText(score,stack?x:right-sw/2-3,stack?z+h-8:z+h/2+.5,stack?width-7:sw-3);
  c.restore();
}

function tint(art,mood){
  const canvas=surface(192,176),c=canvas.getContext('2d');
  c.drawImage(art,0,0);
  c.globalCompositeOperation='source-atop';
  if(mood==='soot')box(c,'rgba(23,17,33,.88)',0,0,192,176);
  else if(mood==='hot')box(c,'rgba(255,47,14,.48)',0,0,192,176);
  else {
    const g=c.createLinearGradient(0,12,0,100);
    g.addColorStop(0,'rgba(64,189,123,0)');
    g.addColorStop(.42,'rgba(41,180,100,.42)');
    g.addColorStop(.76,'rgba(173,210,101,.70)');
    g.addColorStop(1,'rgba(183,214,164,0)');
    c.fillStyle=g;c.fillRect(72,8,76,95);
  }
  return canvas;
}
function morsel(c,food,sprite,x,y,size,t){
  c.save();c.translate(round(x),round(y));
  if(sprite){
    const f=Math.floor(t*5)%4;
    if(sprite.width===256)c.drawImage(sprite,f*64,0,64,64,-size/2,-size/2,size,size);
    else c.drawImage(sprite,-size/2,-size/2,size,size);
  }else{
    panel(c,ink,-size*.45,-size*.35,size*.90,size*.70,4);
    c.fillStyle=food==='firecracker'?'#ff8571':ivory;
    c.font='bold '+round(size*.31)+'px '+font;
    c.textBaseline='middle';c.textAlign='center';
    c.fillText(food==='firecracker'?'辣椒':'美食',0,0);
  }
  c.restore();
}
// Timed from the bite, so a reconnect can draw any stage directly.
const charAt=.55;
function pepperHeat(c,age,reduce){
  if(age>=charAt){
    if(reduce)return;
    for(let i=0;i<6;i++){
      const p=((age-charAt)*1.4+i*.27)%1,k=6+9*(1-p);
      c.globalAlpha=1-p;
      panel(c,'#574d62',i*15-43+sin(p*7+i)*6,-38-p*59,k,k);
      panel(c,'#aba0a1',i*15-40+sin(p*7+i)*6,-38-p*59,k*.55,k*.45);
    }
    c.globalAlpha=1;
    return;
  }
  const phase=reduce?0:Math.floor(age*18);
  const size=reduce?.75:ease(age/.10)*(1-ease((age-.43)/.12));
  c.save();
  c.translate(0,68);
  c.scale(size,size);
  // Stepped, alternating tongues wrap the shoulders and rise past the hat.
  for(let i=-2;i<=2;i++){
    const side=abs(i)===2;
    const height=(side?132:i?79:56)+sin(phase*1.15+i*4)*17;
    for(let j=0;j<4;j++){
      const top=height*[1,.91,.7,.38][j];
      const color=['#991438','#fa3820','#ff9516','#fff474'][j];
      c.fillStyle=color;
      for(let y=0;y<top;y+=5){
        const u=y/top,half=round((side?22:20)*(1-u*u)*(1-j*.16))+1;
        const x=22*i+u*(sin(phase*.77+i+y*.06)*9-i*3);
        c.fillRect(round(x)-half,-y-5,half*2,5);
      }
    }
    box(c,gold,i*26,-height-15,5,8);
  }
  c.restore();
}
function celebration(c,seat,result,t,reduce){
  const {s,x,y}=seat;
  const boom=result==='boom',a=t-.87;
  if(a<0)return;
  c.save();
  c.translate(x,y-85*s);c.scale(s,s);
  if(boom)pepperHeat(c,a,reduce);
  else if(result==='eat')for(let i=0;i<12;i++){
    const r=(i+a)*PI*2/12,h=30+min(1,a*3)*55;
    const dx=cos(r)*h,dy=sin(r)*h-5;
    glint(c,dx,dy,2+sin(i+.7+a*7)*1.7,i%2?ivory:gold);
  }
  if(a>(boom?charAt:.17)){
    const score=boom?'−1':result==='reject'?'拒绝':'+1';
    c.font='900 '+(result==='reject'?26:36)+'px '+font;
    c.textBaseline='middle';c.textAlign='center';
    c.lineWidth=9;c.lineJoin='round';c.strokeStyle=ink;
    const dy=49-min(1,a*2)*12;
    c.strokeText(score,0,dy);c.fillStyle=boom?'#ff836a':result==='reject'?'#a8edad':gold;
    c.fillText(score,0,dy);
  }
  c.restore();
}
function tease(c,seat,t){
  const {x,y,s,dir}=seat;
  c.save();c.translate(x-49*dir*s,y-110*s);c.rotate(-dir*.21);
  c.font='900 '+round(max(13,24*s))+'px '+font;
  c.lineJoin='round';c.strokeStyle=ink;c.fillStyle=gold;
  c.lineWidth=max(3,s*6);c.textAlign='center';
  c.strokeText('哈',0,sin(t*15)*4);c.fillText('哈',0,sin(t*15)*4);
  c.restore();
}
export function createFeastArt(canvas,season='normal'){
  const c=canvas.getContext('2d');
  const sheets=new Map(),reactions=new Map(),lid=makeLid();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let scene,backdrop,layoutKey,stopped=false;
  function load(key){
    if(!sheets.has(key)){
      const image=new Image();
      image.fetchPriority='low';
      image.src=spriteUrl(key);
      sheets.set(key,image);
    }
    const img=sheets.get(key);
    return img.complete===false||!img.width?null:img;
  }
  if(season==='normal')sheets.set('lamb',makeLamb());
  sheets.set('firecracker',makePepper());
  for(const key of menus[season]??menus.normal)load(key);
  function draw({players,dinner,me,profile,now}){
    if(stopped||!players.length||!dinner)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=clamp(devicePixelRatio,1,2.5);
    const key=[w,h,dpr,players.length,dinner.season].join('/');
    if(layoutKey!==key){
      canvas.width=round(w*dpr);canvas.height=round(h*dpr);
      c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      c.imageSmoothingEnabled=false;
      scene=layout(w,h,players.length);
      backdrop=room(scene,dinner.season,dpr);layoutKey=key;
    }
    const {cx,cy,dish,seats}=scene;
    const t=max(0,(now-dinner.at)/1000);
    const clock=reduce?0:now/1000;
    const {phase,food,result}=dinner;
    const closed=phase==='covered'||phase==='intro';
    const resolving=phase==='outcome';
    const reacted=resolving&&t>=.87;
    const hit=resolving&&result!=='miss';
    let winner;
    c.drawImage(backdrop.back,0,0,w,h);
    for(let i=0;i<players.length;i++){
      const seat=seats[i],p=players[i];
      seat.name=p.name;seat.role=p.role;seat.id=p.id;seat.online=p.online;
      const got=hit&&p.id===dinner.winner;
      if(got)winner=seat;
      const mood=reacted?(got?(result==='boom'?(t-.87<charAt?'hot':'soot'):result):
        result==='boom'?'laugh':result==='eat'?'envy':null):
        got&&t>.68&&result!=='reject'?'bite':null;
      const kind=selfKind(p.role),local=kind&&p.id===me&&kind===profile?.kind;
      const portraitKey=local?'mine-'+p.role:p.role;
      let art;
      if(kind){
        if(!sheets.has(portraitKey))sheets.set(portraitKey,selfSheet(kind,local?profile.photo:null,'head'));
        art=sheets.get(portraitKey);
      }else art=load((p.role==='lufei'?'':p.role+'-')+'avatar');
      if((mood==='hot'||mood==='soot'||mood==='reject')&&art){
        const expression=portraitKey+mood;
        if(!reactions.has(expression))reactions.set(expression,tint(art,mood));
        art=reactions.get(expression);
      }
      const lean=got&&!reduce?ease(t/.22)*(1-ease((t-.40)/.6)):0;
      character(c,seat,art,mood,clock,lean);
      if(mood==='laugh')tease(c,seat,clock);
    }
    // The tabletop is a separate foreground layer. Only sleeves, hands and
    // utensils may cross the far edge. All seats share that same edge.
    c.drawImage(backdrop.front,0,0,w,h);
    for(const seat of seats){
      restHand(c,seat,-seat.dir);
      if(seat.id===dinner.skip)restHand(c,seat,seat.dir);
      else if(seat!==winner)fork(c,seat,null,clock);
    }
    const plateY=cy-dish*.155,foodSize=dish*.49;
    if(closed){
      c.drawImage(lid,cx-dish*.44,cy-dish*.48,dish*.88,dish*.66);
      const k=1+.7*cos(clock*3);
      glint(c,cx-dish*.23,cy-dish*.29,k);
    }else{
      let x=cx,y=plateY,size=foodSize;
      if(winner){
        const [mx,my]=winner.mouth;
        const stab=ease(t/.245),pull=ease((t-.30)/.56),back=ease((t-.97)/.27);
        const avoid=result==='reject'?winner.dir*47*winner.s:0;
        // Guide the bite over its own setting before lifting it, leaving
        // neighboring faces clear. A mouthful is smaller than the whole dish.
        x=mix(cx,mx+avoid,1-(1-pull)**1.50);
        y=mix(plateY,my,pull)-sin(PI*pull)*min(16*winner.s,dish*.13);
        size=mix(size,min(size*.48,43*winner.s),pull);
        if(result==='eat')size*=1-ease((t-.79)/.25);
        if(result==='boom')size*=1-ease((t-.76)/.11);
        const tipX=x,tipY=y;
        if(result==='reject'&&t>.88){
          const fall=ease((t-.88)/.52);
          x=mix(x,cx,fall);y=mix(y,plateY,fall)-dish*.25*sin(PI*fall);
          size=mix(size,foodSize*.88,fall);
        }
        fork(c,winner,{x:tipX,y:tipY,cx,cy:plateY,reach:stab*(1-pull),lift:pull*(1-back)},clock);
      }else{
        y+=sin(clock*5)*2;
        for(let i=0;i<6;i++){
          glint(c,cx+cos(i*PI/3)*dish*.34,plateY+sin(i*PI/3)*dish*.245,
            1.5+cos(clock*4+i)*.9,i%2?gold:ivory);
        }
      }
      if(resolving&&result==='miss'){
        const gone=ease((t-.45)/.36);
        size*=1-gone;
        if(gone)glint(c,cx,plateY,4*(1-gone));
      }
      if(size>1&&food)morsel(c,food,load(food),x,y,size,clock);
      if(winner){
        if(!reduce&&result==='eat'&&t>.86&&t<1.20){
          const [mouthX,mouthY]=winner.mouth;
          const p=(t-.86)/.34,r=winner.s;
          for(let i=-2;i<=2;i++)box(c,i%2?ivory:gold,
            mouthX+i*r*(6+p*12),mouthY+r*p*(p*57-14-6*abs(i)),4*r,4*r);
        }
        celebration(c,winner,result,t,reduce);
      }
      // Slide the cover clear fast enough to expose the food on the first open frame.
      if(!reduce&&phase==='open'&&t<.24){
        const p=ease(t/.24);
        c.save();c.globalAlpha=.78*(1-p);
        c.translate(cx+dish*(.26+p),cy-dish*(.62+p*.46));c.rotate(.34+p*.8);
        c.drawImage(lid,-dish*.44,-dish*.335,dish*.88,dish*.66);
        c.restore();
      }
    }
    for(const seat of seats)seatLabel(c,seat,dinner,me);
  }
  return {draw,destroy(){
    stopped=true;backdrop=scene=null;
    sheets.clear();reactions.clear();
    canvas.width=canvas.height=1;
  }};
}
