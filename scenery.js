// All distances in this module are simulated meters, including between restarts.
const legLength = 10000;
const route = [
  { name: '前滩滨江', image: 'qiantan-wide' },
  { name: '世博滨江', image: 'expo' },
  { name: '陆家嘴', image: 'lujiazui' },
  { name: '外滩', image: 'bund' },
  { name: '杨浦滨江', image: 'yangpu' }
];
const scenes = new Map();
const lowMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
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

export function districtAt(meters,shuttle=false) {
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

async function loadPanorama(name) {
  const image = new Image();
  image.src = './assets/' + name + '.webp';
  await image.decode();
  scenes.set(name, {image, lights:windowLights(image)});
}

export async function loadRiver() {
  const first = openingImage();
  await loadPanorama(first);
  // Other districts can download during the first run without blocking start.
  const otherScenes = new Set(['qiantan-tall', ...route.map(scene=>scene.image)]);
  otherScenes.delete(first);
  for (const name of otherScenes) {
    loadPanorama(name).catch(() => {
      setTimeout(() => loadPanorama(name).catch(() => {}), 4000);
    });
  }
}

function panorama(ctx, screenWidth, screenHeight, name, progress, time) {
  const scene = scenes.get(name) || scenes.values().next().value;
  const {image, lights} = scene;
  const scale = Math.max(screenHeight/image.height, 1.55*screenWidth/image.width);
  const slice = screenWidth / scale;
  const margin = 9;
  const travel = image.width - slice - 2*margin;
  const offset = margin + travel * progress;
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
  ctx.globalAlpha=previousAlpha;
}

function drawFerry(ctx, image, width, floor, time, unit) {
  const w = Math.round(Math.min(width*.245,Math.max(72,floor*.24)));
  const h = Math.round(w*44/128);
  const span = width + w*1.85;
  const initial = width < floor ? .215 : .465;
  const travel = (time / (lowMotion ? 80 : 31) + initial) % 1;
  const x = Math.round(travel*span-w);
  const hull = Math.round(floor * .771 + Math.sin(time*1.9)*h*.038);
  const frame = Math.floor(time*4)%4;
  const step = Math.max(1,Math.round(unit/90));

  ctx.save();
  // Short, disjoint strokes catch the gold and turquoise deck lights.
  for (let n=0; n<16; n++) {
    const y = hull + step + n*step;
    const wave = Math.sin(time*3+n*1.35);
    const left = x + Math.round(w*(.03+wave*.035));
    ctx.globalAlpha = .44*(1-n/17);
    ctx.drawImage(image,frame*128,39-n*2,128,2,left,y,w,step);
    ctx.fillStyle = n%3===0 ? '#72e6ff' : '#ffdf92';
    ctx.fillRect(left+w*(.4+.1*wave),y,w*(.39-.012*n),step);
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(image,frame*128,0,128,44,x,hull-h,w,h);
  for (let n=0; n<18; n++) {
    const age = (time*.66+n*.23)%1;
    const y = hull + Math.round(age*h*(n%2===0 ? .25 : -.08));
    const tail = x + w*(.08-.79*age);
    ctx.globalAlpha = .84*(1-age);
    ctx.fillStyle = n%3 ? '#d3f6ff' : '#9bbdfa';
    ctx.fillRect(Math.floor(tail),y,Math.round(w*(.025+.12*age)),step);
  }
  ctx.restore();
}

export function drawRiver(ctx, ferry, width, floor, time, meters, unit, shuttle=false) {
  const {leg,index,progress,local,reverse} = routePosition(meters,shuttle);
  const imageName = n => n === 0 ? openingImage() : route[n].image;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  const transition = .015;
  const turning = shuttle && leg%route.length===0;
  if (leg && !turning && local < transition && !lowMotion) {
    const previous = (index+(reverse ? 1 : -1)+route.length)%route.length;
    panorama(ctx,width,floor,imageName(previous),reverse ? 0 : 1,time);
    ctx.globalAlpha = local/transition;
  }
  panorama(ctx,width,floor,imageName(index),progress,time);
  ctx.restore();
  drawFerry(ctx,ferry,width,floor,time,unit);
}

// Passing cars are foreground scenery, scaled to the standing runner.
export function drawTraffic(ctx, art, width, floor, unit, time) {
  if (time < 4.1) return;
  const elapsed = time - 4.1;
  const period = 9.5;
  const pass = Math.floor(elapsed/period);
  const age = elapsed % period;
  const duration = pass%2 ? 1.54 : 1.9;
  if (age >= duration) return;
  const h = Math.round(unit*1.12);
  const w = Math.round(h*144/56);
  const x = Math.round((width+w)*age/duration-w);
  // The asphalt spans rows 46–97 of the 98-pixel river path tile.
  const streetHeight = ctx.canvas.clientHeight - floor;
  const tireLine = floor + Math.round(streetHeight*70/art.track.height);
  // Row 54 is the last opaque tire pixel in the 56-pixel car cells.
  const y = tireLine - Math.round(h*55/56);
  const frame = Math.floor(age*15)%4;
  const vehicle = pass%2 ? art.coupe : art.taxi;
  ctx.fillStyle = '#13143788';
  ctx.fillRect(x+w*.08,tireLine-h*.055,w*.82,h*.075);
  ctx.drawImage(vehicle,frame*144,0,144,56,x,y,w,h);
}
