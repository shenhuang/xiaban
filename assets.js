// A partial response belongs to this page and this exact representation only.
// A fresh 200 always replaces it, including after a deployment or a CDN miss.
const pending=new Map(), partial=new Map();
const idleMs=8000;
// Costumes only change artwork. Save data, hit tests and replays keep the runner ID.
export function spritePrefix(runner,scene) {
  return runner.power && scene==='playland' ? 'teddy-' : runner.prefix;
}
export function shoreSheet(runner,scene) {
  const prefix=spritePrefix(runner,scene);
  return runner.self || runner.id==='ziwei' || runner.surf || runner.mermaid || prefix==='teddy-' ? prefix+'cry' : 'shore-hurt';
}
export function spriteUrl(name) {
  if (name.startsWith('ziwei-') || name==='home-ziwei')
    return './assets/'+name+(name==='ziwei-avatar'?'.png':'.webp')+'?v=night74';
  if (name.startsWith('mermaid-') || name==='home-mermaid')
    return './assets/'+name+(name==='mermaid-avatar'?'.png':'.webp')+'?v=night69';
  if (name.startsWith('flight-') || name==='home-flight' || name==='shore-hurt' || name==='gym-power')
    return './assets/'+name+(name==='flight-avatar'?'.png':'.webp')+'?v=night66';
  if (name.startsWith('teddy-')) return './assets/'+name+(name==='teddy-avatar'?'.png':'.webp')+'?v=night62';
  if (name==='hound' || name==='hound-rest' || name==='chase-hurt') return './assets/'+name+'.webp?v=night52';
  if (['bao-avatar','bao-fall','cy-avatar','diver-avatar','seal-avatar','seal-faces'].includes(name)) {
    return './assets/'+name+'.png?v=night59';
  }
  if (name==='home-bao' || name==='home-cy' || name==='cy-snacks' ||
      /^(bao|cy)-(jogger|dumbbell-lift|cry)$/.test(name)) return './assets/'+name+'.webp?v=night59';
  if (name.startsWith('home-')) return './assets/'+name+'.webp?v=night42';
  // Lossless action sheets. Keep the individual PNGs for older clients.
  if (/(?:^|-)(?:jogger|dumbbell-lift|cry|sit)$/.test(name) ||
      ['duo-buddy','power-punch','flight-flight','duo-urchin','surf-swim','sophia-think'].includes(name)) {
    return './assets/'+name+'.webp?v=night43';
  }
  const suffix=name.startsWith('bao-') ? '?v=night12' : name==='coupe' ? '?v=night71' : name==='taxi' ? '?v=night8' : '';
  return './assets/'+name+'.png'+suffix;
}

function revision(headers) {
  const tag=headers.get('etag');
  return tag?.startsWith('"') ? tag : headers.get('last-modified');
}
async function transfer(url,notify,reload,priority) {
  const prior=partial.get(url);
  const headers=prior ? {Range:'bytes='+prior.size+'-','If-Range':prior.revision} : {};
  const request=new AbortController();
  let timer;
  const stop=()=>request.abort();
  function pulse() {
    clearTimeout(timer);
    timer=setTimeout(stop,idleMs);
  }
  window.addEventListener('offline',stop);
  try {
    pulse();
    const response=await fetch(url,{headers,priority,signal:request.signal,cache:prior?'no-store':reload?'reload':'default'});
    pulse();
    const h=response.headers, rev=revision(h);
    const encoding=h.get('content-encoding');
    let file;
    if (response.status===206) {
      const match=/^bytes ([0-9]+)-([0-9]+)\/([0-9]+)$/i.exec(h.get('content-range')||'');
      if (!prior || !match || Number(match[1])!==prior.size || Number(match[2])!==prior.total-1 ||
          Number(match[3])!==prior.total || (rev && rev!==prior.revision) || (encoding && encoding!=='identity')) {
        partial.delete(url);
        stop();
        throw Error('Invalid range');
      }
      file=prior;
    } else if (response.status===200) {
      partial.delete(url);
      const total=(!encoding || encoding==='identity') ? Number(h.get('content-length')) : 0;
      file={size:0,total,revision:rev,parts:[],type:h.get('content-type')||'application/octet-stream'};
    } else {
      if (response.status===416 || response.status===412) partial.delete(url);
      stop();
      throw Error('HTTP '+response.status);
    }
    const reader=response.body?.getReader?.();
    if (!reader) {
      file.parts.push(await response.arrayBuffer());
    } else {
      for (;;) {
        const {done,value}=await reader.read();
        if (done) break;
        if (!value.length) continue;
        pulse();
        file.parts.push(value);
        file.size+=value.length;
        if (file.revision && file.size<file.total) partial.set(url,file);
        else partial.delete(url);
        notify(file.size,file.total);
      }
      if (file.total && file.size!==file.total) throw Error('Incomplete response');
    }
    partial.delete(url);
    return new Blob(file.parts,{type:file.type});
  } finally {
    window.removeEventListener('offline',stop);
    clearTimeout(timer);
  }
}
async function loadImage(url,notify,reload,priority) {
  const blob=await transfer(url,notify,reload,priority);
  const src=URL.createObjectURL(blob);
  let timer;
  try {
    const image=new Image();
    image.src=src;
    await Promise.race([image.decode(),new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('Image decode timeout')),idleMs);
    })]);
    return image;
  } finally {
    clearTimeout(timer);
    URL.revokeObjectURL(src);
  }
}

