/* Browser integration checks, against a locally served or published build. */
const {webkit,chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const base=process.env.PG_SITE_URL||'http://127.0.0.1:8897/';
(async()=>{for(const engine of [webkit,chromium]){const browser=await engine.launch();try{
 const codes=['EN','ES','FR','JA','AR','HE','ZH_TW','SW'];
 for(const code of codes){const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 try{
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>Boolean(window.PGChatUpdates&&window._pgI18n&&window._pgChatI18n&&window.PGProviderAccessCopy),undefined,{timeout:90000});
 await page.evaluate(code=>{window._pgI18n.setLang(code,'');pgChat.clear();},code);
 const details=await page.evaluate(code=>{const local=PGChatUpdates.locales[code],prov=PGProviderAccessCopy[code];return {provider:prov[0],recent:local.label,query:local.provider[0],updates:local.updates[0],option:[...document.querySelectorAll('#pgChat-topics-select option')].find(o=>o.value==='AI provider access').textContent,suggestion:document.querySelector('[data-topic="provider access"]').textContent}},code);
 assert.equal(details.option,details.provider,code+' localized option');assert.equal(details.suggestion,details.provider,code+' localized suggestion');
 for(const [q,expected] of [[details.query,details.provider],[details.updates,details.recent]]){
  await page.evaluate(q=>{pgChat.clear();pgChat.ask(q);},q);
  await page.waitForFunction(expected=>{const rows=document.querySelectorAll('#pgChat-messages .pgChat-msg.bot .pgChat-text');return rows.length>1&&rows[rows.length-1].textContent.includes(expected);},expected,{timeout:7000});
 }
 if(code==='EN'){
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>Boolean(window.PGChatUpdates));
  await page.evaluate(()=>{pgChat.clear();pgChat.ask('Can I use the same Apple account?');});
  await page.waitForFunction(()=>[...document.querySelectorAll('#pgChat-messages .pgChat-msg.bot .pgChat-text')].at(-1)?.textContent.includes('same Apple ID'),null,{timeout:7000});
 }
 console.log('PASS',engine.name(),code,'localized provider and recent workflow questions');
 }finally{await page.close();}
 }
 }finally{await browser.close();}}
})().catch(e=>{console.error(e);process.exitCode=1;});
