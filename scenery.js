import {decodeImage} from './assets.js?v=night75';
// All distances in this module are simulated meters, including between restarts.
import {festivalSky,ferrisWheel} from './night-sky.js?v=night8';
import {christmasFerry} from './ferry-trim.js?v=night63';
import {sleighPass,sleighPeriod} from './sleigh.js?v=night65';
import {roseRail,roseFerry,roseCar,romanticLights,romanticSky,romanticSkyline} from './romance-art.js?v=night71';
const legLength = 10000;
const route = [
  { name: '前滩滨江', image: 'qiantan-wide' },
  { name: '世博滨江', image: 'expo' },
  { name: '陆家嘴', image: 'lujiazui' },
  { name: '外滩', image: 'bund' },
  { name: '杨浦滨江', image: 'yangpu' }
];
const scenes = new Map();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let lowMotion=motion.matches;
motion.addEventListener('change',()=>{lowMotion=motion.matches;});
const trafficPeriod = 9.5;
const waterY = 492; // Each panorama is registered at the same waterline in its 720px image.

function routePosition(meters, shuttle) {
  const leg = Math.floor(meters/legLength);
  const local = (meters%legLength)/legLength;
  const reverse = shuttle && Math.floor(leg/route.length)%2 === 1;
  const index = leg%route.length;
  return {
    index: reverse ? route.length-1-index : index,
    progress: reverse ? 1-local : local,
    reverse, local, leg
  };
}

export function districtAt(meters,shuttle=false,tokyo=false,festival=false,christmas=false,romance=false) {
  if (romance) return '浪漫上海';
  if (christmas) return '上海圣诞';
  if (festival) return '上海新春';
  if (tokyo) return '东京湾';
  return route[routePosition(meters,shuttle).index].name;
}

function openingImage() {
  return window.innerWidth < window.innerHeight * .97 ? 'qiantan-tall' : 'qiantan-wide';
}

// Sample existing small luminous building windows once, so the extra lights
// stay on their building while the panorama scrolls.
function windowLights(image) {
  const surface = document.createElement('canvas');
  surface.width = image.width;
  surface.height = 210;
  const brush = surface.getContext('2d');
  brush.drawImage(image, 0, -275);
  const data = brush.getImageData(0, 0, image.width, 210).data;
  const windows = [];
  for (let x = 10; x < image.width-10; x += 21) {
    const y0 = 31 + (x * 19) % 130;
    for (let y = y0; y < 208; y += 2) {
      const k = (y*image.width+x)*4;
      if (data[k] + data[k+1] + data[k+2] < 565) continue;
      windows.push({x, y: y+275, color: data[k] > data[k+2] ? '#ffe4a3' : '#abeaff'});
      break;
    }
  }
  return windows;
}

