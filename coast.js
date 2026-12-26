import {runningLine} from './lane.js?v=night71';
import {wrap,random,surface,rect,gradient,oval,line,glow,tile,shine} from './coast-pixels.js?v=night72';
import {coastColors,paintDusk,beacon,luminousSteps,nightReef,seaLights} from './coast-night.js?v=night72';

// The coast is drawn on a small pixel grid. Each parallax layer is a seamless
// strip generated once, with only the surf and wildlife painted every frame.
const {sin,cos,round,ceil,abs,PI}=Math;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let view,beach,reef,breaker;

function cloud(c,x,y,r,rng) {
  // High white rims and a cool blue shadow along the flat anvil base.
  const puffs=[];
  for(let i=-5;i<=5;i++){
    const a=1-abs(i)/6, size=r*(.12+a*(.2+.6*rng()));
    puffs.push([x+i*r*.49,y-a*r*.47*rng(),size]);
  }
  for(const [dy,scale,color] of [[0,1,'#a0deff'],[-.10,.97,'#dbf6ff'],[-.18,.83,'#fffff1']]){
    for(const [cx,cy,s] of puffs) oval(c,color,cx,cy+dy*r,s*scale,s*scale*.89);
  }
  for(let i=0;i<14;i++){
    const cx=x+(rng()-.5)*r*5.5, cy=y+r*(.2+.27*rng());
    const w=r*(.24+.82*rng());
    oval(c,'#a6e1ff',cx,cy,w,r*.115);
    oval(c,'#dff7ff',cx,cy-r*.095,w*.91,r*.12);
    if(i%3===0)rect(c,'#fffff1',cx-w*.5,cy-r*.2,w*.92);
  }
  for(let i=0;i<8;i++)rect(c,'#d7f5ff',x+r*(rng()*6-3.5),y+r*(.72+.38*rng()),r*(.7+rng()));
}
function island(c,x,y,w,h,rng,far) {
  // Steep karst sides. The exposed rock faces fall away in long vertical
  // striations below a broken, sunlit canopy.
  const rock=far?['#5a9dcc','#69b6dc','#87cce4','#95d6e9']:['#246795','#438da8','#83b9b9','#d0d5b4'];
  const forest=far?['#559cca','#6fbad5','#9ad8e3']:['#11626d','#14806d','#43ad72','#96d75b'];
  const tilt=rng()*5;
  let bump=0, streak=0, tree=0;
  for(let i=0;i<w;i++){
    const u=i/w, edge=Math.min(1,u*6,(1-u)*5);
    bump=.81*bump+(rng()-.5)*2;
    tree=.75*tree+.25*rng();
    if (rng()<.20) streak=rng();
    const a=Math.max(.05,.65+.23*sin(5*u+tilt)+.1*sin(12*u+tilt)+.077*cos(18*u));
    const height=Math.max(1,round(h*a*Math.sqrt(edge)+bump));
    const top=y-height, col=round(x+i);
    const slope=sin(i*.135+tilt)+.42*sin(i*.64)+streak*.86;
    rect(c,rock[slope>.9?2:slope>.3?1:0],col,top,1,height);
    const apron=height*(.18+.24*abs(sin(u*13+tilt))+.31*tree);
    if (slope>1.12) rect(c,rock[3],col,top+apron,1,height*(.08+.14*rng()));
    rect(c,forest[0],col,top,1,apron+2);
    rect(c,forest[1],col,top,1,apron*(.2+.64*rng()));
    rect(c,forest[2],col,top,1,1+3*rng());
    for(let j=0;j<5;j++) {
      const yy=top+apron+(height-apron)*rng();
      rect(c,rock[streak>.5?2:1],col,yy,1,rng()*3);
      if(!far && j<3)rect(c,forest[1+(j%2)],col,top+apron*rng(),1,2);
    }
    if(i%3===0) {
      const size=1+rng()*3;
      oval(c,forest[0],col,top+2,size,size);
      oval(c,forest[1],col,top+1,size-1,size-1);
      rect(c,forest[2],col,top-1,2);
    }
    if(!far && rng()>.55)rect(c,forest[3],col,top-1,1,1+rng()*2);
    rect(c,rock[0],col,y-1,1,2);
    if(rng()>.4)rect(c,'#e6fff7',col,y+1,1+rng()*3);
  }
}
function palm(c,x,y,h,rng) {
  const bent=h*.18, sign=rng()<.5?-1:1;
  const dx=bent*sign;
  oval(c,'#a367563e',x-6,y+1,h*.48,2);
  for(let n=0;n<h;n++){
    const t=n/h, xx=x+dx*(1-(1-t)**2);
    const w=Math.max(2,round(h*(.085-.049*t)));
    rect(c,'#443451',xx-w*.5,y-n,w+2);
    rect(c,n%5===0?'#794436':'#b97642',xx-w*.5+1,y-n,w);
    if(n%5!==0)rect(c,'#ebb36b',xx+w*.5-1,y-n);
  }
  const crown=x+dx, top=y-h;
  for(const [s,ext,step,drop] of [[-1,.64,.46,.21],[1,.52,.4,.25],[-1,.54,.19,.5],[1,.33,.11,.56],[-1,.31,.57,-.12],[1,.38,.58,-.2],[1,.65,.30,.25],[-1,.48,.25,.36],[-1,.13,.3,.34]]){
    const length=h*ext, n=round(length);
    const green=rng()>.55;
    for(let j=0;j<n;j++){
      const f=j/n, xx=crown+j*s, yy=top+h*(drop*f*f-step*f*(1-f)*3.2);
      const k=Math.max(1,h*(.025+.125*sin(PI*f)**.6)*(j%4===0?.62:1)*(.69+rng()*.42));
      line(c,green?'#064854':'#063f57',xx,yy,xx+s*k*.30,yy+k+1);
      line(c,green?'#119357':'#087854',xx,yy,xx+s*k*.28,yy+k*.72);
      if(j%4!==2)rect(c,green?'#80cc46':'#50ba4e',xx,yy-1,1,1+round(k*.22));
    }
  }
  for(const i of [-1,1,0]){
    const a=crown+i*3,b=top+3+(i===0?3:0);
    oval(c,'#483439',a,b,2,3);rect(c,'#ae6732',a-1,b-1,2,2);
  }
  for(let i=0;i<12;i++){
    const x0=x+(rng()-.5)*h*.42;
    line(c,i%2?'#11815b':'#6bbd42',x0,y,x0+(rng()-.5)*10,y-2-rng()*6,2);
  }
}
function starfish(c,x,y,r) {
  for(let i=0;i<5;i++){
    const a=i*2*PI/5-.35;
    const u=x+r*cos(a),v=y+.7*r*sin(a);
    line(c,'#ba6044',x,y+1,u,v+1,2);
    line(c,'#fb7847',x,y,u,v,2);
    rect(c,'#ffc873',x+(u-x)*.65,y+(v-y)*.65);
  }
  rect(c,'#ffe5a3',x,y,2,1);
}
function shell(c,x,y,r) {
  oval(c,'#ca835e',x,y+1,r+1,r*.5);
  oval(c,'#ffb7a5',x,y,r,r*.69);
  for(let n=-2;n<=2;n++)line(c,n%2?'#f4a378':'#fff5ce',x,y+r*.45,x+r*n*.48,y-r*(.72-abs(n)*.21));
}
function beachLayers(w,h,f,centre) {
  const rng=random(73), horizon=round(f*.573), shore=round(f*.865), u=Math.max(.35,Math.min(1.15,w/215,h/342));
  const base=surface(w,h), span=Math.max(940,w+300);
  gradient(base,0,horizon,['#163d93','#106cdb','#25b6f1','#72e4fc','#c1f4ff','#fffbc7']);
  const sx=w*.68,sy=horizon*.46;
  glow(base,sx,sy,horizon*.46,'#fffdb49c');
  oval(base,'#fff9bc',sx,sy,horizon*.097,horizon*.097);
  oval(base,'#fffef1',sx,sy-1,horizon*.085,horizon*.084);
  const air=surface(span,horizon+4), land=surface(span,horizon+5);
  for(let i=0;i<ceil(span/124);i++){
    const x=24+i*126, y=horizon*(.61+.19*rng());
    cloud(air,x,y,u*(12+rng()*10),rng);
    cloud(air,x+58,horizon*(.78+.12*rng()),u*(4+rng()*4),rng);
  }
  for(let x=-65;x<span;x+=round((85+rng()*68)*u)){
    island(land,x,horizon-2,round((105+rng()*90)*u),horizon*(.12+.18*rng()),rng,true);
  }
  for(let x=-37;x<span;x+=round((192+rng()*104)*u)) {
    island(land,x,horizon,round((93+64*rng())*u),horizon*(.25+.26*rng()),rng,false);
  }
  // The pale, smooth sand straddles the runner's foot line. Leave room for
  // the moving wash behind the path and keep shells in the warmer foreground.
  const wash=shore+Math.max(10,Math.min(14,round((f-shore)*.4)));
  const half=Math.max(0,Math.min(round((f-shore)*.46),centre-wash,h-centre-1));
  gradient(base,horizon,wash-horizon,['#1765b8','#008ace','#08b9cf','#27e9d3','#72f6dc','#cafde7']);
  rect(base,'#ffd397',0,wash,w,Math.max(0,centre-half-wash));
  if (half) gradient(base,centre-half,half*2,['#ffd397','#ffe2a4','#ffefbb','#ffe2a4','#ffd397']);
  gradient(base,centre+half,h-centre-half,['#ffd397','#ffca81','#f3ac65','#e69761']);
  const beachTile=surface(1120,h-shore+24);
  const py=centre-shore+24;
  for(let i=0;i<1700;i++){
    const x=rng()*beachTile.canvas.width,y=27+rng()*(h-shore);
    const smooth=abs(y-py)<half*.7;
    rect(beachTile,i%4?(smooth?'#d883421f':'#d883423f'):'#fff6c2ad',x,y,1+rng()*4);
  }
  for(let i=0;i<54;i++){
    const x=8+rng()*(beachTile.canvas.width-16),y=py+(h-centre)*(.26+.69*rng());
    if(i%5===0) starfish(beachTile,x,y,3+rng()*4);
    else if(i%3===0) shell(beachTile,x,y,2+rng()*3);
    else {
      rect(beachTile,'#dd9351',x,y,3,1);
      rect(beachTile,'#fff2ad',x+1,y-1,2,1);
    }
  }
  // The sand, shells, shadows, grass and palm trunks all live in the
  // same repeating world coordinates. Only the high fronds move in wind.
  const palms=surface(beachTile.canvas.width,f+6), groves=[];
  const root=round(shore+(f-shore)*.54);
  for(const x of [128,646]) {
    const k=Math.min(122,h*(.205+.065*rng()));
    groves.push({x,r:k*.57});
    oval(palms,'#d090533d',x+4,root+2,k*.52,3);
    palm(palms,x,root,k,rng);
    if(x===646) palm(palms,x+round(k*.28),root+2,k*.67,rng);
    for(let i=0;i<20;i++)rect(palms,i%2?'#c68d50':'#ffe8b1',x+(rng()-.5)*k*.86,root+1+rng()*3,1+3*rng());
  }
  return {base,air,land,beachTile,palms,horizon,shore,wash,half,groves,centre};
}
// Project the splash into a gap between the palm groves on the current
// sand tile. Prefer the nearest opening, even on a narrow phone screen.
export function clearWater(width,desired,radius) {
  if (!beach) return desired;
  const {ground,groves,palms}=beach, period=palms.canvas.width;
  const scale=view.w/width, margin=radius*scale;
  let x=desired*scale;
  for (const tree of groves) {
    const trunk=tree.x-ground;
    const center=trunk+period*round((x-trunk)/period);
    const gap=tree.r+margin;
    if (abs(x-center)>=gap) continue;
    const left=center-gap,right=center+gap;
    if (left<margin && right>view.w-margin) x=center>view.w/2 ? margin : view.w-margin;
    else x=right>view.w-margin || left>=margin && x<center ? left : right;
  }
  return Math.max(margin,Math.min(view.w-margin,x))/scale;
}
function sailboat(c,x,y,s,t,lamps) {
  const a=x+s*.03*sin(t*1.7);
  line(c,'#784968',x,y,a,y-s);
  for(let j=2;j<s-1;j++){
    const k=(j-2)/s;
    rect(c,'#fffbdd',a+1,y-s+j,1+s*.43*k);
    rect(c,j<s*.62?'#ff6065':'#fd3154',a-s*.39*k-1,y-s+j,s*.36*k);
  }
  rect(c,'#fff7ce',x-s*.47,y,s*.99,2);
  rect(c,'#812e52',x-s*.36,y+2,s*.76);
  rect(c,'#f9f9c8bd',x-s*.5,y+4,s*.94);
  if(lamps){
    c.globalAlpha=lamps;
    glow(c,x,y-s*.38,s*.8,'#ffad42e0');
    shine(c,x,y-s*.38,2,'#fffcc8');
    for(let i=0;i<6;i++)rect(c,'#fed46f9a',x-2+sin(i*4+t*3)*4,y+5+i*2,2+i%4);
    c.globalAlpha=1;
  }
}
function drawBeach(c,w,h,f,centre,t,d,ground,light,scale,size) {
  if (beach?.centre!==centre) beach=beachLayers(w,h,f,centre);
  const {base,air,land,beachTile,palms,horizon,shore,wash}=beach;
  beach.ground=ground;
  const sky=light?.night ? coastColors(beach,w,h,light,motionPreference.matches) : null;
  let sx=w*.68;
  if(sky) sx=paintDusk(c,w,beach,sky,t,d,light.home && h>w);
  else {
    c.drawImage(base.canvas,0,0);
    tile(c,air,d*.44+t*1.05);
    tile(c,land,d*1.51);
    beach.steps=null;
  }
  c.globalAlpha=1-(sky?.lamps||0);
  for(let j=0;j<5;j++){
    const x=wrap(w*.23+j*15-t*5,w+24)-12,y=horizon*(.375+.026*(j%3))+.8*sin(t+j);
    const rise=round(2*sin(t*3.7+j));
    for(const sign of [-1,1]){
      line(c,'#244d88',x,y,x+3*sign,y+rise-1);
      line(c,'#315e99',x+3*sign,y+rise-1,x+5*sign,y+rise);
    }
  }
  const depth=shore-horizon;
  const blue=sky?.lamps||0;
  c.globalAlpha=1-.52*blue;
  const n=ceil(w*1.18);
  for(let i=0;i<n;i++){
    const a=i*37.961, k=wrap(i*.688341,.98);
    const x=wrap(a-d*2.8+sin(t*1.2+i)*2,w+12)-6;
    const y=horizon+3+(depth-6)*k+sin(a+t*2);
    const spark=sin(i*2+t*2.7);
    rect(c,spark>.52?'#e8ffed9e':spark<-.2?'#0677a543':'#7dfff067',x,y,1+(i%6)*(.7+k));
  }
  c.globalAlpha=sky?.reflection??1;
  for(let i=0;i<36;i++){
    const a=sin(t*2+i*9.75), y=horizon+3+depth*.82*(i/36);
    const x=sx+sin(i*7.65+.4*t)*(4+i*.58)+2*a;
    if(a>.71)shine(c,x,y,1+round(a),sky?.moon?'#e4ffff':'#fffed3');
    else rect(c,sky?.moon?'#8adfffad':'#fffbb1ad',x,y,2+i%5);
  }
  c.globalAlpha=1;
  if(blue)beacon(c,w,beach,t,d,sky);
  sailboat(c,wrap(t*2.4-d*1.56+w*.625,w+70)-30,horizon+depth*.34+sin(t*1.6),round(Math.min(24,h*.053)),t,blue);
  const swash=sin(t*1.64), motion=2+abs(swash)*2;
  if(blue<1)tile(c,beachTile,ground,shore-24);
  if(blue){
    c.globalAlpha=blue;
    tile(c,sky.layers.sand,ground,shore-24);
    c.globalAlpha=1;
  }
  const sand=sky?.colors[12]||'#ffd397',wet=sky?.colors[18]||'#cf8d60',foam=sky?.colors[19]||'#fff4c5';
  const crest=sky?.colors[20]||'#eafffa',trim=sky?.colors[21]||'#d0fff5',spark=sky?.colors[22]||'#fbffff';
  for(let x=0;x<w;x+=2) {
    const a=(x+d*9)*.068;
    const y=round(shore+swash*4+sin(a+t)*2+1.6*sin(a*2.4-t*.78)+cos(a*4.2+t*2));
    rect(c,sand,x,y,2,wash-y);
    rect(c,wet,x,y,2,2+motion*.5);
    rect(c,foam,x,y+1,2,1);
    rect(c,crest,x,y-3,2,3+round(sin(a*7+t)));
    rect(c,trim,x,y-5,2,2);
    if(sin(a*6+t*3)>.07)rect(c,spark,x,y-5-(sin(a*3)+1)*2,2,2);
    if(blue && x%8===0 && sin(a*1.1+t*2)>.04){
      c.globalAlpha=blue;
      glow(c,x,y-2,11,'#00e2ff99');
      rect(c,'#53fff7',x,y+4+sin(a+t)*2,2);
      c.globalAlpha=1;
    }
    const lace=y-9-round(2.2*sin(1.3*a+t*2.1)+1.6*cos(2.6*a+t));
    if(sin(2.8*a+t*1.8)>-.44)rect(c,'#ffffffaa',x,lace,2,1);
    if(sin(6.4*a+t*2.9)>.41)rect(c,'#ffffffa8',x,lace-3-(x%3),2,1);
    const y2=round(shore-depth*.32+2*sin(a*.48-t*1.1)+sin(a*2.6+t*.88)+2*sin(t*2));
    if(sin(a*1.7+2*t)>-.49)rect(c,'#e7fff4ab',x,y2,2,1+round(sin(a*4+t)*.8));
  }
  // The shoreline breeze moves the canopy while each trunk stays rooted.
  const palmImage=palms.canvas;
  for(let x=-wrap(ground,palmImage.width);x<w;x+=palmImage.width) {
    const root=round(shore+(f-shore)*.54);
    for(let y=Math.max(0,round(root-208));y<palmImage.height;y+=6) {
      const height=Math.min(6,palmImage.height-y);
      const bend=round(Math.max(0,root-y-18)*.014*sin(t*1.63+y*.011));
      if(blue<1)c.drawImage(palmImage,0,y,palmImage.width,height,x+bend,y,palmImage.width,height);
      if(blue) {
        c.globalAlpha=blue;
        c.drawImage(sky.layers.palms.canvas,0,y,palmImage.width,height,x+bend,y,palmImage.width,height);
        c.globalAlpha=1;
      }
    }
  }
  if(sky)luminousSteps(c,beach,sky,light,scale,size);
}
function coral(c,x,y,r,rng,colors) {
  function branch(x,y,ang,len,depth) {
    const x1=x+len*sin(ang),y1=y-len*cos(ang),size=depth+1;
    line(c,colors[0],x-size*.5,y,x1-size*.5,y1,size+1);
    line(c,colors[1],x-size*.5,y-.5,x1-size*.5,y1-.5,size);
    line(c,colors[2],x-size*.5,y,x1-size*.5,y1);
    if(depth>0) {
      branch(x1,y1,ang*.34-rng()*.95,len*(.53+rng()*.35),depth-1);
      branch(x1,y1,ang*.36+rng()*.92,len*(.54+rng()*.3),depth-1);
    }else rect(c,colors[2],x1-1,y1-1,2,2);
  }
  for(const k of [-.88,.14,.84])branch(x,y,k,r*(.36+.18*rng()),3);
}
function reefLayers(w,h,f) {
  const base=surface(w,h),rng=random(137);
  gradient(base,0,h,['#0d497e','#1caed2','#158dbf','#0e70ae','#0d569c','#153e8f','#132e70','#081e4a']);
  glow(base,w*.59,h*.06,w*.46,'#86ffff47');
  const cliffs=surface(1000,h);
  for(let layer=0;layer<2;layer++) {
    const color=layer?'#143a76':'#12518e', rim=layer?'#15497f':'#10619a';
    for(let x=0;x<1000;x++){
      const rise=sin(2*PI*x*.005+layer)*.055+.04*sin(2*PI*x*.013)+.018*cos(2*PI*x*.021);
      const y=h*(.63+layer*.16+rise)+(rng()-.5)*5;
      rect(cliffs,color,x,y,1,h-y);
      if(rng()>.36)rect(cliffs,rim,x,y,1,rng()*6+1);
      if(rng()>.965)coral(cliffs,x,y+2,6+10*rng(),rng,[color,color,rim]);
    }
  }
  // The reef is a single strip with an irregular rocky shelf. Its planted
  // kelp uses the same x coordinates, y contours and wrap as the coral.
  const span=1024, depth=h-f, pad=52;
  const bottom=surface(span,depth+pad), kelp=[];
  const rim=x=>round(pad+depth*(.32+.062*sin(2*PI*x/128)+.039*cos(2*PI*x/64)+.091*sin(2*PI*x/512)));
  const shade=bottom.createLinearGradient(0,pad,0,pad+depth);
  shade.addColorStop(0,'#187998');shade.addColorStop(.44,'#15537a');shade.addColorStop(1,'#081b48');
  for(let x=0;x<span;x++){
    const y=rim(x);
    rect(bottom,shade,x,y,1,depth);
    rect(bottom,'#217e98',x,y,1,1+rng()*3);
    if(rng()<.53)rect(bottom,'#57baba',x,y,1,1);
    for(let j=0;j<3;j++)rect(bottom,j%2?'#397da169':'#091e5366',x,y+4+depth*rng(),1+rng()*4);
  }
  const branches=[['#952856','#fd575a','#ffb27c'],['#99357c','#fa6bb1','#ffcac7'],['#80317d','#c74dda','#efb3ff'],['#a24938','#ec8838','#ffde74']];
  // Darker outcrops at the foot of the screen give the swimming lane depth.
  function outcrop(x,y,size,near) {
    const colors=near?['#04183c','#0e2b56','#174771','#256482']:['#092354','#174370','#226584','#3f99a0'];
    oval(bottom,colors[0],x,y+3,size+2,size*.46);
    oval(bottom,colors[1],x-1,y+1,size,size*.45);
    oval(bottom,colors[2],x-1,y-1,size*.91,size*.31);
    rect(bottom,colors[3],x-size*.55,y-size*.33,size*.83,1);
    rect(bottom,colors[3],x+size*.36,y-size*.26,size*.28,1);
  }
  for(let x=12;x<span-10;x+=9+round(rng()*11)){
    outcrop(x,rim(x)+3,5+round(8*rng()),false);
  }
  for(let i=0;i<16;i++){
    const x=round(i*64+26+13*rng()),y=rim(x)+2;
    const r=Math.min(1,depth/80);
    coral(bottom,x,y,(14+17*rng())*r,rng,branches[i%4]);
    outcrop(x,y,round(8+5*rng()),false);
    const root=x+(i%2?22:-21), rootY=rim(root);
    outcrop(root,rootY+2,9,false);
    kelp.push({x:root,y:rootY-2,len:round((14+23*rng())*r),phase:rng()*PI*2});
    // This little holdfast is drawn into the rock texture itself.
    oval(bottom,'#0c525b',root,rootY-1,5,2);
    rect(bottom,'#179481',root-3,rootY-2,6);
  }
  for(let x=15;x<span-15;x+=13+round(rng()*8)){
    const y=pad+depth-(2+round(4*sin(x*.03)));
    if(rng()<.35)coral(bottom,x,y,9+rng()*depth*.17,rng,branches[round(rng()*3)]);
    outcrop(x,y,10+round(rng()*5),true);
  }
  return {base,cliffs,bottom,kelp,pad};
}
function drawKelp(c,plant,x,y,t) {
  const {len,phase}=plant;
  for(let k=-2;k<=2;k++) {
    const height=round(len*(1-.19*abs(k)+.1*sin(phase+3*k)));
    for(let j=0;j<height;j+=2){
      const u=j/height;
      // Water bends the tips, never the points attached to the reef.
      const bend=j<5 ? 0 : u*u*(4+height*.08)*sin(phase+k*.5+t*1.75-j*.113);
      const xx=x+k*(1+4*u)+bend;
      rect(c,k%2?'#116268':'#0d8a78',xx,y-j,2+sin(u*PI)*2,3);
      rect(c,k%2?'#32dcb4':'#94ef97',xx,y-j,1,2);
    }
  }
  rect(c,'#147477',x-3,y+1,8,2);
  rect(c,'#2f9690',x-4,y+2,4);
}
function fish(c,x,y,flip,bright,beat) {
  const body=bright?'#ffaf34':'#073d78',fin=bright?'#f36937':'#0b5084';
  const len=round(2+abs(sin(beat))*3);
  for(let i=0;i<len;i++)rect(c,fin,x-flip*(i+4),y-i*.56,1,1+i*1.12);
  oval(c,fin,x,y,5,3);
  oval(c,body,x+flip,y-1,4,2);
  if(bright){
    rect(c,'#fffed0',x-flip*2,y-2,1,5);
    rect(c,'#fffed0',x+flip,y-2,1,5);
    rect(c,'#37204f',x+flip*3,y-1);
  }
}
function turtle(c,x,y,t) {
  const flap=sin(t*1.8);
  line(c,'#155076',x+5,y+1,x+14,y-3+flap*7,3);
  line(c,'#236883',x-8,y+1,x-16,y+4-flap*2,3);
  oval(c,'#166483',x+12,y-1,5,3);
  oval(c,'#60bbac',x+13,y-2,4,2);
  rect(c,'#13416a',x+15,y-3);
  oval(c,'#144d72',x,y,12,5);
  oval(c,'#238279',x-1,y-2,10,5);
  oval(c,'#51b598',x-1,y-4,8,3);
  for(const i of [-1,0,1])oval(c,'#258979',x+i*6-1,y-3,2,2);
  rect(c,'#96e7c7',x-6,y-7,9);
  rect(c,'#6bc9b8',x-8,y+2,16);
  for(let i=0;i<=12;i++){
    const a=i/12;
    rect(c,'#125780',x+6-i,y+2+(7+flap*5)*a-2*a*a,2,round(2+2*sin(a*PI)));
    rect(c,'#469f9b',x+6-i,y+2+(7+flap*5)*a-2*a*a,2);
  }
}
function bubbles(c,w,h,t,d,n) {
  for(let i=0;i<n;i++){
    const a=i*1.75, radius=1+i%3;
    const y=h+5-wrap(t*(9+(i%7)*2)+i*135.71,h+10);
    const x=wrap(i*97.32-d*(1+i%5)+sin(a+t*1.83)*4,w+9)-4;
    if(i%4===2) {
      oval(c,'#adfffd88',x,y,radius+1,radius+1);
      oval(c,'#1f8abd',x,y,radius,radius);
      rect(c,'#ffffffc9',x-1,y-radius,2,1);
    }else rect(c,'#dcffff99',x,y,1+(i%2),1+(i%2));
  }
}
function dayReef(c,w,h,f,t,d,{base,cliffs}) {
  c.drawImage(base.canvas,0,0);
  // Light shafts narrow at the surface. Their separate phases catch moving swells.
  for(let i=0;i<10;i++){
    const x=w*(i*.145-.07)+sin(i*4+t*.39)*8;
    const slope=(x-w*.7)*.53-h*.16, size=4+(i%3)*7;
    const g=c.createLinearGradient(0,0,0,f);
    g.addColorStop(0,'#a1fffede');g.addColorStop(1,'#3deaff00');
    c.globalAlpha=.12+.067*sin(i*1.16+t*.9);
    c.fillStyle=g;
    c.beginPath();c.moveTo(x,0);c.lineTo(x+size,0);
    c.lineTo(x+slope+size*3.2,f);c.lineTo(x+slope-size*1.3,f);c.fill();
  }
  c.globalAlpha=1;
  for(let i=0;i<w*.72;i++){
    const dep=wrap(i*.168378,1);
    const x=wrap(48.519*i+t*5-d*2.4+5*sin(t*2+i*1.15),w+14)-14;
    const y=(dep*dep*.115+.014)*h+sin(x*.026+i*.7+t*1.7)*1.6;
    rect(c,i%2?'#c1fff446':'#4fefff63',x,y,(4+i%12)*(1-dep*.66));
  }
  // Dim schools of tiny fish stay well above the collectible lanes.
  for(let i=0;i<13;i++) {
    const x=wrap(w*.76+i*12-t*7-d*.78,w+40)-20;
    fish(c,x,h*(.375+.025*(i%4))+.8*i+2*sin(t+i),-1,false,t*3+i);
  }
  tile(c,cliffs,d*2.28);
  for(let i=0;i<6;i++) {
    const x=wrap(w*.13+i*17+t*13-d*3.5,w+32)-16;
    fish(c,x,h*(.23+.019*(i%3))+3*sin(t*1.7+i),1,true,t*5+i);
  }
  turtle(c,wrap(w*.88+t*6-d*.65,w+132)-53,h*.265+5*sin(t*.76),t);
}
function drawReef(c,w,h,f,t,d,ground,light) {
  const {bottom,kelp,pad}=reef ||= reefLayers(w,h,f);
  if(light?.night) nightReef(c,w,h,f,t,d,reef,light);
  else dayReef(c,w,h,f,t,d,reef);
  const span=bottom.canvas.width;
  tile(c,bottom,ground,f-pad);
  for(const plant of kelp) {
    const x=wrap(plant.x-ground+22,span)-22;
    if(x<w+22)drawKelp(c,plant,x,f-pad+plant.y,t);
  }
  if(light?.night)seaLights(c,w,h,f,t,ground);
  bubbles(c,w,h,t,d,round(w/(light?.night?12:5)));
}

