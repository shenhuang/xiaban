// The same head, crop and anonymous visor as the editor and running atlas.
// Costume geometry is in the skier's local 100-unit coordinate system.
import {drawSelf,selfFace} from './self-art.js?v=night41';

const ink='#17142f',white='#fffefa',gold='#ffbd3b',ice='#c8f6ff';
const kits={
  male:['#24d2c5','#167ab0','#a5ffff','#ff8835'],
  female:['#ff487e','#aa2167','#ffb7cb','#ffe763'],
  heli:['#679681','#344860','#c5dec1','#ffbf37'],
  bag:['#ffac3b','#c65237','#ffe584','#ff3434'],
  steel:['#40617b','#182944','#99deed','#ff5625'],
  swan:['#b9e5ff','#417ac1','#ffffff','#4ecbff'],
  noir:['#251c48','#100e27','#9073de','#dbadff'],
  duet:['#302051','#130f2e','#bde9ff','#ffcf67']
};
const {sin,cos,PI}=Math;
function line(c,color,width,...points) {
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function panel(c,paint,...p) {
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();
  c.strokeStyle=ink;c.lineWidth=4;c.stroke();
  c.fillStyle=paint;c.fill();
}
function star(c,x,y,size,hue) {
  c.fillStyle=hue;
  c.fillRect(x-size,y-1.2,size*2,2.4);
  c.fillRect(x-1.2,y-size*1.25,2.4,size*2.5);
  c.fillStyle=white;c.fillRect(x-1.4,y-1.4,2.8,2.8);
}
function crystal(c,x,y,size) {
  // A sapphire facet beside a white facet stays readable at ski-card scale.
  c.save();c.translate(x,y);c.scale(size,size);
  c.beginPath();c.moveTo(0,-1);c.lineTo(-.7,0);c.lineTo(0,1);c.lineTo(.7,0);
  c.fillStyle='#207cdf';c.fill();
  c.beginPath();c.moveTo(0,-1);c.lineTo(.7,0);c.lineTo(0,1);
  c.fillStyle=ice;c.fill();c.restore();
}

export function skiKit(kind,photo,stage,chain,beat) {
  const steel=kind==='heli' && stage>=.5, ballet=kind==='bag' && stage>=.5;
  const stars=ballet && chain>=15;
  let costume=steel?'steel':kind;
  if(ballet)costume=stars?'duet':chain>=8 && chain%2===0?'noir':'swan';
  return {kind,photo,steel,ballet,stars,beat,costume,palette:kits[costume]};
}
export function skiHead(c,r,x,y,yaw,lean) {
  const {kind,photo,beat,steel,ballet}=r;
  const [paint,shadow,light,accent]=r.palette;
  const side=sin(yaw),front=cos(yaw),heli=kind==='heli',bag=kind==='bag';
  const {y:top,size}=selfFace(kind);
  const frame=heli?2*(beat%4):0;
  c.save();c.translate(x,y);c.rotate(lean);
  // Taper the visor on the turn; the back shows the hood or the paper seam.
  c.scale(1-.15*side*side,1);
  if (front<0) c.scale(-1,1);
  if (heli) {
    c.save();c.translate(-12,1);
    panel(c,shadow,-3,0,-33,-3,-41,-14,-47,-13,-43,3,-32,8,-2,13);
    line(c,paint,4,-38,1,-9,6);line(c,light,2,-36,-1,-12,3);
    c.translate(-41,-2);c.rotate(beat*1.23);
    for(let i=0;i<4;i++) {
      c.rotate(PI/2);line(c,ink,6,0,0,0,-9);line(c,light,3,0,0,0,-9);
      line(c,accent,3,0,-8,0,-10);
    }
    c.restore();
  }
  c.save();c.scale(.57,.57);c.translate(-104,-top-size/2);
  drawSelf(c,kind,front>0?photo:null,frame,'head');c.restore();
  if (front<0) {
    if (bag) {
      c.fillStyle='#e7aa63';c.fillRect(-22,-14,44,30);
      line(c,'#b67443',3,-3,-18,-3,22);line(c,'#ffda92',2,-1,-17,-1,21);
    } else {
      const rad=heli?19:23;
      c.fillStyle=shadow;c.beginPath();c.arc(0,0,rad,0,2*PI);c.fill();
      line(c,paint,10,-rad+7,-3,0,-9,rad-6,-5);
      line(c,light,3,-rad+6,-7,-6,-13,6,-14);
      line(c,accent,4,-rad+2,5,rad-2,5);
    }
  }
  if (steel) {
    panel(c,shadow,-25,-11,-18,-24,0,-26,18,-23,26,-14,19,-11,7,-17,-12,-16);
    line(c,light,3,-19,-18,-11,-22,10,-22,18,-18);
    line(c,accent,5,-6,-21,6,-21);line(c,gold,2,-5,-22,2,-22);
    for(const d of [-1,1]) {
      panel(c,paint,d*24,-12,d*19,-8,d*17,8,d*23,14,d*27,7);
      line(c,light,3,d*22,-6,d*21,2);
      line(c,accent,3,d*22,6,d*23,8);
    }
  } else if (r.stars) {
    diadem(c,r);
  } else if (ballet) {
    // Broken paper corners remain visible below the tiara.
    panel(c,paint,-16,-21,-20,-33,-7,-27,0,-36,7,-27,20,-33,16,-21);
    line(c,light,2,-17,-30,-7,-25,0,-33,7,-25,17,-30);
    line(c,accent,3,-15,-23,0,-21,15,-23);
    if(r.costume==='swan')crystal(c,0,-28,6);
    else star(c,0,-28,4,gold);
  }
  c.restore();
}

export function skiJacket(c,r,x,y,yaw,lean) {
  c.save();c.translate(x,y);c.rotate(lean);
  c.scale(.83+.17*Math.abs(cos(yaw)),1);
  const [paint,shadow,light,accent]=r.palette;
  if(r.stars) {
    corset(c);
    c.restore();return;
  }
  panel(c,shadow,-19,-25,-11,-30,13,-30,19,-23,15,-8,18,-1,11,3,-15,3,-18,-2,-15,-11);
  panel(c,paint,-15,-24,16,-22,13,-9,16,-4,-1,0,-15,-3,-12,-11);
  line(c,light,3,-13,-18,1,-12,13,-17);
  line(c,accent,3,-14,-7,-6,-4,14,-8);
  if (r.kind==='heli') {
    panel(c,shadow,-10,-18,11,-18,11,-8,5,-3,-6,-3,-11,-9);
    line(c,light,2,-7,-14,7,-14);
    for(let j=-1;j<=1;j++)line(c,accent,3,j*5,-10,j*5,-7);
  } else if (r.ballet) {
    line(c,light,4,-14,-21,-8,-18,0,-12,8,-18,14,-21);
    line(c,accent,2,-13,-16,0,-10,13,-16);
  } else {
    const z=sin(yaw)*10;
    if(cos(yaw)>0)line(c,ink,3,z,-20,z,-3);
    line(c,white,2,z-2,-18,z-2,-8);
    line(c,accent,3,-13,-21,1,-16,14,-21);
  }
  c.restore();
}

export function skiSleeve(c,r,x,y,ex,ey,hx,hy) {
  const [paint,shadow,light,accent]=r.palette, heli=r.kind==='heli';
  const w=heli?19:r.ballet?11:15;
  if (r.kind==='bag') {
    // Let the wrist finish the curve through the elbow, including on skis.
    const ox=1.55*ex-.275*(x+hx),oy=1.55*ey-.275*(y+hy);
    for(const [col,width,dy] of [[ink,w,0],[shadow,w-4,0],[paint,w-7,-1.5],[light,2.5,-w*.23]]) {
      c.beginPath();c.moveTo(x,y+dy);c.quadraticCurveTo(ox,oy+dy,hx,hy+dy);
      c.strokeStyle=col;c.lineWidth=width;c.stroke();
    }
  } else {
    line(c,ink,w,x,y,ex,ey,hx,hy);
    line(c,shadow,w-4,x,y,ex,ey,hx,hy);
    line(c,paint,w-7,x,y-1.5,ex,ey-1.5,hx,hy-1.5);
    line(c,light,2.5,x,y-w*.23,ex,ey-w*.23,hx,hy-w*.23);
  }
  c.save();c.translate(hx,hy);c.rotate(Math.atan2(hy-ey,hx-ex));
  if(heli) {
    panel(c,shadow,-15,-8,-7,-12,4,-11,8,-6,8,6,-10,7,-15,2);
    line(c,light,3,-11,-6,3,-7);
    line(c,ink,10,-3,0,14,0);line(c,paint,5,-3,-1,12,-1);
    line(c,accent,4,9,-4,9,3);
    if(r.steel) {
      line(c,ink,6,1,6,11,6);line(c,light,2,1,5,11,5);
      line(c,gold,2,13,-1,14,1);
    }
  } else if (r.ballet) {
    line(c,ink,6,-2,-1,5,-3,9,-6);
    line(c,light,3,-3,0,4,-3,9,-6);
    if(r.stars) {
      line(c,white,5,-10,-2,-3,-1);
      line(c,accent,3,-10,-5,-10,2);
    } else line(c,accent,2,-4,-3,-4,3);
  } else {
    panel(c,'#323259',-5,-5,1,-6,6,-3,6,3,1,6,-5,5);
    line(c,ice,2,-2,-3,2,-3);line(c,accent,3,-7,-5,-7,5);
  }
  c.restore();
}

// Two independent skis, each with its own binding and upturned tip.
// The landing skids keep their braces. Skating boots match the costume.
const edgeLight={
  female:['#ffac2947','#ffbd19aa','#fff08c','#ffb41e','#fffadd'],
  heli:['#ff240f61','#ff3009ce','#ff7626','#fd330f','#ffc566'],
  bag:['#37a6ff59','#4dd5ffc9','#aef7ff','#40d7ff','#f5ffff']
};
function equipment(c,r,edge) {
  const glow=edgeLight[r.kind];
  const kit=r.palette,[paint,shadow,light,accent]=kit;
  const heli=r.kind==='heli',skate=r.ballet;
  const n=skate?13:heli?39:r.kind==='bag'?41:55;
  const tip=skate?3:heli?6:9;
  if(edge) {
    c.save();c.globalAlpha*=edge;
    for(const [w,col] of [[16,glow[0]],[10,glow[1]],[8,glow[2]]])
      line(c,col,w,-n,-3,-n+6,0,n-8,0,n,-tip);
    c.restore();
  }
  if(heli) {
    for(const d of [-1,1]) {
      line(c,ink,8,d*7,-13,d*17,0);line(c,light,3,d*7,-13,d*17,0);
    }
    panel(c,shadow,-13,-14,-9,-20,8,-20,13,-14,8,-8,-9,-8);
    line(c,light,3,-7,-16,5,-16);line(c,accent,3,-8,-12,0,-12);
  } else {
    panel(c,skate?paint:shadow,-8,-15,3,-15,5,-9,11,-6,11,-3,-8,-3);
    line(c,light,3,-5,-12,3,-12);
    if(r.stars) {
      line(c,white,3,-6,-12,-3,-8,7,-6);
      line(c,accent,2,-6,-6,0,-6);
    } else line(c,accent,3,-5,-8,5,-8);
    if(kit===kits.noir)star(c,1,-9,2.3,'#ffe29d');
  }
  line(c,ink,skate?5:8,-n,-3,-n+6,0,n-8,0,n,-tip);
  line(c,skate?ice:heli?'#899db3':paint,skate?2:4,-n,-3,-n+6,0,n-8,0,n,-tip);
  if(!skate) {
    line(c,light,2,-n+6,-1,n-8,-1,n-1,-tip-1);
    line(c,accent,4,n-17,0,n-12,0);line(c,white,3,n-21,0,n-20,0);
    line(c,accent,3,-n+3,-2,-n+8,0);
  }
  if(edge) {
    c.save();c.globalAlpha*=edge;
    line(c,glow[3],4,-n,-1,-n+6,2,n-8,2,n,2-tip);
    line(c,glow[4],2,-n,0,-n+6,3,n-8,3,n,3-tip);
    c.restore();
  }
}

// During shared crash keyframes the pair follows the same projected
// binding axis as the snowboard, but the two pieces remain separate.
export function fallenPair(c,r,edge) {
  for(const d of [-1,1]) {
    c.save();c.translate(d*11,d*8);c.rotate(d*.16);c.scale(1,1.34);equipment(c,r,edge);c.restore();
  }
}

// Hips + torso pitch + gaze + roll, then the elbows and wrists, then
// the knees, bindings and ski angles. The fifth flip unwinds forwards.
const freestyle=[
  // Crossed tips with the near hand on the raised nose.
  [[-6,-49,.12,.14,-.16],[-44,-90,-67,-111,32,-44,43,-57],
    [-22,-41,-11,-26,.49,13,-41,11,-23,-.83]],
  // Daffy. One ski kicks forwards as the other sweeps back.
  [[0,-51,-.18,-.31,.21],[-42,-59,-67,-44,30,-95,49,-125],
    [-25,-54,-43,-39,1.13,25,-50,45,-45,-1.09]],
  // Bow both heels back against the wind and stretch the arms apart.
  [[7,-47,.72,.39,.13],[-10,-85,-29,-119,47,-41,77,-21],
    [-11,-56,-36,-51,1.38,14,-36,-8,-21,.68]],
  // Sideways cork, the inside leg tucked up.
  [[0,-50,.23,.16,1.46],[-35,-92,-41,-122,41,-50,59,-39],
    [-7,-28,-20,-13,-.10,23,-55,29,-32,-.92]],
  // Inverted star. Leave room to roll out without clipping the tips.
  [[-4,-53,-.16,-.18,-2.73],[-44,-67,-78,-76,32,-87,56,-106],
    [-15,-45,-29,-29,.67,23,-44,26,-27,-.54]]
];
// The gunship banks as a unit, with paired parallel skids and aiming
// angles set by each forearm. Art only, never projectiles or hit boxes.
const flight=[
  // Spread the cannons on opposite sides of the cockpit.
  [[0,-43,.03,-.03,-.13],[-35,-67,-60,-66,35,-58,60,-56],
    [-17,-37,-11,-23,-.04,14,-35,13,-12,-.04]],
  // Nose up, the arms form one diagonal from the tail to the sky.
  [[1,-45,-.32,-.22,-.17],[-34,-41,-53,-25,26,-89,48,-109],
    [-12,-40,-8,-20,-.40,19,-41,18,-17,-.40]],
  // Sweep both guns forward on a low strafing pass.
  [[-9,-47,.81,.25,.20],[10,-78,55,-83,31,-39,65,-34],
    [-21,-51,-36,-41,.28,-2,-35,-16,-22,.28]],
  // Barrel roll with one cannon aimed across the flight path.
  [[-2,-48,.16,.09,1.53],[-29,-81,-40,-106,39,-62,57,-43],
    [-21,-44,-17,-21,.12,7,-39,6,-10,.12]],
  // An inverted dive, both gun pods level with the rotors.
  [[1,-43,.04,0,-3.04],[-41,-80,-54,-106,43,-82,56,-110],
    [-11,-32,-8,-20,.06,20,-32,18,-9,.06]]
];
const dance=[
  // Arabesque, grand jeté, attitude, penché and a turning stag leap.
  [[0,-46,.85,.27,0],[-16,-77,-48,-82,55,-53,77,-61],
    [-25,-55,-50,-61,.51,9,-28,12,-7,.02]],
  [[0,-52,.04,-.19,-.06],[-34,-91,-50,-117,41,-87,61,-111],
    [-26,-54,-47,-44,.39,25,-58,48,-48,-.42]],
  [[0,-48,-.24,-.25,.11],[-58,-90,-51,-112,41,-74,64,-89],
    [-25,-51,-34,-78,1.39,8,-29,13,-7,-.13]],
  [[7,-49,1.2,.66,.1],[-4,-85,-21,-112,44,-25,48,-5],
    [-12,-66,-29,-90,1.1,5,-30,3,-9,.07]],
  [[-5,-54,-.50,-.37,.23],[-50,-58,-73,-72,38,-96,30,-124],
    [-23,-41,-42,-60,1.07,17,-66,23,-38,-.81]]
];
// The waist, crown and the centre fold all reflect the paired wings.
const folds=new Map();
function silk(c,color,d,width=0) {
  if(!folds.has(d))folds.set(d,new Path2D(d));
  const path=folds.get(d);
  if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke(path);}
  c.fillStyle=color;c.fill(path);
}
function diadem(c,r) {
  const rim=r.palette[3];
  silk(c,ink,'M-17 -21 Q-22 -28 -20 -34 Q-12 -27 -6 -28 L0 -39 L6 -28 Q12 -27 20 -34 Q22 -28 17 -21Z',3);
  for(const side of [-1,1]) {
    c.save();c.scale(side,1);
    silk(c,white,'M3 -24 Q11 -24 19 -33 Q20 -22 3 -24Z');
    c.restore();
  }
  line(c,rim,2,-16,-22,0,-20,16,-22);
  panel(c,rim,0,-38,6,-29,0,-21,-6,-29);
  crystal(c,0,-29,5.5);
}
function corset(c) {
  silk(c,'#180e39','M-15 -22 Q0 -13 15 -22 Q8 -8 10 0 L-10 0 Q-8 -8 -15 -22Z',3);
  silk(c,'#8664dc','M-13 -21 L0 -15 L13 -21 L8 -15 L0 -11 L-8 -15Z');
  line(c,white,3,-13,-20,0,-14,13,-20);
}
function gems(c,r,x,y) {
  for(const d of [-1,1]) {
    star(c,d*x,y+sin(r.beat)*1.5,3.5+cos(r.beat),r.palette[3]);
  }
  star(c,0,y+7,3.5-sin(r.beat),white);
}
// Snow orchid. A dark central petal and floating, silver-edged pleats.
function duetSkirt(c,r) {
  silk(c,'#7762cb','M-10 -6 Q-19 0 -41 -1 Q-41 8 -29 12 Q-24 20 -14 17 Q0 24 14 17 Q24 20 29 12 Q41 8 41 -1 Q19 0 10 -6Z',4);
  for(const d of [-1,1]) {
    c.save();c.scale(d,1);
    silk(c,'#202045','M7 -5 Q34 -3 42 -11 Q41 6 25 8 Q20 17 7 14Z',3);
    silk(c,'#beb9ff','M8 -5 Q32 0 39 -8 Q33 6 15 4Z');
    silk(c,white,'M6 -6 Q27 -2 40 -10 Q34 1 12 2Z');
    silk(c,'#a1d9ff','M4 -5 Q20 7 35 4 Q30 13 9 15Z');
    silk(c,white,'M5 -5 Q18 3 35 4 Q26 11 14 10 Q20 14 24 13 Q13 21 4 15Z');
    c.restore();
  }
  silk(c,'#2f1d5b','M-9 -6 Q-6 1 -14 9 Q-7 10 0 18 Q7 10 14 9 Q6 1 9 -6Z',3);
  silk(c,'#8e7be9','M-5 -4 L0 14 L5 -4Z');
  line(c,r.palette[3],3,-10,-7,0,-4,10,-7);
  silk(c,r.palette[3],'M0 -10 L6 -3 L0 5 L-6 -3Z',2);
  crystal(c,0,-3,6);
  gems(c,r,24,12);
}
function tutu(c,r,px,py,lean) {
  c.save();c.translate(px,py);c.rotate(lean*.76);
  if(r.stars) {
    duetSkirt(c,r);
    c.restore();return;
  }
  const [paint,shadow,light,accent]=r.palette;
  panel(c,shadow,-11,-11,12,-11,31,3,26,7,28,11,17,10,12,15,2,12,-4,16,-12,12,-19,13,-22,9,-30,9,-28,5,-33,2);
  // Long upper plumes frame a shorter scalloped fan of pleats.
  for(const side of [-1,1]) {
    c.save();c.scale(side,1);
    panel(c,paint,9,-6,27,-10,36,-15,33,-7,29,-4,36,-5,30,1,23,4,15,2);
    line(c,light,3,12,-5,26,-7,33,-12);
    line(c,accent,2,16,-3,28,-2,31,-3);
    c.restore();
  }
  for(let i=-3;i<=3;i++) {
    const h=13-Math.abs(i)*2;
    line(c,paint,7,i*3,-6,i*8,h-3);
    line(c,light,2,i*3-2,-6,i*8-2,h-5);
    line(c,accent,2,i*8-2,h-3,i*8+2,h-2);
    if(i && r.palette===kits.swan)crystal(c,i*7,h-5,3.7);
    else if(i)star(c,i*7,h-(i%2?5:9),i%2?1.6:3.2,i%2?ice:'#ffeb94');
  }
  line(c,shadow,5,-11,-9,1,-7,12,-10);
  line(c,accent,2,-11,-9,1,-7,12,-10);star(c,0,-7,4,gold);
  c.restore();
}

