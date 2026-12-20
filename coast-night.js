// The same low-resolution world as coast.js. Drawing never consumes a race roll.
import {wrap,random,surface,rect,gradient,oval,line,tile,shine,glow as halo} from './coast-pixels.js?v=night72';
const {sin,cos,PI,abs,round,min,max}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));

// Keep the dim fringe in the same hue even in a browser that interpolates
// transparent gradients in unpremultiplied sRGB.
function glow(c,x,y,r,color) {
  halo(c,x,y,r,color,color.slice(0,7)+'00');
}
function tone(a,b,f) {
  if (f===0) return a;
  if (f===1) return b;
  const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
  const channel=k=>round(((x>>k)&255)*(1-f)+((y>>k)&255)*f);
  return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
}
function tint(strip,color) {
  const {width,height}=strip.canvas;
  const c=surface(width,height);
  c.drawImage(strip.canvas,0,0);
  c.globalCompositeOperation='source-atop';
  rect(c,color,0,0,width,height);
  return c;
}
function skyLayers(b,w) {
  const rng=random(917);
  const stars=[];
  const radius=Math.hypot(w*.5,b.horizon);
  for(let i=0;i<radius*radius/69;i++){
    const a=2*PI*rng(),r=radius*Math.sqrt(rng());
    stars.push([cos(a)*r,sin(a)*r,rng()]);
  }
  return {stars,clouds:tint(b.air,'#ff6335b6'),violet:tint(b.land,'#6c255eab'),
    islands:tint(b.land,'#0b103ece'),palms:tint(b.palms,'#080c32c8'),
    sand:tint(b.beachTile,'#151849aa')};
}

const offset=Math.asin(.18/.35);
// Each palette contains the sky, the sea, the sand and finally the surf.
const daylight=['#163d93','#106cdb','#25b6f1','#72e4fc','#c1f4ff','#fffbc7',
  '#1765b8','#008ace','#08b9cf','#27e9d3','#72f6dc','#cafde7',
  '#ffd397','#ffe2a4','#ffefbb','#ffca81','#f3ac65','#e69761',
  '#cf8d60','#fff4c5','#eafffa','#d0fff5','#fbffff'];
const sunset=['#322265','#6f368a','#d05578','#ff825f','#ffb361','#ffe998',
  '#753875','#b44a77','#d66270','#f47f6f','#ffac7d','#ffddab',
  '#e08470','#ffb674','#ffd599','#d77568','#aa5263','#8d3956',
  '#b56464','#ffb980','#fff1bf','#ffe394','#ffffda'];
const sunrise=['#383986','#8852ae','#dc77a1','#ff9d91','#ffd18c','#fff3c1',
  '#4f5991','#7167ac','#9b80ba','#d290ac','#ffb59a','#ffeabe',
  '#ea938a','#ffbf92','#ffdca6','#d68180','#ac5c7e','#803d64',
  '#c66872','#ffe0a2','#fff7ce','#fff0b4','#fffede'];
const midnight=['#060a30','#11154a','#1e2776','#3445a4','#5965b0','#9f8eca',
  '#14194e','#162665','#133683','#115598','#0877ab','#0099c6',
  '#364e91','#546fb3','#8399ce','#35467f','#253566','#181b45',
  '#2086ad','#20dfeb','#74fdff','#22ecff','#daffff'];

