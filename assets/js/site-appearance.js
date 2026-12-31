'use strict';
(()=> {
 const key='polyglot-site-appearance-v1',allowed=['brand','system','dark','light'], media=matchMedia('(prefers-color-scheme: light)'), root=document.documentElement;
 let choice='brand';try{const saved=localStorage.getItem(key);if(allowed.includes(saved))choice=saved;}catch{}
 function locale(){return String(window._pgI18n?.curLang?.()||root.lang||'EN').toUpperCase().replace(/-/g,'_').replace('ZH_HANT','ZH_TW').replace('ZH_HANS','ZH');}
 function apply(){root.dataset.appearance=choice==='system'?(media.matches?'light':'dark'):choice;}
 apply();
 function setup(){
  const menu=document.querySelector('#pg-mobile-menu');
  const host=menu||document.querySelector('.pg-web-preview-header')||document.querySelector('.nav-inner')||document.querySelector('.pg-locale-brand')?.parentElement||document.querySelector('header .wrap nav')||document.querySelector('nav .container')||document.querySelector('body > nav')||document.querySelector('body > header')||document.body;
  const select=document.createElement('select');select.id='pg-site-appearance';select.className='pg-site-appearance';select.dataset.noTranslate='';
  const wrap=document.createElement('div');wrap.className='pg-site-appearance-wrap';wrap.dataset.noTranslate='';
  const lab=document.createElement('label');lab.htmlFor=select.id;lab.className='pg-site-appearance-label';wrap.append(lab,select);
  for(const v of allowed){const opt=document.createElement('option');opt.value=v;select.append(opt);}
  const brand=host.querySelector('.pg-web-preview-brand,.nav-brand,.pg-locale-brand');
  if(menu){const li=document.createElement('li');li.className='pg-site-appearance-menu';li.append(wrap);menu.append(li);}
  else if(brand&&brand.classList.contains('pg-locale-brand'))brand.after(wrap);else if(host===document.body)host.prepend(wrap);else host.append(wrap);
  if(host===document.body)wrap.classList.add('pg-site-appearance-standalone');
  function labels(){const map=window.PGSiteAppearanceLocales||{},s=map[locale()]||map.EN;if(!s)return;lab.textContent=s.label;select.title=s.label;select.setAttribute('aria-label',s.label);for(const o of select.options)o.textContent=s[o.value];select.value=choice;}
  labels();select.addEventListener('change',()=>{if(!allowed.includes(select.value))return;choice=select.value;try{localStorage.setItem(key,choice);}catch{}apply();});
  window.addEventListener('pg:languagechange',labels);
  new MutationObserver(labels).observe(root,{attributes:true,attributeFilter:['lang']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 const changed=()=>{if(choice==='system')apply();};if(media.addEventListener)media.addEventListener('change',changed);else if(media.addListener)media.addListener(changed);
})();