// Match the artwork density in both orientations while limiting fill rate.
function grid(width,height,floorY) {
  const scale=Math.min(235/Math.min(width,height),624/Math.max(width,height),1);
  const w=Math.max(1,round(width*scale)),h=Math.max(1,round(height*scale));
  const f=round(h*floorY/height);
  if(!view || view.w!==w || view.h!==h || view.f!==f) {
    beach=reef=breaker=null;
    view={w,h,f,canvas:surface(w,h)};
  }
  return view;
}
function show(ctx,c,width,height) {
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(c.canvas,0,0,width,height);
  ctx.restore();
}
export function drawCoast(ctx,width,height,floorY,unit,time,distance,underwater,stepX,light) {
  if(width<=0 || height<=0) return;
  const {w,h,f,canvas:c}=grid(width,height,floorY);
  const t=motionPreference.matches?time*.3:time;
  // Quantize the camera once for every object attached to the playing field.
  // Match game.js stepX using the original CSS viewport, before grid rounding.
  const ground=round(distance*w*(stepX==null ? (width<height*.82 ? .289 : .27) : stepX/width));
  // Only the rotating underwater preview passes fractional light. Blend the
  // whole reef, including the kelp and plankton, on a reusable pixel buffer.
  if(underwater && light?.night>0 && light.night<1) {
    drawReef(c,w,h,f,t,distance,ground);
    const overlay=reef.preview ||= surface(w,h);
    drawReef(overlay,w,h,f,t,distance,ground,light);
    c.globalAlpha=light.night;
    c.drawImage(overlay.canvas,0,0);
    c.globalAlpha=1;
  } else if(underwater) drawReef(c,w,h,f,t,distance,ground,light);
  else drawBeach(c,w,h,f,round(h*runningLine(floorY,unit)/height),t,distance,ground+118,light,w/width,unit*h/height);
  show(ctx,c,width,height);
}