// Once the colour transition ends, keep the fully painted base between frames.
export function coastColors(b,w,h,light,reduced) {
  const {night:n,dawn}=light;
  const layers=b.sky ||= skyLayers(b,w);
  if(n===1 && b.midnight) return b.midnight;
  const after=ease((n-.45)/.55),before=ease(n/.45);
  const dusk=dawn?sunrise:sunset;
  const colors=n===1?midnight:daylight.map((day,i)=>tone(tone(day,dusk[i],before),midnight[i],after));
  const base=b.evening ||= surface(w,h);
  const {horizon:y,wash,centre,half}=b;
  gradient(base,0,y,colors.slice(0,6));
  gradient(base,y,wash-y,colors.slice(6,12));
  const [sand,soft,centreLight,edge,lower,deep]=colors.slice(12);
  rect(base,sand,0,wash,w,max(0,centre-half-wash));
  if(half) gradient(base,centre-half,half*2,[sand,soft,centreLight,soft,sand]);
  gradient(base,centre+half,h-centre-half,[sand,edge,lower,deep]);
  // One continuous clockwise orbit. The offset matches the day sun exactly at
  // both joins. Freeze the rotation when reduced motion has been requested.
  const phase=reduced?+(n>.5):dawn?2-n:n;
  const angle=phase*PI+offset*cos(phase*PI)**2;
  const sky={base,layers,colors,angle,after,before,visibility:ease(abs(n-.5)/.1),stars:ease((n-.38)/.49),lamps:ease((n-.32)/.37),
    warm:before*(1-after),moon:n>.5,reduced};
  if(n===1) b.midnight=sky;
  // Transition frames share the same backing store as a stationary night.
  else b.midnight=null;
  return sky;
}
function stars(c,w,y,sky,t) {
  const {angle,stars,layers}=sky;
  if(!stars) return;
  const a=cos(angle),b=sin(angle);
  c.globalAlpha=stars;
  for(const [u,v,k] of layers.stars) {
    const x=w*.5+u*a-v*b,h=y+u*b+v*a;
    if(x<0 || x>w || h<0 || h>=y) continue;
    const blink=sin(t*2+u);
    if(k>.955) shine(c,x,h,k>.99 && blink>.25?2:1,blink>.1?'#fffdda':'#bcecff');
    else rect(c,k>.73 && blink>0?'#f2eeff':k>.5?'#a0d6ffad':'#8799f598',x,h);
  }
  c.globalAlpha=1;
}
function planet(c,x,y,r,moon,gold) {
  const opacity=c.globalAlpha;
  glow(c,x,y,r*4.74,moon?'#7faceb62':'#fffdb49c');
  if(moon || gold){
    c.globalAlpha=opacity*(moon?1:gold);
    glow(c,x,y,r*2.2,moon?'#70e9ff88':'#ffe657e6');
    c.globalAlpha=opacity;
  }
  oval(c,moon?'#a9edff':'#fff9bc',x,y,r,r);
  oval(c,moon?'#f6ffff':'#fffef1',x,y-1,r*.88,r*.87);
  if(moon){
    for(const [a,b,k] of [[-.45,-.36,.24],[-.22,-.56,.13],[.44,.21,.23],[.4,-.27,.105],[-.24,.41,.15]])
      oval(c,'#c5e6ff',x+a*r,y+b*r,k*r,k*r*.78);
  }else if(gold){
    c.globalAlpha=gold*opacity;
    for(let j=0;j<4;j++)rect(c,'#ffc34e',x-r*(.99-j*.11),y+r*(.18+.19*j),r*(2-.22*j),1);
    c.globalAlpha=1;
  }
}

export function paintDusk(c,w,b,sky,t,d,portraitHome) {
  const {layers,angle,after,before,warm,moon}=sky;
  const {horizon:y,land}=b;
  c.drawImage(sky.base.canvas,0,0);
  c.save();c.beginPath();c.rect(0,0,w,y);c.clip();
  stars(c,w,y,sky,t);
  const a=angle+(moon?PI:0);
  // Leave room for the title on portrait home screens. Keep the normal
  // orbit in the map preview and on the course, even after a cached redraw.
  const compact=portraitHome && moon;
  const sx=w*(.5+.35*sin(a)),sy=y*(compact ? .318 : 1.1-.64*cos(a)/cos(offset));
  const r=y*(compact ? .077 : .097+.011*before+.013*after);
  c.globalAlpha=sky.visibility;
  planet(c,sx,sy,r,moon,warm);
  const scroll=d*.44+t*1.05;
  c.globalAlpha=1-before+.105*after;
  tile(c,b.air,scroll);
  if(warm>0){
    c.globalAlpha=warm*.71;
    tile(c,layers.clouds,scroll);
  }
  c.restore();
  if(after<1)tile(c,land,d*1.51);
  if(warm>0){
    c.globalAlpha=before;
    tile(c,layers.violet,d*1.51);
  }
  if(after>0) {
    c.globalAlpha=after;
    tile(c,layers.islands,d*1.51);
  }
  c.globalAlpha=1;
  sky.reflection=sky.visibility*ease((y-sy)/(.23*y));
  return sx;
}

