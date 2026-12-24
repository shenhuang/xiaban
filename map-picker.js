import {runningLine,trackTop} from './lane.js?v=night71';
import {pickerBack} from './picker-header.js?v=night71';
import {drawPoolPreview} from './swim-stage.js?v=night113';
import {mapNames,allowedMap} from './selections.js?v=night102';
import {romanceDay} from './calendar.js?v=night74';
import {drawRiver,openingScene,roseRail} from './scenery.js?v=night102';
import {drawCoast} from './coast.js?v=night72';
import {tides,tideNames,opensAtNight} from './tide.js?v=night99';
import {drawPlayland} from './playland.js?v=night74';
import {drawStadium} from './stadium.js?v=night74';
import {drawSnow} from './snow.js?v=night18';
import {drawDiver} from './diver-art.js?v=night56';
import {drawSeal} from './seal-art.js?v=night55';

import {drawSnowHall} from './snow-hall.js?v=night74';
import {drawBoarder} from './boarder-art.js?v=night97';

const descriptions={
  pool:'自动游蝶泳，轻点换气，触壁时点按转身',
  snow:'长按转圈，落上障碍滑行，末端再跳',
  shanghai:'沿黄浦江，跑过五段滨江夜色',
  romance:'心形烟花、鹊桥和四场里程灯光秀',
  tokyo:'东京湾的摩天轮和深夜食堂',
  beach:'踩着浪花，沿海岸线出发',
  playland:'穿过彩虹城堡和波波球海',
  festival:'看烟花，吃年货，躲鞭炮',
  christmas:'雪橇飞过，江上亮起圣诞树',
  stadium:'环形跑道，每圈 800 米'
};
const allMaps=Object.keys(mapNames);
const low=matchMedia('(prefers-reduced-motion: reduce)');

const previewTime=3;

// Use the track renderers and the home stride. No new rounds, RNG or saved
// selections are created when a finger passes over the next landscape.
function picture(canvas,scene,art,t,runner,preview,seed,qixi,light,showRunner,profile) {
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const y=Math.round(h*.84),u=Math.min(w*.29,h*.265),x=w*.38;
  const line=runningLine(y,u);
  // The reef is visible on the adjoining card even before the swimmer slides in.
  const swimming=scene==='beach' && (runner.seal || runner.mermaid);
  // On land CY waits for a charged jump. Keep the ground and pose together
  // while the scenery (lights, snow, etc.) continues on its own clock.
  const still=runner.seal && !swimming;
  const step=w*.27,scroll=still?0:t*1.3;
  c.save();
  c.imageSmoothingEnabled=false;
  if (scene==='pool') {
    drawPoolPreview(c,w,h,art['surf-avatar'],t,low.matches,showRunner);
    c.restore();
    return;
  }
  if (scene==='snow') drawSnowHall(c,w,h,y,u,t,scroll,step,low.matches);
  else if (scene==='stadium') drawStadium(c,w,h,line,scroll,step,t,seed);
  else if (scene==='playland') drawPlayland(c,w,h,line,u,t,scroll,false,step,x,0,low.matches);
  else if (scene==='beach') drawCoast(c,w,h,y,u,t,scroll,swimming,step,{...light,playerX:x,air:0});
  else {
    const love=scene==='romance',snow=scene==='christmas';
    const top=trackTop(h,line);
    drawRiver(c,art.ferry,w,top+1,t,scene==='tokyo'?6200:500,u,false,scene==='tokyo',
      null,scene==='festival',snow,t,love?{menu:true,qixi,show:0,elapsed:0}:null);
    const tile=(img,top,height,speed)=>{
      const span=Math.max(1,Math.round(img.width*height/img.height));
      for(let left=-Math.floor(scroll*speed)%span;left<w;left+=span) c.drawImage(img,left,top,span,height);
    };
    const rail=Math.round(Math.min(u*.61,h*.12));
    const fence=love?roseRail(art.embankment):snow && art['xmas-embankment'] || art.embankment;
    tile(fence,top-rail+1,rail,u*.68);
    tile(snow && art['xmas-track'] || art.track,top,h-top,step);
    if (snow) drawSnow(c,w,h,u,t,scroll,false,low.matches);
  }
  if (showRunner) {
    if (scene==='snow') drawBoarder(c,art.ziwei,x,line,u,t,{reduced:low.matches,...profile});
    else if (runner.seal) drawSeal(c,art['seal-faces'],x,y,u,still?0:t,{wet:swimming});
    else if (swimming) c.drawImage(art['mermaid-swim'],Math.floor(t*8)%8*256,0,256,176,
      x-.8*u,y-1.3*u,1.6*u,1.1*u);
    else if (runner.diver) drawDiver(c,x,y,u,t,{avatar:art['bao-avatar']});
    else {
      const teddy=runner.power && scene==='playland' && art['teddy-jogger'];
      const sheet=runner.self?preview(runner):teddy || art['home-'+runner.id];
      const frame=Math.floor(t*10)%8;
      const body=u*(runner.power?1.25:1);
      const stride=(image,xx)=>{
        if (!image) return;
        c.fillStyle='#140d3577';
        c.fillRect(xx-body*.32,y,body*.64,3);
        c.drawImage(image,frame*192,0,192,176,Math.round(xx-.60*body),Math.round(y-.99*body),
          Math.round(1.2*body),Math.round(1.1*body));
      };
      stride(sheet,x);
      if (runner.duo) stride(art['duo-buddy'],x+body*.92);
    }
  }
  c.restore();
}

