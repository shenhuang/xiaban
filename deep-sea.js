import {drawInk,drawEel,drawOctopus} from './nocturne-art.js?v=night83';
import {inkSeconds,peekTime,contactTime,tailTime,sprayTravel} from './tide.js?v=night74';

export function drawDive(c,art,s,width,height,heroX,floorY,unit,t,reduce) {
  const a=s.sea;
  if (!a?.wet || s.scene!=='beach') return;
  const y=air=>Math.round(floorY-unit*(air?1.79:.46));
  if (a.spray) {
    const {air,at,from}=a.spray,age=a.clock-at,travel=age/sprayTravel;
    const x=heroX+unit*from;
    // A short squeeze, then a jet all the way offscreen. The ink keeps
    // moving independently, so the player can still dodge after it leaves.
    const jet=Math.max(0,(age-.075)/.145);
    if (jet<1) {
      const out=jet*(1.45-.45*jet);
      drawOctopus(c,art,x+out*(width+unit*.5-x),y(air)-out*unit*.18,
        unit*.79,age,jet?'escape':'spray');
    }
    if (travel<1.4) {
      const head=x-travel*unit*from;
      for(let i=0;i<9;i++) {
        const u=Math.max(0,travel-i*.043);
        c.fillStyle=i%2?'#34134dd9':'#130e29df';
        c.beginPath();
        c.arc(Math.min(x,head+i*.043*unit*from),y(air)+unit*.066*Math.sin(i*4+u*6),unit*(.16-.013*i),0,Math.PI*2);
        c.fill();
      }
    }
  }
  if (!a.eel) return;
  const {air,at}=a.eel,age=a.clock-at,peek=age<peekTime;
  const left=width-unit*.88, length=width*.96+unit*1.3;
  const hitX=heroX+unit*.24;
  const x=peek ? width-Math.min(1,age/.14)*unit*.88 :
    age<contactTime ? left+(hitX-left)*(age-peekTime)/(contactTime-peekTime) :
      hitX-(age-contactTime)/(tailTime-contactTime)*(length+.47*unit);
  if (peek) {
    c.save();
    const cy=y(air),alpha=reduce?.2:.19+.075*Math.sin(age*17);
    c.fillStyle='rgba(255,78,73,'+alpha+')';
    c.fillRect(0,cy-unit*.51,width,unit*1.02);
    c.fillStyle='#ffbf84';c.globalAlpha=.88;
    for(let i=0;i<22;i++)for(const side of [-1,1])
      c.fillRect(width*(i-(reduce?0:age*2%1))*.05,cy+side*unit*.51,width*.027,Math.max(2,unit*.024));
    c.restore();
  }
  drawEel(c,x,y(air),unit,t,length,peek);
}

// A hit is on the lens, above the HUD and both lanes, even on a return leg.
// Separate it from world shake. Leave touch controls and pause dialogs usable.
let screen;
export function inkScreen(game,a,width,height) {
  if (a?.inkAt==null) {
    if (screen && !screen.canvas.hidden) screen.canvas.hidden=true;
    return;
  }
  if (!screen) {
    const canvas=document.createElement('canvas');
    canvas.id='inkScreen';
    canvas.setAttribute('aria-hidden','true');
    game.append(canvas);
    screen=canvas.getContext('2d');
  }
  const canvas=screen.canvas;
  if (canvas.width!==width || canvas.height!==height) {
    canvas.width=width;
    canvas.height=height;
  } else screen.clearRect(0,0,width,height);
  canvas.hidden=false;
  drawInk(screen,width,height,(a.clock-a.inkAt)/inkSeconds);
}
