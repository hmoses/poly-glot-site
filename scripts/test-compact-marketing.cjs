const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {chromium}=require('playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/+$/,'');
const codes=[...fs.readFileSync('assets/js/i18n.js','utf8').matchAll(/\{code:"([A-Z_]+)",flag:/g)].map(m=>m[1]);
const nodes=Array.from({length:10},(_,i)=>({dataset:{pgCompact:String(i)}}));
let lang='EN',change;
const w={_pgI18n:{curLang:()=>lang},addEventListener:(n,f)=>{if(n==='pg:languagechange')change=f}};
vm.runInNewContext(fs.readFileSync('assets/js/compact-marketing-copy.js','utf8'),{window:w,document:{readyState:'complete',querySelectorAll:()=>nodes}});
assert.equal(codes.length,38);assert.deepEqual(Object.keys(w.PGCompactCopy).sort(),codes.slice().sort());
for(const code of codes){lang=code;change();assert.equal(w.PGCompactCopy[code].length,10);for(let i=0;i<10;i++){assert(nodes[i].textContent.trim());assert.equal(nodes[i].textContent,w.PGCompactCopy[code][i]);assert.equal(nodes[i].dir,['AR','HE'].includes(code)?'rtl':'ltr');if(code!=='EN')assert.notEqual(nodes[i].textContent,w.PGCompactCopy.EN[i]);}}
console.log('PASS 38 complete compact copy locales, switch and RTL');
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
 const page=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await page.goto(base+'/?lang=EN',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.PGCompactCopy && window._pgI18n && document.documentElement.dataset.subscriptionFunnelLocalized==='EN');
 for(const code of codes){
  await page.evaluate(c=>{const l=window._pgI18n.LANGS.find(l=>l.code===c);window._pgI18n.setLang(c,l.flag)},code);
  await page.waitForFunction(c=>document.documentElement.dataset.subscriptionFunnelLocalized===c,code);
  const errors=await page.evaluate(c=>[...document.querySelectorAll('[data-pg-compact]')].filter(el=>el.textContent!==window.PGCompactCopy[c][+el.dataset.pgCompact]).map(el=>el.dataset.pgCompact),code);
  assert.deepEqual(errors,[],code+' copy mismatch');
  const policy=await page.evaluate(c=>({visible:document.querySelector('[data-pg-compact-trial]').textContent,required:window._pgSubscriptionFunnel.policy[c].slice(0,2).join(' '),providers:[...document.querySelectorAll('[data-pg-provider-access]')].map(n=>n.textContent),expected:window.PGProviderAccessCopy[c]}),code);
  assert.equal(policy.visible,policy.required,code+' Apple eligibility and auto-renewal');assert.deepEqual(policy.providers,policy.expected);
 }
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  for(const code of ['EN','DE','AR','JA','AM']){
   await page.evaluate(c=>{const l=window._pgI18n.LANGS.find(l=>l.code===c);window._pgI18n.setLang(c,l.flag)},code);
   await page.waitForTimeout(350);
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,provider:[...document.querySelectorAll('#pg-provider-access>p')].every(e=>e.scrollWidth<=e.clientWidth+2),copy:[...document.querySelectorAll('[data-pg-compact]')].filter(e=>e.getBoundingClientRect().width>0).every(e=>e.scrollWidth<=e.clientWidth+2),flag:getComputedStyle(document.querySelector('#pgGlobalFlag')).display,flagText:document.querySelector('#pgGlobalFlag').textContent,trial:document.querySelector('#pg-trial-details').innerText.length,closed:!document.querySelector('.pg-live-site-guide details').open}));
   assert(state.provider&&state.copy,JSON.stringify({width,code,state}));assert.notEqual(state.flag,'none');assert.equal(state.flagText,await page.evaluate(c=>_pgI18n.LANGS.find(l=>l.code===c).flag,code));assert(state.trial>60&&state.closed);
   assert(state.overflow<=3,JSON.stringify({width,code,state}));
  }
 }
 await page.locator('.pg-live-site-guide details summary').click();assert.equal(await page.locator('.pg-live-site-guide details').getAttribute('open'),'');
 console.log('PASS responsive compact sections at 320/390/768/1440px, 5 representative locales, expandable guidance');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
