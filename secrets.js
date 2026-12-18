// One card per runner. Secret forms replace the artwork on that same card.
export function createRoster({roster,runners,variants,art,warmPreview,preview,heartRow,read,store,sound,reduced,progress,slot,editSelf,lockedCourse}) {
  let standardOnly=false, preferred;
  let chosen, lastCard, count=0, lastTime=0;
  const cardFace='<div class="runnerFace"><canvas class="portrait" aria-hidden="true" style="image-rendering:pixelated"></canvas><span class="runnerName"></span><div class="lifePreview"></div><b aria-hidden="true">✓</b></div>';
  const options=new Map(), faces=new Map(), unlocked=new Set();
  const baseId=r=>r.self ? 'self' : r.base || r.id;
  const active=r=>faces.get(baseId(r));
  // unlocked-cy already belongs to the ordinary three-meal unlock.
  const unlockKey=id=>'unlocked-'+(['chen','cy','bao'].includes(id)?variants[id].id:id);
  function sort() {
    // Stable ties keep the original roster order for legacy saves. Sort the
    // base cards, leaving the displayed forms and their event handlers intact.
    const cards=runners.filter(r=>options.has(r.id)).map(r=>({
      card:options.get(r.id),hidden:Boolean(r.hidden),order:progress.order(r.id)
    }));
    const custom=options.get('self');
    if (custom) cards.push({card:custom,hidden:false,order:slot.runner?progress.order('self'):Infinity});
    cards.sort((a,b)=>a.hidden-b.hidden || a.order-b.order);
    const focused=document.activeElement;
    let changed=false;
    cards.forEach(({card},i)=>{
      if (roster.children[i]===card) return;
      roster.insertBefore(card,roster.children[i] || null);
      if (focused===card) card.focus({preventScroll:true});
      changed=true;
    });
    if (changed && chosen) reveal();
  }
  function reveal() {
    const card=options.get(baseId(chosen));
    if (!card || roster.scrollHeight<=roster.clientHeight) return;
    const a=card.getBoundingClientRect(),b=roster.getBoundingClientRect();
    if (a.top<b.top+3) roster.scrollTop+=a.top-b.top-3;
    if (a.bottom>b.bottom-5) roster.scrollTop+=a.bottom-b.bottom+5;
  }
  // A delayed unlock may finish after another tap, a sprint selection or
  // closing the picker. Only update the card if it still shows that form.
  const displayed=new WeakMap();
  function portrait(card,runner) {
    displayed.set(card,runner);
    const image=art[runner.prefix+'avatar'], canvas=card.querySelector('.portrait');
    if (!image) {
      card.dataset.loading='•••';
      warmPreview(runner).then(loaded=>{
        if (displayed.get(card)!==runner) return;
        if (loaded) portrait(card,runner);
        else card.dataset.loading='重试';
      });
      return;
    }
    delete card.dataset.loading;
    if (!runner.self && canvas.dataset.runnerId===runner.id) return;
    if (runner.surf) {
      // drawSurfCard uses the original portrait to animate a separate rider.
      image.className='portrait';
      image.alt='';
      image.dataset.runnerId=runner.id;
      canvas.replaceWith(image);
      return;
    }
    canvas.width=image.naturalWidth || image.width;
    canvas.height=image.naturalHeight || image.height;
    canvas.getContext('2d').drawImage(image,0,0);
    delete canvas.dataset.still;
    canvas.dataset.runnerId=runner.id;
  }
  function display(card,runner) {
    if (!runner.self && !(runner.id==='chen' && lockedCourse() && faces.has('chen')) && (!standardOnly || !faces.has(baseId(runner)))) faces.set(baseId(runner),runner);
    card.classList.toggle('awakened',Boolean(runner.base));
    card.setAttribute('aria-label','选择'+runner.name+(standardOnly?'':'，'+runner.maxLives+'颗心，'+runner.trait));
    portrait(card,runner);
    card.querySelector('.runnerName').textContent=runner.name;
    heartRow(card.querySelector('.lifePreview'),runner.maxLives);
  }
  function select(runner) {
    chosen=runner;
    for(const [id,card] of options) card.setAttribute('aria-pressed',String(id===baseId(runner)));
    preview(runner);
    reveal();
  }
  function breakCard(card) {
    // Each triangle carries a clipped copy of the original portrait, name and hearts.
    const shards=document.createElement('div');
    shards.className='shards';
    shards.setAttribute('aria-hidden','true');
    const rim=[[0,0],[24,0],[67,0],[100,0],[100,22],[100,67],[100,100],[74,100],[32,100],[0,100],[0,74],[0,37]];
    const source=card.firstElementChild;
    for(let i=0;i<rim.length;i++) {
      const [x,y]=rim[i], [u,v]=rim[(i+1)%rim.length];
      const piece=source.cloneNode(true);
      piece.querySelector('.portrait').getContext('2d').drawImage(source.querySelector('.portrait'),0,0);
      piece.style.clipPath='polygon(47% 47%,'+x+'% '+y+'%,'+u+'% '+v+'%)';
      piece.style.setProperty('--dx',((x+u)/2-47)*2.45+'%');
      piece.style.setProperty('--dy',((y+v)/2-47)*1.75+'%');
      piece.style.setProperty('--spin',((i%2?-1:1)*(38+i*9))+'deg');
      shards.append(piece);
    }
    card.append(shards);
    window.setTimeout(()=>shards.remove(),850);
  }
  function add(base) {
    if (options.has(base.id)) return;
    const card=document.createElement('button');
    card.type='button';
    card.dataset.runner=base.id;
    card.innerHTML=cardFace;
    if (base.surf) {
      roster.classList.add('withSurf');
      for (const [cls,w,h] of [['rider',132,126],['breakers',96,144]]) {
        const water=document.createElement('canvas');
        water.className=cls;
        water.width=w; water.height=h;
        water.setAttribute('aria-hidden','true');
        card.firstElementChild.prepend(water);
      }
    }
    const secret=variants[base.id];
    if (secret && read(unlockKey(base.id),'')==='yes') unlocked.add(base.id);
    const saved=unlocked.has(base.id) && read('form-'+base.id,'')===secret.id;
    display(card,saved ? secret : base);
    options.set(base.id,card);
    sort();
    card.addEventListener('click',()=>{
      sound('menu');
      if (card.dataset.loading==='重试') {
        const runner=displayed.get(card);
        portrait(card,runner);
        return select(runner);
      }
      if (standardOnly || (secret?.chase && lockedCourse())) return select(base);
      const now=performance.now();
      count=lastCard===base.id && now-lastTime<1400 ? count+1 : 1;
      lastCard=base.id;
      lastTime=now;
      if (secret && read(unlockKey(base.id),'')==='yes') unlocked.add(base.id);
      if (secret && !unlocked.has(base.id)) {
        if (secret.diver || secret.duo || secret.seal || secret.chase) return select(base);
        if (count<10) {
          card.dataset.rumble=count>=3 ? 'heavy' : 'light';
          const intensity=count>=3 ? 5 : 1.6;
          const motion=card.firstElementChild;
          motion.getAnimations().forEach(anim=>anim.cancel());
          if (!reduced) motion.animate([0,-1,1,-.7,.6,0].map(n=>({
            transform:'translate('+n*intensity+'px,'+Math.abs(n)*-intensity*.48+'px) rotate('+n*intensity*.65+'deg)'
          })),{duration:count>=3?280:160,easing:'steps(2,end)'});
        } else {
          delete card.dataset.rumble;
          unlocked.add(base.id);
          store(unlockKey(base.id),'yes');
          breakCard(card);
          display(card,secret);
          sound('finish');
        }
      } else if (secret && baseId(chosen)===base.id) {
        card.querySelector('.shards')?.remove();
        display(card,active(base)===secret ? base : secret);
      }
      select(active(base));
    });
  }
  const custom=document.createElement('button');
  custom.type='button';
  custom.dataset.runner='self';
  options.set('self',custom);
  function updateSelf() {
    const runner=slot.runner;
    if (!runner) {
      custom.innerHTML='<div class="runnerFace selfEmpty" aria-hidden="true"><span>+</span></div>';
      custom.setAttribute('aria-label','创建自定义角色');
      custom.setAttribute('aria-haspopup','dialog');
    } else {
      custom.innerHTML=cardFace;
      custom.removeAttribute('aria-haspopup');
      display(custom,runner);
    }
    sort();
  }
  custom.addEventListener('click',()=>{
    sound('menu');
    if (!slot.runner || chosen?.self) return editSelf();
    select(slot.runner);
  });
  updateSelf();
  return {
    // Sprint displays a base form but keeps the preferred form for other
    // modes. Resolve that preference before loading or committing anything.
    get selection(){
      if (!standardOnly || chosen.self) return chosen;
      return baseId(preferred)===chosen.id ? preferred : active(chosen);
    },
    add,
    updateSelf,
    sort,
    reveal,
    open(current,standard=false,preference=current) {
      standardOnly=standard;
      preferred=preference;
      roster.classList.toggle('standard',standardOnly);
      sort();
      count=0;
      lastCard=null;
      for (const [id,card] of options) {
        if (id==='self') continue;
        delete card.dataset.rumble;
        card.querySelector('.shards')?.remove();
        const runner=standardOnly || (variants[id]?.chase && lockedCourse()) ? runners.find(r=>r.id===id) : id===baseId(current) ? current : faces.get(id);
        display(card,runner);
      }
      select(current);
    },
    confirm(next) {
      if (!standardOnly && !next.self) {
        for(const [id,runner] of faces) store('form-'+id,runner.id);
      }
      standardOnly=false;
      store('runner',next.id);
      return next;
    }
  };
}
