// Atlas rows use 128 × 108 cells. The ground anchor at (64,88) leaves
// 20 pixels for the tail's delayed lift-off. CY's face stays at 2x detail.
function spring(u) {
  return u>0 ? Math.sin(16*u)*Math.exp(-3.9*u) : 0;
}
function pose(t,{wet,charge=0,jump=-1,land=0,hurt}) {
  if (wet) {
    const i=Math.floor(t*21)%20, a=i*Math.PI/10;
    return [58+i,19,-44+3*Math.sin(a),.095*Math.cos(a),1+.03*Math.cos(a)];
  }
  if (hurt) return [78,17,-37,-.19,1];
  if (jump>=0) {
    const i=Math.round(15*jump), u=i/15;
    const v=Math.cos(u*Math.PI), launch=Math.max(0,1-9*u);
    return [26+i,18+3*launch,-40-7.5*v+16*launch,-.33*v+.22*launch,1-.12*launch];
  }
  if (charge>0) {
    const i=Math.ceil(charge*10), q=i/10;
    const tremor=charge*charge*Math.sin(42*t);
    return [15+i,20+2*q+tremor,-36+8*q,-.07*q,1-.19*q];
  }
  if (land>0) {
    // One damped bounce flows from the chest to the belly and then the rump.
    const i=Math.round(15*Math.max(0,1-land/.65)), u=i/15;
    const squash=spring(u+.027);
    return [42+i,20+3*squash,-36+11*squash,.12*Math.exp(-12*u),1-.27*squash];
  }
  const i=Math.floor(t*9)%16, a=i*Math.PI/8;
  return [i,20+Math.sin(a-.6),-36+2*Math.sin(a),.045*Math.sin(a+.6),1+.038*Math.cos(a)];
}

// CY's mouth is 18 art pixels below the hood pivot. Match the released
// penguin to its last carried position, including the mirrored encounter.
function mouth([,x,y,tilt,scale]) {
  return [x+3/Math.sqrt(scale)*Math.cos(tilt)-18*scale*Math.sin(tilt),
          y+3/Math.sqrt(scale)*Math.sin(tilt)+18*scale*Math.cos(tilt)];
}
export function sealCarry(t,opts={}) {
  const [x,y]=mouth(pose(t,opts));
  return {x:(opts.flip?-1:1)*(x+8)/80,y:(y+9)/80,size:.35};
}

export const gulpTime=.4;

function ease(u) {
  u=Math.max(0,Math.min(1,u));
  return u*u*(3-2*u);
}

// Follow the target with the jaw, then let the rest of the body catch up.
// The caller keeps the prey on its course and clips it at the lips.
function bitePose(frame,bite,age,front,behind,nod) {
  const [mx,my]=mouth(frame);
  const chick=bite.foe?.penguin;
  const ready=ease(bite.open), relax=1-ease((age-.11)/.29);
  const reach=ease(chick ? Math.max(0,age/.09)**1.45 : age/.09);
  // Lean back to open the jaw if a landing put a chick right under the chin.
  const windup=chick ? Math.min(6,80*(bite.x-.19)-mx) : 6;
  const target=chick ? 80*(bite.x+(bite.wet ? .22 : .30)) : Math.max(mx+6,80*(bite.x+.21));
  const lean=((windup*ready-4*Math.sin(Math.PI*ready))*(1-reach)+(target-mx)*reach)*relax;
  const dy=(80*bite.y-my)*ready*relax;
  const stretch=1+.15*reach*(1-ease((age-.09)/.10))-.07*Math.sin(ready*Math.PI);
  // Keep the hood and trailing flippers inside the same fixed viewport
  // even when turning back at the end of a full-length jump.
  const extra=Math.max(0,stretch-1);
  const dx=Math.max(62+extra*80-behind,Math.min(front-62-extra*36-6*nod,lean));
  return {mx,my,dx,dy,stretch};
}

