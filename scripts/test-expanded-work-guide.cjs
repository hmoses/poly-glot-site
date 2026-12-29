'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),guide=require('../assets/js/expanded-work-guide.json'),walk=require('../assets/js/work-walkthrough-preview.json'),copy=require('../assets/js/web-preview-copy.js');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:18983/').replace(/\/$/,'')+'/',file=l=>l==='EN'?'web-preview.html':'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase())+'/web-preview.html';
assert.equal(Object.keys(guide).length,38);
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),media=path.resolve(__dirname,'../assets/img/web-preview/expanded-work'),receipt=require('../assets/img/web-preview/expanded-work/localized/manifest.json');
assert.equal(receipt.sampleOnly,true);assert.equal(receipt.externalAIRequests,0);assert.equal(receipt.complete,true);assert.equal(Object.keys(receipt.locales).length,38);
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');for(const [l,v] of Object.entries(receipt.locales)){assert.equal(v.locale,l);assert.equal(v.frames.length,8);assert.equal(Object.keys(v.files).length,17+v.frames.reduce((n,f)=>n+Number(!!f.desktopContinuation)+Number(!!f.mobileContinuation),0));for(const [name,r] of Object.entries(v.files)){const p=path.join(media,'localized',l,name);assert.equal(fs.statSync(p).size,r.bytes);assert.equal(hash(p),r.sha256);}}
(async()=>{for(const [engine,width] of [[chromium,390],[webkit,1280]]){let b=await engine.launch();try{let external=[],count=0;
for(const [l,row] of Object.entries(guide)){if(count++>0&&count%3===1){await b.close();b=await engine.launch();}const c=await b.newContext({viewport:{width,height:844},reducedMotion:'reduce',serviceWorkers:'block'});await c.route('**/*',r=>{if(r.request().url().startsWith(base))return r.continue();external.push(r.request().url());return r.abort()});const p=await c.newPage();
 await p.goto(base+file(l),{waitUntil:'domcontentloaded'});const g=p.locator('#work-interactive-guide'),prev=g.locator('[data-guide-prev]'),next=g.locator('[data-guide-next]'),img=g.locator('[data-guide-primary] img'),extra=g.locator('[data-guide-continuation]');
 assert.equal(await g.count(),1);await p.waitForFunction(()=>document.querySelector('#work-interactive-guide')?.dataset.guideReady==='true').catch(e=>{throw Error(l+' guide did not initialize: '+e.message)});assert.equal(await g.locator('[data-guide-caption]').textContent(),row.steps[0]);assert.equal(await g.locator('[data-guide-step]').count(),8);assert.deepEqual(await g.locator('.pg-guide-step-icon[aria-hidden=true]').allTextContents(),['🎯','📎','🤖','↗️','⚖️','✏️','🔒','🔁']);assert.equal(await prev.isDisabled(),true);assert.equal(await next.isDisabled(),false);assert.equal(await prev.textContent(),'◀ '+row.previous);assert.equal(await next.textContent(),row.next+' ▶');assert((await g.innerText()).includes(receipt.locales[l].note));assert.equal(await p.locator('#work-prior-recordings').textContent(),row.historical);
 for(let i=0;i<8;i++){
  if(i){await next.click();await p.waitForFunction(i=>document.querySelector('[data-guide-counter]').textContent===(i+1)+' / 8',i);}
  assert.equal(await g.locator('[data-guide-counter]').textContent(),(i+1)+' / 8');
  assert.equal(await g.locator('[data-guide-caption]').textContent(),row.steps[i]);assert.equal(await g.locator('[aria-current=step] [data-guide-number]').textContent(),String(i+1));
  await img.scrollIntoViewIfNeeded();
  await p.waitForFunction(({i,width,l})=>{const x=document.querySelector('#work-interactive-guide picture img'),expected=(width<700?'mobile-':'desktop-')+String(i+1).padStart(2,'0')+'.png';return x.complete&&x.naturalWidth>0&&x.currentSrc.endsWith('/localized/'+l+'/'+expected)},{i,width,l});
  assert.equal(await img.evaluate(e=>e.naturalWidth),width<700?780:1280);
  assert.equal(await img.evaluate(e=>e.naturalHeight),width<700?1688:720);
  assert.equal(await img.getAttribute('alt'),row.steps[i]);const continuation=receipt.locales[l].frames[i][width<700?'mobileContinuation':'desktopContinuation'];if(continuation){assert(await extra.isVisible());const x=extra.locator('img');await x.scrollIntoViewIfNeeded();await x.evaluate(e=>e.decode());assert((await x.evaluate(e=>e.currentSrc)).endsWith('/'+l+'/'+continuation));assert.equal(await x.evaluate(e=>e.naturalWidth),width<700?780:1280);assert.equal(await x.getAttribute('alt'),row.steps[i]);}else assert(await extra.isHidden());
  assert(await g.evaluate(e=>e.scrollWidth<=e.clientWidth+2),l+' guide overflow');
 }
 assert.equal(await next.isDisabled(),true);await prev.click();await p.waitForFunction(()=>document.querySelector('[data-guide-counter]').textContent==='7 / 8');assert.equal(await g.locator('[data-guide-counter]').textContent(),'7 / 8');await g.locator('[data-guide-step]').first().click();await p.waitForFunction(()=>document.querySelector('[data-guide-counter]').textContent==='1 / 8');assert.equal(await prev.isDisabled(),true);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),l+' page overflow');await c.close();console.log('PASS',engine.name(),l,'8 steps');
 }
 // All external calls are blocked. No AI/provider service or real secrets are involved in the viewer.
 assert(!external.some(x=>/openrouter\.ai|api\.openai\.com|api\.anthropic\.com/.test(x)));
 console.log('PASS',engine.name(),width,'38 locales, 8 actual image steps, navigation, responsive bounds, prior media disclosure');
 }finally{await b.close()}}
})().catch(e=>{console.error(e);process.exitCode=1});