const inFlight=new Map();
const retryAfter=new Map();
let lastShanghai='';
const special={tokyo:'tokyo',festival:'shanghai-festival',christmas:'shanghai-christmas',romance:'lujiazui'};
const alternate={'qiantan-tall':'qiantan-wide','qiantan-wide':'qiantan-tall'};
function imageName(index) {
  return index===0 ? openingImage() : route[index].image;
}
const cityTiles=['embankment','track'],winterTiles=['xmas-embankment','xmas-track'];
const riverside=scene=>scene==='shanghai' || !!special[scene];
export function riverTiles(scene) {
  if (!riverside(scene)) return [];
  return scene==='christmas'?[...winterTiles]:[...cityTiles];
}
export function openingScene(scene,meters=0,shuttle=false) {
  if (!riverside(scene)) return null;
  const name=special[scene] || imageName(routePosition(meters,shuttle).index);
  return {prefetch:()=>prefetch(name)};
}
// Reuse the race panorama for the unlock scene and the flight portrait.
export function flightSkyline() {
  prefetch('lujiazui');
  return scenes.get('lujiazui')?.image;
}
// The map picker, menu and race share one optional transfer. A failed
// skyline never blocks a real track. Avoid retrying it on every frame.
function prefetch(name) {
  if (inFlight.has(name)) return inFlight.get(name);
  if (!navigator.onLine || scenes.has(name) || performance.now()<(retryAfter.get(name)||0)) return;
  const task=decodeImage('./assets/'+name+'.webp').then(image=>{
    scenes.set(name,{image,lights:windowLights(image),loadedAt:performance.now()});
    retryAfter.delete(name);
  }).catch(()=>{retryAfter.set(name,performance.now()+4000);})
    .finally(()=>inFlight.delete(name));
  inFlight.set(name,task);
  return task;
}
// A small pixel skyline keeps the newly confirmed runner visible immediately,
// including on connections where the destination panorama is still in flight.
function previewSky(ctx,w,h,name) {
  const festive=name===special.festival, snow=name===special.christmas;
  const y=Math.round(h*waterY/720), step=Math.max(2,Math.round(h/160));
  const sky=ctx.createLinearGradient(0,0,0,y);
  sky.addColorStop(0,'#060d46');
  sky.addColorStop(.65,snow?'#2777c9':'#412aad');
  sky.addColorStop(1,festive?'#ff7223':snow?'#caefff':name==='tokyo'?'#e763b9':'#ff9a77');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,y);
  const water=ctx.createLinearGradient(0,y,0,h);
  water.addColorStop(0,snow?'#2468ae':'#3b3191');
  water.addColorStop(1,'#090f40');
  ctx.fillStyle=water;ctx.fillRect(0,y,w,h-y);
  // Integer steps echo the moon, lit windows and reflections in the full art.
  const moon=Math.round(w*.78),high=Math.round(y*.28);
  ctx.fillStyle='#ffdc80';
  for (const [row,left,width] of [[0,3,1],[1,4,1],[2,4,2],[3,3,3],[4,0,5],[5,1,3]]) {
    ctx.fillRect(moon+step*left,high+step*row,step*width,step);
  }
  ctx.fillStyle=snow?'#5299d8':'#663d90';
  for (let x=0,i=0;x<w;x+=step*4,i++) {
    const rise=(12+(i*17)%13)*step;
    ctx.fillRect(x,y-rise,step*4,rise);
    if (i%4===2) ctx.fillRect(x+step,y-rise-step*3,step*2,step*3);
  }
  for (let x=0,i=1;x<w;x+=step*6,i++) {
    const top=y-step*(5+(i*13%19));
    ctx.fillStyle=i%2?'#16215a':'#21195d';
    ctx.fillRect(x,top,step*6,y-top);
    ctx.fillStyle=i%3?'#79bbff':'#ffcc73';
    if (i%3===0) ctx.fillRect(x,top,step*6,1);
    for (let j=top+step;j<y-step;j+=step*3) {
      ctx.fillRect(x+step,j,step*2,step);
      if (i%2) ctx.fillRect(x+step*4,j,step,step);
    }
    for (let j=0;j<9;j++) ctx.fillRect(x+step*((i+j)%3),y+step*(2+i%5+4*j),step*(4-j%4),1);
  }
  ctx.fillStyle='#ffad71';ctx.fillRect(0,y,w,step/2);
}