// Painted in the tilted face's own coordinates, so the eyes and tongue
// follow the head as the hood settles. Used only by the title animation.
function pullFace(ctx,u,t) {
  ctx.save();
  ctx.globalAlpha*=u;
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(2+side*9,2);
    ctx.scale(side,1);
    ctx.fillStyle='#2d1428';
    for (let i=0;i<4;i++) {
      ctx.fillRect(-4+2*i,-1-i,4,2);
      ctx.fillRect(-4+2*i,i,4,2);
    }
    ctx.fillStyle='#ff8290';
    ctx.fillRect(2,6,2,3);ctx.fillRect(6,5,2,3);
    ctx.restore();
  }
  ctx.translate(3,19);
  ctx.rotate(-.22+.13*Math.sin(t*17));
  ctx.scale(1,u);
  ctx.fillStyle='#491633';
  ctx.fillRect(-6,-1,13,9);ctx.fillRect(-5,8,11,3);ctx.fillRect(-3,11,7,1);
  ctx.fillStyle='#f54771';
  ctx.fillRect(-5,0,11,7);ctx.fillRect(-4,7,9,3);ctx.fillRect(-2,10,5,1);
  ctx.fillStyle='#a92b56';ctx.fillRect(0,0,1,5);
  ctx.fillStyle='#ffacc0';ctx.fillRect(2,6,2,2);
  ctx.restore();
}
export function drawSeal(ctx,avatar,x,y,unit,t,opts={}) {
  if (!avatar) return;
  const frame=pose(t,opts);
  const [index,hx,hy,tilt,scale]=frame;
  const bite=opts.bite;
  const age=bite?.age ?? (opts.fish>0 ? Math.max(0,gulpTime-opts.fish) : -1);
  let faceX=opts.hurt?256:opts.carry || opts.jump>=0?128:0;
  const k=unit/80;
  const facing=opts.flip || bite?.back ? -k : k;
  const left=x/k,right=((opts.width??Infinity)-x)/k;
  const nod=age>.15 ? ease((age-.15)/.1)*(1-ease((age-.25)/.13)) : 0;
  const lunge=bite && bitePose(frame,bite,age,facing<0?left:right,facing<0?right:left,nod);
  if (lunge && !opts.wet) opts.shadow?.(x+facing*lunge.dx,unit*.35);
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(facing,k);
  if (lunge) {
    const {mx,my,dx,dy,stretch}=lunge;
    ctx.translate(mx+dx,my+dy);
    ctx.rotate(.006*dy);
    ctx.scale(stretch,1/Math.sqrt(stretch));
    ctx.translate(-mx,-my);
  }
  if (bite && age<.10) {
    if (bite.open>.24) faceX=bite.open<.64?752:880;
  } else if (age>=0) {
    // Close, puff the cheeks and nod the chin once. Older saved runs
    // can resume mid-swallow with only the countdown and no target.
    if (age<.13 && bite) faceX=752;
    else if (age<.24) faceX=1008;
    else if (age<.34) faceX=1136;
    ctx.rotate(.11*nod);
    ctx.scale(1+.045*nod,1-.09*nod);
  }
  ctx.drawImage(avatar,index%10*128,Math.floor(index/10)*108,128,108,-64,-88,128,108);
  ctx.save();
  ctx.translate(hx,hy);
  ctx.rotate(tilt);
  ctx.scale(1/Math.sqrt(scale),scale);
  if (opts.grimace>0) {
    faceX=opts.grimace<.45 ? 752 : 880;
    ctx.rotate((-.14+.053*Math.sin(17*t))*opts.grimace);
  }
  ctx.drawImage(avatar,faceX,868,128,128,-32,-32,64,64);
  if (opts.grimace>0) pullFace(ctx,opts.grimace,t);
  ctx.restore();
  if (opts.carry) {
    const {x:px,y:py,size}=sealCarry(t,opts);
    ctx.translate((opts.flip?-80:80)*px,py*80);
    ctx.rotate(-.48+.1*Math.cos(12*t));
    if (opts.toy) drawToyPenguin(ctx,0,0,80*size);
    else drawPenguin(ctx,0,0,80*size,t,true);
  }
  ctx.restore();
  if (lunge) return {x:Math.round(x)+facing*(lunge.mx+lunge.dx),y:Math.round(y)+k*(lunge.my+lunge.dy)};
}

