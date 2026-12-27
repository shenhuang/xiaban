// The lobby and standalone studio use native modules. Check their cache
// keys against the bundled entry, including preload and noscript copies.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const root=new URL('../',import.meta.url);
const entries={
  'game.min.js':['index.html'],
  'snow-stage.min.js':['game.js'],
  'recap.js':['summary.js'],
  'rooms/invite-card.js':['rooms/lobby.js'],
  'vendor/qrcode-generator.js':['summary.js','rooms/lobby.js'],
  'beach-audio.js':['music.js','swim-audio.js','strings.js'],
  'style.css':['index.html','self.html'],
  'modes.css':['index.html'],
  'relay.css':['index.html'],
  'weekly.css':['index.html'],
  'hound-page.css':['index.html'],
  'runners.js':['game.js','home-assets.js','secrets.js','rooms/lobby.js'],
  'choices.css':['index.html','self.html','rooms.html'],
  'entry.css':['index.html','self.html','rooms.html'],
  'assets/game-ui.woff2':['index.html','self.html','rooms.html','style.css','rooms/lobby.css'],
  'role-card.js':['secrets.js','self-editor.js','rooms/lobby.js'],
  'self-runner.js':['game.js','summary.js','self.html','self-slot.js','snowboard.js','snow-park.js','snow-replay.js','swim-replay.js','persistence.js','tutorial.js','rooms/lobby.js','rooms/feast-art.js'],
  'player-name.js':['self-editor.js','self-runner.js','rooms/lobby.js','rooms/nickname.js'],
  'rooms/dinner.js':['rooms/lobby.js'],
  'rooms/feast-art.js':['rooms/dinner.js'],
  'self-page.js':['game.js','self.html'],
  'self-editor.min.js':['self-page.js'],
  'self-editor.css':['self-page.js'],
  'rooms/lobby.js':['rooms.html'],
  'rooms/lobby.css':['rooms.html'],
  'rooms/engine.js':['rooms/lobby.js'],
  'strings.js':['strings.html']
};
function version(name,source) {
  const local=name.replace(/^rooms\//,'').replaceAll('.','\\.');
  const pattern=new RegExp('/'+local+'(?:\\?v=([\\w.-]+))?(?=[\'"`\\s)])','g');
  return [...source.matchAll(pattern)].map(m=>m[1]||'');
}
const read=file=>readFileSync(new URL(file,root),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'});
const option=process.argv.indexOf('--base');
let base,changes;
if (option>=0) {
  const ref=process.argv[option+1];
  if (!ref) throw Error('Provide a commit after --base');
  base=git('rev-parse','--verify','--end-of-options',ref+'^{commit}').trim();
  changes=new Set(git('diff','--name-only',base,'--').trim().split('\n'));
}
for (const [name,files] of Object.entries(entries)) {
  const refs=files.map(file=>version(name,read(file)));
  if (refs.some(list=>!list.length || list.includes('')) || new Set(refs.flat()).size!==1)
    throw Error('Missing or inconsistent version of '+name+' in '+files.join(', '));
  if (changes?.has(name)) {
    for (const file of files) {
      if (version(name,git('show',base+':'+file)).includes(refs[0][0]))
        throw Error('Changed '+name+' still uses '+refs[0][0]+' in '+file+' vs '+base.slice(0,7));
    }
  }
}
// Retrying an entry under a fresh URL cannot clear a failed static import
// cached by WebKit. These independently retried modules must stay standalone.
const {metafile}=await build({
  absWorkingDir:fileURLToPath(root),entryPoints:['recap.js','rooms/invite-card.js','vendor/qrcode-generator.js'],
  format:'esm',bundle:true,external:['*'],write:false,metafile:true,outdir:'_build'
});
for (const [name,{imports}] of Object.entries(metafile.inputs)) {
  if (imports.some(item=>item.kind==='import-statement'))
    throw Error('Static dependency in separately retried module '+name);
}
console.log('entry versions:',Object.keys(entries).length,'resources',base?'vs '+base.slice(0,7):'');
