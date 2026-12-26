// All values and poses are illustrative. Only read the current course.
import {comboLimit,comboSteps,liftPoints,pickupKind,foodSprite} from './race.js?v=night123';
import {sealCost,drawChick} from './seal.js?v=night99';
import {supplies} from './surf.js?v=night99';
import {beachLight} from './tide.js?v=night99';
import {drawPinwheel,pickupSprite} from './prizes.js?v=night112';
import {drawJuice} from './juice.js?v=night99';
import {drawDrink,drinksFor} from './drinks.js?v=night32';

const clamp=v=>Math.min(1,Math.max(0,v));
const gold='#ffdf55',mint='#81ffeb',ink='#151936';
const firstDrink=key=>key==='priority'?1.18:2.36;
// Distance from the beginning of this clip, not wall-clock time. A running
// pickup and the road behind it always move together, including under boost.
export function runScroll(s,key,t) {
  const swim=key==='diveCost'||s.sea?.wet && ['pickup','streak','break'].includes(key);
  if (s.runner.seal && !swim) return 0;
  if (key==='sport'||key==='energy'||key==='priority') {
    const spec=drinksFor(s.course)[key==='sport'?'sport':'energy'];
    const elapsed=clamp((t-firstDrink(key))/spec.seconds)*spec.seconds;
    return (key==='priority'?108:68)*(t+spec.extra*elapsed);
  }
  return (key==='streak'?168:key==='sprint'?88:74)*t;
}
const marker=(s,key,t,at,center)=>center+runScroll(s,key,at)-runScroll(s,key,t);
function tag(c,text,x,y,color=gold) {
  c.font='20px Arcade,sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle=ink;c.lineWidth=5;c.strokeText(text,x,y);
  c.fillStyle=color;c.fillText(text,x,y);
}
function meter(c,p,color=mint) {
  c.fillStyle=ink;c.fillRect(52,12,122,18);
  c.fillStyle='#434678';c.fillRect(55,15,116,12);
  c.fillStyle=color;c.fillRect(55,15,Math.round(116*clamp(p)),12);
}
function rush(c,t,x,y,color) {
  c.fillStyle=color;
  for (let i=0;i<7;i++) c.fillRect(Math.round(x-25-(t*210+39*i)%87),y-41+i*6,10+i%3*6,2);
}
function score(c,s,art,key,t,actor) {
  const wet=!!s.sea?.wet,seal=s.runner.seal,kind=pickupKind(s.scene,s.runner);
  const low=wet?117:113;
  if (key==='break') {
    const remain=clamp(1-t/3),limit=comboLimit(s);
    meter(c,remain,remain<.4?'#ff7881':mint);
    tag(c,Math.ceil(limit*remain)+'s',194,21);
    actor(111,low,{wet});
    tag(c,remain?comboSteps[0].count+' 连  '+comboSteps[0].multiplier+'×':'0 连  1×',221,80,remain?gold:'#ff9a9a');
    return remain?'倒计时':'断连';
  }
  const tiers=key==='streak',hop=seal&&!wet,index=tiers?Math.min(comboSteps.length-1,Math.floor(t)):0;
  const step=comboSteps[index];
  const hit=tiers?index+.7:2.3,age=t-hit;
  const jump=hop?clamp(tiers?(t-index-.2)/.6:(t-.6)/1.9):0;
  const x=hop?tiers?38+48*(index+jump):55+135*jump:106;
  const y=low-23;
  // The next item is already on the road when the current one is picked
  // up. On land, CY travels between stationary chicks in five short hops.
  for (let i=index+(age>=0?1:0);i<(tiers?comboSteps.length:1);i++) {
    const left=hop?tiers?99+48*i:194:marker(s,key,t,hit+i-index,x+16);
    if (left>342) break;
    if (seal) drawChick(c,{toy:s.scene==='playland'},left,wet?y:low,65,t,wet);
    else c.drawImage(art[pickupSprite(kind)],left-14,y-14+3*Math.sin(t*5),28,28);
  }
  const charge=hop && jump===0?clamp(t-index):0;
  actor(x,low-(tiers?68:140)*jump*(1-jump),{wet,jump:jump>0&&jump<1?jump:-1,charge});
  const count=tiers?step.count:1,points=liftPoints*(tiers?step.multiplier:1);
  tag(c,(age<0?count-1:count)+' 连',117,22,mint);
  if (age>=0) {
    const rise=14*clamp(age*(tiers?4:.8));
    tag(c,'+'+points,hop?Math.min(286,x+52):173,75-rise);
    for (let i=0;i<5;i++) {
      c.fillStyle=i%2?mint:gold;
      c.fillRect(x+30+10*Math.cos(i*5),y-15+Math.sin(i*5)*12-rise,3,3);
    }
  }
  return tiers?step.multiplier+'×':age<0?'拾取':'得分';
}
function boost(c,s,art,key,t,actor) {
  const priority=key==='priority',kind=priority?'energy':key,seal=s.runner.seal;
  const spec=drinksFor(s.course)[kind],hit=firstDrink(key);
  const second=priority && t>=2.5,age=t-hit;
  const active=age>=0 && age<spec.seconds;
  const at=hit+(second?2.5:0),offset=t-at,jump=clamp((offset+.72)/1.5);
  const start=second?154:46,x=seal?start+108*jump:109;
  const left=seal?start+68:marker(s,key,t,at,126);
  const show=second?'sport':kind;
  if (offset<0) {
    if (s.scene==='beach') drawJuice(c,art,show,left,51,36,t);
    else if (s.scene==='playland') drawPinwheel(c,art,show,left,51,36,t);
    else drawDrink(c,show,left,51,36,t);
  }
  const y=113-(s.runner.power?0:177*jump*(1-jump));
  if (active) {
    const color=kind==='sport'?mint:gold;
    rush(c,t,x,y,color);
    meter(c,1-age/spec.seconds,color);
    tag(c,(1+spec.extra)+'×',seal?(second?84:246):183,82,color);
  }
  const charge=seal && jump===0?clamp(offset+1.18):0;
  actor(x,y,{jump:y===113?-1:jump,charge});
  if (second && !active) return '恢复配速';
  if (offset>=0) return second?'保持金色':'加速';
  if (s.runner.power) return '自动拾取';
  if (seal && charge>0) return '按住';
  if (offset>=-.83 && offset<-.32) return seal?'松手':'轻点跳';
  return '靠近';
}
function energy(c,s,art,key,t,actor) {
  if (key==='chargeCost') {
    const charge=clamp(t-1),jump=clamp((t-2)/1.8);
    meter(c,1-charge*sealCost.charge/100);
    tag(c,Math.round(100-charge*sealCost.charge)+'%',191,22);
    actor(64+171*jump,113-144*jump*(1-jump),t<2?{charge}:jump<1?{jump}:{});
    return t<1?'准备':t<2?'按住蓄力':t<2.54?'松手':'满蓄起跳';
  }
  if (key==='diveCost') {
    const left=25-t*sealCost.swim;
    meter(c,left>0?left/100:1+left/100,left>0?'#ff8185':mint);
    actor(110,98+17*Math.sin(t*3),{wet:true});
    c.drawImage(art[left>0?'heart':'heart-empty'],178,10,22,22);
    return left>0?'消耗体力':'扣一心';
  }
  const {scene,runner:r}=s;
  const food=s.sea?supplies(scene,beachLight(s).night>=.5).land[0]:
    foodSprite(scene,({tokyo:'sushi',christmas:'gingerbread',romance:'love-cake',festival:'jiaozi'})[scene]||'boba');
  const age=t-2.5,seal=r.seal,jump=clamp((t-.6)/2);
  const x=seal?55+129*jump:107;
  if (age<0) c.drawImage(art[food],Math.floor(t*9)%4*64,0,64,64,marker(s,key,t,2.5,seal?184:x),78,34,34);
  const charge=seal?Math.min(t,.6):0;
  actor(x,113-(seal?138*jump*(1-jump):0),{jump:seal&&jump>0&&jump<1?jump:-1,charge:jump===0?charge:0});
  meter(c,age<0?.38-(seal?charge*sealCost.charge/100:.09*t):1-(seal?0:.09*age),age<0?'#ff955a':mint);
  if (seal && t<1.04) return t<.6?'按住':'松手';
  return age<0?'吃食物':'补体力';
}

export function runDemo(c,s,art,key,t,actor) {
  if (['pickup','streak','break'].includes(key)) return score(c,s,art,key,t,actor);
  if (['sport','energy','priority'].includes(key)) return boost(c,s,art,key,t,actor);
  if (['meal','chargeCost','diveCost'].includes(key)) return energy(c,s,art,key,t,actor);
  const x=s.runner.seal?46+t*44:111;
  if (key==='lives') {
    for (let i=0;i<4;i++) c.drawImage(art[i<2?'heart':'heart-empty'],75+24*i,12,22,22);
  } else if (key==='sprint') {
    tag(c,(5-t).toFixed(1)+'s',103,21);
    tag(c,Math.floor(t*44)+' m',210,53,mint);
  } else if (key==='free') meter(c,1);
  const jump=s.runner.seal?t%2.5/2.5:-1;
  actor(x,113-(jump>=0?jump*(1-jump)*154:0),{jump});
  return key==='sprint'?'计时中':key==='lives'?'不补心':key==='free'?'无消耗':'匀速';
}