// Side-on gentoo chick. Each sprite uses the same shoulder pivot so the
// wings can sweep past its belly independently of its startled head.
const plumage={
  '#':'#10132a',d:'#1e2335',a:'#323848',b:'#4c5465',c:'#717e8c',
  g:'#94a9b8',i:'#c4d9e1',w:'#fffdf2',o:'#ef6728',y:'#ffb643',p:'#ff9291'
};
function feather(rows,palette=plumage) {
  let image;
  return ()=>{
    if (image) return image;
    image=document.createElement('canvas');
    image.width=Math.max(...rows.map(r=>r.length));
    image.height=rows.length;
    const c=image.getContext('2d');
    rows.forEach((row,y)=>{
      for(let x=0;x<row.length;x++) {
        if (row[x]===' ') continue;
        c.fillStyle=palette[row[x]];
        c.fillRect(x,y,1,1);
      }
    });
    return image;
  };
}
// A front-facing plush with a sewn smile, round feet and a red bow.
// The same rigid sprite is used on the track, in CY's mouth and in the HUD.
const plush=feather([
  '            ##########',
  '         ###bbbbbbbbbb###',
  '        #bbccccccbbbbbbba#',
  '       #bccwwwccbbbbbaaaaa#',
  '      #bcwwccbbbbbaaaaaaaad#',
  '     #bcwcbbbbbaaaaaaaaaaddd#',
  '     #bcbaawwwwwaawwwwwaaddd#',
  '    #bccawwwwwwwwwwwwwwwwaddd#',
  '    #bbawwwwwwwwwwwwwwwwwwadd#',
  '    #bawwww##wwwwwwww##wwwwdd#',
  '    #bawww#ww#wwwwww#ww#wwwdd#',
  '    #aawww####wwwwww####wwwdd#',
  '    #aawww####wwyyww####wwwdd#',
  '    #aawppw##w#yyyy#w##wppwdd#',
  '    #adppppwww#oooo#wwwppppdd#',
  '     #diwwwwwww####wwwwwwwid#',
  '      #diwww#wwwwwwww#wwwid#',
  '     ##adgi#rr#######r##ida##',
  '    #bbaad#rppprrrrpppr#daabb#',
  '   #bbaadg#rrr#rppp#rrr#gdaabb#',
  '  #cbaadgi#rpr#rrrr#rpr#igdaabc#',
  ' #cbaadgiww###w####w###wwigdaabc#',
  ' #bbadgiwwwwwwwwwwwwwwwwwwigdaab#',
  '#baaddgiwwwwwwwwwwwwwwwwwwigddaaa#',
  '#aadd#giwwwwwwwwwwwwwwwwwwig#ddaa#',
  '#add##dgiwwwwwwwwwwwwwwwwigd##dda#',
  ' ### #adgiwwwwwwwwwwwwwwigda# ###',
  '     #adggiiwwwwwwwwwwiiggda#',
  '      #a######iiiiii######a#',
  '      ##yyyyyy#gggg#yyyyyy##',
  '     #ywwyyyyyo####oyyyyywwy#',
  '     #yyyyyyyyo####oyyyyyyyy#',
  '     #oyyyyyyoo#  #ooyyyyyyo#',
  '      #ooooooo#    #ooooooo#',
  '       #######      #######'
],{...plumage,d:'#1e234d',a:'#24407b',b:'#3065af',c:'#68cdff',r:'#de1745'});
export function drawToyPenguin(ctx,x,y,size) {
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(plush(),x-size*.5,y-size*.5,size,size);
  ctx.restore();
}
const down=feather([
  '           #######',
  '          #bbbaaaa#',
  '         #cbaaaddd#',
  '        #cbbaadddi#',
  '       #cbbaaaddiw#',
  '       #bbaaaadiww#',
  '      #cbaaaadiwwww#',
  '     #cbaaaadiwwwww#',
  '     #bbaaadgwwwwwww#',
  '    #cbaaadgiwwwwwww#',
  '    #bbaaadgiwwwwwww#',
  '   #cbaaaagiwwwwwwwwi#',
  '   #bbaaadgiwwwwwwwwi#',
  '   #baaaadgiwwwwwwwwi#',
  '  #cbaaadggiwwwwwwwwi#',
  '  #bbaaadgiwwwwwwwwwi#',
  '  #baaaadgiwwwwwwwwwi#',
  '  #aaaaddgiiwwwwwwwwg#',
  ' ##aaaaddgiiwwwwwwwig#',
  '##daadddggiiiwwwwwig#',
  '#ddddddaggiiiiiiiigg#',
  ' #####ddagggggggggg#',
  '      ##dddaaaaaa##',
  '        #########'
]);
const head=feather([
  '      #######',
  '    ##ccbbbaa##',
  '   #cbbaaaaaadd#',
  '  #cbaaiiwaadddd#',
  ' #cbaaigwwaaddddd#',
  ' #bbaagiwadddddddd#',
  ' #bbaaiiaddddddddd#',
  '#bbaaaaddddddddddd#',
  '#baaaaddddddddddd#',
  '#baaaddddddddddd#',
  '#aaaaddddddddgi#',
  '#aaaddddddgiww#',
  '#aadddddgiiwww#',
  '#aadddgiwwwwww#'
]);
const flipper=feather([
  '     ###','    #cb#','   #cbb#','   #bba#','  #cbaa#','  #baad#',
  ' #bbaa#',' #baad#','#badd#','#aadd#','#add#','#dd#','#d#','##'
]);
const beak=feather(['       ###','    ###yy#','  ##yyyo#','#oyyooo#','#oooo##',' ####']);
const foot=feather(['#####','#oyo###','#oyyyyo#','##ooooo#','  #####']);
// Streamlined belly and back, with a low shoulder for the return stroke.
const glide=feather([
  '          ###########',
  '       ###ccccbbbbbaa###',
  '     ##ccbbbaaaaaaaaaaaa##',
  '   ##cbbbaaaaaaaaaaadddddd#',
  '  #bbaaaaaaaaaadddddddddiw#',
  ' #baaaaaaaaddddddddddggiww#',
  '#aaddddddddddddggggiiwwwww#',
  '##dddddddgggggiiwwwwwwwww#',
  '  #daaggggiiiwwwwwwwwwwww#',
  '   #aggiiiwwwwwwwwwwwwww#',
  '    #agiiiwwwwwwwwwwwww#',
  '     ##agiiwwwwwwwwwww#',
  '       ##aggiiiiiiii##',
  '         ###aggggg##',
  '            ######'
]);
function penguinHead(ctx,scared,tilt) {
  ctx.save();
  ctx.rotate(tilt);
  ctx.drawImage(head(),-9,-10);
  ctx.drawImage(beak(),7,-6);
  const dot=(c,x,y,w,h=1)=>{ctx.fillStyle=plumage[c];ctx.fillRect(x,y,w,h);};
  if (scared) {
    dot('w',0,-6,6,6);dot('w',-1,-5,8,4);
    dot('#',3,-5,3,4);dot('w',4,-5,1);
    dot('i',-3,0,2,3);dot('w',-3,1,1);
    dot('#',6,-1,4,2);dot('#',8,0,7,2);dot('o',8,0,6);dot('p',1,1,3);
  } else {
    dot('c',1,-5,5,4);dot('#',1,-5,4,4);dot('w',3,-5,2,2);
    dot('w',0,-6,1);
  }
  ctx.restore();
}
export function drawPenguin(ctx,x,y,size,t,scared=false,flip=false) {
  const k=size/35, beat=Math.sin(t*(scared?23:6));
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(flip?-k:k,k);
  ctx.imageSmoothingEnabled=false;
  // The supporting foot stays on the ground while its partner swings forward.
  const stride=scared ? Math.round(4*Math.cos(t*23)) : 0;
  const lift=scared ? Math.round(3*beat) : 0;
  ctx.fillStyle=plumage['#'];
  ctx.fillRect(-1-Math.max(0,stride),10,5+Math.abs(stride),4);
  ctx.fillRect(-5+Math.min(0,stride),10,5+Math.abs(stride),4);
  ctx.drawImage(foot(),1-stride,13-Math.max(0,lift));
  ctx.drawImage(foot(),-6+stride,13+Math.min(0,lift));
  ctx.translate(0,-Math.abs(lift)*.45);
  ctx.rotate(scared ? .08+.09*beat : .035*beat);
  ctx.save();
  ctx.translate(6,0);ctx.scale(-.83,.8);ctx.rotate(scared ? .84+.62*beat : .15);
  ctx.drawImage(flipper(),-6,0);
  ctx.restore();
  ctx.drawImage(down(),-14,-9);
  ctx.fillStyle=plumage['#'];ctx.fillRect(-1,-6,8,5);
  ctx.fillStyle=plumage.w;ctx.fillRect(-1,-6,7,6);
  ctx.save();
  ctx.translate(2,-7);
  penguinHead(ctx,scared,scared?-.23+.11*beat:.06*beat);
  ctx.restore();
  ctx.translate(-3,-1);
  ctx.rotate(scared ? .45+.85*beat : .08+.15*beat);
  ctx.drawImage(flipper(),-6,-1);
  ctx.restore();
}

