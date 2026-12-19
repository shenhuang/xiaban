// A shared sprite for both passes. Paint each phase only on first use, so even
// a high-DPI screen needs at most twelve small canvases and no extra download.
const frames=[];
// Keep the hooves, runners and snow trail on their original ground line.
const w=190,headroom=32,h=62+headroom;
const ink='#251634', gold='#ffbb30', light='#fff8ae', fur='#fffcf0', blue='#badaff';
const red='#f22a42', dark='#ac1742', pine='#006166', mint='#15d5a1';

function frame(index) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');
  c.translate(0,headroom);
  c.lineCap=c.lineJoin='round';
  const phase=index*Math.PI/6;
  function path(...p) {
    c.beginPath();
    for (let i=0;i<p.length;i+=2) c.lineTo(p[i],p[i+1]);
  }
  function line(color,size,...p) {
    path(...p);
    c.strokeStyle=color;c.lineWidth=size;c.stroke();
  }
  function fill(color,outline) {
    c.fillStyle=color;c.fill();
    if (outline) {c.strokeStyle=outline;c.lineWidth=1.6;c.stroke();}
  }
  function shape(color,outline,...p) {
    path(...p);c.closePath();fill(color,outline);
  }
  function oval(color,x,y,a,b=a,outline) {
    c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);fill(color,outline);
  }
  function rein(x,y,end,depth,endY) {
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+end)/2,depth,end,endY);
    c.lineWidth=3;c.strokeStyle='#562839';c.stroke();
    c.lineWidth=1.4;c.strokeStyle=gold;c.stroke();
  }

  function deer(dx,t,leader) {
    c.save();c.translate(dx,0);
    const coat=leader?'#d87932':'#ac572d', shade='#883638', tan='#ffc066';
    const lift=Math.max(0,Math.cos(t))*3.5;
    // Stagger the far and near hooves. On the forward stroke, tuck the
    // knees, then extend the legs and push back along the road.
    function leg(front,far) {
      const a=t+(front?0:Math.PI)+(far?1.2:0);
      const swing=Math.cos(a),knee=Math.max(0,Math.sin(a));
      const hip=front?24:41;
      const foot=hip+(front?-3:1)-(front?9:7)*swing;
      const bottom=55-7*knee-lift;
      const bend=hip+(front?-1:1)-5*swing+(front?-3:3)*knee;
      const joint=46-3*knee-lift;
      line(ink,5.3,hip,39-lift,bend,joint,foot,bottom);
      line(far?shade:coat,3,hip,39-lift,bend,joint,foot,bottom);
      line(ink,3.7,foot,bottom,foot-2,bottom+1);
      line('#a37258',1.3,foot-.2,bottom-.5,foot-2,bottom+.5);
    }
    leg(false,true);leg(true,true);
    c.save();c.translate(0,-lift);
    shape(fur,ink,41,35,49,28,50,33,48,37,43,39);
    // Chest and saddle.
    shape(coat,ink,15,28,24,24,28,31,40,30,45,33,47,39,43,43,36,42,
      29,42,24,44,19,42,17,37);
    shape('#ffe5af',null,16,29,22,28,25,38,24,42,20,41,18,37);
    line(tan,2,29,32,39,31.5,42,33);
    for (const [x,y] of [[34,35],[38,37],[42,35]]) oval(light,x,y,1.2);
    c.restore();
    leg(false,false);leg(true,false);
    c.translate(0,-lift);
    line('#8a1c36',5,17,33,25,29);
    line(red,2.2,17,32,24,28.5);
    oval(gold,18,35,2.8,2.8,ink);
    oval(light,17,34,1.3);
    // A small nod offsets the gallop. The branched antlers read in silhouette.
    c.translate(0,Math.sin(t)*1.35);
    for (const points of [[13,19,10,14,10,8],[10,14,5,11,4,7],
      [17,20,21,14,22,7],[21,14,27,12,29,8],[21,14,17,11,17,7]]) {
      line('#693638',4.7,...points);
      line(gold,2.8,...points);
      oval(light,points[points.length-2],points[points.length-1],1.4);
    }
    shape(coat,ink,19,19,29,16,27,21,21,24);
    line(tan,2,22,20,26,19);
    oval(coat,15,23,8.4,8,ink);
    shape('#ffebc2',null,6,25,13,26,19,29,16,31,7,31,4,29);
    line(ink,1.6,4,29,7,32,14,32,19,29);
    oval(fur,13.4,22,3.2,3.7);
    oval(ink,12.8,22.4,2.2,2.9);
    oval(fur,12.2,21.3,.9);
    oval('#fe8976',18,26,2,1.5);
    line(ink,1.3,9,29,12,29,14,28);
    oval(leader?red:ink,5,26,4.2,3.6,ink);
    oval(fur,4,24.8,1.3,.9);
    c.restore();
  }

  function gift(x,y,color,ribbon) {
    c.save();c.translate(x,y);
    shape(color,ink,-7,0,7,0,7,15,-7,15);
    line(ink,2,-7,4,7,4);
    line(ribbon,3,0,0,0,15);
    line(ribbon,2.5,-7,2,7,2);
    line(ribbon,2,0,0,-4,-4,-5,-1,0,0,3,-4,5,-2,0,0);
    c.restore();
  }
  // Gilded runners, backrest and presents.
  line(ink,6,120,47,126,56,163,56,169,47);
  line(gold,3,120,47,126,56,163,56,169,47);
  line(ink,6,112,49,109,47,105,49,106,54,111,57,181,57);
  line(gold,3,112,49,109,47,105,49,106,54,111,57,181,57);
  line(light,1.4,111,56.5,173,56.5);
  shape(dark,ink,114,39,176,26,183,40,171,48,122,47);
  gift(164,21,mint,light);
  gift(177,24,'#ac5bf2',gold);
  gift(158,29,red,light);

  const bob=Math.sin(phase)*.9;
  rein(70,33,112,54,22+bob);
  c.save();c.translate(0,bob);
  // The raised arm swings at the elbow, clear of the hat and the gifts.
  line(ink,16,149,8,165,10);
  line(dark,13,149,8,165,10);
  c.save();c.translate(165,10);c.rotate(.42+.34*Math.sin(phase));
  line(ink,15,0,0,0,-12);
  line(red,12,0,0,0,-12);
  oval(pine,0,-20,6.3,8,ink);
  oval(mint,-1,-22,4.2,5);
  oval(pine,-5,-19,3.8,3.2,ink);
  line(mint,3,-5,-19,-7,-20);
  line(ink,8,-5,-12,5,-12);
  line(fur,5,-5,-12,5,-12);
  c.restore();

  // Broad red coat with a rounded belly and a low, curved belt.
  oval(dark,138,21,24,25,ink);
  oval(red,135,19,20,22);
  line('#ff755e',2.5,147,7,151,11,153,16);
  line(blue,6,131,8,127,17,126,29,128,39);
  line(fur,4,130,8,126,17,125,29,127,39);
  for (const y of [14,20]) {
    oval(gold,134,y,2.3,2.3,ink);
    oval(light,133.5,y-.6,1);
  }
  shape(ink,null,114,23,127,26,144,25,162,20,161,27,145,32,128,33,116,30);
  shape(gold,ink,120,23,134,24,134,35,120,34);
  shape(ink,null,123,26,131,27,131,32,123,31);
  line(light,1.5,121.5,24,132,25);
  line(gold,1.6,121,28.5,126,29);
  line(ink,7,120,36,133,40,148,39,157,35);
  line(fur,5,120,36,133,40,148,39,157,35);

  // A bent sleeve and a mitten holding the reins.
  line(ink,14,122,8,113,13,112,18);
  line(red,11,122,8,113,13,112,18);
  line(ink,7,107,14,117,17);
  line(fur,5,107,14,117,17);
  oval(pine,111,22,7,6,ink);
  oval(mint,109,20,4,2.6);
  line(mint,3,115,21,113,23);

  c.translate(0,-29);
  // Face, hat and beard.
  oval(fur,136,23,15,14,ink);
  oval('#ffbf8b',133,20,11.5,8.5);
  shape(red,ink,122,14,126,8,133,4,142,3,150,5,156,13,146,10,146,17);
  line('#ff7860',2,126,11,133,6,140,5);
  oval(fur,155,13+Math.cos(phase),4.5,4.5,ink);
  line(ink,7,123,14,135,13,146,15);
  line(fur,5,123,14,135,13,146,15);
  for (const eye of [127,138]) {
    line(ink,2.3,eye-2,21,eye,19,eye+2,20);
    oval('#ff8973',eye+1,23,2.8,1.6);
  }
  shape(blue,ink,121,23,130,26,144,23,148,19,147,29,142,36,135,40,131,39,125,36,121,29);
  shape(fur,null,122,24,136,24,146,22,144,29,140,35,132,38,125,34,122,29);
  shape('#74203e',null,126,27,132,28,138,26,135,32,132,33,129,32);
  oval('#ff6370',132,31,2.6,1.3);
  line(blue,1.8,124,27,128,28,132,26,136,28,142,26);
  oval('#fb705f',131,23,3.7,2.8);
  oval('#ffcd87',130,22,1.7,.8);
  c.restore();
  // Low near rail leaves the whole buckle visible when Santa bobs.
  shape(red,ink,109,34,124,43,150,43,173,36,183,28,180,41,174,48,
    166,51,124,51,116,47,113,39);
  shape(dark,null,120,44,152,44,178,36,172,45,163,49,124,49);
  line(gold,3.5,109,34,124,43,150,43,173,36,183,28);
  line(light,1.4,109,33,124,42,150,42,173,35,183,27);
  oval(gold,109,34,3.2);oval(gold,183,28,3.2);
  line(gold,2,121,48,129,50,164,50,173,47);
  shape(light,null,160,37,162,42,167,43,162,45,160,49,158,45,153,43,158,42);
  for (const x of [132,143,171]) oval(gold,x,x===171?41:46,1.6);

  rein(18,34,70,47,36);
  deer(0,phase,true);
  deer(52,phase+Math.PI*.8,false);
  return canvas;
}

