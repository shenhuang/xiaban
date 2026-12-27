// Loaded on the first tap of 晒战报. Only the challenge code is sent
// to the short-link service. The picture is rendered on this device.
const $=id=>document.getElementById(id);
const value=id=>$(id).textContent;
const paper='#fff7dc', navy='#10173e', gold='#ffda62', mint='#88ffdf', lilac='#bdccf9';

// Legacy saves have no recording. Never put the address of the current
// page in a poster: it could contain a debug flag or a previous challenge.
const home='https://shenhuang.github.io/xiaban/';

function poster(run,qrcode,link,code) {
  // The 46-byte invitation fits the same 33×33 grid at Q as it does at M.
  const qr=qrcode(0,code?'Q':'M');
  qr.addData(link || home,'Byte');
  qr.make();
  const count=qr.getModuleCount();
  // Four quiet modules on each side, no interpolation. Longer races get
  // a full-width footer instead of shrinking individual modules to fit.
  const centered=count>53, scale=3;
  const pixels=centered ? Math.min(10,Math.floor(910/(count+8))) : code ? 10 : 9;
  const size=(count+8)*pixels;
  const units=Math.ceil(size/scale);
  const rows=run.swimRows,extra=rows?44+rows.length*20:0;
  const w=360,h=558+units+(centered ? 82 : code ? 38 : 11);
  const canvas=document.createElement('canvas');
  canvas.width=w*scale;
  canvas.height=(h+extra)*scale;
  const c=canvas.getContext('2d',{alpha:false});
  c.scale(scale,scale);
  c.imageSmoothingEnabled=false;
  function rect(x,y,width,height,color) {
    c.fillStyle=color;
    c.fillRect(x,y,width,height);
  }
  function text(label,x,y,size,color,max,align='left',shadow=false) {
    c.font=size+'px Arcade,"PingFang SC","Microsoft YaHei",sans-serif';
    c.textAlign=align;
    c.textBaseline='middle';
    if (shadow) {
      c.fillStyle='#a74456';
      c.fillText(label,x,y+3,max);
    }
    c.fillStyle=color;
    c.fillText(label,x,y,max);
  }
  function panel(x,y,width,height,color) {
    rect(x+6,y,width-12,height,color);
    rect(x+3,y+3,width-6,height-6,color);
    rect(x,y+6,width,height-12,color);
  }
  function stars(x,y,color) {
    rect(x-4,y,10,2,color);
    rect(x,y-4,2,10,color);
    rect(x-1,y-1,4,4,color);
  }
  rect(0,0,w,h+extra,navy);
  const pen={c,w,rect,text,panel,stars};
  const {note,date}=run.relay?relayPoster(run,pen):sportPoster(run,link,pen,rows,extra);
  for (let i=20;i<338;i+=8) rect(i,546,4,2,'#475394');
  const action=link?'扫码挑战我':run.relay || run.swimmer || run.board?'扫码玩游戏':'扫码一起跑';
  if (code || centered) {
    if (code) {
      text(action,20,582,24,gold,171,'left',true);
      text(note,20,614,15,mint,171);
      panel(20,640,171,44,'#475394');
      panel(20,637,171,44,mint);
      text('挑战码',28,659,14,navy,42);
      rect(75,646,2,26,'#46b7ad');
      text(code.slice(0,4),83,659,24,navy,46);
      text(code.slice(4),137,659,24,navy,46);
    } else {
      text(action,20,579,24,gold,146,'left',true);
      text(note,340,579,16,mint,158,'right');
    }
    text(date,20,h-20,13,paper,174);
    text('游戏战报 · 模拟数据',340,h-20,13,lilac,138,'right');
  } else {
    const room=308-units, mid=558+units/2;
    text(action,20,mid-33,24,gold,room,'left',true);
    if (link) text(note,20,mid-3,14,mint,room);
    text(date,20,mid+(link?25:6),13,paper,room);
    text('游戏战报 · 模拟数据',20,mid+(link?46:30),12,lilac,room);
  }
  const x=centered ? Math.floor((canvas.width-size)/2) : 340*scale-size;
  const y=((centered?600:558)+extra)*scale;
  c.resetTransform();
  rect(x,y,size,size,'#fff');
  for(let row=0;row<count;row++) {
    for(let col=0;col<count;col++) {
      if (qr.isDark(row,col)) rect(x+(col+4)*pixels,y+(row+4)*pixels,pixels,pixels,navy);
    }
  }
  return canvas;
}

