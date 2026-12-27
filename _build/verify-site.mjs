// Compare served bytes with the current working tree. Only local source
// determines the request list. Never execute or follow downloaded content.
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,realpathSync} from 'node:fs';
import {join,posix} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs,promisify} from 'node:util';
import {setTimeout as sleep} from 'node:timers/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const pages='https://shenhuang.github.io/xiaban/';
const curl=promisify(execFile);
const hash=data=>createHash('sha256').update(data).digest('hex');
const asset=/^(?:assets|rooms)\/[a-zA-Z0-9][\w.-]*\.(?:png|jpe?g|svg|webp|gif|woff2|mp3|wav|ogg)(?:\?v=[\w.-]+)?$/;
const source=/^(?:(?:rooms|vendor)\/)?[a-zA-Z0-9][\w.-]*\.(?:html|js|css)(?:\?v=[\w.-]+)?$/;

function manifest(extras) {
  const urls=new Map(),files=new Map();
  function add(relative) {
    if (!asset.test(relative) && !source.test(relative)) throw Error('非公开资源路径 '+relative);
    const name=relative.split('?')[0];
    if (files.has(name)) return urls.set(relative,files.get(name));
    const path=join(root,name);
    if (realpathSync(path)!==path) throw Error('不读取符号链接 '+name);
    const body=readFileSync(path);
    const expected=body.length+' B SHA-256 '+hash(body);
    files.set(name,expected);
    urls.set(relative,expected);
    if (!source.test(relative)) return;

    // Read unminified imports, including lazy URLs that esbuild rewrites.
    if (name.endsWith('.min.js')) return add(name.replace('.min.js','.js'));
    const text=body.toString();
    const suffix=text.match(/\bconst\s+suffix\s*=\s*['"](\?v=[\w.-]+)['"]/i)?.[1];
    const literals=/['"`](\.{1,2}\/[\w./-]+\.[a-z0-9]+(?:\?v=[\w.-]+)?)['"`](\s*\+\s*suffix\b)?/gi;
    const css=/url\(\s*['"]?([\w./-]+(?:\?v=[\w.-]+)?)['"]?\s*\)/gi;
    for (const [,ref,append] of text.matchAll(name.endsWith('.css')?css:literals)) {
      let key=ref;
      if (append && !ref.includes('?')) {
        if (!suffix) throw Error('无法解析 '+name+' 中 '+ref+' 的版本');
        key+=suffix;
      }
      // The room engine sets ./assets/ URLs on the top-level document.
      add(key.startsWith('./assets/') ? key.slice(2) : posix.join(posix.dirname(name),key));
    }
  }
  for (const item of extras) {
    const key=item.replace(/^\.\//,'');
    if (!asset.test(key)) throw Error('额外参数只接受 assets/ 或 rooms/ 下的公开素材');
    add(key);
  }
  for (const entry of ['index.html','rooms.html','self.html','strings.html']) add(entry);
  const script=[...urls.keys()].find(url=>url.startsWith('game.min.js?v='));
  if (!script) throw Error('首页缺少带版本的 game.min.js');
  const version=script.slice('game.min.js'.length);
  for (const query of ['',version,'?debug=on',version+'&debug=on&runner=ziwei',version+'&debug=on&scene=pool',
                       version+'&debug=on&event=dog',version+'&debug=on&event=dog&play=1',
                       version+'&debug=on&runner=seal&scene=beach&tide=night']) {
    urls.set(query,files.get('index.html'));
  }
  return [...urls];
}

async function digest(url) {
  // Disable curlrc and redirects. Use the operator's HTTPS proxy for Pages.
  const local=url.startsWith(pages)?[]:['--noproxy','*'];
  const {stdout}=await curl('curl',['-q','-sS','--compressed','--connect-timeout','7',
    '--max-time','25','--write-out','%{http_code}',...local,url],{encoding:'buffer',maxBuffer:16*1024*1024});
  const code=stdout.subarray(-3).toString();
  if (code!=='200') throw Error('HTTP '+code);
  const body=stdout.subarray(0,-3);
  return body.length+' B SHA-256 '+hash(body);
}

async function main() {
  const {positionals,values}=parseArgs({allowPositionals:true,options:{
    retries:{type:'string',default:'1'},delay:{type:'string',default:'2'},help:{type:'boolean'}
  }});
  if (values.help) {
    console.log('node _build/verify-site.mjs [http://127.0.0.1:8080/ | '+pages+'] [--retries 1] [--delay 2] [assets/file.png ...]');
    return;
  }
  const retries=Number(values.retries),delay=Number(values.delay);
  if (!Number.isInteger(retries) || retries<0 || retries>10 || !(delay>=0 && delay<=120))
    throw Error('--retries 为 0 到 10 的整数，--delay 为 0 到 120 秒');
  const base=/^https?:/.test(positionals[0]) ? positionals.shift().replace(/\/?$/,'/') : 'http://127.0.0.1:8080/';
  if (base!==pages && !/^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?\/(?:xiaban\/)?$/.test(base))
    throw Error('只支持本机 HTTP 或 '+pages);
  const tasks=manifest(positionals);
  console.log('检查',base,tasks.length,'个入口和资源');
  let next=0,failed=0;
  async function worker() {
    while (next<tasks.length) {
      const [relative,want]=tasks[next++],label=relative||'/';
      for (let attempt=0;attempt<=retries;attempt++) {
        try {
          const got=await digest(base+relative);
          if (got!==want) throw Error('本地 '+want+'，响应 '+got);
          console.log('PASS',label,got);
          break;
        } catch (error) {
          const reason=error.stderr?.toString().trim() || error.message;
          if (attempt===retries) {console.error('FAIL',label,reason);failed++;break;}
          console.error('RETRY',label,attempt+1,reason);
          await sleep(delay*1000);
        }
      }
    }
  }
  await Promise.all(Array.from({length:5},worker));
  console.log('通过',tasks.length-failed,'失败',failed);
  if (failed) process.exitCode=1;
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
