// Rebuild with Node and esbuild installed, e.g. NODE_PATH=/path/to/node_modules node _rooms/build.mjs
// Only the game engine and HUD are extracted. No single-player boot, storage or menu code runs.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const {build,transformSync}=createRequire(import.meta.url)('esbuild');
const path=file=>new URL('../'+file,import.meta.url);
const read=file=>readFileSync(path(file),'utf8');
// Pin the standalone room rules to one tested release. Editing another mode
// or a new drink/level in the main game must not alter active room physics.
const revision='9a5eb25c95a7500a118fcb366c031937fbd60b37'; // night26
const source=file=>execFileSync('git',['show',revision+':'+file],{cwd:path('./'),encoding:'utf8'});
const html=source('index.html'), css=source('style.css'), game=source('game.js');
function between(body,a,b) {
  const i=body.indexOf(a),j=body.indexOf(b,i+a.length);
  if(i<0||j<0)throw Error('Missing source for '+a+' … '+b);
  return body.slice(i,j);
}
const segment=(a,b)=>between(game,a,b);
const style=(a,b)=>between(css,a,b);
const markup=(a,b)=>between(html,a,b);
const styles=[
  style(':root {','#pause img'),style('#lives:has','#again {'),style('@keyframes knock','@keyframes poke'),
  style('@media (max-width: 430px)','/* The post-run screen'),style('#gameInfo {','#comboSteps {'),
  style('#timeBar {','#comboBest'),style('#hunger {','@media (max-height:360px)'),
  style('#buddyStatus {','#loadingScreen {'),style('#punchMeter {','#game[data-mode="choosing"]'),
  style('#countdown {',':is(#resumeRun'),read('_rooms/engine.css')
].join('\n').replaceAll(':root',':host');
const sheet=transformSync(styles,{loader:'css',minify:true,target:'safari14'}).code;
const hud=[
  '<main id="game" data-mode="loading">',
  '<canvas id="track" aria-label="点击或按空格跳跃"></canvas>',
  markup('<header id="hud">','<button id="homeLevel"'),
  markup('<div id="weights">','<div id="raceClock"'),
  '</div>',
  markup('<div id="controls">','<button id="settings"'),
  '</div></header>',
  markup('<div id="gameInfo"','<div id="intro"'),
  markup('<div id="countdown"','<div id="saveNotice"'),
  '</main>'
].join('').replace(/\s+</g,'<').replaceAll(/ src="[^"]*"/g,'');
const imports=game.split('\n').filter(line=>/^import .*from '\.\/(race|surf|progression|waves)\.js/.test(line)).join('\n').replaceAll("from './","from '../");
// Sophia's thought delay affects pace. Give each race its own deterministic
// stream, independent of layout rolls and purely cosmetic particle effects.
const thought=between(source('sophia.js'),'export const heartsTime','function box(')
  .replaceAll('export ','').replace('Math.random()','courseRandom(thoughtSeed)');
const engine=[
  thought,
  segment('const clamp =','let best='),
  segment('const effectsGain=','const levels='),
  segment('function setEffectsGain()', 'let surfUnlocked='),
  segment('const chen=', 'function available('),
  segment('function heartRow(', 'function previewRunner('),
  segment('const villains =', '  if (mode===\'ready\') layoutChoices();'),
  '}',segment('function newRound(','  $(\'record\').hidden='),
  '  updateHud(); }',
  segment('function meters()', 'function remainingTime('),
  'function updateProgress(){const s=state;',
  segment('  const current = km(meters());', "  $('recordTotal').textContent"),
  segment("  updateProgress();\n  heartRow(", 'function tap()'),
  'function tap(){unlockSound();',segment("  if (mode !== 'running' || state.pit", '// Checkpoints'),
  segment("const countdown=$('countdown')",'function suspend()'),
  segment('function showCount(', 'function startCountdown()'),
  segment('function particles(', 'function scheduleVisit('),
  segment('function update(dt)',"  if (mode==='running' && !pendingSurf"),
  segment("  if (mode==='running' && s.sea && !s.pit", "  if (s.scene==='christmas') {"),
  segment('  if (s.sea) fillSea(', "  if (state.visitor && mode!=='dying')"),
  segment("  const snow=state.scene==='christmas';","  if (s.sea?.canSwim && mode==='ready')"),
  segment('  if (s.fall) return drawFall(', "  if (s.scene==='christmas') drawSnow(ctx,width,height,unit,t,s.distance,false"),
  '  drawFinish();',segment('  drawWeights(t);\n  drawFoes(t, false);',"  if (s.scene==='christmas') drawSnow(ctx,width,height,unit,t,s.distance,true"),
  '}',
  segment('function releaseInput(source)', 'for (const event of [\'pointerup\''),
  between(source('challenge.js'),'const swimScale=','// Replace an offscreen').replace('export function','function')
].join('\n').replaceAll(/best=saves\.best\(.*?;|if \(state\.course\.duel\) recordGhost\(state\);/g,'')
  .replace('document.querySelectorAll(\'#homeLevel img,#weights img\')',"game.querySelectorAll('#weights img')")
  .replace("(synth.state!=='running' && !$('audioSettings').open)","synth.state!=='running'");
const compiled=imports+'\n'+read('_rooms/adapter.js')
  .replace('/*TRACK*/',()=>engine)
  .replace('"TRACK_HUD"',()=>JSON.stringify('<style>'+sheet+'</style>'+hud));
if(/localStorage|sessionStorage|saves\.|\.innerHTML\s*=\s*[^"']|eval\(/.test(compiled))throw Error('Unexpected dependency on browser storage or runtime injection');
const {outputFiles}=await build({
  stdin:{contents:compiled,sourcefile:'room-game.js'},bundle:true,write:false,format:'esm',
  target:'es2020',minify:true,charset:'utf8',treeShaking:true,
  plugins:[{name:'room-rules',setup(tool){
    // Use the very same race.js instance for both the shore and water modules.
    tool.onResolve({filter:/^\.\.?\/(race|surf)\.js(\?|$)/},({path})=>({
      path:path.split('/').pop().split('?')[0],namespace:'room-rules'
    }));
    tool.onLoad({filter:/.*/,namespace:'room-rules'},({path})=>({contents:source(path),loader:'js'}));
    tool.onResolve({filter:/^\.\.\//},({path})=>({path,external:true}));
  }}]
});
const code=outputFiles[0].text;
mkdirSync(path('rooms/'),{recursive:true});
writeFileSync(path('rooms/engine.js'),'// Generated by _rooms/build.mjs from the base game and room adapter.\n'+code);
console.log('rooms/engine.js',Buffer.byteLength(code),'bytes');
