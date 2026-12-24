'use strict';
// Scroll motion and replay are distinct: desktop cards share a row, mobile cards have
// independent vertical positions, and response streaming always uses independent timing.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();try{
 for(const width of [390,1280]){
  const p=await b.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window._pgCompareResponseMotion?.mode==='scroll-throttled-css-eased-v4'&&window.PGPremiumSite?.ready);
  const cards=p.locator('#pg-live-stream .inline-response-row');
  assert.equal(await cards.count(),3);
  assert.equal(await cards.locator('.pg-motion-card').count(),0);
  const scroll=async(fraction)=>{
   await p.evaluate(f=>{const e=document.querySelector('#pg-live-stream .inline-response-row');window.scrollTo({top:Math.max(0,scrollY+e.getBoundingClientRect().top-innerHeight*f),behavior:'instant'});window._pgCompareResponseMotion.update();},fraction);
   await p.waitForTimeout(300);
   return p.evaluate(()=>window._pgCompareResponseMotion.snapshot());
  };
  const early=await scroll(.86),mid=await scroll(.55),late=await scroll(.26),back=await scroll(.55);
  assert.equal(early.length,3);assert(late[0].progress>early[0].progress+.45,'scroll progress');
  assert(Math.abs(mid[0].progress-back[0].progress)<.15,'reversible progress');
  assert(Math.abs(mid[0].y-late[0].y)>1,'motion follows scroll');
  if(width===390){assert(new Set(mid.map(v=>v.progress.toFixed(2))).size>=2,'independent mobile card positions');}
  else {assert(mid.every(v=>Math.abs(v.progress-mid[0].progress)<.05),'aligned desktop row');}
  await p.locator('.pg-demo-replay').click();
  assert.equal(await p.locator('#pg-live-stream').getAttribute('data-pg-animation'),'running');
  const timings=await cards.locator('p').evaluateAll(es=>es.map(e=>({name:getComputedStyle(e).animationName,delay:getComputedStyle(e).animationDelay,duration:getComputedStyle(e).animationDuration})));
  assert(timings.every(t=>t.name==='pg-stream-reveal'));
  assert.equal(new Set(timings.map(t=>t.delay)).size,3,'independent example stream timings');
  await p.waitForFunction(()=>window.PGPremiumSite.animation==='complete');
  await p.emulateMedia({reducedMotion:'reduce'});await p.locator('.pg-demo-replay').click();
  assert.equal(await p.locator('#pg-live-stream').getAttribute('data-pg-animation'),'complete');
  assert(await cards.evaluateAll(es=>es.every(e=>getComputedStyle(e).opacity==='1'&&getComputedStyle(e).transform==='none')));
  assert.equal(errors.length,0,errors.join('; '));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
  console.log('PASS '+width+'px: reversible scroll motion, aligned/independent card positions, three distinct stream timings and reduced motion');
  await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
