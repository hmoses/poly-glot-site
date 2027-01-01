'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {copy,expanded,providers}=require('../assets/js/work-mode-docs.js');
const captured=require('../assets/img/web-preview/expanded-work/localized/manifest.json');
const expected=require('../assets/js/expanded-work-preview.json');
assert.deepEqual(expanded,expected);
assert.equal(Object.keys(expanded).length,38);
assert.deepEqual(Object.keys(expanded).sort(),Object.keys(copy).sort());
assert.equal(providers.length,8);
const slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase());
const file=l=>l==='EN'?'web-preview.html':'lang/'+slug(l)+'/web-preview.html';
for(const [l,rows] of Object.entries(expanded)){
  assert.equal(rows.length,6);
  assert.equal(rows[0].length,3);
  assert.equal(rows[2].length,4);
  assert.equal(rows[4].length,7);
  for(const row of rows)for(const v of row)assert(v.trim(),l);
  assert(rows[1][0].includes('OpenRouter'));
  assert(rows[4][0].includes('PDF / DOCX / CSV'));
  assert(l==='EN'||rows[2][2]!==expanded.EN[2][2],l+' encryption localized');
  assert(l==='EN'||rows[5][1]!==expanded.EN[5][1],l+' unavailable localized');
  const html=fs.readFileSync(path.resolve(__dirname,'..',file(l)),'utf8');
  assert.equal((html.match(/id="expanded-work-preview"/g)||[]).length,1,l);
  assert(html.includes('id="web-work-mode"'),l+' previous demo retained');
}
assert(expanded.EN[2][2].includes('No automatic sync'));
assert(expanded.EN[2][3].includes('same passphrase'));
assert(expanded.EN[3][2].includes('not source, results or credentials'));
assert(expanded.EN[4][1].includes('not preserved'));
assert(expanded.EN[4][2].includes('OCR'));
assert(expanded.EN[4][4].includes('formulas'));
assert(expanded.EN[5][1].includes('Not available yet'));
const {chromium,webkit}=require('playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8898/').replace(/\/$/,'')+'/';
async function verifyWorkImage(img,locale){
 await img.scrollIntoViewIfNeeded();
 const state=await img.evaluate(async e=>{const src=e.src,end=performance.now()+12000;let last='';while(performance.now()<end){if(e.currentSrc===src&&e.complete&&e.naturalWidth===1280&&e.naturalHeight===720){try{await e.decode();if(e.currentSrc===src&&e.complete&&e.naturalWidth===1280&&e.naturalHeight===720)return {source:src,current:e.currentSrc,width:e.naturalWidth,height:e.naturalHeight};}catch(err){if(err.name!=='EncodingError')throw err;last=err.message;}}await new Promise(r=>setTimeout(r,25));}throw Error('Expected exact 1280x720 screenshot: '+JSON.stringify({src,current:e.currentSrc,complete:e.complete,width:e.naturalWidth,height:e.naturalHeight,loading:e.loading,last}));});
 assert(state.source.includes('/localized/'+locale+'/'),locale+' exact screenshot locale');
 assert.equal(state.current,state.source);assert.deepEqual([state.width,state.height],[1280,720]);
}
(async()=>{
for(const [engine,width] of [[chromium,390],[webkit,1280]]){
 const browser=await engine.launch(engine===chromium&&fs.existsSync('/Applications/Google Chrome.app')?{channel:'chrome'}:{});try{
 let c=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 let p=await c.newPage();
 for(const [l,rows] of Object.entries(expanded)){
  await p.goto(base+file(l),{waitUntil:'domcontentloaded'});
  const section=p.locator('#expanded-work-preview');
  assert.equal(await section.locator('h2').innerText(),copy[l][0],l);
  assert.deepEqual(await section.locator('article h3').allTextContents(),rows.map(r=>r[0]),l);
  assert.deepEqual(await section.locator('article p').allTextContents(),rows.flatMap(r=>r.slice(1)),l);
  assert(await section.evaluate(el=>el.scrollWidth<=el.clientWidth+2),l+' expanded card overflow');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),l+' page overflow');
  assert.equal(await p.locator('#web-work-mode video').count(),3,l+' existing media retained');
  assert.equal(await section.locator('video').count(),1,l+' new actual recording');
  assert.equal(await section.locator('figure img').count(),4,l+' actual work screenshots');
  for(const img of await section.locator('figure img').all())await verifyWorkImage(img,l);
  const v=section.locator('video');assert.equal(await v.getAttribute('controls'),'');assert((await v.locator('source').getAttribute('src')).endsWith('/localized/'+l+'/'+captured.locales[l].video));
  if(l==='EN'){assert(await v.evaluate(e=>e.canPlayType('video/mp4; codecs="avc1.42E01E"')),engine.name()+' must support H.264 for actual playback');await v.evaluate(e=>{e.preload='metadata';e.load()});await p.waitForFunction(()=>document.querySelector('#expanded-work-preview video').readyState>=1);assert.equal(await v.evaluate(e=>e.videoWidth),1920);assert.equal(await v.evaluate(e=>e.videoHeight),1080);}

 }
 await c.close();c=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce',serviceWorkers:'block'});await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());p=await c.newPage();
 await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.PGWorkModeDocs&&window.PGChatUpdates&&window._pgI18n);
 for(const [l,rows] of Object.entries(expanded)){
  await p.evaluate(code=>window._pgI18n.setLang(code,''),l);
  await p.waitForFunction(({l,heading})=>PGWorkModeDocs.key()===l&&document.querySelector('[data-pg-expanded] h3')?.textContent===heading,{l,heading:copy[l][0]});
  const answer=await p.evaluate(l=>PGChatUpdates.answerTopic('work mode',l,''),l);
  for(const v of rows.flat())assert(answer.includes(v),l+' chatbot: '+v);
  assert.equal(await p.evaluate(l=>PGChatUpdates.lookup('OpenRouter API key',l),l),'live compare');
  assert.equal(await p.evaluate(l=>PGChatUpdates.lookup('API agent job',l),l),'work mode');
 }
 await p.goto(base+'mcp-integrations.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.PGWorkModeDocs&&document.querySelector('#pg-work-mode-mcp-docs [data-pg-expanded] h3'));
 assert.equal(await p.locator('#pg-work-mode-mcp-docs [data-pg-expanded] h3').count(),1);
 console.log('PASS',engine.name(),width,'38 localized previews and FAQ/chatbot switches; MCP planned expansion, existing demo media/routing retained');
 }finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1});
