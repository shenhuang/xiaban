// Source URLs are Apple Music's public previews, streamed only when the
// corresponding runner is active and sound is enabled.
const songs = [
  {label:'卓依婷 · 恭喜恭喜',
   file:'126/v4/5f/fc/43/5ffc43fd-2f36-7a13-aaca-7bd539c109de/mzaf_6901964501544610158.plus.aac.p.m4a'},
  {label:'祖海 · 好运来',
   file:'221/v4/95/0f/02/950f02e9-b994-4204-2148-cfe8c4adaf2b/mzaf_6815904248201918195.plus.aac.p.m4a'},
  {label:'许冠杰 · 财神到',
   file:'211/v4/14/5d/f5/145df57b-69a0-b1a5-5036-58a00376fbe0/mzaf_8615667744053681425.plus.aac.p.m4a'},
  {label:'松原みき · Stay With Me',
   file:'211/v4/e1/28/78/e1287879-74f1-660b-34b7-ad323a612056/mzaf_16413173230631267645.plus.aac.p.m4a'}
];

export function chooseFestival(previous,random=Math.random) {
  const roll=random();
  if (previous===2) return roll<.5 ? 0 : 1;
  // 95% of selections follow a common song. Drawing the rare song on
  // 1/19 of those gives it a 5% overall share with no consecutive repeats.
  if (previous===0 || previous===1) return roll<1/19 ? 2 : 1-previous;
  return roll<.05 ? 2 : roll<.525 ? 0 : 1;
}

export function createMusic(player,read,store) {
  let current=-1, active=false, theme='', last=Number(read('last-festival-song',-1));
  const failures=new Set();
  function load(i) {
    const track=songs[i];
    current=i;
    player.dataset.track=track.label;
    player.loop=i===3;
    player.volume=.35;
    player.src='https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview'+track.file;
  }
  function play() {
    if (!active || document.hidden || !player.paused) return;
    player.play().catch(()=>{ /* The game also works when media is blocked. */ });
  }
  function advance() {
    let next=chooseFestival(last);
    if (failures.has(next)) next=[0,1,2].find(i=>i!==last && !failures.has(i));
    if (next===undefined) return;
    load(next);
    play();
  }
  player.addEventListener('playing',()=>{
    if (current>=0 && current<3) {
      last=current;
      store('last-festival-song',last);
    }
  });
  player.addEventListener('ended',()=>{
    if (active && theme==='festival' && player.ended) advance();
  });
  player.addEventListener('error',()=>{
    if (active && theme==='festival' && player.error && !failures.has(current)) {
      failures.add(current);
      advance();
    }
  });
  return (runner,enabled,newRun=false)=>{
    const next=runner?.fortune?'festival':runner?.tokyo?'tokyo':'';
    active=Boolean(next && enabled);
    if (!active) {
      player.pause();
      if (newRun) {current=-1;theme='';}
      return;
    }
    if (newRun || theme!==next || current<0 || player.error) {
      failures.clear();
      theme=next;
      if (theme==='festival') return advance();
      load(3);
    } else if (player.ended && theme==='festival') return advance();
    play();
  };
}
