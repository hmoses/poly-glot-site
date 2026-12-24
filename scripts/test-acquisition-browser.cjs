'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.PG_TEST_URL||'http://127.0.0.1:8897';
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
   if(code==='EN')assert.equal(state.sticky==='none',width>768);
  }
 }
 // Test actual click routing using isolated fixtures, never real campaign tokens.
 const cpp='849a5885-2ea0-4170-b353-fbd4e562ab97';
 const snapshot={schema:1,source:'app_store_connect',appStoreId:'6804499285',checked_at:new Date().toISOString(),approvedProductPages:{multilingual:{id:cpp,approved:true}}};
 for(const [label,data,ua,expected] of [
  ['approved iPhone',snapshot,'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',cpp],
  ['awaiting approval',{...snapshot,approvedProductPages:{}},'Mozilla/5.0 (iPhone)',null],
  ['expired evidence',{...snapshot,checked_at:'2026-01-01T00:00:00Z'},'Mozilla/5.0 (iPhone)',null],
  ['Mac uses Mac listing',snapshot,'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',null]
 ]){
  const p=await browser.newPage({viewport:{width:390,height:844},userAgent:ua});
  const endpoint='https://raw.githubusercontent.com/hmoses/poly-glot-dashboard/main/data/public-product-pages.json';
  await p.route('**/*',r=>r.request().url()===endpoint?r.fulfill({json:data,headers:{'access-control-allow-origin':'*'}}):r.request().url().startsWith(base)?r.continue():r.abort());
  const response=p.waitForResponse(r=>r.url()===endpoint);
  await p.goto(base+'/lang/fr/',{waitUntil:'domcontentloaded'});
  await response; await p.waitForLoadState('networkidle');
  const href=await p.locator('.pg-locale-download').evaluate(a=>{a.addEventListener('click',e=>e.preventDefault(),{once:true});a.click();return a.href;});
  const url=new URL(href);assert.equal(url.hostname,'apps.apple.com',label);assert.equal(url.searchParams.get('ppid'),expected,label);assert.equal(url.searchParams.has('pt'),false,label);assert.equal(url.searchParams.has('ct'),false,label);
  assert.equal(url.searchParams.get('mt'),label.startsWith('Mac')?'12':null,label);
  await p.close();
 }
 console.log('PASS actual click routing: approved, unapproved, stale, Mac, no campaign tokens');
 console.log('PASS mobile acquisition and static localized landing pages at 320/390/768/1440px');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
