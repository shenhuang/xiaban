// Keep the game and its selected course alive when opening from the roster.
// A direct visit to self.html uses the same editor without booting the game.
let styles, moduleAttempt=0;

function loadStyles() {
  if (!styles) styles=new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href=new URL('./self-editor.css?v=night43',import.meta.url).href;
    link.onload=resolve;
    link.onerror=()=>{
      styles=null;
      link.remove();
      reject(Error('editor styles'));
    };
    document.head.append(link);
  });
  return styles;
}

export function openStudio(options) {
  const wait=document.createElement('dialog');
  wait.id='selfWait';
  wait.className='entryLoad';
  wait.setAttribute('aria-label','准备自定义角色');
  wait.innerHTML=`<div class="entryPanel">
    <img src="./assets/night-title.webp" alt="漫游家夜跑">
    <p role="status" tabindex="-1" autofocus>正在准备自定义角色…</p>
    <i aria-hidden="true"></i>
    <div class="entryActions"><button type="button">返回选角</button><button type="button" class="action" hidden>重试</button></div>
  </div>`;
  const [back,retry]=wait.querySelectorAll('button');
  back.onclick=()=>wait.close();
  const status=wait.querySelector('p');
  let attempt=0, timer;
  function stop() {
    clearTimeout(timer);
    attempt++;
    wait.remove();
  }
  wait.onclose=()=>{stop();options.onClose();};
  document.body.append(wait);
  wait.showModal();
  retry.onclick=async()=>{
    const token=++attempt;
    retry.hidden=true;
    wait.querySelector('i').hidden=false;
    status.textContent='正在准备自定义角色…';
    const failed=()=>{
      if (token!==attempt || !wait.open) return;
      attempt++;
      clearTimeout(timer);
      status.textContent=navigator.onLine?'素材加载失败，请重试':'网络已断开，联网后可重试';
      wait.querySelector('i').hidden=true;
      retry.hidden=false;
    };
    timer=setTimeout(failed,10000);
    // A failed import is cached per URL. Only change the URL for a retry.
    const url='./self-editor.js?v=night43'+(moduleAttempt?'&retry='+moduleAttempt:'');
    try {
      const [{openSelfEditor}]=await Promise.all([import(url).catch(error=>{
        moduleAttempt++;
        throw error;
      }),loadStyles()]);
      if (!wait.open || token!==attempt) return;
      openSelfEditor(options);
      stop();
    } catch {failed();}
  };
  retry.onclick();
}
