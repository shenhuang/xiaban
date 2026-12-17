// The room clock drives the whole scene. Rendering a frame is also safe after a
// reconnect, a skipped animation frame, or a viewport change in mid-flight.
const menu=['chicken','burger','cake','skewers','sushi','shrimp-skewer','firecracker',
  'gingerbread','xmas-cake','roast-turkey','xmas-pudding','candy-cane',
  'jiaozi','tangyuan','niangao','fish','orange'];
// Avatar atlas coordinates for mouth, eyes and shirt sleeve.
const faces={
  lufei:[120,75,113,46,'#ff8f33'],bao:[111,74,108,58,'#ffca2f'],
  shiwu:[118,74,113,55,'#fff4e9'],nezha:[108,72,111,49,'#3d72f8'],
  cy:[98,75,98,57,'#fa2653'],sophia:[109,75,105,55,'#8cedcc'],
  chen:[99,74,99,54,'#325b9d'],surf:[103,62,101,45,'#e59969']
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
function gradient(c,h,stops) {
  const g=c.createLinearGradient(0,0,0,h);
  stops.forEach((x,i)=>g.addColorStop(i/(stops.length-1),x));
  return g;
}
function layout(w,h,count){
  const row=w/h>1.20||count<=2;
  const rim=round(h*(row?.425:.332));
  const cx=w/2,cy=round(h*(row?.723:.602));
  const dish=min(w*(row?.51:.345),(cy-rim)*1.30);
  const top=count===3?1:2;
  const size=min(rim-41,h*.34,w*(row?min(.324,.80/count):.268));
  const seats=Array.from({length:count},(_,i)=>{
    const side=!row&&i>=top;
    const n=row?count:top;
    const x=side?(i===top?.145:.855)*w:n===2?(i===0?.254:.746)*w:n===1?w*.5:w*(.166+.668*i/(n-1));
    const y=side?round(h*.740):rim;
    const tall=side?min(w*.24,h*.215):size;
    const maxLabel=side?w*.28:n>2?w*.668/(n-1)-5:w*.47;
    return {x,y,side,s:max(0.16,tall/123),dir:x<=cx?1:-1,maxLabel};
  });
  return {w,h,row,rim,cx,cy,dish,seats};
}

// Render the window, lanterns and carved table once, on a deliberately small
// pixel grid. Dynamic labels are drawn separately at the display's real DPR.
function room(scene,season){
  const unit=clamp(min(scene.w,scene.h)/200,1.5,3.25);
  const canvas=surface(round(scene.w/unit),round(scene.h/unit));
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const rim=scene.rim/unit,cy=scene.cy/unit,cx=w/2,R=scene.dish/unit;
  const xmas=season==='christmas',newYear=season==='festival';
  const paint=(...a)=>box(c,...a),dot=(...a)=>oval(c,...a);
  let seed=2919;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  paint(gradient(c,rim,['#101544','#332d85','#9661be','#ff927d']),0,0,w,h);
  for(let i=0;i<w*.52;i++)paint(i%3?'#a4b9ff':'#fffcd2',rnd()*w,rnd()*rim,1,1);
  dot(ivory,cx,rim*.27,6,6);
  dot('#342d82',cx-2,rim*.27-2,5,5);
  for(let j=0;j<2;j++){
    for(let x=0;x<w;){
      const bw=4+Math.floor(rnd()*11),y=round(rim*(.38+.18*j+rnd()*.27));
      paint(j?'#282564':'#65449c',x,y,bw,rim-y+4);
      paint(j?'#473786':'#8258b9',x,y,bw,1);
      for(let i=x+2;i<x+bw-1;i+=3)for(let m=y+3;m<rim;m+=3){
        if(rnd()<.48)paint(rnd()<.5?'#ffa377':'#89d1fa',i,m,1,1);
      }
      x+=bw+1;
    }
  }
  const wood='#682637',shadow='#371b39',edge='#c96240';
  paint(shadow,0,rim-2,w,h);
  for(let y=rim;y<h;y+=9){
    paint(y%2?'#713042':'#803947',0,y,w,8);
    paint('#a44a42',0,y,w,1);
    for(let x=y%2?15:46;x<w;x+=61){
      paint('#53233c',x,y,1,8);
      paint('#9b4444',x+4,y+3,10+rnd()*12,1);
    }
  }
  for(const x of [1,w-10]){
    paint(shadow,x,0,9,rim+4);paint(wood,x+1,0,7,rim+3);paint(edge,x+1,0,2,rim+2);
    paint(gold,x+1,rim-2,7,1);
  }
  for(let x=6;x<w-5;x+=max(26,round((w-10)/4))){
    paint('#462345',x,0,2,rim);paint('#a84949',x,0,1,rim);
  }
  paint(shadow,0,0,w,5);paint(edge,0,3,w,1);
  paint(edge,0,rim,w,2);paint('#f19453',0,rim,w,1);
  for(const x of [w*.077,w*.923]){
    const y=rim*.33;
    paint(gold,x-1,3,1,y+10);
    paint('#de4639',x-1,y+7,2,9);
    paint(gold,x-2,y+9,4,2);
    dot(shadow,x,y,9,9);dot('#d22d47',x,y,8,8);
    dot('#ff7340',x,y,6,8);dot('#ffd36a',x,y,3,8);
    for(const i of [-9,7]){
      paint('#462033',x-5,y+i,10,3);paint(gold,x-4,y+i+1,8,1);
    }
  }
  if(xmas||newYear){
    for(let i=0;i<w;i+=5){
      const y=6+3*sin(i*.14);
      paint(xmas?'#19766d':'#ad2741',i,y,5,3);
      if(i%2===0)paint(i%3?gold:ivory,i+2,y+3,2,2);
    }
  }
  const rx=w*(scene.row?.524:.448),ry=scene.row?h*.248:cy-rim;
  const base=rim+ry;
  const table=(color,x,y,r,v)=>{
    for(let i=-round(v);i<=round(v);i++){
      const half=round(r*(1-(abs(i)/(v+.6))**4)**.25);
      paint(color,x-half,y+i,2*half,1);
    }
  };
  const drop=round((h-base-ry)*.66);
  table('#47213c',cx,base+drop+2,rx+1,ry);
  table(ink,cx,base+drop,rx,ry);
  table('#bf593d',cx,base+drop-1,rx-1,ry);
  table('#752338',cx,base+drop-3,rx-1,ry);
  for(let i=1;i<16;i++){
    const x=cx-rx*(1-i/8),y=base+ry*(1-(1-i/8)**4)**.25;
    paint('#9f2d3a',x-2,y,4,drop-3);
    if(drop>8)paint('#f0a04c',x-1,y+drop-6,2,2);
  }
  table(shadow,cx,base+1,rx,ry);dot(gold,cx,base,rx-1,ry);
  table('#c25a33',cx,base-1,rx-2,ry-1);dot('#ffa956',cx,base-1,rx-4,ry-2);
  table('#ab2938',cx,base-1,rx-5,ry-3);
  table('#d34241',cx,base-1,rx-8,ry-5);
  table('#ec6245',cx,base-2,rx-9,ry-6);
  for(let i=0;i<64;i++){
    const a=cos(i*PI/32),b=sin(i*PI/32);
    const x=cx+(rx-7)*Math.sign(a)*sqrt(abs(a)),y=base-1+(ry-4)*Math.sign(b)*sqrt(abs(b));
    paint('#ffe083',x-1,y,2,1);
  }
  for(let i=0;i<220;i++){
    const angle=rnd()*PI*2,t=.54+.34*rnd();
    const x=cx+rx*t*cos(angle),y=base+ry*t*sin(angle);
    paint('#db4f42',x,y,2,1);
  }
  // Tiny porcelain side plates, folded napkins and tea.
  const left=cx-w*.215,right=cx+w*.215;
  paint('#bc3340',left,rim+2,right-left,ry*2+drop-4);
  for(const x of [left,right]){
    paint('#842541',x-2,rim+1,5,ry*2+drop-3);
    paint('#ffbe51',x-1,rim+1,3,ry*2+drop-3);
    paint('#e76e3f',x,rim+1,1,ry*2+drop-3);
  }
  for(let y=rim+5;y<base+ry+drop-4;y+=9){
    for(let x=left+6;x<right-4;x+=9)glint(c,x,y,.7,'#d75044');
  }
  paint(shadow,left+1,base+ry,right-left-2,drop-2);
  paint('#87203a',left+1,base+ry,right-left-2,drop-3);
  paint('#f8a348',left+1,base+ry-1,right-left-2,2);
  for(let x=left+5;x<right-1;x+=5)paint('#de7343',x,base+ry+2,1,drop-6);
  const plate=(x,y,s)=>{
    dot('#ac3040',x,y+2,s+1,s*.4);
    dot('#5b3050',x,y+1,s,s*.4);
    dot('#b6d9f3',x,y,s,s*.4);
    dot('#fff9dc',x,y-1,s,s*.38);
    dot('#538ccc',x,y-1,s*.79,s*.295);
    dot('#e8f3fa',x,y-1,s*.68,s*.245);
    paint('#218d89',x-s*.4,y-3,s*.8,4);
    paint('#65e8c0',x-s*.4,y-3,s*.8,1);
    paint(gold,x-1,y-3,2,4);
  };
  const cup=(x,y)=>{
    dot('#a73335',x,y+1,5,2);
    paint('#614160',x-4,y-5,8,6);paint('#bee6fa',x-3,y-5,6,6);
    paint('#5484cf',x-3,y-2,6,1);dot('#fff7e1',x,y-5,4,2);dot('#b9592c',x,y-5,3,1);
  };
  const isRow=scene.row;
  for(const sign of [-1,1]){
    const x=cx+sign*w*(isRow?.315:.296),y=base-ry*(isRow?.36:.63);
    plate(x,y,min(13,w*.057));cup(x+sign*min(21,w*.092),y+3);
    if(isRow&&scene.seats.length>=3){
      plate(cx+sign*w*.14,rim+ry*.35,min(12,w*.055));
    }else if(!isRow){
      plate(cx+sign*w*.192,cy+ry*.578,min(13,w*.057));
      cup(cx+sign*w*.088,cy+ry*.72);
    }
  }
  // A raised rotating jade serving tray.
  const tray=R*.61;
  dot('#a12d40',cx,cy+4,tray+1,tray*.38);
  dot(ink,cx,cy+1,tray,tray*.37);
  dot('#176270',cx,cy,tray-1,tray*.37);
  dot('#4ac7b1',cx,cy-2,tray-1,tray*.37);
  dot('#c6f7d8',cx,cy-3,tray-2,tray*.35);
  dot('#20978e',cx,cy-3,tray-4,tray*.33);
  dot('#f0a74f',cx,cy-3,tray*.83,tray*.27);
  dot(ivory,cx,cy-4,tray*.81,tray*.26);
  dot('#afc9e1',cx,cy-4,tray*.69,tray*.205);
  dot('#f9f5ed',cx,cy-3,tray*.65,tray*.18);
  return canvas;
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
// The fork extends from a moving shoulder. Its tines stay attached to the dish
// as the handle turns from stabbing down to lifting toward the winner's mouth.
function fork(c,seat,target,time){
  const {x,y,s,dir,role}=seat;
  const startX=x+dir*s*24,startY=y-26*s;
  const reach=target?.reach||0,lift=target?.lift||0;
  const idle=1-reach-lift;
  const aimX=(target?.cx||0)-startX,aimY=(target?.cy||0)-startY;
  const extension=min(.42,78*s/max(1,Math.hypot(aimX,aimY)));
  const wristX=startX+idle*dir*s*20+reach*aimX*extension+lift*dir*s*38;
  const wristY=startY+idle*s*(6+sin(time*3)*3)+reach*aimY*extension+lift*s*36;
  const dx=idle*(wristX+s*dir*32)+(1-idle)*(target?.x||0);
  const dy=idle*(wristY-s*67)+(1-idle)*(target?.y||0);
  const angle=Math.atan2(dy-wristY,dx-wristX),len=Math.hypot(dy-wristY,dx-wristX);
  c.save();
  c.lineCap='round';
  const elbowX=mix(startX,wristX,.42)-dir*s*9*reach;
  const elbowY=mix(startY,wristY,.42)+s*10*(lift+reach);
  line(c,ink,20*s,startX,startY,elbowX,elbowY);
  line(c,ink,18*s,elbowX,elbowY,wristX,wristY);
  line(c,faces[role][4],14*s,startX,startY,elbowX,elbowY);
  line(c,'#ffbc8b',12*s,elbowX,elbowY,wristX,wristY);
  c.translate(wristX,wristY);c.rotate(angle);c.scale(s,s);
  const tip=len/s;
  c.lineCap='butt';
  box(c,ink,-18,-5,tip-2,10);box(c,'#7ca6cc',-16,-3,tip-2,6);
  box(c,'#fffbe8',-15,-3,tip-4,3);
  box(c,'#dd6333',-16,-3,34,6);box(c,gold,-14,-3,32,2);
  box(c,gold,14,-5,4,10);
  panel(c,ink,tip-31,-13,16,26,4);
  panel(c,'#95bfdf',tip-28,-10,12,20,3);
  for(const offset of [-10,0,10]){
    box(c,ink,tip-20,offset-4,21,8);
    box(c,ivory,tip-23,offset-2,22,4);
  }
  panel(c,ink,-10,-11,22,22,4);panel(c,'#e87758',-7,-8,16,16,3);
  panel(c,'#ffcea0',-7,-8,13,12,3);box(c,ivory,-4,-6,7,3);
  c.restore();
}
function express(c,role,mood,t){
  const [mx,my,ex,ey]=faces[role];
  if(mood==='soot'){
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
function character(c,seat,art,mood,time){
  const {x,y,s,dir,role,side}=seat;
  const [mx,my]=faces[role];
  const bounce=mood==='laugh'?abs(sin(time*12))*8:mood==='eat'?abs(sin(time*9))*6:0;
  const turn=mood==='reject'?-8:0;
  const sway=mood==='soot'?sin(time*60)*3:turn;
  const top=y-(123+bounce+sin(time*3+seat.id)*2)*s;
  seat.mouth=[x+dir*s*(mx-96+sway),top+s*my];
  c.save();c.translate(x,0);c.scale(dir,1);
  if(side){
    c.save();c.translate(0,y);c.scale(s,s);
    oval(c,'#632535',0,58,63,14);
    panel(c,ink,-61,-59,100,97,8);panel(c,'#b0443a',-57,-55,92,85,6);
    panel(c,gold,-52,-50,82,68,6);panel(c,'#973447',-47,-45,72,60,5);
    for(const dx of [-54,25]){
      box(c,ink,dx,16,13,42);
      box(c,'#b85339',dx+3,20,7,34);
      box(c,gold,dx+3,45,7,4);
    }
    panel(c,ink,-61,7,112,19);
    panel(c,'#ee8644',-58,9,106,13);
    box(c,'#ffcb58',-54,10,98,3);
    c.restore();
  }else{
    c.beginPath();c.rect(-110*s,top-10,220*s,y-top+13*s);c.clip();
  }
  c.translate(sway*s,top);c.scale(s,s);
  if(art){
    // The static selection pose has a raised arm on two characters. Keep the
    // original hair, hat and costumes, replacing the front arm with the fork.
    c.save();
    c.beginPath();
    const edge=role==='surf'?31:role==='nezha'?43:79;
    const outer=role==='surf'?-76:-96;
    c.moveTo(outer,0);c.lineTo(edge,0);c.lineTo(edge,84);
    c.lineTo(32,94);c.lineTo(23,113);c.lineTo(23,137);
    c.lineTo(outer,137);c.closePath();c.clip();
    c.drawImage(art,-96,0,192,176);
    c.restore();
    if(side){
      // Bent knees in front of the stool. Each foot uses the avatar's own shoe.
      const pants=role==='surf'?'#36caed':role==='sophia'?'#c63050':role==='cy'?'#38344c':'#26375e';
      for(const leg of [1,-1]){
        const hx=leg*17,kx=hx+20;
        c.lineCap='round';
        for(const [color,width] of [[ink,23],[pants,17]]){
          line(c,color,width,hx,127,kx,134);
          line(c,color,width,kx,134,kx+6,152);
        }
        if(role==='cy'){
          panel(c,ink,kx-5,147,26,13);
          panel(c,gold,kx-2,151,20,7);
        }else c.drawImage(art,leg===1?100:62,148,34,21,kx-8,146,34,21);
      }
      if(role==='cy')c.drawImage(art,46,124,92,29,-50,122,92,29);
    }
  }else{
    panel(c,ink,-36,63,72,60,6);panel(c,faces[role][4],-32,68,64,54,6);
    oval(c,ink,0,46,44,44);oval(c,'#ffbc8b',0,52,38,36);
    box(c,ink,-11,45,7,10);box(c,ink,15,45,7,10);
  }
  c.translate(-96,0);
  if(mood)express(c,role,mood,time);
  c.restore();
}
function seatLabel(c,seat,dinner,me){
  const {x,y,s,id,name,maxLabel,online}=seat;
  const self=id===me,skip=dinner.skip===id;
  const points=dinner.scores?.[id]||0;
  const score=skip?'休息 '+points:online===false?'离线':String(points);
  const size=round(clamp(maxLabel*.12,11,15));
  const h=size+10,z=round(y-128*s-h-5);
  c.save();
  c.font='bold '+size+'px '+font;
  const sw=round(c.measureText(score).width)+10;
  const wide=min(maxLabel,round(c.measureText(name).width)+sw+19);
  const left=round(x-wide/2),right=left+wide;
  panel(c,ink,left-1,z-1,wide+2,h+4);
  panel(c,self?gold:'#638ebf',left,z,wide,h);
  panel(c,self?'#ffde80':'#11244b',left+1,z+1,wide-2,h-2);
  panel(c,skip||online===false?'#87314a':'#153654',right-sw-3,z+3,sw,h-6);
  c.textBaseline='middle';c.textAlign='center';
  c.fillStyle=self?ink:'#fffdea';
  c.fillText(name,left+(wide-sw-3)/2,z+h/2+.5,wide-sw-10);
  c.fillStyle=skip||online===false?ivory:points<0?'#ff9989':aqua;
  c.fillText(score,right-sw/2-3,z+h/2+.5);
  c.restore();
}
function tint(art,mood){
  const canvas=surface(192,176),c=canvas.getContext('2d');
  c.drawImage(art,0,0);
  c.globalCompositeOperation='source-atop';
  if(mood==='soot')box(c,'rgba(23,17,33,.84)',0,0,192,176);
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
    c.fillText(food==='firecracker'?'鞭炮':'美食',0,0);
  }
  c.restore();
}
function celebration(c,seat,result,t){
  const {s,x,y}=seat;
  const boom=result==='boom',a=t-.87;
  if(a<0)return;
  c.save();
  c.translate(x,y-60*s);c.scale(s,s);
  for(let i=0;i<12;i++){
    const r=(i+a)*PI*2/12,h=30+min(1,a*3)*55;
    const dx=cos(r)*h,dy=sin(r)*h-5;
    if(boom&&a<.48){
      const half=56*(1-a/.48);
      panel(c,ink,dx-half/2,dy-half/2,half,half,half*.22);
      panel(c,i%2?gold:'#ff682d',dx-half*.38,dy-half*.38,half*.76,half*.76,half*.2);
    }else if(boom&&i<5){
      const p=(a*1.4+i*.27)%1;
      const k=6+9*(1-p);
      c.globalAlpha=1-p;
      panel(c,'#4b4458',i*19-40,-44-p*59,k,k);
      c.globalAlpha=1;
    }else if(!boom&&result==='eat'){
      glint(c,dx,dy,2+sin(i+.7+a*7)*1.7,i%2?ivory:gold);
    }
  }
  if(boom&&a<.31){
    const size=min(1,a*16)*(1-a/.41);
    c.save();c.scale(size,size);
    c.strokeStyle=ink;c.lineWidth=5;
    for(const [color,rad] of [['#ff682d',124],['#ffd854',96],['#fffad2',72]]){
      c.beginPath();
      for(let i=0;i<22;i++){
        const angle=i*PI/11+a*1.2,length=rad*(i%2?1:.57);
        c.lineTo(cos(angle)*length,sin(angle)*length);
      }
      c.closePath();c.fillStyle=color;c.fill();
      if(rad===124)c.stroke();
    }
    c.font='900 74px '+font;
    c.textBaseline='middle';c.textAlign='center';c.lineWidth=9;
    c.strokeText('砰',0,0);c.fillStyle='#ffce50';c.fillText('砰',0,0);
    c.restore();
  }
  if(a>.17){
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
  c.save();c.translate(x-52*dir*s,y-90*s);c.rotate(-dir*.21);
  c.font='900 '+round(max(13,24*s))+'px '+font;
  c.lineJoin='round';c.strokeStyle=ink;c.fillStyle=gold;
  c.lineWidth=max(3,s*6);c.textAlign='center';
  c.strokeText('哈',0,sin(t*15)*4);c.fillText('哈',0,sin(t*15)*4);
  c.restore();
}
export function createFeastArt(canvas){
  const c=canvas.getContext('2d');
  const sheets=new Map(),reactions=new Map(),lid=makeLid();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let scene,backdrop,layoutKey,stopped=false;
  function load(key){
    if(!sheets.has(key)){
      const image=new Image();
      image.fetchPriority='low';
      image.src='./assets/'+key+'.png'+(key.startsWith('bao-')?'?v=night12':'');
      sheets.set(key,image);
    }
    const img=sheets.get(key);
    return img.complete===false||!img.width?null:img;
  }
  sheets.set('lamb',makeLamb());
  for(const key of menu)load(key);
  function draw({players,dinner,me,now}){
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
      backdrop=room(scene,dinner.season);layoutKey=key;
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
    c.drawImage(backdrop,0,0,w,h);
    for(let i=0;i<players.length;i++){
      const seat=seats[i],p=players[i];
      seat.name=p.name;seat.role=p.role;seat.id=p.id;seat.online=p.online;
      const got=hit&&p.id===dinner.winner;
      if(got)winner=seat;
      const mood=reacted?(got?(result==='boom'?'soot':result):
        result==='boom'?'laugh':result==='eat'?'envy':null):
        got&&t>.68&&result==='eat'?'bite':null;
      let art=load((p.role==='lufei'?'':p.role+'-')+'avatar');
      if((mood==='soot'||mood==='reject')&&art){
        const expression=p.role+mood;
        if(!reactions.has(expression))reactions.set(expression,tint(art,mood));
        art=reactions.get(expression);
      }
      character(c,seat,art,mood,clock);
      if(!got&&p.id!==dinner.skip)fork(c,seat,null,clock);
      if(mood==='laugh')tease(c,seat,clock);
    }
    const plateY=cy-dish*.258,foodSize=dish*.52;
    if(closed){
      c.drawImage(lid,cx-dish/2,cy-dish*.57,dish,dish*.75);
      const k=1+.7*cos(clock*3);
      glint(c,cx-dish*.23,cy-dish*.29,k);
    }else{
      let x=cx,y=plateY,size=foodSize;
      if(winner){
        const [mx,my]=winner.mouth;
        const stab=ease(t/.245),pull=ease((t-.30)/.56),back=ease((t-1)/.25);
        const avoid=result==='reject'?winner.dir*40*winner.s:0;
        x=mix(cx,mx+avoid,pull);
        y=mix(plateY,my,pull)-sin(PI*pull)*min(h*.12,dish*.48);
        size*=1-pull*.48;
        if(result==='eat')size*=1-ease((t-.79)/.25);
        if(result==='boom'&&reacted)size=0;
        if(result==='reject'&&t>.88){
          const fall=ease((t-.88)/.52);
          x=mix(x,cx,fall);y=mix(y,plateY,fall)-dish*.25*sin(PI*fall);
          size=mix(size,foodSize*.88,fall);
        }
        fork(c,winner,{x,y,cx,cy:plateY,reach:stab*(1-pull),lift:pull*(1-back)},clock);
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
      if(winner)celebration(c,winner,result,t);
      // Slide the cover clear fast enough to expose the food on the first open frame.
      if(!reduce&&phase==='open'&&t<.24){
        const p=ease(t/.24);
        c.save();c.globalAlpha=.78*(1-p);
        c.translate(cx+dish*(.26+p),cy-dish*(.62+p*.46));c.rotate(.34+p*.8);
        c.drawImage(lid,-dish*.5,-dish*.4,dish,dish*.75);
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
