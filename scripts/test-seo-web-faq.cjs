'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),copy=require('../assets/js/web-preview-copy.js');
const unesc=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&#39;/g,"'");
const text=s=>unesc(s.replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();
const flat=s=>[...s.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(m=>{const x=JSON.parse(m[1]);return x['@graph']||[x]});
let count=0;
for(const [l,v] of Object.entries(copy)){const r=l==='EN'?'':'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase())+'/';for(const f of ['index.html','web-preview.html'])check(r+f,v,f==='web-preview.html'?8:3);}
for(const f of ['compare-ai-tools.html','privacy-and-pricing.html','prompt-templates.html'])check(f,copy.EN,3);
function check(file,v,n){const h=fs.readFileSync(file,'utf8'),faq=flat(h).find(x=>x['@type']==='FAQPage');assert(faq,file);const body=h.split('id="web-faq"',2)[1];assert(body,file);let rows=[...body.matchAll(/<details><summary(?:\s[^>]*)?>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)].slice(0,n);assert.equal(rows.length,n,file);for(const m of rows){const q=text(m[1]),a=text(m[2]);assert(faq.mainEntity.some(x=>text(x.name)===q&&text(x.acceptedAnswer.text)===a),file+' '+q);count++;}
 assert(rows.some(m=>text(m[1])===v.faqPrice&&text(m[2]).includes(v.terms)),file+' trial');assert(rows.some(m=>text(m[1])===v.faqDevice&&text(m[2]).includes(v.region)),file+' region');assert(!JSON.stringify(faq).includes(v.price),file+' no unavailable web price');}
const templateHTML=fs.readFileSync('prompt-templates.html','utf8'),templateDoc=fs.readFileSync('knowledge/prompt-templates.md','utf8');
const templateFAQ=flat(templateHTML).find(x=>x['@type']==='FAQPage');
assert.equal(templateFAQ.mainEntity.length,7);
assert(templateHTML.includes('href="https://app.poly-glot.ai/" data-pg-preview-copy="launchCTA"'));
assert(templateHTML.includes('data-pg-preview-copy="templates"'));
for(const [locale,entry] of Object.entries(copy)){for(const key of ['templates','intro','launchCTA','status','faqDevice','noApple','region','faqPrice','terms','separate','faqCompare','faqManual','valueCompare','cta'])assert(typeof entry[key]==='string'&&entry[key].length,locale+' '+key);}
for(const phrase of ['first qualifying Send','72-hour card-free trial','no automatic subscription or charge','paid web subscriptions are not currently available','United States first','Apple-authorized introductory trial','https://app.poly-glot.ai/'])assert(templateDoc.includes(phrase),phrase);
console.log('PASS template discovery links, platform-specific RAG trial facts, existing 38-locale web copy');
console.log('PASS 38 locale landing/preview pairs plus pricing/compare guides;',count,'visible FAQ structured-data answer matches, no web price claim');
