'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ROOT=path.resolve(__dirname,'..');
const copy=require('../assets/js/web-preview-copy.js'),work=require('../assets/js/work-mode-docs.js'),walk=require('../assets/js/work-walkthrough-preview.json'),expanded=require('../assets/js/expanded-work-preview.json'),guide=require('../assets/js/expanded-work-guide.json');
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const manifestPath=path.join(ROOT,'assets/img/web-preview/expanded-work/localized/manifest.json');
function localized(){const m=JSON.parse(fs.readFileSync(manifestPath,'utf8'));assert(m.complete===true&&m.sampleOnly===true&&m.externalAIRequests===0&&Object.keys(m.locales).length===38,'all localized source captures required');return m;}
const stepIcons=['🎯','📎','🤖','↗️','⚖️','✏️','🔒','🔁'];
const slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase());
const file=l=>l==='EN'?'web-preview.html':'lang/'+slug(l)+'/web-preview.html';
function render(l,m){
 const r=l==='EN'?'':'../../',base=r+'assets/img/web-preview/expanded-work/localized/'+l+'/',x=expanded[l],g=guide[l],v=m.locales[l],note=v.note,title=work.copy[l][0];
 assert(v.locale===l&&v.frames.length===8&&v.files[v.video]&&v.files[v.poster],l);
 const frame=n=>v.frames.find(f=>f.step===n);
 const step=(n,caption)=>{const f=frame(n);return '<button type="button" data-guide-step data-caption="'+e(caption)+'" data-desktop="'+base+f.desktop+'" data-mobile="'+base+f.mobile+'"'+(f.desktopContinuation?' data-desktop-continuation="'+base+f.desktopContinuation+'"':'')+(f.mobileContinuation?' data-mobile-continuation="'+base+f.mobileContinuation+'"':'')+' aria-label="'+e(n+' · '+caption)+'"'+(n===1?' aria-current="step"':'')+'><span aria-hidden="true" class="pg-guide-step-icon">'+stepIcons[n-1]+'</span><span data-guide-number>'+n+'</span></button>'};
 const guideHTML='<div id="work-interactive-guide" class="pg-expanded-work-guide" data-expanded-work-guide role="region" aria-labelledby="work-interactive-guide-title"><h3 id="work-interactive-guide-title">▶ '+e(g.heading)+'</h3><p class="pg-work-mobile-heading">'+e(copy[l].mobile)+'</p><p class="pg-web-preview-note">'+e(note)+'</p><p data-guide-caption aria-live="polite">'+e(g.steps[0])+'</p><div class="pg-guide-nav"><button type="button" data-guide-prev disabled>◀ '+e(g.previous)+'</button><span data-guide-counter aria-live="polite">1 / 8</span><button data-guide-next type="button" disabled>'+e(g.next)+' ▶</button></div><div class="pg-guide-steps">'+g.steps.map((s,i)=>step(i+1,s)).join('')+'</div><picture data-guide-primary><source media="(max-width: 700px)" srcset="'+base+frame(1).mobile+'"><img alt="'+e(g.steps[0])+'" src="'+base+frame(1).desktop+'" decoding="async"></picture><picture data-guide-continuation hidden><img alt="" decoding="async"></picture></div>';
 const imgs=[[frame(1).desktop,x[0][0]],[frame(6).desktop,x[4][0]],[frame(7).desktop,x[2][0]],[frame(8).desktop,x[3][0]]];
 return '<section id="expanded-work-preview" class="pg-web-preview-box" aria-labelledby="expanded-work-title"><h2 id="expanded-work-title">'+e(title)+'</h2><p class="pg-web-preview-note">'+e(note)+'</p><video controls muted playsinline preload="none" poster="'+base+v.poster+'" width="1920" height="1080" aria-label="'+e(title+' — '+note)+'"><source src="'+base+v.video+'" type="video/mp4"></video>'+guideHTML+'<div class="pg-web-preview-grid">'+imgs.map(([f,t])=>'<figure><img loading="lazy" width="1280" height="720" src="'+base+f+'" alt="'+e(t+' — '+note)+'"><figcaption>'+e(t)+'</figcaption></figure>').join('')+'</div>'+x.map(row=>'<article><h3>'+e(row[0])+'</h3>'+row.slice(1).map(t=>'<p>'+e(t)+'</p>').join('')+'</article>').join('')+'</section>';
}
function generate(){const m=localized();assert.equal(Object.keys(guide).length,38);for(const l of Object.keys(guide)){
 const p=path.join(ROOT,file(l)),r=l==='EN'?'':'../../';let s=fs.readFileSync(p,'utf8');
 const prior=/<section id="expanded-work-preview"[\s\S]*?<\/section>\s*/;
 s=s.replace(prior,'').replace('web-preview-lightbox.js?v=20261228-work-lightbox','web-preview-lightbox.js?v=20261229-work-lightbox');
 s=s.replace(/web-preview\.css\?v=[a-z0-9-]+/gi,'web-preview.css?v=20261229-four-card-work');
 const anchor='<section id="web-work-mode"';assert.equal(s.split(anchor).length,2,l);
 s=s.replace(anchor,render(l,m)+'\n'+anchor);
 const historic='<p id="work-prior-recordings" class="pg-web-preview-note">'+e(guide[l].historical)+'</p>';
 s=s.replace(/<p id="work-prior-recordings"[^>]*>[\s\S]*?<\/p>/,'');
 s=s.replace('<article id="work-localized-demo">',historic+'<article id="work-localized-demo">');
 s=s.replace(/<script defer src="[^"]*expanded-work-guide\.js[^"]*"><\/script>/,'');
 s=s.replace('</body>','<script defer src="'+r+'assets/js/expanded-work-guide.js?v=20261229-four-card-guide"></script></body>');
 fs.writeFileSync(p,s);
}}
module.exports={generate,render};if(require.main===module)generate();
