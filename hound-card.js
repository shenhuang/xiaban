// Crop one pose from the gameplay sheet. The shared card frame, check
// and name are outside this canvas, including on very narrow phones.
export function drawHoundCard(canvas,sheet,t) {
  const h=152,w=canvas.clientHeight?Math.max(1,Math.round(h*canvas.clientWidth/canvas.clientHeight)):192;
  if (canvas.width!==w || canvas.height!==h) {
    canvas.width=w;
    canvas.height=h;
  }
  const c=canvas.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.clearRect(0,0,w,h);
  function box(x,y,width,height,ink) {
    c.fillStyle=ink;
    c.fillRect(Math.round(x),Math.round(y),Math.round(width),height);
  }
  if (!sheet) {
    // Still show a selectable paw if the dog sheet needs a retry at Start.
    const x=w/2;
    for (const [a,b] of [[-36,56],[-13,34],[13,34],[36,56],[0,84],[-18,96],[18,96]]) {
      const r=b<70?9:17;
      box(x+a-r,b-r,2*r,2*r,'#211534');
      box(x+a-r+3,b-r+3,2*r-6,2*r-6,'#ffdc64');
    }
    return;
  }
  const leap=Math.max(0,Math.sin(t*3.5+1.3))**4;
  const k=Math.min(1.76,w/125),x=(w-116*k)/2+w*(leap-.5)*.068;
  const y=h-76*k-9-leap*(h-76*k-14)*.71;
  for (let i=0;i<8;i++) {
    const u=(i*.618+t*1.7)%1;
    box(w-u*(w+38),26+i*14,32,3,i%2?'#fff3a3':'#ff8679');
  }
  box(w*.2,h-11,w*.6,6,'#351949aa');
  box(w*.28,h-5,w*.44,3,'#35194988');
  const stride=Math.floor(21*t)%12;
  c.drawImage(sheet,116*stride,76*Math.round(4*leap),116,76,
    Math.round(x),Math.round(y),Math.round(116*k),Math.round(76*k));
}
