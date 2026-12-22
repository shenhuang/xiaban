import {trickTier,isRankUp,grades} from './snowboard.js?v=night92';
import {grabElapsed,impact,focusLight} from './snow-effects.js?v=night95';

// Slanted arcade letters drawn on a ten-by-fourteen grid. Layer the
// outlines before filling the faces so adjacent S's share one shadow.
const letters={
  B:'M0 0H9V1H10V6H9V8H10V13H9V14H0ZM3 3V6H7V3ZM3 8V11H7V8Z',
  A:'M0 14V4H1V2H2V0H8V2H9V4H10V14H7V10H3V14ZM3 7H7V4H6V3H4V4H3Z',
  S:'M1 0H10V3H3V5H4V6H9V7H10V13H9V14H0V11H7V9H6V8H1V7H0V1H1Z'
};
const glyphs={};
function flames(c,width,elapsed,fierce) {
  const n=Math.ceil(width/4);
  for(let i=0;i<n;i++) {
    const x=(i+.5)*width/n;
    const t=elapsed*22+i*4.7;
    const h=(fierce?6:5)+(i%3===0?1:0)+Math.round(1.3*Math.sin(t)+Math.sin(.62*t+1));
    const bend=Math.round(Math.sin(t*.62)*1.4);
    c.fillStyle='#f5980a';c.fillRect(x-2.5,3-h,5,h);
    c.fillRect(x-1.4+bend,1-h,2.8,3);
    c.fillRect(x-.6+bend,-h,1.2,2);
    c.fillStyle='#ffe21f';c.fillRect(x-1.6,4-h,3.2,h);
    c.fillRect(x-.7+bend,2-h,1.4,3);
    c.fillStyle='#fff8af';c.fillRect(x-.7,5-h,1.4,h);
    if (fierce && Math.sin(t)>.35) {
      c.fillStyle='#fff7a2';c.fillRect(x+bend*2,-h-3,1.5,1.5);
    }
  }
}

// The words and the small badge use the same frost, gold and deep purple
// outlines as the track. Each five-bit row is one line of a pixel glyph.
const rows={
  D:[30,17,17,17,17,17,30], P:[30,17,17,30,16,16,16],
  W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
  "'":[4,4,8,0,0,0,0],
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30],
  C:[15,16,16,16,16,16,15], E:[31,16,16,30,16,16,31],
  G:[15,16,16,23,17,17,15], H:[17,17,17,31,17,17,17],
  I:[31,4,4,4,4,4,31],
  K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17],
  O:[14,17,17,17,17,17,14], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4],
  V:[17,17,17,17,17,10,4], Y:[17,17,10,4,4,4,4],
  Z:[31,1,2,4,8,16,31], '!':[16,16,16,16,16,0,16],
  // Ballet titles keep the capitals at seven rows, with five-row
  // lowercase bodies, two dots above ö and a descender below g.
  a:[0,0,14,1,15,17,15], b:[16,16,30,17,17,17,30],
  d:[1,1,15,17,17,17,15], e:[0,0,14,17,31,16,15],
  f:[6,8,30,8,8,8,8], g:[0,0,15,17,17,17,15,1,14],
  h:[16,16,30,17,17,17,17], i:[16,0,16,16,16,16,16],
  l:[16,16,16,16,16,16,8], m:[0,0,26,21,21,21,21],
  n:[0,0,30,17,17,17,17], o:[0,0,14,17,17,17,14],
  ö:[10,0,14,17,17,17,14], r:[0,0,22,24,16,16,16],
  s:[0,0,15,16,14,1,30], t:[8,8,30,8,8,8,6],
  u:[0,0,17,17,17,17,15], v:[0,0,17,17,17,10,4]
};
const widths={'!':1,f:4,i:1,l:2,r:4,t:4};
const basic=['','BRAVO!','AMAZING!','STYLISH!','SMOKING STYLE!',"SMOKIN' SICK STYLE!"];
const calls={
  female:[...basic.slice(0,5),"SMOKIN' SEXY STYLE!"],
  heli:['','BADASS!','AWESOME!','STEEL!','STEEL STRIKE!','SAVAGE STEEL STORM!'],
  bag:['','Bravourös!','Anmutig!','Strahlend!','Sanfte Serenade!','Sinfonie Silberner Sterne!']
};
const titles=new Map();
// Keep each word and its initial on the same arcade palette.
function palette(tier,kind) {
  if (kind==='heli' && tier>=3) return ['#fff4db','#ff7034','#772934'];
  if (kind==='bag' && tier>=3) return ['#fff8ff','#8cbbff','#6b45ba'];
  if (tier===1) return ['#b8ffff','#239ae9','#2362a1'];
  if (tier===2) return ['#ff9188','#ec1237','#99192d'];
  return ['#fff389','#ff9820','#a54915'];
}
function titleArt(tier,kind) {
  const call=(calls[kind]||basic)[tier];
  if (titles.has(call)) return titles.get(call);
  const art=document.createElement('canvas');
  art.width=320;art.height=232;
  const c=art.getContext('2d');
  const words=call.split(' ');
  const [light,dark,rim]=palette(tier,kind);
  c.translate(160,110);
  c.rotate(-.065);
  for (let line=0;line<words.length;line++) {
    const word=words[line];
    const row=line-(words.length-1)/2;
    const letters=new Path2D();
    let advance=0;
    for(const char of word) {
      rows[char].forEach((bits,y)=>{
        for(let x=0;x<5;x++) if(bits & (16>>x))
          letters.rect(advance+x,y,1.08,1.08);
      });
      advance+=(widths[char]||5)+1;
    }
    const width=advance-1,k=Math.min(7.2,(words.length===1?252:222)/width);
    c.save();
    c.translate(row*10,row*56);
    c.scale(k,kind==='bag'?Math.min(6.6,k*1.19):k);
    c.transform(1,0,-.21,1,-width/2+.73,-3.5);
    c.lineJoin='miter';
    const face=c.createLinearGradient(0,0,0,7);
    face.addColorStop(0,'#fff');
    face.addColorStop(.45,tier===2?'#ff473c':light);
    face.addColorStop(.46,dark);
    face.addColorStop(1,tier===2?'#ff463c':light);
    c.save();c.translate(0,.76);
    c.strokeStyle='#261b40';c.lineWidth=2.5;c.stroke(letters);
    c.strokeStyle=rim;c.lineWidth=1.45;c.stroke(letters);
    c.restore();
    c.strokeStyle='#241838';c.lineWidth=1.74;c.stroke(letters);
    c.strokeStyle=face;c.lineWidth=.32;c.stroke(letters);c.fillStyle=face;c.fill(letters);
    c.restore();
  }
  titles.set(call,art);
  return art;
}