function panorama(ctx, screenWidth, screenHeight, name, progress, time, romance=null) {
  const city=!romance && name!=='tokyo' && !name.startsWith('shanghai-');
  const fallback=alternate[name] || lastShanghai;
  const scene = scenes.get(name) || (city && scenes.get(fallback));
  if (!scene) return previewSky(ctx,screenWidth,screenHeight,name);
  if (city && scenes.has(name)) lastShanghai=name;
  const {lights} = scene;
  // Fade in only the distant layer. Track, obstacles and simulation remain
  // fixed. Still previews and existing district transitions draw directly.
  const opacity=lowMotion || ctx.canvas.id!=='track' || ctx.globalAlpha!==1 ? 1 : (performance.now()-scene.loadedAt)/280;
  if (opacity<1) {
    previewSky(ctx,screenWidth,screenHeight,name);
    ctx.globalAlpha=opacity;
  }
  const image=romance ? romanticSkyline(scene.image,romance.qixi) : scene.image;
  const scale = Math.max(screenHeight/image.height, 1.55*screenWidth/image.width);
  const slice = screenWidth / scale;
  const margin = 9;
  const travel = image.width - slice - 2*margin;
  // Frame the Oriental Pearl at the start, even on a narrow phone.
  const start = romance ? Math.max(margin,446-slice*.31) : margin;
  const offset = start + (travel+margin-start) * progress;
  const waterline = Math.round(screenHeight * waterY / image.height);
  const surfaceHeight = screenHeight - waterline;
  ctx.drawImage(image,offset,0,slice,waterY,0,0,screenWidth,waterline+1);
  // Wind carries ripples across broken reflections. Motion grows towards the bank.
  const bands = lowMotion ? 1 : Math.min(44,Math.ceil(surfaceHeight/3));
  for (let i=0; i<bands; i++) {
    const depth = i / bands;
    const top = Math.round(surfaceHeight*depth);
    const bottom = Math.round(surfaceHeight*(i+1)/bands);
    const sourceY = waterY + depth*(image.height-waterY);
    const wave = Math.sin(2.3*time + depth*23) + .63*Math.sin(3.1*time - depth*47);
    const drift = lowMotion ? 0 : wave*(.4 + 4.1*depth);
    ctx.drawImage(image,offset+drift,sourceY,slice,(image.height-waterY)/bands,
      0,waterline+top,screenWidth,bottom-top+1);
  }
  if (name==='shanghai-christmas' && !lowMotion) {
    ctx.save();
    ctx.scale(scale,screenHeight/image.height);
    ctx.translate(-offset,0);
    for (const [x,y] of [[93,270],[794,294],[1512,254],[2130,299]]) {
      if (x<offset-40 || x>offset+slice+40) continue;
      const r=9+4*Math.sin(3.6*time+x),halo=ctx.createRadialGradient(x,y,0,x,y,r*2);
      halo.addColorStop(0,'#fffbcf');halo.addColorStop(.4,'#ffed7466');halo.addColorStop(1,'#ffac3400');
      ctx.fillStyle=halo;ctx.fillRect(x-r*2,y-r*2,r*4,r*4);
      ctx.fillStyle='#fffde3';ctx.fillRect(x-1,y-r,2,r*2);ctx.fillRect(x-r,y-1,r*2,2);
    }
    ctx.restore();
  }
  if (name==='shanghai-festival' || name==='tokyo') {
    ctx.save();
    ctx.scale(scale,screenHeight/image.height);
    ctx.translate(-offset,0);
    const t=lowMotion?0:time;
    if (name==='shanghai-festival') festivalSky(ctx,offset,slice,t);
    else if (offset<1875 && offset+slice>1685) ferrisWheel(ctx,t);
    ctx.restore();
  }
  if (romance) romanticLights(ctx,offset,scale,screenWidth,screenHeight,lowMotion?0:time,romance,lowMotion);
  if (lowMotion) return;
  const previousAlpha=ctx.globalAlpha;
  for (const light of lights) {
    if (light.x < offset || light.x > offset+slice) continue;
    const phase = .5 + .5*Math.sin(1.6*time+light.x*.3);
    const size = Math.max(1, Math.round(scale*2));
    ctx.globalAlpha=previousAlpha*(.11+.67*phase);
    ctx.fillStyle=light.color;
    ctx.fillRect(Math.round((light.x-offset)*scale),Math.round(light.y*screenHeight/image.height),size*1.5,size);
  }
  ctx.globalAlpha=opacity<1?1:previousAlpha;
}

