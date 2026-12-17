// Local selfie sprites use the same feet (168px) and atlas cells as the
// original runners. The editor and the generated sheets share one painter.
const ink='#16132e', white='#fffbea', gold='#ffcd48', blue='#80e8ff';
const kits={
  male:   ['#25cfc9','#2075ac','#97fff3','#1c3663','#374f89','#ff9141'],
  female: ['#ff5080','#b12767','#ffa7b6','#412757','#793d82','#ffe767'],
  heli:   ['#669282','#324960','#9ccb9c','#324960','#507668','#ffbf37'],
  bag:    ['#ffae37','#dd5939','#ffe580','#303361','#495d91','#f44242']
};

// Pixel coordinates in the 192 by 176 front-facing edit pose.
// A level gaze lies 40 percent of the way down the saved square.
export function selfFace(kind) {
  const size=kind==='heli'?72:kind==='bag'?76:84;
  return {x:104-size/2,y:kind==='heli'?26:kind==='bag'?22:10,size};
}

// The crop guides and the two cutouts use the same 192 × 176 coordinates.
export const bagEyes=[{x:87,y:52,rx:11,ry:10},{x:121,y:52,rx:11,ry:10}];

export function selfSheet(kind,photo,sheet) {
  const lift=sheet==='dumbbell-lift', running=sheet==='jogger', sit=sheet==='cry';
  const w=lift?256:192, h=lift?240:176;
  const rows=lift||running ? 4 : 1, cols=lift||running ? 12 : sit ? 4 : 1;
  const canvas=document.createElement('canvas');
  canvas.width=cols*w;
  canvas.height=rows*h;
  const ctx=canvas.getContext('2d');
  for(let row=0;row<rows;row++) {
    const pose=lift?'lift':sit?'cry':running?['run','happy','hurt','ko'][row]:sheet;
    for(let col=0;col<cols;col++) {
      ctx.save();
      ctx.translate(col*w+(w-192)/2,row*h+h-176);
      ctx.beginPath();ctx.rect((192-w)/2,176-h,w,h);ctx.clip();
      drawSelf(ctx,kind,photo,col,pose,row);
      ctx.restore();
    }
  }
  return canvas;
}

// [kneeX, kneeY, ankleX, ankleY, shoe tilt, elbowX, elbowY, handX, handY].
// The far side trails the near side by half a stride, exactly four cells.
const gait=[
  [56,66,62,77,-10, 32,54,24,46],
  [54,69,51,77,  0, 32,56,27,49],
  [45,70,37,76, 10, 35,57,46,59],
  [35,65,26,68, 42, 44,58,55,50],
  [34,67,24,66, 62, 51,57,62,50],
  [39,70,29,62, 62, 48,58,57,52],
  [49,66,39,62, 43, 38,59,46,58],
  [56,61,54,71, 14, 33,55,25,48]
];
// Take-off, apex, landing and rest. These cells also appear in fall poses.
const leap=[
  [[37,67,27,61,65,33,53,23,48],[59,58,61,70,18,63,49,74,41]],
  [[53,65,42,69,22,30,53,20,51],[59,57,68,65,-15,63,50,75,46]],
  [[54,66,60,76,-12,31,50,21,48],[34,66,24,70,38,63,52,74,56]],
  [[41,69,37,77,0,32,55,34,62],[53,69,55,77,0,63,56,61,62]]
];
const press=[
  [[16,55,14,37],[82,55,91,36]],
  [[14,39,12,15],[86,40,91,16]],
  [[15,23,20,-4],[86,23,85,-3]],
  [[24,21,26,-14],[77,21,76,-14]]
];

