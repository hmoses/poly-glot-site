/* Bounded campaign attribution: no arbitrary query parameters, personal data or new tracking cookies. */
(function(){
'use strict';
const campaign='pg_202612_web_preview';
const contents=new Set(['us_en','sg_en','sg_zh','eg_ar','cn_zh']);
function read(){
 const q=new URLSearchParams(location.search);
 if(q.get('utm_source')!=='linkedin'||q.get('utm_medium')!=='organic_social'||q.get('utm_campaign')!==campaign||!contents.has(q.get('utm_content')))return null;
 return {source:'linkedin',medium:'organic_social',campaign,content:q.get('utm_content')};
}
function decorate(a){
 const c=read();if(!c)return;
 const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.endsWith('/web-preview.html'))return;
 u.searchParams.set('utm_source',c.source);u.searchParams.set('utm_medium',c.medium);u.searchParams.set('utm_campaign',c.campaign);u.searchParams.set('utm_content',c.content);a.href=u.href;
}
function update(){
 const code=String(window._pgI18n?.curLang?.()||document.documentElement.lang||'EN').toUpperCase().replace(/-/g,'_');
 const slug=({ZH:'zh-hans',ZH_HANS:'zh-hans',ZH_TW:'zh-hant',ZH_HANT:'zh-hant'})[code]||code.toLowerCase();
 for(const a of document.querySelectorAll('.pg-topic-web-preview')){
   const labels=window.PGWebPreviewCopy;
   if(labels?.[code]?.cta)a.textContent=labels[code].cta;
   // Topic pages are English routes with the language selector; localized previews are static.
   a.href=(/^[a-z]{2}(?:-[a-z]{4})?$/.test(slug)&&slug!=='en')?'lang/'+slug+'/web-preview.html':'web-preview.html';
 }
 document.querySelectorAll('a[href*="web-preview.html"]').forEach(decorate);
}
window.PGMarketingCampaign={read,decorate};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a)decorate(a)},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});else update();
window.addEventListener('pg:languagechange',update);
})();
