'use strict';
const assert=require('node:assert/strict');
const {webkit,chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
(async()=>{
 for(const [engine,width] of [[webkit,320],[webkit,390],[chromium,1440]]){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window._pgI18n?.LANGS?.length===38&&document.getElementById('pgGlobalFlag'));
  const btn=p.locator('#pgGlobalLangBtn'),flag=p.locator('#pgGlobalFlag'),dd=p.locator('#pgGlobalLangDD'),codes=await p.evaluate(()=>_pgI18n.LANGS.map(({code,flag})=>({code,flag})));
  assert.equal(codes.length,38);assert(await flag.isVisible());assert.equal(await flag.textContent(),codes[0].flag);
  for(const l of codes){
   const label=engine.name()+" "+width+" "+l.code;
   await btn.click();assert(await dd.isVisible());assert.equal(await dd.locator('.pgGlob-row').count(),38);
   // The picker centers the active row on the next task after opening. Wait
   // for its actual scroll position before Playwright scrolls the target into view.
   await p.waitForFunction(()=>{const d=document.getElementById('pgGlobalLangDD'),a=d?.querySelector('.pgGlob-row.active');if(!a||!d.classList.contains('open'))return false;const ar=a.getBoundingClientRect(),dr=d.getBoundingClientRect(),ideal=d.scrollTop+ar.top+ar.height/2-dr.top-dr.height/2,target=Math.max(0,Math.min(ideal,d.scrollHeight-d.clientHeight));return Math.abs(target-d.scrollTop)<4;},null,{timeout:30000}).catch(e=>{throw Error(label+' picker centering readiness: '+e.message);});
   const row=dd.locator('[data-lang="'+l.code+'"]');assert(await row.locator('.gf').isVisible());assert.equal(await row.locator('.gf').textContent(),l.flag);assert.equal(await row.locator('.gc').textContent(),l.code);
   const box=await dd.boundingBox();assert(box.x>=-1&&box.x+box.width<=width+1,'picker overflows '+width+' '+l.code);
   // Capture the real event synchronously before clicking, then assert the
   // public language state and flag; never bypass the actual user click.
   await p.evaluate(()=>{window.__pgFlagEvent=null;window.addEventListener('pg:languagechange',e=>{window.__pgFlagEvent=e.detail?.code;},{once:true});});
   await row.click();
   await p.waitForFunction(c=>_pgI18n.curLang()===c&&window.__pgFlagEvent===c,l.code,{timeout:30000}).catch(async e=>{const observed=await p.evaluate(()=>({current:_pgI18n.curLang(),event:window.__pgFlagEvent,pickerOpen:document.getElementById('pgGlobalLangDD').classList.contains('open')}));throw Error(label+' language event mismatch: '+JSON.stringify(observed)+' '+e.message);});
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
 }
})().catch(e=>{console.error(e);process.exitCode=1});
