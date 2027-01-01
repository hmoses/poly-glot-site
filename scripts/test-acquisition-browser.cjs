'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const official='https://apps.apple.com/app/apple-store/id6804499285?pt=128126578&ct=pg-product-site&mt=8';
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/+$/,'');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:844});
  for(const code of ['EN','DE','AR','JA','AM']){
   const url=code==='EN'?base+'/?lang=EN':base+'/lang/'+code.toLowerCase()+'/';
   await page.goto(url,{waitUntil:'domcontentloaded'});
   if(code==='EN')await page.waitForFunction(()=>window.PGAcquisitionCopy&&window._pgI18n);
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,cta:document.querySelector('.hero-primary-download,.pg-locale-download').getBoundingClientRect().height,sticky:document.querySelector('.pg-sticky-download')?getComputedStyle(document.querySelector('.pg-sticky-download')).display:null,heading:document.querySelector('h1').innerText}));
   assert(state.overflow<=3&&state.cta>=44&&state.heading,JSON.stringify({width,code,state}));
   if(code==='EN')assert.equal(state.sticky,'none');
  }
 }
 // Test actual outbound links with no Apple or GA requests. Approved CPP remains separate.
 const cpp='849a5885-2ea0-4170-b353-fbd4e562ab97';
 const snapshot={schema:1,source:'app_store_connect',appStoreId:'6804499285',checked_at:new Date().toISOString(),approvedProductPages:{multilingual:{id:cpp,approved:true}}};
 for(const [label,data,ua,expected] of [
  ['approved iPhone',snapshot,'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',cpp],
  ['awaiting approval',{...snapshot,approvedProductPages:{}},'Mozilla/5.0 (iPhone)',null],
  ['expired evidence',{...snapshot,checked_at:'2026-01-01T00:00:00Z'},'Mozilla/5.0 (iPhone)',null],
  ['Mac uses default campaign',snapshot,'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',null]
 ]){
  const p=await browser.newPage({viewport:{width:390,height:844},userAgent:ua});
  const endpoint='https://raw.githubusercontent.com/hmoses/poly-glot-dashboard/main/data/public-product-pages.json';
  await p.route('**/*',r=>r.request().url()===endpoint?r.fulfill({json:data,headers:{'access-control-allow-origin':'*'}}):r.request().url().startsWith(base)?r.continue():r.abort());
  const response=p.waitForResponse(r=>r.url()===endpoint);
  await p.goto(base+'/lang/fr/',{waitUntil:'domcontentloaded'});
  await response; await p.waitForLoadState('networkidle');
  const routed=await p.locator('.pg-locale-download').evaluate(a=>{
    const events=[];const prior=window.gtag;window.gtag=(...args)=>{if(args[0]==='event'&&args[1]==='app_store_click')events.push(args[2]);};
    a.addEventListener('click',e=>e.preventDefault(),{once:true});a.click();window.gtag=prior;
    return {href:a.href,events};
  });
  const href=routed.href;
  assert.equal(routed.events.length,1,label);assert.equal(routed.events[0].link_url,href,label);
  assert.equal(routed.events[0].campaign,expected?'unconfigured':'pg-product-site',label);
  const url=new URL(href);assert.equal(url.hostname,'apps.apple.com',label);assert.equal(url.searchParams.get('ppid'),expected,label);if(expected){assert.equal(url.searchParams.has('pt'),false,label);assert.equal(url.searchParams.has('ct'),false,label);}else{assert.equal(href,official,label);}
  await p.close();
 }
 console.log('PASS actual click routing: approved CPP retained; unapproved, stale, Mac use official campaign');
 console.log('PASS mobile acquisition and static localized landing pages at 320/390/768/1440px');
 }finally{await browser.close();}
 for(const [engine,width] of [[chromium,1440],[webkit,390]]){
  const b=await engine.launch({headless:true});
  try{
   const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
   await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   const languages=['af','am','ar','bn','ca','cs','da','de','el','es','fi','fr','ha','he','hi','hr','hu','id','it','ja','ko','ms','nl','no','pl','pt','ro','ru','sk','sv','sw','th','tr','uk','vi','zh-hans','zh-hant'];
   for(const part of ['/',...languages.map(c=>'/lang/'+c+'/'),'/compare-ai-tools.html','/connect.html','/mcp-integrations.html','/multilingual-ai-workspace.html','/privacy-and-pricing.html','/prompt-templates.html','/support.html']){
    await p.goto(base+part,{waitUntil:'load'});
    const links=await p.locator('a[href*="apps.apple.com"][href*="id6804499285"]:not([data-pg-release]):not([data-app-store-target="mac"])').evaluateAll(aa=>aa.map(a=>({initial:a.href,clicked:(a.addEventListener('click',e=>e.preventDefault(),{once:true}),a.click(),a.href)})));
    assert(links.length,part);for(const l of links){assert.equal(l.initial,official,part);assert.equal(l.clicked,official,part);}
   }
   console.log('PASS '+engine.name()+' exact official campaign across 38 locales and seven secondary pages (no external traffic)');
  }finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
