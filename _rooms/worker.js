// A single coordinator enforces the two-room limit atomically. These are
// friend races: the client runs the game and reports its own score.
import { DurableObject } from 'cloudflare:workers';

const origins = new Set([
  'https://shenhuang.github.io','https://xiaban-rooms.pages.dev','https://xiaban-rooms.shenhuang-games.workers.dev',
  'http://127.0.0.1:8794','http://localhost:8794'
]);
const roles = ['lufei','bao','shiwu','nezha','cy','sophia','surf','chen','power','flight','duo'];
const poses = ['run','jump','sit','swim'];
const maxRooms = 2, maxPlayers = 8;
const joinWindow = 10000, reconnectWindow = 15000;
const lobbyLifetime = 600000, raceLifetime = 300000, resultLifetime = 120000;
const compare = (a,b) => Number(a.dnf)-Number(b.dnf)
  || Math.round((b.last?.meters||0)*10)-Math.round((a.last?.meters||0)*10)
  || (a.last?.ms??Infinity)-(b.last?.ms??Infinity)
  || (b.last?.score||0)-(a.last?.score||0) || a.id-b.id;
const integer = (n,max) => Number.isSafeInteger(n) && n>0 && n<=max;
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
    return env.ROOMS.getByName('friends-v1').fetch(request);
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
      for (const ws of ctx.getWebSockets()) {
        if (!open(ws)) continue;
        const saved=ws.deserializeAttachment();
        if (!saved) continue;
        if (saved.until) {
          this.pending.set(ws,saved);
          continue;
        }
        const player=this.rooms.get(saved.room)?.players.find(p=>p.connection===saved.connection);
        if (!player) { close(ws); continue; }
        this.links.set(player,ws);
        if ((saved.last?.seq??0)>(player.last?.seq??0)) player.last=saved.last;
      }
      // A worker restart may lose a connection without a close event.
      // Give only those missing players the normal reconnect window.
      for (const room of this.rooms.values()) {
        if (room.players.some(p=>p.connection && !open(this.links.get(p)))) this.changed(room);
      }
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
  // No recurring timer. Wake only to expire an actual pending join,
  // reconnect reservation or room. No alarms remain when empty.
  schedule() {
    let due=Infinity;
    for (const item of this.pending.values()) due=Math.min(due,item.until);
    for (const room of this.rooms.values()) {
      due=Math.min(due,room.expires);
      for (const p of room.players) if (p.until) due=Math.min(due,p.until);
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
      room:room.code,host:room.host,course:room.course,startAt:room.startAt,
      players:room.players.map(p=>({
        id:p.id,role:p.role,ready:p.ready,online:open(this.links.get(p)),finished:p.finished,dnf:p.dnf,last:p.last
      })),
      ranking:room.players.slice().sort(compare).map(p=>p.id)
    };
  }
  broadcast(room,data,except) {
    const raw=JSON.stringify(data);
    for (const p of room.players) {
      const ws=this.links.get(p);
      if (ws!==except) write(ws,raw);
    }
  }
  changed(room,welcome) {
    // A socket may already be closing before its close event arrives.
    for (const p of room.players) if (p.connection && !open(this.links.get(p))) {
      this.links.delete(p);
      delete p.connection;
      p.until=Date.now()+reconnectWindow;
    }
    const online=room.players.filter(p=>open(this.links.get(p)));
    if (!online.some(p=>p.id===room.host)) room.host=online[0]?.id??null;
    if (!online.length && !room.players.some(p=>p.until)) {
      this.rooms.delete(room.code);
    } else {
      if (room.startAt && room.players.every(p=>p.finished) && !room.settled) {
        room.settled=true;
        room.expires=Date.now()+resultLifetime;
      }
      const state=this.snapshot(room);
      if (welcome) send(this.links.get(welcome),{t:'welcome',id:welcome.id,state});
      this.broadcast(room,{t:'state',state});
    }
    this.checkpoint();
  }
  remove(room,p) {
    delete p.until;
    if (!room.startAt) room.players=room.players.filter(x=>x!==p);
    else if (!p.finished) p.finished=p.dnf=true;
  }
  sweep(force=false) {
    const now=Date.now();
    if (!force && (!this.nextAlarm || now<this.nextAlarm)) return;
    for (const [ws,item] of this.pending) if (item.until<=now) this.reject(ws,'expired');
    for (const room of this.rooms.values()) {
      if (room.expires<=now) {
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
      if (expired.length) this.changed(room);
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
    if (m.t!=='join' || typeof m.key!=='string' || !/^[a-f0-9]{32}$/.test(m.key)
      || !roles.includes(m.role) || typeof m.create!=='boolean') return this.reject(ws,'join');
    let room=this.rooms.get(code);
    let p=room?.players.find(x=>x.key===m.key);
    if (!room) {
      if (!m.create) return this.reject(ws,'missing');
      if (this.rooms.size>=maxRooms) return this.reject(ws,'busy');
      const {scene='shanghai',target=1000}=m;
      if (!['shanghai','beach'].includes(scene) || ![1000,2000].includes(target)) return this.reject(ws,'course');
      const seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
      const course={scene,target,seed,ownerId:m.role,day:new Date(Date.now()+28800000).getUTCDay()};
      room={code,course,players:[],host:null,startAt:0,expires:Date.now()+lobbyLifetime};
      this.rooms.set(code,room);
    } else if (!p && m.create) return this.reject(ws,'exists');
    if (!p) {
      if (room.startAt) return this.reject(ws,'started');
      if (room.players.length>=maxPlayers) return this.reject(ws,'full');
      let id=1;
      while (room.players.some(x=>x.id===id)) id++;
      p={id,key:m.key,role:m.role,ready:false,last:null,finished:false,dnf:false};
      room.players.push(p);
    }
    this.pending.delete(ws);
    const previous=this.links.get(p);
    this.links.set(p,ws);
    if (previous) close(previous);
    delete p.until;
    p.connection=crypto.randomUUID();
    ws.serializeAttachment({room:code,connection:p.connection,last:p.last});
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
    if (m.t==='ready') {
      if (room.startAt || p.ready) return;
      p.ready=true;
      return this.changed(room);
    }
    if (m.t==='start') {
      if (p.id!==room.host) return error(ws,'host');
      if (room.startAt) return error(ws,'started');
      if (room.players.length<2) return error(ws,'players');
      if (!room.players.every(x=>x.ready && open(this.links.get(x)))) return error(ws,'ready');
      room.startAt=Date.now()+3000;
      room.expires=room.startAt+raceLifetime;
      return this.changed(room);
    }
    if (m.t!=='frame' && m.t!=='finish') return error(ws,'message');
    if (!room.startAt || Date.now()<room.startAt) return error(ws,'early');
    const {seq,meters,score}=m;
    if (p.finished || !integer(seq,raceLifetime*120/1000+1) || seq<=(p.last?.seq??0)) return;
    if (!Number.isFinite(meters) || meters<(p.last?.meters??0) || meters>room.course.target
      || !Number.isSafeInteger(score) || score<0 || score>1000000) return error(ws,'progress');
    if (m.t==='finish') {
      if (!integer(m.ms,raceLifetime)) return error(ws,'time');
      p.last={seq,meters,score,ms:m.ms};
      p.finished=true;
      return this.changed(room);
    }
    if (!poses.includes(m.pose)) return error(ws,'pose');
    if (!this.allow(ws,true)) return;
    p.last={seq,meters,score,pose:m.pose};
    ws.serializeAttachment({room:room.code,connection:p.connection,last:p.last});
    this.broadcast(room,{t:'frame',id:p.id,...p.last},ws);
  }
  detach(ws,leave=false) {
    if (this.pending.delete(ws)) return this.schedule();
    const member=this.member(ws);
    if (!member) return;
    const {room,p}=member;
    this.links.delete(p);
    delete p.connection;
    if (leave) this.remove(room,p);
    else p.until=Date.now()+reconnectWindow;
    this.changed(room);
  }
  webSocketClose(ws,code) {
    this.detach(ws);
    if (code!==1006 && ws.readyState!==3) ws.close(1000,'bye');
  }
  webSocketError(ws) { this.detach(ws); }
}
