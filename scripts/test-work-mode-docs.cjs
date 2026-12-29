'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),{copy,providers}=require('../assets/js/work-mode-docs.js'),base=(process.env.PG_TEST_URL||'http://127.0.0.1:8896/').replace(/\/$/,'')+'/';
const walk=require('../assets/js/work-walkthrough-preview.json');
const names=require('../assets/js/ai-work-names.json');
const slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase());
(async()=>{assert.equal(Object.keys(copy).length,38);assert.deepEqual(Object.keys(copy).sort(),Object.keys(names).sort());for(const [l,r] of Object.entries(copy)){assert(r[0].startsWith(names[l].work+' — '));assert(r[1].includes(names[l].work));assert(r[3].includes(names[l].work));}assert.equal(providers.length,8);const outcomeRows=Object.values(copy).map(r=>r[1]);assert.equal(new Set(outcomeRows).size,38);for(const row of Object.values(copy)){assert(row[1].includes("Live Compare"));assert(row[3].includes("Live Compare"));}
for(const [engine,width] of [[chromium,390],[webkit,1280]]){
 const b=await engine.launch();try{const context=await b.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await context.newPage();
 await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.PGChatUpdates&&window.PGWorkModeDocs&&window._pgI18n&&window.pgChat);
 await p.evaluate(()=>{window._pgI18n.setLang('EN','');pgChat.clear();pgChat.ask('Work Mode')});
 await p.waitForSelector('[data-pg-work-reply]',{state:'attached'});
 for(const [l,row] of Object.entries(copy)){
   await p.evaluate(code=>window._pgI18n.setLang(code,''),l);
   await p.waitForFunction(({l,body,title})=>PGWorkModeDocs.key()===l&&document.querySelector('[data-pg-work-reply] .pgChat-text')?.textContent.includes(body)&&document.querySelector('#pg-work-mode-docs summary').textContent===title&&Array.from(document.querySelectorAll('#pgChat-topics-select option')).find(o=>o.value==='Work Mode')?.textContent===title,{l,body:row[1],title:row[0]},{timeout:45000});
   assert.equal(await p.locator('#pgChat-messages .user .pgChat-text').innerText(),'Work Mode');
   assert.equal(await p.locator('[data-pg-work-reply]').count(),1);
 }
 console.log('PASS',engine.name(),'all 38 same-page language switches update existing chatbot Work response and FAQ');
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
  assert.equal(await section.locator('a').count(),8);assert.equal(await section.locator('video').count(),3);assert.equal(await section.locator('video track[srclang="'+({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[l]||l.toLowerCase())+'"]').count(),3);assert.equal(await section.locator('img').count(),7);
  assert((await section.innerText()).includes(row[1]));
  assert.equal(await section.locator('#work-how-it-works-title').innerText(),walk[l].heading);
  assert.deepEqual(await section.locator('#work-how-it-works ol li').allTextContents(),walk[l].steps);
  assert((await section.locator('#work-how-it-works').innerText()).includes(walk[l].session));
  assert.equal(await section.locator('#work-preview-media-status span').getAttribute('lang'),({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[l]||l.toLowerCase()));
  assert.equal(await p.locator('details').filter({has:p.locator('summary',{hasText:row[0]})}).count(),1);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
  console.log('PASS',engine.name(),width,l);
 }
 }finally{await b.close();}
}
console.log('PASS 38 locales × 2 engines: Work Mode coming-soon website/FAQ/chatbot/MCP/preview docs and unchanged Live Compare routing.')
})().catch(e=>{console.error(e);process.exitCode=1});
