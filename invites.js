// Send a validated replay only when its owner asks for a poster. All
// preferences, unlocks, device identifiers and save data stay on the device.
const primary='https://xiaban-invite.pages.dev/api/challenges';
const alternate='https://xiaban-challenges.shenhuang-games.workers.dev/api/challenges';
const home='https://shenhuang.github.io/xiaban/';
const valid=id=>typeof id==='string' && /^[2-9A-HJ-NP-Z]{8}$/.test(id);
// Both hosts use the same insert-or-return operation. Retrying a lost
// response cannot create two different codes for the same run.
async function request(path,body) {
  try {return await transfer(primary+path,body,3200);}
  catch (error) {
    if (/^4\d\d$/.test(error.message) || !navigator.onLine) throw error;
    return transfer(alternate+path,body,4500);
  }
}

async function transfer(url,body,timeout) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeout);
  try {
    const response=await fetch(url,{
      method:body?'POST':'GET',body,signal:controller.signal,
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'
    });
    if (!response.ok) throw new Error(String(response.status));
    return await response.json();
  } finally {clearTimeout(timer);}
}

export async function shortLink(link) {
  if (!link) return null;
  const code=new URL(link).searchParams.get('c');
  if (!code) return link;
  const {id}=await request('',code);
  if (!valid(id)) throw Error('Missing challenge ID');
  return home+'?r='+id;
}

// Only extract invitation data from pasted text. Never navigate to or
// download a URL supplied in the input field.
function parse(text) {
  const raw=text.normalize('NFKC').trim();
  let value=raw;
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url=new URL(raw);
      const code=url.searchParams.get('c') ?? new URLSearchParams(url.hash.slice(1)).get('c');
      if (code) return {code};
      value=url.searchParams.get('r') || '';
    } catch {return {};}
  }
  const id=value.replace(/[\s-]/g,'').toUpperCase();
  return valid(id) ? {id} : {};
}

export function createJoin({opponent,ready,cancel}) {
  const el=id=>document.getElementById(id);
  const dialog=el('joinDialog'), input=el('joinCode'), submit=el('joinSubmit'), status=el('joinInfo');
  const help='输入战报上的 8 位挑战码，也可以粘贴挑战链接。';
  let version=0;
  function message(text,busy=false) {
    status.textContent=text;
    input.readOnly=submit.disabled=busy;
    submit.textContent=busy?'读取中…':'查看挑战';
  }
  async function lookup() {
    const token=++version;
    const {id,code}=parse(input.value);
    if (!id && !code) return message('请输入 8 位挑战码，或粘贴完整挑战链接。');
    message('正在读取这局挑战…',true);
    input.blur();
    try {
      const data=code || (await request('/'+id)).code;
      if (token!==version || !dialog.open) return;
      const race=opponent(data);
      if (!race) return message('挑战记录不完整，请检查链接或挑战码。');
      dialog.close();
      ready(race);
    } catch (error) {
      if (token!==version || !dialog.open) return;
      if (error.message==='404') return message('没找到这场挑战，请核对挑战码。');
      message(error.message==='429'?'请求较多，请稍后再试。':'暂时连不上挑战服务，请检查网络。');
      submit.textContent='重试';
    }
  }
  function close() {
    version++;
    dialog.close();
    cancel();
  }
  function open(id) {
    input.value=id??'';
    message(help);
    if (id!==undefined) input.readOnly=true;
    dialog.showModal();
    if (id!==undefined) lookup();
    else input.focus();
  }
  input.oninput=()=>message(help);
  el('joinForm').onsubmit=event=>{event.preventDefault();if (!submit.disabled) lookup();};
  el('joinCancel').onclick=close;
  dialog.oncancel=event=>{event.preventDefault();close();};
  dialog.oncontextmenu=event=>event.stopPropagation();
  el('joinRace').onclick=()=>open();
  return {open,dialog};
}