// Previews may switch maps before the first tiles arrive. Keep the same
// 5–22 / 98 running band while loading. A race waits for both real tiles.
export function drawRiverTrack(ctx,art,scene,width,top,groundH,railH,railShift,trackShift) {
  const [fence,road]=scene==='christmas'?winterTiles:cityTiles;
  function tile(img,y,h,shift) {
    const span=Math.max(1,Math.round(img.width*h/img.height));
    for (let x=-Math.floor(shift)%span;x<width;x+=span) ctx.drawImage(img,x,y,span,h);
  }
  const rail=art[fence];
  if (rail) tile(scene==='romance'?roseRail(rail):rail,top-railH+1,railH,railShift);
  if (art[road]) tile(art[road],top,groundH,trackShift);
  else {
    ctx.fillStyle='#2b2941';
    ctx.fillRect(0,top,width,groundH);
    ctx.fillStyle=scene==='christmas'?'#d3e5ef':'#ad5260';
    ctx.fillRect(0,top+Math.round(groundH*5/98),width,Math.round(groundH*18/98));
  }
}

const deckReflections=['#72e6ff','#ffdf92','#ffdf92'];
const festiveReflections=['#ff6574','#ffe389','#56ffcf'];
const roseReflections=['#ff75d8','#ffcde0','#ffe3ac'];
function drawFerry(ctx, ferry, width, floor, time, unit, christmas,romance) {
  if (!ferry) return;
  const colors=romance ? roseReflections : christmas ? festiveReflections : deckReflections;
  const image=romance ? roseFerry(ferry,romance.qixi,lowMotion) : christmas ? christmasFerry(ferry,lowMotion) : ferry;
  // Keep the waterline and the original 44px hull fixed below the treetop.
  const top=image.height-44;
  const w = Math.round(Math.min(width*.245,Math.max(72,floor*.24)));
  const h = Math.round(w*44/128);
  const span = width + w*1.85;
  const initial = width < floor ? .215 : .465;
  const travel = (time / (lowMotion ? 110 : 48) + initial) % 1;
  const x = Math.round(travel*span-w);
  const hull = Math.round(floor * .771 + Math.sin(time*1.9)*h*.038);
  const frame = Math.floor(time*4)%4;
  const step = Math.max(1,Math.round(unit/90));

  ctx.save();
  // Short, disjoint strokes catch the deck lights.
  for (let n=0; n<16; n++) {
    const y = hull + step + n*step;
    const wave = Math.sin(time*3+n*1.35);
    const left = x + Math.round(w*(.03+wave*.035));
    ctx.globalAlpha = .44*(1-n/17);
    ctx.drawImage(image,frame*128,top+39-n*2,128,2,left,y,w,step);
    ctx.fillStyle=colors[n%3];
    ctx.fillRect(left+w*(.4+.1*wave),y,w*(.39-.012*n),step);
  }
  ctx.globalAlpha = 1;
  const height=h+Math.round(w*top/128);
  ctx.drawImage(image,frame*128,0,128,image.height,x,hull-height,w,height);
  for (let n=0; n<18; n++) {
    const age = (time*.46+n*.23)%1;
    const y = hull + Math.round(age*h*(n%2===0 ? .25 : -.08));
    const tail = x + w*(.08-.66*age);
    ctx.globalAlpha = .84*(1-age);
    ctx.fillStyle = n%3 ? '#d3f6ff' : '#9bbdfa';
    ctx.fillRect(Math.floor(tail),y,Math.round(w*(.025+.12*age)),step);
  }
  ctx.restore();
}

