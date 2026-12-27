/* Manual Compare — authentic source-captured iPhone states, just as Live Compare.
   Both real per-provider Paste response clicks are captured offline using synthetic
   clipboard text, not AI requests. The shared standard workflow remains unchanged. */
(function(w,d){'use strict';
const root=d.getElementById('pg-manual-stream');if(!root)return;
const disclosure=root.closest('details'),motion=w.matchMedia('(prefers-reduced-motion: reduce)');
const image=root.querySelector('img'),cursor=root.querySelector('.pg-live-iphone-screen .pg-live-iphone-cursor'),control=root.querySelector('.pg-demo-replay'),stage=root.querySelector('.pg-live-iphone-stage'),progress=root.querySelector('.pg-live-iphone-progress span');
const phases=[
 ['providers-empty','providers-empty'],['provider-one','provider-one'],['providers','providers'],
 ['collect','collect'],['chatgpt-paste','chatgpt-waiting',3500],['chatgpt-collected','chatgpt-pasted',2300],
 ['claude-paste','claude-waiting',3500],['claude-collected','claude-pasted',2300],['results','manual-results']
];
const manualFrames=new Set(['chatgpt-waiting','chatgpt-pasted','claude-waiting','claude-pasted','manual-results']);
let captures=null,copy=null,live=null,pasteCaptures=null,timer=null,resume=null,generation=0,played=false,visible=false,explicitRun=false;
const lang=()=>String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');
const code=()=>captures?.devices?.iphone?.[lang()]&&pasteCaptures?.locales?.[lang()]?lang():'EN';
const entry=c=>captures?.devices?.iphone?.[c];
const extra=c=>pasteCaptures?.locales?.[c];
const path=(c,f)=>'assets/img/standard-animation/iphone-'+c+'-'+f+'.webp?v='+(manualFrames.has(f)?'20261227-authentic-paste':'20261224-template');
const manual=c=>w.PGManualCompareNames?.[c]||entry(c)?.labels?.[3]||'Manual Compare';
function itemFor(c,f){
 if(!manualFrames.has(f))return entry(c)?.frames.find(x=>x.name===f);
 const evidence=extra(c);
 if(!evidence?.sha256?.[f])return null;
 const waiting=f.endsWith('-waiting'),key=f.startsWith('chatgpt')?'chatgpt':f.startsWith('claude')?'claude':'';
 return {name:f,step:f==='manual-results'?3:2,point:waiting?evidence.controls[key].point:null,delay:2800};
}
function label(){
 const c=code();control.textContent=root.dataset.pgAnimation==='running'?(live?.locales[c]?.labels.stop||'Stop'):(copy?.[c]?.[1]||'Replay demo');
}
function render(c,f,pos,showCursor,phase=f){
 const e=entry(c),item=itemFor(c,f);if(!item)return;
 root.dataset.pgLocale=c;root.dataset.pgFrame=f;root.dataset.pgPhase=phase;root.dir=['AR','HE'].includes(c)?'rtl':'ltr';root.lang=c==='ZH_TW'?'zh-Hant':c.toLowerCase();
 root.querySelector('.pg-live-iphone-headline').textContent=manual(c);
 const caption=w.PGWorkspaceRecoveryCopy?.[c]?.[4];if(caption)root.querySelector('.pg-example-caption').textContent=caption;
 const first=phase==='chatgpt-paste',second=phase==='claude-paste',key=first?'chatgpt':second?'claude':phase==='chatgpt-collected'?'chatgpt':phase==='claude-collected'?'claude':'';
 const evidence=key&&extra(c)?.controls[key],provider=key==='chatgpt'?'ChatGPT':'Claude';
 stage.textContent=evidence?provider+' · '+((first||second)?evidence.text:evidence.afterStatus):item.step===3?manual(c):e.labels[item.step];
 image.alt=stage.textContent;
 const u=path(c,f);if(image.getAttribute('src')!==u)image.src=u;
 progress.style.width=(pos*100)+'%';
 // Both tap centers are measured from the authentic waiting capture, not a
 // response card or a different screen. No cursor on an already pasted result.
 const p=item.point;
 cursor.hidden=!showCursor||motion.matches||(!(first||second)&&item.step>=2)||!p||!p.every(v=>v>=0&&v<=1);
 root.dataset.tapProvider=first?'chatgpt':second?'claude':'';
 if(!cursor.hidden){cursor.style.left=p[0]*100+'%';cursor.style.top=p[1]*100+'%';cursor.classList.remove('pg-tap');void cursor.offsetWidth;cursor.classList.add('pg-tap');}
}
function stop(){
 generation++;clearTimeout(timer);timer=null;if(resume){const r=resume;resume=null;r();}
 root.dataset.pgAnimation='paused';cursor.hidden=true;label();
}
function finish(){stop();if(captures&&pasteCaptures)render(code(),'manual-results',1,false,'results');root.dataset.pgAnimation='complete';label();}
function preload(c,f){const a=new Image();a.src=path(c,f);return a.decode().catch(()=>{});}
async function replay(explicit=false){
 if(!captures||!pasteCaptures||!disclosure?.open)return;
 played=true;stop();if(motion.matches||d.hidden){finish();return;}
 const c=code(),run=++generation,queue=phases.map(([phase,name,delay])=>({phase,item:itemFor(c,name),delay}));
 if(queue.some(x=>!x.item)){finish();return;}explicitRun=explicit;
 root.dataset.pgAnimation='running';label();
 const prepared=queue.map(x=>preload(c,x.item.name));
 for(let i=0;i<queue.length;i++){
  await prepared[i];if(run!==generation)return;
  const x=queue[i];render(c,x.item.name,(i+1)/queue.length,true,x.phase);
  await image.decode().catch(()=>{});if(run!==generation)return;
  if(!image.complete||!image.naturalWidth){finish();return;}
  if(i===queue.length-1){finish();return;}
  await new Promise(resolve=>{resume=resolve;timer=setTimeout(()=>{resume=null;resolve();},x.delay||x.item.delay||2800);});
 }
}
control.addEventListener('click',()=>root.dataset.pgAnimation==='running'?stop():replay(true));
disclosure?.addEventListener('toggle',()=>{if(!disclosure.open&&root.dataset.pgAnimation==='running')stop();else if(disclosure.open&&visible&&captures&&pasteCaptures&&!played&&!motion.matches)replay();});
if('IntersectionObserver' in w)new IntersectionObserver(items=>{visible=items.some(e=>e.isIntersecting);if(visible&&captures&&pasteCaptures&&!played&&!motion.matches)replay();else if(!visible&&root.dataset.pgAnimation==='running'&&!explicitRun)stop();},{threshold:.12}).observe(root);
else visible=true;
motion.addEventListener?.('change',finish);d.addEventListener('visibilitychange',()=>{if(d.hidden)stop();});
w.addEventListener('pg:languagechange',()=>{if(captures&&pasteCaptures)finish();});
w.addEventListener('pageshow',()=>{if(captures&&pasteCaptures)finish();});
Promise.all([
 fetch('assets/img/standard-animation/manifest.json?v=20261224-template').then(r=>{if(!r.ok)throw Error('manual capture manifest');return r.json();}),
 fetch('assets/js/premium-copy.json?v=20261224').then(r=>r.json()),
 fetch('assets/img/live-iphone/manifest.json?v=20261224-model-catalog').then(r=>r.json()),
 fetch('assets/img/standard-animation/manual-paste-captures.json?v=20261227-authentic-paste').then(r=>{if(!r.ok)throw Error('actual paste capture manifest');return r.json();})
]).then(([m,c,l,p])=>{if(!p.sampleOnly||p.sourceSize?.join(',')!=='390,844'||p.source?.ios!==m.source?.ios||p.source?.mac!==m.source?.mac)throw Error('paste capture source mismatch');captures=m;copy=c;live=l;pasteCaptures=p;finish();control.disabled=false;if(visible&&!played&&!motion.matches&&disclosure?.open)replay();}).catch(()=>{});
w.PGManualCompareDemo={get ready(){return !!(captures&&pasteCaptures);},get state(){return {frame:root.dataset.pgFrame,locale:root.dataset.pgLocale,animation:root.dataset.pgAnimation,phase:root.dataset.pgPhase,tapProvider:root.dataset.tapProvider};}};
})(window,document);
