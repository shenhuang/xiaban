// The restaurant is painted once per layout, behind the seated diners.
// All trim, window views and lights share the backdrop's coarse pixel grid.
export function restaurant(c,w,h,season){
  c.save();
  const {cos,sin,round,max,min,sqrt,abs,PI}=Math;
  const u=max(.65,min(w/194,h/142)),wide=w>h*2.43;
  const ink='#20172f',ivory='#fff6cb',brass='#cc7739',gold='#ffc75c';
  let seed=58;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  function box(color,x,y,a=1,b=1){
    c.fillStyle=color;
    c.fillRect(round(x),round(y),max(1,round(a)),max(1,round(b)));
  }
  function line(color,x,y,a,b,t=1){
    const n=max(1,round(max(abs(a-x),abs(b-y))));
    for(let i=0;i<=n;i++)box(color,x+(a-x)*i/n,y+(b-y)*i/n,t,t);
  }
  function oval(color,x,y,a,b=a){
    const r=round(b);
    for(let j=-r;j<=r;j++){
      const k=round(a*sqrt(1-(j/(r+.32))**2));
      box(color,x-k,y+j,k*2+1);
    }
  }
  function gradient(y,end,...colors){
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function glow(color,x,y,r){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    box(g,x-r,y-r,2*r,2*r);
  }
  function star(x,y,r=2,color=ivory){
    box(color,x-r,y,2*r+1);box(color,x,y-r,1,2*r+1);box('#ffffff',x,y);
  }
  function lights(){
    for(let i=0;i<w*h/535;i++){
      const x=random()*w,y=random()*h*.54;
      if(i%12===0)star(x,y,1);else box(i%2?'#fbe0bc':'#99c8ff',x,y);
    }
  }
  function sky(){
    const water=round(h*.54);
    box(gradient(0,water,'#161d50','#403d92','#b56bbb','#feab72'),0,0,w,h);
    lights();
    for(let i=0;i<20;i++){
      const x=random()*w,y=random()*h*.25+h*.15;
      box('#ffc5d02f',x,y,random()*13+8);
      box('#f793ed24',x+4,y-1,9);
    }
    // Distant high-rises seen through the wide central window.
    for(let i=0;i<2;i++){
      for(let x=-2;x<w;){
        const a=5+round(random()*10*u),r=round(water*(.14+random()*.24-i*.09));
        const y=water-r;
        box(i?'#29235a':'#53418b',x,y,a,r);
        box(i?'#ed83a4':'#8d6fbd',x,y,a);
        box('#28224c',x+1,y-2,2,2);
        for(let j=1;j<a-1;j+=3)for(let k=y+2;k<water;k+=3)
          if(random()<.46)box(j%2?'#eba99b':'#84bde0',x+j,k,2);
        x+=a+1;
      }
    }
    // Shanghai World Financial Center and the twisting tower next to it.
    const X=round(w*.64),Y=round(h*.23),A=round(15*u);
    for(let i=0;i<water-Y;i++){
      const side=round(A*(.65+i*.014));
      box('#2b3769',X-side/2,Y+i,side);
      box('#52bbec',X-side/2,Y+i);
      box('#ed99d5',X+side/2-1,Y+i);
      if(i>=2&&i<8*u)box('#976db7',X-A*.18,Y+i,A*.39);
      if(i>=8*u&&i%3===0)box('#4b68a0',X-side/2+2,Y+i,side-4);
    }
    const peak=round(h*.159);
    for(let i=0;i<water-peak;i++){
      const t=i/(water-peak),x=round(w*.554+u*(2*t-2*sin(t*5))),a=round(u*(6+11*t));
      box('#302d67',x-a/2,peak+i,a);
      box('#5852a1',x-a/2+1,peak+i,a*(.25+.37*t));
      box('#747de2',x-a/2,peak+i,2);
      box('#fc99dc',x+a/2,peak+i);
      if(i%3===0)box('#44e3ec',x-a/2,peak+i,a);
    }
    // Oriental Pearl mast, two observation decks and the splayed supports.
    const x=round(w*(wide?.49:.423)),ball=round(h*.29),foot=round(h*.446),mast=round(h*.11);
    box('#301e49',x-1,mast,3,water-mast);box('#f69bbe',x,mast,1,water-mast);
    for(let j=ball+7;j<foot-7;j+=5)box('#9b3178',x-3,j,7);
    for(const dir of [-1,1]){
      line('#322451',x-1,foot,x+dir*u*13,water,3);
      line('#ffa5ba',x,foot,x+dir*u*13,water);
      box('#a25596',x+dir*3,ball,1,foot-ball);
    }
    for(const [y,r] of [[round(h*.194),2.5*u],[ball,6.3*u],[foot,9*u]]){
      oval('#341d51',x,y,r+1);oval('#c32f73',x,y,r);
      oval('#fd6087',x-1,y-1,r*.75);
      box('#792459',x-r,y+1,r*2);
      box('#ffd0b6',x-r+1,y-1,r*2-1);
      box('#fffaba',x-r*.4,y-r*.65,2,2);
      box('#352452',x-r*.63,y+r,r*1.4);
    }
    star(x,mast,1,'#ff8c85');
    glow('#ff669644',x,ball,12*u);
    // Gold domes and warm stone fronts on the near bank.
    for(const side of [1,-1]){
      const base=round(w*(.5+side*(wide?.305:.31))),r=round(8*u),top=round(water-h*.108);
      oval('#ef9648',base,top,r,r);oval('#ffcf73',base-r*.3,top,r*.55,r*.78);
      box('#491f42',base-r-3,top,r*2+7,water-top);box('#f4ae60',base-r-2,top,r*2+5,2);
      box('#e99c52',base,top-r-4,1,5);
      for(let j=4;j<water-top-1;j+=6){
        box('#a3544d',base-r-2,top+j+4,r*2+6);
        for(let k=1-r;k<r;k+=4)box('#ffc66b',base+k,top+j,2,3);
      }
    }
    // The river and streaks of neon reflected in the ripples.
    box(gradient(water,h*.82,'#372968','#5960ac','#154466'),0,water,w,h-water);
    box('#ffb586',0,water,w);
    for(let i=0;i<w;i++){
      const x=random()*w;
      box(['#ef83a299','#7aaad799','#ffc27796'][i%3],x,water+random()**2*h*.22,random()*7+1);
    }
    const boatX=round(w*.57),boatY=round(h*.634);
    box('#2d2349',boatX-9,boatY,18,2);box('#f98d56',boatX-10,boatY-1,21);
    box(ink,boatX-6,boatY-5,13,4);box('#fc9172',boatX-3,boatY-7,7,2);
    for(let i=-5;i<6;i+=3)box(ivory,boatX+i,boatY-4,2,2);
  }
  function shanghai(){
    sky();
    const post='#0f2632',teal='#185055',sun='#ffcc6b';
    const y=round(h*.745),p=round(w*(wide?.29:.245));
    // Stepped fanlight, brass pilasters, a pair of fluted glass pendants.
    for(let x=0;x<w;x++){
      const d=abs(x-w/2)/(w/2-p);
      const a=d<1?h*(.055+.18*(1-sqrt(1-d*d))):h*.12;
      box(post,x,0,1,a+3);box(teal,x,0,1,a);box(brass,x,a);box(sun,x,a+1);
    }
    for(let i=0;i<2;i++){
      const mirror=i===1;
      c.save();
      if(mirror){c.translate(w,0);c.scale(-1,1)}
      for(const x of [p*.53,p]){
        box(post,x-3,0,7,y);box(teal,x-2,0,4,y);box(brass,x+1,0,1,y);
        box(sun,x-2,0,1,y);
        for(const j of [h*.10,y-6]){box(post,x-5,j,11,5);box(sun,x-4,j+1,9);box(brass,x-4,j+3,9)}
      }
      // Folded velvet drapes at both sides of the window.
      for(let j=0;j<=y;j++){
        const a=round(p*(.24+.48*(1-sin(j*2.44/y))));
        box('#172032',0,j,a+2);box('#164548',0,j,a);box('#25706b',a*.52,j,a*.34);
        box('#11363e',a*.32,j,2);box(brass,a-1,j);
      }
      box('#6d3a32',0,y*.61,p*.32,4);
      box(gold,0,y*.61,p*.33,2);
      box(brass,p*.28,y*.61,1,8);
      oval(gold,p*.28,y*.61+8,2);
      box(gold,p*.28-1,y*.61+10,3,5);
      // Small sunburst in the brasswork on either side of the fanlight.
      for(let k=0;k<=4;k++){
        line(k%2?brass:'#91612d',p+4,h*.104,p+5+w*.032*k,2);
      }
      const x=round(p*.71),a=round(h*(wide?.185:.215)),s=round(u*9);
      box(ink,x-1,0,3,a);box(brass,x,0,1,a);
      glow('#ffac4777',x,a+s,4*s);
      for(let j=0;j<s;j++)box(ink,x-j-2,a+j,2*j+5);
      for(let j=0;j<s;j++)box(brass,x-j,a+j,2*j+1);
      box(ink,x-s-2,a+s,s*2+5,3);
      for(let i=-1;i<=1;i++){
        const height=s*(i?1.2:1.7),X=x+i*s*.70;
        box('#743843',X-s*.34,a+s+2,s*.70,height+1);
        box(gold,X-s*.28,a+s+3,s*.57,height-2);
        box(ivory,X-s*.18,a+s+3,s*.35,height-4);
      }
      box(sun,x-s-1,a+s,s*2+3);
      box('#fff6c053',p+4,h*.18,p*.045,h*.49);
      c.restore();
    }
    box(post,0,y,w,h-y);
    for(let x=0;x<w;x+=14)box(teal,x+2,y,11,h-y);
    box('#652b33',0,y,w,7);box(gold,0,y,w,2);box(brass,0,y+4,w);
    box(ink,0,0,w,4);box(brass,0,2,w,1);
  }

  function lantern(x,y,r){
    x=round(x);y=round(y);r=round(r);
    box('#461329',x-1,0,3,y);
    box('#feb443',x,0,1,y);
    glow('#f94f2b88',x,y,r*2.5);
    oval('#641421',x,y,r+1,r*.88);
    for(const [a,color] of [[1,'#d51d30'],[.82,'#982031'],[.74,'#fb3123'],
      [.46,'#c13025'],[.40,'#ff6830'],[.23,'#ff994b']])oval(color,x,y,r*a,r*.81);
    box('#ffcf59',x-r*.6,y-r*.54,r*.42,2);
    for(const i of [-1,1]){
      const k=y+i*round(r*.79);
      box('#73172b',x-r*.58,k-2,r*1.16,5);
      box('#f39331',x-r*.48,k-1,r*.96,3);box('#ffdd74',x-r*.48,k-1,r*.96);
    }
    const foot=round(y+r*.79+3);
    box('#ffc35a',x,foot,1,r*.79);
    oval('#ffaa39',x,foot+r*.31,r*.19);
    box('#da2829',x-r*.18,foot+r*.53,r*.36,r*.84);
    box('#ffb14b',x-r*.14,foot+r*.52,r*.29,2);
    box('#ff8340',x,foot+r*.6,1,r*.71);
  }
  function fireworks(x,y,a,col){
    glow(col+'32',x,y,a*1.4);
    for(let i=0;i<18;i++){
      const angle=PI*2*i/18,d=i%2?a*.66:a;
      const dx=d*cos(angle),dy=d*sin(angle);
      line(col,x+dx*.37,y+dy*.37,x+dx*.71,y+dy*.71+1);
      box(ivory,x+dx*.81,y+dy*.81+2);
      box(col,x+dx,y+dy+3);
    }
    star(x,y,2,gold);
  }
  function festival(){
    const low=round(h*.70),center=round(w*.5);
    box(gradient(0,low,'#140e44','#5b2469','#f15765','#ff9a4e'),0,0,w,h);
    lights();
    fireworks(w*.36,h*.265,21*u,'#ffbd63');
    fireworks(w*.623,h*.225,15*u,'#ffe896');
    fireworks(w*.68,h*.393,24*u,'#ff8a79');
    // A row of upturned tile roofs, with warm light under the eaves.
    for(let level=0;level<2;level++)for(let i=-1;i<6;i++){
      const x=(i*.21+level*.09)*w,y=(.41+.06*random()+.13*level)*h,a=w*.115;
      box('#50203d',x-a*.77,y+5,a*1.54,low-y);
      box('#3b1c3b',x-a*.77,y+15,a*1.54,3);
      for(let k=-3;k<=3;k++){
        box('#df4731',x+k*a*.19-1,y+6,a*.14,12);
        box('#ff9d4c',x+k*a*.19-1,y+7,a*.12,6);
        box('#ffe569',x+k*a*.19-1,y+9,a*.12,3);
      }
      for(let j=0;j<a;j++)for(const dir of [-1,1]){
        const top=5*abs(j/a)-3*(j/a)**7,drop=3-6*(j/a)**7;
        box('#321b40',x+dir*j,y+top-4,1,6+drop-top);
        box('#f6873e',x+dir*j,y+drop+2);
        if(j%4===0)box('#7c3852',x+dir*j,y+top-4,1,3);
      }
    }
    const wood='#611c28',red='#a72727',dark='#350f26',edge='#dd6335';
    // Round moon window cut into a pierced cinnabar screen.
    const rx=round(w*(wide?.27:.365)),ry=round(h*.425),cy=ry+round(h*.057);
    box(wood,0,0,w,h*.06);
    for(let j=0;j<h;j++){
      const m=(j-cy)/ry;
      const a=abs(m)<1?round(rx*sqrt(1-m*m)):0;
      const x=center-a;
      for(const side of [0,1]){
        box(wood,side?w-x:0,j,x);
        if(a){
          const xx=side?center+a:x-6;
          box(dark,xx,j,6);box(brass,xx+1,j,4);box(gold,xx+2,j,2);
        }
      }
    }
    for(let i=0;i<2;i++){
      c.save();
      if(i===1){c.translate(w,0);c.scale(-1,1)}
      const margin=center-rx-7;
      box(dark,1,0,margin,h);
      for(let y=6;y<h;y+=14){
        for(let x=3;x<margin-6;x+=10){
          box(red,x,y,8,12);box(edge,x,y,8);box(dark,x+2,y+2,4,8);
          box('#96342d',x+3,y+5,2,2);
        }
      }
      // Gilded plum branches crossing the red lacquer.
      const x0=round((w*.5-rx)*.45);
      for(let j=0;j<4;j++){
        const x=x0+j*9*u,y=h*.47-4*j*u;
        line(dark,x,y,x+16*u,y-7*u,2);
        line(brass,x,y,x+16*u,y-7*u);
        line(dark,x+6*u,y-2*u,x+5*u,y-10*u);
        for(let k=0;k<3;k++){
          const px=x+random()*16*u,py=y-random()*10*u;
          oval('#f35750',px,py,2*u);
          box('#ffafa1',px-1,py-1,2);box(gold,px,py);
        }
      }
      for(const x of [2,margin]){
        box(dark,x-1,0,5,h);box(edge,x,0,2,h);
      }
      c.restore();
    }
    box(wood,0,low,w,h-low);box(gold,0,low,w,2);box(dark,0,low+4,w,3);
    for(let i=1;i<w;i+=34){
      box(dark,i,low+8,3,h*.3);box(edge,i,low+8);
      box(red,i+5,low+10,27,h*.3);box(wood,i+7,low+12,23,h*.3);
    }
    box(dark,0,0,w,6);box(red,0,2,w,3);box(gold,0,4,w);
    for(const x of [w*.142,w*.858])lantern(x,h*.22,16*u);
    if(wide)for(const x of [w*.07,w*.93])lantern(x,h*.30,11*u);
    // An upright pixel 福 on a vermilion diamond.
    const x=center,y=round(h*.177),r=round(17*u);
    box(gold,x,0,1,y);
    for(let i=-r;i<=r;i++){
      const a=r-abs(i);
      box(dark,x-a-2,y+i,2*a+5);
      box('#ffab3d',x-a,y+i,2*a+1);
      if(a>=2)box('#ce2725',x-a+2,y+i,2*a-3);
    }
    const fu=[
      '010001111111','001000000000','000000111110','111100100010',
      '001000111110','010000000000','011101111111','110101001001',
      '010001111111','010001001001','010001111111'
    ];
    const px=max(1,round(r/15));
    fu.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(v==='1')box('#ffe579',x+(i-5.5)*px,y+(j-5)*px,px,px);
    }));
    oval(gold,x,y+r+3,2);box(red,x-1,y+r+6,3,6*u);box('#ff954b',x,y+r+6,1,6*u);
  }

  function pine(x,y,a,n,decorated){
    for(let i=0;i<4;i++){
      const b=y+i*n*.19,k=n*.37,d=a*(.5+i*.168);
      for(let j=0;j<k;j++){
        const half=round(j/k*d);
        box(decorated?'#0a323b':'#1a3960',x-half-1,b+j,half*2+3);
        if(j<k-2){
          box(decorated?'#116349':'#2f557e',x-half,b+j,half*2+1);
          box(decorated?'#299a69':'#adcfe9',x-half,b+j,max(1,half*.60));
          if(decorated)box('#154b40',x+half*.52,b+j,max(1,half*.48));
        }
      }
    }
    if(!decorated)return;
    // The tinsel and baubles sit above all the branches.
    for(let i=0;i<4;i++){
      const d=a*(.34+i*.14),b=y+n*(.214+i*.213);
      for(let j=-d;j<d;j++){
        const top=b-(j/d)**2*4;
        box('#845633',x+j,top+1);box(gold,x+j,top);
      }
      for(let j=0;j<3+i;j++){
        const px=x+d*(j/(2+i)-.5)*1.59,py=b+(j%2?-4:4)*u+random()*1.5;
        const tint=['#ed3735','#ffd855','#a1f9ff'][(i+j)%3];
        oval('#143834',px,py,2*u+1);oval(tint,px,py,2*u);
        box(ivory,px-1,py-1);
      }
    }
    glow('#ffcf4eb0',x,y,23*u);
    for(let i=0;i<5;i++){
      const a=PI*2*i/5;
      line('#ffbd47',x-u,y-u,x+sin(a)*8*u-u,y-cos(a)*8*u-u,3*u);
    }
    star(x,y,4*u);
  }
  function christmas(){
    const wood='#543040',dark='#291d36',light='#aa5740';
    box(gradient(0,h*.62,'#13163f','#205798','#b8eff7'),0,0,w,h);
    const sill=round(h*.705),edge=round(w*.60);
    // Snow on the rooftops beyond the casement.
    for(let i=0;i<12;i++)pine(random()*edge,h*(.18+random()*.31),11*u,h*.42,false);
    for(let i=0;i<5;i++){
      const x=round((i+.5)*edge*.2),y=round(h*(.43+random()*.10)),r=round(min(edge*.094,16*u));
      box('#2b3052',x-r*.87,y,r*1.76,sill-y);
      box('#764361',x-r*.8,y,r*.5,sill-y);
      box('#49324c',x+r*.34,y-r*.73,4*u,r*.83);
      for(let j=-r;j<r;j++){
        const yy=y-r*.65+abs(j)*.75;
        box('#314373',x+j,yy,1,y+6-yy);
        box('#b3d5ef',x+j,yy-3,1,4);box('#fff6ef',x+j,yy-3);
      }
      for(const d of [-1,1]){
        box('#ffac54',x+d*r*.39-2,y+5,5,7);box('#ffffad',x+d*r*.39-1,y+6,3,4);
      }
    }
    for(let x=-2;x<edge;x+=14)oval('#acd7f2',x,sill,22*u,10*u+random()*6);
    lights();
    for(let x=0;x<edge;x+=round(edge/3)){
      box(dark,x,0,4,sill);box('#947068',x+1,0,1,sill);
    }
    box(dark,0,h*.291,edge,4);box('#fff7dc',0,h*.291,edge);
    box(wood,0,sill,edge,h-sill);box(light,0,sill,edge,2);
    // Brick chimney breast, soft firelight, stockings on the mantel.
    const X=round((edge+w)/2),A=w-edge;
    box('#60232f',edge,0,A,h);
    for(let y=0;y<h;y+=7){
      for(let x=edge-((y/7)%2)*6;x<w;x+=13){
        const a=max(edge,x);
        box(random()>.48?'#823439':'#99483a',a,y,12-(a-x),6);
        box('#b55835',a,y,12-(a-x));
      }
    }
    const top=h*.36,inside=A*.327;
    box(dark,X-inside,top,inside*2,h-top);
    box('#4f1a29',X-inside+4,top+2,inside*2-8,h-top);
    const base=round(h*.70);
    box(ink,X-inside,base,inside*2,h*.32);
    box(light,X-inside-2,base+4,inside*2+4,5);
    box(wood,X-inside-2,base+9,inside*2+4,h*.3);
    box('#d97d48',X-inside-2,base+5,inside*2+4);
    for(let i=-2;i<=2;i++){
      const x=X+inside*i*.307,t=h*(.10+random()*.087),a=min(inside*.31,t*.42);
      for(let j=0;j<t;j++){
        const f=j/t,dx=x+sin(f*6+i)*a*.25,half=a*sqrt(f);
        box('#d22f1b',dx-half,base-t+j,half*2+1);
        if(f>.21)box('#ff842b',dx-half*.7,base-t+j,half*1.4);
        if(f>.47)box('#ffe686',dx-half*.32,base-t+j,half*.65);
      }
    }
    for(let i=0;i<2;i++){
      const x=X-inside*.88+i*inside*.854;
      box(dark,x,base-3,inside*.86,7);
      box('#a14924',x,base-2,inside*.83,2);
      oval('#692122',x+inside*.77,base,3);
      oval('#ff8634',x+inside*.77,base,2);
    }
    for(let i=0;i<12;i++)box(gold,X+inside*(random()-.5)*1.33,h*(.45+random()*.2));
    glow('#ff67377f',X,h*.64,inside*1.62);
    box(dark,edge-3,top-5,A+4,11);box(light,edge-2,top-4,A+4,6);box(gold,edge-2,top-3,A+4);
    for(let i=0;i<3;i++){
      const x=X+(i-1)*A*.25;
      box('#811a36',x-5,top+1,9,13);
      box('#e73539',x-4,top+1,7,13);box('#ff4846',x-8,top+11,11,5);
      box(ivory,x-6,top+1,11,4);box(ivory,x-8,top+12,3,4);
    }
    for(let i=0;i<24;i++){
      const a=i*PI/12,x=X+cos(a)*h*.085,y=h*.204+sin(a)*h*.085;
      oval(i%2?'#1f6046':'#123f3d',x,y,4*u);
    }
    for(let i=0;i<9;i++){
      const a=i*PI*2/9;
      oval(i%3?gold:'#ff3936',X+cos(a)*h*.085,h*.204+sin(a)*h*.085,1.5*u);
    }
    for(const d of [-1,1])oval('#da2738',X+d*4,h*.28,5*u,3*u);
    oval(gold,X,h*.28,2*u);
    pine(w*(wide?.497:.459),h*.183,min(w*.161,h*.25),h*.76,true);
    // A sagging evergreen garland with coloured bulbs.
    for(let x=0;x<w;x+=2){
      const y=round((4+sin(PI*4*x/w)**2*6)*u);
      box('#15312f',x,0,3,y+2);
      oval(x%4?'#167152':'#294834',x,y-2,3*u,3*u);
      if(x%10===2){
        const col=['#ffe868','#ff6852','#64fbdb'][(x+1)%3];
        box(col,x,y+1,3,3);box(ivory,x,y+1);
        glow(col+'77',x+1,y+2,8*u);
      }
    }
  }
  if(season==='festival')festival();
  else if(season==='christmas')christmas();
  else shanghai();
  c.restore();
}
