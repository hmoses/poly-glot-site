'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const walk=require('../assets/js/work-walkthrough-preview.json');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8896/').replace(/\/$/,'')+'/';
const route=l=>l==='EN'?'web-preview.html':'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase())+'/web-preview.html';
(async()=>{assert.equal(Object.keys(walk).length,38);
for(const engine of [chromium,webkit]){const b=await engine.launch();try{
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 for(const [l,row] of Object.entries(walk)){
  await p.goto(base+route(l),{waitUntil:'domcontentloaded'});
  const s=p.locator('#work-how-it-works');
  assert.equal(await s.locator('#work-how-it-works-title').innerText(),row.heading);assert.deepEqual(await s.locator('ol li').allTextContents(),row.steps);assert.equal(row.steps.length,6);assert((await s.innerText()).includes(row.session));assert((await s.innerText()).includes(row.local));
  assert.equal(await p.locator('#work-preview-media-status span').getAttribute('lang'),({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[l]||l.toLowerCase()));for(const flow of ['manual','live'])assert((await p.locator('#work-full-'+flow+' video source').getAttribute('src')).endsWith('/'+l+'-'+flow+'.mp4'));
  assert.equal(await p.locator('#web-work-mode video').count(),3);assert((await p.locator('#work-localized-demo video source').getAttribute('src')).endsWith('/'+l+'-walkthrough.mp4'));assert.equal(await p.locator('#work-localized-shots img').count(),7);
  assert.equal(await p.locator('#web-work-mode img').count(),7);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
  console.log('PASS',engine.name(),l);
 }
}finally{await b.close();}}
console.log('PASS 38 localized ordered walkthroughs × 2 engines; real-recording labels and mobile bounds');
})().catch(e=>{console.error(e);process.exitCode=1});
