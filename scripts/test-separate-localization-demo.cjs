'use strict';
const assert=require('node:assert/strict');
const {webkit,chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const manifest=require('../assets/img/live-iphone/manifest.json'),codes=Object.keys(manifest.locales);
(async()=>{
 // Run each independent browser sequentially to avoid CPU/decoder starvation during full release QA.
 for(const [engine,width] of [[webkit,390],[chromium,390],[chromium,1280]]){
 const b=await engine.launch();try{
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});const requests=[];
 p.on('request',r=>{if(/openrouter\.ai|api\.openai\.com|api\.anthropic\.com/i.test(r.url()))requests.push(r.url())});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PGLocalizationDemo?.ready&&window.PGActualSiteDemo?.state.ready&&window.PGPremiumSite?.ready&&window._pgI18n?.curLang?.()==='EN');
 const box=p.locator('#pg-localization-demo'),select=box.locator('select'),button=box.locator('button'),image=box.locator('img');
 assert.equal(await select.locator('option').count(),38);await p.waitForFunction(()=>document.getElementById('pg-localization-language').getBoundingClientRect().height>=44).catch(async e=>{throw Error(e.message+' language selector tap target '+engine.name()+' '+width+' '+JSON.stringify(await select.boundingBox()));});assert((await select.boundingBox()).height>=44,'mobile language selector tap target');assert.equal(await p.locator('#pg-live-stream select,#pg-actual-site-demo select').count(),0);
 for(const c of codes){
  await select.selectOption(c);await p.waitForFunction(c=>{const i=document.getElementById('pg-localization-image');return new URL(i.src).pathname.endsWith(c+'-prompt.webp')&&i.complete&&i.naturalWidth===430&&i.naturalHeight===932;},c);
  assert.equal(await box.getAttribute('data-pg-locale'),c);
  // Only the standalone demo changes language; never change the main site or workflow locale.
  assert.equal(await p.evaluate(()=>_pgI18n.curLang()),'EN');assert.equal(await p.locator('#pg-live-stream').getAttribute('data-pg-locale'),'EN');assert.equal(await p.locator('#pg-actual-site-demo').getAttribute('data-language'),'EN');
 }
 for(const c of ['EN','ES','JA','AR','AM']){
  await p.evaluate(c=>_pgI18n.setLang(c,_pgI18n.LANGS.find(l=>l.code===c)?.flag||''),c);
  await p.waitForFunction(c=>PGLocalizationDemo.state.locale===c,c);
  assert.equal(await box.locator('h3').textContent(),await p.locator('#features [data-i18n=f5]').textContent());
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
 }
 await p.evaluate(()=>_pgI18n.setLang('EN',''));
 await button.scrollIntoViewIfNeeded();await p.emulateMedia({reducedMotion:'no-preference'});
 await p.evaluate(()=>{window.__local=[];const e=document.getElementById('pg-localization-demo');new MutationObserver(()=>{if(window.__local.at(-1)?.c!==e.dataset.pgLocale)window.__local.push({c:e.dataset.pgLocale,t:performance.now()});}).observe(e,{attributes:true,attributeFilter:['data-pg-locale']});});
 const start=Date.now();await button.click();await p.waitForFunction(()=>PGLocalizationDemo.state.playback==='complete',null,{timeout:45000});
 const seen=await p.evaluate(()=>window.__local);assert.deepEqual(seen.map(x=>x.c),['EN','ES','JA','AR']);for(let i=1;i<seen.length;i++)assert(seen[i].t-seen[i-1].t>=4800,'language change too fast');assert(Date.now()-start>=19500);
 await button.click();await p.waitForFunction(()=>PGLocalizationDemo.state.playback==='running');await button.click();assert.equal(await box.getAttribute('data-pg-localization'),'paused');
 await select.selectOption('JA');assert.equal(await box.getAttribute('data-pg-locale'),'JA');
 await p.emulateMedia({reducedMotion:'reduce'});await button.click();assert.equal(await box.getAttribute('data-pg-localization'),'complete');assert.equal(await box.getAttribute('data-pg-locale'),'JA');
 const rect=await image.boundingBox();assert(rect.width>=150&&Math.abs(rect.width/rect.height-430/932)<.005);assert.equal(requests.length,0);
 console.log('PASS',engine.name(),width,'38 manual locales; independent, 5-second language holds, pause and reduced motion');
 }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
