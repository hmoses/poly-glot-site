/* Authentic source-captured app workflow on each device. Offline examples only. */
(function(w,d){'use strict';
const root=d.getElementById('pg-actual-site-demo');if(!root)return;
const devices=['mac','iphone','ipad'],base='assets/img/standard-animation/',manual=['create-tab','providers','collect','results'];
const image=d.getElementById('pg-actual-demo-image'),cursor=d.getElementById('pg-actual-demo-cursor'),play=d.getElementById('pg-actual-demo-play'),progress=root.querySelector('.pg-demo-progress span');
const motion=w.matchMedia('(prefers-reduced-motion: reduce)');
let manifest,copy,live,device=w.matchMedia('(max-width:768px)').matches?'iphone':'mac',step=0,frame='create-tab',shownLanguage='EN',timer=null,resume=null,generation=0,running=false,manualRun=false,played=false,visible=false,replayMode='all';
const lang=()=>String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');
const url=(dev,c,f)=>base+dev+'-'+c+'-'+f+'.webp?v=20261224-template';
const entry=(c)=>manifest?.devices[device]?.[c]||manifest?.devices[device]?.EN;
function label(){
 const l=lang();if(!manifest)return;
 const txt=running?(live?.locales[l]?.labels.stop||'Stop'):(copy?.[l]?.[1]||entry(l).title);
 play.querySelector('span').textContent=txt;play.querySelector('b').textContent=running?'■':'▶';play.setAttribute('aria-label',txt);
}
function stop(){
 generation++;running=false;clearTimeout(timer);timer=null;if(resume){const r=resume;resume=null;r();}root.dataset.playback='paused';cursor.hidden=true;label();
}
function render(c,f,point=true,position=1){
 if(!manifest)return;const e=entry(c),item=e.frames.find(x=>x.name===f);if(!item)return;
 shownLanguage=c;step=item.step;frame=f;
 root.dataset.device=device;root.dataset.step=String(step);root.dataset.frame=frame;root.dataset.language=c;root.dir=['AR','HE'].includes(c)?'rtl':'ltr';root.lang=c.replace('_','-').toLowerCase();
 const u=url(device,c,f);if(image.getAttribute('src')!==u)image.src=u;
 image.alt='Poly-Glot AI Workspace — '+e.labels[step];image.removeAttribute('width');image.removeAttribute('height');
 root.querySelectorAll('[data-demo-device]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.demoDevice===device)));
 root.querySelectorAll('[data-demo-step]').forEach((b,i)=>{b.textContent=i===3?(w.PGManualCompareNames?.[c]||e.labels[i]):e.labels[i];b.setAttribute('aria-selected',String(i===step));});
 d.getElementById('pg-actual-demo-note').textContent=w.PGWorkspaceRecoveryCopy?.[c]?.[4]||'Example — no AI request';
 if(progress)progress.style.width=(position*100)+'%';
 const p=item.point;
 // Collection/result screens may be longer than the mobile viewport. Never
 // position the cursor on a card container rather than the actual tapped control.
 if(f==='menu-opening'&&point&&!motion.matches)return;
 cursor.hidden=!point||motion.matches||step>=2||!p||!p.every(v=>v>=0&&v<=1);
 if(!cursor.hidden){cursor.style.left=p[0]*100+'%';cursor.style.top=p[1]*100+'%';cursor.classList.remove('pg-tap');void cursor.offsetWidth;cursor.classList.add('pg-tap');}
}
function preload(dev,c,f){let i=new Image();i.src=url(dev,c,f);return i.decode().catch(()=>{});}
async function replay(explicit=false,mode='all'){
 if(!manifest)return;stop();played=true;replayMode=mode;
 if(motion.matches||d.hidden){render(lang(),mode==='create'?'create-tab':'results',false);root.dataset.playback='complete';return;}
 manualRun=explicit;running=true;root.dataset.playback='running';label();
 const token=++generation,target=lang(),selected=device;
 // Workflow stays in the selected website language. Localization has its own demo.
 const frames=entry(target).frames;
 const selectedFrames=mode==='create'?frames.slice(0,frames.findIndex(f=>f.name==='providers-empty')+1):mode==='compare'?frames.slice(frames.findIndex(f=>f.name==='providers-empty')):frames;
 const queue=selectedFrames.map(f=>({c:target,f:f.name,delay:f.delay||2800,point:true}));
 const ready=queue.map(x=>preload(selected,x.c,x.f));
 for(let i=0;i<queue.length;i++){
  await ready[i];if(token!==generation)return;
  const x=queue[i];render(x.c,x.f,x.point,(i+1)/queue.length);
  // The on-screen image, not merely the preloader, must finish decoding before timing the step.
  await image.decode().catch(()=>{});if(token!==generation)return;
  if(!image.complete||!image.naturalWidth){stop();return;}
  if(i===queue.length-1){stop();root.dataset.playback='complete';return;}
  await new Promise(resolve=>{resume=resolve;timer=setTimeout(()=>{resume=null;resolve();},x.delay);});
 }
}
root.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||!manifest)return;
 if(btn.dataset.demoDevice&&devices.includes(btn.dataset.demoDevice)){stop();device=btn.dataset.demoDevice;render(lang(),'create-tab',false);if(!motion.matches){replay(true);requestAnimationFrame(()=>root.scrollIntoView({block:"start",behavior:"instant"}));}return;}
 if(btn.dataset.demoStep!==undefined){stop();played=true;const n=Number(btn.dataset.demoStep);if(n===0&&!motion.matches&&!d.hidden){replay(true,'create');}else if(n===3&&!motion.matches&&!d.hidden){replay(true,'compare');}else{render(lang(),manual[n],false,(n+1)/4);}return;}
 if(btn===play){if(running)stop();else{replay(true,replayMode);requestAnimationFrame(()=>root.scrollIntoView({block:"start",behavior:"instant"}));}}
});
if('IntersectionObserver' in w)new IntersectionObserver(entries=>{visible=entries.some(x=>x.isIntersecting);if(visible&&manifest&&!played&&!motion.matches)replay();else if(!visible&&running&&!manualRun)stop();},{threshold:.12}).observe(root);
else visible=true;
motion.addEventListener?.('change',()=>{stop();render(lang(),manual[step]||'create-tab',false);});
d.addEventListener('visibilitychange',()=>{if(d.hidden)stop();});
w.addEventListener('pg:languagechange',()=>{stop();render(lang(),manual[step]||'create-tab',false);label();});
Promise.all([
 fetch(base+'manifest.json?v=20261224-template').then(r=>{if(!r.ok)throw Error('actual animation unavailable');return r.json()}),
 fetch('assets/js/premium-copy.json?v=20261224').then(r=>r.json()),
 fetch('assets/img/live-iphone/manifest.json?v=20261225-vision-catalog').then(r=>r.json())
]).then(([m,c,l])=>{manifest=m;copy=c;live=l;render(lang(),'create-tab',false);label();if(visible&&!played&&!motion.matches)replay();}).catch(()=>{});
w.PGActualSiteDemo={get state(){return {device,step,frame,language:lang(),shownLanguage,ready:!!manifest,playback:root.dataset.playback||'ready'};}};
})(window,document);
