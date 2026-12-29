(function(){'use strict';
for(const guide of document.querySelectorAll('[data-expanded-work-guide]')){
 const stages=[...guide.querySelectorAll('[data-guide-step]')],previous=guide.querySelector('[data-guide-prev]'),next=guide.querySelector('[data-guide-next]'),counter=guide.querySelector('[data-guide-counter]'),caption=guide.querySelector('[data-guide-caption]'),mobile=guide.querySelector('[data-guide-primary] source'),img=guide.querySelector('[data-guide-primary] img'),continuation=guide.querySelector('[data-guide-continuation]'),extra=continuation?.querySelector('img'),layout=window.matchMedia('(max-width: 700px)');
 let index=0;if(!stages.length||!previous||!next||!counter||!caption||!mobile||!img)continue;
 const showExtra=()=>{if(!continuation||!extra)return;const s=stages[index],src=layout.matches?s.dataset.mobileContinuation:s.dataset.desktopContinuation;continuation.hidden=!src;if(src){extra.src=src;extra.alt=s.dataset.caption;}else{extra.removeAttribute('src');extra.alt='';}};
 const show=n=>{index=Math.max(0,Math.min(stages.length-1,n));const stage=stages[index],label=stage.dataset.caption;mobile.srcset=stage.dataset.mobile;img.src=stage.dataset.desktop;img.alt=label;caption.textContent=label;showExtra();counter.textContent=(index+1)+' / '+stages.length;previous.disabled=index===0;next.disabled=index===stages.length-1;for(let i=0;i<stages.length;i++){if(i===index)stages[i].setAttribute('aria-current','step');else stages[i].removeAttribute('aria-current');}};
 previous.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));for(let i=0;i<stages.length;i++)stages[i].addEventListener('click',()=>show(i));layout.addEventListener?.('change',showExtra);show(0);guide.dataset.guideReady='true';
}
})();