// A single headland travels with the island layer. The rotating lantern has
// its own beam and short, broken reflection, distinct from the moon path.
export function beacon(c,w,b,t,d,sky) {
  const {horizon:y,shore}=b;
  const x=wrap(w*.27+38-d*1.51,w+76)-38;
  const s=round(min(33,y*.205)),base=y+round((shore-y)*.12);
  const top=base-s;
  const k=sky.reduced?-.54:sin(t*.89);
  c.globalAlpha=sky.lamps;
  oval(c,'#0a133a',x,base,s*.84,s*.17);
  oval(c,'#111b47',x-3,base-2,s*.46,s*.19);
  oval(c,'#20265b',x-10,base-1,s*.31,s*.09);
  for(let i=0;i<s-2;i++){
    const f=i/s,width=1+s*(.046+.07*f),band=(f>.31 && f<.47 || f>.68 && f<.82);
    rect(c,'#0b123a',x-width-1,top+i,width*2+2);
    rect(c,band?'#a74e74':'#8e9ece',x-width,top+i,width*2);
    rect(c,band?'#602959':'#4c598d',x,top+i,width);
  }
  rect(c,'#101742',x-4,top,9,2);
  rect(c,'#101742',x-3,top-4,7,5);
  rect(c,'#fec77a',x-2,top-4,5,4);
  rect(c,'#ff9564',x-3,top-6,7);
  rect(c,'#ffce82',x-1,top-7,3);
  rect(c,'#ffcb53',x-1,top+s*.55,1,2);
  const length=k*min(w*.56,145);
  if(abs(length)>3) {
    const g=c.createLinearGradient(x,0,x+length,0);
    g.addColorStop(0,'#fffad48f');g.addColorStop(1,'#fff5d500');
    c.fillStyle=g;
    c.beginPath();c.moveTo(x,top-4);
    c.lineTo(x+length,top-abs(length)*.22);c.lineTo(x+length,top+abs(length)*.04);
    c.lineTo(x,top-1);c.fill();
  }
  glow(c,x,top-3,10+6*(1-k*k),'#ffce61be');
  shine(c,x,top-3,2,'#fffbd6');
  for(let i=0;i<7;i++)rect(c,'#ffbb6588',x-2+sin(i*4+t*2)*(i+1),base+4+i*1.6,2+i%4);
  c.globalAlpha=1;
}

export function luminousSteps(c,b,sky,light,scale,size) {
  const x=light.playerX*scale;
  if(!Number.isFinite(x) || !sky.lamps) {b.steps=null;return;}
  const at=b.ground+x,step=max(10,size*.38);
  // Store just the recent contact points in world coordinates. A jump leaves
  // an actual gap in the prints; the preceding steps still recede with sand.
  if(!b.steps || b.last>at || at-b.last>step*6) b.steps=[];
  b.last=at;
  const marks=b.steps;
  while(marks.length && at-marks[0]>step*6)marks.shift();
  if(!light.air && (!marks.length || at-marks.at(-1)>=step)) marks.push(at);
  for(const mark of marks) {
    const dx=at-mark;
    if(dx<step*.3)continue;
    const px=x-dx,py=b.centre+((round(mark/step)%2)?1:-1);
    const width=min(7,step*.35);
    c.globalAlpha=sky.lamps*(1-dx/(step*6));
    glow(c,px,py,width*2.8,'#00dbffe8');
    rect(c,'#76fff9',px-width*.7,py-1,width,2);
    rect(c,'#dcffff',px+width*.45,py-1,width*.4,2);
    rect(c,'#5effff',px-1,py+3);
  }
  c.globalAlpha=1;
}