export function decodeImage(url,notify=()=>{},reload=false,priority='auto') {
  if (!pending.has(url)) {
    const task=loadImage(url,notify,reload,priority).finally(()=>pending.delete(url));
    pending.set(url,task);
  }
  return pending.get(url);
}

export function createLoader(art) {
  const el=id=>document.getElementById(id);
  const screen=el('loadingScreen'), retry=el('loadRetry'), home=el('loadHome'), info=el('loadingInfo');
  let current=null;
  return function prepare({label,images,scene,begin,complete,back}) {
    current?.();
    const jobs=[];
    let closed=false;
    function add(run) {jobs.push({run,progress:0,attempts:0,status:'queued',bytes:0,total:0});}
    for (const name of new Set(images)) if (!art[name]) {
      add(async (notify,reload)=>{
        const image=await decodeImage(spriteUrl(name),notify,reload);
        if (!closed) art[name]=image;
      });
    }
    if (scene && !scene.ready()) add(scene.load);
    if (!jobs.length) {screen.hidden=true;complete();return;}
    begin();
    let active=0,done=0,percent=0,offline=!navigator.onLine;
    let lastByte=performance.now(),hint='';
    // The previous scene is already hidden. Paint feedback on the next frame.
    screen.hidden=false;
    const clock=setInterval(render,450);
    const timers=new Set();
    el('loadingTitle').textContent=label;
    retry.hidden=true;
    home.hidden=!back;
    current=close;
    function close() {
      closed=true;
      clearInterval(clock);
      for (const id of timers) clearTimeout(id);
      window.removeEventListener('online',online);
      window.removeEventListener('offline',disconnected);
      document.removeEventListener('visibilitychange',recheck);
      retry.onclick=home.onclick=null;
      current=null;
      screen.hidden=true;
    }
    function render() {
      if (closed) return;
      const sum=jobs.reduce((n,j)=>n+j.progress,0);
      percent=done===jobs.length?100:Math.min(99,Math.max(percent,Math.floor(100*sum/jobs.length)));
      const value=percent+'%';
      if (el('loadingPercent').textContent!==value) el('loadingPercent').textContent=value;
      el('loadingFill').style.width=value;
      el('loadingTrack').setAttribute('aria-valuenow',percent);
      const failed=jobs.filter(j=>j.status==='failed').length;
      const stalled=performance.now()-lastByte>2600;
      const waiting=jobs.some(j=>j.status==='backoff');
      const remaining=jobs.length-done;
      let text='正在准备夜跑… '+done+' / '+jobs.length;
      const large=jobs.filter(j=>j.status==='loading' && j.bytes>0 && j.total>j.bytes).sort((a,b)=>b.total-a.total)[0];
      if (offline) text='网络已断开，恢复后自动继续';
      else if (failed) text='还有 '+failed+' 份素材没加载好，已保留进度';
      else if (waiting) text='连接中断，正在自动重试…';
      else if (stalled) text='正在等待网络响应，还剩 '+remaining+' 份';
      else if (large && remaining<=4) text='还剩 '+remaining+' 份 · '+Math.floor(large.bytes/1024)+' / '+Math.ceil(large.total/1024)+' KB';
      if (text!==hint) {hint=text;info.textContent=text;}
      retry.hidden=offline || !failed;
    }
    function disconnected() {
      offline=true;
      screen.hidden=false;
      render();
    }
    function retryFailed() {
      for (const job of jobs) if (job.status==='failed') {
        job.status='queued';
        job.attempts=0;
      }
      lastByte=performance.now();
      pump();
    }
    function online() {
      offline=false;
      retryFailed();
    }
    function recheck() {
      if (!document.hidden && offline && navigator.onLine) online();
    }
    async function work(job) {
      job.status='loading';
      active++;
      try {
        await job.run((bytes,total)=>{
          if (closed) return;
          lastByte=performance.now();
          job.bytes=bytes;job.total=total;
          if (total) job.progress=Math.min(.98,bytes/total);
        },job.started);
        if (closed) return;
        job.progress=1;
        job.status='done';
        lastByte=performance.now();
        done++;
      } catch {
        if (closed) return;
        job.started=true;
        if (offline || !navigator.onLine) {
          job.status='queued';
          offline=true;
        } else if (++job.attempts<3) {
          job.status='backoff';
          const id=setTimeout(()=>{
            timers.delete(id);
            job.status='queued';
            pump();
          },job.attempts===1?450:1400);
          timers.add(id);
        } else job.status='failed';
      } finally {
        active--;
        pump();
      }
    }
    function pump() {
      if (closed) return;
      if (done===jobs.length) {render();close();complete();return;}
      if (!offline) for (const job of jobs) {
        if (active>=6) break;
        if (job.status==='queued') work(job);
      }
      render();
    }
    window.addEventListener('online',online);
    window.addEventListener('offline',disconnected);
    document.addEventListener('visibilitychange',recheck);
    retry.onclick=retryFailed;
    home.onclick=()=>{close();back?.();};
    pump();
  };
}
