// Bao's straw hat and face come from the original portrait. The suit, mask,
// regulator and articulated flippers share an 80-pixel grid at double scale.
const ink='#14132d', suit='#28315b', trim='#526595', turquoise='#10dbe9',
  blue='#0874b9', ice='#acfaff', gold='#ffbe18', yellow='#fff574', amber='#e47516', white='#fffdf4';
const round=Math.round;
function rect(c,color,x,y,w,h=1) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),w,h);
}
// Rasterize a jointed stroke with square pixel tips.
function stroke(c,color,d,...points) {
  const r=d>>1;
  c.fillStyle=color;
  for (let j=2;j<points.length;j+=2) {
    const x=points[j-2], y=points[j-1], dx=points[j]-x, dy=points[j+1]-y;
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
    for (let i=0;i<=n;i++) c.fillRect(round(x+dx*i/n)-r,round(y+dy*i/n)-r,d,d);
  }
}
function box(c,color,x,y,w,h,cut=1) {
  rect(c,color,x+cut,y,w-2*cut,h);
  rect(c,color,x,y+cut,w,h-2*cut);
}

function head(c,avatar,hurt) {
  // Clip the neckline below the chin, leaving the face at full detail.
  c.drawImage(avatar,34,0,132,86,-31,-46,66,43);
  c.drawImage(avatar,100,86,20,6,2,-3,10,3);
  rect(c,ink,-20,-5,18,3);
  rect(c,ink,13,-5,7,3);
  // Mask strap, rubber gasket and a transparent lens.
  rect(c,ink,-19,-21,15,6);
  rect(c,blue,-19,-20,14,3);
  rect(c,turquoise,-17,-20,12);
  rect(c,ink,-14,-21,4,5);
  rect(c,ice,-13,-20,2,3);
  c.save();
  c.translate(6,-17.5);
  c.rotate(-.065);
  for (const [color,d] of [[ink,4],[turquoise,2]]) {
    stroke(c,color,d,-13,-4,-11,-6,8,-6,11,-3,11,2,8,5,5,5,2,2,0,2,-3,5,-11,5,-13,3,-13,-4);
  }
  box(c,'#36defa20',-12,-5,22,10);
  stroke(c,ice,1,-12,-5,-9,-6,1,-6);
  stroke(c,white,2,-9,-5,-12,-2);
  stroke(c,'#ffffffa0',1,-7,-5,-12,0);
  rect(c,white,4,-5,3);
  rect(c,white,10,-1,1,3);
  if (hurt) {
    for (const sign of [-1,1]) {
      stroke(c,ink,2,6*sign,-2,3*sign,0,6*sign,1);
      stroke(c,turquoise,2,7*sign,5,8*sign,11);
      rect(c,white,7*sign,5,1,4);
    }
  }
  c.restore();
  // Low profile second stage with a yellow purge button and exhaust vents.
  box(c,ink,1,-11,14,7,2);
  box(c,ink,3,-13,10,11,2);
  box(c,trim,4,-12,8,8,2);
  box(c,ink,5,-11,6,6);
  box(c,gold,6,-10,4,4);
  rect(c,white,6,-10,2);
  rect(c,ice,2,-9,1,2);rect(c,ice,13,-9,1,2);
}
function tank(c) {
  // Yellow cylinder, metal valve and two straps on the buoyancy vest.
  c.save();c.translate(-5,1);
  rect(c,ink,-24,-33,10,5);
  rect(c,trim,-23,-32,6,3);
  rect(c,white,-21,-32,2,2);
  box(c,ink,-26,-30,15,33,3);
  box(c,amber,-24,-28,11,29,2);
  box(c,gold,-24,-28,9,27,2);
  rect(c,yellow,-23,-26,3,23);rect(c,white,-23,-25,2,5);
  for (const y of [-22,-8]) {
    rect(c,ink,-25,y,13,4);
    rect(c,trim,-24,y+1,10,2);
    rect(c,ice,-23,y+1,2);
  }
  c.restore();
}
function torso(c) {
  box(c,ink,-15,-23,29,29,5);
  box(c,suit,-13,-22,25,22,4);
  stroke(c,blue,5,-10,-20,-8,-10,-5,-4,7,-4,11,-15,10,-19);
  stroke(c,turquoise,3,-9,-20,-6,-10,-5,-7,7,-7,11,-18);
  stroke(c,ice,1,-8,-20,-5,-11,-5,-8,7,-8);
  rect(c,ink,-11,-6,24,6);
  rect(c,trim,-10,-5,21,2);
  rect(c,amber,1,-6,7,5);
  rect(c,yellow,1,-6,6,4);
  rect(c,ink,3,-5,3,2);
  rect(c,gold,2,-17,5,3);
  rect(c,gold,3,-14,3);
  rect(c,white,3,-17,2);
}
function fin(c,far) {
  box(c,ink,-5,-5,12,9,2);
  rect(c,ink,4,-3,10,7);
  rect(c,ink,13,-5,8,9);
  rect(c,ink,18,-7,5,11);
  box(c,far?blue:suit,-3,-4,8,6);
  rect(c,far?blue:turquoise,-3,-4,5,2);
  rect(c,amber,-3,0,24,2);
  rect(c,far?amber:gold,4,-1,17,2);
  rect(c,far?amber:gold,14,-3,7,3);
  rect(c,far?amber:gold,19,-5,2,3);
  stroke(c,far?gold:yellow,2,5,-1,13,-1,19,-4,21,-5);
  rect(c,far?gold:white,6,-2,5);
  rect(c,ink,2,-2,2,3);
  rect(c,far?suit:amber,14,-1,5);
}

