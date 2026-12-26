// Keep the game and its selected course alive when opening from the roster.
// A direct visit to self.html uses the same editor without booting the game.
let styled=false, styleAttempt=0, moduleAttempt=0;
const suffix=n=>n?'&retry='+n:'';

function loadEditor() {
  // Importing the same URL would wait on the same stalled module. Keep
  // completed resources across opens and retire only outstanding requests.
  const url='./self-editor.min.js?v=night124'+suffix(moduleAttempt);
  let pending=true, link;
  const script=import(url).then(editor=>{pending=false;return editor;});
  const styles=styled || new Promise((resolve,reject)=>{
    link=document.createElement('link');
    link.rel='stylesheet';
    link.href=new URL('./self-editor.css?v=night124'+suffix(styleAttempt),import.meta.url).href;
    link.onload=()=>{
      link.onload=link.onerror=null;
      link=null;
      styled=true;
      resolve();
    };
    link.onerror=()=>reject(Error('editor styles'));
    document.head.append(link);
  });
  return {
    ready:Promise.all([script,styles]),
    failed:false,
    cancel() {
      if (pending) moduleAttempt++;
      if (link) {
        link.onload=link.onerror=null;
        link.remove();
        styleAttempt++;
      }
    }
  };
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
  let current, timer;
  function cancel() {
    clearTimeout(timer);
    current?.cancel();
    current=null;
  }
  wait.onclose=()=>{cancel();wait.remove();options.onClose();};
  document.body.append(wait);
  wait.showModal();
  retry.onclick=async()=>{
    if (!wait.open || (current && !current.failed)) return;
    cancel();
    const attempt=current=loadEditor();
    retry.hidden=true;
    wait.querySelector('i').hidden=false;
    status.textContent='正在准备自定义角色…';
    const failed=()=>{
      if (attempt!==current || attempt.failed || !wait.open) return;
      // The other resource may still finish while the retry prompt is open.
      clearTimeout(timer);
      attempt.failed=true;
      status.textContent=navigator.onLine?'素材加载失败，请重试':'网络已断开，联网后可重试';
      wait.querySelector('i').hidden=true;
      retry.hidden=false;
    };
    timer=setTimeout(failed,10000);
    try {
      const [{openSelfEditor}]=await attempt.ready;
      if (!wait.open || attempt!==current || attempt.failed) return;
      openSelfEditor(options);
      clearTimeout(timer);
      wait.remove();
    } catch {failed();}
  };
  retry.onclick();
}