export function twinRide(c,r,pose,t,turns,boost,lift,slide,edge,trick,amount,head) {
  const {kind,ballet}=r, bag=kind==='bag',heli=kind==='heli';
  const air=pose==='air',p=air?lift*(1-slide):0;
  const spin=(turns-Math.round(turns))*2*PI*(1-slide);
  // Four brief mechanical locks per revolution. The dancer floats through
  // the same angles with a single lingering extension at the front.
  const yaw=spin-(heli?.19*sin(4*spin):bag?.32*sin(spin):0);
  const f=cos(yaw),s=sin(yaw),pump=sin(t*6)*(heli?.25:bag?.6:1);
  const row=trick?(bag?dance:heli?flight:freestyle)[trick-1]:null;
  // Ease the dancer's hands open last. The skids, cockpit and weapons
  // return as a single mass with a short, firm braking phase.
  const ease=v=>v*v*(3-2*v);
  const settle=bag?ease(amount):heli?Math.min(1,amount*1.2)**2:amount;
  const tween=(base,i)=>{
    if (!row)return base;
    const weight=bag && i===1?ease(amount**.8):settle;
    return base.map((v,j)=>v+(row[i][j]-v)*weight);
  };
  const lean=(bag?.09:heli?.16:boost?.44:.29)+.05*pump+.09*slide;
  const hip=(bag?-35:-29)-(ballet?7*(1-p):0)+(boost?3:1.7*pump)+6*slide;
  const [x,y,a,gaze,roll]=tween([-5*f,hip-7*p,lean*f,.46*lean*f,
    p*(bag?.14*s:heli?-.12:.32*s-.14*f)],0);
  const ca=cos(a),sa=sin(a);
  const arms=[],legs=[];
  for(const d of [-1,1]) {
    // The skis scissor independently during a spin, compensating at
    // the knee. On a rail the bindings close together and yaw across.
    const dx=d*(9+slide*3)*f,dy=d*(4+slide)*s;
    const kick=bag&&d<0?1:0,high=(d<0?1:-1);
    const glide=ballet?kick*(1-p):0;
    const ax=dx-p*(bag?kick*24:5)*f-p*5*s-glide*25;
    const ay=(d<0?-11:-3)+dy-p*(bag?3+kick*13:12)-glide*13;
    const tilt=p*(bag?kick*.86:heli?-.22:d*.45)-slide*(ballet?0:.34)+glide*.73;
    legs.push(dx+10*f-p*2*s-glide*17,y+10+p*(bag?-6*kick:-8),ax,ay,tilt);
    if (bag) {
      const open=.5+.5*f,reach=p*(1-open);
      arms.push(d*f*(33+12*p)-13*s,y-8-p*(17+6*open)-12*s*d,
        d*f*(46+9*p-29*reach)-19*s,y-13-9*high+3*pump-p*(28+18*open)-15*s*d);
    } else if (heli) {
      const aim=y-13+5*d+p*(8*d-1);
      arms.push(d*f*(29+4*p)-7*s,aim,d*f*(43+10*p)-19*s,aim-2*p);
    } else {
      arms.push(d*f*(31+p*9)-9*s,y-13-p*16*high-7*s*d,
        d*f*(43+p*12)-13*s,y-18-8*high+3*pump-p*28*high-9*s*d);
    }
  }
  const hands=tween(arms,1),feet=tween(legs,2);
  const near=s<0?-1:1;
  function arm(d) {
    const offset=d<0?0:4;
    skiSleeve(c,r,x+19*sa+d*13*ca*f,y-19*ca+d*13*sa*f,...hands.slice(offset,offset+4));
  }
  function leg(d) {
    const i=d<0?0:5;
    const [kx,ky,fx,fy,angle]=feet.slice(i,i+5);
    const ax=fx+sin(angle)*(heli?13:8),ay=fy-cos(angle)*(heli?13:8);
    const limb=[x+d*7*f,y,kx,ky,ax,ay];
    const [paint,shadow,light]=r.palette;
    const fill=r.stars?'#e3d9ff':ballet?paint:heli?shadow:kind==='female'?'#653361':'#3d4271';
    line(c,ink,ballet?12:17,...limb);line(c,fill,ballet?8:13,...limb);
    line(c,light,3,x+d*7*f-2,y,kx-2,ky,ax-2,ay);
    if(heli)line(c,r.palette[3],4,kx-4,ky,kx+4,ky);
    c.save();c.translate(fx,fy);c.rotate(angle);
    const angleScale=(ballet?1:1-.57*slide)*(1-.57*s*s);
    c.scale((f<0?-1:1)*angleScale,1);
    equipment(c,r,edge);
    c.restore();
  }
  c.save();c.translate(0,-53);c.rotate(roll);c.translate(0,53);
  arm(-near);
  leg(-near);leg(near);
  skiJacket(c,r,x,y,yaw,a);
  if(ballet)tutu(c,r,x,y,a);
  arm(near);
  head(c,r,x+45*sa,y-45*ca,yaw,gaze);
  c.restore();
}
