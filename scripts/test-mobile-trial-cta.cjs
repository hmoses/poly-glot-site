'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),copy=require('../assets/js/web-preview-copy.js');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'')+'/';
(async()=>{let count=0;for(const engine of [chromium,webkit]){const b=await engine.launch();try{const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort());
await p.goto(base+'?lang=EN',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PGWebPreviewCopy&&window._pgI18n);
for(const code of Object.keys(copy)){await p.evaluate(c=>_pgI18n.setLang(c,''),code);await p.waitForFunction(t=>document.querySelector('[data-pg-trial-launch]')?.textContent===t,copy[code].launchCTA);
for(const width of [320,375,390,430]){await p.setViewportSize({width,height:844});const card=p.locator('#pg-web-preview-callout');await card.scrollIntoViewIfNeeded();assert(await p.locator('.pg-sticky-download').isHidden());assert.equal(await card.locator('[data-pg-trial-launch]').count(),1);
const result=await card.evaluate(e=>{let buttons=[...e.querySelectorAll('a')];const box=e.getBoundingClientRect();return {width:document.documentElement.clientWidth,overflow:document.documentElement.scrollWidth-innerWidth,box:{left:box.left,right:box.right},buttons:buttons.map(a=>{const r=a.getBoundingClientRect();return {href:a.getAttribute('href'),x:r.x,y:r.y,w:r.width,h:r.height}}),sticky:getComputedStyle(document.querySelector('.pg-sticky-download')).display}});
assert.equal(result.sticky,'none');assert(result.overflow<=2&&result.box.left>=-1&&result.box.right<=result.width+1,JSON.stringify({code,width,result}));assert(result.buttons.some(a=>a.href==='https://app.poly-glot.ai/'&&a.h>=44));assert(result.buttons.some(a=>a.href.includes('id6804499285')));
for(const [i,a] of result.buttons.entries())for(const b of result.buttons.slice(i+1))assert(!(a.x<b.x+b.w-1&&a.x+a.w>b.x+1&&a.y<b.y+b.h-1&&a.y+a.h>b.y+1),JSON.stringify({code,width,a,b}));
if(process.env.SCREENSHOT_DIR&&code==='EN'&&width===390)await card.screenshot({path:process.env.SCREENSHOT_DIR+'/mobile-trial-'+engine.name()+'.png'});count++;
}}
}finally{await b.close()}}console.log('PASS '+count+' mobile language/width/engine CTA visibility & no overlap, localized launch and Apple links');})().catch(e=>{console.error(e);process.exitCode=1});
