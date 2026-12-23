import {selfKinds,selfKind,selfRunner,selfRecord,readSelf,saveSelf,deleteSelf,defaultSelfName} from './self-runner.js?v=night101';
import {selfSheet} from './self-art.js?v=night41';

// Only one local template can be equipped. Remote runners always use a
// separate, faceless atlas, even if the two players picked the same costume.
export function createSelfSlot(art,temporary) {
  const runners=selfKinds.map(selfRunner);
  let profile=null, record=null, runner=null;
  function release(prefix) {
    for (const sheet of ['avatar','jogger','cry','dumbbell-lift']) delete art[prefix+sheet];
  }
  function sheet(who,name) {
    const key=who.prefix+name;
    return art[key]??=selfSheet(selfKind(who.id),who===runner ? profile.photo : null,name);
  }
  function install(next,raw) {
    if (runner) {
      release(runner.prefix);
      runner.name=defaultSelfName;
    }
    profile=next;
    record=raw;
    runner=next ? runners.find(r=>selfKind(r.id)===next.kind) : null;
    if (runner) {
      runner.name=next.name||defaultSelfName;
      sheet(runner,'avatar');
    }
  }
  return {
    runners,
    get runner(){return runner;},
    get profile(){return profile;},
    changed(){return record!==selfRecord(temporary);},
    async sync(canApply) {
      const raw=selfRecord(temporary);
      if (raw===record) return false;
      const next=await readSelf(temporary,raw);
      if (raw!==selfRecord(temporary) || !canApply()) return false;
      install(next,raw);
      return true;
    },
    async save(kind,canvas,name) {
      const next=await saveSelf(kind,canvas,temporary,name);
      install(next,selfRecord(temporary));
    },
    remove() {
      deleteSelf(temporary);
      install(null,null);
    },
    opponent(who) {
      const peer={...who,name:'自定义跑者',prefix:'peer-'+who.prefix};
      sheet(peer,'avatar');
      return peer;
    },
    forgetPeer(who) {
      if (who?.self) release(who.prefix);
    },
    avatar(who) {
      return sheet(who,'avatar').toDataURL();
    },
    prepare(who,images) {
      if (!who?.self) return;
      for (const key of images) {
        if (key.startsWith(who.prefix)) sheet(who,key.slice(who.prefix.length));
      }
    },
    preview(who) {return sheet(who,'jogger');}
  };
}
