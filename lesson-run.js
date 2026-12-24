// All values and poses are illustrative. Only read the current course.
import {comboLimit,comboSteps,liftPoints,pickupKind,foodSprite} from './race.js?v=night102';
import {sealCost,drawChick} from './seal.js?v=night99';
import {supplies} from './surf.js?v=night99';
import {beachLight} from './tide.js?v=night99';
import {drawPinwheel,pickupSprite} from './prizes.js?v=night110';
import {drawJuice} from './juice.js?v=night99';
import {drawDrink,drinksFor} from './drinks.js?v=night32';

const clamp=v=>Math.min(1,Math.max(0,v));
const gold='#ffdf55',mint='#81ffeb',ink='#151936';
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
  const step=comboSteps[Math.floor(t)],low=wet?117:113;
  if (key==='break') {
    const remain=clamp(1-t/3),limit=comboLimit(s);
    meter(c,remain,remain<.4?'#ff7881':mint);
    tag(c,Math.ceil(limit*remain)+'s',194,21);
    actor(111,low,{wet});
    tag(c,remain?comboSteps[0].count+' 连  '+comboSteps[0].multiplier+'×':'0 连  1×',221,80,remain?gold:'#ff9a9a');
    return remain?'倒计时':'断连';
  }
  const tiers=key==='streak',p=tiers?t%1:t/5;
  const hit=tiers?.38:.46,age=p-hit;
  const x=seal&&!wet&&!tiers?55+135*clamp((p-.12)/.38):106;
  const jump=seal&&!wet&&!tiers?(p-.12)/.38:-1;
  const left=seal&&!wet&&!tiers?194:x+16-age*338;
  const y=low-23;
  if (age<0) {
    if (seal) drawChick(c,{toy:s.scene==='playland'},left,wet?y:low,65,t,wet);
    else c.drawImage(art[pickupSprite(kind)],left-14,y-14+3*Math.sin(t*5),28,28);
  }
  actor(x,low-(jump>0&&jump<1?140*jump*(1-jump):0),{wet,jump:jump>0&&jump<1?jump:-1});
  const count=tiers?step.count:1,points=liftPoints*(tiers?step.multiplier:1);
  tag(c,(age<0?count-1:count)+' 连',117,22,mint);
  if (age>=0) {
    const rise=14*clamp(age*4);
    tag(c,'+'+points,seal&&!wet&&!tiers?249:173,75-rise);
    for (let i=0;i<5;i++) {
      c.fillStyle=i%2?mint:gold;
      c.fillRect(x+30+10*Math.cos(i*5),y-15+Math.sin(i*5)*12-rise,3,3);
    }
  }
  return tiers?step.multiplier+'×':age<0?'拾取':'得分';
}
function boost(c,s,art,key,t,actor) {
  const priority=key==='priority',kind=priority?'energy':key;
  const p=priority?t%2.5:t/2,second=priority&&t>=2.5;
  const jump=clamp((p-.42)/1.64),contact=p>=1.18;
  const active=second||contact;
  const left=126+(1.18-p)*135;
  const show=second?'sport':kind;
  if (!contact) {
    if (s.scene==='beach') drawJuice(c,art,show,left,51,36,t);
    else if (s.scene==='playland') drawPinwheel(c,art,show,left,51,36,t);
    else drawDrink(c,show,left,51,36,t);
  }
  const y=113-(s.runner.power?0:177*jump*(1-jump));
  if (active) {
    rush(c,t,109,y,kind==='sport'?mint:gold);
    const spec=drinksFor(s.course)[kind];
    meter(c,1-(t-(priority?1.18:2.36))/(priority?5:spec.seconds),kind==='sport'?mint:gold);
    tag(c,(1+spec.extra)+'×',183,82,kind==='sport'?mint:gold);
  }
  actor(109,y,{jump:y===113?-1:jump});
  return second?'保持金色':contact?'加速':s.runner.power?'自动拾取':s.runner.seal?'蓄力跳':'轻点跳';
}
function energy(c,s,art,key,t,actor) {
  if (key==='chargeCost') {
    const charge=clamp(t-1),jump=clamp((t-2)/1.8);
    meter(c,1-charge*sealCost.charge/100);
    tag(c,Math.round(100-charge*sealCost.charge)+'%',191,22);
    actor(64+171*jump,113-188*jump*(1-jump),t<2?{charge}:jump<1?{jump}:{});
    return t<2?'按住蓄力':'满蓄起跳';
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
  if (age<0) c.drawImage(art[food],Math.floor(t*9)%4*64,0,64,64,seal?184:x-74*age,78,34,34);
  actor(x,113-(seal?138*jump*(1-jump):0),{jump:seal&&jump>0&&jump<1?jump:-1});
  meter(c,age<0?.38-.09*t:1-(seal?0:.09*age),age<0?'#ff955a':mint);
  return age<0?'吃食物':'补体力';
}

export function runDemo(c,s,art,key,t,actor) {
  if (['pickup','streak','break'].includes(key)) return score(c,s,art,key,t,actor);
  if (['sport','energy','priority'].includes(key)) return boost(c,s,art,key,t,actor);
  if (['meal','chargeCost','diveCost'].includes(key)) return energy(c,s,art,key,t,actor);
  const x=46+t*44;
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
