// Only the first three real heals matter. Older saves may have larger totals.
const threshold=3;
export const powerGoal=10;
const count=value=>Number.isFinite(+value) ? Math.max(0,Math.floor(+value)) : 0;

export function createProgress(read,store,best,granted=[]) {
  const yes=key=>read(key,'')==='yes';
  const powerLifts=()=>Math.min(powerGoal,count(read('power-lifts',0)));
  const unlocked=new Set(['lufei','bao',...granted]);
  const additions=[];
  let heals=0;
  function sync(record) {
    const found=[];
    function add(id) {
      if (!unlocked.has(id)) {
        unlocked.add(id);
        found.push(id);
      }
    }
    // A prior best proves a run ended, but not necessarily at the finish line.
    if (yes('finished-run')) add('shiwu');
    if (record>0 || yes('completed-run') || yes('finished-run')) add('nezha');
    if (yes('unlocked-cy')) add('cy');
    if (yes('unlocked-chen')) add('chen');
    if (yes('unlocked-ziwei')) add('ziwei');
    heals=Math.max(heals,count(read('heals',0)));
    if (heals>=threshold) add('sophia');
    return found;
  }
  sync(best);
  // Older saves have unlock flags but no chronology. Leave those cards in
  // the original order ahead of any new arrivals, even on a repeat unlock.
  const recorded=new Set(unlocked);
  const order=id=>count(read('acquired-'+id,0));
  function acquired(id) {
    if (recorded.has(id)) return;
    recorded.add(id);
    // Separate keys keep simultaneous unlocks from replacing another tab's
    // list. A sequence also distinguishes several rewards in a single frame.
    if (order(id)) return;
    const next=count(read('acquired-count',0))+1;
    store('acquired-count',next);
    store('acquired-'+id,next);
  }
  function unlock(id,key) {
    acquired(id);
    if (unlocked.has(id)) return;
    unlocked.add(id);
    if (key) store(key,'yes');
    additions.push(id);
  }
  return {
    sync,
    unlock,
    acquired,
    order,
    available(id){return unlocked.has(id);},
    powerLifts,
    powerReady(){return !yes('unlocked-lufei') && powerLifts()===powerGoal;},
    dumbbell(s){
      if (s.runner.id!=='lufei' || yes('unlocked-lufei')) return false;
      const total=powerLifts();
      if (total>=powerGoal) return false;
      // A resumed checkpoint can still contain a weight already picked up.
      const marker=s.runId && 'power-lifts-'+s.runId;
      if (marker && count(read(marker,0))>=s.lifts) return false;
      if (marker) store(marker,s.lifts);
      store('power-lifts',total+1);
      return total+1===powerGoal;
    },
    meal(s){
      s.meals++;
      if (s.meals>=3) unlock('cy','unlocked-cy');
    },
    heal(s){
      if (s.lives>=s.runner.maxLives || s.lives<=0) return false;
      s.lives++;
      s.healSequence=(s.healSequence||0)+1;
      // Read again at the point of use, even if another tab's storage event
      // has not arrived. Replaying an older checkpoint must not count twice.
      if (heals<threshold) {
        heals=Math.max(heals,count(read('heals',0)));
        const marker=s.runId && 'healed-'+s.runId;
        if (heals<threshold && (!marker || count(read(marker,0))<s.healSequence)) {
          if (marker) store(marker,s.healSequence);
          store('heals',++heals);
        }
        if (heals>=threshold) unlock('sophia');
      }
      return true;
    },
    end(finished,slowed) {
      store('completed-run','yes');
      if (finished) unlock('shiwu','finished-run');
      unlock('nezha');
      if (finished && slowed===false) unlock('chen','unlocked-chen');
    },
    takeNew(){return additions.splice(0);}
  };
}
