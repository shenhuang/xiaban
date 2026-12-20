// A single coordinator enforces the two-room limit atomically. These are
// friend races: the client runs the game and reports its own score.
import { DurableObject } from 'cloudflare:workers';
import { isSelf, selfKinds } from '../self-runner.js';
import { normalizeNickname } from '../rooms/nickname.js';
import { continueDinner, grab } from './dinner.js';

const origins = new Set([
  'https://shenhuang.github.io','https://xiaban-rooms.pages.dev','https://xiaban-rooms.shenhuang-games.workers.dev',
  'http://127.0.0.1:8794','http://localhost:8794'
]);
const roles = ['lufei','bao','shiwu','nezha','cy','sophia','surf','chen','ziwei',...selfKinds.map(kind=>'self-'+kind)];
const poses = ['run','jump','sit'];
const maxRooms = 2, maxPlayers = 4;
const joinWindow = 10000, reconnectWindow = 90000;
const lobbyLifetime = 600000, finishWindow = 30000;
const legacyReconnectWindow = 15000;
// Identical displayed distances share a place. Seat number only stabilizes
// the order of tied rows. Drinks, penalties and arrival time do not break ties.
const compare = (a,b) => Number(a.dnf)-Number(b.dnf)
  || Math.round((b.last?.meters||0)*10)-Math.round((a.last?.meters||0)*10)
  || a.id-b.id;
const integer = (n,max) => Number.isSafeInteger(n) && n>0 && n<=max;
const count = (n,max) => n===0 || integer(n,max);
function newCourse({timeLimit,hurdles,dinnerRounds,seed:previous}) {
  let seed;
  do { seed=crypto.getRandomValues(new Uint32Array(1))[0]; } while (!seed || seed===previous);
  return {id:'sprint',scene:'stadium',timeLimit,hurdles,dinnerRounds,seed,
    ownerId:'lufei',day:new Date(Date.now()+28800000).getUTCDay()};
}
const open = ws => ws?.readyState===1;
const close = ws => {
  if (open(ws)) try { ws.close(1000,'bye'); } catch { /* Already disconnected */ }
};
// A broken connection must not interrupt delivery to the other runners.
const write = (ws,raw) => {
  if (!open(ws)) return;
  try { ws.send(raw); } catch { close(ws); }
};
const send = (ws,data) => write(ws,JSON.stringify(data));
const error = (ws,code) => send(ws,{t:'error',code});

// Old v3 pages can show the pre-meal countdown but have no waiting screen.
function compatible(state,p) {
  if (p.supportsResume || state.dinner?.phase!=='waiting') return state;
  return {...state,dinner:{...state.dinner,phase:'intro'}};
}

export default {
  fetch(request,env) {
    const path=new URL(request.url).pathname;
    if (path==='/health' && request.method==='GET') {
      const headers={'Cache-Control':'no-store'};
      const origin=request.headers.get('Origin');
      if (origins.has(origin)) headers['Access-Control-Allow-Origin']=origin;
      return Response.json({ok:true},{headers});
    }
    if (!/^\/room\/[A-Z0-9]{6}$/.test(path))
      return new Response('Not found',{status:404});
    if (!origins.has(request.headers.get('Origin'))) return new Response('Forbidden',{status:403});
    if (request.method!=='GET' || request.headers.get('Upgrade')?.toLowerCase()!=='websocket')
      return new Response('WebSocket required',{status:426});
    return env.ROOMS.getByName('friends-v2').fetch(request);
  }
};

