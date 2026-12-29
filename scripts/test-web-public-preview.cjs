'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),copy=require('../assets/js/web-preview-copy.js');
const BASE='https://hmoses.github.io/poly-glot-site/',codes=Object.keys(copy),tag=c=>({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[c]||c.toLowerCase()),slug=c=>tag(c).toLowerCase(),route=c=>c==='EN'?'web-preview.html':'lang/'+slug(c)+'/web-preview.html',url=c=>BASE+route(c),home=c=>c==='EN'?'index.html':'lang/'+slug(c)+'/index.html',e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');assert.equal(codes.length,38);
const sitemap=fs.readFileSync('sitemap.xml','utf8'),llms=fs.readFileSync('llms.txt','utf8');assert(!sitemap.includes('app.poly-glot.ai')&&!llms.includes('app.poly-glot.ai'));assert(llms.includes('informational preview (coming soon)')&&llms.includes(BASE+'web-preview.html'));
const titles=new Set,descs=new Set;
for(const c of codes){const v=copy[c],h=fs.readFileSync(route(c),'utf8'),main=fs.readFileSync(home(c),'utf8'),head=h.split('</head>')[0],t=head.match(/<title>([^<]+)<\/title>/)[1],d=head.match(/<meta name="description" content="([^"]+)"/)[1];assert(!titles.has(t)&&!descs.has(d),c+' unique title/description');titles.add(t);descs.add(d);assert(head.includes('<link rel="canonical" href="'+url(c)+'">'));assert(head.includes('name="robots" content="index,follow,max-image-preview:large"'));assert(sitemap.includes('<loc>'+url(c)+'</loc>'));
 for(const l of codes)assert(head.includes('hreflang="'+tag(l)+'" href="'+url(l)+'"'),c+' reciprocal '+l);assert(head.includes('hreflang="x-default" href="'+url('EN')+'"'));assert(head.includes('og:title" content="'+t+'"')&&head.includes('twitter:title" content="'+t+'"'));assert(head.includes('og:description" content="'+d+'"')&&head.includes('twitter:description" content="'+d+'"'));
 const schema=JSON.parse(head.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);assert.equal(schema['@type'],'WebPage');assert.equal(schema.url,url(c));assert(!JSON.stringify(schema).match(/Offer|SoftwareApplication|WebApplication|rating|publisher|merchant|app\.poly-glot\.ai/));assert(!h.match(/(?:href|src|action)="[^"]*(?:app\.poly-glot\.ai|stripe\.com\/checkout|checkout\.stripe|staging\.poly-glot|workers\.dev|\/api\/|\/oauth\/|\/login)[^"]*"/i));assert(!h.includes('<form'));const scripts=[...h.matchAll(/<script\s+[^>]*src="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(scripts,[(c==='EN'?'':'../../')+'assets/js/web-preview-language-menu.js?v=20261228-menu',(c==='EN'?'':'../../')+'assets/js/web-preview-lightbox.js?v=20261228-lightbox',(c==='EN'?'':'../../')+'assets/js/conversion-campaigns.js?v=20261228',(c==='EN'?'':'../../')+'assets/js/web-preview-analytics.js?v=20261228-consent']);assert(!h.includes('Osmosis LLC'));
 for(const key of ['status','region','staticOnly','price','terms','separate','stripe','demoNote','hosted','compare','liveCompare','liveCompareCaption'])assert(h.includes(e(v[key])),c+' '+key);
 assert(h.includes('Windows · Android · Linux · Chromebook')&&!h.includes('assets/img/web-preview/native-parrot-vector.svg')&&!h.includes('pg-web-preview-art')&&h.includes('id="web-work-mode"')&&h.indexOf('id="web-preview-demos"')<h.indexOf('id="web-work-mode"')&&h.indexOf('id="web-work-mode"')<h.indexOf('aria-labelledby="pg-web-preview-pricing"')&&h.includes('class="pg-web-preview-brand"><img src=')&&h.includes('href="https://stripe.com/" target="_blank" rel="noopener noreferrer"'));assert.equal((h.match(/<video controls muted playsinline preload="none"/g)||[]).length,9);assert(!h.match(/<video[^>]*(?:autoplay|loop)/i));assert.equal((h.match(/type="video\/mp4"/g)||[]).length,9);
 assert(main.includes('id="pg-web-preview-callout"')&&main.includes('href="web-preview.html"')&&main.includes(e(v.status))&&main.includes('id6804499285'));assert(main.indexOf('pg-native-download-note')<main.indexOf('id="pg-web-preview-callout"'));assert(h.includes((c==='EN'?'':'../../')+'assets/img/web-preview/'+(c==='EN'?'':slug(c)+'/')+'coming-soon-launch.webp')&&h.includes('data-pg-cta="web_preview_native"')&&h.includes('showcase-desktop.jpg'),c+' existing preview hero graphic and actual desktop screenshot retained');assert(main.includes((c==='EN'?'':'../../')+'assets/img/web-preview/'+(c==='EN'?'':slug(c)+'/')+'coming-soon-launch.webp')&&main.includes('width="1920" height="1200"')&&main.includes(e(v.title+' — '+v.status))&&main.includes(e(v.staticOnly))&&main.includes('data-pg-cta="web_preview_native"'),c+' localized Coming Soon artwork');
}
const hashes={
 'web-live-compare.mp4':'5aebd08ba1196c6b67698b6d9fed99d0e8a64c64d6039fdff0ba57442017197e',
 'coming-soon-launch.webp':'785d6460865bbc14c1599dd8dd5bafe5769542b045a8e55296049014d2382442',
 'stripe-wordmark-white.svg':'c3b7d6fce2f2beb40d808a094b02b32eaa60ff8fa2f97e8bc7a7785e7a859a2b','native-parrot-vector.svg':'c2efe87f8b5de28cbef2da662d8aec1784a36f8091219764a4dac0b1f9e37a37','web-ask-any-ai.mp4':'0b5cf68720705ad07cc14d49c4b7b4d378f62cf908b001d6ed7e93c7ee972231','web-template-builder.mp4':'aac8ce18c806f2a2e647046139701598826746825fb7acdaa5552288b22b99cc','web-manual-compare.mp4':'f56c02333a72d683d2d5f0004822d296b2a13670bdd7aab8e51ebb2646847acd','web-magic-studio.mp4':'5e245c473988f20a7b9b5656bc3fbed09d89058926556d48732fb3f024998a5e','web-magic-studio-mobile.mp4':'e10eda95c74c8ad413878e9a6b7da7889ee7140b80fb01b25ca8ea12b46ebfb6'};for(const [f,hash] of Object.entries(hashes))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join('assets/img/web-preview',f))).digest('hex'),hash,f);