export function drawRiver(ctx, ferry, width, floor, time, meters, unit, shuttle=false,tokyo=false,target=null,festival=false,christmas=false,sceneTime=time,romance=null) {
  const {leg,index,progress,local,reverse} = routePosition(meters,shuttle);
  if (romance) {
    const clock=lowMotion?0:time;
    prefetch(special.romance);
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    const pos=romance.menu ? 0 : leg%2===0 ? local : 1-local;
    panorama(ctx,width,floor,special.romance,pos,clock,romance);
    ctx.restore();
    romanticSky(ctx,width,floor,clock,romance,lowMotion);
    drawFerry(ctx,ferry,width,floor,clock,unit,false,romance);
    return;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  const transition = .015;
  const turning = shuttle && leg%route.length===0;
  if (!tokyo && !festival && !christmas) {
    // A 1 km lead gives even the fastest runner 18 s to get the next panorama.
    prefetch(imageName(index));
    const nextLeg=(leg+1)*legLength;
    if (local>=.90 && (target===null || target>nextLeg)) {
      prefetch(imageName(routePosition(nextLeg,shuttle).index));
    }
  }
  if (!festival && !christmas && !tokyo && leg && !turning && local < transition && !lowMotion) {
    const previous = (index+(reverse ? 1 : -1)+route.length)%route.length;
    if (scenes.has(imageName(previous))) {
      panorama(ctx,width,floor,imageName(previous),reverse ? 0 : 1,time);
      ctx.globalAlpha = local/transition;
    }
  }
  if (tokyo || festival || christmas) {
    // Traverse the continuous panorama, then smoothly return at its far end.
    const name=christmas ? special.christmas : festival ? special.festival : special.tokyo;
    prefetch(name);
    panorama(ctx,width,floor,name,leg%2===0 ? local : 1-local,time);
  } else {
    panorama(ctx,width,floor,imageName(index),progress,time);
  }
  ctx.restore();
  // Use the run clock for both passes. The river clock includes time on the title screen.
  if (christmas) sleighPass(ctx,width,floor,sceneTime,true,lowMotion);
  drawFerry(ctx,ferry,width,floor,time,unit,christmas);
}

// Traffic stays in screen coordinates when the runner turns back.
const traffic = [
  {name:'taxi', scale:1.32, duration:1.9},
  {name:'bus', scale:1.80, duration:2.3},
  {name:'coupe', scale:1.32, duration:1.54}
];
export function drawTraffic(ctx, art, width, floor, unit, time, christmas=false,romance=false) {
  if (christmas) sleighPass(ctx,width,floor,time,false,lowMotion);
  // Fit one vehicle between the street pass and the next flight. Keep the
  // previous Christmas rotation (bus, taxi, coupe) and other maps' timing.
  const period = christmas ? sleighPeriod : trafficPeriod;
  const elapsed = time - (christmas ? period-4 : 4.1);
  if (elapsed < 0) return;
  const cycle = Math.floor(elapsed/period);
  const pass = christmas ? cycle*2+1 : cycle;
  const age = elapsed % period;
  const {name, scale, duration} = traffic[pass%traffic.length];
  if (age >= duration) return;
  const date = romance && name==='coupe';
  const original = art[date ? 'coupe-date' : name];
  const vehicle = date ? roseCar(original) : original;
  const cell = vehicle.width/4;
  const h = Math.round(unit*scale*vehicle.height/original.height);
  const w = Math.round(h*cell/vehicle.height);
  const x = Math.round(width-(width+w)*age/duration);
  // The asphalt spans rows 46–97. All sheets have one clear row below the tires.
  const streetHeight = ctx.canvas.clientHeight - floor;
  const tireLine = floor + Math.round(streetHeight*76/art[christmas?'xmas-track':'track'].height);
  const y = tireLine - Math.round(h*(vehicle.height-1)/vehicle.height);
  const frame = Math.floor(age*15)%4;
  ctx.fillStyle = '#13143788';
  ctx.fillRect(x+w*.08,tireLine-h*.055,w*.82,h*.075);
  ctx.drawImage(vehicle,frame*cell,0,cell,vehicle.height,x,y,w,h);
}