// Keep the original face at full resolution inside the mask. Draw reusable
// parts once, then pivot them with the running and swimming poses.
function part(left,top,width,height,paint,...args) {
  const tile=document.createElement('canvas');
  tile.width=width*2;tile.height=height*2;
  const c=tile.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.scale(2,2);c.translate(-left,-top);
  paint(c,...args);
  return ctx=>ctx.drawImage(tile,left,top,width,height);
}
let pieces;
function outfit(avatar) {
  return {
    avatar,
    heads:[false,true].map(hurt=>part(-31,-46,66,46,head,avatar,hurt)),
    fins:[false,true].map(far=>part(-5,-7,28,11,fin,far)),
    torso:part(-15,-23,29,29,torso),
    tank:part(-31,-32,15,36,tank)
  };
}
function leg(c,far,hx,hy,kx,ky,x,y,angle) {
  stroke(c,ink,10,hx,hy,kx,ky,x,y);
  stroke(c,far?suit:trim,6,hx,hy,kx,ky,x,y);
  stroke(c,suit,4,hx,hy,kx,ky,x,y);
  stroke(c,far?blue:turquoise,2,hx-2,hy,kx-2,ky);
  box(c,ink,kx-3,ky-3,7,6);
  rect(c,far?trim:blue,kx-2,ky-2,5,3);
  rect(c,far?blue:ice,kx,ky-2,2);
  c.save();
  c.translate(round(x),round(y));
  c.rotate(angle);
  pieces.fins[far?1:0](c);
  c.restore();
}
function arm(c,far,sx,sy,ex,ey,x,y,lift) {
  stroke(c,ink,10,sx,sy,ex,ey,x,y);
  stroke(c,far?suit:trim,6,sx,sy,ex,ey,x,y);
  stroke(c,suit,4,sx,sy,ex,ey,x,y);
  stroke(c,far?blue:turquoise,3,sx-2,sy-1,ex-1,ey-1);
  rect(c,far?turquoise:ice,sx-3,sy-2,3);
  if (!far) {
    const ax=.6*x+.4*ex, ay=.6*y+.4*ey;
    box(c,ink,ax-4,ay-4,9,9);
    box(c,blue,ax-3,ay-3,7,7);
    rect(c,ice,ax-2,ay-2,4,3);rect(c,white,ax-2,ay-2,2,2);
  }
  if (lift) {
    rect(c,ink,x-12,y-3,24,6);
    rect(c,ice,x-11,y-1,22,2);
    for (const side of [-12,12]) {
      box(c,ink,x+side-6,y-10,12,20,3);
      box(c,blue,x+side-4,y-8,8,16,2);
      box(c,turquoise,x+side-4,y-8,7,13,2);
      rect(c,white,x+side-2,y-7,3,2);
      rect(c,ice,x+side-3,y-5,1,5);
    }
  }
  box(c,ink,x-5,y-5,11,10,2);
  box(c,far?suit:trim,x-3,y-3,7,6);
  rect(c,far?blue:turquoise,x-2,y-3,4,2);
  rect(c,ink,x-3,y+1,4);
}
function hose(c,points) {
  stroke(c,ink,4,...points);
  stroke(c,trim,2,...points);
}

