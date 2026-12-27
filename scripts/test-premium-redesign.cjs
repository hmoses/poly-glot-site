'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const story=require('../assets/js/story-copy.json'),copy=require('../assets/js/premium-copy.json'),labels=require('../assets/js/acquisition-copy.js');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const trialFile=fs.readFileSync('assets/js/subscription-funnel-locales-2026.js','utf8');
const policy=JSON.parse(trialFile.match(/^const policy=(\{.*\});$/m)[1]),promo=JSON.parse(trialFile.match(/^const trialPromo=(\{.*\});$/m)[1]);
const codes=Object.keys(labels);assert.equal(codes.length,38);assert.deepEqual(Object.keys(copy).sort(),codes.slice().sort());
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
for(const code of codes){
 assert.equal(copy[code].length,6);assert(policy[code][0].includes(promo[code][0])&&policy[code][0].includes(promo[code][1]),code+' trial copy');assert(!/Eligible customers/i.test(policy[code][0]),code);assert.equal(copy[code][0],labels[code][0]);
 if(code==='EN')continue;assert(copy[code].slice(1).every((v,i)=>v!==copy.EN[i+1]),code);
 const slug=({ZH:'zh-hans',ZH_TW:'zh-hant'}[code]||code.toLowerCase());
 const html=fs.readFileSync(path.join('lang',slug,'index.html'),'utf8');
 for(const q of copy[code].slice(2))assert(html.includes(esc(q)),code+' FAQ not in static HTML');
 assert(html.includes('premium-redesign.css'),code);assert(html.includes(esc(policy[code][0])),code+' static trial copy');
}
(async()=>{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const b=await engine.launch();try{
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.PGPremiumSite?.ready&&window.PGLocalizationDemo?.ready&&window.PGStorySite?.ready&&window.PGCompactCopy&&window._pgSubscriptionFunnel?.policy);
 for(const c of codes){
  await p.evaluate(c=>{const l=window._pgI18n.LANGS.find(l=>l.code===c);window._pgI18n.setLang(c,l.flag)},c);
  await p.waitForFunction(v=>document.querySelector('[data-pg-premium="2"]').textContent===v,copy[c][2]);
  const state=await p.evaluate(()=>({questions:[2,3,4].map(i=>document.querySelector('.pg-premium-faq [data-pg-premium="'+i+'"]').textContent),heading:document.querySelector('h1').textContent,policy:document.querySelector('[data-pg-premium-policy]').textContent,expected:window._pgSubscriptionFunnel.policy[window._pgI18n.curLang()].slice(2,4).join(' '),trial:document.querySelector('.pg-premium-faq [data-pg-compact-trial]').textContent,dir:document.querySelector('[data-pg-premium="2"]').dir}));
  assert.deepEqual(state.questions,copy[c].slice(2,5),c);assert.equal(state.heading,story[c][0],c);assert.equal(state.policy,state.expected,c);assert.equal(state.trial,policy[c].slice(0,2).join(' '),c+' FAQ trial');assert.equal(state.dir,['AR','HE'].includes(c)?'rtl':'ltr');
 }
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:844});
  for(const c of ['EN','DE','AR','JA','AM']){
   await p.evaluate(c=>{const l=window._pgI18n.LANGS.find(l=>l.code===c);window._pgI18n.setLang(c,l.flag)},c);
   await p.waitForFunction(v=>document.querySelector('[data-pg-premium="2"]').textContent===v,copy[c][2]);
   await p.locator('.pg-premium-faq details').first().evaluate(e=>e.open=true);
   const result=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,phone:(()=>{const e=document.querySelector('#pg-live-stream .pg-live-iphone-screen'),r=e.getBoundingClientRect();return {w:r.width,h:r.height,ratio:r.width/r.height}})(),replay:document.querySelector('#pg-live-stream .pg-demo-replay').getBoundingClientRect().height,faq:document.querySelector('.pg-premium-faq details p').getBoundingClientRect().width}));
   assert(result.overflow<=3&&result.phone.w>=150&&Math.abs(result.phone.ratio-430/932)<.005&&result.replay>=44&&result.faq>0,JSON.stringify({name,width,c,result}));
  }
 }
 await p.locator('#pg-live-stream .pg-demo-replay').click();assert.equal(await p.locator('#pg-live-stream').getAttribute('data-pg-animation'),'complete');
 await p.emulateMedia({reducedMotion:'no-preference'});await p.locator('#pg-live-stream .pg-demo-replay').click();assert.equal(await p.locator('#pg-live-stream').getAttribute('data-pg-animation'),'running');
 await p.waitForFunction(()=>document.querySelector('#pg-live-stream').dataset.pgAnimation==='complete',null,{timeout:60000});
 assert.equal(await p.locator('#pg-live-stream .inline-response-row').count(),0);assert.equal(await p.locator('#pg-live-stream select').count(),0);assert.equal(await p.locator('#pg-localization-language option').count(),38);
 assert.equal(errors.filter(e=>/premium-redesign|PGPremiumSite/.test(e)).length,0);
 console.log('PASS '+name+' — 38 localized FAQs and headline, responsive 320–1440, replay and reduced motion');
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exitCode=1});
