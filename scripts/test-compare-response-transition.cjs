'use strict';
// Protect the genuine source-captured iPhone sequence. No provider traffic, credentials, or mock DOM.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const labels=require('../assets/js/acquisition-copy.js'),manifest=require('../assets/img/live-iphone/manifest.json');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const steps=['empty','typing','prompt','setup','key','load-models','catalog','image-preview','vision-catalog','model-one','models','start','stream','stream-more','result'];
assert.deepEqual(Object.keys(manifest.locales).sort(),Object.keys(labels).sort());
assert.equal(Object.keys(manifest.locales).length,38);assert.equal(manifest.sampleOnly,true);assert.equal(manifest.syntheticImage,true);
assert.match(manifest.sourceCommit,/^[a-f0-9]{40}$/);assert.equal(manifest.width,430);assert.equal(manifest.height,932);
for(const [c,item] of Object.entries(manifest.locales)){
 assert.deepEqual(item.frames.map(f=>f.name),steps,c);
 assert(Object.values(item.labels).every(v=>typeof v==='string'&&v.trim()),c);assert(item.labels.load&&item.labels.catalog&&item.labels.image&&item.labels.vision,c+' localized loading and image labels');assert(item.imageExample&&item.visionOnly&&item.explicitStart,c+' synthetic image and verified model filtering');
 const hashes=new Set();
 for(const f of item.frames){
  const b=fs.readFileSync('assets/img/live-iphone/'+c+'-'+f.name+'.webp');assert(b.length>5000&&b.toString('ascii',8,12)==='WEBP',c+' '+f.name);
  assert(f.point===null||f.point.length===2&&f.point.every(v=>v>=0&&v<=1),c+' cursor '+f.name);
  if(!['stream','stream-more','result'].includes(f.name))assert(f.point,c+' visible cursor '+f.name);
  hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
 }
 assert.equal(hashes.size,steps.length,c+' distinct captured screen for every action');
}
(async()=>{
 for(const [engine,width] of [[chromium,390],[chromium,1280],[webkit,390]]){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[],external=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/openrouter\.ai|api\.openai\.com|api\.anthropic\.com/i.test(r.url()))external.push(r.url());});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.PGPremiumSite?.ready&&window._pgI18n&&window.PGProductFacts?.facts);
  const root=p.locator('#pg-live-stream'),phone=root.locator('.pg-live-iphone-screen'),img=p.locator('#pg-live-iphone-frame'),replay=root.locator('.pg-demo-replay');
  assert.equal(await root.locator('select').count(),0);
  const menu=p.locator('#pg-mobile-menu a[href="#pg-live-stream"]');assert.equal(await menu.count(),1,'direct menu link');
  await p.locator('.nav-mobile-toggle').click();assert(await menu.isVisible());await menu.click();await p.waitForFunction(()=>location.hash==='#pg-live-stream');
  assert.equal(await root.locator('.inline-response-row').count(),0);
  await replay.scrollIntoViewIfNeeded();
  // Every locale has a real result loaded at the correct phone geometry.
  for(const c of Object.keys(manifest.locales)){
   await p.evaluate(c=>_pgI18n.setLang(c,_pgI18n.LANGS.find(l=>l.code===c)?.flag||''),c);
   await p.waitForFunction(c=>{let i=document.querySelector('#pg-live-iphone-frame');return new URL(i.src).pathname.endsWith(c+'-result.webp')&&i.complete&&i.naturalWidth===430&&i.naturalHeight===932;},c).catch(async e=>{throw Error(e.message+" "+engine.name()+" "+width+" "+c+" "+JSON.stringify(await p.evaluate(()=>{let i=document.querySelector("#pg-live-iphone-frame");return {lang:_pgI18n.curLang(),src:i.src,complete:i.complete,width:i.naturalWidth,height:i.naturalHeight,frame:PGPremiumSite.frame,locale:PGPremiumSite.locale,animation:PGPremiumSite.animation};})));});
   assert.equal((await menu.textContent()).trim(),await p.evaluate(c=>PGProductFacts.facts.live[c][0],c),c+' localized menu');assert.equal(await root.getAttribute('data-pg-locale'),c);assert.equal(await root.getAttribute('data-pg-frame'),'result');
  }
  await p.evaluate(()=>_pgI18n.setLang('EN',''));
  const box=await phone.boundingBox();assert(box.width>=150&&Math.abs(box.width/box.height-430/932)<.005);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{window.__pgFrames=[];window.__pgTimes=[];const e=document.querySelector('#pg-live-stream');new MutationObserver(()=>{const key=e.dataset.pgLocale+':'+e.dataset.pgFrame;if(window.__pgFrames.at(-1)!==key){window.__pgFrames.push(key);window.__pgTimes.push(performance.now());}}).observe(e,{attributes:true,attributeFilter:['data-pg-locale','data-pg-frame']});});
  await replay.click();assert.equal(await root.getAttribute('data-pg-animation'),'running');
  await p.waitForFunction(()=>window.PGPremiumSite.animation==='complete',null,{timeout:60000});
  const seen=await p.evaluate(()=>window.__pgFrames);
  assert(seen.every(x=>x.startsWith('EN:')),'workflow must not switch languages: '+seen);
  const times=await p.evaluate(()=>window.__pgTimes);
  let cursor=-1;
  for(const step of steps){const next=seen.indexOf('EN:'+step,cursor+1);assert(next>cursor,'missing or out-of-order '+step+': '+seen);if(cursor>=0)assert(times[next]-times[cursor]>=2000,step+' advanced too fast');cursor=next;}
  assert.equal(await root.getAttribute('data-pg-frame'),'result');
  assert.equal(await img.evaluate(e=>e.naturalWidth),430);
  // Stop button stops the sequence, and reduced motion never animates.
  await replay.click();await p.waitForFunction(()=>window.PGPremiumSite.animation==='running');assert.equal(await replay.textContent(),manifest.locales.EN.labels.stop);
  await replay.click();assert.equal(await root.getAttribute('data-pg-animation'),'complete');
  await p.emulateMedia({reducedMotion:'reduce'});await replay.click();
  assert.equal(await root.getAttribute('data-pg-animation'),'complete');
  assert(await root.locator('.pg-live-iphone-cursor').evaluate(e=>e.hidden));
  assert.equal(external.length,0,'demo contacted a provider');
  assert.equal(errors.length,0,errors.join('; '));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
  console.log('PASS '+width+'px: 38 actual iPhone locale sets, full ordered key/image/vision models/stream/result animation, no provider calls, reduced motion and Stop');
 }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