function run(c,t,{jump,hurt,lift,seated,ready,dying,ticket}) {
  const phase=t*10, stride=Math.sin(phase), swing=Math.cos(phase);
  const down=seated || dying;
  const hip=down?-6:jump?-24:ready?-19+Math.sin(t*3):-19-3*stride*stride;
  c.translate(0,round(hip));
  function foot(far) {
    const s=far?-1:1;
    const v=s*stride, up=Math.max(0,s*swing);
    if (down) leg(c,far,3*s,0,11*s,-7,18*s,-3,far?3.25:-.11);
    else if (jump) leg(c,far,3*s,1,far?-3:17,far?6:1,far?-14:19,far?-1:11,far?1.82:-.32);
    else if (ready) leg(c,far,4*s,0,9*s+2,8,far?-19:11,-hip-(far?8:5),far?.12:0);
    else {
      // Raise the heel as the trailing blade turns down. Its tip may
      // brush the deck, but it must not sweep through the ground.
      const x=3*s+15*v-11*up;
      const angle=up*(2.1-1.2*v)-.19*Math.max(0,v);
      const tip=23*Math.sin(angle)+Math.max(4*Math.cos(angle),-7*Math.cos(angle));
      const y=-hip-Math.max(5+14*up+5*Math.abs(v),tip+1);
      const knee=9*up+4;
      leg(c,far,3*s,0,(3*s+x)/2+knee,y/2-knee*v*.45,x,y,angle);
    }
  }
  function hand(far) {
    const s=far?1:-1;
    if (lift) {
      const press=3*Math.sin(phase);
      if (ticket) {
        // Hold the two edges of one big prize, with the gloves in front.
        arm(c,far,s*10,-17,s*28,-36,s*21,-72+press-s*6,false);
      } else arm(c,far,s*10,-17,s*34,-35,s*34,-74+press,true);
    } else if (down) arm(c,far,s*10,-16,s*24,-7,s*34,-17,false);
    else if (ready) {
      const sway=Math.sin(3*t);
      if (!far) arm(c,false,-11,-16,-17,-8,-13-sway,sway,false);
      else {
        // The diver's OK sign on the static HUD and challenge portrait.
        arm(c,true,9,-16,22,-8,29,-20+sway,false);
        c.save();
        c.translate(29,-20+round(sway));
        for (const [color,d] of [[ink,5],[turquoise,2]]) {
          for (let i=0;i<3;i++) stroke(c,color,d,i*3,-1,1+i*4,-11+i*2);
          stroke(c,color,d,-2,0,-6,-2,-6,-7,-3,-9,1,-7,1,-3,-2,0);
        }
        c.restore();
      }
    }
    else {
      const v=jump ? s : s*stride;
      arm(c,far,s*10,-17,s*10+10*v,-6-4*v*v,s*10+15*v+6,-12-6*v*v-5*v,false);
    }
  }
  foot(true);foot(false);
  if (lift && ticket) {
    c.save();
    c.translate(0,-72+round(3*Math.sin(phase)));
    c.drawImage(ticket,-26,-26,52,52);
    c.restore();
  }
  hand(true);
  pieces.tank(c);pieces.torso(c);
  if (lift) hand(false);
  const hx=down?-1:jump?3:ready?1:2+round(swing);
  c.save();
  c.translate(hx,-18);
  c.rotate(down?-.13:jump?-.09:ready?-.065:.035*stride);
  pieces.heads[hurt || down ? 1:0](c);
  c.restore();
  hose(c,[-24,-30,-32,-28,-35,-19,-32,-8,-27,-6,-8,-6,hx+1,-21,hx+4,-25]);
  if (!lift) hand(false);
  if (dying) {
    for (let i=0;i<3;i++) {
      const a=t*5+i*2*Math.PI/3;
      const x=24*Math.cos(a), y=-64+4*Math.sin(a);
      rect(c,gold,x-1,y-4,3,9);rect(c,gold,x-4,y-1,9,3);
      rect(c,white,x-1,y-1,3,2);
    }
  }
}

