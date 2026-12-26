import {drawSelf,selfFace,bagEyes} from './self-art.js?v=night41';
import {roleCard} from './role-card.js?v=night59';
import {normalizeNickname} from './player-name.js?v=night101';

const looks={male:'男',female:'女',heli:'武装直升机',bag:'超市购物袋'};
const clamp=(x,limit)=>Math.min(limit,Math.max(-limit,x));
const stopTracks=stream=>stream?.getTracks().forEach(track=>track.stop());

// The runner always uses the very same square that will be saved. Guides
// sit over the square in the DOM and never become part of a photo.
export function openSelfEditor({kind,photo,name,onSave,onDelete,onClose}) {
  const existing=document.getElementById('selfEditor');
  if (existing) return existing;
  const dialog=document.createElement('dialog');
  dialog.id='selfEditor';
  dialog.setAttribute('aria-labelledby','selfTitle');
  dialog.innerHTML=`
    <section class="self-panel">
      <header>
        <div class="self-nav">
          <button class="control pickerBack" id="selfBack" aria-label="返回角色选择"><span></span></button>
          <span id="selfScroll" hidden>上下滑动</span>
        </div>
        <h2 id="selfTitle">自定义角色</h2>
        <button id="selfDelete" hidden>
          <svg viewBox="0 0 14 16" aria-hidden="true"><path fill-rule="evenodd" d="M4 0h6v2h4v2H0V2h4zM1 5h12v10h-1v1H2v-1H1zM4 7v6h2V7zM8 7v6h2V7z"/></svg>
          删除
        </button>
      </header>
      <div id="selfBody">
        <div class="self-stage">
          <div id="selfScene">
            <svg class="self-moon" viewBox="0 0 26 24" aria-hidden="true">
              <path fill="#ffbc69" d="M8 3h3v2H9v9h2v2h2v1h6v-2h2v-2h2v4h-2v2h-2v2h-3v1H8v-1H6v-2H4v-2H2V8h2V6h2V4h2z"/>
              <path fill="#fff5ad" d="M8 3h3v2H9v8h2v2h2v1h6v-1h2v-2h2v2h-1v2h-3v2h-3v1H9v-1H7v-2H5v-2H4V8h1V6h1V4h2zM19 1h1v2h2v1h-2v2h-1V4h-2V3h2z"/>
            </svg>
            <div class="self-cast">
              <div id="selfGuide" hidden>
                <canvas id="selfPhoto" width="256" height="256" tabindex="0" aria-label="拖动照片或使用方向键调整位置"></canvas>
                <span aria-hidden="true"></span>
              </div>
              <div class="self-runner">
                <svg class="self-podium" viewBox="0 0 112 22" aria-hidden="true">
                  <path fill="#090e34" d="M16 0h80v2h6v2h5v2h4v10h-4v2h-5v2h-8v2H18v-2h-8v-2H5v-2H1V6h4V4h5V2h6z"/>
                  <path fill="#4754ac" d="M3 8h106v7h-4v2h-6v1h-8v2H21v-2h-8v-1H7v-2H3z"/>
                  <path fill="#a6ebff" d="M17 2h78v2h7v2h5v2h2v2h-4v2h-6v2h-8v1H21v-1h-8v-2H7v-2H3V8h2V6h5V4h7z"/>
                  <path fill="#627ed1" d="M19 3h74v2h7v2h4v2h-6v2h-8v1H22v-1h-8V9H8V7h4V5h7z"/>
                  <path fill="#232d74" d="M33 5h46v1h6v3h-8v1H35V9h-8V6h6zM24 16h64v4H24z"/>
                  <path fill="#72fff0" d="M30 17h12v2H30zM46 17h20v2H46zM70 17h12v2H70z"/>
                </svg>
                <canvas id="selfPreview" width="192" height="176" role="img"></canvas>
              </div>
            </div>
          </div>
          <div id="selfAdjust" hidden>
            <button id="selfMinus" aria-label="缩小照片">−</button>
            <input type="range" id="selfZoom" min="1" max="4" step=".01" value="1" aria-label="缩放照片">
            <button id="selfPlus" aria-label="放大照片">+</button>
          </div>
        </div>
        <div class="self-options">
          <p id="selfTip" role="status"></p>
          <div id="selfKinds" role="group" aria-label="选择性别或造型"></div>
          <div id="selfNameField">
            <label for="selfName">角色名</label>
            <input id="selfName" type="text" placeholder="自己" maxlength="96" enterkeyhint="done"
              aria-describedby="selfNameHint selfPrivacy" autocomplete="off" autocapitalize="off"
              autocorrect="off" spellcheck="false">
            <small id="selfNameHint" role="status">4 个汉字或 8 个字母</small>
          </div>
          <footer>
            <div id="selfTools">
              <button id="selfStop" hidden>取消</button>
              <button id="selfCamera">
                <svg viewBox="0 0 22 18" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M0 4h5V2h2V0h8v2h2v2h5v12h-2v2H2v-2H0zM8 6v2H6v5h2v2h6v-2h2V8h-2V6zM9 9h4v3H9z"/></svg>
                <span>自拍</span>
              </button>
              <button id="selfPick">
                <svg viewBox="0 0 22 18" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M0 0h22v18H0zM2 2v14h18V2zM4 4h4v4H4zM4 12h2v-2h4v2h2V9h2V7h2v2h2v5H4z"/></svg>
                相册
              </button>
              <button id="selfCapture" class="action" hidden>拍下</button>
              <button id="selfSave" class="action" hidden>保存角色</button>
            </div>
            <div id="selfConfirm" hidden>
              <p>删除角色、名字和本机保存的头像？</p>
              <button id="selfKeep">取消</button>
              <button id="selfConfirmDelete">确认删除</button>
            </div>
            <p id="selfPrivacy">
              <svg viewBox="0 0 14 16" aria-hidden="true"><path fill-rule="evenodd" d="M4 0h6v2h2v5h2v9H0V7h2V2h2zm0 7h6V3H9V2H5v1H4zm2 3v3h2v-3z"/></svg>
              <span>名字和照片只存本机，</span><span>会显示在战报图里。</span>
            </p>
          </footer>
        </div>
      </div>
      <input type="file" accept="image/*" id="selfFile" hidden>
      <input type="file" accept="image/*" capture="user" id="selfNative" hidden>
      <video muted playsinline aria-hidden="true"></video>
    </section>`;
  const el=id=>dialog.querySelector('#self'+id);
  const field=el('Name'),hint=el('NameHint'),limit=hint.textContent;
  field.value=normalizeNickname(name);
  // Never truncate the in-progress spelling or replace text under the IME.
  // Show the saved form for pasted or overlong names before committing.
  let composing=false;
  function checkName() {
    if (composing) return;
    const clean=normalizeNickname(field.value);
    hint.textContent=clean===field.value.trim()?limit:'显示为'+(clean||field.placeholder);
    if (document.activeElement!==field) field.value=clean;
  }
  field.oncompositionstart=()=>{composing=true;};
  field.oncompositionend=()=>{composing=false;checkName();};
  field.oninput=field.onblur=checkName;
  field.onkeydown=e=>{
    if (e.key==='Enter' && !composing && !e.isComposing && e.keyCode!==229) {
      e.preventDefault();
      field.blur();
    }
  };
  const video=dialog.querySelector('video');
  const preview=el('Preview'), square=el('Photo'), zoom=el('Zoom');
  const guide=el('Guide'),bagCrop=selfFace('bag');
  for (const eye of bagEyes) {
    const ring=document.createElement('i');
    ring.style.left=(eye.x-bagCrop.x)/bagCrop.size*100+'%';
    ring.style.top=(eye.y-bagCrop.y)/bagCrop.size*100+'%';
    ring.style.width=2*eye.rx/bagCrop.size*100+'%';
    ring.style.height=2*eye.ry/bagCrop.size*100+'%';
    guide.querySelector('span').append(ring);
  }
  const face=square.getContext('2d',{alpha:false});
  const ctx=preview.getContext('2d');
  const crop=source=>({source,x:0,y:0,scale:1});
  let selected=kind || 'male', draft=photo?crop(photo):null, live;
  let job=0, frame, pending=false, committing=false;
  let native=!navigator.mediaDevices?.getUserMedia;
  const pointers=new Map();
  const current=()=>live||draft;
  function paint() {
    const state=current();
    if (state) {
      const {source,scale}=state;
      const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
      const size=Math.min(w,h)/scale;
      state.x=clamp(state.x,(w/size-1)/2);
      state.y=clamp(state.y,(h/size-1)/2);
      // Transparent album images must not reveal a previous capture.
      face.clearRect(0,0,256,256);
      face.drawImage(source,(w-size)/2-state.x*size,(h-size)/2-state.y*size,size,size,0,0,256,256);
    }
    ctx.clearRect(0,0,192,176);
    drawSelf(ctx,selected,state?square:null,0);
  }
  function message(text,error=false) {
    el('Tip').textContent=text;
    el('Tip').classList.toggle('warning',error);
  }
  function update() {
    const state=current(), adjusting=!!state;
    for (const b of el('Kinds').children) b.setAttribute('aria-pressed',String(selected===b.dataset.selfKind));
    preview.setAttribute('aria-label',looks[selected]+' · 角色预览');
    guide.hidden=el('Adjust').hidden=!adjusting;
    guide.classList.toggle('bag',selected==='bag');
    el('Scene').classList.toggle('adjusting',adjusting);
    el('Stop').hidden=el('Capture').hidden=!live && !pending;
    el('Capture').disabled=pending;
    el('Pick').hidden=el('Camera').hidden=!!live || pending;
    el('Save').hidden=!!live || pending;
    el('Save').textContent=draft || kind?'保存角色':'跳过拍照';
    el('Save').classList.toggle('action',!!draft || !!kind);
    el('Camera').classList.toggle('action',!draft && !kind);
    el('Camera').querySelector('span').textContent=native?'拍照':draft?'重拍':'自拍';
    el('Delete').hidden=!kind||!!live||pending;
    zoom.value=state?.scale||1;
    const align=selected==='bag'?'拖动或缩放，让双眼对准两个圈。':'拖动或缩放，让双眼对准虚线。';
    message(pending?'正在准备相机…':adjusting?align:
      kind?'正在使用默认头像，可以随时补拍。':'选好造型拍张照，跳过就用默认头像。');
    paint();
  }
  for (const [id,name] of Object.entries(looks)) {
    const icon=document.createElement('canvas');
    icon.width=192;icon.height=176;
    icon.setAttribute('aria-hidden','true');
    drawSelf(icon.getContext('2d'),id,null,0);
    const button=roleCard(icon,name);
    button.dataset.selfKind=id;
    button.onclick=()=>{selected=id;update()};
    el('Kinds').append(button);
  }

  function setScale(value) {
    const state=current();
    if (!state) return;
    const next=Math.max(1,Math.min(4,value));
    state.x*=next/state.scale;state.y*=next/state.scale;
    zoom.value=state.scale=next;
    paint();
  }
  zoom.oninput=()=>setScale(zoom.valueAsNumber);
  el('Minus').onclick=()=>setScale(zoom.valueAsNumber-.15);
  el('Plus').onclick=()=>setScale(zoom.valueAsNumber+.15);
  square.onkeydown=e=>{
    if (!current() || !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    if (e.key==='ArrowLeft') current().x-=.015;
    if (e.key==='ArrowRight') current().x+=.015;
    if (e.key==='ArrowUp') current().y-=.015;
    if (e.key==='ArrowDown') current().y+=.015;
    paint();
  };
  for (const pad of [square,preview]) {
    const span=()=>{
      const [a,b]=pointers.values();
      return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
    };
    pad.onpointerdown=e=>{
      if (!current() || e.button!==0 || pointers.size>=2) return;
      pad.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,e);
    };
    pad.onpointermove=e=>{
      const last=pointers.get(e.pointerId),state=current();
      if (!last || !state) return;
      const previous=pointers.size===2?span():0;
      pointers.set(e.pointerId,e);
      if (previous) return setScale(state.scale*span()/previous);
      const size=pad.clientWidth*(pad===preview?selfFace(selected).size/192:1);
      state.x+=(e.clientX-last.clientX)/size;
      state.y+=(e.clientY-last.clientY)/size;
      paint();
    };
    pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>pointers.delete(e.pointerId);
  }

  function stopCamera() {
    job++;
    pending=false;
    el('Save').disabled=false;
    live=null;
    cancelAnimationFrame(frame);
    stopTracks(video.srcObject);
    video.srcObject=null;
    pointers.clear();
  }
  function cancelCapture() {
    stopCamera();
    update();
  }
  function cameraError() {
    native=true;
    cancelCapture();
    message('相机未开启，请用系统拍照或从相册选取。',true);
  }
  el('Camera').onclick=async()=>{
    if (native) return el('Native').click();
    const token=++job;
    pending=true;update();
    try {
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        facingMode:{ideal:'user'},width:{ideal:720},height:{ideal:960}
      }});
      if (token!==job) return stopTracks(stream);
      const track=stream.getVideoTracks()[0];
      track.onended=()=>{if (token===job) cameraError()};
      const mirror=track.getSettings?.().facingMode!=='environment';
      video.muted=true;
      video.srcObject=stream;
      await video.play();
      if (token!==job) return;
      // Retain the last displayed frame so the shutter freezes exactly that image.
      const still=document.createElement('canvas'), capture=still.getContext('2d',{alpha:false});
      let time=-1;
      function tick() {
        if (token!==job) return;
        const w=video.videoWidth,h=video.videoHeight;
        if (w && h && video.readyState>=2 && video.currentTime!==time) {
          time=video.currentTime;
          if (still.width!==w || still.height!==h) {still.width=w;still.height=h}
          capture.setTransform(mirror?-1:1,0,0,1,mirror?w:0,0);
          try { capture.drawImage(video,0,0); }
          catch { return cameraError(); }
          if (pending) {
            pending=false;
            live=crop(still);
            live.scale=1.25;
            update();
          } else paint();
        }
        frame=requestAnimationFrame(tick);
      }
      tick();
    } catch {if (token===job) cameraError()}
  };
  el('Capture').onclick=()=>{
    if (!live) return;
    draft=live;
    cancelCapture();
  };
  el('Stop').onclick=cancelCapture;
  function background() {
    if (live || pending) cancelCapture();
  }
  function visibility() {if (document.hidden) background()}
  window.addEventListener('pagehide',background);
  document.addEventListener('visibilitychange',visibility);

  el('Pick').onclick=()=>el('File').click();
  for (const input of [el('File'),el('Native')]) {
    input.onchange=async()=>{
      const file=input.files[0];
      input.value='';
      if (!file) return;
      if (file.type==='image/svg+xml') {
        message('请选择一张照片。',true);
        return;
      }
      const token=++job;
      const url=URL.createObjectURL(file);
      try {
        el('Save').disabled=true;
        message('正在打开照片…');
        const image=new Image();
        image.src=url;
        await image.decode();
        if (token!==job) return;
        draft=crop(image);
        draft.scale=1.15;
        update();
      } catch {
        if (token===job) message('无法打开这张照片，请换一张或重新拍摄。',true);
      } finally {
        URL.revokeObjectURL(url);
        if (token===job) el('Save').disabled=false;
      }
    };
  }
  function confirmDelete(show) {
    el('Confirm').hidden=!show;
    el('Tools').hidden=el('Privacy').hidden=show;
    dialog.querySelector('.self-stage').inert=el('Kinds').inert=el('NameField').inert=show;
    if (show) el('Confirm').scrollIntoView({block:'nearest'});
    el(show?'Keep':'Delete').focus({preventScroll:true});
  }
  el('Delete').onclick=()=>confirmDelete(true);
  el('Keep').onclick=()=>confirmDelete(false);
  async function commit(remove) {
    if (committing || (!remove && composing)) return;
    committing=true;
    dialog.querySelector('section').inert=true;
    try {
      if (remove) await onDelete();
      else await onSave(selected,draft?square:null,normalizeNickname(field.value));
      dialog.close();
    } catch (err) {
      committing=false;
      dialog.querySelector('section').inert=false;
      if (remove) confirmDelete(false);
      message(err.message || '操作失败，请重试。',true);
    }
  }
  el('Save').onclick=()=>commit(false);
  el('ConfirmDelete').onclick=()=>commit(true);
  function back() {
    if (committing) return;
    if (!el('Confirm').hidden) return confirmDelete(false);
    stopCamera();
    dialog.close();
  }
  el('Back').onclick=back;
  dialog.oncancel=e=>{e.preventDefault();back()};
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  const body=el('Body');
  function scrollHint() {
    el('Scroll').hidden=body.scrollTop+body.clientHeight>=body.scrollHeight-2;
  }
  const sizes=new ResizeObserver(scrollHint);
  sizes.observe(body);
  sizes.observe(dialog.querySelector('.self-options'));
  sizes.observe(dialog.querySelector('.self-stage'));
  body.addEventListener('scroll',scrollHint);
  dialog.addEventListener('close',()=>{
    sizes.disconnect();
    stopCamera();
    window.removeEventListener('pagehide',background);
    document.removeEventListener('visibilitychange',visibility);
    dialog.remove();
    onClose();
  });
  document.body.append(dialog);
  update();
  dialog.showModal();
  return dialog;
}
