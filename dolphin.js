// A submerged silhouette. Build the spine from unit-length segments so
// the snout can lead a turn while the flukes are still driving into it.
const {PI,cos,sin,min,max,abs,round}=Math,tau=PI*2;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
const length=100;
let layer;
function silhouette(beat,amplitude,pitch,bend) {
  if (!layer) {
    const canvas=document.createElement('canvas');
    canvas.width=184;canvas.height=160;
    layer=canvas.getContext('2d');
  }
  const c=layer;
  c.clearRect(0,0,184,160);
  const path=[];
  let x=0,y=0,left=0,right=0,top=0;
  for (let i=0;i<=length;i++) {
    const t=i/length;
    const roll=ease((bend-.51*t)/.49);
    const wave=amplitude*(.20+.57*t*t)*cos(tau*(beat-.93*t+.12));
    const angle=PI*roll+(1-2*roll)*(pitch+.15-.34*t+wave);
    const dx=cos(angle),dy=sin(angle);
    path.push({x,y,dx,dy,bank:cos(PI*roll)});
    left=min(left,x);right=max(right,x);top=min(top,y);
    x-=dx;y-=dy;
  }
  const ox=round(92-(left+right)/2),oy=round(33-top);
  c.save();
  c.translate(ox,oy);
  const navy='#032859',blue='#073e79',aqua='#55e1f9',ice='#c0ffff';
  // Points are (distance down spine, distance from centreline). Draw the
  // whole shape to one layer before applying its transparency in the pool.
  function point(i,d) {
    const p=path[i];
    return [p.x-p.dy*d,p.y+p.dx*d];
  }
  function paint(color,...points) {
    c.beginPath();
    for(let i=0;i<points.length;i+=2) c.lineTo(...point(points[i],points[i+1]));
    c.closePath();
    c.fillStyle=color;
    c.fill();
  }
  function fin(i,d,bank,color,shape) {
    const p=path[i];
    c.save();
    c.transform(p.dx,p.dy,-p.dy*bank,p.dx*bank,p.x-p.dy*d,p.y+p.dx*d);
    c.beginPath();
    for(let j=0;j<shape.length;j+=2) c.lineTo(shape[j],shape[j+1]);
    c.closePath();c.fillStyle=color;c.fill();
    c.restore();
  }
  const tail=path[length];
  const spread=.72+.27*abs(sin(beat*tau))+.40*(1-abs(tail.bank));
  const sweep=-amplitude*3*sin(tau*(beat-.1));
  for (const side of [-1,1]) {
    fin(length,0,side*spread,side<0?blue:navy,
      [4,0,1,4,-3,8,-9,12,-16+sweep*side,14,-11,9,-8,2,-9,0]);
    fin(length,0,side*spread,aqua,[1,3,-4,8,-13+sweep*side,13,-7,9,-2,4]);
  }
  const bank=path[47].bank,flipper=path[28].bank;
  fin(28,5*flipper,flipper,blue,[4,0,1,7,-6,12,-10,12,-6,5,-6,0]);
  fin(47,-7*bank,bank,navy,[9,0,3,-4,-2,-10,-8,-13,-13,-13,-10,-10,-9,-5,-12,-2,-16,0,-13,3,7,4]);
  fin(47,-7*bank,bank,aqua,[8,0,2,-4,-2,-10,-8,-13,-13,-13,-6,-11,-2,-8,1,-4,4,0]);
  const profile=[[0,1,3],[1,0,4],[8,0,5],[10,-4,6],[13,-7,7],[18,-9,8],
    [27,-10,10],[36,-10,10],[45,-9,9],[55,-8,8],[65,-7,6],[76,-5,4],[88,-3,3],[96,-2,2],[100,-2,2]];
  // The visible side rolls from dorsal to ventral as the head banks.
  // Reflect markings separately so the body never collapses to a line.
  const side=(color,...points)=>{
    for (let j=0;j<points.length;j+=2) points[j+1]*=path[points[j]].bank;
    paint(color,...points);
  };
  const outline=[];
  // Keep the torso's full thickness even when the fins roll edge-on.
  for (const [i,a,b] of profile) outline.push(i,mix(a,-b,.5-.5*path[i].bank));
  for (let j=profile.length-1;j>=0;j--) {
    const [i,a,b]=profile[j];
    outline.push(i,mix(b,-a,.5-.5*path[i].bank));
  }
  paint(navy,...outline);
  side(blue,8,0,13,-6,22,-9,36,-9,48,-8,62,-6,76,-4,91,-2,77,-2,59,-2,42,-3,25,-3,14,0);
  side(aqua,0,1,8,0,10,-4,13,-7,18,-9,27,-10,36,-10,45,-9,36,-8,26,-8,17,-7,12,-5,9,1);
  side(ice,11,-5,15,-8,24,-9,17,-7);
  side(aqua,57,-8,66,-7,78,-5,95,-2,77,-3,68,-5);
  side('#1685ae',1,3,11,4,19,4,28,3,42,4,62,6,49,7,36,8,20,7,9,5);
  fin(30,4*flipper,flipper,navy,[5,-1,2,6,-6,13,-13,16,-17,16,-11,10,-7,1,-3,-1]);
  fin(30,4*flipper,flipper,'#125b93',[3,0,-1,6,-9,13,-5,6,-3,1]);
  side(ice,15,0,17,-1,18,0,16,1);
  c.restore();
  return {ox,oy,right,top};
}

