/* Manual Compare capture player — same iPhone design as Live Compare.
   Existing source-captured frames, synthetic example responses; no AI requests. */
(function(w,d){'use strict';
const root=d.getElementById('pg-manual-stream');if(!root)return;
const disclosure=root.closest('details'),motion=w.matchMedia('(prefers-reduced-motion: reduce)');
const image=root.querySelector('img'),cursor=root.querySelector('.pg-live-iphone-screen .pg-live-iphone-cursor'),control=root.querySelector('.pg-demo-replay'),stage=root.querySelector('.pg-live-iphone-stage'),progress=root.querySelector('.pg-live-iphone-progress span');
const detail=root.querySelector('.pg-manual-paste-detail'),detailLabel=detail.querySelector('p'),detailCrop=detail.querySelector('.pg-manual-detail-crop'),detailCursor=detail.querySelector('.pg-live-iphone-cursor');
// The original 0/2 capture stops above ChatGPT's Paste response. Show its genuine
// control as an explicitly labelled inset from the collected screen, not a fake
// waiting screen. Claude's real waiting-state control is visible in collected-one.
const phases=[
 ['providers-empty','providers-empty'],['provider-one','provider-one'],['providers','providers'],
 ['collect','collect'],['chatgpt-paste-detail','collect',3500],['chatgpt-collected','collected-one',2300],
 ['claude-paste','collected-one',3500],['results','results']
];
let captures=null,copy=null,live=null,pasteControls=null,timer=null,resume=null,generation=0,played=false,visible=false,explicitRun=false;
const lang=()=>String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');
const code=()=>captures?.devices?.iphone?.[lang()]?lang():'EN';
const entry=c=>captures?.devices?.iphone?.[c];
const path=(c,f)=>'assets/img/standard-animation/iphone-'+c+'-'+f+'.webp?v=20261224-template';
const manual=c=>w.PGManualCompareNames?.[c]||entry(c)?.labels?.[3]||'Manual Compare';
function label(){
 const c=code();control.textContent=root.dataset.pgAnimation==='running'?(live?.locales[c]?.labels.stop||'Stop'):(copy?.[c]?.[1]||'Replay demo');
}
function render(c,f,pos,showCursor,phase=f){
 const e=entry(c),item=e?.frames.find(x=>x.name===f);if(!item)return;
 root.dataset.pgLocale=c;root.dataset.pgFrame=f;root.dataset.pgPhase=phase;root.dir=['AR','HE'].includes(c)?'rtl':'ltr';root.lang=c==='ZH_TW'?'zh-Hant':c.toLowerCase();
 root.querySelector('.pg-live-iphone-headline').textContent=manual(c);
 const caption=w.PGWorkspaceRecoveryCopy?.[c]?.[4];if(caption)root.querySelector('.pg-example-caption').textContent=caption;
 const controls=pasteControls?.locales[c];
 const first=phase==='chatgpt-paste-detail'&&controls,second=phase==='claude-paste'&&controls;
 stage.textContent=first?'ChatGPT · '+controls.paste:phase==='chatgpt-collected'&&controls?'ChatGPT · '+controls.response:second?'Claude · '+controls.paste:item.step===3?manual(c):e.labels[item.step];
 image.alt=stage.textContent;
 detail.hidden=!first;detailCursor.hidden=!first||!showCursor||motion.matches;
 if(first){
  const [left,top,right,bottom]=controls.chatgpt,cropHeight=56,cropTop=(top+bottom-cropHeight)/2;
  detailLabel.textContent=controls.detail;
  detailCrop.style.backgroundImage='url("'+path(c,'collected-one')+'")';
  detailCrop.style.backgroundPosition='center '+(cropTop/(844-cropHeight)*100)+'%';
  detailCrop.setAttribute('aria-label','ChatGPT · '+controls.paste+' · '+controls.detail);
  detailCrop.dataset.sourceFrame='collected-one';
  detailCrop.dataset.cropTop=String(cropTop);
  detailCrop.dataset.controlBounds=controls.chatgpt.join(',');
  detailCursor.style.left=(left+right)/2/390*100+'%';detailCursor.style.top=((top+bottom)/2-cropTop)/cropHeight*100+'%';
  if(!detailCursor.hidden){detailCursor.classList.remove('pg-tap');void detailCursor.offsetWidth;detailCursor.classList.add('pg-tap');}
 }
 const u=path(c,f);if(image.getAttribute('src')!==u)image.src=u;
 progress.style.width=(pos*100)+'%';
 // These collection screens may scroll; do not point at a response already captured.
 const p=second?[(controls.claude[0]+controls.claude[2])/2/390,(controls.claude[1]+controls.claude[3])/2/844]:item.point;
 cursor.hidden=!showCursor||motion.matches||(!second&&item.step>=2)||!p||!p.every(v=>v>=0&&v<=1);
 root.dataset.tapProvider=first?'chatgpt':second?'claude':'';
 if(!cursor.hidden){cursor.style.left=p[0]*100+'%';cursor.style.top=p[1]*100+'%';cursor.classList.remove('pg-tap');void cursor.offsetWidth;cursor.classList.add('pg-tap');}
}
function stop(){
 generation++;clearTimeout(timer);timer=null;if(resume){const r=resume;resume=null;r();}
 root.dataset.pgAnimation='paused';cursor.hidden=true;detailCursor.hidden=true;label();
}
function finish(){stop();if(captures)render(code(),'results',1,false);root.dataset.pgAnimation='complete';label();}
function preload(c,f){const a=new Image();a.src=path(c,f);return a.decode().catch(()=>{});}
async function replay(explicit=false){
 if(!captures||!disclosure?.open)return;
 played=true;stop();if(motion.matches||d.hidden){finish();return;}
 const c=code(),run=++generation,queue=phases.map(([phase,name,delay])=>({phase,item:entry(c).frames.find(x=>x.name===name),delay}));
 if(queue.some(x=>!x.item)){finish();return;}explicitRun=explicit;
 root.dataset.pgAnimation='running';label();
 const prepared=queue.map(x=>preload(c,x.item.name));
 for(let i=0;i<queue.length;i++){
  await prepared[i];if(run!==generation)return;
  const x=queue[i];if(x.phase==='chatgpt-paste-detail'){await prepared[queue.findIndex(y=>y.phase==='chatgpt-collected')];if(run!==generation)return;}render(c,x.item.name,(i+1)/queue.length,true,x.phase);
  await image.decode().catch(()=>{});if(run!==generation)return;
  if(!image.complete||!image.naturalWidth){finish();return;}
  if(i===queue.length-1){finish();return;}
  await new Promise(resolve=>{resume=resolve;timer=setTimeout(()=>{resume=null;resolve();},x.delay||x.item.delay||2800);});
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
 fetch('assets/img/live-iphone/manifest.json?v=20261224-model-catalog').then(r=>r.json()),
 fetch('assets/img/standard-animation/manual-paste-controls.json?v=20261227-paste').then(r=>{if(!r.ok)throw Error('paste control evidence');return r.json();})
]).then(([m,c,l,p])=>{captures=m;copy=c;live=l;pasteControls=p;finish();control.disabled=false;if(visible&&!played&&!motion.matches&&disclosure?.open)replay();}).catch(()=>{});
w.PGManualCompareDemo={get ready(){return !!captures;},get state(){return {frame:root.dataset.pgFrame,locale:root.dataset.pgLocale,animation:root.dataset.pgAnimation,phase:root.dataset.pgPhase,tapProvider:root.dataset.tapProvider};}};
})(window,document);
