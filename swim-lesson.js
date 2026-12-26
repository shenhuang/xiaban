// Rehearse each action on a fresh swimmer with the saved race's rules.
// A paused touch, pending turn or missed start must not leak into a lesson.
import {swimTempo,swimCourse,newSwim,nextFinish,stepSwim,pressSwim,releaseSwim,breathTarget} from './swim.js?v=night122';
import {drawSwim,swimTime} from './swim-stage.js?v=night122';
import {lessonPace} from './swim-icons.js?v=night120';
import {words} from './swim-qte.js?v=night122';

const dt=1/120;
export function swimExample(state,id,elapsed,poster=false) {
  const {version,goldStart,goldEnd}=state;
  const opponent=id==='poolPeer',finish=opponent || id==='poolDuel' || id==='poolFinish',start=id==='dive'||id==='poolSlip';
  const wall=id==='wall'||id==='poolWall',air=id==='breath'||id==='poolBreath';
  const b={...newSwim(swimCourse()),version,goldStart,goldEnd};
  const tempo=swimTempo(b),pace=(version>=2?5.4:4.5)*tempo;
  // Two attempts from identical starting speeds, first off-centre,
  // then perfect. One long attempt would carry over the first penalty.
  const pair=id==='poolBreath'||id==='poolWall';
  const early=pair && !poster && elapsed%5<2.5;
  const t=poster?(finish?3.3:id==='poolSlip'?2.2:5):elapsed%(pair?2.5:5);
  if (start) {
    if (!(version>=11)) {
      b.phase=version>=6?'aim':'block';
      b.delay=.65;
    }
  } else {
    Object.assign(b,{phase:'fly',speed:pace,meters:8,flow:version>=4?1:0,perfectFlow:true});
    if (finish) {
      b.target=state.target??state.stopAt??nextFinish(state);
      b.lengths=b.target/b.poolLength-1;
      b.meters=b.target-pace*2.35;
      b.time=b.meters/pace;
      if (opponent) {
        b.meters+=1.2;
        b.speed=3.65*tempo;
        b.perfectFlow=false;
        b.flow=0;
      }
    } else if (wall) b.meters=id==='poolWall'?46.35:42;
    else if (id==='poolBreath') b.oxygen=.48;
  }
  const target=early?(version>=7?(goldStart+goldEnd)/2:goldStart-.12)
    :(breathTarget(b)+(version>=7?1:goldEnd))/2;
  const tapAt=early?.30:(b.wallStart+b.wallEnd)/2;
  const ticks=Math.round(t/dt);
  for (let i=0;i<ticks && b.phase!=='finish';i++) {
    const tap=id==='dive' && (b.phase==='aim' && b.p>=.5-1e-9 || b.phase==='start' && b.time>=.10) ||
      air && b.phase==='fly' && !b.breaths && b.oxygen>=target ||
      wall && b.phase==='wall' && b.wallTap===null && b.p>=tapAt;
    // Stop on the actual last input frame for a reduced-motion still.
    if (tap) {
      if (poster) break;
      pressSwim(b);
      releaseSwim(b);
    }
    if (poster && b.phase==='choke' && b.phaseTime>.25) break;
    stepSwim(b,dt);
  }
  const hang=b.phase==='finish'?Math.max(0,t-b.clock):0;
  return {b,hang,pace,tempo};
}

export function swimDemo(c,avatar,state,id,t,poster,peer=avatar) {
  const {b,hang,pace,tempo}=swimExample(state,id,t,poster);
  c.save();
  const other=id==='poolDuel' && swimExample(state,'poolPeer',t,poster);
  const ghost=other && {swimmer:other.b,avatar:peer,finishTime:other.hang};
  const cue=drawSwim(c,320,136,avatar,b,false,id,hang,ghost);
  if (other) {
    words(c,'自己 '+swimTime(b.time),86,19,17,'#8affee',158);
    words(c,'邻道 '+swimTime(other.b.time),232,116,17,'#b1ddff',158);
  } else if (id==='poolFinish') {
    const color=b.phase==='finish'?'#ffdf58':'#8affee';
    words(c,Math.floor(b.meters)+' / '+b.target+' m',145,19,20,color,156);
    words(c,swimTime(b.time),225,116,24,color,160);
  } else if (id==='poolAir'||id==='poolWall'||id==='poolBreath') {
    const color=b.phase==='choke'||b.result==='GOOD'?'#ff8e8f':b.result==='GREAT'?'#ffdf58':'#8affee';
    const peak=id==='poolWall'?(b.version>=2?10.56:8.8)*tempo:pace;
    lessonPace(c,b.speed,peak,color);
    if (id==='poolBreath' && b.phase==='breath' && b.version>=7)
      words(c,Math.round(b.speed/pace*100)+'%',260,118,17,color,65);
  }
  c.restore();
  return cue;
}
