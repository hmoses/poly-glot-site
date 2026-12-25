/* Separate, slow localization preview using authentic iPhone captures. No AI requests. */
(function(w,d){'use strict';
const root=d.getElementById('pg-localization-demo');if(!root)return;
const select=root.querySelector('select'),button=root.querySelector('button'),image=root.querySelector('img'),progress=root.querySelector('.pg-live-iphone-progress span'),motion=w.matchMedia('(prefers-reduced-motion: reduce)');
const interval=5000,examples=['ES','JA','AR','EN','FR'];
let captures,copy,timer=null,resume=null,sequence=0,visible=false,played=false,manual=false,shown='EN';
const siteLang=()=>String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');
const valid=c=>captures?.locales[c]?c:'EN';
const src=c=>'assets/img/live-iphone/'+c+'-prompt.webp?v=20261225-vision-catalog';
function name(c){return w._pgI18n?.LANGS?.find(l=>l.code===c)?.name||captures?.locales[c]?.labels.language||c;}
function label(){
 if(!captures)return;
 const c=valid(siteLang());
 button.textContent=root.dataset.pgLocalization==='running'?captures.locales[c].labels.stop:copy[c]?.[1]||copy.EN[1];
 button.setAttribute('aria-label',button.textContent);
}
function show(c,fraction=1){
 if(!captures)return;c=valid(c);shown=c;root.dataset.pgLocale=c;select.value=c;
 if(image.getAttribute('src')!==src(c))image.src=src(c);
 image.alt='Poly-Glot AI Workspace — '+name(c);image.loading='eager';
 progress.style.width=(fraction*100)+'%';
}
function stop(state='paused'){
 sequence++;clearTimeout(timer);timer=null;if(resume){const r=resume;resume=null;r();}
 root.dataset.pgLocalization=state;label();
}
function preload(c){const img=new Image();img.src=src(c);return img.decode().catch(()=>{});}
async function replay(explicit=false){
 if(!captures)return;stop();played=true;
 if(motion.matches||d.hidden){show(shown);stop('complete');return;}
 manual=explicit;const token=++sequence,first=valid(siteLang());
 const queue=[first,...examples.filter(c=>c!==first).slice(0,3)];
 root.dataset.pgLocalization='running';label();
 const prepared=queue.map(preload);
 for(let i=0;i<queue.length;i++){
  await prepared[i];if(token!==sequence)return;show(queue[i],(i+1)/queue.length);
  await image.decode().catch(()=>{});if(token!==sequence)return;
  if(!image.complete||!image.naturalWidth){stop();return;}
  await new Promise(resolve=>{resume=resolve;timer=setTimeout(()=>{resume=null;resolve();},interval);});
  if(token!==sequence)return;
 }
 stop('complete');
}
button.addEventListener('click',()=>root.dataset.pgLocalization==='running'?stop():replay(true));
select.addEventListener('change',()=>{stop();played=true;show(select.value);stop('complete');});
if('IntersectionObserver'in w)new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible&&captures&&!played&&!motion.matches)replay();else if(!visible&&root.dataset.pgLocalization==='running'&&!manual)stop();},{threshold:.2}).observe(root.querySelector('.pg-localization-screen'));else visible=true;
motion.addEventListener?.('change',()=>{if(motion.matches)stop('complete');});
d.addEventListener('visibilitychange',()=>{if(d.hidden)stop();});
w.addEventListener('pg:languagechange',()=>{if(!captures)return;stop();show(siteLang());label();});
Promise.all([
 fetch('assets/img/live-iphone/manifest.json?v=20261225-vision-catalog').then(r=>{if(!r.ok)throw Error('localization captures');return r.json();}),
 fetch('assets/js/premium-copy.json?v=20261224').then(r=>r.json())
]).then(([data,labels])=>{
 captures=data;copy=labels;select.replaceChildren();
 for(const c of Object.keys(captures.locales)){const option=d.createElement('option');option.value=c;option.textContent=name(c);select.append(option);}
 select.disabled=button.disabled=false;show(siteLang());label();
 if(visible&&!played&&!motion.matches)replay();
}).catch(()=>{});
w.PGLocalizationDemo={get ready(){return !!captures;},get state(){return {locale:shown,playback:root.dataset.pgLocalization,interval};}};
})(window,document);
