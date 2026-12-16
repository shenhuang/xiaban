// Two fields with stable positions, distinct wind drift and camera parallax.
// Derive flakes from their index so changing the weather never rerolls a route.
export function drawSnow(ctx,width,height,unit,t,scroll,front,reduced) {
  const count=Math.round(Math.min(235,width*height/2200)*(front ? .28:1));
  const wrap=(n,d)=>(n%d+d)%d;
  const scale=Math.min(1.5,Math.max(.76,unit/115));
  if (reduced) {t*=.2;scroll=0;}
  ctx.save();
  ctx.fillStyle='#f4fdff';
  for (let i=0;i<count;i++) {
    const f=(i*.618034+.3)%1;
    const v=(front?66:28)*(1+.73*f)*scale;
    const y=Math.floor(wrap(i*117.65+v*t,height+18))-9;
    const x=Math.floor(wrap(i*69.31+(front?55:0)+13*Math.sin(t*1.4+i*.78)
      -t*v*.27-scroll*(front?12:3.5),width+24))-12;
    const size=Math.max(1,Math.round((front?2.2:1)+f*scale));
    ctx.globalAlpha=(front ? .54:.27)+f*.39;
    if (front && i%4===0) {
      ctx.fillRect(x-size,y,size*3,size);ctx.fillRect(x,y-size,size,size*3);
    } else ctx.fillRect(x,y,size,size);
  }
  ctx.restore();
}

// Each footstep has two overlapping crunches and a cluster of ice grains.
// Pre-render a bank of short variants, independent of the gameplay RNG.
export function createSnowSteps(){
  let context,bank=[],step=0;
  const active=new Set();
  function prepare(ctx) {
    let seed=14917;
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
    const rate=24000;
    context=ctx;
    bank=Array.from({length:5},(_,i)=>{
      const buffer=ctx.createBuffer(1,Math.ceil(rate*.198),rate), data=buffer.getChannelData(0);
      let low=0,body=0,prev=0;
      for (let n=0;n<data.length;n++){
        const t=n/rate, v=noise(),tail=Math.max(0,t-.043-i*.002);
        const env=(1-Math.exp(-540*t))*Math.exp(-32*t)+.63*(1-Math.exp(-155*tail))*Math.exp(-23*tail);
        low+=.18*(v-low);body+=.042*(low-body);
        data[n]=env*(.32*(low-body)+body*.65+.048*(v-prev));
        prev=v;
      }
      for(let g=0;g<64;g++) {
        const at=Math.round((noise()+1)**2*rate*.032);
        const pitch=.34+(noise()+1)*.36, gain=(.09+.055*noise())*Math.exp(-at/rate*11);
        for(let k=0;k<192;k++)data[at+k]+=gain*Math.sin(k*pitch)*Math.exp(-k/33)*(1-Math.exp(-k/3));
      }
      return buffer;
    });
  }
  function play(ctx,heavy=false,output=ctx?.destination) {
    if (!ctx || ctx.state!=='running') return;
    if (ctx!==context) prepare(ctx);
    const src=ctx.createBufferSource(),volume=ctx.createGain();
    src.buffer=bank[step++%bank.length];
    src.playbackRate.value=(heavy ? .85:1)+.04*(step%3);
    volume.gain.value=heavy ? .85:.57;
    src.connect(volume).connect(output);
    active.add(src);
    src.onended=()=>{active.delete(src);volume.disconnect();src.disconnect();};
    src.start();
  }
  function stop(){for(const src of active)src.stop();active.clear();}
  return {play,stop};
}
