// Trail only the current sprite. A turn, landing or costume change updates
// both copies at once, without duplicating the scenery, spray or particles.
export function drawTrail(c,unit,image,sx,sy,sw,sh,x,y,w,h) {
  const alpha=c.globalAlpha;
  c.globalAlpha=alpha*.18;
  c.drawImage(image,sx,sy,sw,sh,x-Math.round(.38*unit),y,w,h);
  c.globalAlpha=alpha*.33;
  c.drawImage(image,sx,sy,sw,sh,x-Math.round(.19*unit),y,w,h);
  c.globalAlpha=alpha;
}
