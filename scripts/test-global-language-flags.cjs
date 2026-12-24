'use strict';
const assert=require('node:assert/strict');
const {webkit,chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
(async()=>{
 await Promise.all([[webkit,320],[webkit,390],[chromium,1440]].map(async([engine,width])=>{
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window._pgI18n?.LANGS?.length===38&&document.getElementById('pgGlobalFlag'));
  const btn=p.locator('#pgGlobalLangBtn'),flag=p.locator('#pgGlobalFlag'),dd=p.locator('#pgGlobalLangDD'),codes=await p.evaluate(()=>_pgI18n.LANGS.map(({code,flag})=>({code,flag})));
  assert.equal(codes.length,38);assert(await flag.isVisible());assert.equal(await flag.textContent(),codes[0].flag);
  for(const l of codes){
   await btn.click();assert(await dd.isVisible());assert.equal(await dd.locator('.pgGlob-row').count(),38);
   const row=dd.locator('[data-lang="'+l.code+'"]');assert(await row.locator('.gf').isVisible());assert.equal(await row.locator('.gf').textContent(),l.flag);assert.equal(await row.locator('.gc').textContent(),l.code);
   const box=await dd.boundingBox();assert(box.x>=-1&&box.x+box.width<=width+1,'picker overflows '+width+' '+l.code);
   await row.click();await p.waitForFunction(c=>_pgI18n.curLang()===c,l.code);
   assert.equal(await flag.textContent(),l.flag,l.code+' button flag');assert(await flag.isVisible());assert.equal(await p.locator('#pgGlobalCode').textContent(),l.code);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'overflow '+l.code+' '+width);
  }
  await p.evaluate(()=>_pgI18n.setLang('JA',''));assert.equal(await flag.textContent(),codes.find(l=>l.code==='JA').flag);
  for(const page of ['compare-ai-tools.html','mcp-integrations.html','privacy-and-pricing.html']){
    await p.goto(base+'/'+page+'?lang=AR',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>_pgI18n?.curLang()==='AR'&&document.getElementById('pgGlobalFlag'));
    assert(await flag.isVisible());assert.equal(await flag.textContent(),codes.find(l=>l.code==='AR').flag);
    await btn.click();assert(await dd.locator('[data-lang=JA] .gf').isVisible());
  }
  console.log('PASS',engine.name(),width,'38 flags on selector and menu, canonical flag, RTL and subpage picker');
 }finally{await b.close()}
 }));
})().catch(e=>{console.error(e);process.exitCode=1});