function sportPoster(run,link,{c,w,rect,text,panel,stars},rows,extra) {
  c.save();
  run.drawBackdrop(c,w,176,true);
  c.restore();
  const fade=c.createLinearGradient(0,121,0,177);
  fade.addColorStop(0,'#10173e00');
  fade.addColorStop(1,navy);
  rect(0,121,w,56,fade);
  const logo=$('logo');
  if (logo.naturalWidth) {
    c.imageSmoothingEnabled=true;
    if (run.lightShow) c.drawImage(logo,16,20,165,45);
    else c.drawImage(logo,72,12,216,59);
    c.imageSmoothingEnabled=false;
  } else text('漫游家夜跑',180,43,32,gold,265,'center',true);
  const skyStars=run.lightShow ? [[36,15],[173,69],[310,19],[337,52]] : [[42,46],[58,26],[310,31],[328,61]];
  for (const [x,y] of skyStars) stars(x,y,paper);

  // Portrait & speech bubble. Break at Chinese punctuation when possible.
  const avatar=run.avatar || $('reportAvatar');
  c.drawImage(avatar,5,106,114,105);
  panel(114,129,230,80,'#100e32');
  panel(117,132,224,74,'#f8a97a');
  panel(117,132,224,70,paper);
  rect(104,163,14,6,'#100e32');
  rect(110,157,8,18,'#100e32');
  rect(113,160,6,11,paper);
  rect(107,163,13,4,paper);
  const comment=value('comment');
  const line=typeof Intl.Segmenter==='function' ?
    Array.from(new Intl.Segmenter('zh').segment(comment),part=>part.segment) : Array.from(comment);
  const marks='！，。？、';
  const split=line.findIndex((ch,i)=>i>=4 && i<line.length-3 && marks.includes(ch))+1;
  const cut=split || Math.ceil(line.length/2);
  text(run.runner.name,130,146,13,'#a02c53',192);
  if (run.potionCount!=null) text('药水 '+run.potionCount+' 瓶',328,146,12,'#185765',109,'right');
  text(line.slice(0,cut).join(''),130,166,16,navy,198);
  text(line.slice(cut).join(''),130,186,16,navy,198);

  // The finish-line band separates the illustrated panel from the results.
  for (let i=0;i<45;i++) rect(i*8,218+i%2*8,8,8,'#475394');
  text(value('runTitle'),20,256,19,paper,182);
  text(value('finishState'),340,256,15,mint,126,'right');
  const km=value('finalKm');
  text(km,18,293,52,gold,145,'left',true);
  const edge=18+Math.min(145,c.measureText(km).width);
  text(run.swimmer?'米':run.board?'分':'km',edge+6,302,19,gold,29);
  text(value('resultScore'),340,282,19,paper,136,'right');
  text(value('comboBest'),340,305,14,'#ffa97f',135,'right');
  rect(17,324,326,118,'#7186ca');
  if (rows) {
    c.drawImage($('route'),110,0,100,112,20,327,100,112);
    c.drawImage($('poolChart'),120,327,220,112);
  } else c.drawImage($('route'),20,327,320,112);
  const fields=run.swimmer?[
    ['完赛用时',value('duration')],[value('paceLabel'),value('pace')+value('paceUnit')],['平均速度',value('calories')+' m/s'],
    ['完美换气',value('finalLifts')],[value('actionType'),value('jumps')+value('jumpUnit')],[value('bestLabel'),value('personalBest')+value('bestUnit')]
  ]:run.board?[
    ['滑雪时长',value('duration')],['空中转体',value('pace')+'圈'],['障碍滑行',value('calories')+'米'],
    ['滑上障碍',value('finalLifts')+'次'],['跳跃次数',value('jumps')+'次'],['同目标最高',value('personalBest')+'分']
  ]:[
    [value('durationLabel'),value('duration')],[run.course.timeLimit?'模拟配速 /km':'配速 /km',value('pace')],['净消耗 /千卡',value('calories')],
    [value('liftLabel'),value('finalLifts')+value('liftUnit')],[value('actionType'),value('jumps')+'次'],
    [$('pitCount').hidden?'最佳 /km':'意外记录',$('pitCount').hidden?value('personalBest'):value('pitCount')]
  ];
  fields.forEach(([label,n],i)=>{
    const x=69+i%3*111,y=462+Math.floor(i/3)*46;
    text(label,x,y,13,lilac,99,'center');
    text(n,x,y+20,19,i===3?mint:paper,100,'center');
  });
  if (rows) {
    const labels=['米','本局',run.poolRival.personal?'原纪录':'好友','累计时间差'];
    const centers=[43,116,202,293];
    text(value('energyDetails'),180,552,13,lilac,315,'center');
    rect(18,566,324,21,'#364782');
    labels.forEach((s,i)=>text(s,centers[i],576,13,paper,88,'center'));
    rows.forEach((r,i)=>{
      const y=598+i*20;
      if (i%2===0) rect(18,y-10,324,20,'#1c2452');
      const ink=r.gap===0?paper:r.gap>0?mint:'#ff9b87';
      text(r.meters,centers[0],y,14,lilac,48,'center');
      text(r.me,centers[1],y,14,paper,80,'center');
      text(r.other,centers[2],y,14,paper,80,'center');
      text(r.delta,centers[3],y,13,ink,92,'center');
    });
    c.translate(0,extra);
  }
  const event=run.course.hurdles?'跨栏':run.course.id==='sprint'?'竞速':'限时';
  // An already-open game may request this module after an update.
  const timeGoal=run.timeGoal ?? (run.course.timeLimit?run.course.timeLimit+' 秒':'');
  const note=run.swimmer?(link?run.course.target+' 米蝶泳 · 比用时':'室内泳池 · 蝶泳'):
    run.board?(timeGoal || run.course.target+' 米')+' · 比总分':
    timeGoal?event+' '+timeGoal+' · 比距离':
    run.course.hurdles?'同场跨栏 · 自由选角':'同款赛道 · 自由选角';
  return {note,date:value('runDate')};
}

