const root=document.getElementById('pg-ai-work-coming-soon');if(!root)return;
const base=root.dataset.workComingBase,phone=root.querySelector('[data-work-coming-phone]'),v=root.querySelector('[data-work-coming-video]'),frame=root.querySelector('[data-work-coming-frame]'),prev=root.querySelector('[data-work-coming-prev]'),next=root.querySelector('[data-work-coming-next]'),replay=root.querySelector('[data-work-coming-replay]'),stage=root.querySelector('[data-work-coming-stage]'),counter=root.querySelector('[data-work-coming-counter]'),progress=root.querySelector('[data-work-coming-progress]');
let current=null,index=0,timer=null;const motion=window.matchMedia('(prefers-reduced-motion: reduce)'),mobile=window.matchMedia('(max-width:700px)');
function key(){const c=String(window._pgI18n?.curLang?.()||root.dataset.workComingLocale||document.documentElement.lang||'EN').toUpperCase().replace(/-/g,'_').replace('ZH_HANS','ZH').replace('ZH_HANT','ZH_TW');return rows[c]?c:'EN'}
function label(){if(current)replay.textContent=timer?rows[current].stop:rows[current].replay}
function stop(){if(timer){clearInterval(timer);timer=null;}label()}
function show(i){let r=rows[current];index=Math.max(0,Math.min(i,r.frames.length-1));const f=r.frames[index];frame.src=base+f.src;frame.alt=f.caption;stage.textContent=f.caption;counter.textContent=(index+1)+' / '+r.frames.length;progress.max=r.frames.length;progress.value=index+1;prev.disabled=index===0;next.disabled=index===r.frames.length-1;phone.dataset.step=String(index+1)}
function render(){const l=key(),r=rows[l];if(current===l)return;stop();current=l;root.dataset.workComingLocale=l;root.dir=['AR','HE'].includes(l)?'rtl':'ltr';
 root.querySelectorAll('[data-work-coming-copy]').forEach(e=>e.textContent=r[e.dataset.workComingCopy]);root.querySelectorAll('[data-work-coming-cue]').forEach(e=>e.textContent=r.cues[Number(e.dataset.workComingCue)]);root.querySelectorAll('[data-work-coming-detail]').forEach(e=>e.textContent=r.details[Number(e.dataset.workComingDetail)]);document.querySelectorAll('[data-work-coming-nav]').forEach(e=>e.textContent=r.menu);
 if(!base.startsWith('../../'))root.querySelector('[data-work-coming-link]').href=r.route+'#work-interactive-guide';
 v.pause();v.poster=base+r.poster;v.querySelector('source').src=base+r.video;v.setAttribute('aria-label',r.title+' · '+r.help);v.load();prev.textContent=r.previous;next.textContent=r.next;progress.setAttribute('aria-label',r.help);show(0);label()
}
prev.addEventListener('click',()=>{stop();show(index-1)});next.addEventListener('click',()=>{stop();show(index+1)});
replay.addEventListener('click',()=>{if(timer){stop();return;}show(0);if(motion.matches||document.hidden)return;timer=setInterval(()=>{if(index>=rows[current].frames.length-1){stop();return;}show(index+1)},3500);label()});
mobile.addEventListener?.('change',()=>{stop();if(mobile.matches)v.pause()});motion.addEventListener?.('change',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pg:languagechange',render);window.addEventListener('pageshow',render);render();

