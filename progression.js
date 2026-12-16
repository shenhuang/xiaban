// Roster progress belongs to this browser. A prior personal best proves that a
// run ended, but the old save format didn't record whether it crossed the line.
export function createProgress(read,store,best) {
  const yes=key=>read(key,'')==='yes';
  const unlocked=new Set(['lufei','bao']);
  if (yes('finished-run')) unlocked.add('shiwu');
  if (best>0 || yes('completed-run') || yes('finished-run')) unlocked.add('nezha');
  if (yes('unlocked-cy')) unlocked.add('cy');
  if (yes('unlocked-chen')) unlocked.add('chen');
  let heals=Math.max(0,Math.floor(Number(read('heals','0'))||0));
  const sophiaThreshold=3;
  if (heals>=sophiaThreshold) unlocked.add('sophia');
  const additions=[];
  function unlock(id,key) {
    if (unlocked.has(id)) return;
    unlocked.add(id);
    if (key) store(key,'yes');
    additions.push(id);
  }
  return {
    available(id){return unlocked.has(id);},
    meal(s){
      s.meals++;
      if (s.meals>=3) unlock('cy','unlocked-cy');
    },
    heal(s){
      if (s.lives>=s.runner.maxLives || s.lives<=0) return false;
      s.lives++;
      if (heals<sophiaThreshold) {
        heals++;
        store('heals',heals);
        if (heals===sophiaThreshold) unlock('sophia');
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
