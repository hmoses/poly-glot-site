'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ROOT=path.resolve(__dirname,'..');
const work=require('../assets/js/work-mode-docs.js'),guide=require('../assets/js/expanded-work-guide.json');
const preview=require('../assets/js/web-preview-copy.js'),cues=require('../assets/js/work-coming-soon-cues.json'),expanded=require('../assets/js/expanded-work-preview.json'),names=require('../assets/js/ai-work-names.json'),walk=require('../assets/js/work-walkthrough-preview.json'),premium=require('../assets/js/premium-copy.json'),live=require('../assets/img/live-iphone/manifest.json');
const active=require('../assets/js/work-active-status.json');
const icons=['🎯','📎','🤖','⚖️','✏️','📤'];
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase()),lang=l=>({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[l]||l.toLowerCase());
const manifestPath=path.join(ROOT,'assets/img/web-preview/expanded-work/localized/manifest.json');
function data(){const m=JSON.parse(fs.readFileSync(manifestPath,'utf8'));assert(m.complete===true&&m.sampleOnly&&m.externalAIRequests===0&&Object.keys(m.locales).length===38);
 const rows={};
 for(const l of Object.keys(guide)){const v=m.locales[l];assert(v&&v.video&&v.poster&&v.locale===l&&v.files,'missing actual localized demo '+l);
  let description=Array.from(new Intl.Segmenter(lang(l),{granularity:'sentence'}).segment(work.copy[l][1])).slice(0,['ZH','ZH_TW'].includes(l)?1:2).map(x=>x.segment).join('').trim();
  if(l==='TH')description='ถาม AI เพื่อรับคำตอบ งานด้วย AI ช่วยให้คุณสร้างผลงานที่พร้อมส่งมอบ';
  assert(cues[l]?.labels?.length===6&&cues[l].provider&&expanded[l][1][3]);
  rows[l]={availableBadge:preview[l].availableBadge,title:active[l].title,menu:names[l].work,description,cues:cues[l].labels,details:[walk[l].steps[0],walk[l].steps[1],walk[l].steps[2],preview[l].compare+" · "+preview[l].liveCompare,walk[l].review,walk[l].steps[5]],provider:cues[l].provider,availability:work.copy[l][2],cost:expanded[l][1][3],help:guide[l].heading,note:v.note||preview[l].screens,video:l+'/'+v.video,poster:l+'/'+v.poster,caption:v.caption||guide[l].heading,mobile:preview[l].mobile,previous:guide[l].previous,next:guide[l].next,replay:premium[l][1],stop:live.locales[l].labels.stop,frames:v.frames.flatMap((f,i)=>[({src:l+'/'+f.mobile,caption:guide[l].steps[i]}),...(f.mobileContinuation?[{src:l+'/'+f.mobileContinuation,caption:guide[l].steps[i]}]:[])]),route:l==='EN'?'web-preview.html':'lang/'+slug(l)+'/web-preview.html'};
 }
 return rows;
}
function section(l,relative='',rows=data()){const row=rows[l],p=relative+'assets/img/web-preview/expanded-work/localized/',localLink=l==='EN'?'web-preview.html#expanded-work-preview':'web-preview.html#expanded-work-preview';
 return '<section id="pg-ai-work-coming-soon" class="pg-ai-work-coming-soon" data-no-translate aria-labelledby="pg-ai-work-coming-soon-title" data-work-coming-locale="'+l+'" data-work-coming-base="'+p+'"><div><span class="pg-available-badge" data-work-coming-copy="availableBadge">'+e(row.availableBadge)+'</span><h2 id="pg-ai-work-coming-soon-title"><span aria-hidden="true">🧰 </span><span data-work-coming-copy="title">'+e(row.title)+'</span></h2><p data-work-coming-copy="description">'+e(row.description)+'</p><ol class="pg-work-coming-cues">'+row.cues.map((label,i)=>'<li><span aria-hidden="true">'+icons[i]+'</span><div><strong data-work-coming-cue="'+i+'">'+e(label)+'</strong><small data-work-coming-detail="'+i+'">'+e(row.details[i])+'</small></div></li>').join('')+'</ol><ul class="pg-work-coming-notices"><li data-work-coming-copy="provider">'+e(row.provider)+'</li><li data-work-coming-copy="availability">'+e(row.availability)+'</li><li data-work-coming-copy="cost">'+e(row.cost)+'</li></ul><p class="pg-web-preview-note" data-work-coming-copy="note">'+e(row.note)+'</p><a class="pg-web-preview-link" data-work-coming-link href="'+localLink+'"><span aria-hidden="true">▶ </span><span data-work-coming-copy="help">'+e(row.help)+'</span></a></div><figure><div class="pg-work-desktop-video"><video data-work-coming-video controls muted playsinline preload="none" width="1920" height="1080" poster="'+p+e(row.poster)+'" aria-label="'+e(row.title+' · '+row.help)+'"><source src="'+p+e(row.video)+'" type="video/mp4"></video></div><div class="pg-work-phone-player" data-work-coming-phone><p class="pg-work-phone-label" data-work-coming-copy="mobile">'+e(row.mobile)+'</p><div class="pg-live-iphone-hardware"><div class="pg-live-iphone-screen"><img data-work-coming-frame src="'+p+e(row.frames[0].src)+'" width="780" height="1688" loading="lazy" decoding="async" alt="'+e(row.frames[0].caption)+'"></div></div><p data-work-coming-stage aria-live="polite">'+e(row.frames[0].caption)+'</p><div class="pg-work-phone-controls"><button type="button" data-work-coming-prev disabled>'+e(row.previous)+'</button><span data-work-coming-counter>1 / '+row.frames.length+'</span><button type="button" data-work-coming-next>'+e(row.next)+'</button><button type="button" class="pg-demo-replay" data-work-coming-replay>'+e(row.replay)+'</button></div><progress data-work-coming-progress max="'+row.frames.length+'" value="1" aria-label="'+e(row.help)+'"></progress></div><figcaption data-work-coming-copy="caption">'+e(row.caption)+'</figcaption></figure></section>';
}
function generate(){const rows=data(),p=path.join(ROOT,'index.html');let h=fs.readFileSync(p,'utf8');
 h=h.replace(/\s*<!-- PG_WORK_COMING_SOON_START -->[\s\S]*?<!-- PG_WORK_COMING_SOON_END -->/,'').replace(/<script defer src="assets\/js\/work-coming-soon\.js[^"]*"><\/script>/,'');
 const marker='<!-- PG_WEB_PREVIEW_END -->';assert.equal(h.split(marker).length,2);
 h=h.replace(/web-preview\.css\?v=[a-z0-9-]+/gi,'web-preview.css?v=20261230-save-later');
 // Remove the duplicate long AI Work block immediately before the established demo heading.
 h=h.replace(/(<section class="section demo-section" id="demo">)<div class="container" data-pg-work data-no-translate[^>]*><h3 data-pg-work-copy="0">[^<]*<\/h3><p data-pg-work-copy="1"><\/p><p data-pg-work-copy="2"><\/p><\/div>/,'$1');
 // Existing navigation menu, shared by mobile and desktop.
 if(!h.includes('data-work-coming-nav'))h=h.replace('<li><a href="#pg-compare-guide"','<li><a href="#pg-ai-work-coming-soon" data-work-coming-nav data-no-translate>'+e(rows.EN.menu)+'</a></li><li><a href="#pg-compare-guide"',1);
 h=h.replace(marker,marker+'\n<!-- PG_WORK_COMING_SOON_START -->\n'+section('EN','',rows)+'\n<!-- PG_WORK_COMING_SOON_END -->');
 h=h.replace('</body>','<script defer src="assets/js/work-coming-soon.js?v=20261230-live-available"></script></body>');fs.writeFileSync(p,h);
 for(const l of Object.keys(rows).filter(c=>c!=='EN')){const p=path.join(ROOT,'lang',slug(l),'index.html');let h=fs.readFileSync(p,'utf8');
  h=h.replace(/\s*<!-- PG_WORK_COMING_SOON_START -->[\s\S]*?<!-- PG_WORK_COMING_SOON_END -->/,'');
  h=h.replace(/web-preview\.css\?v=[a-z0-9-]+/gi,'web-preview.css?v=20261230-save-later');
  const start=h.indexOf('<section id="pg-web-preview-callout"');assert(start>=0,l);const end=h.indexOf('</section>',start)+10;assert(end>start,l);h=h.slice(0,end)+'\n<!-- PG_WORK_COMING_SOON_START -->\n'+section(l,'../../',rows)+'\n<!-- PG_WORK_COMING_SOON_END -->'+h.slice(end);h=h.replace(/<nav class="pg-work-locale-nav"[^>]*>[\s\S]*?<\/nav>/,'').replace(/<script defer src="\.\.\/\.\.\/assets\/js\/work-coming-soon\.js[^"]*"><\/script>/,'');
  h=h.replace(/(<a class="pg-locale-brand"[^>]*>[\s\S]*?<\/a>)/,'$1<nav class="pg-work-locale-nav" aria-label="'+e(rows[l].menu)+'"><a href="#pg-ai-work-coming-soon" data-work-coming-nav>'+e(rows[l].menu)+'</a> <a href="#pg-web-preview-callout">'+e(preview[l].cta)+'</a></nav>');
  h=h.replace('</body>','<script defer src="../../assets/js/work-coming-soon.js?v=20261230-live-available"></script></body>');fs.writeFileSync(p,h);
 }
 const runtime='(function(){\'use strict\';const rows='+JSON.stringify(rows)+';'+fs.readFileSync(path.join(ROOT,'scripts/work-coming-soon-runtime.js'),'utf8')+'})();\n';
 fs.writeFileSync(path.join(ROOT,'assets/js/work-coming-soon.js'),runtime);
}
module.exports={generate,section,data};if(require.main===module)generate();