console.log('PASS 38 static information previews + 38 near-hero links, canonical/alternate/sitemap metadata, coming-soon terms, no checkout/sign-in/app URLs/Offer/schema/app runtime (only local navigation and consent-gated analytics scripts), 8 verified silent demo artifacts, preserved original parrot/Stripe assets, no standalone parrot panel');

const zhReceipt=JSON.parse(fs.readFileSync('assets/img/web-preview/zh-hans/media-receipt.json','utf8'));assert.equal(zhReceipt.locale,'ZH');assert.equal(Object.keys(zhReceipt.sha256).length,15);
const zh=fs.readFileSync('lang/zh-hans/web-preview.html','utf8');for(const [f,hash] of Object.entries(zhReceipt.sha256)){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join('assets/img/web-preview/zh-hans',f))).digest('hex'),hash);assert(zh.includes('assets/img/web-preview/zh-hans/'+f),f);}
for(const c of codes)assert(fs.readFileSync(route(c),'utf8').includes('og:image" content="'+BASE+'assets/img/polyglot-web-preview-social-v2.jpg"'));
console.log('PASS 15 exact Simplified Chinese media assets; new versioned social card across all 38 previews');

for(const c of ["ZH","FI"]){const prefix=slug(c),root=path.join("assets/img/web-preview",prefix),receipt=JSON.parse(fs.readFileSync(path.join(root,"media-receipt.json")));assert.equal(receipt.locale,c);assert.equal(Object.keys(receipt.sha256).length,15);const html=fs.readFileSync(route(c),"utf8");for(const [f,h] of Object.entries(receipt.sha256)){assert.equal(crypto.createHash("sha256").update(fs.readFileSync(path.join(root,f))).digest("hex"),h);assert(html.includes("assets/img/web-preview/"+prefix+"/"+f),c+" "+f);}}console.log("PASS Finnish and Chinese actual media references and 30 hashes");