// Relay results have their own panel, so the ordinary report may be empty
// or belong to a previous race. Format every field from the same splits.
function relayResult({times,opponent,relayClock,relayTotal}) {
  const total=relayTotal(times);
  if (!opponent) return {time:relayClock(total),line:'三棒完赛！',color:mint};
  const other=relayTotal(opponent), diff=other-total;
  const result=!diff?'挑战平局':(diff>0?'快了 ':'慢了 ')+(Math.abs(diff)/100).toFixed(2)+' 秒';
  return {time:relayClock(total),line:'好友 '+relayClock(other)+' · '+result,color:diff<0?'#ffab84':mint};
}
function relayPoster({relay,startedAt=new Date()},{c,w,rect,text,panel,stars}) {
  const {legs,times,opponent,avatars,relayClock,relayTotal}=relay;
  const {time,line,color}=relayResult(relay);
  const colors=[mint,'#ffab84','#bcb4ff'];
  const sky=c.createLinearGradient(0,0,0,194);
  sky.addColorStop(0,'#152456');
  sky.addColorStop(1,'#523677');
  rect(0,0,w,200,sky);
  for (const [x,y] of [[33,23],[89,58],[275,46],[319,18],[340,68]]) stars(x,y,paper);
  const logo=$('logo');
  if (logo?.naturalWidth) {
    c.imageSmoothingEnabled=true;
    c.drawImage(logo,116,6,128,35);
    c.imageSmoothingEnabled=false;
  } else text('漫游家夜跑',180,24,18,paper,144,'center');
  text('铁人三项',180,62,32,gold,220,'center',true);
  legs.forEach(({name},i)=>{
    const x=18+i*110, ink=colors[i];
    panel(x,88,104,108,ink);
    panel(x+3,91,98,82,['#176687','#974157','#514996'][i]);
    const face=avatars[i];
    if (face) c.drawImage(face,x+7,90,90,83);
    else text(String(i+1),x+52,132,42,ink,64,'center');
    text(name,x+52,184,16,navy,88,'center');
  });
  for (let i=0;i<45;i++) rect(i*8,204+i%2*8,8,8,'#475394');
  text('总用时',180,241,16,paper,170,'center');
  text(time,180,281,52,gold,298,'center',true);
  text(line,180,323,16,color,318,'center');
  text('项目',58,360,14,lilac,110);
  text('本棒用时',218,360,14,lilac,86,'right');
  text(opponent?'好友用时':'累计用时',330,360,14,lilac,86,'right');
  legs.forEach(({sport,meters},i)=>{
    const y=391+i*53;
    panel(17,y-21,326,43,'#1f2b5e');
    rect(26,y-12,22,24,colors[i]);
    text(String(i+1),37,y,17,navy,17,'center');
    text(sport,58,y-8,16,paper,71);
    text(meters+' 米',58,y+10,13,colors[i],71);
    text(relayClock(times[i]),218,y,21,paper,85,'right');
    const comparison=opponent?opponent[i]:relayTotal(times.slice(0,i+1));
    text(relayClock(comparison),330,y,19,lilac,95,'right');
  });
  const pad=n=>String(n).padStart(2,'0');
  const date=startedAt.getFullYear()+'年'+(startedAt.getMonth()+1)+'月'+startedAt.getDate()+'日  '+
    pad(startedAt.getHours())+':'+pad(startedAt.getMinutes());
  return {note:'同场三项 · 比总用时',date};
}