function swim(c,t,{swimSpeed,hurt}) {
  c.translate(0,-40+round(2*Math.cos(t*4)));
  c.rotate(-.044*swimSpeed+.035*Math.sin(t*6));
  const beat=t*11;
  for (const far of [true,false]) {
    const v=far?Math.PI:0;
    const kick=Math.sin(beat+v);
    const tip=Math.sin(beat+v-.7);
    leg(c,far,-10,4,-22,5+7*kick,-34,3+12*tip,Math.PI-.41*Math.sin(beat+v-1.3));
  }
  arm(c,true,4,6,26,10,49,7+7*Math.cos(t*5),false);
  c.save();c.translate(-10,3);c.rotate(Math.PI/2);
  pieces.torso(c);
  c.translate(0,10);
  pieces.tank(c);
  c.restore();
  c.save();
  c.translate(24,7);
  c.rotate(.12+.035*Math.cos(beat));
  pieces.heads[hurt?1:0](c);
  c.restore();
  hose(c,[8,-21,-1,-17,-2,-5,1,2,8,12,22,14,28,6,29,0]);
  const pull=Math.cos(t*5);
  arm(c,false,5,4,-6+9*pull,11+6*pull,-16+14*pull,16+11*pull,false);
  for (let i=0;i<3;i++) {
    const u=(t*.96+i/3)%1, x=39+3*Math.sin(u*7+i*.6)+17*u, y=-2-23*u;
    const d=i%2?3:2;
    box(c,ice,x,y,d+2,d+2);
    box(c,blue,x+1,y+1,d,d);
    rect(c,white,x,y+1,2);
  }
}

let surface;
export function drawDiver(ctx,x,y,unit,t,{avatar,wet=false,jump=false,hurt=false,lift=false,
    seated=false,ready=false,dying=false,swimSpeed=0,ticket=null}={}) {
  if (!avatar) return;
  if (pieces?.avatar!==avatar) pieces=outfit(avatar);
  if (!surface) {
    surface=document.createElement('canvas');
    surface.width=288;surface.height=248;
  }
  const c=surface.getContext('2d');
  c.clearRect(0,0,288,248);
  c.save();
  c.imageSmoothingEnabled=false;
  // The tilted ticket needs a few extra pixels above the hands mid-jump.
  const anchor=ticket && lift ? 240 : 224;
  c.translate(144,anchor);c.scale(2,2);
  if (wet && !dying && !seated) swim(c,t,{swimSpeed,hurt});
  else run(c,t,{jump,hurt,lift,seated,ready,dying,ticket});
  c.restore();
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  const k=unit/160;
  ctx.drawImage(surface,round(x-144*k),round(y-anchor*k),round(288*k),round(248*k));
  ctx.restore();
}
