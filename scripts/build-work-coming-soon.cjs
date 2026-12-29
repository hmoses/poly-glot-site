'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ROOT=path.resolve(__dirname,'..');
const work=require('../assets/js/work-mode-docs.js'),guide=require('../assets/js/expanded-work-guide.json');
const preview=require('../assets/js/web-preview-copy.js'),cues=require('../assets/js/work-coming-soon-cues.json'),expanded=require('../assets/js/expanded-work-preview.json');
const icons=['🎯','📎','🤖','⚖️','✏️','📤'];
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase()),lang=l=>({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[l]||l.toLowerCase());
const manifestPath=path.join(ROOT,'assets/img/web-preview/expanded-work/localized/manifest.json');
function data(){const m=JSON.parse(fs.readFileSync(manifestPath,'utf8'));assert(m.complete===true&&m.sampleOnly&&m.externalAIRequests===0&&Object.keys(m.locales).length===38);
 const rows={};
 for(const l of Object.keys(guide)){const v=m.locales[l];assert(v&&v.video&&v.poster&&v.locale===l&&v.files,'missing actual localized demo '+l);
  const description=Array.from(new Intl.Segmenter(lang(l),{granularity:'sentence'}).segment(work.copy[l][1])).slice(0,2).map(x=>x.segment).join('').trim();
  assert(cues[l]?.labels?.length===6&&cues[l].provider&&expanded[l][1][3]);
  rows[l]={title:work.copy[l][0],description,cues:cues[l].labels,provider:cues[l].provider,cost:expanded[l][1][3],help:guide[l].heading,note:v.note||preview[l].screens,video:l+'/'+v.video,poster:l+'/'+v.poster,caption:v.caption||guide[l].heading,route:l==='EN'?'web-preview.html':'lang/'+slug(l)+'/web-preview.html'};
 }
 return rows;
}
function section(l,relative='',rows=data()){const row=rows[l],p=relative+'assets/img/web-preview/expanded-work/localized/',localLink=l==='EN'?'web-preview.html#work-interactive-guide':'web-preview.html#work-interactive-guide';
 return '<section id="pg-ai-work-coming-soon" class="pg-ai-work-coming-soon" data-no-translate aria-labelledby="pg-ai-work-coming-soon-title" data-work-coming-locale="'+l+'"><div><h2 id="pg-ai-work-coming-soon-title"><span aria-hidden="true">🧰 </span><span data-work-coming-copy="title">'+e(row.title)+'</span></h2><p data-work-coming-copy="description">'+e(row.description)+'</p><ol class="pg-work-coming-cues">'+row.cues.map((label,i)=>'<li><span aria-hidden="true">'+icons[i]+'</span><span data-work-coming-cue="'+i+'">'+e(label)+'</span></li>').join('')+'</ol><p data-work-coming-copy="provider">'+e(row.provider)+'</p><p class="pg-web-preview-note" data-work-coming-copy="cost">'+e(row.cost)+'</p><p class="pg-web-preview-note" data-work-coming-copy="note">'+e(row.note)+'</p><a class="pg-web-preview-link" data-work-coming-link href="'+localLink+'"><span aria-hidden="true">▶ </span><span data-work-coming-copy="help">'+e(row.help)+'</span></a></div><figure><video data-work-coming-video controls muted playsinline preload="none" width="1920" height="1080" poster="'+p+e(row.poster)+'" aria-label="'+e(row.title+' · '+row.help)+'"><source src="'+p+e(row.video)+'" type="video/mp4"></video><figcaption data-work-coming-copy="caption">'+e(row.caption)+'</figcaption></figure></section>';
}
function generate(){const rows=data(),p=path.join(ROOT,'index.html');let h=fs.readFileSync(p,'utf8');
 h=h.replace(/\s*<!-- PG_WORK_COMING_SOON_START -->[\s\S]*?<!-- PG_WORK_COMING_SOON_END -->/,'').replace(/<script defer src="assets\/js\/work-coming-soon\.js[^"]*"><\/script>/,'');
 const marker='<!-- PG_WEB_PREVIEW_END -->';assert.equal(h.split(marker).length,2);
 h=h.replace(/web-preview\.css\?v=[a-z0-9-]+/gi,'web-preview.css?v=20261229-localized-work');
 h=h.replace(marker,marker+'\n<!-- PG_WORK_COMING_SOON_START -->\n'+section('EN','',rows)+'\n<!-- PG_WORK_COMING_SOON_END -->');
 h=h.replace('</body>','<script defer src="assets/js/work-coming-soon.js?v=20261229-work-cues"></script></body>');fs.writeFileSync(p,h);
 for(const l of Object.keys(rows).filter(c=>c!=='EN')){const p=path.join(ROOT,'lang',slug(l),'index.html');let h=fs.readFileSync(p,'utf8');
  h=h.replace(/\s*<!-- PG_WORK_COMING_SOON_START -->[\s\S]*?<!-- PG_WORK_COMING_SOON_END -->/,'');
  h=h.replace(/web-preview\.css\?v=[a-z0-9-]+/gi,'web-preview.css?v=20261229-localized-work');
  const start=h.indexOf('<section id="pg-web-preview-callout"');assert(start>=0,l);const end=h.indexOf('</section>',start)+10;assert(end>start,l);h=h.slice(0,end)+'\n<!-- PG_WORK_COMING_SOON_START -->\n'+section(l,'../../',rows)+'\n<!-- PG_WORK_COMING_SOON_END -->'+h.slice(end);fs.writeFileSync(p,h);
 }
 const runtime='(function(){\'use strict\';const rows='+JSON.stringify(rows)+';const root=document.getElementById("pg-ai-work-coming-soon");if(!root)return;const base="assets/img/web-preview/expanded-work/localized/";let current="EN";function render(){const c=String(window._pgI18n?.curLang?.()||document.documentElement.lang||"EN").toUpperCase().replace(/-/g,"_").replace("ZH_HANS","ZH").replace("ZH_HANT","ZH_TW"),l=rows[c]?c:"EN",r=rows[l];if(current===l)return;current=l;root.dataset.workComingLocale=l;root.dir=["AR","HE"].includes(l)?"rtl":"ltr";root.querySelectorAll("[data-work-coming-copy]").forEach(e=>{e.textContent=r[e.dataset.workComingCopy]});root.querySelectorAll("[data-work-coming-cue]").forEach(e=>{e.textContent=r.cues[Number(e.dataset.workComingCue)]});root.querySelector("[data-work-coming-link]").href=r.route+"#work-interactive-guide";const v=root.querySelector("[data-work-coming-video]");v.pause();v.poster=base+r.poster;v.querySelector("source").src=base+r.video;v.setAttribute("aria-label",r.title+" · "+r.help);v.load()}window.addEventListener("pg:languagechange",render);window.addEventListener("pageshow",render);render()})();\n';
 fs.writeFileSync(path.join(ROOT,'assets/js/work-coming-soon.js'),runtime);
}
module.exports={generate,section};if(require.main===module)generate();
