// Build the stadium subgame with Node + esbuild. Use the tested release's
// source even if the single-player game changes during an active room.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const {build,transformSync}=createRequire(import.meta.url)('esbuild');
const path=file=>new URL('../'+file,import.meta.url);
const read=file=>readFileSync(path(file),'utf8');
const revision='e1cbd31d794466534a94e092b83a6c42ae165636'; // night33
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
  style(':root {','#pause img'),style('#countdown {',':is(#resumeRun'),
  css.slice(css.indexOf('#boostGauge {')),read('_rooms/engine.css')
].join('\n').replaceAll(':root',':host');
const sheet=transformSync(styles,{loader:'css',minify:true,target:'safari14'}).code;
const hud=[
  '<main id="game" data-mode="loading">',
  '<canvas id="track" aria-label="点击或按空格跳跃"></canvas>',
  '<header id="hud"><div id="stats">',
  markup('<div id="weights">','<div id="buddyStatus"'),
  '</div>',
  markup('<div id="score">','<div id="record">'),
  '</div>',
  markup('<div id="boostGauge"','<button id="settings"'),
  '</div></header>',
  markup('<div id="countdown"','<div id="saveNotice"'),
  '</main>'
].join('').replace(/\s+</g,'<').replaceAll(/ src="[^"]*"/g,'');
const imports=game.split('\n').filter(line=>/^import .*from '\.\/(race|drinks|stadium|hurdles)\.js/.test(line)).join('\n');
const fn=name=>segment('function '+name+'(', '\n}')+'\n}';
// Only the sprint rules are reachable. Keep the same simulation, pickups,
// hurdle collisions, runner frames and stadium as the original game, while
// excluding its menu, persistent storage, other maps and personal abilities.
const engine=[
  segment('const clamp =','let best='),
  segment('const effectsGain=','const levels='),
  segment('function setEffectsGain()', "document.addEventListener('visibilitychange'"),
  fn('sweep'), fn('play'),
  // Update only the display name from the historical sprint roster.
  segment('let width, height,','const variants =').replace(/(id:'lufei', name:')[^']+/, '$1路飞'),
  segment('const surfer=', 'let surfUnlocked='),
  segment('const chen=', 'const allRunners='),
  segment('const jumpTime =','const buddyLead='),
  segment('const powerScale=','const wellBoast='),
  segment('const gracePeriod =', 'let accumulated ='),
  segment('function resize()', '  stepX = width *'),
  // Leave room for a runner just behind on narrow phones. Wide layouts
  // already have enough space at the original start position.
  '  if(getPeers)heroX=Math.max(heroX,Math.min(width*.355,unit*1.42));',
  '  stepX=unit*trackScale;',
  '  state.drawAhead=Math.ceil((width-heroX+unit)/stepX);',
  '  fillCourse(state);',
  segment('  floorY = Math.round(height *', "  if (mode==='ready') layoutChoices();"),'}',
  segment('function newRound(', "  if (state.scene==='beach')"), '  updateHud(); }',
  segment('function meters()', "  if (s.runner.power) {"),'}',
  fn('updateLiftCount'),fn('updateSoundButton'),fn('takeOff'),
  'function tap(){unlockSound();',segment("  if (mode !== 'running' || state.pit", '// Checkpoints'),
  segment("const countdown=$('countdown')",'function suspend()'),fn('showCount'),
  fn('particles'),fn('say'),
  segment('function reward(weight)', '  if (weight.heal) {'),'}',
  fn('hitHurdle'),fn('releaseInput'),
  fn('update'),
  'function stepRun(dt){ const s=state;',
  segment("  for (const key of ['hurt'", "  if (mode === 'dying')"),
  segment('  if (s.pit>0) {\n    // Keep the fall', "  if (s.crush?.phase==='thinking') {"),
  '  const scale=1;',
  segment('  const previousDistance=s.distance;', '  if (s.runner.power) heavyStride'),
  '  s.stride+=dt*(12+s.velocity);',
  segment('  else if (s.leap >= 0) {', "  if (s.scene==='christmas') {").replace('else if','if'),
  '  fillCourse(s);',
  // Keep hit tests out of pixel space, including right at hitbox boundaries.
  segment('  const travel=(s.distance-previousDistance)', '    const size = villains[foe.kind].size;')
    .replace(/\*stepX\s*\/\s*unit/g,'*trackScale'),
  '    if (foe.passed) continue;',
  '    if (dx<-.16 && dx+travel<.30){',
  segment('        foe.passed=true;\n        s.hurdlesCleared++;','      continue;\n    }\n    const half='),
  '  }',
  segment('  s.weights = s.weights.filter(t=>!t.eaten', 'function drawTile('),
  fn('sparkle'),
  segment('function landscape(t,scroll)', '  if (state.sea) {')
    .replace('drawStadium(ctx,width,height,floorY,','drawStadium(ctx,width,height,runningLine(floorY,unit),'),'}',
  fn('shadow'),fn('speech'),fn('drawHurdleFall'),fn('runPhase'),fn('drawPose'),
  segment('function paint()', "  if (s.scene==='christmas') drawSnow(ctx,width,height,unit,t,s.distance,false"),
  '  drawPeers(t); drawTrackItems(t); drawHero(t);',
  segment('  for (const p of s.effects) {','  if (s.sea?.transition) {'),'}'
].join('\n')
  .replace(" || $('audioSettings').open",'')
  .replace('waves.prepare(synth);','')
  .replace('if (state.course.duel) recordGhost(state);','')
  .replace('selectedRunner.daydream && !isSprint(course) ? newCrush() : null','null')
  .replace('if (s.crush) s.crush=newCrush();','')
  .replace('tickHunger(stopped);','')
  .replace(/if \(!s\.fall\.blast && !s\.fall\.hurdle\) s\.distance=.*?;/,'');
// Share the challenge portrait, pixel arrow and metre label verbatim. Rooms
// supply the already privacy-safe face and lay out up to three markers.
const marker=between(source('challenge.js'),"  const ink='#161640', glow='#80ffff';",'  return true;')
  .replace("  const face=art[rival.runner.prefix+'avatar'];",'');
const compiled=imports+'\nimport {runningLine} from "./lane.js";\n'+read('_rooms/adapter.js')
  .replace('/*TRACK*/',()=>engine)
  .replace('/*EDGE_MARKER*/',()=>marker)
  .replace('"TRACK_HUD"',()=>JSON.stringify('<style>'+sheet+'</style>'+hud));
if(/localStorage|sessionStorage|saves\.|\.innerHTML\s*=\s*[^"']|eval\(/.test(compiled))throw Error('Unexpected dependency on browser storage or runtime injection');
const {outputFiles}=await build({
  stdin:{contents:compiled,sourcefile:'room-game.js'},bundle:true,write:false,format:'esm',
  target:'es2020',minify:true,charset:'utf8',treeShaking:true,
  plugins:[{name:'room-rules',setup(tool){
    tool.onResolve({filter:/^\.\/(race|drinks|stadium|lane|hurdles)\.js(\?|$)/},({path})=>({
      path:path.split('/').pop().split('?')[0],namespace:'room-rules'
    }));
    tool.onLoad({filter:/.*/,namespace:'room-rules'},({path})=>{
      // Wide screens can show more of the same seeded course. Generating
      // the extra objects only affects visibility, never contact timing.
      // Use the same painted stadium for solo, challenges and rooms.
      // Multiplayer physics stay pinned to the tested revision.
      let contents=path==='stadium.js'||path==='lane.js'?read(path):source(path);
      if(path==='race.js')contents=contents.replace(
        /const ahead=s\.distance\+[^;]+;/,
        'const ahead=s.distance+Math.max(9,s.drawAhead||0);'
      );
      return {contents,loader:'js'};
    });
    tool.onResolve({filter:/^\.\.\//},({path})=>({path,external:true}));
  }}]
});
const code=outputFiles[0].text;
mkdirSync(path('rooms/'),{recursive:true});
writeFileSync(path('rooms/engine.js'),'// Generated by _rooms/build.mjs from the base game and room adapter.\n'+code);
console.log('rooms/engine.js',Buffer.byteLength(code),'bytes');
