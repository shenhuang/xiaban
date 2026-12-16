// Loaded on the first tap of 晒战报. Draw from the same scene, portrait and
// formatted results as the game. Nothing leaves the device during generation.
const $=id=>document.getElementById(id);
const value=id=>$(id).textContent;
const paper='#fff7dc', navy='#10173e', gold='#ffda62', mint='#88ffdf', lilac='#bdccf9';

// Fixed QR (v3-M) for https://shenhuang.github.io/xiaban/ only. The 29
// modules in each row run left to right from bit 28. Never encode the
// current location, which may contain debug options or be a local preview.
const gameCode=[
  0x1fcb337f,0x10490041,0x175e505d,0x17570a5d,0x175de75d,0x105afc41,
  0x1fd5557f,0x001a9500,0x17ce4d7c,0x15ac0ff1,0x157a29c0,0x19b954aa,
  0x09c70a0c,0x0b2ddf71,0x0ad8f53c,0x02afa332,0x0ae5680c,0x190a1ff5,
  0x134d2894,0x129a4302,0x15c62ff7,0x0018dd1f,0x1fccfb5c,0x105fa111,
  0x175c69f6,0x17589b0f,0x175af6fe,0x104be56a,0x1fd50adc
];

function poster(run) {
  const canvas=document.createElement('canvas');
  const w=360,h=680,scale=3;
  canvas.width=w*scale;
  canvas.height=h*scale;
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
  rect(0,0,w,h,navy);
  c.save();
  run.drawBackdrop(c,w,176);
  c.restore();
  const fade=c.createLinearGradient(0,121,0,177);
  fade.addColorStop(0,'#10173e00');
  fade.addColorStop(1,navy);
  rect(0,121,w,56,fade);
  const logo=$('logo');
  if (logo.naturalWidth) {
    c.imageSmoothingEnabled=true;
    c.drawImage(logo,72,12,216,59);
    c.imageSmoothingEnabled=false;
  } else text('漫游家夜跑',180,43,32,gold,265,'center',true);
  for (const [x,y] of [[42,46],[58,26],[310,31],[328,61]]) stars(x,y,paper);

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
  const line=value('comment');
  const marks='！，。？、';
  const split=[...line].findIndex((ch,i)=>i>=4 && i<line.length-3 && marks.includes(ch))+1;
  const cut=split || Math.ceil(line.length/2);
  text(run.runner.name,130,146,13,'#a02c53',192);
  text(line.slice(0,cut),130,166,16,navy,198);
  text(line.slice(cut),130,186,16,navy,198);

  // The finish-line band separates the illustrated panel from the results.
  for (let i=0;i<45;i++) rect(i*8,218+i%2*8,8,8,'#475394');
  text(value('runTitle'),20,256,19,paper,182);
  text(value('finishState'),340,256,15,mint,126,'right');
  const km=value('finalKm');
  text(km,18,293,52,gold,145,'left',true);
  const edge=18+Math.min(145,c.measureText(km).width);
  text('km',edge+6,302,19,gold,29);
  text(value('resultScore'),340,282,19,paper,136,'right');
  text(value('comboBest'),340,305,14,'#ffa97f',135,'right');
  rect(17,324,326,118,'#7186ca');
  c.drawImage($('route'),20,327,320,112);
  const fields=[
    ['运动时长',value('duration')],['配速 /km',value('pace')],['净消耗 /千卡',value('calories')],
    [value('liftLabel'),value('finalLifts')+value('liftUnit')],[value('actionType'),value('jumps')+'次'],
    [$('pitCount').hidden?'最佳 /km':'意外记录',$('pitCount').hidden?value('personalBest'):value('pitCount')]
  ];
  fields.forEach(([label,n],i)=>{
    const x=69+i%3*111,y=462+Math.floor(i/3)*46;
    text(label,x,y,13,lilac,99,'center');
    text(n,x,y+20,19,i===3?mint:paper,100,'center');
  });
  for (let i=20;i<338;i+=8) rect(i,546,4,2,'#475394');
  text('扫码一起跑',20,586,26,gold,148,'left',true);
  for (const x of [174,188]) for (let i=-2;i<=2;i++) rect(x-Math.abs(i)*4,584+i*4,6,4,mint);
  text(value('runDate'),20,620,14,paper,192);
  text('游戏战报 · 模拟数据',20,643,13,lilac,192);
  // Exactly 9 output pixels per module and a four-module quiet zone.
  rect(229,558,111,111,'#fff');
  gameCode.forEach((row,y)=>{
    for (let x=0;x<29;x++) if ((row>>>(28-x))&1) rect(241+x*3,570+y*3,3,3,navy);
  });
  return canvas;
}

export function openRecap(run) {
  const picture=poster(run);
  const popup=document.createElement('dialog');
  popup.id='recap';
  popup.setAttribute('aria-label','本局夜跑战报');
  popup.innerHTML=`
    <img alt="本局夜跑战报" hidden>
    <p role="status">正在生成战报…</p>
    <div>
      <button type="button" class="action back">返回</button>
      <a class="action" hidden>保存图片</a>
      <button type="button" class="action share" hidden>分享</button>
    </div>`;
  const img=popup.querySelector('img'),status=popup.querySelector('p');
  const save=popup.querySelector('a'),share=popup.querySelector('.share');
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
  const tip=matchMedia('(pointer:coarse)').matches?'也可以长按战报保存图片':'图片已生成，可保存到本机';
  picture.toBlob(blob=>{
    if (!popup.open) return;
    if (!blob) {
      status.textContent='图片生成失败，请返回重试';
      return;
    }
    url=URL.createObjectURL(blob);
    save.download='漫游家夜跑-'+run.runner.name+'-'+value('finalKm')+'km.png';
    img.alt=run.runner.name+'，'+value('runTitle')+' '+value('finalKm')+' 公里。'+value('comment');
    img.src=save.href=url;
    img.hidden=save.hidden=false;
    status.textContent=tip;
    if (!navigator.share || !navigator.canShare || !window.File) return;
    const data={files:[new File([blob],save.download,{type:blob.type})]};
    if (!navigator.canShare(data)) return;
    share.hidden=false;
    share.onclick=async()=>{
      share.disabled=true;
      try {
        await navigator.share(data);
      } catch (error) {
        status.textContent=error.name==='AbortError'?tip:'分享未成功，可以先保存图片';
      } finally {
        share.disabled=false;
      }
    };
  },'image/png');
}
