'use strict';
/* Build static, crawlable language landing pages from the approved compact copy.
   These are real HTML pages, not JavaScript redirects or English duplicates. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,s)=>{const dst=path.join(root,p);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,s);};
const labels=require('../assets/js/acquisition-copy.js');
const webLabels=require('../assets/js/web-workspace-copy.js');
const webLaunch=require('../web-workspace-launch.json');
const premium=require('../assets/js/premium-copy.json');
const story=require('../assets/js/story-copy.json');
const source=read('assets/js/i18n.js');
const ctx={document:{},window:{},console};
vm.runInNewContext(source.slice(0,source.indexOf('// ===== CSS ====='))+'this.EXPORT={LANGS,T,gt};}).call(this);',ctx);
const {LANGS}=ctx.EXPORT;
const w={addEventListener:()=>{}};
vm.runInNewContext(read('assets/js/compact-marketing-copy.js'),{window:w,document:{readyState:'loading',addEventListener(){}}});
const compact=w.PGCompactCopy;
const policy=JSON.parse(read('assets/js/subscription-funnel-locales-2026.js').match(/^const policy=(\{.*\});$/m)[1]);
const release=JSON.parse(read('assets/img/current-ui/preview-release.json'));
const BASE='https://hmoses.github.io/poly-glot-site/';
const tag=c=>({ZH:'zh-Hans',ZH_TW:'zh-Hant',NO:'no'}[c]||c.toLowerCase());
const slug=c=>tag(c).toLowerCase();
const href=c=>c==='EN'?BASE:BASE+'lang/'+slug(c)+'/';
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
assert.equal(Object.keys(webLabels).length,38);assert(['draft','live'].includes(webLaunch.status));
if(webLaunch.status==='live'){const url=new URL(webLaunch.publicUrl);assert(url.protocol==='https:'&&!url.username&&!url.password&&!url.hash&&!/^(localhost|127\.|\[|.*\.local$)/i.test(url.hostname));}else assert.equal(webLaunch.publicUrl,null);
const webSection=(code,root='')=>{const w=webLabels[code];assert(w?.length===4);const label=webLaunch.status==='live'?3:2;
 return `<section class="pg-web-workspace" id="pg-web-workspace" data-no-translate aria-labelledby="pg-web-workspace-heading" style="max-width:850px;margin:24px auto;padding:clamp(16px,4vw,28px);box-sizing:border-box;border:1px solid #70b4e0;border-radius:16px;background:#141c2b;color:#edf6ff;text-align:start;overflow-wrap:anywhere"><h2 id="pg-web-workspace-heading" style="color:#e7f6ff;margin:0 0 10px" data-pg-web-copy="0">${e(w[0])}</h2><p dir="ltr" style="font-weight:700;color:#a8dfff;margin:0 0 10px">Windows · Linux · Chromebook</p><p data-pg-web-copy="1" style="margin:0 0 16px">${e(w[1])}</p>${webLaunch.status==='live'?`<a class="pg-locale-download" href="${e(webLaunch.publicUrl)}" data-pg-cta="web_workspace" data-pg-web-copy="3">${e(w[label])}</a>`:`<strong data-pg-web-copy="2" style="display:inline-block;color:#b4e6ff;border:1px solid #70b4e0;border-radius:8px;padding:10px 14px">${e(w[label])}</strong>`}</section>`;};
const alternates=LANGS.map(({code})=>'<link rel="alternate" hreflang="'+tag(code)+'" href="'+href(code)+'">').join('\n')+'\n<link rel="alternate" hreflang="x-default" href="'+BASE+'">';
assert.equal(LANGS.length,38);
for(const {code} of LANGS){assert(labels[code]?.length===5&&compact[code]?.length===10&&policy[code]?.length>=4&&premium[code]?.length===6&&story[code]?.length===9,code);if(code!=='EN')assert.notEqual(compact[code][0],compact.EN[0],code);}
const dir=(code,relative)=>'<div class="pg-locale-list">'+LANGS.map(l=>'<a lang="'+tag(l.code)+'" hreflang="'+tag(l.code)+'" href="'+(l.code==='EN'?relative:relative+'lang/'+slug(l.code)+'/')+'">'+e(tag(l.code).toUpperCase())+'</a>').join('')+'</div>';
const homeLinks='<details class="pg-locale-directory"><summary data-pg-acquisition="4" data-no-translate>Languages</summary>'+dir('EN','./')+'</details>';
function insert(s,start,end,content){const rx=new RegExp('<!-- '+start+' -->[\\s\\S]*?<!-- '+end+' -->');assert(rx.test(s),start);return s.replace(rx,'<!-- '+start+' -->\n'+content+'\n<!-- '+end+' -->');}
let home=read('index.html');home=insert(home,'PG_HREFLANG_START','PG_HREFLANG_END',alternates);home=insert(home,'PG_LOCALE_DIRECTORY_START','PG_LOCALE_DIRECTORY_END',homeLinks);home=insert(home,'PG_WEB_WORKSPACE_START','PG_WEB_WORKSPACE_END',webSection('EN'));write('index.html',home);
for(const {code} of LANGS){if(code==='EN')continue;
 const v=story[code],l=labels[code],c=compact[code],p=policy[code],rtl=['AR','HE'].includes(code),lang=tag(code),url=href(code);
 const desc=v[1]+' '+c[1],back='../../?lang='+code,store='https://apps.apple.com/app/apple-store/id6804499285?pt=128126578&ct=pg-product-site&mt=8';
 const title='Poly-Glot AI Workspace — '+v[0];
 const html=`<!doctype html>
<html lang="${lang}" dir="${rtl?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)}</title><meta name="description" content="${e(desc)}"><meta name="robots" content="index,follow"><link rel="canonical" href="${url}">
${alternates}
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${BASE}assets/img/polyglot-linkedin-mcp-parrot-2026-v8.jpg"><meta property="og:site_name" content="Poly-Glot AI Workspace"><meta property="og:image:secure_url" content="${BASE}assets/img/polyglot-linkedin-mcp-parrot-2026-v8.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(title)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${BASE}assets/img/polyglot-linkedin-mcp-parrot-2026-v8.jpg"><meta name="twitter:image:alt" content="${e(title)}"><meta name="apple-itunes-app" content="app-id=6804499285"><meta name="pg-intent" content="multilingual"><meta name="pg-site-root" content="../../">
<link rel="icon" href="../../assets/img/icon-128.png"><link rel="stylesheet" href="../../assets/css/acquisition.css?v=20261224"><link rel="stylesheet" href="../../assets/css/premium-redesign.css?v=20261224"><link rel="stylesheet" href="../../assets/css/story-conversion.css?v=20261224">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"WebPage",name:title,description:desc,url,inLanguage:lang,isPartOf:{"@type":"WebSite",name:"Poly-Glot AI Workspace",url:BASE}}).replace(/</g,'\\u003c')}</script></head>
<body class="pg-locale-page"><main><a class="pg-locale-brand" href="${back}"><img width="48" height="48" alt="" src="../../assets/img/icon-128.png">Poly-Glot AI Workspace</a>
<div class="pg-locale-hero"><div><h1>${e(v[0])}</h1><p>${e(v[1])}</p>${v[0]!==l[0]?'<p class="pg-locale-proof">'+e(l[0])+'</p>':''}
<a class="pg-locale-download" data-app-store-auto="true" data-pg-cta="localized_hero" href="${e(store)}">${e(l[1])}</a>
<p class="pg-native-download-note"><a href="https://apps.apple.com/app/apple-store/id6804499285?pt=128126578&amp;ct=pg-product-site&amp;mt=8" data-app-store-auto="true" data-pg-cta="native_download_note">${e(l[1])}</a> · <span dir="ltr">iPhone · iPad · macOS</span></p>
<p class="pg-locale-trial">${e(p[0]+' '+p[1]+' '+p[2])}</p><p class="pg-locale-note">${e(c[1])}</p>
<a href="${back}#demo">${e(l[3])}</a> · iPhone · iPad · Mac</div>
<figure><a href="${back}#demo"><img src="../../assets/img/current-ui/iphone-${code}-hero.webp" width="430" height="932" alt="${e(l[3])}" decoding="async" fetchpriority="high"></a><figcaption>${e(l[3])} · iOS ${e(release.ios.version)}</figcaption></figure></div>
${webSection(code)}
<section class="pg-locale-story"><h2>${e(v[2])}</h2><p>${e(v[3])}</p><h3>${e(l[2])}</h3><ul>${c.slice(2,5).map(v=>'<li>'+e(v)+'</li>').join('')}</ul></section>
<section class="pg-locale-story"><h2>${e(v[4])}</h2><p>${e(v[5])}</p><a href="${back}#pricing">${e(ctx.EXPORT.gt("navPrice1",code))}</a></section><section class="pg-premium-faq"><h2>${e(premium[code][5])}</h2><details><summary>${e(v[6])}</summary><p>${e(v[3])}</p></details><details><summary>${e(v[7])}</summary><p>${e(c[2])}</p><p>${e(c[3])}</p><p>${e(c[4])}</p></details><details><summary>${e(premium[code][2])}</summary><p>${e(c[4])}</p><a href="${back}#apps">Live Compare</a></details><details><summary>${e(premium[code][3])}</summary><p>${e(c[2])}</p><p>${e(c[3])}</p><p>${e(c[1])}</p></details><details><summary>${e(premium[code][4])}</summary><p>${e(p.slice(0,4).join(" "))}</p><a href="${back}#pricing">${e(l[1])}</a></details></section><footer><a href="${back}">Poly-Glot AI Workspace</a> · <a href="${back}#pricing">${e(ctx.EXPORT.gt('navPrice1',code)===ctx.EXPORT.gt('navPrice1','EN')?'App Store':ctx.EXPORT.gt('navPrice1',code))}</a>
<h2>${e(l[4])}</h2>${dir(code,'../../')}</footer></main>
<script defer src="../../assets/js/discovery-analytics.js?v=20261225-campaign"></script></body></html>`;
 write('lang/'+slug(code)+'/index.html',html);
}
const sitemap=read('sitemap.xml').replace(/\s*<!-- PG_LOCALES_START -->[\s\S]*?<!-- PG_LOCALES_END -->/,'').replace('</urlset>','\n  <!-- PG_LOCALES_START -->\n'+LANGS.filter(l=>l.code!=='EN').map(({code})=>'  <url><loc>'+href(code)+'</loc><changefreq>weekly</changefreq></url>').join('\n')+'\n  <!-- PG_LOCALES_END -->\n</urlset>');
write('sitemap.xml',sitemap);
console.log('Generated '+(LANGS.length-1)+' localized HTML landing pages and reciprocal alternate-language links.');
