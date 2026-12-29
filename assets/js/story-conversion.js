/* Marketing narrative is separate from product facts, subscription rules and provider access. */
(function(w,d){'use strict';
let copy;
function language(){return String(w._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');}
function render(){
 if(!copy)return;const c=language(),lines=copy[c]||copy.EN;
 d.querySelectorAll('[data-pg-story]').forEach(el=>{const t=lines[Number(el.dataset.pgStory)];if(t&&el.textContent!==t)el.textContent=t;el.dir=['AR','HE'].includes(c)?'rtl':'ltr';});
}
w.PGStorySite={get ready(){return !!copy;}};
// Keep the mobile CTA available along the sales journey, but never cover
// the actual device UI while either animated demo is in view.
const sticky=d.querySelector('.pg-sticky-download'),screens=[...d.querySelectorAll('.pg-live-iphone-screen,#pg-actual-site-demo .pg-demo-screen,.pg-localization-screen')];
if(sticky&&screens.length&&'IntersectionObserver' in w){
 const visible=new Map();let inlineVisible=false;
 const mobile=w.matchMedia('(max-width:768px)');
 function sync(){
  const hide=mobile.matches&&(inlineVisible||[...visible.values()].some(Boolean));
  sticky.classList.toggle('pg-story-demo-hidden',hide);
  if(hide){sticky.setAttribute('aria-hidden','true');sticky.tabIndex=-1;}else{sticky.removeAttribute('aria-hidden');sticky.removeAttribute('tabindex');}
 }
 const observer=new IntersectionObserver(items=>{for(const e of items)visible.set(e.target,e.isIntersecting&&e.intersectionRatio>.1);sync();},{threshold:[0,.1,.25]});
 screens.forEach(e=>observer.observe(e));
 // Avoid showing two identical download controls while the in-flow final CTA
 // is fully visible inside the unobscured mobile viewport. Restore on scroll.
 const finalCTA=d.querySelector('#pg-final-cta a');
 if(finalCTA)new IntersectionObserver(items=>{inlineVisible=items.some(e=>e.isIntersecting&&e.intersectionRatio>=.95);sync();},{rootMargin:'-115px 0px -76px 0px',threshold:[0,.95,1]}).observe(finalCTA);
 mobile.addEventListener?.('change',sync);
}
w.addEventListener('pg:languagechange',render);w.addEventListener('pageshow',render);
fetch('assets/js/story-copy.json?v=20261224-classic-hero').then(r=>{if(!r.ok)throw Error('story localization');return r.json();}).then(o=>{copy=o;render();}).catch(()=>{});
})(window,document);