// A travelling wall of water. Both banks of foam are outside the viewport
// at the midpoint, so the swap underneath never leaks through.
export function drawBreaker(ctx,width,height,floorY,unit,time,progress,entering,light) {
  if(progress<=0 || progress>=1 || width<=0 || height<=0) return;
  const {w,h}=grid(width,height,floorY);
  const c=breaker ||= surface(w,h);
  c.clearRect(0,0,w,h);
  c.save();
  if(!entering){c.translate(0,h);c.scale(1,-1);}
  const p=progress*2;
  const top=h*(1.21-p*1.43),tail=top+h*1.44;
  const color=c.createLinearGradient(0,top,0,tail);
  const night=light?.night>.5;
  color.addColorStop(0,night?'#37e2e8':'#95ffed');color.addColorStop(.23,night?'#125893':'#00c4d6');
  color.addColorStop(.73,night?'#101344':'#0c70cb');color.addColorStop(1,night?'#0776a0':'#35e8df');
  const t=time*2.75+p;
  for(let x=0;x<w;x+=2){
    const phase=x/h*8+t;
    const swell=(sin(phase)*.066+sin(phase*2.28+p)*.022+sin(phase*7-t)*.008)*h;
    const y=top+swell, y2=tail+swell*.66;
    rect(c,color,x,y,2,y2-y+1);
    if(y<h && y2>0){
      for(const [k,a] of [[1,y],[-1,y2]]){
        const amp=3+abs(sin(phase*15+t))*7;
        rect(c,'#74f8ea',x,k>0?a-1:a-amp*1.7,2,amp*1.7+2);
        rect(c,'#edfffb',x,k>0?a-2:a-amp*.72,2,amp*.72+2);
        if(sin(phase*17+t)>.4)rect(c,'#ffffff',x,a+k*amp*2,2,3);
        if(sin(phase*9-t)>.25)rect(c,'#ccfff9',x,a-k*(4+amp),2,3);
      }
    }
  }
  // Broad strands and bubbles give the wave a current during full coverage.
  for(let i=0;i<6;i++) {
    const offset=top+h*(.23+i*.19+.024*sin(t+i));
    for(let x=0;x<w;x+=3){
      const a=x/h*6+t*.61+i*1.4;
      const y=offset+h*(.033*sin(a)+.016*sin(1.94*a-i));
      rect(c,i%2?'#acffff26':'#4698ed26',x,y,3,4+3*sin(a*2));
      if(sin(a*4)>.23)rect(c,'#e0ffff36',x,y-2,3,1);
    }
  }
  for(let i=0;i<72;i++){
    const x=wrap(i*57.718+sin(i+t)*4,w), y=top+h*(.14+wrap(i*.793+p*.21,1.14));
    const n=1+i%3;
    if(i%5===0)shine(c,x,y,n,'#beffff96');
    else rect(c,'#c0ffff75',x,y,n,n*2);
  }
  c.restore();
  show(ctx,c,width,height);
}
