// The three arrangements share 32 bars with their respective daytime scores.
// Play both on the same hardware clock. A frame drop can delay a mix update,
// but cannot shift either arrangement out of phase.
export async function decodeBeach(ctx,urls,controller) {
  const timer=setTimeout(()=>controller.abort(),15000);
  let tracks;
  try {
    tracks=await Promise.all(urls.map(async url=>{
      const response=await fetch(url,{signal:controller.signal});
      if (!response.ok) throw Error('Beach score unavailable');
      return ctx.decodeAudioData(await response.arrayBuffer());
    }));
  } finally {clearTimeout(timer);}
  const rate=tracks[0].sampleRate;
  let end=Math.min(...tracks.map(track=>track.length));
  if (end<rate*72 || tracks.some(track=>track.length-end>rate*.05)) throw Error('Incomplete beach score');
  // WebKit may leave half a silent MP3 frame at the end of an exact 80 s
  // loop. Trim both parts identically and splice the first 4 ms into the tail.
  for (const track of tracks) {
    const pcm=track.getChannelData(0);
    let i=pcm.length;
    while (i>pcm.length-rate*.025 && Math.abs(pcm[i-1])<.0001) i--;
    if (pcm.length-i>rate*.002) end=Math.min(i,end);
  }
  const blend=Math.round(.004*rate);
  for (const track of tracks) for (let channel=0;channel<track.numberOfChannels;channel++) {
    const pcm=track.getChannelData(channel);
    for (let i=0;i<blend;i++) {
      const weight=(1-Math.cos(Math.PI*i/(blend-1)))/2;
      pcm[end-blend+i]+=(pcm[i]-pcm[end-blend+i])*weight;
    }
  }
  return {tracks,start:blend/rate,end:end/rate};
}

export function startBeach(ctx,bus,audio,offset,night) {
  const {tracks,start,end}=audio;
  const when=ctx.currentTime+.018, position=offset%(end-start);
  const output=ctx.createGain();
  output.gain.setValueAtTime(0,when);
  output.gain.linearRampToValueAtTime(1,when+.018);
  output.connect(bus);
  const voices=tracks.map(track=>{
    const node=ctx.createBufferSource(),level=ctx.createGain();
    node.buffer=track;
    node.loop=true;
    node.loopStart=start;
    node.loopEnd=end;
    node.connect(level).connect(output);
    node.start(when,start+position);
    return {node,level};
  });
  function mix(t,initial=false) {
    // The shared tune is slightly correlated. Ease the equal-power pair
    // down a little at the midpoint so a sunset never gets louder.
    const trim=1-.09*Math.sin(Math.PI*t);
    voices.forEach(({level},i)=>{
      const gain=voices.length===1 ? 1 : trim*(i ? Math.sin(t*Math.PI/2) : Math.cos(t*Math.PI/2));
      if (initial) level.gain.value=gain;
      else level.gain.setTargetAtTime(gain,ctx.currentTime,.055);
    });
  }
  mix(night,true);
  return {
    context:ctx, duration:end-start, started:when-position, mix,
    stop(){for(const {node} of voices) node.stop();},
    disconnect(){
      output.disconnect();
      for(const {node,level} of voices){node.disconnect();level.disconnect();}
    }
  };
}

// All voices go through the game's effects bus, including delayed echoes.
// Keep the eel's two short alarm notes distinct from the muffled ink splash.
export function playBeachCue(tone,sweep,kind) {
  if (kind==='crab') {
    for(const t of [0,.071,.185]){
      sweep(3300,1150,.052,t,.001,.11);
      tone(734,259,.06,t,'triangle',.079);
      tone(1660,950,.035,t+.009,'sine',.047);
    }
  } else if (kind==='ink') {
    sweep(860,3450,.29,0,.061,.18);
    sweep(2300,315,.42,.073,.017,.19);
    tone(183,61,.31,.045,'triangle',.107);
    for(let i=0;i<5;i++) tone(145+i*47,468+i*139,.11,.105+i*.052,'sine',.069-i*.006);
  } else if (kind==='eel') {
    for (const t of [0,.157]) {
      tone(535,884,.154,t,'triangle',.109);
      tone(1069,1769,.119,t,'sine',.043);
    }
    sweep(252,1520,.28,.032,.094,.103);
  } else if (kind==='foam') {
    // Sophia dissolves into a B minor ninth. Each rising bubble leaves
    // a fainter chime, with just a breath of foam behind the last one.
    tone(247,244,1.05,0,'sine',.05);
    tone(370,367,.94,.04,'sine',.034);
    sweep(850,3600,.47,0,.13,.072);
    for(const [t,f,g] of [[0,494,.055],[.107,587,.046],[.20,740,.043],
        [.37,1109,.036],[.495,988,.031],[.7,1175,.026],[.94,1480,.019],[1.16,1976,.013]]) {
      tone(f*.58,f,.095,t,'sine',g);
      tone(f,f*1.003,Math.min(.56,1.5-t),t+.05,'triangle',g*.64);
    }
    sweep(2200,5900,.46,.69,.12,.033);
  } else if (kind==='pearl') {
    for (const [i,f] of [1175,1480,1760].entries()) {
      tone(f*.93,f,.098,i*.058,'sine',.081);
      tone(f,f,.55,i*.058+.04,'sine',.047);
    }
  } else if (kind==='dusk' || kind==='dawn') {
    const notes=[440,587,740,880,1175];
    if (kind==='dusk') notes.reverse();
    notes.forEach((f,i)=>{
      tone(f,f,.84,i*.152,'sine',.062);
      tone(f*2.004,f*2,.27,i*.152,'sine',.021);
      tone(f,f,.43,i*.152+.298,'sine',.015);
    });
  }
}
