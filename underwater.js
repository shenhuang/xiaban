// Only the music crosses the waterline. Keep the original beat and stereo
// image, with two quiet, dark reflections behind the submerged track.
export function waterMusic(ctx,output) {
  const input=ctx.createGain(),dry=ctx.createGain(),wet=ctx.createGain();
  input.connect(dry).connect(output);
  wet.gain.value=0;
  wet.connect(output);
  const low=ctx.createBiquadFilter();
  low.type='lowpass';
  low.frequency.value=860;
  low.Q.value=-2.5;
  const body=ctx.createBiquadFilter();
  body.type='peaking';
  body.frequency.value=335;
  body.Q.value=.95;
  body.gain.value=1.8;
  input.connect(low).connect(body).connect(wet);
  for (const [seconds,level] of [[.043,.15],[.096,.085]]) {
    const echo=ctx.createDelay(.12),gain=ctx.createGain();
    echo.delayTime.value=seconds;
    gain.gain.value=level;
    low.connect(echo).connect(gain).connect(wet);
  }
  function submerge(under,immediate=false) {
    const now=ctx.currentTime;
    for (const [param,target] of [[dry.gain,under?0:1],[wet.gain,under?.81:0]]) {
      param.cancelScheduledValues(now);
      if (immediate) param.setValueAtTime(target,now);
      else param.setTargetAtTime(target,now,under?.055:.095);
    }
  }
  return {input,submerge};
}