export function drawDolphin(c,b,f,w,h,reduced) {
  const {u,line,zoom,wallX,close,cycle}=f;
  const {phase,p}=b,wall=phase==='wall',turn=phase==='turn',kick=phase==='kick';
  const incoming=wall||turn;
  const dir=f.laneDir;
  const lift=f.pose==='breath'?ease((f.p-.18)/.28)*(1-ease((f.p-.5)/.22)):0;
  let beat=kick?cycle:2*cycle,amp=kick?1:.72;
  let pitch=-.18*lift,depth=.55+.77*f.dy-.09*lift;
  let bend=0;
  if (phase==='dive') {
    pitch=.41*sin(PI*p);
    depth=.53-.24*sin(PI*p)+.185*p;
    amp=ease((p-.75)*4);
    beat=p;
  } else if (kick) {
    // The chest changes course before the tail as the swimmer surfaces.
    pitch=.11*sin(tau*p);
    depth+=sin(PI*p)*(.14+.095*sin(tau*(cycle+.10)));
    amp*=.7+.3*sin(PI*p);
  } else if (incoming) {
    const coil=t=>.56*ease((t-.12)/.50)+.035*ease((t-.62)/.38);
    const plant=coil(max(.62,b.wallTap??1));
    bend=wall?coil(p):mix(plant,1,ease(p));
    amp=wall?.72*(1-ease(p/.24)):.7*ease(p);
    beat=wall?2*b.stroke:0;
    depth=.55;
  } else if (f.pose==='glide') amp*=1-f.p;
  const {ox,oy,right,top}=silhouette(beat,reduced?0:amp,pitch,bend);
  // The shadow is deeper than the swimmer. Give it less parallax on the
  // punch-in and keep the hinge of the turn on the water side of the wall.
  const unit=u/zoom,scale=unit*(.0155+.0015*close);
  let x=f.x+dir*.70*u,y=line+depth*u;
  if (incoming) {
    const fold=wall?ease(p/.22):1-ease(p);
    const x0=wall?x:wallX-dir*1.82*u;
    const roomX=.47+.30*ease((bend-.13)/.39);
    x=mix(x0,wallX-dir*(right*scale+roomX*unit),fold);
    // During recoil the camera is still tight. Ease the nose clear
    // of the edge until there is enough room for the full push.
    const space=(dir>0?f.targetX:w-f.targetX)/zoom;
    const stretch=dir*(wallX-x);
    const inset=max(0,stretch-space+.45*unit);
    x+=dir*inset*inset/(inset+.26*unit);
    const room=(h-f.targetY)/u;
    const clearance=min(1.05,room*.31)*unit;
    const y0=wall?.55:.704;
    y=mix(line+y0*u,f.wallY+clearance-top*scale,fold);
  } else if (kick && b.lengths) {
    // Leave room for the flukes as the tail pushes away from the wall.
    x+=dir*.56*u*(1-ease(p/.085));
  }
  c.save();
  c.beginPath();
  c.rect(f.origin,line,b.poolLength*f.ppm,h);
  c.clip();
  c.globalAlpha*=ease(b.flow)*(reduced?.48:.72)*(phase==='dive'?ease((p-.28)*2.6):1);
  c.translate(x,y);
  c.scale(dir*scale,scale);
  c.drawImage(layer.canvas,-ox,-oy);
  c.restore();
}