// Two source pixels per step, with the original photograph at full resolution.
export function drawSelf(ctx,kind,photo,frame=0,pose='run',stage=0) {
  const [cloth,shade,light,pants,crease,accent]=kits[kind];
  const heli=kind==='heli', bag=kind==='bag', female=kind==='female';
  const {x,y,size}=selfFace(kind);
  const cx=52, cy=(y+size/2)/2, r=size/4;
  const round=Math.round, sin=Math.sin, cos=Math.cos;
  const angle=(pose==='ko' ? Math.min(5,frame) : frame)*Math.PI/4;
  const seated=pose==='cry', down=pose==='ko', lifting=pose==='lift';
  const f=down?2:frame;
  const bob=seated?8+(frame%2):f<8?[0,2,0,-1,0,2,0,-1][f]:f<10?-1:0;
  ctx.save();
  ctx.scale(2,2);
  function box(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(round(x),round(y),w,h);
  }
  function disk(x,y,rx,ry,color) {
    ctx.fillStyle=color;
    for(let j=-ry;j<=ry;j++) {
      const n=round(rx*Math.sqrt(1-(j/(ry+.3))**2));
      ctx.fillRect(round(x)-n,round(y)+j,2*n+1,1);
    }
  }
  function stroke(x,y,u,v,width,color) {
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
    ctx.fillStyle=color;
    for(let i=0;i<=n;i++) {
      ctx.fillRect(round(x+(u-x)*i/n)-Math.floor(width/2),round(y+(v-y)*i/n)-Math.floor(width/2),width,width);
    }
  }
  function poly(color,...p) {
    ctx.fillStyle=color;
    ctx.beginPath();ctx.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
    ctx.closePath();ctx.fill();
  }
  function photoWindow() {
    ctx.save();
    ctx.beginPath();
    if(bag) {
      for(const eye of bagEyes) {
        ctx.moveTo((eye.x+eye.rx)/2,eye.y/2);
        ctx.ellipse(eye.x/2,eye.y/2,eye.rx/2,eye.ry/2,0,0,2*Math.PI);
      }
    } else ctx.ellipse(cx,cy,r-.5,r,0,0,2*Math.PI);
    ctx.clip();
    box(27,0,50,52,bag?'#21182a':'#253359');
    if(photo) {
      const w=photo.videoWidth||photo.naturalWidth||photo.width;
      const h=photo.videoHeight||photo.naturalHeight||photo.height;
      const side=Math.min(w,h);
      ctx.imageSmoothingEnabled=true;
      if(side)ctx.drawImage(photo,(w-side)/2,(h-side)/2,side,side,x/2,y/2,size/2,size/2);
    } else if(!bag) {
      // An anonymous, empty visor in place of local photography on another device.
      poly('#374e78',24,0,80,0,36,47,20,47);
      stroke(30,43,70,1,3,'#475f88');
      stroke(34,42,73,1,1,'#5b759e');
    }
    ctx.restore();
  }
  function sparkle(x,y) {
    box(x-2,y,5,1,gold);box(x,y-2,1,5,white);box(x-1,y-1,3,3,white);
  }
  function rotor() {
    // Three pitched blades. In profile the near blade passes in front
    // of the mast and the opposite tips sweep behind it.
    box(49,5,7,10,ink);box(51,7,3,7,shade);box(51,7,1,6,light);
    for(let j=0;j<3;j++) {
      const a=angle+2*Math.PI*j/3;
      const dx=(down&&frame?10:39)*cos(a),dy=round(2*sin(a));
      stroke(cx,6,cx+dx,6+dy,4,ink);
      stroke(cx,6,cx+dx,6+dy,2,sin(a)>0?'#a1ccc2':'#5b7d80');
      stroke(cx+dx*.72,6+dy,cx+dx*.84,6+dy,2,shade);
      stroke(cx+dx*.87,6+dy,cx+dx,6+dy,2,gold);
    }
    disk(cx,6,5,3,ink);disk(cx,6,3,2,crease);
    box(50,5,4,1,'#becdb3');box(52,4,2,1,white);box(51,7,4,1,accent);
  }
  function tail() {
    poly(ink,46,49,44,61,10,41,6,26,12,26,18,36);
    poly(crease,42,50,42,58,12,40,8,28,11,28,17,38);
    stroke(16,38,36,48,2,light);stroke(15,40,32,50,2,shade);
    stroke(23,41,20,45,2,gold);stroke(26,43,23,47,2,gold);
    box(7,27,5,2,'#ff6c33');
    for(let i=0;i<4;i++) {
      const a=-1.5*angle+.36+i*Math.PI/2;
      const dx=round(9*cos(a)),dy=round(9*sin(a));
      stroke(12,37,12+dx,37+dy,4,ink);
      stroke(12,37,12+dx,37+dy,2,light);
      box(11+dx,36+dy,2,2,i%2?gold:'#ff8052');
    }
    disk(12,37,3,3,ink);disk(12,37,2,2,gold);box(12,36,1,1,white);
  }
  function bagHead() {
    // Upside down: the closed, folded base sits on the crown. The loose
    // opening hangs over the shoulders, with a few small tears at the edge.
    const rim='#ffe1a0',lit='#f5c37c',paper='#e6aa62',fold='#c68148',shade='#995335';
    poly(ink,27,4,33,2,52,4,68,3,74,6,73,22,75,36,75,51,69,49,65,52,
      58,50,54,52,47,50,42,51,40,48,38,53,31,51,25,47,28,31);
    // The slightly crushed side gusset.
    poly(shade,29,6,35,9,34,49,27,46,30,31);
    poly(fold,29,6,35,9,33,19,31,25);
    poly(fold,33,19,35,9,35,49,30,43);
    poly(paper,27,46,30,40,34,49);
    stroke(32,23,31,37,1,'#7e4333');
    // Top seam, triangular folds and the lighter front of the bag.
    poly(lit,29,6,33,4,52,6,68,5,72,8,36,11);
    poly(fold,29,6,34,5,40,9,35,11);
    poly(paper,34,9,72,7,71,23,73,36,73,48,69,46,65,50,
      58,48,54,50,47,48,43,49,40,45,37,51,33,49,35,31);
    stroke(35,9,70,7,1,rim);stroke(35,10,36,29,1,lit);
    stroke(35,30,33,48,1,lit);
    poly(fold,66,8,72,7,71,14,69,10);
    stroke(69,10,66,14,1,lit);
    poly(fold,73,48,69,46,65,50,68,43,69,35,71,28,73,36);
    stroke(69,35,71,30,1,lit);
    stroke(40,45,41,41,1,fold);stroke(39,45,40,41,1,lit);
    stroke(34,34,39,37,1,fold);stroke(35,35,39,38,1,lit);
    stroke(59,47,63,43,1,lit);
    for(const [u,v] of [[40,14],[52,17],[61,12],[46,39],[57,42],[66,36]]) {
      box(u,v,1,1,fold);box(u+1,v-1,1,1,lit);
    }
    // A dark cut edge and a few exposed paper fibres around each hole.
    for(const eye of bagEyes) {
      const u=(eye.x-1)/2,v=eye.y/2;
      disk(u,v+1,7,6,rim);
      disk(u,v-1,7,6,shade);
      disk(u,v,6,6,'#30202a');
    }
    box(37,22,2,2,shade);box(47,31,2,1,rim);
    box(64,20,1,2,shade);box(54,29,2,2,rim);
    photoWindow();
  }
  function trailingRibbon() {
    const sway=round(2*cos(angle*2));
    if (female) {
      poly(ink,36,13,32,10,22,12,17,23,14,30,7,32,17,36,23,33,17,40,14,41,24,44,34,37,39,22);
      poly('#402850',35,14,30,12,24,14,18,27,14,31,20,32,25,29,24,37,20,40,25,42,32,35);
      stroke(21,25,26,16,2,'#744170');stroke(18,30,22,27,1,'#af587b');
      poly(ink,34,12,27,6,23,8,25,15,33,18);
      poly(cloth,33,14,27,8,25,9,27,14,33,16);
      stroke(29,11,32,14,1,light);
    }
    poly(ink,38,14,26,16,15,13+sway,21,21+sway,15,24+sway,26,25+sway,39,18);
    poly(cloth,36,16,26,18,19,16+sway,23,21+sway,19,23+sway,26,23+sway,37,17);
    stroke(25,19+sway,35,16,1,light);
  }
  function head() {
    if(bag)bagHead();
    else {
      if(heli)rotor();
      else {
        ctx.save();
        if(down&&frame){ctx.translate(35,17);ctx.scale(.34,.62);ctx.translate(-35,-17);}
        trailingRibbon();
        ctx.restore();
      }
      disk(cx,cy,r+2,r+2,ink);
      disk(cx,cy,r+1,r+1,heli?light:white);
      photoWindow();
      if(heli) {
        poly(ink,30,27,32,18,38,13,44,10,60,10,70,15,74,25,65,18,54,16,40,20);
        poly(crease,32,24,34,18,42,13,47,11,60,11,69,16,71,21,64,17,53,15,40,18);
        stroke(37,17,48,12,2,light);box(49,12,11,1,light);
        box(48,11,9,5,ink);box(49,12,7,3,gold);box(49,12,5,1,white);
        box(29,23,9,14,ink);box(30,24,6,11,cloth);box(31,25,2,8,light);
        stroke(35,35,42,40,2,ink);box(41,39,5,3,ink);box(42,39,3,1,light);
        box(69,25,4,10,ink);box(70,26,2,7,cloth);
      } else {
        poly(ink,30,20,33,11,43,5,53,3,65,6,73,15,64,12,53,11,42,14);
        poly(cloth,31,18,35,11,43,7,53,4,65,7,71,13,62,10,52,10,43,12);
        stroke(36,12,47,7,2,light);stroke(47,7,57,6,1,light);
        stroke(58,6,60,9,2,accent);stroke(62,7,64,10,2,white);
        disk(32,16,4,4,ink);disk(32,16,3,3,cloth);box(31,14,3,2,light);
      }
    }
    if(pose==='happy')sparkle(72,16);
    if(pose==='hurt'||down||seated) {
      for(const x of bag?[42,62]:[40,65]){
        const y=bag?31:heli?32:26, length=seated ? 18+frame%2*3 : 9;
        stroke(x,y,x-3,y+length,4,'#144180');
        stroke(x,y,x-3,y+length,2,'#43ccff');
        stroke(x,y,x-2,y+4,1,white);box(x-3,y+length,1,1,blue);
      }
    }
  }
  function shoe(ax,ay,degrees,front) {
    ctx.save();
    ctx.translate(ax,ay);ctx.rotate(degrees*Math.PI/180);
    poly(ink,-5,-4,3,-4,5,-1,10,1,11,5,8,7,-4,7,-5,5);
    box(-4,0,12,6,'#8ca7dc');
    box(-3,-2,6,6,front?white:'#dbe6ff');
    box(1,1,7,3,front?white:'#b4c8f5');
    box(5,2,5,3,'#a9c2e6');box(6,2,3,2,white);
    box(-3,5,12,1,white);box(-4,1,3,3,accent);
    stroke(-1,3,3,1,1,shade);box(2,0,2,1,crease);
    ctx.restore();
  }
  function leg([kx,ky,ax,ay,tilt],front) {
    const hx=front?43:50, hy=61+bob;
    const fill=front?crease:pants;
    stroke(hx,hy,kx,ky,12,ink);stroke(kx,ky,ax,ay,10,ink);
    stroke(hx,hy,kx,ky,9,fill);stroke(kx,ky,ax,ay,7,fill);
    stroke(hx,hy+2,kx,ky+3,2,front?pants:ink);
    stroke(hx,hy-2,kx,ky-2,2,front?white:light);
    stroke(kx,ky-2,ax,ay-2,1,front?light:cloth);
    box(kx-2,ky,4,2,pants);
    shoe(ax,ay,tilt,front);
  }
  function fist(x,y,front) {
    disk(x,y,4,4,ink);
    disk(x,y,3,3,heli?shade:'#c8614a');
    box(x-2,y-2,5,4,heli?cloth:front?'#ffc282':'#ee9165');
    box(x-2,y-2,4,2,heli?light:'#ffe6aa');
    box(x+2,y,1,2,heli?accent:'#faaf7c');
  }
  function wing(x,y,side) {
    ctx.save();ctx.translate(x,y);ctx.scale(side,1);
    poly(ink,-3,-6,9,-5,21,1,23,7,9,6,1,3,-4,4);
    poly(crease,-2,-5,9,-3,20,2,21,5,9,4,-2,1);
    stroke(6,-3,19,2,2,light);box(16,1,3,4,accent);
    box(7,3,8,5,ink);box(8,4,6,2,cloth);box(13,4,2,2,'#fc7348');
    ctx.restore();
  }
  function arm([ex,ey,wx,wy],front) {
    const sx=front?40:55,sy=49;
    if(heli&&!down)wing((sx+ex)/2,sy+4,front?-1:1);
    stroke(sx,sy,ex,ey,10,ink);stroke(ex,ey,wx,wy,8,ink);
    stroke(ex,ey,wx,wy,5,heli?crease:front?'#ffb475':'#d37959');
    stroke(ex,ey-1,wx,wy-1,2,heli?light:'#ffdaa2');
    const u=round(sx+(ex-sx)*.68),v=round(sy+(ey-sy)*.68);
    stroke(sx,sy,u,v,12,ink);
    stroke(sx,sy,u,v,9,front?cloth:shade);
    stroke(sx-2,sy-2,u-2,v-2,2,front?light:cloth);
    stroke(sx-2,sy+3,u-2,v+2,2,shade);
    stroke(u-2,v+1,u+1,v+3,2,accent);
    fist(wx,wy,front);
  }
  function tee() {
    poly(ink,35,46,41,42,54,42,61,48,61,55,59,58,61,64,55,66,41,66,30,63,34,54);
    poly(shade,36,46,42,43,54,44,59,49,59,54,57,58,59,63,53,65,43,65,32,62,36,54);
    poly(cloth,39,45,53,44,58,49,58,54,56,57,58,61,47,63,34,61,38,54);
    poly(light,40,46,53,45,58,49,57,52,49,50,42,51);
    stroke(36,60,47,62,2,light);stroke(48,62,57,60,1,light);
    stroke(39,56,44,58,2,shade);box(54,57,4,1,shade);
    if(heli) {
      box(46,47,3,16,pants);box(47,48,1,14,light);
      box(51,51,6,7,shade);box(51,51,6,2,accent);
      box(53,54,2,2,light);box(39,62,18,2,pants);
      box(46,61,5,4,accent);box(47,62,3,2,shade);
    } else {
      stroke(46,51,51,55,2,white);stroke(51,55,57,50,2,white);
      box(48,56,3,2,accent);box(52,49,3,2,light);
      if(female)box(41,63,13,2,accent);
    }
  }
  function weight(x,y,side) {
    ctx.save();ctx.translate(x,y);ctx.rotate(side*(3-stage)*.067);
    box(-18,-2,37,5,ink);box(-18,-1,37,3,'#6484ca');box(-17,-1,35,1,white);
    for(const t of [-12,12]) {
      box(t-5,-6,11,13,ink);box(t-3,-8,7,17,ink);
      box(t-4,-5,9,11,'#145c77');box(t-3,-7,7,14,'#159db9');
      box(t-3,-5,6,9,'#19e7cc');box(t-2,-6,4,2,white);
      box(t-3,-4,2,5,'#beffed');box(t+3,-3,1,4,gold);
    }
    fist(0,0,true);
    ctx.restore();
  }
  function sit() {
    ctx.save();ctx.translate(0,bob+3);
    tee();
    for(const [sx,wx,wy] of [[40,32+frame,39],[56,72-frame,42]]) {
      const front=sx===40, ex=front?27:68;
      arm([ex,53,wx,wy],front);
      disk(ex,64,10,8,ink);disk(ex,64,8,7,pants);
      stroke(45,66,ex,61,11,ink);stroke(45,66,ex,61,8,crease);
      stroke(45,64,ex,59,2,light);
      disk(ex,67,8,7,ink);disk(ex,67,7,6,'#e4efff');disk(ex,68,6,4,'#819ad1');
      box(ex-3,65,7,2,white);box(ex-3,69,7,2,'#465478');
    }
    ctx.restore();
  }

  if(down&&frame) {
    const step=Math.min(frame,5);
    const [dx,dy,tilt]=[[0,0,0],[46,25,12],[41,26,27],[38,32,49],[34,45,69],[35,52,80]][step];
    const extra=bag?[0,3,4.5,3,1,1][step]:heli?[0,6,5,3,2,0][step]:0;
    ctx.translate(dx,dy+extra);ctx.rotate(-tilt*Math.PI/180);
    ctx.translate(-cx,-cy);
  }
  if(heli&&pose!=='head') {
    ctx.save();ctx.translate(0,bob);
    if(down&&frame){ctx.translate(44,53);ctx.scale(.36,.38);ctx.translate(-44,-53);}
    tail();ctx.restore();
  }
  if(pose!=='head') {
    if(seated)sit();
    else {
      const [near,far]=f<8?[gait[f],gait[(f+4)%8]]:leap[f-8];
      const back=lifting?press[stage][1]:far.slice(5);
      if(!lifting&&f<8) {back[0]+=11;back[2]+=11;}
      const front=lifting?press[stage][0]:near.slice(5);
      if(down&&frame) {
        const openness=Math.max(0,4-frame);
        front.splice(0,4,34-openness,55-openness,29-openness*2,57-openness*4);
        back.splice(0,4,59+openness*2,55-openness,58+openness*4,49-openness*3);
      }
      ctx.save();ctx.translate(0,bob);arm(back,false);ctx.restore();
      leg(far,false);leg(near,true);
      ctx.save();ctx.translate(0,bob);
      tee();arm(front,true);
      if(lifting) {
        weight(front[2],front[3],-1);
        weight(back[2],back[3],1);
        if(stage===3) {
          sparkle(9,frame%2?-20:-16);sparkle(94,frame%2?-16:-20);
        }
      }
      ctx.restore();
    }
  }
  // Tuck the tall paper corners inside the sprite as the runner tumbles.
  const tuck=bag && down && frame ? Math.max(0,4-frame) : 0;
  ctx.translate(0,bob+tuck);
  head();
  if(seated) {
    fist(34+frame,43,true);fist(71-frame,45,false);
    for(const dx of [0,1]) {
      const x=dx?80+frame:21-frame;
      disk(x,34+frame*4,2,3,'#44b4fc');
      box(x-1,32+frame*4,2,2,white);
    }
  }
  ctx.restore();
}
