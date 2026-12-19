import {mapNames} from './selections.js?v=night68';
import {romanceDay} from './calendar.js?v=night68';
import {drawRiver,openingScene,roseRail} from './scenery.js?v=night68';
import {drawCoast} from './coast.js?v=night51';
import {drawPlayland} from './playland.js?v=night56';
import {drawStadium} from './stadium.js?v=night44';
import {drawSnow} from './snow.js?v=night18';
import {drawDiver} from './diver-art.js?v=night56';
import {drawSeal} from './seal-art.js?v=night55';

const descriptions={
  shanghai:'沿黄浦江，跑过五段滨江夜色',
  romance:'心形烟花、鹊桥和四场里程灯光秀',
  tokyo:'东京湾的摩天轮和深夜食堂',
  beach:'踩着浪花，沿海岸线出发',
  playland:'穿过彩虹城堡和波波球海',
  festival:'看烟花，吃年货，躲鞭炮',
  christmas:'雪橇飞过，江上亮起圣诞树',
  stadium:'环形跑道，每圈 800 米'
};
const maps=Object.keys(mapNames);
const low=matchMedia('(prefers-reduced-motion: reduce)');
const at=i=>maps[(i+maps.length)%maps.length];
const thumbTime=3;

// Use the track renderers and the home stride. No new rounds, RNG or saved
// selections are created when a finger passes over the next landscape.
function picture(canvas,scene,art,t,runner,preview,seed,qixi) {
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const y=Math.round(h*.84),u=Math.min(w*.29,h*.265),x=w*.38;
  const swimming=scene==='beach' && runner?.mermaid;
  const step=w*.27,scroll=t*1.3;
  c.save();
  c.imageSmoothingEnabled=false;
  if (scene==='stadium') drawStadium(c,w,h,y,scroll,step,t,seed);
  else if (scene==='playland') drawPlayland(c,w,h,y,u,t,scroll,false,step,x,0,low.matches);
  else if (scene==='beach') drawCoast(c,w,h,y,u,t,scroll,swimming,step);
  else {
    const love=scene==='romance',snow=scene==='christmas';
    drawRiver(c,art.ferry,w,y+1,t,scene==='tokyo'?6200:500,u,false,scene==='tokyo',
      null,scene==='festival',snow,t,love?{menu:true,qixi,show:0,elapsed:0}:null);
    const tile=(img,top,height,speed)=>{
      const span=Math.max(1,Math.round(img.width*height/img.height));
      for(let left=-Math.floor(scroll*speed)%span;left<w;left+=span) c.drawImage(img,left,top,span,height);
    };
    const rail=Math.round(Math.min(u*.61,h*.12));
    const fence=love?roseRail(art.embankment):snow && art['xmas-embankment'] || art.embankment;
    tile(fence,y-rail+1,rail,u*.68);
    tile(snow && art['xmas-track'] || art.track,y,h-y,step);
    if (snow) drawSnow(c,w,h,u,t,scroll,false,low.matches);
  }
  if (runner) {
    if (swimming) c.drawImage(art['mermaid-swim'],Math.floor(t*8)%8*256,0,256,176,
      x-.8*u,y-1.3*u,1.6*u,1.1*u);
    else if (runner.diver) drawDiver(c,x,y,u,t,{avatar:art['bao-avatar']});
    else if (runner.seal) drawSeal(c,art['seal-faces'],x,y,u,t,{});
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

export function createMapPicker(art,prefetchImage,preview) {
  const modal=document.createElement('dialog');
  modal.id='mapPicker';
  modal.setAttribute('aria-labelledby','mapTitle');
  modal.innerHTML=`
    <div class="mapPanel choicePanel">
      <header>
        <button type="button" id="mapBack" class="control" aria-label="返回"><span></span></button>
        <h2 id="mapTitle">地图选择</h2>
        <span id="mapCount"></span>
      </header>
      <div id="mapView">
        <div id="mapStrip"><canvas></canvas><canvas></canvas><canvas></canvas></div>
        <button type="button" id="mapPrev" aria-label="上一张地图"><i></i></button>
        <button type="button" id="mapNext" aria-label="下一张地图"><i></i></button>
      </div>
      <div id="mapCopy" aria-live="polite">
        <div id="mapDots">${maps.map(id=>'<button type="button" data-map="'+id+'" aria-label="'+mapNames[id]+'"></button>').join('')}</div>
        <div id="mapCaption"><b id="mapName"></b><span id="mapDefault">角色默认</span></div>
        <p id="mapNote"></p>
      </div>
      <div id="mapActions">
        <button type="button" id="mapReset">恢复默认</button>
        <button type="button" id="mapConfirm" class="action">选择地图</button>
      </div>
    </div>`;
  document.body.append(modal);
  const get=id=>modal.querySelector('#'+id);
  const strip=get('mapStrip'), view=get('mapView');
  const dots=[...get('mapDots').children];
  const cards=[...strip.children];
  let current,runner,seed,home,done,drag,active,qixi,token=0,frame=0,started=0,painted=-Infinity;
  function warm(scene,loaded) {
    const entry=openingScene(scene);
    if (entry && !entry.ready()) entry.load().then(loaded,()=>{});
    if (scene==='christmas') Promise.all(['xmas-track','xmas-embankment'].map(prefetchImage)).then(loaded);
    if (scene==='playland' && runner?.power) prefetchImage('teddy-jogger').then(loaded);
  }
  function thumb(canvas,scene) {
    canvas.dataset.scene=scene;
    const paint=()=>{
      if (canvas.dataset.scene===scene) picture(canvas,scene,art,thumbTime,null,null,1,romanceDay()==='qixi');
    };
    paint();warm(scene,paint);
  }
  function draw(index,now) {
    const canvas=cards[index];
    const scale=Math.min(2,devicePixelRatio,1200/Math.max(1,canvas.clientWidth));
    const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
    if (!w || !h) return;
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    const t=low.matches ? thumbTime : thumbTime+(now-started)/1000;
    picture(canvas,at(current+index-1),art,t,index===1?runner:null,preview,seed,qixi);
  }
  function loop(now) {
    if (!modal.open) return;
    if (!low.matches && now-painted>=1000/24-1) {draw(1,now);painted=now;}
    frame=requestAnimationFrame(loop);
  }
  function render() {
    const scene=maps[current],generation=++token;
    get('mapName').textContent=mapNames[scene];
    get('mapCount').textContent=(current+1)+' / '+maps.length;
    get('mapDefault').hidden=scene!==home;
    get('mapNote').textContent=runner?.mermaid ?
      scene==='beach'?'从海里出发，想他就变出双腿':scene==='playland'?'自由进出球池，不耗魔法也不想他':'在陆地捡药水，魔法耗尽就结束' :
      scene==='romance' && qixi?'七夕夜，跑到 7.70 km 看鹊桥':descriptions[scene];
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
    done(value);
  }
  new ResizeObserver(()=>{if (modal.open) render();}).observe(view);
  get('mapPrev').onclick=()=>change(-1);
  get('mapNext').onclick=()=>change(1);
  get('mapReset').onclick=()=>close(null);
  get('mapConfirm').onclick=()=>close(maps[current]);
  get('mapBack').onclick=()=>close();
  dots.forEach((dot,i)=>dot.onclick=()=>change(i-current));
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
  function open(scene,defaultScene,role,stadiumSeed,callback) {
    current=maps.indexOf(scene);home=defaultScene;runner=role;seed=stadiumSeed??1;done=callback;
    qixi=romanceDay()==='qixi';
    modal.showModal();
    started=performance.now();
    render();
    frame=requestAnimationFrame(loop);
  }
  return {open,thumb};
}