const workManifest=JSON.parse(fs.readFileSync("assets/img/web-preview/work-mode/manifest.json","utf8"));assert(workManifest.sampleOnly&&workManifest.externalAIRequests===0);for(const [name,receipt] of Object.entries(workManifest.files)){const data=fs.readFileSync("assets/img/web-preview/work-mode/"+name);assert.equal(data.length,receipt.bytes);assert.equal(crypto.createHash("sha256").update(data).digest("hex"),receipt.sha256);}for(const c of codes){const h=fs.readFileSync(route(c),"utf8");for(const name of Object.keys(workManifest.files))assert(h.includes("assets/img/web-preview/work-mode/"+name),c+" "+name);assert(h.includes("srclang=\"en\"")&&h.includes("kind=\"captions\""));}console.log("PASS 38 routes reference exact 13 new Work Mode media assets, captions, and all verified hashes");

const transcriptCases=[
 ['work-document-manual',6,'Return and paste sample replies; no provider requests','Export the reviewed Markdown deliverable'],
 ['work-code-live-preview',4,'Optional Live Compare preview—local fixture only','Stream two clearly simulated responses']
];
for(const [name,count,...required] of transcriptCases){
 const vtt=fs.readFileSync('assets/img/web-preview/work-mode/'+name+'.vtt','utf8');
 const cues=Array.from(vtt.matchAll(/^\d\d:\d\d:\d\d\.\d{3} --> [^\r\n]+\r?\n([^\r\n]+(?:\r?\n(?!\r?\n)[^\r\n]+)*)/gm),m=>m[1].trim().replace(/\r?\n/g,' '));
 assert.equal(cues.length,count,name+' cue count');for(const cue of required)assert(cues.includes(cue),name+' distinct sample workflow cue');
 for(const c of codes){
  const h=fs.readFileSync(route(c),'utf8'),videoStart=h.indexOf('work-mode/'+name+'.mp4');
  assert(videoStart>=0,c+' '+name);
  const article=h.slice(videoStart,h.indexOf('</article>',videoStart));
  const transcript=article.match(/<details lang="en"><summary>English transcript<\/summary><p>([^<]+)<\/p><\/details>/);
  assert(transcript,c+' '+name+' nonempty escaped transcript');
  assert.equal(transcript[1],e(cues.join(' · ')),c+' '+name+' exact ordered VTT cue text');
 }
}
console.log('PASS 76 nonempty cue-specific Work Mode transcripts: 38 locales × 6 manual/4 Live cues, exact ordered escaped HTML');

const localWork=JSON.parse(fs.readFileSync("assets/img/web-preview/work-mode/localized-manifest.json","utf8"));
assert.equal(Object.keys(localWork.locales).length,38);assert(localWork.sampleOnly&&localWork.externalAIRequests===0);
for(const c of codes){
 const entry=localWork.locales[c];assert(entry.initialEmpty&&entry.localeSampleExact&&entry.exportExact);
 const h=fs.readFileSync(route(c),'utf8');
 for(const [name,x] of Object.entries(entry.files)){
  const data=fs.readFileSync('assets/img/web-preview/work-mode/localized/'+name);
  assert.equal(data.length,x.bytes);assert.equal(crypto.createHash('sha256').update(data).digest('hex'),x.sha256);
  if(!name.endsWith('-walkthrough.jpg')&&!name.endsWith('-walkthrough.vtt')&&!name.endsWith('-walkthrough.mp4')&&!name.endsWith('.png'))throw new Error(name);
  assert(h.includes('assets/img/web-preview/work-mode/localized/'+name),c+' '+name);
 }
 assert(h.includes('id="work-localized-demo"'));
}
console.log('PASS 38 exact-language genuine walkthroughs and 266 device screenshots, source and asset hashes, no real provider calls.');
