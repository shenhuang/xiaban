import {qrcode} from '../vendor/qrcode-generator.js';

// Only the public invitation is encoded. The lobby's session stays on this device.
export async function createInviteCard({code,url,course}){
  const qr=qrcode(0,'Q');
  qr.addData(url,'Byte');
  qr.make();
  const venue=new Image();
  venue.src=new URL('./jiangwan.webp?v=night74',import.meta.url).href;
  const logo=document.querySelector('#front .logo');
  await Promise.allSettled([venue.decode(),logo?.decode(),document.fonts?.load('24px Arcade')]);
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1350;
  const c=canvas.getContext('2d',{alpha:false});
  const navy='#111639',gold='#ffda62',mint='#88ffdf',paper='#fff6d8';
  function box(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function text(label,x,y,size,color,max){
    c.font=size+'px Arcade,"PingFang SC","Microsoft YaHei",sans-serif';
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.fillText(label,x,y,max);
  }
  c.scale(3,3);
  box(0,0,360,450,navy);
  if(venue.naturalWidth)c.drawImage(venue,0,0,360,131);
  if(logo?.naturalWidth)c.drawImage(logo,70,8,220,60);
  else text('漫游家夜跑',180,38,34,gold,300);
  for(let i=0;i<45;i++)box(i*8,127+i%2*8,8,8,'#6273b6');
  text('江湾体育场 · 好友竞速',180,168,24,gold,320);
  const t=course.timeLimit;
  const duration=t%60?(t>=60?Math.floor(t/60)+' 分 ':'')+'30 秒':t/60+' 分钟';
  const meal=course.dinnerRounds?' · 赛后抢菜 '+course.dinnerRounds+' 轮':'';
  text((course.hurdles?'跨栏':'跑步')+' · '+duration+meal,180,200,17,mint,325);
  text('扫码加入房间',269,248,20,paper,149);
  text('邀请码',269,300,17,mint,140);
  box(196,321,146,52,gold);
  text(code,269,347,34,navy,130);
  for(let i=0;i<40;i++)box(20+i*8,396,4,2,'#6273b6');
  text('房间关闭后，邀请自动失效',180,422,15,'#c2ccf5',315);

  // Integer modules with a four-module white quiet zone on all sides.
  c.resetTransform();
  const n=qr.getModuleCount(),step=Math.floor(498/(n+8)),size=step*(n+8);
  const x=Math.floor(303-size/2),y=Math.floor(915-size/2);
  box(x,y,size,size,'#fff');
  for(let row=0;row<n;row++)for(let col=0;col<n;col++){
    if(qr.isDark(row,col))box(x+(col+4)*step,y+(row+4)*step,step,step,navy);
  }
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG unavailable')),'image/png'));
}