function copyText(button,content,kind) {
  button.hidden=false;
  button.dataset.caption=button.textContent;
  const row=button.parentElement;
  button.onclick=async()=>{
    // Only one item can be on the clipboard. Clear the previous selection.
    for (const item of row.querySelectorAll('[data-caption]')) item.textContent=item.dataset.caption;
    row.querySelector('input')?.remove();
    try {
      await navigator.clipboard.writeText(content);
      button.textContent=kind+'已复制';
    } catch {
      // In webviews without Clipboard access, let the player use the
      // system selection menu. No redirect or upload is involved.
      const field=document.createElement('input');
      field.readOnly=true;
      button.textContent='长按'+button.dataset.caption;
      field.setAttribute('aria-label',button.textContent);
      field.value=content;
      field.style.cssText='width:100%;font-size:16px;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default';
      row.append(field);
      field.onclick=()=>{field.focus();field.select();};
      field.onclick();
    }
  };
}

export function openRecap(run,qrcode) {
  const link=run.challengeUrl;
  const code=link?.match(/[?&]r=([A-Z0-9]{8})(?:[&#]|$)/)?.[1];
  const picture=poster(run,qrcode,link,code);
  const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Mac/i.test(navigator.platform) && navigator.maxTouchPoints>1);
  const wechat=/MicroMessenger/i.test(navigator.userAgent);
  const popup=document.createElement('dialog');
  popup.id='recap';
  const label=run.relay?'铁人三项战报':run.swimmer?'本局游泳战报':run.board?'本局滑雪战报':'本局夜跑战报';
  popup.setAttribute('aria-label',label);
  popup.innerHTML=`
    <img alt="${label}" hidden>
    <p><span role="status">正在生成战报…</span>
      <button type="button" class="copyCode" hidden>复制挑战码</button>
      <button type="button" class="copyLink" hidden>复制挑战链接</button></p>
    <div>
      <button type="button" class="action back">返回</button>
      <a class="action" hidden>保存图片</a>
      <button type="button" class="action savePhoto" hidden>存到相册</button>
      <button type="button" class="action share" hidden>分享</button>
    </div>`;
  const img=popup.querySelector('img'),status=popup.querySelector('[role=status]');
  const save=popup.querySelector('a'),share=popup.querySelector('.share');
  const photo=popup.querySelector('.savePhoto');
  if (apple) save.remove();
  let url;
  popup.querySelector('.back').onclick=()=>popup.close();
  // Keep global game shortcuts and its context-menu suppression outside the sheet.
  popup.onkeydown=popup.oncontextmenu=e=>e.stopPropagation();
  popup.onclose=()=>{
    if (url) URL.revokeObjectURL(url);
    popup.remove();
  };
  document.body.append(popup);
  popup.showModal();
  if (code) copyText(popup.querySelector('.copyCode'),code,'挑战码');
  if (link) copyText(popup.querySelector('.copyLink'),link,'链接');
  const longPress=wechat?'长按上方战报，选择「保存图片」':'长按上方战报，选择「存储到照片」';
  let tip=apple?longPress:matchMedia('(pointer:coarse)').matches?'可长按保存图片':'战报已生成';
  picture.toBlob(blob=>{
    if (!popup.open) return;
    if (!blob) {
      status.textContent='图片生成失败，请返回重试';
      return;
    }
    let name;
    if (run.relay) {
      const {legs,times,opponent,relayClock}=run.relay;
      const {time,line}=relayResult(run.relay);
      name='漫游家夜跑-铁人三项-'+time.replace(':','-')+'.png';
      img.alt=label+'，总用时 '+time+'。'+line+(opponent?'。':'')+
        legs.map((leg,i)=>leg.name+' '+leg.sport+' '+leg.meters+' 米 '+relayClock(times[i])+
          (opponent?'，好友 '+relayClock(opponent[i]):'')+'。').join('');
    } else {
      const fileLabel=run.runner.name.replace(/[/:*?]/g,'-');
      name='漫游家夜跑-'+fileLabel+'-'+value('finalKm')+(run.swimmer?'米蝶泳.png':run.board?'分.png':'km.png');
      img.alt=run.runner.name+'，'+value('runTitle')+' '+value('finalKm')+(run.swimmer?' 米，用时 '+value('duration')+'。':run.board?' 分。':' 公里。')+value('comment');
      if (run.swimRows) img.alt+=' '+value('finishState')+'。'+$('poolChart').getAttribute('aria-label');
    }
    if (code) img.alt+=' 挑战码 '+code.slice(0,4)+' '+code.slice(4);
    if (apple) {
      // Keep a real, long-pressable PNG in the webview. An anchor with
      // download would send a file to Downloads, bypassing Photos.
      const reader=new FileReader();
      reader.onload=()=>{if (popup.open) img.src=reader.result;};
      reader.onerror=()=>{if (popup.open) img.src=url=URL.createObjectURL(blob);};
      reader.readAsDataURL(blob);
    } else {
      save.download=name;
      img.src=save.href=url=URL.createObjectURL(blob);
      save.hidden=false;
    }
    img.hidden=false;
    status.textContent=tip;
    if (!navigator.share) return;
    const offer=link && {title:run.relay?'铁人三项 · 扫码挑战我':'漫游家夜跑 · 扫码挑战我',url:link};
    const files=window.File && [new File([blob],name,{type:blob.type})];
    const supported=data=>{
      try {return navigator.canShare ? navigator.canShare(data) : !data.files;}
      catch {return false;}
    };
    if (apple && !wechat && files && supported({files})) {
      // A single image, with no URL or text attachment, exposes the system
      // Save Image action. Opening the sheet does not confirm a save.
      tip='点「存到相册」后选「存储图像」，也可长按战报';
      status.textContent=tip;
      photo.hidden=false;
      photo.onclick=async()=>{
        photo.disabled=true;
        status.textContent=tip;
        try {await navigator.share({files});}
        catch (error) {
          if (error.name!=='AbortError') status.textContent=longPress;
        } finally {photo.disabled=false;}
      };
    }
    const data=[offer && files && {...offer,files},files && {files},offer].find(x=>x && supported(x));
    if (!data || (apple && !photo.hidden && !data.url)) return;
    if (!data.files) share.textContent='分享链接';
    share.hidden=false;
    share.onclick=async()=>{
      share.disabled=true;
      try {
        await navigator.share(data);
      } catch (error) {
        status.textContent=error.name==='AbortError'?tip:apple?longPress:'分享未成功，可以先保存图片';
      } finally {
        share.disabled=false;
      }
    };
  },'image/png');
}
