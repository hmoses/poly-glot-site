'use strict';
/* Real homepage chatbot, FAQ and localized comparison/pricing pages: no model requests. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const codes=[...fs.readFileSync('assets/js/i18n.js','utf8').matchAll(/\{code:"([A-Z_]+)",flag:/g)].map(m=>m[1]);
const links=['https://openrouter.ai/collections/free-models','https://openrouter.ai/models'];
assert.equal(codes.length,38);
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch();
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
   await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   for(const path of ['/', '/compare-ai-tools.html', '/privacy-and-pricing.html']){
    await page.goto(base+path,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.PGProductFacts&&window._pgI18n&&window._pgI18n.setLang);
    if(path==='/'){
     await page.waitForFunction(()=>window.PGChatUpdates&&window.pgChat);
     for(const code of codes){
      await page.evaluate(c=>{
       const f=window._pgI18n.LANGS.find(x=>x.code===c);
       window._pgI18n.setLang(c,f.flag);
       pgChat.clear();
      },code);
      await page.waitForFunction(c=>PGProductFacts.lang()===c&&[...document.querySelectorAll('[data-pg-live-pricing]')].every(n=>n.textContent===PGProductFacts.facts.livePricing[c][+n.dataset.pgLivePricing]),code);
      const state=await page.evaluate(c=>{
       const f=PGProductFacts.facts,p=f.livePricing[c],t=f.liveTroubleshoot[c];
       return {pricing:p,troubleshooting:t,standard:f.standard[c],live:f.live[c],route:PGChatUpdates.lookup('Is OpenRouter free?',c),
         faq:[...document.querySelectorAll('.pg-premium-faq [data-pg-live-pricing]')].map(n=>({text:n.textContent,href:n.href||null,dir:n.dir})),
         problems:[...document.querySelectorAll('[data-pg-live-troubleshoot]')].map(n=>n.textContent),
         standardDOM:document.querySelector('.pg-premium-faq [data-pg-fact="standard"]').textContent};
      },code);
      assert.equal(state.pricing.length,5,code);
      assert(state.pricing.every(Boolean),code);
      assert(state.standard.includes('Poly-Glot'),code+' explicit paste destination');
      assert.equal(state.standardDOM,state.standard,code);
      assert.deepEqual(state.problems,state.troubleshooting,code);
      assert.equal(state.route,'live compare',code);
      assert.deepEqual(state.faq.map(n=>n.text),state.pricing.slice(0,4),code);
      assert.deepEqual(state.faq.filter(n=>n.href).map(n=>n.href),links,code);
      assert(state.faq.every(n=>n.dir===((code==='AR'||code==='HE')?'rtl':'ltr')),code);
      await page.evaluate(()=>pgChat.ask('OpenRouter'));
      await page.waitForFunction(({pricing})=>{
       const t=[...document.querySelectorAll('#pgChat-messages .pgChat-msg.bot .pgChat-text')].at(-1);
       return t&&t.textContent.includes(pricing[0])&&t.textContent.includes(pricing[1])&&[...t.querySelectorAll('a')].some(a=>a.href==='https://openrouter.ai/collections/free-models')&&[...t.querySelectorAll('a')].some(a=>a.href==='https://openrouter.ai/models');
      },state,{timeout:10000});
      console.log('PASS',engine.name(),code,'homepage FAQ, live pricing, actual chatbot links and locale');
     }
     await page.evaluate(()=>{_pgI18n.setLang('EN','');pgChat.clear();});
     await page.waitForFunction(()=>PGProductFacts.lang()==='EN'&&window._pgI18n.curLang()==='EN'&&PGChatUpdates.lookup('Do I need an API key?','EN')==='api');
     await page.evaluate(()=>{pgChat.clear();pgChat.ask('Do I need an API key?');});
     await page.waitForFunction(()=>[...document.querySelectorAll('#pgChat-messages .pgChat-msg.bot .pgChat-text')].at(-1)?.textContent.includes('Standard Compare needs no OpenRouter credits'));
    }else{
     for(const code of codes){
      await page.evaluate(c=>{const f=_pgI18n.LANGS.find(x=>x.code===c);_pgI18n.setLang(c,f.flag);},code);
      await page.waitForFunction(c=>PGProductFacts.lang()===c&&[...document.querySelectorAll('[data-pg-live-pricing]')].length>=4&&[...document.querySelectorAll('[data-pg-live-pricing]')].every(n=>n.textContent===PGProductFacts.facts.livePricing[c][+n.dataset.pgLivePricing]),code);
      const s=await page.evaluate(()=>({links:[...document.querySelectorAll('[data-pg-live-pricing][href]')].map(n=>n.href),overflow:document.documentElement.scrollWidth-innerWidth,fit:[...document.querySelectorAll('.pg-openrouter-pricing')].every(n=>n.scrollWidth<=n.clientWidth+2)}));
      assert.deepEqual(s.links,links,path+' '+code);
      assert(s.overflow<=3&&s.fit,JSON.stringify({path,code,s}));
     }
     console.log('PASS',engine.name(),path,'38 locale cost disclosures, official pricing links and mobile fit');
    }
   }
   await page.close();
  } finally {await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
