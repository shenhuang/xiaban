// Each request is shared by everyone who needs it. Failed jobs leave the cache
// so a retry downloads only missing files, even if a late response arrives.
const pending = new Map();
export function spriteUrl(name) {
  const suffix=name.startsWith('bao-') ? '?v=night12' : ['taxi','coupe'].includes(name) ? '?v=night8' : '';
  return './assets/'+name+'.png'+suffix;
}
export function decodeImage(url) {
  if (!pending.has(url)) {
    const task = new Promise((resolve,reject)=>{
      const image=new Image();
      const timeout=setTimeout(()=>{
        image.src='';
        reject(new Error('Image timeout: '+url));
      },18000);
      image.src=url;
      image.decode().then(()=>resolve(image),reject).finally(()=>clearTimeout(timeout));
    });
    pending.set(url,task);
    task.then(()=>pending.delete(url),()=>pending.delete(url));
  }
  return pending.get(url);
}

export function createLoader(art) {
  const el=id=>document.getElementById(id);
  const screen=el('loadingScreen');
  const retry=el('loadRetry');
  const home=el('loadHome');
  let version=0;
  function sprite(name) {
    if (art[name]) return Promise.resolve();
    return decodeImage(spriteUrl(name)).then(image=>{art[name]=image;});
  }
  function showProgress(done,count) {
    const percent=Math.round(done*100/count);
    el('loadingPercent').textContent=percent+'%';
    el('loadingFill').style.width=percent+'%';
    el('loadingTrack').setAttribute('aria-valuenow',percent);
  }
  function prepare({label,images,scene,begin,complete,back,quiet=false,failed}) {
    const id=++version;
    const jobs=[...new Set(images)].filter(name=>!art[name]).map(name=>()=>sprite(name));
    if (scene && !scene.ready()) jobs.push(scene.load);
    if (!jobs.length) {
      screen.hidden=true;
      complete();
      return;
    }
    if (quiet) {
      Promise.all(jobs.map(job=>job())).then(()=>{
        if (id===version) complete();
      },()=>{
        if (id===version) failed();
      });
      return;
    }
    begin();
    let done=0;
    const show=()=>{screen.hidden=false;};
    const timer=setTimeout(show,160);
    el('loadingTitle').textContent=label;
    el('loadingInfo').textContent='正在准备夜跑…';
    retry.hidden=home.hidden=true;
    showProgress(0,jobs.length);
    Promise.all(jobs.map(job=>job().then(()=>{
      if (version===id) showProgress(++done,jobs.length);
    }))).then(()=>{
      clearTimeout(timer);
      if (version!==id) return;
      screen.hidden=true;
      complete();
    },()=>{
      clearTimeout(timer);
      if (version!==id) return;
      version++;
      show();
      el('loadingInfo').textContent='有素材没赶上，点重试继续加载';
      retry.hidden=false;
      home.hidden=!back;
      retry.onclick=()=>prepare({label,images,scene,begin,complete,back});
      home.onclick=()=>{version++;screen.hidden=true;back();};
    });
  }
  prepare.preload=(images,scene)=>{
    for (const name of images) sprite(name).catch(()=>{});
    if (scene && !scene.ready()) scene.load().catch(()=>{});
  };
  return prepare;
}
