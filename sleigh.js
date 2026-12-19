// A shared sprite for both passes. Paint each phase only on first use, so even
// a high-DPI screen needs at most twelve small canvases and no extra download.
const frames=[];
const w=190,h=62;
const ink='#251634', gold='#ffbb30', light='#fff8ae', fur='#fffcf0', blue='#badaff';
const red='#f22a42', dark='#ac1742', pine='#006166', mint='#15d5a1';

function frame(index) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');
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
  function rein(x,y,end,depth) {
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+end)/2,depth,end,36);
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
  // Gilded runners with a curled front, toys and a waving passenger.
  line(ink,6,120,47,126,56,163,56,169,47);
  line(gold,3,120,47,126,56,163,56,169,47);
  line(ink,6,112,49,109,47,105,49,106,54,111,57,181,57);
  line(gold,3,112,49,109,47,105,49,106,54,111,57,181,57);
  line(light,1.4,111,56.5,173,56.5);
  shape(dark,ink,114,39,176,29,183,40,171,48,122,47);
  gift(162,19,mint,light);
  gift(177,24,'#ac5bf2',gold);
  gift(154,29,red,light);
  c.save();c.translate(0,Math.sin(phase)*.9);
  oval(red,138,37,16,14,ink);
  // Mitten, cuff and sleeve.
  const wave=Math.sin(phase)*3;
  line(ink,12,130,34,119,32,114+wave,21);
  line(red,9,130,34,119,32,114+wave,21);
  oval(pine,112+wave,17,5.2,6.4,ink);
  oval(mint,111+wave,15,2.7,3.6);
  oval(pine,117+wave,17,2.3,3);
  line(fur,5,110+wave,24,118+wave,21);
  // Face, hat and beard.
  oval(fur,136,23,15,14,ink);
  oval('#ffbf8b',133,20,11.5,8.5);
  shape(red,ink,122,14,126,8,133,4,142,3,150,5,156,13,146,10,146,17);
  line('#ff7860',2,126,11,133,6,140,5);
  oval(fur,155,13,4.4,4.4,ink);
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
  // Curved red body with an enamel panel and star.
  shape(red,ink,109,32,124,39,153,39,173,34,183,28,180,41,174,48,
    166,51,124,51,116,47,113,38);
  shape(dark,null,120,41,155,41,178,35,172,45,163,49,124,49);
  line(gold,3.5,109,32,124,39,153,39,173,34,183,28);
  line(light,1.4,109,31,124,38,153,38,173,33,183,27);
  oval(gold,109,32,3.2);oval(gold,183,28,3.2);
  line(gold,2,121,48,129,50,164,50,173,47);
  shape(light,null,147,38,149,43,154,44,149,46,147,50,145,46,140,44,145,43);
  for (const x of [133,161,170]) oval(gold,x,x===170?41:44,1.8);

  rein(18,34,70,47);
  deer(0,phase,true);
  rein(70,33,122,49);
  deer(52,phase+Math.PI*.8,false);
  oval(pine,122,36,5,4,ink);
  line(mint,2.3,119,35,123,34);
  return canvas;
}

// The distant team flies left to right. The close pass goes back along the
// asphalt below the playing surface, in the direction of the normal traffic.
export function sleighPass(ctx,width,floor,age,sky,reduced) {
  const duration=sky?5.5:5;
  if (age<0 || age>=duration) return;
  const street=ctx.canvas.clientHeight-floor;
  const scale=sky?Math.min(width*.32/w,floor*.076/h):Math.min(width*.81/w,street*.67/h);
  const u=age/duration;
  const x=(sky?u:1-u)*(width+w*scale)-w*scale/2;
  // Leave a gap below the score even on a 320px-tall landscape phone.
  const rise=reduced?0:floor*.024;
  const skyLine=Math.max(floor*.27,Math.min(floor*.33,62+rise+h*scale/2));
  const y=sky ? skyLine+rise*Math.cos(u*Math.PI*2) : floor+street*.86-57*scale;
  const index=Math.floor(age*(reduced?8:19))%12;
  const sprite=frames[index]??=frame(index);
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(sky?-scale:scale,scale);
  ctx.translate(-w/2,sky?-h/2:0);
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
  ctx.drawImage(sprite,0,0);
  ctx.restore();
}
