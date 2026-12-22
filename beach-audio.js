// Used for beach and snow arrangements, and Bao's vocal loop.
export async function decodeTracks(ctx,urls,controller,timeout) {
  // Aborting a fetch cannot interrupt Safari's decodeAudioData. Let callers
  // fall back even when a decoder never settles.
  const {signal}=controller;
  const timer=setTimeout(()=>controller.abort(),timeout);
  let cancel;
  try {
    const cancelled=new Promise((_,reject)=>{
      cancel=()=>reject(Error('Music decoding cancelled'));
      if (signal.aborted) cancel();
      else signal.addEventListener('abort',cancel,{once:true});
    });
    const decoding=Promise.all(urls.map(async url=>{
      const response=await fetch(url,{signal});
      if (!response.ok) throw Error('Music unavailable');
      return ctx.decodeAudioData(await response.arrayBuffer());
    }));
    return await Promise.race([decoding,cancelled]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort',cancel);
  }
}

// Each arrangement shares the tempo, bar count and loop length of its partner.
// Play both on the same hardware clock. A frame drop can delay a mix update,
// but cannot shift either arrangement out of phase.
export async function decodeBeach(ctx,urls,controller,minSeconds=72) {
  const tracks=await decodeTracks(ctx,urls,controller,15000);
  const rate=tracks[0].sampleRate;
  let end=Math.min(...tracks.map(track=>track.length));
  if (end<rate*minSeconds || tracks.some(track=>track.length-end>rate*.05)) throw Error('Incomplete score');
  // WebKit may leave half a silent MP3 frame at the end of an exact-length
  // loop. Trim both parts identically and splice the first 4 ms into the tail.
  for (const track of tracks) {
    const pcm=track.getChannelData(0);
    if (!pcm.subarray(0,rate).some(sample=>Math.abs(sample)>.0001)) throw Error('Silent score');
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

export function startBeach(ctx,bus,audio,offset,night,interrupt,handoff=false,fade=.055) {
  const {tracks,start,end}=audio;
  const lead=handoff?.008:.018,when=ctx.currentTime+lead;
  const position=(offset+(handoff?lead:0))%(end-start);
  const output=ctx.createGain();
  output.gain.setValueAtTime(0,when);
  output.gain.linearRampToValueAtTime(1,when+.018);
  output.connect(bus);
  function voice(track) {
    const node=ctx.createBufferSource(),level=ctx.createGain();
    node.buffer=track;
    node.loop=true;
    node.loopStart=start;
    node.loopEnd=end;
    node.connect(level).connect(output);
    return {node,level};
  }
  const voices=tracks.map(voice);
  function mix(t,initial=false) {
    // The shared tune is slightly correlated. Ease the equal-power pair
    // down a little at the midpoint so a sunset never gets louder.
    const trim=1-.09*Math.sin(Math.PI*t);
    tracks.forEach((_,i)=>{
      const {level}=voices[i];
      const gain=tracks.length===1 ? 1 : trim*(i ? Math.sin(t*Math.PI/2) : Math.cos(t*Math.PI/2));
      if (initial) level.gain.value=gain;
      else level.gain.setTargetAtTime(gain,ctx.currentTime,fade);
    });
  }
  mix(night,true);
  try {
    for (const {node} of voices) {
      if (interrupt) node.onended=interrupt;
      node.start(when,start+position);
    }
  } catch (error) {
    output.disconnect();
    for (const {node} of voices) {
      node.onended=null;
      try {node.stop();} catch { /* Never started. */ }
    }
    throw error;
  }
  // A separately downloaded solo can join mid-bar. Share the loop points,
  // clock and output with the pair, but leave its gain out of the crossfade.
  let solo,volume=0;
  function addSolo(track) {
    if (solo || track.duration<end || track.duration-end>.05) return;
    const part=voice(track);
    part.level.gain.value=0;
    const at=Math.max(when,ctx.currentTime+.008);
    try {part.node.start(at,start+(position+at-when)%(end-start));}
    catch {part.node.disconnect();part.level.disconnect();return;}
    voices.push(part);
    solo=part.level.gain;
  }
  function setSolo(target) {
    if (!solo) return false;
    if (target!==volume) {
      const t=ctx.currentTime,value=solo.value;
      solo.cancelScheduledValues(t);
      solo.setValueAtTime(value,t);
      solo.linearRampToValueAtTime(target,t+(target?.018:.012));
      volume=target;
    }
    return target>0;
  }
  return {
    context:ctx, duration:end-start, started:when-position, mix, addSolo,setSolo,
    stop(){for(const {node} of voices){node.onended=null;node.stop();}},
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
    // A tritone siren in two pairs. The lower pulse cuts through the
    // high, consonant pickup sounds even on a single phone speaker.
    for (const [i,f] of [932,659,932,659].entries()) {
      const t=i*.174;
      tone(f,f*.97,.207,t,'triangle',.135);
      tone(f/2,f*.485,.18,t,'square',.053);
      tone(f*2,f*1.94,.138,t,'sine',.038);
    }
  } else if (kind==='rush') {
    // Water forced aside as the eel accelerates, then a falling whistle.
    sweep(480,3900,.34,0,.128,.24);
    sweep(3200,390,.34,.126,.032,.17);
    tone(294,108,.34,0,'triangle',.145);
    tone(1250,242,.29,.14,'sine',.093);
  } else if (kind==='shock') {
    tone(219,61,.32,0,'triangle',.158);
    for (const [i,f] of [1280,980,650,430].entries()) {
      tone(f,f*.28,.104,i*.057,'sawtooth',.085);
      sweep(4400,880,.08,i*.057,.004,.116);
    }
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
