// Atlas rows use 128 × 108 cells. The ground anchor at (64,88) leaves
// 20 pixels for the tail's delayed lift-off. CY's face stays at 2x detail.
function spring(u) {
  return u>0 ? Math.sin(16*u)*Math.exp(-3.9*u) : 0;
}
function pose(t,{wet,charge=0,jump=-1,land=0,hurt}) {
  if (wet) {
    const i=Math.floor(t*21)%20, a=i*Math.PI/10;
    return [58+i,19,-41+3*Math.sin(a),.095*Math.cos(a),1+.03*Math.cos(a)];
  }
  if (hurt) return [78,17,-33,-.19,1];
  if (jump>=0) {
    const i=Math.round(15*jump), u=i/15;
    const v=Math.cos(u*Math.PI), launch=Math.max(0,1-9*u);
    return [26+i,18+3*launch,-39-10*v+20*launch,-.33*v+.22*launch,1-.12*launch];
  }
  if (charge>0) {
    const i=Math.ceil(charge*10), q=i/10;
    const tremor=charge*charge*Math.sin(42*t);
    return [15+i,20+2*q+tremor,-32+7*q,-.07*q,1-.19*q];
  }
  if (land>0) {
    // One damped bounce flows from the chest to the belly and then the rump.
    const i=Math.round(15*Math.max(0,1-land/.65)), u=i/15;
    const squash=spring(u+.027);
    return [42+i,20+3*squash,-32+10*squash,.12*Math.exp(-12*u),1-.27*squash];
  }
  const i=Math.floor(t*9)%16, a=i*Math.PI/8;
  return [i,20+Math.sin(a-.6),-32+2*Math.sin(a),.045*Math.sin(a+.6),1+.038*Math.cos(a)];
}

// CY's mouth is 17 art pixels below the hood pivot. Match the released
// penguin to its last carried position, including the mirrored encounter.
function mouth([,x,y,tilt,scale]) {
  return [x+3/Math.sqrt(scale)*Math.cos(tilt)-17*scale*Math.sin(tilt),
          y+3/Math.sqrt(scale)*Math.sin(tilt)+17*scale*Math.cos(tilt)];
}
export function sealCarry(t,opts={}) {
  const [x,y]=mouth(pose(t,opts));
  return {x:(opts.flip?-1:1)*(x+8)/80,y:(y+9)/80,size:.35};
}

export function drawSeal(ctx,avatar,x,y,unit,t,opts={}) {
  if (!avatar) return;
  const frame=pose(t,opts);
  const [index,hx,hy,tilt,scale]=frame;
  const smile=opts.fish>0 || opts.carry || opts.jump>=0;
  const face=opts.hurt?2:smile?1:0;
  const k=unit/80;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(opts.flip?-k:k,k);
  ctx.drawImage(avatar,index%10*128,Math.floor(index/10)*108,128,108,-64,-88,128,108);
  ctx.save();
  ctx.translate(hx,hy);
  ctx.rotate(tilt);
  ctx.scale(1/Math.sqrt(scale),scale);
  ctx.drawImage(avatar,face*128,868,128,128,-32,-32,64,64);
  ctx.restore();
  if (opts.fish>0) {
    const [mx,my]=mouth(frame);
    const r=Math.min(1,opts.fish/.65);
    const side=31*Math.pow(r,.63);
    ctx.save();
    ctx.translate(mx+31*r*r,my+3*Math.sin(r*Math.PI));
    ctx.rotate(.35*Math.sin(t*23));
    ctx.drawImage(avatar,492+64*(Math.floor(t*11)%4),opts.blue?932:868,64,64,-side*.44,-side*.5,side,side);
    ctx.restore();
  }
  if (opts.carry) {
    const {x:px,y:py,size}=sealCarry(t,opts);
    ctx.translate((opts.flip?-80:80)*px,py*80);
    ctx.rotate(-.48+.1*Math.cos(12*t));
    drawPenguin(ctx,0,0,80*size,t,true);
  }
  ctx.restore();
}

// Side-on gentoo chick. Each sprite uses the same shoulder pivot so the
// wings can sweep past its belly independently of its startled head.
const plumage={
  '#':'#10132a',d:'#1e2335',a:'#323848',b:'#4c5465',c:'#717e8c',
  g:'#94a9b8',i:'#c4d9e1',w:'#fffdf2',o:'#ef6728',y:'#ffb643',p:'#ff9291'
};
function feather(rows) {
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
        c.fillStyle=plumage[row[x]];
        c.fillRect(x,y,1,1);
      }
    });
    return image;
  };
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
export function drawPenguin(ctx,x,y,size,t,scared=false,flip=false) {
  const k=size/35, beat=Math.sin(t*(scared?23:6)),lift=scared?Math.max(0,beat):0;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(flip?-k:k,k);
  ctx.imageSmoothingEnabled=false;
  ctx.translate(0,-lift*2);
  ctx.rotate((scared ? .12 : .035)*beat);
  ctx.drawImage(foot(),1,12+Math.round(beat*.65));
  ctx.drawImage(foot(),-6,13-Math.round(beat*.65));
  ctx.save();
  ctx.translate(6,0);ctx.scale(-.83,.8);ctx.rotate(scared ? .84+.62*beat : .15);
  ctx.drawImage(flipper(),-6,0);
  ctx.restore();
  ctx.drawImage(down(),-14,-9);
  ctx.fillStyle=plumage['#'];ctx.fillRect(-1,-6,8,5);
  ctx.fillStyle=plumage.w;ctx.fillRect(-1,-6,7,6);
  ctx.save();
  ctx.translate(2,-7);ctx.rotate(scared?-.23+.11*beat:.06*beat);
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
  ctx.translate(-3,-1);
  ctx.rotate(scared ? .45+.85*beat : .08+.15*beat);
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
  fish(25,.19,false,16,true);fish(42,.11,false,11,true);
  fish(18,.48,true,18,false);fish(68,.39,true,14,true);
  const unit=Math.min(66,h*.72);
  drawSeal(ctx,avatar,52,h*.40+unit*.51+2*Math.sin(t*2.8),unit,t,{wet:true});
  fish(75,.73,false,19,false);fish(55,.8,false,13,false);
  fish(98,.64,true,16,true);
  ctx.restore();
}