export class Rooms extends DurableObject {
  constructor(ctx,env) {
    super(ctx,env);
    this.pending=new Map(); // socket -> {room, until}
    this.links=new Map(); // player object -> socket, never shared between rooms
    this.budgets=new WeakMap();
    ctx.blockConcurrencyWhile(async()=>{
      const [stored,alarm]=await Promise.all([ctx.storage.get('rooms'),ctx.storage.getAlarm()]);
      this.nextAlarm=alarm;
      this.rooms=new Map(stored||[]);
      // Keep the same coordinator so existing v2 and new v3 rooms share
      // one capacity limit. A dormant v1 instance may still wake on an alarm.
      for (const [code,room] of this.rooms) if (!room.round) this.rooms.delete(code);
      for (const ws of ctx.getWebSockets()) {
        if (!open(ws)) continue;
        const saved=ws.deserializeAttachment();
        if (!saved) continue;
        if (saved.until) {
          this.pending.set(ws,saved);
          continue;
        }
        const room=this.rooms.get(saved.room);
        const player=room?.players.find(p=>p.connection===saved.connection);
        if (!player) { error(ws,saved.round?'expired':'version'); close(ws); continue; }
        this.links.set(player,ws);
        // A socket stays connected across rounds. Its last attachment can
        // predate a rollover when the object hibernates in the waiting room.
        if (saved.round===room.round && !player.finished &&
            (saved.last?.seq??0)>(player.last?.seq??0)) player.last=saved.last;
      }
      // A worker restart may lose a connection without a close event.
      // Give only those missing players the normal reconnect window.
      for (const room of this.rooms.values()) {
        // Preserve the original disconnect time of live reservations from
        // before this update. Never restart grace when the object wakes.
        const now=Date.now();
        let migrated=false;
        for (const p of room.players) {
          p.nickname??='';
          if (p.supportsResume!==undefined) continue;
          p.supportsResume=false;
          p.tableReady=open(this.links.get(p));
          if (p.until>now) {
            p.until+=reconnectWindow-legacyReconnectWindow;
            if (!room.startAt) room.expires=Math.max(room.expires,p.until+30000);
          }
          migrated=true;
        }
        if (room.startAt && !room.dinner && !room.finishUntil && room.expires>now) {
          room.finishUntil=room.expires=room.startAt+room.course.timeLimit*1000+finishWindow;
          migrated=true;
        }
        for (const p of room.previous?.players||[]) p.nickname??='';
        if (migrated || room.players.some(p=>p.connection && !open(this.links.get(p)))) this.changed(room);
      }
      if (stored && stored.length!==this.rooms.size) this.checkpoint();
      else this.schedule();
    });
  }
  fetch(request) {
    this.sweep();
    if (this.pending.size>=24) return new Response('Busy',{status:429});
    const {0:client,1:ws}=new WebSocketPair();
    const waiting={room:new URL(request.url).pathname.slice(6),until:Date.now()+joinWindow};
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment(waiting);
    this.pending.set(ws,waiting);
    this.schedule();
    return new Response(null,{status:101,webSocket:client});
  }
  // One alarm covers joins, reservations, phase changes and room expiry.
  // An in-memory timer keeps short dinner phases responsive while awake.
  schedule() {
    let due=Infinity,dinnerDue=Infinity;
    for (const item of this.pending.values()) due=Math.min(due,item.until);
    for (const room of this.rooms.values()) {
      // Give the live timer a short lead over the persistent fallback. Two
      // simultaneous wakeups would race to replace the same SQLite alarm.
      due=Math.min(due,room.expires+(room.dinner?300:0));
      if (room.dinner) dinnerDue=Math.min(dinnerDue,room.expires);
      for (const p of room.players) if (p.until) due=Math.min(due,p.until);
    }
    if (dinnerDue!==this.dinnerDue) {
      clearTimeout(this.dinnerTimer);
      this.dinnerDue=dinnerDue;
      if (Number.isFinite(dinnerDue)) {
        this.dinnerTimer=setTimeout(()=>{
          this.dinnerDue=null;
          this.sweep(true);
        },Math.max(0,dinnerDue-Date.now()));
      }
    }
    const next=due===Infinity?null:due;
    if (next===this.nextAlarm) return;
    this.nextAlarm=next;
    if (next===null) this.ctx.storage.deleteAlarm();
    else this.ctx.storage.setAlarm(next);
  }
  checkpoint() {
    if (this.rooms.size) this.ctx.storage.put('rooms',[...this.rooms]);
    else this.ctx.storage.delete('rooms');
    this.schedule();
  }
  snapshot(room) {
    return {
      resume:true,now:Date.now(),
      room:room.code,host:room.host,round:room.round,course:room.course,startAt:room.startAt,
      previous:room.previous,dinner:room.dinner??null,
      players:room.players.map(p=>({
        // Keep a known sprite in role for cached v3 clients. New clients
        // restore the public template or runner ID, including on prior results.
        id:p.id,...(isSelf(p.role)?{role:'chen',selfRole:p.role}:
          p.role==='ziwei'?{role:'chen',runnerRole:p.role}:{role:p.role}),
        nickname:p.nickname,ready:p.ready,online:open(this.links.get(p)),finished:p.finished,
        tableReady:p.tableReady!==false && open(this.links.get(p)),until:p.until||0,
        ...(p.coverAck && room.dinner?.phase==='covered'?{coverSeen:p.coverAt===room.dinner.at}:{}),
        dnf:p.dnf,left:Boolean(p.left),last:p.last
      })),
      ranking:room.players.slice().sort(compare).map(p=>p.id)
    };
  }
  nextRound(room) {
    // Freeze only public results, never session keys or a nested match history.
    // Keep the original player objects because live sockets are keyed by them.
    const {round,course,players,ranking}=this.snapshot(room);
    room.previous={round,course,players,ranking};
    if (room.dinner) {
      const {scores,turn,season,phase}=room.dinner;
      const played=phase==='open' || phase==='outcome'?turn:turn-1;
      if (played) room.previous.dinner={scores,turn:played,season};
      delete room.dinner;
    }
    if (room.dinnerReason) room.previous.dinnerReason=room.dinnerReason;
    delete room.dinnerReason;
    delete room.tableWaitAt;
    delete room.finishUntil;
    room.round++;
    room.course=newCourse(course);
    room.startAt=0;
    room.expires=Date.now()+lobbyLifetime;
    room.players=room.players.filter(p=>!p.left);
    for (const p of room.players) {
      p.ready=p.finished=p.dnf=false;
      p.tableReady=false;
      delete p.coverAt;
      delete p.deferred;
      p.last=null;
    }
  }
  broadcast(room,data,except) {
    const raw=JSON.stringify(data);
    let legacy;
    for (const p of room.players) {
      const ws=this.links.get(p);
      if (ws===except) continue;
      if (!p.supportsResume && data.state?.dinner?.phase==='waiting') {
        legacy??=JSON.stringify({...data,state:compatible(data.state,p)});
        write(ws,legacy);
      } else write(ws,raw);
    }
  }
  reserve(room,p) {
    this.links.delete(p);
    delete p.connection;
    p.tableReady=false;
    p.until=Date.now()+reconnectWindow;
    // A lobby close to expiry must still allow a full reconnect window
    // and time to use the restored seat. Empty rooms end with the last seat.
    if (!room.startAt) room.expires=Math.max(room.expires,p.until+30000);
  }
  changed(room,welcome) {
    // A socket may already be closing before its close event arrives.
    for (const p of room.players) if (p.connection && !open(this.links.get(p))) {
      this.reserve(room,p);
    }
    const online=room.players.filter(p=>open(this.links.get(p)));
    if (!room.players.some(p=>p.id===room.host && (p.until || open(this.links.get(p)))))
      room.host=online[0]?.id??null;
    if (!online.length && !room.players.some(p=>p.until)) {
      this.rooms.delete(room.code);
    } else {
      if (room.startAt && room.players.every(p=>p.finished) && !continueDinner(room,Date.now()))
        this.nextRound(room);
      const state=this.snapshot(room);
      if (welcome) send(this.links.get(welcome),{t:'welcome',id:welcome.id,state:compatible(state,welcome)});
      this.broadcast(room,{t:'state',state});
    }
    this.checkpoint();
  }
  remove(room,p) {
    delete p.until;
    p.tableReady=false;
    if (!room.startAt) {
      // Reusing a vacated seat must not give a newcomer the old player's
      // result when they open the previous standings in the lobby.
      const former=room.previous?.players.find(x=>x.id===p.id);
      if (former) former.left=true;
      room.players=room.players.filter(x=>x!==p);
    } else {
      p.left=true;
      delete p.key;
      if (!p.finished) p.finished=p.dnf=true;
    }
  }
  sweep(force=false) {
    const now=Date.now();
    if (!force && now<Math.min(this.nextAlarm??Infinity,this.dinnerDue??Infinity)) return;
    for (const [ws,item] of this.pending) if (item.until<=now) this.reject(ws,'expired');
    for (const room of this.rooms.values()) {
      if (!room.startAt && room.expires<=now) {
        for (const p of room.players) {
          const ws=this.links.get(p);
          if (ws) { this.links.delete(p); error(ws,'expired'); close(ws); }
        }
        this.rooms.delete(room.code);
        this.checkpoint();
        continue;
      }
      const expired=room.players.filter(p=>p.until<=now);
      for (const p of expired) this.remove(room,p);
      if (room.startAt && room.expires<=now) {
        // Never hold an entire room for a phone that never submitted a result.
        for (const p of room.players) if (!p.finished) p.finished=p.dnf=true;
        this.changed(room);
      } else if (expired.length) this.changed(room);
    }
    this.schedule();
  }
  alarm() {
    this.nextAlarm=null;
    this.sweep(true);
  }
  reject(ws,code) {
    this.pending.delete(ws);
    error(ws,code);
    close(ws);
    this.schedule();
  }
  join(ws,code,m) {
    let room=this.rooms.get(code);
    // Only pre-existing v2 rooms can accept a legacy join. A new room must
    // support the dinner phase, even when the host chooses to turn it off.
    if ((room && m.v!==(room.version??2)) || (m.v!==3 && (!room || m.create)))
      return this.reject(ws,'version');
    if (m.t!=='join' || typeof m.key!=='string' || !/^[a-f0-9]{32}$/.test(m.key)
      || !roles.includes(m.role) || typeof m.create!=='boolean') return this.reject(ws,'join');
    let p=room?.players.find(x=>x.key===m.key);
    if (m.rejoin===true && !p) return this.reject(ws,room?'lostSeat':'missing');
    if (!room) {
      if (!m.create) return this.reject(ws,'missing');
      if (this.rooms.size>=maxRooms) return this.reject(ws,'busy');
      const {scene='stadium',timeLimit,hurdles,dinnerRounds=5}=m;
      if (scene!=='stadium' || !integer(timeLimit,1800) || timeLimit%30 ||
          typeof hurdles!=='boolean' || !count(dinnerRounds,20))
        return this.reject(ws,'course');
      room={code,version:3,course:newCourse({timeLimit,hurdles,dinnerRounds}),players:[],host:null,
        round:1,previous:null,startAt:0,expires:Date.now()+lobbyLifetime};
      this.rooms.set(code,room);
    } else if (!p && m.create) return this.reject(ws,'exists');
    if (!p) {
      if (room.startAt) return this.reject(ws,'started');
      if (room.players.length>=maxPlayers) return this.reject(ws,'full');
      let id=1;
      while (room.players.some(x=>x.id===id)) id++;
      p={id,key:m.key,role:m.role,nickname:normalizeNickname(m.nickname),ready:false,last:null,finished:false,dnf:false};
      room.players.push(p);
    } else if (!room.startAt && typeof m.nickname==='string') {
      // Omitting the field on reconnect preserves the seat's name.
      // An explicitly empty field clears it only while in the lobby.
      p.nickname=normalizeNickname(m.nickname);
    }
    this.pending.delete(ws);
    const previous=this.links.get(p);
    this.links.set(p,ws);
    if (previous) {
      if (p.supportsResume) error(previous,'replaced');
      close(previous);
    }
    delete p.until;
    p.supportsResume=m.resume===true;
    p.coverAck=p.supportsResume && m.coverAck===true;
    delete p.coverAt;
    p.tableReady=!p.supportsResume;
    if (p.tableReady) delete p.deferred;
    p.connection=crypto.randomUUID();
    ws.serializeAttachment({room:code,connection:p.connection,round:room.round,last:p.last});
    this.changed(room,p);
  }
  // Permit short bursts when the phone wakes or buffers data. Never use
  // timers for throttling and never write position updates to SQLite.
  allow(ws,frames=false) {
    const now=Date.now();
    let b=this.budgets.get(ws);
    if (!b) {
      b={at:now,all:20,frames:6};
      this.budgets.set(ws,b);
    }
    const elapsed=Math.max(0,now-b.at)/1000;
    b.at=now;
    b.all=Math.min(20,b.all+elapsed*12);
    b.frames=Math.min(6,b.frames+elapsed*6);
    const name=frames?'frames':'all';
    if (b[name]<1) return false;
    b[name]--;
    return true;
  }
  member(ws) {
    const saved=ws.deserializeAttachment();
    if (!saved?.connection) return;
    const room=this.rooms.get(saved.room);
    const p=room?.players.find(p=>p.connection===saved.connection);
    if (p && this.links.get(p)===ws) return {room,p};
  }
  webSocketMessage(ws,raw) {
    this.sweep();
    if (!this.allow(ws) || typeof raw!=='string' || raw.length>512) {
      this.detach(ws);
      return this.reject(ws,'limit');
    }
    let m;
    try { m=JSON.parse(raw); } catch { return error(ws,'message'); }
    if (!m || typeof m!=='object' || Array.isArray(m)) return error(ws,'message');
    const waiting=this.pending.get(ws);
    if (waiting) return this.join(ws,waiting.room,m);
    const member=this.member(ws);
    if (!member) return;
    const {room,p}=member;
    if (m.t==='leave') {
      this.detach(ws,true);
      return close(ws);
    }
    if (m.t==='ping' && Number.isFinite(m.n)) return send(ws,{t:'pong',n:m.n,now:Date.now()});
    // A delayed message, including a retried finish, belongs only to its round.
    if (m.round!==room.round) {
      if (p.supportsResume && m.round<room.round && ['ready','finish','tableReady'].includes(m.t))
        send(ws,{t:'state',state:this.snapshot(room)});
      return;
    }
    if (m.t==='coverSeen') {
      const d=room.dinner;
      if (!p.coverAck || !p.tableReady || d?.phase!=='covered' || m.turn!==d.turn || m.at!==d.at) return;
      // The receipt belongs to this connection and this cover only. The
      // existing alarm still determines when to reveal the dish.
      if (p.coverAt!==d.at) {
        p.coverAt=d.at;
        this.checkpoint();
      }
      return send(ws,{t:'state',state:this.snapshot(room)});
    }
    if (m.t==='tableReady' || m.t==='tableAway') {
      if (!p.supportsResume || !room.startAt || !room.course.dinnerRounds || !p.finished) return;
      const ready=m.t==='tableReady';
      if (p.tableReady===ready) return send(ws,{t:'state',state:this.snapshot(room)});
      p.tableReady=ready;
      if (!ready) delete p.coverAt;
      if (ready) delete p.deferred;
      return this.changed(room);
    }
    if (m.t==='grab') {
      if (open(ws) && grab(room,p,m,Date.now())) this.changed(room);
      return;
    }
    if (m.t==='nickname') {
      if (room.startAt || typeof m.nickname!=='string') return;
      const name=normalizeNickname(m.nickname);
      if (p.nickname===name) return;
      p.nickname=name;
      return this.changed(room);
    }
    if (m.t==='role') {
      if (room.startAt || p.role===m.role) return;
      if (!roles.includes(m.role)) return error(ws,'role');
      p.role=m.role;
      p.ready=false;
      return this.changed(room);
    }
    if (m.t==='ready') {
      if (room.startAt || p.ready===m.ready) {
        if (p.supportsResume) send(ws,{t:'state',state:this.snapshot(room)});
        return;
      }
      if (typeof m.ready!=='boolean') return error(ws,'ready');
      p.ready=m.ready;
      return this.changed(room);
    }
    if (m.t==='start') {
      if (p.id!==room.host) return error(ws,'host');
      if (room.startAt) return error(ws,'started');
      const online=room.players.filter(x=>open(this.links.get(x)));
      if (online.length<2) return error(ws,'players');
      if (m.force!==true && (online.length!==room.players.length || !online.every(x=>x.ready)))
        return error(ws,'ready');
      room.startAt=Date.now()+3000;
      room.expires=room.startAt+room.course.timeLimit*1000+finishWindow;
      room.finishUntil=room.expires;
      for (const x of room.players) x.tableReady=!x.supportsResume && open(this.links.get(x));
      room.previous=null;
      return this.changed(room);
    }
    if (m.t!=='frame' && m.t!=='finish') return error(ws,'message');
    if (!room.startAt || Date.now()<room.startAt) return error(ws,'early');
    const {seq,meters,score}=m;
    const seconds=room.course.timeLimit;
    if (p.finished) {
      if (m.t==='finish' && p.supportsResume) send(ws,{t:'state',state:this.snapshot(room)});
      return;
    }
    if (!integer(seq,seconds*120+1) || seq<=(p.last?.seq??0)) return;
    // Medium race pace with a gold drink is under 90 game meters per second.
    if (!Number.isFinite(meters) || meters<(p.last?.meters??0) || meters>seconds*100
      || !count(score,1000000)) return error(ws,'progress');
    if (m.t==='finish') {
      if (m.ms!==seconds*1000) return error(ws,'time');
      const {drinks=0,hits=0}=m;
      if (!count(drinks,seconds) || !count(hits,room.course.hurdles?seconds:0)) return error(ws,'progress');
      p.last={seq,meters,score,ms:m.ms,drinks,hits};
      p.finished=true;
      return this.changed(room);
    }
    if (!poses.includes(m.pose)) return error(ws,'pose');
    if (!this.allow(ws,true)) return;
    p.last={seq,meters,score,pose:m.pose};
    // Old clients send just the pose. Bad optional animation samples must
    // not interrupt the remaining progress updates or affect scoring.
    if (Number.isFinite(m.air) && m.air>=0 && m.air<=4) p.last.air=m.air;
    if (Number.isFinite(m.leap) && m.leap>=-1 && m.leap<=3) p.last.leap=m.leap;
    if (Number.isFinite(m.pit) && m.pit>=0 && m.pit<=6) p.last.pit=m.pit;
    ws.serializeAttachment({room:room.code,connection:p.connection,round:room.round,last:p.last});
    this.broadcast(room,{t:'frame',id:p.id,round:room.round,...p.last},ws);
  }
  detach(ws,leave=false) {
    if (this.pending.delete(ws)) return this.schedule();
    const member=this.member(ws);
    if (!member) return;
    const {room,p}=member;
    if (leave) {
      this.links.delete(p);
      delete p.connection;
      this.remove(room,p);
    } else this.reserve(room,p);
    this.changed(room);
  }
  webSocketClose(ws,code) {
    this.detach(ws);
    if (code!==1006 && ws.readyState!==3) ws.close(1000,'bye');
  }
  webSocketError(ws) { this.detach(ws); }
}