export function swimPenguin(ctx,x,y,size,t,scared=false,flip=false) {
  const k=size/35, phase=t*(scared?17:5), beat=Math.sin(phase);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(flip?-k:k,k);
  ctx.imageSmoothingEnabled=false;
  for(let i=0;i<3;i++) {
    const u=(t*(scared?2.7:1.1)+i/3)%1;
    ctx.fillStyle='#c3faff';
    const side=3-2*u;
    ctx.fillRect(-21-u*(scared?17:10),2-u*(5+i*2),side,side);
  }
  // The flippers sweep back as the feet kick in opposite phases.
  ctx.rotate(.08*Math.cos(phase));
  ctx.save();
  ctx.translate(-11,0);ctx.scale(-1,.77);
  ctx.fillStyle=plumage['#'];
  ctx.fillRect(-2,-3,6,7);
  ctx.drawImage(foot(),0,-4-2*beat);
  ctx.drawImage(foot(),0,2*beat);
  ctx.restore();
  ctx.save();
  ctx.translate(3,-3);ctx.scale(.85,-.77);ctx.rotate(.95+.6*beat);
  ctx.drawImage(flipper(),-6,0);
  ctx.restore();
  ctx.drawImage(glide(),-16,-7);
  ctx.save();
  ctx.translate(9,scared?-2:0);
  penguinHead(ctx,scared,.08+.06*beat);
  ctx.restore();
  ctx.translate(2,-2);
  ctx.rotate(.58+.68*beat);
  ctx.drawImage(flipper(),-6,-1);
  ctx.restore();
}

