'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),copy=require('../assets/js/web-preview-copy.js');
const fields=['Heading','Subscriptions','Compare','Live','ModelFees','FreeModels','LiveStatus'],providerLink='https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
assert.equal(Object.keys(copy).length,38);
for(const f of fields.slice(0,4))assert.equal(new Set(Object.values(copy).map(x=>x['value'+f])).size,38,f+' distinct text');
for(const f of fields.slice(4))assert(Object.values(copy).every(x=>typeof x['value'+f]==='string'&&x['value'+f].trim()),f+' complete supported translations');
for(const [code,v] of Object.entries(copy)){
 const prefix=code==='EN'?'':'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[code]||code.toLowerCase())+'/';
 for(const page of ['index.html','web-preview.html']){
  const h=fs.readFileSync(prefix+page,'utf8'),block=h.match(/<div class="pg-web-preview-value" data-no-translate>(.*?)<\/details><\/div>/s);
  assert(block,code+' '+page);
  for(const f of fields)assert(block[1].includes('data-pg-preview-copy="value'+f+'">'+esc(v['value'+f])),code+' '+f);
  assert(block[1].includes(esc(v.liveCompareCaption)),code+' clear simulation disclosure');
  assert(block[1].includes('OpenRouter'));assert(block[1].includes('https://openrouter.ai/models?variant=free'));
  assert(!block[1].includes('app.poly-glot.ai')&&!block[1].includes('checkout.stripe.com'));
 }
}
assert.match(copy.EN.valueSubscriptions,/not included/);assert.match(copy.EN.valueCompare,/Accuracy is not guaranteed/);
assert.match(copy.EN.valueLive,/own OpenRouter key/);assert.match(copy.EN.valueLiveStatus,/available now with your own OpenRouter API key/);assert.match(copy.EN.liveCompareCaption,/simulated responses; real provider calls are not enabled here/);
assert(!fs.readFileSync('web-preview.html','utf8').includes('pg-web-preview-art'));
console.log('PASS 38 locales x 2 pages x 6 value fields, independent subscription and model fee disclosures, simulated Live Compare, no app/checkout link, no standalone parrot card');
