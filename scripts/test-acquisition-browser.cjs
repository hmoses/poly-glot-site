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
 console.log('PASS mobile acquisition and static localized landing pages at 320/390/768/1440px');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