// Fill either a tall roster tile or the shorter square share portrait.
export function drawSealCard(ctx,avatar,t) {
  if (!avatar) return;
  const {width,height}=ctx.canvas;
  const h=96*height/width;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.scale(width/96,width/96);
  ctx.drawImage(avatar,388,868,96,144,0,0,96,h);
  for(let i=0;i<14;i++) {
    const x=Math.round((i*47+5)%92+2*Math.sin(2*t+i));
    const y=Math.round(h-(i*23+10*t)%h);
    ctx.fillStyle='#b9fcff99';
    ctx.fillRect(x,y,2,1);ctx.fillRect(x-1,y+1,1,2);
    if(i%2) {
      ctx.fillRect(x+2,y+1,1,2);ctx.fillRect(x,y+3,2,1);
      ctx.fillStyle='#fff';ctx.fillRect(x,y,1,1);
    }
  }
  const col=492+64*(Math.floor(10*t)%4);
  function fish(offset,alt,blue,size,rtl) {
    const x=(offset+t*(blue?15:10))%(96+size)-size/2;
    const y=h*alt+2*Math.sin(t*2+offset);
    ctx.save();ctx.translate(rtl?96-x:x,y);ctx.scale(rtl?1:-1,1);
    ctx.drawImage(avatar,col,blue?932:868,64,64,-size/2,-size/2,size,size);
    ctx.restore();
  }
  fish(25,.19,false,16,true);fish(59,.11,false,11,true);
  fish(18,.48,true,18,false);fish(68,.39,true,14,true);
  const unit=Math.min(66,h*.72);
  drawSeal(ctx,avatar,50,h*.40+unit*.51+2*Math.sin(t*2.8),unit,t,{wet:true});
  fish(75,.73,false,19,false);fish(55,.8,false,13,false);
  fish(98,Math.max(.64,.40+unit*.51/h),true,16,true);
  ctx.restore();
}
