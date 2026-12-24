/* Localized, replayable illustration of streaming. No AI request or API credentials. */
(function(w,d){'use strict';
const root=d.getElementById('pg-live-stream');if(!root)return;
const motion=w.matchMedia('(prefers-reduced-motion: reduce)');
let locales=null,timer=null,played=false,observer=null;
function lang(){return String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');}
function render(){
 const code=lang(),v=locales?.[code]||locales?.EN;
 if(v){d.querySelectorAll('[data-pg-premium]').forEach(el=>{el.textContent=v[+el.dataset.pgPremium];el.dir=['AR','HE'].includes(code)?'rtl':'ltr';});}
 const policy=w._pgSubscriptionFunnel?.policy?.[code];
 if(policy)d.querySelectorAll('[data-pg-premium-policy]').forEach(el=>{el.textContent=policy.slice(2,4).join(' ');});
}
function finish(){clearTimeout(timer);timer=null;root.dataset.pgAnimation='complete';}
function replay(){finish();played=true;if(motion.matches||d.hidden)return;root.dataset.pgAnimation='ready';void root.offsetWidth;root.dataset.pgAnimation='running';timer=setTimeout(finish,3000);}
root.querySelector('.pg-demo-replay').addEventListener('click',replay);
if('IntersectionObserver' in w){observer=new IntersectionObserver(items=>{if(items.some(e=>e.isIntersecting)&&!played){observer.disconnect();replay();}},{threshold:.18});observer.observe(root);}
else finish();
motion.addEventListener?.('change',finish);
d.addEventListener('visibilitychange',()=>{if(d.hidden)finish();});
w.addEventListener('pg:languagechange',()=>{finish();render();});
w.addEventListener('pageshow',render);
fetch('assets/js/premium-copy.json?v=20261224').then(r=>{if(!r.ok)throw Error('premium locale copy');return r.json();}).then(c=>{locales=c;render();}).catch(()=>{});
render();
// Ensure the existing FAQ questions remain keyboard-operable without changing their localization keys.
d.querySelectorAll('#faq .faq-q:not([role])').forEach(el=>{el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-expanded','false');el.addEventListener('click',()=>el.setAttribute('aria-expanded',String(el.parentElement.querySelector('.faq-a')?.classList.contains('open'))));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});});
w.PGPremiumSite={get ready(){return !!locales;},get animation(){return root.dataset.pgAnimation;}};
})(window,document);
