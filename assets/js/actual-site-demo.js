/* 38 localized source-captured workflows, with no provider or network request. */
(function(w,d){'use strict';
const root=d.getElementById('pg-actual-site-demo');if(!root)return;
const steps=['demo-prompt','demo-providers','compare','demo-results'],devices=['mac','iphone','ipad'],base='assets/img/current-ui/';
const img=d.getElementById('pg-actual-demo-image'),cursor=d.getElementById('pg-actual-demo-cursor'),play=d.getElementById('pg-actual-demo-play');
let manifest,device=matchMedia('(max-width:768px)').matches?'iphone':'mac',step=0,timer=null;
const lang=()=>String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');
const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
function render(){
 const l=manifest?.[device]?.[lang()]?lang():'EN',entry=manifest?.[device]?.[l];
 if(!entry)return;
 root.dataset.device=device;root.dataset.step=String(step);root.dir=['AR','HE'].includes(l)?'rtl':'ltr';root.lang=l.replace('_','-').toLowerCase();
 const p=base+device+'-'+l+'-'+steps[step]+'.webp?v=20261222-build1224-1225';
 if(img.getAttribute('src')!==p)img.src=p;
 img.alt='Poly-Glot AI Workspace — '+entry.labels[step];img.removeAttribute('width');img.removeAttribute('height');
 root.querySelectorAll('[data-demo-device]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.demoDevice===device)));
 root.querySelectorAll('[data-demo-step]').forEach((b,i)=>{b.textContent=entry.labels[i];b.setAttribute('aria-selected',String(i===step));});
 play.querySelector('span').textContent=entry.title;play.setAttribute('aria-label',entry.title);
 d.getElementById('pg-actual-demo-note').textContent=w.PGWorkspaceRecoveryCopy?.[l]?.[4]||'Example — no AI request';
 // Only highlight actual action controls in the first two steps. Coordinates are captured in the viewport.
 const point=entry.points[step];cursor.hidden=step>=2||!point||!point.every(v=>v>=0&&v<=1);
 if(!cursor.hidden){cursor.style.left=point[0]*100+'%';cursor.style.top=point[1]*100+'%';}
}
root.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;
 if(btn.dataset.demoDevice&&devices.includes(btn.dataset.demoDevice)){stop();device=btn.dataset.demoDevice;render();}
 if(btn.dataset.demoStep!==undefined){stop();step=Number(btn.dataset.demoStep);render();}
 if(btn===play){stop();step=0;render();timer=setInterval(()=>{if(step===steps.length-1){stop();return;}step++;render();},2600);}
});
w.addEventListener('pg:languagechange',()=>{stop();render();});
fetch(base+'workflow-labels.json?v=20261222-build1224-1225').then(r=>{if(!r.ok)throw Error('workflow labels unavailable');return r.json();}).then(o=>{manifest=o;render();}).catch(()=>{});
w.PGActualSiteDemo={get state(){return {device,step,language:lang(),ready:!!manifest};}};
})(window,document);
