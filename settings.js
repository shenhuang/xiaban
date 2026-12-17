// The range controls use whole percentages. Audio gains and preferences use 0..1.
export function createSettings({read,store,onChange,onPreview,onClose,isEnabled,enable}) {
  const byId=id=>document.getElementById(id);
  const dialog=byId('audioSettings');
  const module=byId('gameModule');
  if (module) byId('gameVersion').textContent=new URL(module.src).searchParams.get('v') || '';
  const unmute=byId('enableSound');
  const controls=byId('audioControls');
  const musicRow=byId('musicVolume').closest('.volume-row');
  function layout() {
    if (!dialog.open) return;
    // Keep the original height through the music row in either orientation.
    // Additional settings below it scroll without displacing the footer.
    const height=musicRow.getBoundingClientRect().bottom-controls.getBoundingClientRect().top+controls.scrollTop;
    controls.style.maxHeight=height+'px';
    dialog.classList.toggle('scrollable',controls.scrollHeight>controls.clientHeight+1);
  }
  const overflow=new ResizeObserver(()=>{if (dialog.open) requestAnimationFrame(layout);});
  overflow.observe(dialog);
  overflow.observe(controls);
  overflow.observe(musicRow);
  const defaults={music:50,effects:50};
  // Earlier resets persisted both sliders, even if neither was ever edited.
  // Recognize those exact presets only once, before any new slider changes.
  const savedMusic=read('music-volume',null), savedEffects=read('effects-volume',null);
  let centered=read('audio-mix','')==='centered';
  const oldDefault=!centered && Number(savedMusic)===.70 && [.70,.95].includes(Number(savedEffects));
  const levels={};
  const lastPreview={music:-Infinity,effects:-Infinity};
  function render(key,percent) {
    const slider=byId(key+'Volume');
    levels[key]=percent/100;
    slider.value=String(percent);
    slider.setAttribute('aria-valuetext',percent+'%');
    slider.parentElement.style.setProperty('--level',percent+'%');
    byId(key+'Percent').value=percent+'%';
  }
  function save(key,percent) {
    render(key,percent);
    store(key+'-volume',levels[key]);
    if (!centered) {
      store('audio-mix','centered');
      centered=true;
    }
  }
  function sample(key) {
    const now=performance.now();
    if (!dialog.open || !isEnabled() || now-lastPreview[key]<180) return;
    lastPreview[key]=now;
    onPreview(key);
  }
  for (const key of Object.keys(defaults)) {
    const saved=Number((key==='music'?savedMusic:savedEffects) ?? defaults[key]/100);
    if (oldDefault) save(key,defaults[key]);
    else render(key,Number.isFinite(saved) && saved>=0 && saved<=1 ? Math.round(saved*100) : defaults[key]);
    const slider=byId(key+'Volume');
    slider.addEventListener('input',()=>{
      save(key,slider.valueAsNumber);
      onChange(levels.music,levels.effects);
      sample(key);
    });
    // Tapping the current value should also allow a fresh sound check.
    slider.addEventListener('click',()=>sample(key));
  }
  unmute.addEventListener('click',()=>{
    enable();
    unmute.hidden=isEnabled();
    if (unmute.hidden) {
      layout();
      byId('effectsVolume').focus({preventScroll:true});
      sample(levels.effects?'effects':'music');
    }
  });
  byId('resetAudio').addEventListener('click',()=>{
    for(const key of Object.keys(defaults)) save(key,defaults[key]);
    onChange(levels.music,levels.effects);
    sample('effects');
  });
  byId('audioDone').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.addEventListener('close',()=>{
    onClose();
    byId('settings').focus({preventScroll:true});
  });
  return {
    get music(){return levels.music;},
    get effects(){return levels.effects;},
    open(){
      if (dialog.open) return;
      unmute.hidden=isEnabled();
      lastPreview.music=lastPreview.effects=-Infinity;
      dialog.showModal();
      dialog.scrollTop=0;
      controls.scrollTop=0;
      layout();
    }
  };
}
