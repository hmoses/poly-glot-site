'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const labels=require('../assets/js/acquisition-copy.js');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const codes=Object.keys(labels); assert.equal(codes.length,38);
const slug=c=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[c]||c.toLowerCase());
(async()=>{const b=await chromium.launch();try{const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());const note=p.locator('.pg-native-download-note');
async function verify(code,count){await p.waitForFunction(({code,label,count})=>{const all=[...document.querySelectorAll('.pg-native-download-note')];return all.length===count&&all.every(e=>e.querySelector('a').textContent.trim()===label)}, {code,label:labels[code][1],count});assert.equal(await note.count(),count);for(const n of await note.all()){await n.scrollIntoViewIfNeeded();assert(await n.isVisible());const a=n.locator('a');assert(await a.isVisible());assert((await a.getAttribute('href')).includes('id6804499285'));assert((await n.innerText()).includes('iPhone · iPad · macOS'));const box=await n.boundingBox();assert(box.x>=-1&&box.x+box.width<=391);}}
for(const code of codes){await p.goto(base+'/?lang='+code,{waitUntil:'domcontentloaded'});await verify(code,2);await p.goto(base+'/privacy-and-pricing.html?lang='+code,{waitUntil:'domcontentloaded'});await verify(code,1);if(code!=='EN'){await p.goto(base+'/lang/'+slug(code)+'/',{waitUntil:'domcontentloaded'});await verify(code,1);}}
// Activate the actual Apple link; intercept only the external navigation rather than purchase anything.
await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});let target;await p.route('https://apps.apple.com/**',r=>{target=r.request().url();return r.fulfill({status:200,body:'App Store test interception'})});await note.first().locator('a').click();await p.waitForURL('https://apps.apple.com/**');assert(new URL(target).pathname.includes('id6804499285'));console.log('PASS 38 localized home/pricing notes + 37 static locale pages; visible/wrapping, actual Apple listing link activation');}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