// Swim the tail with a travelling wave, with the broad head almost still.
// The light spots follow each cross-section of the shark as it bends.
function whaleShark(scene,w,h,t,cache) {
  const size=round(min(.55*w,.63*h));
  const ox=w*(.6-.16*sin(t*.24))-size*.52,oy=h*(.28+.016*sin(t*.77));
  const c=cache.shark ||= surface(145,76);
  c.clearRect(0,0,145,76);
  c.save();c.translate(0,38);
  const wave=u=>6*u*u*sin(t*2.03-u*4.2);
  const fin='#102654',side='#153160',rim='#518eb4',belly='#4586a7';
  for(let i=0;i<124;i++){
    const u=i/124,y=wave(u);
    const girth=2+14*(1-u)*min(1,Math.sqrt((i+1)/7));
    const top=y-girth,low=y+girth*.64;
    const dorsal=max(0,min((i-41)*.86,18-(i-61)*.89, (78-i)*.4+5));
    if(dorsal>0){
      const finTop=top-dorsal;
      rect(c,fin,i,finTop,1,dorsal+2);
      if(i<65)rect(c,rim,i,finTop);
    }
    if(i>=96 && i<107)rect(c,fin,i,top-min(i-96,107-i),1,7);
    rect(c,side,i,top,1,low-top+2);
    rect(c,rim,i,top,1,1+(i%10===2));
    rect(c,'#25507e',i,low-girth*.27,1,girth*.27+2);
    rect(c,belly,i,low,1,1+girth*.15);
    if(i>6 && i<104 && i%5===3){
      const n=i<74?3:2;
      for(let j=0;j<n;j++){
        const b=top+girth*(.22+(j+.1*sin(i*1.3))*.42);
        if(j===2 && (i<11 || (i>=22 && i<=38)))continue;
        rect(c,j===0?'#7bbcd1':'#5093af',i+(j%2),b,2,i<52?2:1);
      }
    }
  }
  for(let i=0;i<5;i++){
    const x=22+i*3;
    line(c,'#0b2249',x,-4,x+1,1);
    line(c,'#0b2249',x+1,1,x-1,6-i*.45);
  }
  for(let i=0;i<32;i++){
    const u=i/32,y=4+u*(14+sin(t*1.73)*3);
    rect(c,fin,i+34,y,1,1+(1-u)*(8+6*u));
    if(i<23)rect(c,'#316084',i+34,y);
  }
  const y=wave(1);
  for(let i=0;i<20;i++){
    const u=i/20,beat=sin(t*2.03-4.2);
    const x=123+i*(.84+.16*beat);
    const y1=y-2-u*(24+beat*3),y2=y+1+u*(15+beat*1.5);
    rect(c,fin,x,y1,1,(1-u)*8+2+4*sin(u*PI));
    rect(c,rim,x,y1);
    rect(c,fin,x,y2-1-(1-u)*7,1,(1-u)*7+2+3*sin(u*PI));
  }
  rect(c,'#6cbbcf',0,3,12);
  rect(c,fin,0,2,9);
  rect(c,fin,7,-3,4,4);
  rect(c,'#a0e7eb',8,-3,2,2);
  c.restore();
  scene.save();scene.imageSmoothingEnabled=false;
  scene.drawImage(c.canvas,round(ox),round(oy-size*.26),size,round(size*76/145));
  scene.restore();
}

