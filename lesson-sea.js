// Use the same lanes and sprites as a real dive. All times, positions and
// counters belong to the demonstration, including the eel's warning clock.
import {drawDive} from './deep-sea.js?v=night83';
import {drawOctopus,drawFlyingFish} from './nocturne-art.js?v=night83';
import {drawBreaker,drawCoast} from './coast.js?v=night72';
import {drawBottle} from './mermaid-art.js?v=night69';
import {beachLight,peekTime,contactTime,tailTime,sprayTravel} from './tide.js?v=night99';
import {drawChick,alarmMark,sealCost} from './seal.js?v=night99';
import {drawJuice,juice,mangoFactor} from './juice.js?v=night99';
import {supplies} from './surf.js?v=night99';
import {foeArt} from './sea-assets.js?v=night100';
import {runningLine} from './lane.js?v=night71';

const floor=113,u=48,line=runningLine(floor,u),x=103,low=121,high=59;
const clamp=v=>Math.max(0,Math.min(1,v)),arc=p=>4*p*(1-p);
function slide(t,start,duration) {
  const p=clamp((t-start)/duration);
  return p*p*(3-2*p);
}
function sprite(c,image,x,y,size,t) {
  c.drawImage(image,Math.floor(t*9)%4*64,0,64,64,Math.round(x-size/2),Math.round(y-size/2),size,size);
}
function meter(c,value,color='#61f2aa') {
  c.fillStyle='#171333';c.fillRect(56,10,118,16);
  c.fillStyle='#fbf4ec';c.fillRect(58,12,114,12);
  c.fillStyle='#372c69';c.fillRect(60,14,110,8);
  c.fillStyle=color;c.fillRect(60,14,Math.round(clamp(value)*110),8);
}
function shore(c,s,art,key,t,actor) {
  const {runner:r,scene}=s;
  const seal=r.seal,punch=r.power,box=scene==='playland';
  const p=clamp((t-1.48)/2.04),jump=punch?0:p;
  const strike=clamp((t-2.05)/.94),hit=punch && t>2.5?t-2.5:0;
  const left=seal?157-(key==='crab'?25:0)*(t-2.5):x+(punch?36:0)+(2.5-t)*104;
  const size=key==='crab'?39:35;
  sprite(c,art[foeArt(scene,key)],left+hit*246,line-size*.44-hit*175,size,box?0:t);
  const charge=seal && t<1.48?clamp((t-.48)/1):0;
  const pose=jump>0 && jump<1?{jump}:punch && strike>0 && strike<1?{strike}:{charge};
  actor(seal?58+198*p:x,floor-51*arc(jump),pose);
  if (t>3.52) return '避开了';
  if (punch) return t<2.05?'靠近':'轻点出拳';
  if (seal) return t<1.48?'按住蓄力':'松手';
  return t<1.4?'准备':'轻点跳过';
}
function danger(c,art,key,t,actor,scene) {
  const lift=slide(t,1.18,.8)-slide(t,4.14,.76);
  const d={clock:0,wet:true};
  if (key==='eel') {
    // Stretch each phase, keeping the original lane marker and tail length.
    d.eel={air:false,at:0};
    d.clock=peekTime*clamp(t/2.22)+(contactTime-peekTime)*clamp((t-2.22)/.7)+
      (tailTime-contactTime)*Math.max(0,(t-2.92)/1.19);
  } else if (key==='ink') {
    const p=clamp((t-1.2)/1.22);
    if (t<1.2) drawOctopus(c,art,287-52*t,99,44,t);
    else if (p<1) {
      const y=99-12*Math.sin(Math.PI*p);
      sprite(c,art['octopus-startle'],225-30*p,y,45,p*4/9);
      alarmMark(c,225-30*p,y-41,u,p);
    } else {
      d.spray={air:false,at:0,from:(195-x)/u};
      d.clock=(t-2.42)*sprayTravel/.84;
    }
  } else sprite(c,art[foeArt(scene,'jellyfish')],312-t*76,99+3*Math.sin(4*t),39,t);
  drawDive(c,art,{scene,sea:d},320,136,x,low,u,t,false);
  actor(x,low-(low-high)*lift,{wet:true});
  if (t<1.1) return key==='eel'?'看红线':key==='ink'?'看章鱼':'看水母';
  if (t<4.14) return key==='eel' && t>2.82?'等尾巴':'按住上浮';
  return '松手下潜';
}
function magic(c,s,t,actor) {
  const light=beachLight(s),wet=t<3.16;
  if (wet) {
    const rise=slide(t,1.62,1.24);
    if (t<1.86) drawBottle(c,287-92*t,98,72,t,false,false);
    actor(x,low-rise*44,{wet:true});
  } else {
    drawCoast(c,320,136,floor,u,t,t-3.16,false,86,light);
    actor(x,floor);
  }
  drawBreaker(c,320,136,floor,u,t,(t-2.68)/.96,false,light);
  meter(c,wet?.68+.04*Math.min(2,t)+.25*slide(t,1.86,.34):1-(t-3.16)*.0625,'#fb8bff');
  return t<1.86?'攒魔法':t<3.16?'魔法满':'自动上岸';
}
function drink(c,art,t,actor,coconut) {
  const kind=coconut?'sport':'energy',count=juice[kind].jumps;
  const first=clamp((t-.24)/1.02);
  if (t<.93) drawJuice(c,art,kind,113,66,34,t);
  const n=clamp((t-1.36)/(coconut?2.91:3))*count;
  const p=n===count?1:n%1;
  const range=coconut?59:147*mangoFactor,peak=coconut?29:43*mangoFactor;
  const start=34+52*first+Math.min(count-1,Math.floor(n))*range;
  if (t>=.93) {
    if (coconut) {
      meter(c,1-sealCost.charge*.5*.01*n*.3);
      for (let i=0;i<count-Math.ceil(n);i++) drawJuice(c,art,kind,74+31*i,46,24,t);
    } else {
      for (const factor of [1,mangoFactor]) {
        c.fillStyle=factor===1?'#eae5f8':'#ffdf32';
        for (let i=1;i<=18;i++) {
          const q=i/18;
          c.fillRect(Math.round(start+147*factor*q),Math.round(line-43*factor*arc(q)),4,4);
        }
      }
    }
  }
  const jump=first<1?first:p;
  actor(start+range*p,floor-34*arc(first)-peak*arc(p),jump>0 && jump<1?{jump}:{});
  if (t<.93) return juice[kind].name;
  return coconut?n===count?'已用完':'第'+Math.min(count,Math.floor(n)+1)+'跳·减半':'跳得更远';
}
function collect(c,s,art,key,t,actor) {
  const {scene,runner}=s,park=scene==='playland',chick=key==='seaMeal';
  const wet=key!=='seaHeart' && !!s.sea,heal=key==='seaHeart'||key==='seaPearl';
  const raised=wet && !chick;
  const rise=raised?slide(t,1,.85)-slide(t,3.8,.85):0;
  const sealJump=!wet && runner.seal?clamp((t-.79)/2.14):0;
  const left=runner.seal && !wet?205:310-62*t;
  const hit=runner.seal && !wet?2.6:3;
  const top=high+14;
  const y=(raised?top:wet?low:floor)-(chick?22:19);
  const flight=key==='seaBlue'||key==='seaGold';
  if (t<hit) {
    if (chick) drawChick(c,{toy:park,flee:t<1.89?undefined:t-1.89},left,wet?y:floor,66,t,wet);
    else if (flight) drawFlyingFish(c,art,key==='seaBlue'?'sport':'energy',left,y,46,t);
    else {
      const menu=supplies(scene,beachLight(s).night>=.5);
      const food=key==='seaHeart'?menu.heals[0]:heal?'pearl':menu.water[0];
      sprite(c,art[food],left,y+3*Math.sin(t*4),35,t);
    }
  }
  const refill=slide(t,hit,.44);
  if (heal) {
    const size=runner.maxLives>5?17:21;
    for (let i=0;i<runner.maxLives;i++) {
      const last=i===runner.maxLives-1,zoom=last?Math.round(5*arc(refill)):0;
      c.drawImage(art[last && t<hit?'heart-empty':'heart'],48+(size+2)*i-zoom,8-zoom,size+2*zoom,size+2*zoom);
    }
  } else if (!flight || key==='seaGold' && runner.seal && s.hungry) meter(c,.3+.7*refill);
  if (flight && t>hit) {
    c.fillStyle=key==='seaBlue'?'#78f9ff':'#ffd834';
    for(let i=0;i<7;i++) c.fillRect(84-(t*166+31*i)%110,y-15+i*5,18,2);
  }
  actor(!wet && runner.seal?40+167*sealJump:x,wet?low-(low-top)*rise:floor-47*arc(sealJump),sealJump>0 && sealJump<1?{jump:sealJump}:{wet});
  if (t>=hit) return heal?'补一心':flight?'加速':'体力回满';
  return raised?'按住上浮':chick?'追企鹅':park?'接钙奶':'接水果';
}
export function seaDemo(c,s,art,key,t,actor) {
  if (key==='urchin' || key==='crab') return shore(c,s,art,key,t,actor);
  if (key==='jelly' || key==='eel' || key==='ink') return danger(c,art,key,t,actor,s.scene);
  if (key==='seaMagic') return magic(c,s,t,actor);
  if (key==='mango' || key==='coconut') return drink(c,art,t,actor,key==='coconut');
  return collect(c,s,art,key,t,actor);
}
