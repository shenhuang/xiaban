import {readChallenge} from '../challenge.js';

const endpoint='/api/challenges';
const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const idPath=new RegExp('^'+endpoint+'/(['+alphabet+']{8})$','i');
const local=/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/;
function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), b=>alphabet[b&31]).join('');
}

// Bound streamed requests too, including clients that omit Content-Length.
async function readBody(request) {
  if (Number(request.headers.get('Content-Length'))>1024) return null;
  const bytes=new Uint8Array(1024);
  let size=0;
  for await (const chunk of request.body || []) {
    if (size+chunk.byteLength>bytes.length) return null;
    bytes.set(chunk,size);
    size+=chunk.byteLength;
  }
  return new TextDecoder().decode(bytes.subarray(0,size));
}

async function save(db,code) {
  for (let attempt=0; attempt<4; attempt++) {
    const row=await db.prepare('INSERT INTO challenges (id,code) VALUES (?,?) ON CONFLICT DO NOTHING RETURNING id')
      .bind(newId(),code).first();
    if (row) return row;
    // A concurrent share of the same replay wins. Only retry an ID collision.
    const existing=await db.prepare('SELECT id FROM challenges WHERE code = ?').bind(code).first();
    if (existing) return existing;
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    const origin=request.headers.get('Origin');
    const headers={'Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    const reply=(body,status=200)=>Response.json(body,{status,headers});
    if (origin!==null) {
      const dev=env.LOCAL_DEV==='1' && local.test(url.origin) && local.test(origin);
      if (origin!=='https://shenhuang.github.io' && origin!=='https://wandering.rth1.xyz' && !dev) return reply({error:'origin'},403);
      headers['Access-Control-Allow-Origin']=origin;
    }
    const id=url.pathname.match(idPath)?.[1].toUpperCase();
    if (!id && url.pathname!==endpoint) return reply({error:'not found'},404);
    const method=id?'GET':'POST';
    if (request.method==='OPTIONS') {
      headers['Access-Control-Allow-Methods']=method;
      headers['Access-Control-Allow-Headers']='Content-Type';
      headers['Access-Control-Max-Age']='600';
      return new Response(null,{status:204,headers});
    }
    if (request.method!==method) return reply({error:'method'},405);
    try {
      const limit=id?env.LOOKUP_LIMIT:env.CREATE_LIMIT;
      const key=request.headers.get('CF-Connecting-IP') || 'local';
      if (!(await limit.limit({key})).success) {
        headers['Retry-After']='60';
        return reply({error:'rate limited'},429);
      }
      if (id) {
        const row=await env.DB.prepare('SELECT code FROM challenges WHERE id = ?').bind(id).first();
        return row ? reply(row) : reply({error:'not found'},404);
      }
      const type=request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
      if (type!=='text/plain' && type!=='application/json') return reply({error:'content type'},415);
      const text=await readBody(request);
      if (text===null) return reply({error:'too large'},413);
      let code;
      try { code=type==='text/plain'?text:JSON.parse(text)?.code; }
      catch { return reply({error:'invalid json'},400); }
      if (!readChallenge(code)) return reply({error:'invalid challenge'},400);
      const row=await save(env.DB,code);
      if (row) return reply(row,201);
    } catch {
      return reply({error:'unavailable'},503);
    }
    return reply({error:'unavailable'},503);
  }
};