export function createMapPicker(art,prefetchImage,preview,profile) {
  let maps=allMaps;
  const at=i=>maps[(i+maps.length)%maps.length];
  const modal=document.createElement('dialog');
  modal.id='mapPicker';
  modal.setAttribute('aria-labelledby','mapTitle');
  modal.innerHTML=`
    <div class="mapPanel choicePanel">
      <header>
        <h2 id="mapTitle">地图选择</h2>
        <span id="mapCount"></span>
      </header>
      <div id="mapView">
        <div id="mapStrip">
          <canvas></canvas><canvas></canvas><canvas></canvas>
          <span id="mapDefault">角色默认</span>
        </div>
        <button type="button" id="mapPrev" aria-label="上一张地图"><i></i></button>
        <button type="button" id="mapNext" aria-label="下一张地图"><i></i></button>
      </div>
      <div id="mapCopy" aria-live="polite">
        <div id="mapDots">${maps.map(id=>'<button type="button" data-map="'+id+'" aria-label="'+mapNames[id]+'"></button>').join('')}</div>
        <b id="mapName"></b>
        <div id="beachTide" class="choiceGroup" role="group" aria-label="海滩昼夜" hidden>
          ${tides.map(id=>'<button type="button" data-tide="'+id+'">'+tideNames[id]+'</button>').join('')}
        </div>
        <p id="mapNote"></p>
      </div>
      <div id="mapActions">
        <button type="button" id="mapReset">恢复默认</button>
        <button type="button" id="mapConfirm" class="action"><span>确认地图</span></button>
      </div>
    </div>`;
  document.body.append(modal);
  const get=id=>modal.querySelector('#'+id);
  const strip=get('mapStrip'), view=get('mapView');
  const dots=[...get('mapDots').children];
  const cards=[...strip.querySelectorAll('canvas')];
  const lights=[...get('beachTide').children];
  let tide='cycle',previewAt=0;
  function lightAt(now) {
    const first=opensAtNight(tide,runner);
    const phase=tide==='cycle' && !low.matches ? (now-previewAt)/1000%12 : 0;
    const k=Math.min(1,Math.max(0,(phase%6-2)/3.3));
    const dark=first!==(phase>=6);
    const a=k*k*(3-2*k);
    return {night:dark?1-a:a,dawn:dark,second:!!runner.mermaid};
  }
  function showTide(value) {
    tide=value;
    previewAt=performance.now();
    for (const button of lights) button.setAttribute('aria-pressed',String(button.dataset.tide===tide));
  }
  for (const button of lights) button.onclick=()=>{showTide(button.dataset.tide);render();};
  let current,runner,seed,home,done,drag,active,qixi,token=0,frame=0,started=0,painted=-Infinity;
  function warm(scene,loaded) {
    const entry=openingScene(scene);
    if (entry && !entry.ready()) entry.load().then(loaded,()=>{});
    if (scene==='christmas') Promise.all(['xmas-track','xmas-embankment'].map(prefetchImage)).then(loaded);
    if (scene==='playland' && runner?.power) prefetchImage('teddy-jogger').then(loaded);
  }
  function draw(index,now) {
    const canvas=cards[index];
    const scale=Math.min(2,devicePixelRatio,1200/Math.max(1,canvas.clientWidth));
    const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
    if (!w || !h) return;
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    const t=low.matches ? previewTime : previewTime+(now-started)/1000;
    picture(canvas,at(current+index-1),art,t,runner,preview,seed,qixi,lightAt(now),index===1,runner.self?profile():null);
  }
  function loop(now) {
    if (!modal.open) return;
    if (!low.matches && now-painted>=1000/24-1) {draw(1,now);painted=now;}
    frame=requestAnimationFrame(loop);
  }
  function render() {
    const scene=maps[current],generation=++token;
    get('mapName').textContent=mapNames[scene];
    get('beachTide').hidden=scene!=='beach';
    get('mapCount').textContent=(current+1)+' / '+maps.length;
    get('mapDefault').hidden=scene!==home;
    get('mapNote').textContent=runner?.mermaid ?
      scene==='beach'?'从海里出发，想他就变出双腿':scene==='playland'?'自由进出球池，不耗魔法也不想他':'在陆地捡药水，魔法耗尽就结束' :
      scene==='romance' && qixi?'七夕夜，跑到 7.70 km 看鹊桥':descriptions[scene];
    if (scene==='beach' && runner.seal) get('mapNote').textContent=tide==='cycle' ?
      '白天从水下出发，上岸看日落' : tide==='night'?'夜潜，和发光的鱼一起游':'潜入碧蓝的海水';
    else if (scene==='beach') get('mapNote').textContent=tide==='cycle' ?
      (runner.mermaid?'从第二次夜潜出发，上岸迎日出':'从白天出发，看日落和日出') :
      tide==='night'?'月光洒在海上，浪花点亮脚印':'晴空、椰树和碧蓝的海水';
    for (const dot of dots) dot.setAttribute('aria-pressed',String(dot.dataset.map===scene));
    cards.forEach((canvas,i)=>{
      const paint=()=>{if (token===generation && modal.open) draw(i,performance.now());};
      paint();warm(at(current+i-1),paint);
    });
  }
  function change(delta) {
    const stride=cards[1].offsetLeft-cards[0].offsetLeft;
    const start=drag?.offset||0;
    drag=null;
    active?.cancel();
    strip.style.transform='';
    current=maps.indexOf(at(current+delta));
    if (delta) previewAt=performance.now();
    render();
    if (!low.matches && (delta || start)) {
      active=strip.animate([{transform:'translateX('+(Math.sign(delta)*stride+start)+'px)'},{transform:'translateX(0)'}],
        {duration:225,easing:'cubic-bezier(.18,.76,.34,1)'});
    }
  }
  function close(value) {
    cancelAnimationFrame(frame);
    active?.cancel();drag=null;strip.style.transform='';
    modal.close();
    done(value,tide);
  }
  new ResizeObserver(()=>{if (modal.open) render();}).observe(view);
  get('mapPrev').onclick=()=>change(-1);
  get('mapNext').onclick=()=>change(1);
  get('mapReset').onclick=()=>close(null);
  get('mapConfirm').onclick=()=>close(maps[current]);
  pickerBack(get('mapTitle'),'mapBack',()=>close());
  dots.forEach(dot=>dot.onclick=()=>change(maps.indexOf(dot.dataset.map)-current));
  modal.oncancel=e=>{e.preventDefault();close();};
  modal.onkeydown=e=>{
    e.stopPropagation();
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();change(e.key==='ArrowRight'?1:-1);
    }
  };
  view.onpointerdown=e=>{
    if (e.target.closest('button') || !e.isPrimary || e.button!==0) return;
    active?.cancel();
    drag={x:e.clientX,id:e.pointerId,offset:0};
    view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if (drag?.id!==e.pointerId) return;
    drag.offset=e.clientX-drag.x;
    strip.style.transform='translateX('+drag.offset+'px)';
  };
  view.onpointerup=e=>{
    if (drag?.id!==e.pointerId) return;
    const d=e.clientX-drag.x;
    change(Math.abs(d)>Math.min(60,view.clientWidth*.12)?-Math.sign(d):0);
  };
  view.onpointercancel=e=>{if (drag?.id===e.pointerId) change(0);};
  function open(scene,defaultScene,role,stadiumSeed,callback,light='cycle') {
    maps=allMaps.filter(scene=>allowedMap(role,scene));
    for (const dot of dots) dot.hidden=!maps.includes(dot.dataset.map);
    current=maps.indexOf(scene);home=defaultScene;runner=role;seed=stadiumSeed??1;done=callback;
    showTide(light);
    qixi=romanceDay()==='qixi';
    modal.showModal();
    started=performance.now();
    render();
    frame=requestAnimationFrame(loop);
  }
  return {open};
}