function badge(c,tier,t,kind) {
  const name=grades[tier],width=name.length*11-1;
  const glyph=glyphs[name[0]] ||= new Path2D(letters[name[0]]);
  const [light,dark,rim]=palette(tier,kind);
  c.save();
  c.scale(5.1,5.1);
  c.transform(1,0,-.19,1,-width/2+1.33,-7);
  const print=(fill,stroke,weight)=>{
    c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=weight;
    for(let i=0;i<name.length;i++) {
      c.save();c.translate(i*11,0);
      c.stroke(glyph);c.fill(glyph,'evenodd');
      c.restore();
    }
  };
  if (tier>=3 && kind!=='bag') flames(c,width,t,tier===5);
  const face=c.createLinearGradient(0,0,0,14);
  face.addColorStop(0,'#fff');
  face.addColorStop(.4,tier===2?'#ff4435':light);
  face.addColorStop(.52,dark);
  face.addColorStop(1,tier===2?'#ff493c':light);
  c.save();c.translate(0,1);print('#40214a','#281936',3);c.restore();
  print(rim,'#281936',2.5);
  print(face,light,.6);
  if (kind==='bag' && tier>=3) {
    for(let i=0;i<=tier;i++){
      const x=(i+.5)*width/(tier+1),y=i%2?15:-1;
      const size=1.5+Math.cos(t*5+i*1.8);
      c.fillStyle='#d8ffff';
      c.fillRect(x-size,y-.35,size*2,.7);
      c.fillRect(x-.35,y-size,.7,size*2);
    }
  }
  c.restore();
}

function ramp(t,start,end) {
  const p=Math.min(1,Math.max(0,(t-start)/(end-start)));
  return p*p*(3-2*p);
}

// On promotion the entire badge travels from beside the action to its
// permanent HUD slot. A later trick in the same rank only strikes it once.
export function updateSnowRank(canvas,b,time,w,h,still,kind) {
  const tier=trickTier(b.chain);
  if (!tier) {
    if (!canvas.hidden) {
      canvas.hidden=true;
      canvas.removeAttribute('aria-label');
      canvas.style.transform='';
    }
    return;
  }
  const t=grabElapsed(b),name=grades[tier];
  const promoted=b.glow>0 && isRankUp(b.chain);
  const entering=promoted && t<.78 && !still;
  const title=promoted && t<.47;
  const pulse=impact(promoted?t-.70:t);
  const changed=canvas.getAttribute('aria-label')!==name;
  if (changed) canvas.setAttribute('aria-label',name);
  if (canvas.hidden) canvas.hidden=false;
  if (entering) {
    const slot=canvas.parentElement.getBoundingClientRect();
    if (!slot.width) return;
    const travel=1-ramp(t,.555,.775);
    const dx=(w*.708-slot.x-slot.width/2)*travel;
    const dy=(Math.max(h*.31,Math.min(h*.40,slot.bottom-10))-slot.y-slot.height/2)*travel;
    // Keep the introductory title at its original size as the HUD grows.
    const full=Math.min(w*.50,h*.55,slot.width*1.45);
    const scale=1+(full/slot.width-1)*travel;
    canvas.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';
  } else if (canvas.style.transform) canvas.style.transform='';
  // B and A can keep their final frame between tricks.
  if (!changed && !b.glow && tier<3 && canvas.dataset.rest===name) return;
  const resting=!b.glow && tier<3;
  if (resting) canvas.dataset.rest=name;
  else if (canvas.dataset.rest) delete canvas.dataset.rest;
  const c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  if (title) {
    const size=still?1:.65+.45*ramp(t,0,.105)-.10*ramp(t,.105,.20)-.40*ramp(t,.335,.47);
    c.save();
    c.globalAlpha=still?1:1-ramp(t,.36,.47);
    c.translate(160,116);c.scale(size,size);
    c.drawImage(titleArt(tier,kind),-160,-116);
    c.restore();
    if (t<.395 || still) return;
  }
  c.save();
  c.translate(160,126);
  if (!still) {
    const age=promoted?t-.70:t;
    if (age>=0 && age<.17) {
      // Keep the outer glints inside the wide badge, including on narrow screens.
      c.save();c.scale(1,.75);
      focusLight(c,0,0,94,age,8);
      c.restore();
    }
    const size=(entering?.28+.87*ramp(t,.395,.545)-.15*ramp(t,.545,.65):1)*(1+.11*pulse);
    if (entering) c.globalAlpha=ramp(t,.395,.485);
    c.scale(size,size);
    c.translate(0,4*pulse);
  }
  badge(c,tier,still?.25:time,kind);
  c.restore();
}
