'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const story=require('../assets/js/story-copy.json'),labels=require('../assets/js/acquisition-copy.js'),capture=require('../assets/img/standard-animation/manifest.json');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const codes=Object.keys(labels),steps=['create-tab','templates','template-selected','fields-one','fields-more','fields-filled','prompt','menu-opening','providers-empty','provider-one','providers','collect','collected-one','results'];
assert.deepEqual(Object.keys(story).sort(),codes.slice().sort());assert.equal(story.EN[0],'8 AIs. 38 Languages. One Workspace.');assert.equal(story.EN[1],'Create once. Send to multiple AIs. Compare answers.');for(const c of codes)assert.equal(story[c][0],labels[c][0]);assert.equal(codes.length,38);
assert.equal(capture.sampleOnly,true);assert.match(capture.source.ios,/^[0-9a-f]{40}$/);assert.match(capture.source.mac,/^[0-9a-f]{40}$/);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
for(const c of codes){
 assert.equal(story[c].length,9);assert(story[c].every(v=>v.trim()),c);if(c!=='EN'){assert(story[c].every((v,i)=>v!==story.EN[i]),c);
 const slug=({ZH:'zh-hans',ZH_TW:'zh-hant'}[c]||c.toLowerCase()),h=fs.readFileSync('lang/'+slug+'/index.html','utf8');
 for(const i of [0,1,2,3,4,5,6,7])assert(h.includes(esc(story[c][i])),c+' static story '+i);
 }
 for(const dev of ['mac','iphone','ipad']){
  const item=capture.devices[dev][c];assert.deepEqual(item.frames.map(f=>f.name),steps,dev+c);
  const hashes=new Set();for(const f of item.frames){const b=fs.readFileSync('assets/img/standard-animation/'+dev+'-'+c+'-'+f.name+'.webp');assert(b.length>3000&&b.toString('ascii',8,12)==='WEBP',dev+c+f.name);hashes.add(crypto.createHash('sha256').update(b).digest('hex'));assert(!f.point||f.point.every(p=>p>=0&&p<=1));}assert.equal(hashes.size,steps.length,dev+c+' distinct screen states');
  assert.deepEqual(item.template,{name:'LinkedIn Post Writer',fields:['topic','tone','goal','length','cta'],createTabSelected:true,sendMenuOpened:true,samePrompt:true},dev+c+' authentic template evidence');
  for(const f of item.frames.slice(0,7))assert(f.point,dev+c+' missed Create tap '+f.name);
 }
}
console.log('PASS 38 localized pricing stories and 1,596 distinct real template workflow frames');
(async()=>{
 for(const [engine,width] of [[chromium,390],[webkit,390],[chromium,1440]]){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[],provider=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/openrouter\.ai|api\.openai\.com|api\.anthropic\.com/i.test(r.url()))provider.push(r.url());});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>PGStorySite?.ready&&PGActualSiteDemo?.state.ready&&PGPremiumSite?.ready);
  const order=await p.evaluate(()=>['hero','workspace-subscription','apps','demo','value','pricing','faq','pg-final-cta','features'].map(id=>document.getElementById(id).getBoundingClientRect().top+scrollY));
  assert(order.every((v,i)=>i===0||v>order[i-1]),JSON.stringify(order));assert.equal(await p.locator('#pg-actual-site-demo [data-pg-cta=demo]').count(),0);assert(await p.locator('.pg-story-device-proof').textContent().then(t=>!/legacy|app-managed trials|earlier/i.test(t)));
  for(const id of ['workspace-subscription','apps','demo','value','pricing','faq'])assert(await p.locator('#'+id).isVisible(),id+' core narrative hidden');
  for(const c of codes){
   await p.evaluate(c=>{let l=_pgI18n.LANGS.find(l=>l.code===c);_pgI18n.setLang(c,l.flag)},c);
   await p.waitForFunction(v=>document.querySelector('h1').textContent===v,story[c][0]);
   const rendered=await p.locator('[data-pg-story]').evaluateAll(es=>es.map(e=>[Number(e.dataset.pgStory),e.textContent]));
   for(const [i,v] of rendered)assert.equal(v,story[c][i],c+' story '+i);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),c+' overflow');
  }
  await p.evaluate(()=>_pgI18n.setLang('EN',''));await p.locator('#pg-actual-site-demo').scrollIntoViewIfNeeded();await p.emulateMedia({reducedMotion:'no-preference'});
  const root=p.locator('#pg-actual-site-demo'),play=p.locator('#pg-actual-demo-play');
  const dev=width===390?'iphone':'mac';
  // Autoplay also starts on device selection, not just on pressing replay.
  for(const device of width===390?['iphone','ipad']:['mac']){
   await p.evaluate(()=>{window.__frames=[];window.__times=[];const e=document.getElementById('pg-actual-site-demo');new MutationObserver(()=>{const key=e.dataset.language+':'+e.dataset.frame;if(window.__frames.at(-1)!==key){window.__frames.push(key);window.__times.push(performance.now());}}).observe(e,{attributes:true,attributeFilter:['data-language','data-frame']});});
   await root.locator('[data-demo-device='+device+']').click();
   await p.waitForFunction(()=>PGActualSiteDemo.state.playback==='complete',null,{timeout:60000}).catch(async e=>{throw Error(e.message+' '+JSON.stringify(await p.evaluate(()=>PGActualSiteDemo.state)))});
   const seen=await p.evaluate(()=>window.__frames);
   assert(seen.every(x=>x.startsWith('EN:')),'workflow must stay in one language: '+seen);const times=await p.evaluate(()=>window.__times);
   let prev=-1;for(const f of steps){let n=seen.indexOf('EN:'+f,prev+1);assert(n>prev,'missing '+device+' '+f+': '+seen);if(prev>=0&&f!=='providers-empty')assert(times[n]-times[prev]>=2000,device+' '+f+' too fast');if(f==='providers-empty')assert(times[n]-times[prev]>=250,device+' menu animation missing');prev=n;}
   assert.equal(await root.getAttribute('data-frame'),'results');assert.equal(await root.getAttribute('data-device'),device);
   assert(await root.locator('img').evaluate(i=>i.complete&&i.naturalWidth>0));
  }
  await root.locator('[data-demo-step="0"]').click();
  await p.waitForFunction(()=>PGActualSiteDemo.state.playback==='running'&&PGActualSiteDemo.state.frame==='create-tab');
  await p.waitForFunction(()=>PGActualSiteDemo.state.playback==='complete'&&PGActualSiteDemo.state.frame==='providers-empty',null,{timeout:45000});
  assert.equal(await root.getAttribute('data-step'),'1','Create reaches Send menu');
  await play.click();await p.waitForFunction(()=>PGActualSiteDemo.state.playback==='running');await play.click();assert.equal(await root.getAttribute('data-playback'),'paused');
  await p.emulateMedia({reducedMotion:'reduce'});await play.click();assert.equal(await root.getAttribute('data-playback'),'complete');assert(await root.locator('#pg-actual-demo-cursor').evaluate(e=>e.hidden));assert.equal(provider.length,0);
  assert.equal(errors.filter(e=>/PGStorySite|PGActualSiteDemo/.test(e)).length,0,errors.join('; '));
  console.log('PASS '+engine.name()+' '+width+'px: open value-to-pricing journey, 38 locale changes, actual device autoplay/replay/stop, no API traffic');
 }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
