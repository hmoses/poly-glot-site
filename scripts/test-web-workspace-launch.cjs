'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const labels=require('../assets/js/web-workspace-copy.js'),config=require('../web-workspace-launch.json');
const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
assert.equal(Object.keys(labels).length,38);assert(['draft','live'].includes(config.status));
for(const [code,l] of Object.entries(labels)){
 assert.equal(l.length,14);assert(l.every(x=>x.length>0));assert(/9[.,]99/.test(l[5])&&/79[.,]99/.test(l[5]),code+' exact prices');assert(l[6].includes('Stripe')&&l[7].includes('Apple'),code+' separate web and native terms');
 const p=code==='EN'?'index.html':'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[code]||code.toLowerCase())+'/index.html';const html=fs.readFileSync(p,'utf8');const s=html.match(/<section class="pg-web-workspace"[\s\S]*?<\/section><\/section>/);assert(s,p);
 for(const key of [0,1,4,5,6,7,8,9,10,11,12,13])assert(s[0].includes(e(l[key])),p+' localized '+key);
 assert(s[0].includes('Windows · Android · Linux · Chromebook')&&s[0].includes('assets/img/icon-128.png'),p+' supported devices and original brand icon');
 assert(html.includes('id6804499285')&&html.indexOf('pg-native-download-note')<html.indexOf('class="pg-web-workspace"'),p+' retained top native download');
 if(config.status==='draft'){assert.equal(config.publicUrl,null);assert.equal(config.verifiedLaunch,false);assert.equal(config.verifiedTerms,false);assert.equal(config.verifiedRegion,null);assert(s[0].includes(e(l[2]))&&!s[0].includes('<a ')&&!s[0].includes('href='),p+' draft contains no web launch link');}
 else {assert.equal(config.publicUrl,'https://app.poly-glot.ai/');assert.equal(config.verifiedLaunch,true);assert.equal(config.verifiedTerms,true);assert.equal(config.verifiedRegion,"US");assert(s[0].includes(e(l[3]))&&s[0].includes('href="'+e(config.publicUrl)+'"'),p+' exact verified production URL');}
}
console.log('PASS 38 localized browser sections, Android/Windows/Linux/Chromebook, exact USD price, Stripe trial terms, native downloads separate, draft NO link / live exact verified production URL');
