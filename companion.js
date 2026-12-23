// The live run and the pause demonstration use the same grip and stride.
export const buddyLead=1.04;
export const buddyDelay=10;

export function drawTetheredBuddy(ctx,art,s,x,y,col,liftStage,unit,pixel,offset=0) {
  const jumping=s.leap>=0;
  const waiting=s.fall && !s.runner.duo;
  const frame=waiting ? 11 : jumping ? col : Math.floor(s.time*12)%8;
  const bx=x+buddyLead*unit+offset;
  const by=y+(s.buddyBite>0 ? -.08*unit*Math.sin(s.buddyBite/.52*Math.PI) : 0);
  const scale=unit/160;
  if (!waiting) {
    const grip=liftStage<0 ? [55,-71+2*[0,2,0,-2,0,2,0,-2,-1,-1,0,0][col]] :
      [[86,-90],[86,-130],[74,-169],[56,-196]][liftStage];
    const tx=bx+(jumping?-24:3)*scale, ty=by-(jumping?77:79)*scale;
    const ax=x+grip[0]*scale, ay=y+grip[1]*scale;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ax,ay);
    ctx.quadraticCurveTo((ax+tx)/2,(ay+ty)/2+unit*(.22+Math.sin(s.time*11)*.038),tx,ty);
    ctx.lineWidth=Math.max(3,scale*7);ctx.strokeStyle='#271534';ctx.stroke();
    ctx.lineWidth=Math.max(1.5,scale*4);ctx.strokeStyle='#e8aa54';ctx.stroke();
    ctx.setLineDash([3*scale,5*scale]);ctx.strokeStyle='#fff1a9';ctx.stroke();
    ctx.restore();
  }
  const spines=s.buddySpikes && s.scene!=='playland';
  ctx.drawImage(art[spines?'duo-urchin':'duo-buddy'],frame*192,!spines && s.buddyCooldown>0 ? 176:0,192,176,
    Math.round(bx-scale*96),Math.round(by-scale*168+pixel*2),Math.round(scale*192),Math.round(scale*176));
}
