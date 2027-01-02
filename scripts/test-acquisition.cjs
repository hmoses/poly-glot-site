'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {verified,verifiedBaseline,selectPublic}=require('../assets/js/release-display.js'),labels=require('../assets/js/acquisition-copy.js');
const now=Date.parse('2026-12-24T12:00:00Z'),ts=new Date(now).toISOString(),baseline={appStoreId:'6804499285',source:'Apple App Store Connect READY_FOR_SALE (verified per platform)',lastPublicReleaseSync:ts,ios:{version:'1.1.22',latestBuild:'1211'},macos:{version:'3.15',latestBuild:'1105'}};
const snap={schema:1,source:'app_store_connect',checked_at:ts,platforms:{ios:{public:{version:'1.1.24',build:1230,state:'READY_FOR_DISTRIBUTION'},pending:{version:'1.1.25',build:1235,state:'IN_REVIEW'}},macos:{public:{version:'3.18',build:1225,state:'READY_FOR_SALE'}}}};
assert.equal(verified(snap,baseline,now).ios.build,1230);assert.equal(verified(snap,baseline,now).macos.version,'3.18');
assert.deepEqual(verified({...snap,checked_at:'2026-10-01T00:00:00Z'},baseline,now),{});
assert.deepEqual(verified({...snap,source:'evidence_only'},baseline,now),{});
assert.deepEqual(verified({...snap,checked_at:'2027-01-01T00:00:00Z'},baseline,now),{});
assert(!verified({...snap,platforms:{ios:{public:{version:'1.1.8',build:999,state:'READY_FOR_SALE'}}}},baseline,now).ios);
assert(!verified({...snap,platforms:{ios:{public:{version:'1.1.25',build:1235,state:'IN_REVIEW'}}}},baseline,now).ios);
// Keep this fixture independent of the constantly changing real release file.
const newer={...baseline,ios:{version:'1.1.23',latestBuild:'1232'}};
assert(!verified(snap,newer,now).ios);
assert.equal(selectPublic(snap,newer,now).ios.build,1232);
assert.equal(selectPublic(snap,baseline,now).ios.build,1230);
assert.equal(selectPublic(null,newer,now).ios.version,'1.1.23');
assert.deepEqual(verifiedBaseline({...newer,lastPublicReleaseSync:'2026-10-01T00:00:00Z'},now),{});
assert.deepEqual(verifiedBaseline({...newer,source:'unverified'},now),{});
assert.deepEqual(selectPublic(null,{...newer,lastPublicReleaseSync:'2027-01-01T00:00:00Z'},now),{});
const home=fs.readFileSync('index.html','utf8'),sitemap=fs.readFileSync('sitemap.xml','utf8');
assert(!home.includes('pg-first-paint-pending'));assert(!home.includes('Available Now · iOS 1.1.11'));
assert(home.indexOf('id="hero"')<home.indexOf('id="pg-actual-site-demo"'));assert(home.indexOf('id="workspace-subscription"')<home.indexOf('id="pg-actual-site-demo"'));assert(home.indexOf('id="pg-actual-site-demo"')<home.indexOf('id="value"'));assert(home.indexOf('id="value"')<home.indexOf('id="pricing"'));assert(home.indexOf('id="pricing"')<home.indexOf('id="faq"'));
assert(home.includes('data-pg-cta="hero"')&&home.includes('data-pg-cta="sticky"'));
assert(home.includes('hero-primary-download')&&home.includes('assets/css/acquisition.css'));
assert.equal((home.match(/rel="alternate" hreflang=/g)||[]).length,39);
const locales=Object.keys(labels).filter(x=>x!=='EN');
assert.equal(locales.length,37);
const base='https://poly-glot.ai/';
for(const code of locales){
 const slug=({ZH:'zh-hans',ZH_TW:'zh-hant'}[code]||code.toLowerCase());
 const file=path.join('lang',slug,'index.html'),html=fs.readFileSync(file,'utf8'),url=base+'lang/'+slug+'/';
 assert(html.includes('rel="canonical" href="'+url+'"'),code);
 assert(sitemap.includes('<loc>'+url+'</loc>'),code);
 assert.equal((html.match(/rel="alternate" hreflang=/g)||[]).length,39,code);
 assert(html.includes('iphone-'+code+'-hero.webp'),code);
 assert(html.includes(labels[code][0].replace(/&/g,'&amp;')),code);
 assert(html.includes('data-pg-cta="localized_hero"'),code);
 assert(html.includes('?lang='+code+'#demo'),code);
 assert(!html.includes('http-equiv="refresh"'),code);
 if(['AR','HE'].includes(code))assert(html.includes('dir="rtl"'),code);
}
const credit='<p class="pg-developer-credit" lang="en" dir="ltr" data-no-translate>Developed by Harold Moses II</p>';
for(const filename of ['index.html','web-preview.html',...locales.flatMap(code=>{const slug=({ZH:'zh-hans',ZH_TW:'zh-hant'}[code]||code.toLowerCase());return ['lang/'+slug+'/index.html','lang/'+slug+'/web-preview.html']})]){
 const html=fs.readFileSync(filename,'utf8'),footer=html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/);
 assert(footer&&footer[0].includes(credit),filename+' visible attribution');
 assert.equal(html.split(credit).length-1,1,filename+' exactly once');
}
const campaigns=JSON.parse(fs.readFileSync('store-campaigns.json','utf8'));
assert.equal(campaigns.appStoreId,'6804499285');
const official='https://apps.apple.com/app/apple-store/id6804499285?pt=128126578&ct=pg-product-site&mt=8';
const encoded=official.replaceAll('&','&amp;');
assert.equal(campaigns.defaultCampaignUrl,official);
assert.equal(campaigns.providerToken,'128126578');assert.equal(campaigns.campaigns.home,'pg-product-site');
for(const filename of ['index.html','compare-ai-tools.html','connect.html','mcp-integrations.html','multilingual-ai-workspace.html','privacy-and-pricing.html','prompt-templates.html','support.html',...locales.map(c=>'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[c]||c.toLowerCase())+'/index.html')]){
 const html=fs.readFileSync(filename,'utf8');
 const anchors=html.match(/<a\b[^>]*href="https:\/\/apps\.apple\.com\/[^"]*id6804499285[^"]*"[^>]*>/g)||[];
 assert(anchors.length,filename);
 for(const a of anchors) if(!a.includes('data-pg-release=')&&!a.includes('data-app-store-target="mac"')&&!a.includes('ppid=')) assert(a.includes('href="'+encoded+'"'),filename+' '+a);
}
assert(fs.readFileSync('assets/js/discovery-analytics.js','utf8').includes(official));
for(const page of Object.values(campaigns.approvedProductPages))assert(page.approved===true&&/^[a-f0-9-]{36}$/i.test(page.id));
assert.equal((home.match(/gtag\('event','app_store_click'/g)||[]).length,0);
console.log('PASS: release evidence/freshness, mobile CTA and content order, 38 locale URLs, reciprocal hreflang/sitemap, RTL, safe App Store routing.');
