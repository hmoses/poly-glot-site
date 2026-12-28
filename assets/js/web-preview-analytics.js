/* Public informational preview only: consent-gated Google Analytics. */
(function(){
'use strict';
const KEY='pg_web_preview_google_consent_v1', ID='G-MECD55W2RG';
const ctl=document.querySelector('[data-preview-analytics]');
if(!ctl)return;
const allow=ctl.querySelector('[data-analytics-allow]'),deny=ctl.querySelector('[data-analytics-deny]');
let started=false,enabled=false;
function load(){
 if(started)return;started=true;
 window.dataLayer=window.dataLayer||[];
 window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
 window['ga-disable-'+ID]=false;
 gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 gtag('js',new Date());
 const c=window.PGMarketingCampaign?.read();
 gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,ignore_referrer:false,...(c?{campaign_source:c.source,campaign_medium:c.medium,campaign_name:c.campaign,campaign_content:c.content}:{})});
 const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(tag);
}
function track(event,params={}){
 if(!enabled||!started)return;
 gtag('event',event,{page_location:document.querySelector('link[rel=canonical]').href,page_referrer:'',content_group:'web_preview',site_language:document.documentElement.lang,...params});
}
function change(value,store){
 enabled=value;window['ga-disable-'+ID]=!value;
 if(store)try{localStorage.setItem(KEY,value?'yes':'no')}catch(_){}
 allow.setAttribute('aria-pressed',String(value));deny.setAttribute('aria-pressed',String(!value));
 if(value){load();gtag('consent','update',{analytics_storage:'granted'});track('page_view');}
 else if(started){gtag('consent','update',{analytics_storage:'denied'});for(const c of document.cookie.split(';')){const k=c.split('=')[0].trim();if(k==='_ga'||k.startsWith('_ga_')){document.cookie=k+'=; Max-Age=0; path=/';document.cookie=k+'=; Max-Age=0; path=/; domain='+location.hostname;}}}
}
allow.addEventListener('click',()=>{if(!enabled)change(true,true)});
deny.addEventListener('click',()=>change(false,true));
try{if(localStorage.getItem(KEY)==='yes')change(true,false)}catch(_){}
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.matches('.pg-web-preview-apple,.pg-web-coming-soon-native')){track('web_preview_native_click');track('app_store_click',{cta_placement:'web_preview'});}else if(a.matches('[href="#web-preview-demos"]'))track('web_preview_demo_open');else if(a.matches('.pg-web-preview-lang-option'))track('web_preview_language_select')});
document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement)track('web_preview_demo_play')},true);
})();
