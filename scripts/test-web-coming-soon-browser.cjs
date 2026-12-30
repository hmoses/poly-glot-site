'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),copy=require('../assets/js/web-preview-copy.js');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const route=c=>c==='EN'?'':'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[c]||c.toLowerCase())+'/';
(async()=>{let count=0;for(const [name,engine] of [['chrome',chromium],['webkit',webkit]]){const b=await engine.launch(name==='chrome'&&fs.existsSync('/Applications/Google Chrome.app')?{channel:'chrome'}:{});try{const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
async function review(c,home){await p.goto(base+'/'+(home?'?lang='+c:route(c)),{waitUntil:'domcontentloaded'});const card=p.locator('#pg-web-preview-callout');await p.waitForFunction(v=>document.querySelector('#pg-web-preview-callout [data-pg-preview-copy=status]')?.textContent===v,copy[c].status);
assert(await card.isVisible());
assert.equal(await card.locator('.pg-web-coming-soon-image').count(),0);
assert.equal(await card.locator('[data-pg-preview-copy=staticOnly]').innerText(),copy[c].staticOnly);assert.equal(await card.locator('[data-pg-preview-copy=terms]').innerText(),copy[c].terms);assert.equal(await card.locator('.pg-web-preview-link:not([data-pg-trial-launch])').getAttribute('href'),home?route(c)+'web-preview.html':'web-preview.html');
const launch=card.locator('[data-pg-trial-launch]');assert.equal(await launch.count(),1);assert.equal(await launch.innerText(),copy[c].launchCTA);assert.equal(await launch.getAttribute('href'),'https://app.poly-glot.ai/');assert.equal(await card.locator('a[href*="id6804499285"]').count(),0);assert(await p.locator('.pg-native-download-note a[href*="id6804499285"]').first().isVisible());const lb=await launch.boundingBox();assert(lb&&lb.width>=44&&lb.height>=44);assert(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+2));if(home)assert.equal(await card.evaluate(e=>e.previousElementSibling?.id),'hero');count++;
}
for(const c of Object.keys(copy))await review(c,false);
for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:844});for(const c of ['EN','JA','AR']){await review(c,true);if(name==='chrome'&&c==='EN'&&process.env.PG_PREVIEW_SCREENSHOTS)await p.locator('#pg-web-preview-callout').screenshot({path:process.env.PG_PREVIEW_SCREENSHOTS+'/coming-soon-'+width+'.png'});}}
}finally{await b.close()}}console.log('PASS '+count+' real browser active trial checks, all 38 cold localized landings and mobile/desktop home, no stale artwork and exact native/preview/launch actions');})().catch(e=>{console.error(e);process.exitCode=1});
