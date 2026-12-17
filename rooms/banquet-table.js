// One small pixel painting per layout. The back rail starts at the diners'
// waists. Hands and the shared dish can be painted on top of this layer.
const {round,min,max,abs,sqrt,sin,cos,PI}=Math;
const ink='#271933',gold='#f8bc54',cream='#fff4ca',pine='#164d49';
const styles={
  normal:{rim:'#08736c',trim:'#e2a354',shade:'#795031',mat:'#efe0af',base:'#162833'},
  festival:{rim:'#264997',trim:'#529ad0',shade:'#972a31',mat:'#e3482c',base:'#530f26'},
  christmas:{rim:'#267351',trim:'#da9335',shade:'#813836',mat:'#0e574d',base:'#371532'}
};
const cache=new WeakMap();

export function banquetTable(c,scene,season='normal'){
  let art=cache.get(scene);
  if(!art||art.season!==season){
    art={season,canvas:paint(scene,season)};
    cache.set(scene,art);
  }
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(art.canvas,0,scene.rim,scene.w,scene.h-scene.rim);
  c.restore();
}

function paint(scene,season){
  const canvas=document.createElement('canvas');
  let c=canvas.getContext('2d');
  c.imageSmoothingEnabled=false;
  const span=scene.h-scene.rim;
  const pixel=max(1.25,min(3.25,scene.w/205,span/124,scene.dish/85));
  const w=canvas.width=round(scene.w/pixel),h=canvas.height=round(span/pixel);
  const cx=round(scene.cx*w/scene.w),cy=round((scene.cy-scene.rim)*h/span);
  const d=scene.dish/pixel,r=round(d*.5),ry=round(d*.23);
  const seats=scene.seats.map(({x,s})=>({x:round(x*w/scene.w),s:s/pixel}));
  const gap=seats[1]?.x-seats[0].x||w/2;
  const festival=season==='festival',xmas=season==='christmas';
  const palette=styles[season]||styles.normal;
  const edge=min(h-4,max(round(h*.82),cy+round(ry*1.36)+3));
  let matBottom=0;
  function rect(color,x,y,width=1,height=1){
    c.fillStyle=color;
    c.fillRect(round(x),round(y),round(width),round(height));
  }
  function disk(color,x,y,a,b){
    a=round(a);b=max(1,round(b));
    c.fillStyle=color;
    for(let j=-b;j<=b;j++){
      const width=round(a*sqrt(1-(j/(b+.3))**2));
      c.fillRect(round(x)-width,round(y)+j,2*width+1,1);
    }
  }
  function diamond(color,x,y,a){
    for(let i=-a;i<=a;i++)rect(color,x-a+abs(i),y+i,2*(a-abs(i))+1);
  }
  function gleam(x,y){
    rect('#fffcd9',x-2,y,5);
    rect('#fffcd9',x,y-2,1,5);
  }
  function sprig(x,y){
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        rect('#0e3840',x+s*(i+2)-1,y-i,4,4);
        rect(i%2?'#128153':'#389449',x+s*(i+2)-1,y-i-1,4,3);
        rect('#79b653',x+s*(i+2),y-i,2);
      }
    }
    for(const [dx,dy] of [[0,-2],[-2,1],[2,1]]){
      diamond('#791831',x+dx,y+dy,2);
      diamond('#f93926',x+dx,y+dy-1,2);
      rect('#ffbc61',x+dx,y+dy-2);
    }
  }
  function wood(){
    const wood=festival?['#9f2434','#bd2b30','#d7462c','#f26936']:['#673134','#854538','#a3533c','#c6744a'];
    rect(wood[0],0,0,w,h);
    for(let i=0;i<edge;i+=10){
      rect(wood[2],0,i,w,9);
      rect(wood[3],0,i,w);
      rect(wood[1],0,i+8,w);
      for(let x=(i*17)%73-72;x<w;x+=73){
        rect(wood[1],x,i+1,1,7);
        rect(wood[3],x+4,i+3,8+i%13);
        rect(wood[1],x+24,i+6,21+i%7);
        rect(wood[3],x+48,i+5,17);
      }
    }
    if(!festival){
      // Inlaid jade silk runner widening towards the viewer.
      for(let y=0;y<edge;y++){
        const a=round(r*.85+min(w*.27,r*.57)*y/edge);
        rect('#572a33',cx-a-1,y,2*a+3);
        rect('#13474c',cx-a,y,2*a+1);
        rect('#185b56',cx-a+6,y,2*a-11);
        for(const s of [-1,1]){
          rect('#f8c871',cx+s*(a-2),y);
          rect('#bc7735',cx+s*(a-4),y);
          if(y%8===4)rect('#f8c871',cx+s*(a-3),y);
          if(y%8===0)diamond('#227267',cx+s*(a-10),y,1);
        }
      }
      for(let y=6;y<edge;y+=10)for(let i=-3;i<=3;i++){
        rect('#24625c',cx+11*i,y+abs(i%2)*5,2);
        rect('#23605b',cx+11*i,y+abs(i%2)*5-1,1,3);
      }
    }
  }
  function plaid(){
    rect('#b12d3b',0,0,w,h);
    for(let y=-8;y<h;y+=22){
      rect('#7d2137',0,y,w,7);
      rect('#cf4641',0,y+9,w,3);
      rect('#edaa65',0,y+15,w);
      rect('#8d2030',0,y+17,w);
    }
    for(let x=cx-3-22*Math.ceil(w/44);x<w;x+=22){
      rect('#792239',x,0,7,h);
      rect('#cf4641',x+9,0,2,h);
      rect('#eda454',x+15,0,1,h);
      rect('#801a32',x+17,0,1,h);
      for(let y=-8;y<h;y+=22){
        rect('#3f1e35',x,y,7,7);
        rect('#643948',x+10,y,1,7);
        rect('#e39450',x,y+15,7);
        rect(cream,x+15,y+15);
      }
    }
  }
  function front(){
    // The red lacquer table is round, the two linen tables have a straight drop.
    const depth=h-edge;
    for(let x=0;x<w;x++){
      const u=(x-cx)/cx;
      const rise=festival?round(min(edge*.33,w*.22)*(1-sqrt(max(0,1-u*u)))):0;
      const y=edge-rise;
      rect(palette.base,x,y,1,h-y);
      if(xmas){
        rect(x%22<7?'#4e1830':'#7e1931',x,y,1,depth);
        rect('#a53336',x,y+6,1,2);
        if(x%22===12)rect('#b4643c',x,y+3,1,depth);
      }else{
        rect(festival?'#85212a':'#743632',x,y+4,1,depth-5);
        rect(festival?'#ab3428':'#9c5036',x,y+6,1,2);
        if(x%21<3)rect('#481d2a',x,y+5,1,depth-8);
        if(x%21===3)rect('#df873d',x,y+5,1,depth-8);
        rect('#a2432e',x,y+depth-4,1,2);
        rect('#e1853b',x,y+depth-5);
      }
      rect(ink,x,y-1);
      rect(gold,x,y-3,1,2);
    }
    if(xmas){
      for(let x=-12;x<w+15;x+=3){
        const y=edge+3+round(3*cos((x-cx)*.1));
        disk('#182e36',x,y+3,6,6);disk('#135045',x,y,5,6);
        for(let k=0;k<4;k++)rect(k%2?'#247655':'#298550',x+k,y-k,2,4);
        if(x%12===0)diamond(cream,x,y+3,1);
      }
      for(let x=cx-44*Math.ceil(w/88);x<w;x+=44)sprig(x,edge+5+round(3*cos((x-cx)*.1)));
    }else{
      const a=min(r+3,round(w*.27));
      rect(ink,cx-a-1,edge,2*a+3,depth);
      rect(festival?'#c9212a':'#123b44',cx-a,edge,2*a+1,depth-2);
      for(const s of [-1,1])rect(gold,cx+s*(a-2),edge,1,depth-4);
      for(let x=cx-a+1;x<cx+a;x+=3)rect('#f0a63b',x,h-4,1,3);
      rect(gold,cx-a,edge-2,2*a+1);
      if(depth>=17){
        const y=edge+round(depth*.36);
        for(let i=-2;i<=2;i++){
          diamond(gold,cx+11*i,y,4);
          diamond(festival?'#a71c2a':'#15554e',cx+11*i,y,3);
          rect(cream,cx+11*i,y);
        }
      }
    }
  }
  // Each seat has its own place setting rather than extra food targets.
  function setting({x,s}){
    const middle=abs(x-cx)<gap/3;
    const space=middle?cy-.47*d-2:cy-ry;
    const a=max(9,min(round(gap*.40),round(50*s),round((space-4)*1.05)));
    const z=max(4,round(a*.44)), y=max(z+2,min(round(space)-z-1,round(9*s+4+z)));
    matBottom=max(matBottom,y+z+3);
    const left=x-a,top=y-z;
    rect('#401d2580',left+1,top+2,a*2,z*2+1);
    rect(palette.shade,left,top,a*2,z*2+1);
    rect(festival?gold:cream,left+1,top+1,2*a-2,z*2-2);
    rect(palette.mat,left+2,top+2,2*a-4,z*2-4);
    const b=round(a*.53),q=max(2,round(b*.39));
    disk('#60303077',x+1,y+2,b+1,q+1);
    disk(ink,x,y+1,b,q);
    disk('#91afb7',x,y,b,q);
    disk(cream,x,y-1,b,q);
    disk(palette.rim,x,y-1,b-2,q-1);
    disk('#fff8e3',x,y-1,b-3,q-2);
    if(festival){
      // Blue and white porcelain rice bowl.
      rect('#354b8f',x-3,y,7,2);
      for(let i=0;i<q+1;i++){
        const half=round(b*.72-i*.59);
        rect('#4280be',x-half,y-q+i-1,half*2+1,2);
        rect(i%3?'#c4e9fb':'#91cadb',x-half+1,y-q+i-1,half*2-1);
      }
      disk('#fffbe9',x,y-q-1,b*.74,q*.62);
      disk('#8db9d5',x,y-q-1,b*.54,q*.30);
      for(const dx of [0,2])rect('#5f2333',x+b+2+dx,top+2,1,z*2-4);
    }else{
      const napkin=xmas?'#b22a3c':'#167165';
      rect(palette.shade,x-b*.50,y-2,b,4);
      rect(napkin,x-b*.50,y-3,b,4);
      rect(gold,x-1,y-3,2,4);
      rect(cream,x-1,y-3,2);
      rect('#46556f',x+b+3,top+3,2,z*2-5);
      rect('#e6f4fa',x+b+3,top+3,1,z*2-6);
    }
    const gx=x-round(a*.76);
    disk('#52273266',gx,y+3,4,2);
    rect(ink,gx-3,y-4,7,7);
    rect('#8ac3d5',gx-2,y-4,5,6);
    rect(festival?'#e6f6ff':xmas?'#cd4555':'#82cfc6',gx-2,y-3,5,4);
    rect('#fffdf2',gx-2,y-4,1,4);
    disk(cream,gx,y-4,3,1);
    rect(festival?'#c5722c':'#7fa3b9',gx-1,y-4,3);
  }
  // Set pieces sit to the sides of the shared plate. Keep their silhouette
  // stationary and their scale small so the revealed food remains the target.
  function teapot(){
    const blue=festival?'#3557a4':'#16806f';
    disk('#54223377',0,1,15,5);
    disk(ink,0,-1,12,4);
    disk('#9dbcc6',0,-2,12,4);
    disk(cream,0,-3,12,4);
    disk(ink,-8,-12,7,7);disk(gold,-8,-12,6,6);
    disk('#9b4536',-8,-12,4,5);
    for(let i=0;i<7;i++){
      rect(ink,7+i,-11-i,5,6);
      rect('#89becd',8+i,-11-i,3,5);
      rect(cream,8+i,-11-i,2,3);
    }
    rect(ink,13,-19,5,2);
    disk(ink,0,-10,10,9);
    disk('#809fc5',0,-10,9,8);
    disk('#e2ebea',0,-11,8,7);
    disk(cream,-2,-12,6,6);
    rect(blue,-7,-6,15);rect(blue,-8,-13,17);
    diamond(blue,0,-10,2);rect(cream,0,-10);
    for(const dx of [-5,5])rect(blue,dx,-10,2,2);
    disk(ink,0,-18,7,3);
    disk('#90b9d4',0,-18,6,2);
    disk(cream,0,-19,5,2);
    diamond(ink,0,-22,2);diamond(blue,0,-22,1);
    rect('#fff',-6,-13,1,3);
  }
  function steamer(){
    disk('#5b1724a6',0,2,15,5);
    for(const y of [-5,-11]){
      disk(ink,0,y+2,13,5);
      disk('#b45129',0,y+1,12,5);
      disk('#ee9b42',0,y,12,5);
      rect(ink,-13,y-4,27,5);
      rect('#f2a341',-12,y-4,25,6);
      rect('#b75a28',-12,y-4,3,6);rect('#e07233',10,y-4,3,6);
      for(let j=-8;j<=8;j+=4)rect('#d67a2c',j,y,1,4);
      rect(cream,-7,y+1,2,2);
    }
    disk(ink,0,-16,14,6);disk(gold,0,-16,13,5);
    disk('#b45129',0,-16,11,4);
    for(let i=-2;i<=2;i++){
      const k=10-abs(i)*2;
      rect('#e99335',-k,-16+i,2*k);
      for(let j=-k;j<k;j+=4)rect('#ffd887',j,-16+i,2);
    }
    rect(ink,-4,-20,9,4);rect(gold,-3,-19,7,2);
    for(const dx of [-6,2]){
      for(let i=0;i<8;i++)rect('#ffe9baad',dx+sin(i*.7),-23-i,2);
    }
  }
  function peonies(){
    disk('#58203577',0,1,12,4);
    disk(ink,0,-7,8,8);
    disk('#1b7470',0,-7,7,7);disk('#3bafa1',-2,-8,4,6);
    rect(ink,-4,-17,9,7);rect('#1d7369',-3,-17,7,7);
    rect(gold,-4,-15,9,2);rect(gold,-5,-3,11);
    rect(cream,-4,-9,2,4);
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){
        rect(pine,s*(i+4)-1,-16-i,4,4);
        rect('#4b995b',s*(i+4)-1,-17-i,3,3);
      }
    }
    for(const [dx,dy] of [[1,-26],[-6,-22],[5,-20]]){
      diamond('#732643',dx,dy,6);disk('#c72b45',dx,dy,4,4);
      rect('#ff6954',dx-3,dy-3,6,2);rect('#fc887a',dx-3,dy-2,2,4);
      diamond('#ef4151',dx,dy,2);rect('#ffcb7a',dx-1,dy-1,2,2);
    }
  }
  function candles(){
    disk('#41193566',0,1,16,5);
    disk(ink,0,-2,14,5);disk('#155343',0,-3,13,4);
    for(const [dx,ht] of [[-4,19],[5,12]]){
      const y=-5-ht;
      rect(ink,dx-5,y,10,ht+2);
      rect('#dd915c',dx-4,y,8,ht+1);
      rect('#ffe5a3',dx-4,y,6,ht);
      rect('#fffbc8',dx-3,y,2,ht-2);
      rect('#cf502d',dx-4,y+4,8,2);
      disk(cream,dx,y,4,1);rect(ink,dx,y-2,1,3);
      disk('#ffce5e28',dx,y-6,8,8);
      diamond('#fb8930',dx,y-6,4);
      rect('#ffde4f',dx-2,y-9,4,6);
      rect(cream,dx-1,y-7,2,4);
    }
    for(const dx of [-7,6])sprig(dx,-4);
  }
  function accents(){
    const lane=cx-(festival?1.44:1.04)*r;
    const width=min(d*.80,round(lane*.85),round((edge-matBottom)*.85));
    if(width<16)return;
    const side=cx-round(min(lane*.50,cx*.30));
    const scale=width/34;
    const curve=festival?round(min(edge*.33,w*.22)*(1-sqrt(max(0,1-(side/cx)**2)))):0;
    const center=min(edge-curve-6-round(scale*5),round(cy+width*.48));
    const table=c,sprite=document.createElement('canvas');
    sprite.width=40;sprite.height=46;
    c=sprite.getContext('2d');
    c.translate(20,39);
    for(const sign of [-1,1]){
      c.clearRect(-20,-39,40,46);
      c.save();
      c.scale(-sign,1);
      if(xmas)candles();
      else if(festival&&sign<0)steamer();
      else if(!festival&&sign>0)peonies();
      else teapot();
      c.restore();
      const half=round(20*scale);
      table.drawImage(sprite,cx+side*sign-half,center-round(39*scale),2*half,round(46*scale));
    }
    c=table;
    if(!xmas&&edge-cy-ry>(festival?32:22)){
      const y=round((edge+cy+ry*(festival?1.38:1))/2);
      // Gilt fan inlay facing the near side.
      for(const sign of [-1,1]){
        for(let j=0;j<5;j++){
          const n=6+j*3;
          rect(gold,cx+sign*n,y-5+j,1,8-j);
          rect('#df8331',cx+sign*(n+1),y-4+j,1,6-j);
        }
        rect(gold,cx+(sign>0?20:-33),y,13);diamond(gold,cx+sign*35,y,1);
      }
      diamond(gold,cx,y-2,4);diamond(festival?'#dc3c29':pine,cx,y-2,2);
      rect(gold,cx-6,y+4,13);
    }
  }
  function platter(){
    if(festival){
      const a=min(round(r*1.44),round(cx*.88)),b=round(ry*1.4);
      disk('#690f29',cx,cy+6,a+1,b);
      disk(ink,cx,cy+3,a,b);
      disk('#ab6525',cx,cy+2,a-1,b);
      disk(gold,cx,cy,a,b);
      disk('#701536',cx,cy,a-1,b-1);
      disk('#e38b26',cx,cy,a-3,b-3);
      disk('#9d1e35',cx,cy,a-5,b-4);
      for(let i=0;i<32;i++){
        const t=PI*i/16;
        diamond('#ffbb47',cx+cos(t)*(a-4),cy+sin(t)*(b-3),1);
      }
    }
    disk('#300d2166',cx+1,cy+5,r+3,ry+1);
    disk(ink,cx,cy+3,r+1,ry);
    disk('#6d859f',cx,cy+2,r,ry);
    disk('#a6c7d7',cx,cy+1,r,ry);
    disk(cream,cx,cy,r,ry);
    disk(gold,cx,cy,r-2,ry-1);
    disk(palette.rim,cx,cy,r-4,ry-2);
    disk(cream,cx,cy,r-7,ry-4);
    disk('#9fbcd5',cx,cy,r-9,ry-5);
    disk('#e0e2dc',cx,cy+1,r-10,ry-6);
    disk('#fff9df',cx,cy+2,r-11,ry-7);
    for(let i=0;i<24;i++){
      const t=i*PI/12;
      rect(i%2?cream:gold,cx+cos(t)*(r-5)-1,cy+sin(t)*(ry-3),2,1);
    }
    gleam(cx-r*.79,cy-ry*.55);
  }
  if(xmas)plaid();else wood();
  rect(ink,0,0,w,2);
  rect(festival?gold:'#dd9960',0,2,w,2);
  front();
  for(const seat of seats)setting(seat);
  accents();
  platter();
  return canvas;
}
