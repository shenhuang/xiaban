// Illustrate each consequence on a local clock. Use the live run only as a
// source of costumes, scenery, loaded sprites and applicable course rules.
import {drawHurdle,hurdlePose} from './hurdles.js?v=night31';
import {drawTetheredBuddy,buddyDelay} from './companion.js?v=night100';
import {drawCouple} from './couple.js?v=night71';
import {drawHound,drawBarrier,medkitSprite} from './chase.js?v=night74';
import {drawCrush,crushSpeed,heartsTime,thoughtTime} from './sophia.js?v=night71';
import {drawBottle} from './mermaid-art.js?v=night69';
import {beachLight} from './tide.js?v=night99';
import {foodSprite,isSprint,punchCapacity,punchInterval,stopTime,wineDuration} from './race.js?v=night102';
import {milk} from './toys.js?v=night71';
import {runningLine} from './lane.js?v=night71';

const x=112,base=113,u=48,line=runningLine(base,u);
const clamp=n=>Math.min(1,Math.max(0,n));
const ink='#19173d',gold='#ffdf58',mint='#85fff3';
const bump=1.3,biteAt=2.42,fallAt=1.86,thinkAt=1.6,healAt=3.65,drinkAt=1.55;
// All markers are in 320 px lesson coordinates. Rebuild travel from the
// current frame so seeking, pausing and poster frames give the same result.
export function landScroll(s,key,t) {
  const r=s.runner;
  if (r.seal) return 0; // Fixed camera while the seal jumps to its target.
  if (key==='buddyEat'||key==='buddyGuard') return 48*t;
  if (key==='dog') {
    const slow=Math.min(biteAt-bump,Math.max(0,t-bump));
    const dash=Math.min(1.15,Math.max(0,t-biteAt));
    return 86*t-39*slow+64*dash;
  }
  if (key==='crush') {
    const rise=Math.min(t,thinkAt);
    const speed=elapsed=>crushSpeed({phase:'hearts',elapsed});
    const before=rise*(speed(0)+speed(heartsTime*rise/thinkAt))*.5;
    return 78*(before+Math.max(0,t-healAt));
  }
  if (key==='hurdle' && !r.power) {
    const pace=r.steadyPace && !isSprint(s.course)?83:62;
    return 83*Math.min(t,fallAt)+pace*Math.max(0,t-fallAt-stopTime);
  }
  if (key==='wine' && !r.steadyPace) {
    const after=Math.max(0,t-drinkAt);
    return 66*(Math.min(t,drinkAt)+.75*(.76*Math.min(after,wineDuration)+Math.max(0,after-wineDuration)));
  }
  if (key==='food' && !r.power && r.foodDamage!==2) return 94*t;
  if (key==='well'||key==='couple'||key==='cracker'||key==='hurdle'||key==='food' && r.power) return 74*t;
  return 66*t;
}
// Project a fixed point by its contact time and place relative to the runner.
const marker=(s,key,t,at,center)=>center+landScroll(s,key,at)-landScroll(s,key,t);
function label(c,text,x,y,color=gold) {
  c.save();
  c.font='18px Arcade, sans-serif';
  c.textBaseline='middle';
  c.textAlign='center';
  c.lineJoin='round';
  c.lineWidth=4;
  c.strokeStyle=ink;
  c.strokeText(text,x,y);
  c.fillStyle=color;
  c.fillText(text,x,y);
  c.restore();
}
function hearts(c,s,art,n) {
  const max=s.runner.maxLives,d=max>5?16:20;
  for(let i=0;i<max;i++) c.drawImage(art[i<n?'heart':'heart-empty'],48+i*d,8,d,d);
}
function pop(c,x,y,age,color=gold) {
  if (age<0 || age>.55) return;
  const p=age/.55,r=12+25*p,d=Math.ceil(4*(1-p));
  c.fillStyle=color;
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4,l=Math.round(x+r*Math.cos(a)),b=Math.round(y+r*Math.sin(a)+12*p*p);
    c.fillRect(l-d,b,2*d,2);
    c.fillRect(l,b-d,2,2*d);
  }
}
function tile(c,art,name,m,y,t) {
  c.drawImage(art[name],Math.floor(9*t)%4*64,0,64,64,Math.round(m)-17,Math.round(y)-17,34,34);
}
function leap(actor,p,peak=50) {
  const jump=clamp(p);
  actor(x,base-4*peak*jump*(1-jump),jump>0 && jump<1?{jump}:{});
}
function hop(actor,t,start,distance) {
  const jump=clamp((t-start)/1.76),hero=50+distance*jump;
  actor(hero,base-172*jump*(1-jump),jump>0 && jump<1?{jump}:{charge:jump===0?clamp(t-start+1):0});
  return hero;
}
function companion(c,s,art,t,actor,guard) {
  const park=s.scene==='playland',night=beachLight(s).night>=.5;
  const age=t-2.8,bite=age>=0;
  const kind=guard?(park?'spring-box':night?'night-crab-walk':'urchin'):
    foodSprite(s.scene,({tokyo:'sushi',christmas:'gingerbread',romance:'love-cake'})[s.scene]||'boba');
  actor(x,base,{buddy:false});
  drawTetheredBuddy(c,art,{time:t,runner:s.runner,scene:s.scene,leap:-1,
    buddyBite:bite?Math.max(0,.52-age):0,buddySpikes:kind==='urchin' && bite,
    buddyCooldown:bite?buddyDelay-age:0},x,base,Math.floor(10*t)%8,-1,u,1);
  if (!bite) tile(c,art,kind,marker(s,guard?'buddyGuard':'buddyEat',t,2.8,181),98-12*clamp(1+age*3),kind==='spring-box'?0:t);
  pop(c,175,82,age);
  if (bite) label(c,Math.ceil(buddyDelay-age)+'s',162,53);
  return bite?'消化中':guard?'同伴挡住':'同伴代吃';
}
function dream(c,s,art,t,actor) {
  const r=s.runner,wet=!!(r.mermaid && s.sea);
  const thinking=t>=thinkAt && t<healAt;
  if (thinking && !wet) c.drawImage(art[r.prefix+'think'],x-29,base-48+Math.sin(t*6),58,53);
  else actor(x,base,{wet});
  if (t<healAt) drawCrush(c,{phase:thinking?'thinking':'hearts',elapsed:thinking?(t-thinkAt)*thoughtTime/(healAt-thinkAt):t*heartsTime/thinkAt},
    art.heart,x,base,u,320,136,false,false,r.mermaid,wet);
  hearts(c,s,art,r.maxLives-(t<healAt?1:0));
  pop(c,98,18,t-healAt,mint);
  return t<thinkAt?wet?'魔法满':'不能跳':thinking?'想他':'补一心';
}
function dog(c,s,art,t,actor) {
  const age=t-biteAt,gap=1-clamp((t-bump)/(biteAt-bump))+clamp(age/1.13);
  c.save();
  c.translate(marker(s,'dog',t,bump,163),line);
  c.rotate(clamp((t-bump)*5)*1.5);
  drawBarrier(c,0,0,u,t);
  c.restore();
  hearts(c,s,art,s.runner.maxLives-(age>=0?1:0));
  drawHound(c,art.hound,{chase:{gap,cry:age>=0?Math.max(0,1.15-age):0,bark:0},ko:0},143,base,u,t,()=>{},false);
  if (age>=0 && age<1.15) c.drawImage(art['chase-hurt'],Math.floor(t*15)%8*192,0,192,176,114,65,58,53);
  else actor(143,base);
  pop(c,131,94,age);
  return t<bump?'路障':age<0?'减速':age<1.15?'被咬 -1':'快跑';
}
function heal(c,s,art,key,t,actor) {
  const r=s.runner,kit=key==='rescue',no=key==='coffee' && s.scene!=='christmas' && r.noCoffee;
  const p=(t-1.54)/2.04,age=t-2.75,left=marker(s,key,t,2.75,r.seal?201:x+18);
  if (kit) drawBarrier(c,left,line,u,t);
  hearts(c,s,art,r.maxLives-(age<0 || no?1:0));
  if (age<0 || no) {
    const y=(kit?50:90)+3*Math.sin(t*5);
    if (kit && s.scene==='playland') tile(c,art,milk,left,y,t);
    else c.drawImage(kit?medkitSprite():art[key==='rose'?'rose':s.scene==='christmas'?'apple':'coffee'],left-16,y-16,32,32);
    if (!kit && !no) c.drawImage(art.heart,left-8,y-27,16,16);
  }
  if (kit) leap(actor,p,36);
  else if (r.seal) hop(actor,t,1.1,151);
  else actor(x,base);
  if (!no) pop(c,r.seal?201:x+16,kit?52:87,age,mint);
  if (no || age>=0) return no?'不能喝':'补一心';
  if (kit && t>=1.38 && t<1.94) return '轻点跳';
  return r.seal?t<1.1?'按住':t<1.58?'松手':'跳过去':'拿补给';
}
function dodge(c,s,art,key,t,actor) {
  const r=s.runner,age=t-2.45;
  const struck=r.power && key!=='well',hit=struck && age>=0,fly=hit && key!=='couple'?age:0;
  const left=marker(s,key,t,2.45,r.seal?154:x+(struck?38:0))+fly*230;
  if (key==='couple') drawCouple(c,left,line-4,u,t,false);
  else if (key==='well') {
    if (r.power) c.drawImage(art.lid,left-23,line-6,46,15);
    else c.drawImage(art.well,left-23,line-36,46,46);
  } else if (key==='hurdle') drawHurdle(c,left,line-168*fly,u);
  else if (key==='food') tile(c,art,s.scene==='tokyo'?'sushi':'boba',left,98-fly*168,t);
  else tile(c,art,'firecracker',left,98-fly*168,t);
  if (r.power) {
    actor(x,base,struck && age>=-.27 && age<.34?{strike:(age+.27)/.61}:{});
    if (struck) pop(c,x+37,82,age);
    return !struck?'安全通过':hit?key==='couple'?'挡住爱心':'打飞':age<-.45?'靠近':'轻点出拳';
  }
  if (r.seal) hop(actor,t,1.57,208);
  else leap(actor,(age+1)/2);
  if (age>1) return '安全通过';
  if (r.seal) return t<.57?'靠近':t<1.57?'按住':t<2.05?'松手':'跳过去';
  return age< -1.16?'靠近':age<-.6?'轻点跳':'跳过去';
}
function hurdle(c,s,t,actor) {
  const age=t-fallAt,pose=hurdlePose(clamp(age/stopTime)*stopTime);
  const seal=s.runner.seal,contact=seal?163:x;
  if (age<stopTime) drawHurdle(c,marker(s,'hurdle',t,fallAt,contact+(seal?41:14)),line,u,clamp(age/.34)**2);
  if (!seal) actor(x-u*pose.back,base-u*pose.lift,{sit:pose.seated});
  else if (age<0) {
    // A short charge lands too close to the bar. The camera stays put.
    const p=clamp((t-.64)/(fallAt-.64));
    actor(50+(contact-50)*p,base-112*p*(1-p),p?{jump:p}:{charge:t});
  } else if (age<stopTime) {
    const p=clamp(age/.56);
    actor(contact,base-u*2.85*p*(1-p),{sit:true});
  } else {
    const recovery=age-stopTime,p=clamp((recovery-.33)/.84);
    actor(contact+85*p,base-84*p*(1-p),p>0 && p<1?{jump:p}:{charge:p?0:recovery});
  }
  pop(c,contact+(seal?33:10),92,age);
  label(c,(10+t).toFixed(1)+'s',125,20,mint);
  return age<0?'靠近':age<stopTime?'计时继续':s.runner.steadyPace && !isSprint(s.course)?'配速不变':'减速起步';
}
export function landDemo(c,s,art,key,t,actor) {
  const r=s.runner;
  if (key==='buddyEat' || key==='buddyGuard') return companion(c,s,art,t,actor,key==='buddyGuard');
  if (key==='crush') return dream(c,s,art,t,actor);
  if (key==='dog') return dog(c,s,art,t,actor);
  if (key==='rose' || key==='rescue' || key==='coffee') return heal(c,s,art,key,t,actor);
  if (key==='hurdle' && !r.power) return hurdle(c,s,t,actor);
  if (['well','cracker','couple','hurdle'].includes(key) || key==='food' && r.power) return dodge(c,s,art,key,t,actor);
  if (key==='punch') {
    const age=t-2.35;
    actor(x,base,age>=-.24 && age<.36?{strike:(age+.24)/.6}:{});
    const n=age<0?punchCapacity:punchCapacity-1+clamp(age/punchInterval);
    for(let i=0;i<punchCapacity;i++){
      c.fillStyle=ink;c.fillRect(77+i*33,10,30,21);
      c.fillStyle=gold;
      const h=Math.floor(15*clamp(n-i));
      c.fillRect(80+i*33,28-h,24,h);
    }
    pop(c,x+43,88,age);
    return age<-.24?'满拳':age<.36?'轻点出拳':n<punchCapacity?'恢复中':'补满';
  }
  const at=key==='wine' && !r.seal?drinkAt:2.74;
  const age=t-at,left=marker(s,key,t,at,x+18);
  if (key==='magic') {
    actor(x,base);
    if (age<0) drawBottle(c,left,87,72,t,false,false);
    pop(c,x+16,82,age,mint);
    const value=50+25*clamp(age*4);
    c.fillStyle=ink;c.fillRect(54,12,91,17);
    c.fillStyle='#e49bff';c.fillRect(57,15,.85*value,11);
    label(c,Math.round(value)+'%',175,21,mint);
    return age<0?'捡药水':'魔法 +25%';
  }
  if (key==='wine') {
    const dizzy=age>=0 && age<wineDuration;
    if (age<0) tile(c,art,foodSprite(s.scene,'mulled-wine'),r.seal?208:left,96,t);
    const hero=r.seal?hop(actor,t,1.1,158):x;
    if (!r.seal) actor(x,base);
    const speed=r.steadyPace || age<0?1:dizzy?.76*.75:.75;
    for(let i=0;i<9;i++) {
      c.fillStyle=ink;c.fillRect(62+13*i,12,13,16);
      c.fillStyle=i<9*speed?speed===1?mint:gold:'#51436b';
      c.fillRect(64+13*i,14,10,12);
    }
    if (dizzy) for(let i=0;i<3;i++) {
      const a=t*6+i*2.094;
      const m=Math.round(hero+26*Math.cos(a)),y=Math.round(46+5*Math.sin(a));
      c.fillStyle=gold;c.fillRect(m-5,y-1,11,3);c.fillRect(m-1,y-5,3,11);
    }
    if (r.seal && t<1.58) return t<1.1?'按住':'松手';
    return age<0?'热红酒':r.steadyPace?'配速不变':dizzy?'减速 '+Math.ceil(wineDuration-age)+' 秒':'重新加速';
  }
  if (key==='immune') {
    actor(x,base);
    tile(c,art,r.immuneTo,left,95,t);
    hearts(c,s,art,r.maxLives);
    return age<0?'羊肉串':'不扣心';
  }
  if (key==='food') {
    const kind=s.scene==='tokyo'?'sushi':'boba',high=s.course.food==='many' || s.course.id==='endless';
    if (r.foodDamage===2) {
      if (age<0) tile(c,art,kind,left,96,t);
      hearts(c,s,art,r.maxLives-(age>=0?2:0));
      pop(c,x+15,90,age);
      actor(x,base);
      return age<0?'当心':'扣两心';
    }
    const p=(t-1.45)/1.9;
    tile(c,art,kind,marker(s,key,t,2.4,x),96,t);
    if (high) tile(c,art,kind,marker(s,key,t,4.23,x),45,t);
    leap(actor,p);
    return t>3.36?high?'从下方过':'安全通过':t<1.29?'靠近':t<1.85?'轻点跳':'跳过去';
  }
}
