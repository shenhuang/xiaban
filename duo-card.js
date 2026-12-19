// Keep the two walkers in view throughout. Only the riverfront moves past them.
export function drawDuoCard(canvas,art,city,t) {
  const c=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  const round=Math.round;
  c.save();
  c.imageSmoothingEnabled=false;
  const scale=Math.min((w-8)/348,(h-22)/176);
  const floor=h-8, back=floor-Math.max(4,round((.74-scale)*46));
  const x=round(w/2-186*scale), buddy=round(w/2-9*scale);
  const stride=t*8, step=Math.floor(stride)%8;
  const travel=Math.floor(stride*23*scale);

  // The sky, railing and paving move at different speeds. A late panorama
  // leaves the foreground and both characters available immediately.
  const path=back-21;
  c.fillStyle='#233575';
  c.fillRect(0,0,w,h);
  if (city) {
    const span=round(city.width*path/city.height);
    for(let left=-Math.floor(t*6)%span;left<w;left+=span)
      c.drawImage(city,left,0,span,path);
    c.fillStyle='#14154465';
    c.fillRect(0,0,w,path);
  }
  const rect=(color,x,y,width,height)=>{
    c.fillStyle=color;c.fillRect(x,y,width,height);
  };
  rect('#594b79',0,path,w,h-path);
  rect('#8e7195',0,path+5,w,2);
  for(let x=-travel%76;x<w+18;x+=76) {
    c.beginPath();c.moveTo(x,path);c.lineTo(x-18,h);
    c.strokeStyle='#352d5d';c.lineWidth=2;c.stroke();
  }
  for(let x=-Math.floor(travel*.7)%56;x<w;x+=56) {
    rect('#14143b',x,path-20,6,21);
    rect('#7189cb',x+1,path-19,2,18);
  }
  rect('#161238',0,path-20,w,5);
  rect('#93acfb',0,path-20,w,2);
  rect('#272449',0,path-1,w,4);

  // Ground each stride and attach the lead to the ring on the moving hand.
  const y=back-round([171,169,171,163][step%4]*scale);
  const by=floor-round((step%4===3?173:175)*scale);
  const width=round(192*scale),height=round(176*scale);
  for(const [left,base] of [[x,back],[buddy,floor]]) {
    c.fillStyle='#171339aa';
    c.beginPath();c.ellipse(left+width/2,base,60*scale,5*scale,0,0,Math.PI*2);c.fill();
  }
  c.drawImage(art['home-duo'],step*192,0,192,176,x,y,width,height);
  const ringX=x+[169,171,173,171,169,167,165,167][step]*scale;
  const ringY=y+[112,116,112,108][step%4]*scale;
  c.drawImage(art['duo-buddy'],step*192,0,192,176,buddy,by,width,height);
  const collarX=buddy+99*scale;
  const collarY=by+[96,98,100,98,96,94,92,94][step]*scale;
  c.beginPath();
  c.moveTo(ringX,ringY);
  c.quadraticCurveTo((ringX+collarX)/2,ringY+(24+5*Math.sin(stride*Math.PI/2))*scale,
    collarX,collarY);
  c.lineCap='round';
  c.lineWidth=10*scale;c.strokeStyle='#271534';c.stroke();
  c.lineWidth=5*scale;c.strokeStyle='#ffd06c';c.stroke();
  c.restore();
}
