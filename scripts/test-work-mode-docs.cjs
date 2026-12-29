'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),{copy,providers}=require('../assets/js/work-mode-docs.js'),base=(process.env.PG_TEST_URL||'http://127.0.0.1:8896/').replace(/\/$/,'')+'/';
const slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase());
(async()=>{assert.equal(Object.keys(copy).length,38);assert.equal(providers.length,8);
for(const [engine,width] of [[chromium,390],[webkit,1280]]){
 const b=await engine.launch();try{const context=await b.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await context.newPage();
 for(const [l,row] of Object.entries(copy)){
  await p.goto(base+'?lang='+l,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(l=>window.PGChatUpdates&&window.PGWorkModeDocs?.key()===l&&document.querySelector('#pg-work-mode-docs summary').textContent===window.PGWorkModeDocs.copy[l][0],l,{timeout:90000});
  assert.equal(await p.locator('#pg-work-mode-docs [data-pg-work-providers] a').count(),8);assert.equal(await p.locator('#pg-mcp-tools .pg-mcp-motion-card').count(),17);
  assert.equal(await p.evaluate(l=>PGChatUpdates.lookup(PGWorkModeDocs.copy[l][0],l),l),'work mode');
  const ans=await p.evaluate(l=>PGChatUpdates.answerTopic('work mode',l,''),l);
  assert(ans.includes(row[0])&&ans.includes(row[1])&&ans.includes(row[2])&&ans.includes(row[3])&&ans.includes(row[4]));
  for(const [name,url] of providers)assert(ans.includes(url),name);
  assert.equal(await p.evaluate(l=>PGChatUpdates.lookup('OpenRouter API key',l),l),'live compare');
  await p.locator('#pg-work-mode-docs summary').click();
  assert.equal((await p.locator('#pg-work-mode-docs [data-pg-work-copy="1"]').innerText()).replace(/\s+/g,' ').trim(),row[1].replace(/\s+/g,' ').trim());
  await p.goto(base+'mcp-integrations.html?lang='+l,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(l=>window.PGWorkModeDocs?.key()===l&&document.querySelector('#pg-work-mode-mcp-docs [data-pg-work-copy="3"]').textContent.replace(/\s+/g,' ').trim()===window.PGWorkModeDocs.copy[l][3].replace(/\s+/g,' ').trim(),l,{timeout:90000});
  assert.equal((await p.locator('#pg-work-mode-mcp-docs [data-pg-work-copy="3"]').innerText()).replace(/\s+/g,' ').trim(),row[3].replace(/\s+/g,' ').trim());
  assert(!(await p.locator('head meta[name=description]').getAttribute('content')).includes('15 tools'));
  await p.goto(base+(l==='EN'?'web-preview.html':'lang/'+slug(l)+'/web-preview.html'),{waitUntil:'domcontentloaded'});
  const section=p.locator('#web-work-mode');assert.equal(await section.locator('h2').innerText(),row[0]);
  assert.equal(await section.locator('a').count(),8);assert.equal(await section.locator('video').count(),2);assert.equal(await section.locator('video track[srclang=en]').count(),2);assert.equal(await section.locator('img').count(),7);
  assert((await section.innerText()).includes(row[1]));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
  console.log('PASS',engine.name(),width,l);
 }
 }finally{await b.close();}
}
console.log('PASS 38 locales × 2 engines: Work Mode coming-soon website/FAQ/chatbot/MCP/preview docs and unchanged Live Compare routing.')
})().catch(e=>{console.error(e);process.exitCode=1});
