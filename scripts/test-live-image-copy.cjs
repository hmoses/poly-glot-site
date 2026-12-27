'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const text=fs.readFileSync('assets/js/product-facts-2026.js','utf8');
const facts=JSON.parse(text.match(/const facts=(.*?);\n/)[1]);
const codes=Object.keys(facts.live);
assert.equal(codes.length,38);
assert.deepEqual(Object.keys(facts.livePricing).sort(),codes.slice().sort());
assert.deepEqual(Object.keys(facts.liveImage).sort(),codes.slice().sort());
assert(!text.includes('Images are not sent.'));
assert.equal(facts.liveImage.EN,'With OpenRouter, you can attach one optional image and choose at least two image-capable models. When you start or explicitly retry failed responses, your prompt and image are sent to OpenRouter and the selected providers; separate API charges may apply. Your own relay remains text-only. Older text-only recordings do not show the image control.');
for(const c of codes){const n=facts.liveImage[c];assert(n.length>70&&n.includes('OpenRouter')&&n.includes('API'),c);assert(c==='EN'||n!==facts.liveImage.EN,c);}
for(const f of ['index.html','compare-ai-tools.html','privacy.html','privacy-and-pricing.html','knowledge/compare-ai-tools.md','knowledge/privacy-and-pricing.md','llms.txt']) {
 const raw=fs.readFileSync(f,'utf8');assert(raw.includes(facts.liveImage.EN),f);assert(!raw.includes('Images are not sent.'),f);
}
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
(async()=>{
 for(const [engine,width] of [[chromium,1440],[webkit,390]]){
  const b=await engine.launch();try{const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
   await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   for(const page of ['index.html','compare-ai-tools.html','privacy-and-pricing.html','privacy.html']){
    await p.goto(base+'/'+page+'?lang=EN',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PGProductFacts&&window._pgI18n);
    for(const c of codes){
      await p.evaluate(c=>_pgI18n.setLang(c,''),c);
      await p.waitForFunction(t=>Array.from(document.querySelectorAll('[data-pg-fact="live-image"]')).every(e=>e.textContent===t),facts.liveImage[c]);
      const el=p.locator('[data-pg-fact="live-image"]').first();assert(await el.isVisible(),page+' '+c+' visible');
      assert.equal(await p.evaluate(c=>PGProductFacts.liveAnswer(c).includes(PGProductFacts.facts.liveImage[c]),c),true);
      assert.equal(await p.evaluate(c=>PGProductFacts.liveAnswer(c).includes(PGProductFacts.facts.livePricing[c][4]),c),true);
      await p.waitForFunction(t=>Array.from(document.querySelectorAll('[data-pg-live-pricing="4"]')).every(e=>e.textContent===t),facts.livePricing[c][4]);
    }
   }
   console.log('PASS',engine.name(),width,'38 languages × 4 public pages; same localized image disclosure in assistant answers, no false current-format promise');
   await p.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PGProductFacts&&window.pgChat&&window._pgI18n);
   for(const c of codes){
    await p.evaluate(c=>{_pgI18n.setLang(c,'');PGProductFacts.apply();},c);
    const [image,compare,vision,model]=facts.liveQuestionTerms[c];
    const queries=[image+' '+compare+'?',vision+' '+model+'?','OpenRouter API?','custom relay?'];
    for(const q of queries)assert(await p.evaluate(q=>PGProductFacts.matchesLiveQuestion(q),q),c+' typed question '+q);
    // Exercise four actual chat paths for each locale in Chromium; WebKit
    // exercises every locale's image path and all four routes in English.
    for(const q of engine===chromium||c==='EN'?queries:queries.slice(0,1)){
      await p.evaluate(q=>{pgChat.clear();pgChat.ask(q);},q);
      await p.waitForFunction(t=>Array.from(document.querySelectorAll('#pgChat-messages .pgChat-msg.bot .pgChat-text')).at(-1)?.textContent.includes(t),facts.liveImage[c],{timeout:7000});
    }
   }
   await p.evaluate(()=>{_pgI18n.setLang('EN','');PGProductFacts.apply();});
   for(const [q,expected] of [['Where does my photo go in Live Compare?',facts.liveImage.EN],['OpenRouter signup blocked?',facts.livePricing.EN[4]],['Can I use Compare without an API key?',facts.standard.EN]]) {
    await p.evaluate(q=>{pgChat.clear();pgChat.ask(q);},q);
    await p.waitForFunction(t=>Array.from(document.querySelectorAll('#pgChat-messages .pgChat-msg.bot .pgChat-text')).at(-1)?.textContent.includes(t),expected,{timeout:7000});
   }
   console.log('PASS',engine.name(),'38 locale natural image/vision/fee/relay question routing and rendered localized chatbot responses');

  }finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
