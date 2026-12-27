// UI smoke tests use disposable browser profiles and read-only web requests.
// They never create a room, publish a result or request a camera.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {builtIns} from '../runners.js';

const pw=createRequire(import.meta.url)(process.env.PW || 'playwright');
const base=process.argv[2] || 'http://127.0.0.1:8080/';
if (base!=='https://shenhuang.github.io/xiaban/' && !/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\/$/.test(base))
  throw Error('Use a local preview URL ending in / or the published Pages root.');
const documentText=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const version=documentText.match(/game\.min\.js\?v=([\w.-]+)/)[1];
const sizes=[[320,480],[410,270],[469,270],[568,320],[390,844]];
async function test(engine) {
  const browser=await pw[engine].launch({
    executablePath:process.env[engine.toUpperCase()+'_PATH'],
    proxy:process.env.BROWSER_PROXY?{server:process.env.BROWSER_PROXY}:undefined
  });
  const errors=[];
  try {
    const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,
      locale:'zh-CN',timezoneId:'Asia/Shanghai',serviceWorkers:'block'});
    page.setDefaultTimeout(base.startsWith('https:')?60000:20000);
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',r=>{
      if (r.status()>=400 || r.url().includes('/assets/pixel.woff2')) errors.push(r.status()+' '+r.url());
    });
    await page.route('**/*',route=>{
      const req=route.request();
      if (/^(blob|data):/.test(req.url()) || req.method()==='GET' && req.url().startsWith(base)) return route.continue();
      errors.push('Unexpected request '+req.method()+' '+req.url().split('?')[0]);
      return route.abort();
    });
    const tap=selector=>page.locator(selector).tap();
    const mode=m=>page.locator('#game[data-mode="'+m+'"]').waitFor();
    const shown=selector=>page.locator(selector).isVisible();
    const open=async query=>{
      await page.goto(base+'?v='+version+query,{waitUntil:'domcontentloaded'});
      await mode('ready');
      assert.equal(await page.getAttribute('#gameModule','src'),'./game.min.js?v='+version);
    };
    const save=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('xiaban:run:')).map(k=>localStorage[k]));
    const image=()=>page.locator('#lessonMovie canvas').evaluate(c=>c.toDataURL());
    const demo=()=>page.getAttribute('#lessonMovie','data-demo');
    async function moving(key) {
      assert(await shown('#lessonMovie'),key+' needs a visible animation');
      assert.equal(await demo(),key);
      assert.equal(await page.getAttribute('#lessonMovie','aria-label'),'暂停演示');
      const first=await image();
      await page.waitForTimeout(1250);
      assert(await image()!==first,key+' never moved');
      assert.equal(await demo(),key);
    }
    const start=async()=>{
      await tap('#start');await mode('running');await tap('#pause');await mode('paused');
      assert(!await shown('#pauseRules'));
      await tap('#pauseHelp');
    };
    async function layout() {
      for (const [width,height] of sizes) {
        await page.setViewportSize({width,height});
        const issues=await page.evaluate(async()=>{
          await document.fonts.ready;
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const clipped=[];
          for (const el of document.querySelectorAll('#card, #card button, #pauseRules, #lessonTopic, #lessonRules, #trickSteps div, #comboSteps div')) {
            const r=el.getBoundingClientRect();
            if (!r.width || getComputedStyle(el).visibility==='hidden') continue;
            const hit=el.tagName!=='BUTTON' || el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
            if (!hit || r.left<-.5 || r.right>innerWidth+.5 || r.top<-.5 || r.bottom>innerHeight+.5 ||
                el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1) clipped.push(el.id || el.innerText);
          }
          return clipped;
        });
        assert.deepEqual(issues,[],engine+' '+width+'×'+height+' '+issues);
      }
    }
    // A direct guest invitation should never download the ordinary city.
    // Use a fixed 200 m replay so this test needs no challenge service.
    const invite='&c=DAYGBAAAAHoElgAAF5AADAAAhQB3AK8AADQAUAAA4wAANAB3AABCAAA1AHeBwVDd';
    const requests=[];
    const observe=req=>requests.push(new URL(req.url()).pathname);
    page.on('request',observe);
    await open(invite);
    await tap('#acceptDuel');
    await page.locator('#game.pool[data-mode=ready]').waitFor();
    page.off('request',observe);
    assert(!requests.some(path=>/\/(qiantan-.*|home-lufei)\.webp$/.test(path)));
    await tap('#homeLevel');await mode('ready');
    await tap('#difficulty');await tap('[data-mode-id=warmup]');await tap('#modeStart');await mode('ready');
    await tap('#joinRace');await page.fill('#joinCode',base+'?v='+version+invite);
    await tap('#joinSubmit');await tap('#leaveDuel');
    assert.match(await page.getAttribute('#difficulty','aria-label'),/热身，1 公里/);
    await tap('#start');await mode('running');await tap('#pause');
    assert.match(await page.innerText('#dialogTitle'),/还剩 (?:1,?000|9\d\d) 米/);
    await tap('#pauseHome');await mode('ready');
    await page.evaluate(()=>{
      localStorage.setItem('xiaban:runner','bao');
      localStorage.setItem('xiaban:unlocked-lufei','yes');
    });
    await open('');await tap('#choose');
    await tap('[data-runner=lufei]');await tap('[data-runner=lufei]');
    assert.match(await page.getAttribute('[data-runner=lufei]','aria-label'),/璐姐/);
    await tap('#rosterBack');await tap('#choose');
    assert.match(await page.getAttribute('[data-runner=lufei]','aria-label'),/路飞/);
    await tap('#again');await mode('ready');
    assert.equal(await page.evaluate(()=>localStorage.getItem('xiaban:form-lufei')),null);
    await page.evaluate(()=>localStorage.clear());
    await open('');
    await tap('#chooseMap');await tap('#mapNext');await tap('#mapBack');await mode('ready');
    assert.equal(await page.evaluate(()=>localStorage.getItem('xiaban:last-map')),null);
    await tap('#difficulty');await tap('[data-mode-id=custom]');
    await tap('#modeBack');assert(await shown('#modeList'));await tap('#modeBack');
    await mode('ready');await start();
    const saved=await save();
    assert.equal(saved.length,1);
    await moving('jump');
    await tap('#lessonMovie');
    const still=await image();
    await page.waitForTimeout(200);
    assert.equal(await image()===still,true,'Paused lesson moved');
    await layout();
    await tap('[data-lesson=score]');
    await page.locator('#lessonProgress').waitFor({state:'visible'});
    await tap('#lessonNext');
    assert(!await shown('#lessonProgress'));
    await moving('streak');
    await tap('#lessonPrev');
    assert.equal(await demo(),'pickup');
    await page.selectOption('#lessonPick','2');
    await moving('break');
    await page.keyboard.press('Escape');
    assert(!await shown('#pauseRules') && !await shown('#lessonRules'));
    assert.deepEqual(await save(),saved);
    await page.reload({waitUntil:'domcontentloaded'});
    await tap('#continueRun');await mode('running');await tap('#pause');
    assert(!await shown('#pauseRules'));
    await tap('#pauseHome');await mode('ready');
    assert.deepEqual(await save(),[]);
    await open('&debug=on');
    await tap('#weeklyOpen');
    await tap('#weeklyDog');
    await page.locator('#dogGame[open][data-phase="intro"]').waitFor();
    await tap('#dogNext');
    assert.match(await page.innerText('#dogLesson'),/鸡腿/);
    await tap('#dogStart');
    await tap('#dogPause');
    await tap('#dogHelp');
    assert(await shown('#dogExample'));
    await tap('#dogHome');await mode('ready');
    assert.deepEqual(await save(),[]);
    await tap('#choose');await mode('choosing');
    assert.equal(await page.locator('.roster .roleCard').count(),builtIns.filter(r=>!r.base).length+1);
    await tap('#rosterBack');await mode('ready');
    await open('&debug=on&runner=power&scene=beach&tide=night');
    const powerTip=await page.getAttribute('#track','aria-label');
    assert.match(powerTip,/螃蟹/);
    assert.doesNotMatch(powerTip,/海胆/);
    await page.emulateMedia({reducedMotion:'reduce'});
    for (const [query,expected] of [
      ['seal&scene=beach&tide=night',['swim','charge','rules','score']],
      ['surf&scene=pool',['dive','breath','wall','rules']],
      ['ziwei',['rail','spin','rules']]
    ]) {
      await open('&debug=on&runner='+query);
      if (query==='ziwei') {
        const viewport=page.viewportSize();
        await page.setViewportSize({width:410,height:270});
        await page.evaluate(()=>document.fonts.ready.then(()=>true));
        assert(await page.evaluate(()=>document.getElementById('score').getBoundingClientRect().bottom <
          document.getElementById('logo').getBoundingClientRect().top),'Snow timer overlaps logo');
        await page.setViewportSize(viewport);
      }
      if (query==='surf&scene=pool') {
        // A static pool must wake up and settle again without a reload.
        await page.evaluate(()=>document.fonts.ready.then(()=>true));
        const changed=()=>page.evaluate(async()=>{
          const track=document.getElementById('track');
          const before=track.toDataURL();
          await new Promise(resolve=>setTimeout(resolve,450));
          return before!==track.toDataURL();
        });
        assert(!await changed(),'Static pool moved');
        await page.emulateMedia({reducedMotion:'no-preference'});
        assert(await changed(),'Pool did not resume animation');
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.waitForTimeout(150);
        assert(!await changed(),'Pool did not return to a static pose');
      }
      await start();
      const unrelated=await page.evaluate(()=>performance.getEntriesByType('resource')
        .map(entry=>new URL(entry.name).pathname)
        .filter(path=>/\/((xmas-)?(track|embankment)|ferry)\.png$|\/snow-stage\.min\.js$/.test(path)));
      assert.deepEqual(unrelated,[],query+' requested unrelated artwork');
      assert.deepEqual(await page.locator('#lessonMenu button').evaluateAll(bs=>bs.map(b=>b.dataset.lesson)),expected);
      const pool=query==='surf&scene=pool';
      const cues={dive:'轻点跳发',breath:'轻点换气',wall:'蹬壁！',poolSlip:'脚滑！',
        poolFinish:'触壁停表',poolAir:'呛水了！',poolBreath:'轻点换气',poolWall:'蹬壁！'};
      async function poolPoster(key) {
        assert.equal(await page.textContent('#lessonCue'),'');
        assert.equal(await page.getAttribute('#lessonMovie','aria-description'),cues[key],key);
      }
      for (const key of expected) {
        await tap('[data-lesson="'+key+'"]');
        assert(await shown('#lessonMovie'),query+' '+key+' missing demonstration');
        assert.equal(await page.getAttribute('#lessonMovie','aria-label'),'播放演示');
        if (pool && key!=='rules') await poolPoster(key);
        const paused=await image();
        await layout();
        assert.equal(await image()===paused,true,'Reduced motion autoplay');
        if (key==='rules' || key==='score') {
          const total=await page.locator('#lessonPick option').count();
          assert(total>1);
          const keys=new Set();
          for (let i=0;i<total;i++) {
            assert(await shown('#lessonMovie'));
            assert.equal(await page.getAttribute('#lessonMovie','aria-label'),'播放演示');
            const id=await demo();
            if (pool) await poolPoster(id);
            else {
              const cue=await page.getAttribute('#lessonMovie','aria-description');
              assert(cue,id);
              const text=await page.textContent('#lessonCue');
              if (/^(轻点|按住|松手)/.test(cue)) assert.equal(text,'',id);
              else if (text) assert.equal(text,cue,id);
            }
            assert(id && !keys.has(id),'Missing or repeated demo '+id);
            keys.add(id);
            await tap('#lessonNext');
          }
          const first=keys.values().next().value;
          assert.equal(await demo(),first);
          if (key==='score') assert.deepEqual([...keys],['pickup','streak','break']);
          else {
            assert(keys.has(query.startsWith('seal')?'eel':query==='ziwei'?'snowCombo':'poolWall'));
            if (query==='surf&scene=pool') {
              assert.equal(first,'poolSlip');
              await poolPoster(first);
            }
            await tap('#lessonMovie');
            await moving(first);
          }
        } else assert.equal(await demo(),key);
      }
      if (query==='ziwei') assert.match(await page.innerText('#trickSteps'),/15连 SSS/);
      await page.keyboard.press('Escape');
      assert(!await shown('#pauseRules'));await mode('paused');
      await tap('#again');await mode('countdown');await page.keyboard.press('p');await mode('paused');
      assert(!await shown('#pauseRules'));
      await tap('#pauseHome');await mode('ready');
      assert.deepEqual(await save(),[]);
    }
    await page.goto(base+'self.html?debug=on',{waitUntil:'domcontentloaded'});
    await page.locator('#selfEditor[open]').waitFor();
    assert(await shown('#selfSave'));
    await page.fill('#selfName','ABCD12345');
    await page.locator('#selfName').press('Enter');
    assert.equal(await page.inputValue('#selfName'),'ABCD1234');
    await tap('#selfBack');await mode('choosing');
    assert.equal(new URL(page.url()).searchParams.get('debug'),'on');
    assert.equal(await page.getAttribute('#gameModule','src'),'./game.min.js?v='+version);
    await page.goto(base+'rooms.html',{waitUntil:'domcontentloaded'});
    await page.locator('#createRoom:enabled').waitFor();
    await page.fill('#roomInput',base+'rooms.html?room=ABCD23');
    assert.equal(await page.inputValue('#roomInput'),'ABCD23');
    for (const selector of ['#roomInput','#roomCode','#nickname','#createRoom']) {
      assert.match(await page.locator(selector).evaluate(el=>getComputedStyle(el).fontFamily),/^Arcade/);
    }
    await tap('#sprintHurdles');assert.equal(await page.getAttribute('#sprintHurdles','aria-pressed'),'true');
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,browser.version(),base,version,'invitations, selection, tutorial, resume, debug, weekly, studio, lobby');
  } catch (error) {
    if (errors.length) console.error(errors);
    throw error;
  } finally {await browser.close();}
}
for (const engine of ['chromium','webkit']) await test(engine);
