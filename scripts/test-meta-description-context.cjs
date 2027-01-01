'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {landing,web,length}=require('./meta-description-context.cjs');
const copy=require('../assets/js/web-preview-copy.js'),story=require('../assets/js/story-copy.json'),w={addEventListener(){}};
vm.runInNewContext(fs.readFileSync('assets/js/compact-marketing-copy.js','utf8'),{window:w,document:{readyState:'loading',addEventListener(){}}});
const base='https://hmoses.github.io/poly-glot-site/',slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase()),tag=l=>({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[l]||l.toLowerCase());
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const paths=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const found=new Set(),descSet=new Set();assert(paths.length>=84);
for(const url of paths){assert(url.startsWith(base));const route=url.slice(base.length),file=route.endsWith('/')||!route?route+'index.html':route;
 const h=fs.readFileSync(file,'utf8').split('</head>')[0],descs=[...h.matchAll(/<meta\s+name="description"\s+content="([^"]+)"\s*\/?\s*>/gi)];assert.equal(descs.length,1,file+' unique meta description');const desc=descs[0][1];assert(desc.trim()&&desc.length>=55,file+' contextual description');assert(!descSet.has(desc),file+' duplicate description');descSet.add(desc);
 assert(h.includes('<link rel="canonical" href="'+url+'">'),file+' canonical');
 let code=Object.keys(copy).find(l=>l!=='EN'&&route.startsWith('lang/'+slug(l)+'/'));
 if(route.endsWith('web-preview.html')){code??='EN';assert.equal(desc,esc(web(code,copy[code])),file);assert(desc.includes(esc(copy[code].intro)),file+' feature context');assert(desc.includes(esc(copy[code].status)),file+' trial context');found.add(code+':web');}
 else if(code&&route==='lang/'+slug(code)+'/'){assert.equal(desc,esc(landing(code,story[code],w.PGCompactCopy[code])),file);assert(desc.includes('Pro')&&desc.includes(esc(w.PGCompactCopy[code][1])),file+' native feature and separate AI accounts context');found.add(code+':home');}
 else continue;
 assert(h.includes('<html lang="'+tag(code)+'"'),file+' localized html');
 assert(h.includes('og:description" content="'+desc+'"')&&h.includes('twitter:description" content="'+desc+'"'),file+' social context parity');
}
assert.equal(found.size,75);console.log('PASS '+paths.length+' unique contextual meta descriptions, canonical page routes, all 38 web and 37 localized landing descriptions with locale/social/feature parity');
