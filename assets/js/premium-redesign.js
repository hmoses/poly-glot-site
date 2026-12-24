/* Actual localized iPhone frames, captured from the app. Offline sample content only. */
(function(w,d){'use strict';
const root=d.getElementById('pg-live-stream');if(!root)return;
const motion=w.matchMedia('(prefers-reduced-motion: reduce)');
const image=root.querySelector('#pg-live-iphone-frame'),cursor=root.querySelector('.pg-live-iphone-cursor'),select=root.querySelector('select'),control=root.querySelector('.pg-demo-replay'),stage=root.querySelector('.pg-live-iphone-stage'),progress=root.querySelector('.pg-live-iphone-progress span');
let locales=null,manifest=null,timer=null,resume=null,played=false,visible=false,sequence=0,choice=null;
const stages=['empty','typing','prompt','setup','key','model-one','models','start','stream','stream-more','result'];
const delays=[800,850,1200,1400,1000,1200,1200,1200,1100,1100,2200];
function lang(){return String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');}
function code(){return manifest?.locales[choice]?choice:manifest?.locales[lang()]?lang():'EN';}
function path(c,f){return 'assets/img/live-iphone/'+c+'-'+f+'.webp';}
function updateControl(){
 const c=code(),current=manifest?.locales[c];
 control.textContent=root.dataset.pgAnimation==='running'?(current?.labels.stop||'Stop'):(locales?.[lang()]||locales?.EN||[])[1]||'Replay demo';
 control.dir=['AR','HE'].includes(lang())?'rtl':'ltr';
}
function render(){
 const c=lang(),v=locales?.[c]||locales?.EN;
 if(v){d.querySelectorAll('[data-pg-premium]').forEach(el=>{if(el!==control)el.textContent=v[+el.dataset.pgPremium];el.dir=['AR','HE'].includes(c)?'rtl':'ltr';});}
 const policy=w._pgSubscriptionFunnel?.policy?.[c];if(policy)d.querySelectorAll('[data-pg-premium-policy]').forEach(el=>{el.textContent=policy.slice(2,4).join(' ');});
 const labels=w.PGAcquisitionCopy?.[c]||w.PGAcquisitionCopy?.EN;
 if(labels)root.querySelector('.pg-live-iphone-language span').textContent=labels[4];
 updateControl();
}
function preload(c,f){const a=new Image();a.src=path(c,f);return a.decode().catch(()=>{});}
function frame(c,f,position,showCursor=true){
 const data=manifest?.locales[c];if(!data)return;
 const item=data.frames.find(x=>x.name===f);if(!item)return;
 root.dataset.pgLocale=c;root.dataset.pgFrame=f;select.value=c;
 const l=data.labels;
 stage.textContent=l.language+' · '+(f==='empty'||f==='typing'||f==='prompt'?l.ask:f==='setup'||f==='key'?l.setup:f==='start'?l.start:l.live);
 stage.dir=['AR','HE'].includes(c)?'rtl':'ltr';
 image.alt=stage.textContent;image.src=path(c,f);image.loading='eager';
 progress.style.width=(position*100)+'%';
 const p=item.point;
 cursor.hidden=!p||!showCursor||motion.matches;if(!cursor.hidden){cursor.style.left=(p[0]*100)+'%';cursor.style.top=(p[1]*100)+'%';cursor.classList.remove('pg-tap');void cursor.offsetWidth;cursor.classList.add('pg-tap');}
}
// Interrupt safely on locale, visibility or motion changes; no hidden timer runs.
function finish(){sequence++;clearTimeout(timer);timer=null;if(resume){const r=resume;resume=null;r();}root.dataset.pgAnimation='complete';if(manifest)frame(code(),'result',1,false);updateControl();}
async function replay(){
 if(!manifest)return;played=true;finish();if(motion.matches||d.hidden)return;
 const target=code(),run=++sequence;
 const samples=[target,...['ES','JA','AR','EN'].filter(c=>c!==target).slice(0,3)];
 const queue=[...samples.map(c=>({c,f:'empty',delay:850,cursor:false})),...stages.map((f,i)=>({c:target,f,delay:delays[i],cursor:true}))];
 root.dataset.pgAnimation='running';updateControl();
 // Decode each next frame before displaying it; never present an empty phone during playback.
 const prepared=queue.map(x=>preload(x.c,x.f));
 for(let i=0;i<queue.length;i++){
  await prepared[i];if(run!==sequence)return;
  const x=queue[i];frame(x.c,x.f,(i+1)/queue.length,x.cursor);
  if(i===queue.length-1){finish();return;}
  await new Promise(resolve=>{resume=resolve;timer=setTimeout(()=>{resume=null;resolve();},x.delay);});
 }
}
control.addEventListener('click',()=>root.dataset.pgAnimation==='running'?finish():replay());
select.addEventListener('change',()=>{choice=select.value;finish();});
if('IntersectionObserver' in w){new IntersectionObserver(items=>{visible=items.some(e=>e.isIntersecting);if(visible&&manifest&&!played)replay();else if(!visible&&root.dataset.pgAnimation==='running')finish();},{threshold:.12}).observe(root);}
else visible=true;
motion.addEventListener?.('change',finish);
d.addEventListener('visibilitychange',()=>{if(d.hidden)finish();});
w.addEventListener('pg:languagechange',()=>{choice=null;finish();render();});
w.addEventListener('pageshow',render);
Promise.all([
 fetch('assets/js/premium-copy.json?v=20261224').then(r=>{if(!r.ok)throw Error('premium locale copy');return r.json();}),
 fetch('assets/img/live-iphone/manifest.json?v=20261224-iphone').then(r=>{if(!r.ok)throw Error('iPhone demo manifest');return r.json();})
]).then(([copy,captures])=>{
 locales=copy;manifest=captures;
 for(const [c,item] of Object.entries(manifest.locales)){const o=d.createElement('option');o.value=c;o.textContent=w._pgI18n?.LANGS?.find(l=>l.code===c)?.name||item.labels.language;select.append(o);}
 select.firstElementChild.remove();select.disabled=control.disabled=false;render();finish();if(visible&&!played)replay();
}).catch(()=>{});
render();
// Preserve keyboard operation of the existing FAQ questions and their localization keys.
d.querySelectorAll('#faq .faq-q:not([role])').forEach(el=>{el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-expanded','false');el.addEventListener('click',()=>el.setAttribute('aria-expanded',String(el.parentElement.querySelector('.faq-a')?.classList.contains('open'))));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});});
w.PGPremiumSite={get ready(){return !!locales&&!!manifest;},get animation(){return root.dataset.pgAnimation;},get frame(){return root.dataset.pgFrame;},get locale(){return root.dataset.pgLocale;}};
})(window,document);