// Both layers use one run clock. Leave a full gap after each exit, including
// the gap from the end of the street pass to the next flight.
const skyDuration=5.5, streetDuration=5, gap=6;
const streetOffset=skyDuration+gap;
export const sleighPeriod=streetOffset+streetDuration+gap;

export function sleighPass(ctx,width,floor,time,sky,reduced) {
  const phase=(time-.25)%sleighPeriod;
  const age=sky ? phase : phase-streetOffset;
  const duration=sky ? skyDuration : streetDuration;
  if (age<0 || age>=duration) return;
  const street=ctx.canvas.clientHeight-floor;
  const scale=sky?Math.min(width*.32/w,floor*.11/h):Math.min(width*.85/w,street*.84/h);
  const u=age/duration;
  const x=(sky?u:1-u)*(width+w*scale)-w*scale/2;
  // Leave a gap below the score even on a 320px-tall landscape phone.
  const rise=reduced?0:floor*.024;
  const skyLine=Math.max(floor*.27,Math.min(floor*.33,62+rise+h*scale/2));
  const y=sky ? skyLine+rise*Math.cos(u*Math.PI*2) : floor+street*.89-(headroom+57)*scale;
  const index=Math.floor(age*(reduced?8:19))%12;
  const sprite=frames[index]??=frame(index);
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(sky?-scale:scale,scale);
  ctx.translate(-w/2,headroom-(sky?h/2:0));
  if (!sky) {
    ctx.fillStyle='#100b28ad';
    ctx.fillRect(99,56,84,5);
    ctx.fillRect(13,57,33,3);
    ctx.fillRect(65,57,33,3);
  }
  if (!reduced) {
    for (let i=0;i<13;i++) {
      const a=(age*1.6+i*.383)%1;
      const dx=166+a*(sky?73:43);
      const dy=sky?45+a*(4+21*Math.sin(i*17)):56-a*(2+i%5*3);
      ctx.globalAlpha=(1-a)*Math.min(1,(duration-age)*4);
      ctx.fillStyle=sky?(i%2?light:gold):blue;
      ctx.fillRect(dx-1,dy-3,2,6);
      ctx.fillRect(dx-3,dy-1,6,2);
    }
    ctx.globalAlpha=1;
  }
  ctx.imageSmoothingEnabled=scale<1;
  ctx.drawImage(sprite,0,-headroom);
  ctx.restore();
}
