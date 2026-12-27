/* Manual Compare capture player — same iPhone design as Live Compare.
   Existing source-captured frames, synthetic example responses; no AI requests. */
(function(w,d){'use strict';
const root=d.getElementById('pg-manual-stream');if(!root)return;
const disclosure=root.closest('details'),motion=w.matchMedia('(prefers-reduced-motion: reduce)');
const image=root.querySelector('img'),cursor=root.querySelector('.pg-live-iphone-cursor'),control=root.querySelector('.pg-demo-replay'),stage=root.querySelector('.pg-live-iphone-stage'),progress=root.querySelector('.pg-live-iphone-progress span');
const frames=['providers-empty','provider-one','providers','collect','collected-one','results'];
let captures=null,copy=null,live=null,timer=null,resume=null,generation=0,played=false,visible=false,explicitRun=false;
const lang=()=>String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');
const code=()=>captures?.devices?.iphone?.[lang()]?lang():'EN';
const entry=c=>captures?.devices?.iphone?.[c];
const path=(c,f)=>'assets/img/standard-animation/iphone-'+c+'-'+f+'.webp?v=20261224-template';
const manual=c=>w.PGManualCompareNames?.[c]||entry(c)?.labels?.[3]||'Manual Compare';
function label(){
 const c=code();control.textContent=root.dataset.pgAnimation==='running'?(live?.locales[c]?.labels.stop||'Stop'):(copy?.[c]?.[1]||'Replay demo');
}
function render(c,f,pos,showCursor){
 const e=entry(c),item=e?.frames.find(x=>x.name===f);if(!item)return;
 root.dataset.pgLocale=c;root.dataset.pgFrame=f;root.dir=['AR','HE'].includes(c)?'rtl':'ltr';root.lang=c==='ZH_TW'?'zh-Hant':c.toLowerCase();
 root.querySelector('.pg-live-iphone-headline').textContent=manual(c);
 const caption=w.PGWorkspaceRecoveryCopy?.[c]?.[4];if(caption)root.querySelector('.pg-example-caption').textContent=caption;
 stage.textContent=item.step===3?manual(c):e.labels[item.step];image.alt=stage.textContent;
 const u=path(c,f);if(image.getAttribute('src')!==u)image.src=u;
 progress.style.width=(pos*100)+'%';
 // These collection screens may scroll; do not point at a response already captured.
 const p=item.point;cursor.hidden=!showCursor||motion.matches||item.step>=2||!p||!p.every(v=>v>=0&&v<=1);
 if(!cursor.hidden){cursor.style.left=p[0]*100+'%';cursor.style.top=p[1]*100+'%';cursor.classList.remove('pg-tap');void cursor.offsetWidth;cursor.classList.add('pg-tap');}
}
function stop(){
 generation++;clearTimeout(timer);timer=null;if(resume){const r=resume;resume=null;r();}
 root.dataset.pgAnimation='paused';cursor.hidden=true;label();
}
function finish(){stop();if(captures)render(code(),'results',1,false);root.dataset.pgAnimation='complete';label();}
function preload(c,f){const a=new Image();a.src=path(c,f);return a.decode().catch(()=>{});}
async function replay(explicit=false){
 if(!captures||!disclosure?.open)return;
 played=true;stop();if(motion.matches||d.hidden){finish();return;}
 const c=code(),run=++generation,queue=frames.map(name=>entry(c).frames.find(x=>x.name===name));
 if(queue.some(x=>!x)){finish();return;}explicitRun=explicit;
 root.dataset.pgAnimation='running';label();
 const prepared=queue.map(x=>preload(c,x.name));
 for(let i=0;i<queue.length;i++){
  await prepared[i];if(run!==generation)return;
  const x=queue[i];render(c,x.name,(i+1)/queue.length,true);
  await image.decode().catch(()=>{});if(run!==generation)return;
  if(!image.complete||!image.naturalWidth){finish();return;}
  if(i===queue.length-1){finish();return;}
  await new Promise(resolve=>{resume=resolve;timer=setTimeout(()=>{resume=null;resolve();},x.delay||2800);});
 }
}
control.addEventListener('click',()=>root.dataset.pgAnimation==='running'?stop():replay(true));
disclosure?.addEventListener('toggle',()=>{if(!disclosure.open&&root.dataset.pgAnimation==='running')stop();else if(disclosure.open&&visible&&captures&&!played&&!motion.matches)replay();});
if('IntersectionObserver' in w)new IntersectionObserver(items=>{visible=items.some(e=>e.isIntersecting);if(visible&&captures&&!played&&!motion.matches)replay();else if(!visible&&root.dataset.pgAnimation==='running'&&!explicitRun)stop();},{threshold:.12}).observe(root);
else visible=true;
motion.addEventListener?.('change',finish);d.addEventListener('visibilitychange',()=>{if(d.hidden)stop();});
w.addEventListener('pg:languagechange',()=>{if(captures)finish();});
w.addEventListener('pageshow',()=>{if(captures)finish();});
Promise.all([
 fetch('assets/img/standard-animation/manifest.json?v=20261224-template').then(r=>{if(!r.ok)throw Error('manual capture manifest');return r.json();}),
 fetch('assets/js/premium-copy.json?v=20261224').then(r=>r.json()),
 fetch('assets/img/live-iphone/manifest.json?v=20261224-model-catalog').then(r=>r.json())
]).then(([m,c,l])=>{captures=m;copy=c;live=l;finish();control.disabled=false;if(visible&&!played&&!motion.matches&&disclosure?.open)replay();}).catch(()=>{});
w.PGManualCompareDemo={get ready(){return !!captures;},get state(){return {frame:root.dataset.pgFrame,locale:root.dataset.pgLocale,animation:root.dataset.pgAnimation};}};
})(window,document);
