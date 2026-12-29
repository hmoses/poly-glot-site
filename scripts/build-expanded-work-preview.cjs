'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ROOT=path.resolve(__dirname,'..');
const copy=require('../assets/js/web-preview-copy.js'),work=require('../assets/js/work-mode-docs.js'),walk=require('../assets/js/work-walkthrough-preview.json'),expanded=require('../assets/js/expanded-work-preview.json'),guide=require('../assets/js/expanded-work-guide.json');
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase());
const file=l=>l==='EN'?'web-preview.html':'lang/'+slug(l)+'/web-preview.html';
function render(l){
 const r=l==='EN'?'':'../../',base=r+'assets/img/web-preview/expanded-work/',x=expanded[l],g=guide[l],note=copy[l].demoNote,title=work.copy[l][0];
 const step=(n,caption)=>{const f=String(n).padStart(2,'0');return '<button type="button" data-guide-step data-caption="'+e(caption)+'" data-desktop="'+base+'guide/desktop-'+f+'.png" data-mobile="'+base+'guide/mobile-'+f+'.png" aria-label="'+e(n+' · '+caption)+'"'+(n===1?' aria-current="step"':'')+'>'+n+'</button>'};
 const guideHTML='<div id="work-interactive-guide" class="pg-expanded-work-guide" data-expanded-work-guide role="region" aria-labelledby="work-interactive-guide-title"><h3 id="work-interactive-guide-title">▶ '+e(g.heading)+'</h3><p class="pg-web-preview-note">'+e(note)+'</p><p data-guide-caption aria-live="polite">'+e(g.steps[0])+'</p><div class="pg-guide-nav"><button type="button" data-guide-prev disabled>◀ '+e(g.previous)+'</button><span data-guide-counter aria-live="polite">1 / 8</span><button data-guide-next type="button" disabled>'+e(g.next)+' ▶</button></div><div class="pg-guide-steps">'+g.steps.map((s,i)=>step(i+1,s)).join('')+'</div><picture><source media="(max-width: 700px)" srcset="'+base+'guide/mobile-01.png"><img alt="'+e(g.steps[0])+'" src="'+base+'guide/desktop-01.png" decoding="async"></picture></div>';
 const imgs=[['01-work-ui.png',x[0][0]],['03-edit-export.png',x[4][0]],['04-encrypted-project.png',x[2][0]],['05-reusable-workflows.png',x[3][0]]];
 return '<section id="expanded-work-preview" class="pg-web-preview-box" aria-labelledby="expanded-work-title"><h2 id="expanded-work-title">'+e(title)+'</h2>'+guideHTML+'<p class="pg-web-preview-note">'+e(note)+'</p><video controls muted playsinline preload="none" poster="'+base+'01-work-ui.png" width="1920" height="1080" aria-label="'+e(title+' — '+note)+'"><source src="'+base+'expanded-work-preview.mp4" type="video/mp4"></video><div class="pg-web-preview-grid">'+imgs.map(([f,t])=>'<figure><img loading="lazy" width="1280" height="720" src="'+base+f+'" alt="'+e(t+' — '+note)+'"><figcaption>'+e(t)+'</figcaption></figure>').join('')+'</div>'+x.map(row=>'<article><h3>'+e(row[0])+'</h3>'+row.slice(1).map(t=>'<p>'+e(t)+'</p>').join('')+'</article>').join('')+'</section>';
}
function generate(){assert.equal(Object.keys(guide).length,38);for(const l of Object.keys(guide)){
 const p=path.join(ROOT,file(l)),r=l==='EN'?'':'../../';let s=fs.readFileSync(p,'utf8');
 const prior=/<section id="expanded-work-preview"[\s\S]*?<\/section>\s*/;
 s=s.replace(prior,'').replace('web-preview-lightbox.js?v=20261228-work-lightbox','web-preview-lightbox.js?v=20261229-work-lightbox');
 const anchor='<section id="web-work-mode"';assert.equal(s.split(anchor).length,2,l);
 s=s.replace(anchor,render(l)+'\n'+anchor);
 const historic='<p id="work-prior-recordings" class="pg-web-preview-note">'+e(guide[l].historical)+'</p>';
 s=s.replace(/<p id="work-prior-recordings"[^>]*>[\s\S]*?<\/p>/,'');
 s=s.replace('<article id="work-localized-demo">',historic+'<article id="work-localized-demo">');
 s=s.replace(/<script defer src="[^"]*expanded-work-guide\.js[^"]*"><\/script>/,'');
 s=s.replace('</body>','<script defer src="'+r+'assets/js/expanded-work-guide.js?v=20261229-guide"></script></body>');
 fs.writeFileSync(p,s);
}}
module.exports={generate};if(require.main===module)generate();
