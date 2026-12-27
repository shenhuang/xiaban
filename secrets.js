import {unlockKey,rosterIds,nextForm} from './runners.js?v=night126';
import {drawHoundCard} from './hound-card.js?v=night126';
import {roleCard,fillRoleCard,nameRoleCard} from './role-card.js?v=night59';

// One card per runner. Secret forms replace the artwork on that same card.
export function createRoster({roster,runners,variants,art,available,warmPreview,portraitKey,preview,heartRow,read,store,sound,progress,slot,editSelf,lockedCourse,snowOnly,canPlayDog=()=>false}) {
  let standardOnly=false, preferred;
  let chosen;
  function portraitCanvas() {
    const canvas=document.createElement('canvas');
    canvas.className='portrait';
    return canvas;
  }
  const options=new Map(), faces=new Map(), changedForms=new Set();
  const baseId=r=>r.self ? 'self' : r.base || r.id;
  const active=r=>faces.get(baseId(r));
  function sort() {
    const cards=rosterIds(progress,r=>options.has(r.id)).map(id=>options.get(id));
    // Both the empty slot and a saved selfie follow all unlocked runners.
    cards.push(custom);
    const focused=document.activeElement;
    let changed=false;
    cards.forEach((card,i)=>{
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
  function portrait(card,runner,warmed=false) {
    displayed.set(card,runner);
    const key=portraitKey(runner), image=art[key], canvas=card.querySelector('.portrait');
    if ((image || runner.dog) && !runner.self && !warmed) warmPreview(runner);
    if (!image && !runner.dog) {
      card.dataset.loading='•••';
      if (canvas.dataset.runnerId!==runner.id) {
        delete canvas.dataset.runnerId;
        canvas.width=canvas.width;
      }
      warmPreview(runner).then(loaded=>{
        if (displayed.get(card)!==runner) return;
        if (loaded) portrait(card,runner,true);
        else card.dataset.loading='重试';
      });
      return;
    }
    delete card.dataset.loading;
    if (!runner.self && canvas.dataset.runnerId===runner.id && canvas.dataset.portrait===key) return;
    canvas.dataset.portrait=key;
    if (runner.surf) {
      // drawSurfCard uses the original portrait to animate a separate rider.
      image.className='portrait';
      image.alt='';
      image.dataset.runnerId=runner.id;
      image.dataset.portrait=key;
      canvas.replaceWith(image);
      return;
    }
    if (runner.dog) drawHoundCard(canvas,image,1.8);
    else {
      canvas.width=image.naturalWidth || image.width;
      canvas.height=image.naturalHeight || image.height;
      canvas.getContext('2d').drawImage(image,0,0);
    }
    delete canvas.dataset.still;
    canvas.dataset.runnerId=runner.id;
  }
  function display(card,runner) {
    if (!runner.self && !(runner.id==='chen' && lockedCourse() && faces.has('chen')) && (!standardOnly || !faces.has(baseId(runner)))) faces.set(baseId(runner),runner);
    card.classList.toggle('awakened',Boolean(runner.base));
    const lives=snowOnly()?4:runner.maxLives;
    card.setAttribute('aria-label','选择'+runner.name+(runner.dog?'，限时追上小陈':standardOnly?'':'，'+lives+'颗心，'+runner.trait));
    portrait(card,runner);
    nameRoleCard(card,runner.name);
    // Local names are limited to four full-width glyphs. A joined emoji
    // can contain many code points but should still fit at this size.
    if (runner.self) {
      const label=card.querySelector('.runnerName');
      const units=Number(label.style.getPropertyValue('--name-units'));
      if (units>4.4) label.style.setProperty('--name-units','4.4');
    }
    const row=card.querySelector('.lifePreview');
    if (runner.dog) {
      row.dataset.layout='dog';
      const label=document.createElement('span');
      label.textContent='限时';
      row.replaceChildren(label);
    } else heartRow(row,lives);
  }
  function select(runner) {
    chosen=runner;
    for(const [id,card] of options) card.setAttribute('aria-pressed',String(id===baseId(runner)));
    preview(runner);
    reveal();
  }
  function savedForm(base) {
    const secret=variants[base.id];
    return secret && available(secret) && read('form-'+base.id,'')===secret.id ? secret : base;
  }
  function add(base) {
    if (options.has(base.id)) return;
    const card=roleCard(portraitCanvas(),base.name,true);
    card.dataset.runner=base.id;
    if (base.surf) {
      for (const [cls,w,h] of [['rider',132,126],['breakers',96,144]]) {
        const water=document.createElement('canvas');
        water.className=cls;
        water.width=w; water.height=h;
        water.setAttribute('aria-hidden','true');
        card.querySelector('.runnerArt').prepend(water);
      }
    }
    const secret=variants[base.id];
    display(card,savedForm(base));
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
      if (secret && baseId(chosen)===base.id) {
        const next=nextForm(base,active(base),available,canPlayDog);
        if (next===active(base)) return select(next);
        changedForms.add(base.id);
        display(card,next);
      }
      select(active(base));
    });
  }
  const custom=roleCard();
  custom.dataset.runner='self';
  options.set('self',custom);
  function updateSelf() {
    const runner=slot.runner;
    if (!runner) {
      fillRoleCard(custom);
      custom.setAttribute('aria-label','创建自定义角色');
      custom.setAttribute('aria-haspopup','dialog');
    } else {
      fillRoleCard(custom,portraitCanvas(),runner.name,true);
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
      // Only the current visit owns these previews. Back, Escape and a
      // locked challenge must never leak another visit's temporary form.
      changedForms.clear();
      faces.clear();
      for (const base of runners) if (options.has(base.id)) faces.set(base.id,savedForm(base));
      roster.classList.toggle('standard',standardOnly);
      sort();
      for (const [id,card] of options) {
        card.hidden=snowOnly() && id!=='ziwei' && id!=='self';
        if (id==='self') {
          if (slot.runner) display(card,slot.runner);
          continue;
        }
        if (card.hidden) continue;
        const runner=standardOnly || (variants[id]?.chase && lockedCourse()) ? runners.find(r=>r.id===id) : id===baseId(current) ? current : faces.get(id);
        display(card,runner);
      }
      select(current);
    },
    unlockPower() {
      const card=options.get('lufei'), power=variants.lufei;
      store(unlockKey(power),'yes');
      if (!standardOnly) {
        changedForms.add('lufei');
        display(card,power);
        if (chosen.id==='lufei') select(power);
      }
      return card;
    },
    confirm(next) {
      if (!lockedCourse() && !standardOnly && !next.self && !next.dog) {
        for (const id of changedForms) {
          if (faces.get(id).dog) continue;
          const form=faces.get(id).id;
          if (read('form-'+id,id)!==form) store('form-'+id,form);
        }
      }
      standardOnly=false;
      return next;
    }
  };
}