function shoal(c,w,h,t,d,n) {
  for(let i=0;i<n;i++) {
    const x=wrap(w*.8+i*14+sin(i*3.73)*8-d*2.3-t*6,w+32)-16;
    const y=h*(.284+.06*sin(i*2.37)+.042*sin(x*.033+t*.87)) + sin(i*3.42+t*1.41)*4;
    const beat=sin(t*4-i),highlight=sin(i*7+t*.9)>.36;
    if(highlight)glow(c,x,y,10,'#28efff7e');
    rect(c,'#2399b5',x+4,y-1,2,3);
    rect(c,'#30b9c5',x+5+beat,y-2,1,5);
    oval(c,'#236b9f',x,y,4,2);
    rect(c,highlight?'#b3fdf0':'#48dae4',x-3,y+1,5);
    rect(c,'#75d8e2',x-2,y-2,4);
    rect(c,'#061838',x-2,y-1);
  }
}

function moonWater(w,h,cliffs) {
  const base=surface(w,h);
  gradient(base,0,h,['#0c5282','#146c9c','#113d77','#111e57','#11133a','#080c28','#070924']);
  glow(base,w*.67,0,min(w*.69,h*.57),'#77fcff97');
  return {base,walls:tint(cliffs,'#080b34bc')};
}
export function nightReef(c,w,h,f,t,d,reef,light) {
  const {base,walls}=reef.moon ||= moonWater(w,h,reef.cliffs);
  c.drawImage(base.canvas,0,0);
  // Sway the moon shafts about a common source. Their tips dissolve before
  // the two swimming lanes, leaving room for hazards and rewards.
  for(let i=0;i<7;i++){
    const k=i/6;
    const x=w*(.53+.26*k)+sin(t*.8+i*2)*7;
    const bottom=w*(k*.99-.14)+sin(t*.51+i*3)*13;
    const g=c.createLinearGradient(0,0,0,f*.82);
    g.addColorStop(0,'#90f4ff');g.addColorStop(1,'#5980fa00');
    c.globalAlpha=.074+.042*sin(i*8+t);
    c.fillStyle=g;
    c.beginPath();c.moveTo(x,0);c.lineTo(x+3+(i%3)*4,0);
    c.lineTo(bottom+w*.18,f*.82);c.lineTo(bottom,f*.82);c.fill();
  }
  c.globalAlpha=1;
  // Silt between the viewer and the distant animals catches the moonlight.
  for(let i=0;i<w*.38;i++){
    const x=wrap(i*78.7+3*sin(t*.6+i)-d*.93,w);
    const y=h*wrap(i*.587-t*.003,.72);
    rect(c,sin(t+i*4)>.25?'#88faff58':'#5096ce50',x,y);
  }
  for(let i=0;i<w*.61;i++){
    const dep=wrap(i*.168378,1);
    const x=wrap(48.519*i+t*5-d*2.4+5*sin(t*2+i*1.15),w+14)-14;
    const y=(dep*dep*.113+.012)*h+sin(x*.026+i*.7+t*1.7)*1.6;
    const rim=abs(x/w-.67)<.13 && dep<.57;
    rect(c,rim?'#a1fffb99':'#5decff32',x,y,(4+i%12)*(1-dep*.66));
  }
  if(light.second)whaleShark(c,w,h,t,reef);
  else shoal(c,w,h,t,d,round(w/13));
  tile(c,walls,d*2.28);
}

export function seaLights(c,w,h,f,t,ground) {
  const shade=c.createLinearGradient(0,f-20,0,f+20);
  shade.addColorStop(0,'#10023900');shade.addColorStop(1,'#1002394a');
  rect(c,shade,0,f-20,w,h-f+20);
  // The benthic lights are rooted to the same rolling shelf as the coral.
  for(let i=0;i<148;i++){
    const x=wrap(i*76.17-ground+10,1024)-10;
    if(x>w+10)continue;
    const y=f+(h-f)*(.19+.77*wrap(i*.6821,1));
    const cyan=i%3!==0;
    const glowLevel=.58+.4*sin(t*2.27+i);
    c.globalAlpha=glowLevel;
    glow(c,x,y,6+(i%6),cyan?'#19f9ddb2':'#f669f7ba');
    rect(c,cyan?'#95fff7':'#ffb2fd',x,y,1+i%2,2);
  }
  c.globalAlpha=1;
}
