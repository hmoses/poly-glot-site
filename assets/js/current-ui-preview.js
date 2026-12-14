(function(){
'use strict';
const root=document.getElementById('pg-current-preview');if(!root)return;
const base='assets/img/current-ui/',screens=['askanyai','templates','magicstudio','howtouse','history'],devices=['mac','iphone','ipad'];
const sizes={mac:[1200,850],iphone:[390,844],ipad:[1024,768]};
let device=matchMedia('(max-width:768px)').matches?'iphone':'mac',screen='askanyai',labels=null;
const code=()=>String(window._pgI18n?.curLang?.()||'EN').toUpperCase().replace(/-/g,'_');
const byId=id=>document.getElementById(id);
const filename=(d,l,s)=>base+d+'-'+l+'-'+s+'.webp?v=original-magic-20261213';
function render(){
 const lang=labels?.[device]?.[code()]?code():'EN',names=labels?.[device]?.[lang]||['Ask Any AI','Templates','Magic Studio','How to Use','History'];
 root.dataset.device=device;
 root.dir=['AR','HE'].includes(lang)?'rtl':'ltr';
 root.lang=lang.replace('_','-').toLowerCase();
 root.querySelectorAll('button[data-device]').forEach(b=>{const active=b.dataset.device===device;b.setAttribute('aria-selected',String(active));b.setAttribute('aria-controls','pg-current-panel');b.tabIndex=active?0:-1;});
 root.querySelectorAll('[data-screen]').forEach((b,i)=>{b.textContent=names[i];const active=b.dataset.screen===screen;b.setAttribute('aria-selected',String(active));b.setAttribute('aria-controls','pg-current-panel');b.tabIndex=active?0:-1;});
 const path=filename(device,lang,screen),image=byId('pg-current-image'),alt='Poly-Glot AI Workspace — '+names[screens.indexOf(screen)];
 if(image.getAttribute('src')!==path)image.src=path;
 byId('pg-current-full-preview').scrollTop=0;
 image.removeAttribute('height');image.removeAttribute('width');image.alt=alt;
 root.dataset.screen=screen;
 byId('pg-current-full-preview').setAttribute('aria-label',names[screens.indexOf(screen)]);
 byId('pg-current-lang').textContent=lang.replace('_','-');
 const invitation=window._pgMacPreviewTabCTA?.invitations?.[lang]||'Click the tabs to view:';
 byId('pg-current-tap-hint').textContent='👇 '+invitation;

}
function choose(b){if(b.dataset.device)device=b.dataset.device;else if(b.dataset.screen)screen=b.dataset.screen;render();}
root.addEventListener('click',e=>{const b=e.target.closest('button[data-device],button[data-screen]');if(b)choose(b);});
root.addEventListener('keydown',e=>{const b=e.target.closest('button[data-device],button[data-screen]');if(!b)return;const list=[...b.parentElement.querySelectorAll('button')];let i=list.indexOf(b);if(e.key==='ArrowRight'||e.key==='ArrowDown')i=(i+1)%list.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')i=(i+list.length-1)%list.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=list.length-1;else return;e.preventDefault();choose(list[i]);list[i].focus();});

window.addEventListener('pg:languagechange',render);
fetch(base+'labels.json').then(r=>{if(!r.ok)throw Error('labels unavailable');return r.json();}).then(v=>{labels=v;render();}).catch(()=>render());
window.PGCurrentPreview={get state(){return{device,screen,language:code(),ready:!!labels}}};
render();
})();
