/* Public release data is never derived from pending or preview builds. */
(function(root){
'use strict';
const validVersion=v=>typeof v==='string'&&/^\d+(?:\.\d+){0,3}$/.test(v);
const positiveBuild=b=>/^\d+$/.test(String(b))&&Number.isSafeInteger(Number(b))&&Number(b)>0;
const states=new Set(['READY_FOR_SALE','READY_FOR_DISTRIBUTION']);
function verified(snapshot,baseline,now=Date.now()){
 const date=Date.parse(snapshot?.checked_at);
 if(snapshot?.schema!==1||snapshot.source!=='app_store_connect'||!Number.isFinite(date)||date>now+300000||now-date>48*3600000)return {};
 const result={};
 for(const p of ['ios','macos']){
  const v=snapshot.platforms?.[p]?.public;
  const floor=Number(baseline?.[p]?.latestBuild||0);
  if(v&&validVersion(v.version)&&positiveBuild(v.build)&&states.has(v.state)&&Number(v.build)>=floor)result[p]={version:v.version,build:Number(v.build),checked_at:snapshot.checked_at};
 }
 return result;
}
// The existing Apple-verified site sync can be newer than the dashboard snapshot.
function verifiedBaseline(baseline,now=Date.now()){
 const date=Date.parse(baseline?.lastPublicReleaseSync);
 if(baseline?.appStoreId!=='6804499285'||baseline.source!=='Apple App Store Connect READY_FOR_SALE (verified per platform)'||!Number.isFinite(date)||date>now+300000||now-date>48*3600000)return {};
 const result={};
 for(const p of ['ios','macos']){
  const v=baseline[p];
  if(v&&validVersion(v.version)&&positiveBuild(v.latestBuild))result[p]={version:v.version,build:Number(v.latestBuild),checked_at:baseline.lastPublicReleaseSync};
 }
 return result;
}
function selectPublic(snapshot,baseline,now=Date.now()){
 const result=verifiedBaseline(baseline,now);
 for(const [p,v] of Object.entries(verified(snapshot,baseline,now))){
  if(!result[p]||v.build>result[p].build||(v.build===result[p].build&&Date.parse(v.checked_at)>=Date.parse(result[p].checked_at)))result[p]=v;
 }
 return result;
}
if(typeof module!=='undefined'&&module.exports)module.exports={verified,verifiedBaseline,selectPublic};
if(!root.document)return;
const $=selector=>document.querySelectorAll(selector);
const read=async url=>{try{const r=await fetch(url,{cache:'no-cache'});return r.ok?await r.json():null;}catch(e){return null;}};
const base=document.querySelector('meta[name="pg-site-root"]')?.content||'./';
const site=new URL(base,location.href);
let baseline,preview,current={};
function paint(){
 const ios=preview?.ios,mac=preview?.macos;
 if(ios&&validVersion(ios.version))$('[data-pg-capture="ios"]').forEach(e=>{e.textContent='iOS '+ios.version;});
 if(ios&&mac&&validVersion(ios.version)&&validVersion(mac.version))$('[data-pg-capture-pair]').forEach(e=>{
   const l=root.PGAcquisitionCopy?.[root._pgI18n?.curLang?.()||'EN']?.[3]||'App preview';
   e.textContent=l+' · iOS '+ios.version+' · macOS '+mac.version;
 });
 for(const p of ['ios','macos'])$('[data-pg-release="'+p+'"]').forEach(e=>{
  const label=p==='ios'?'iOS / iPadOS':'macOS';
  e.textContent=label+' · '+(current[p]?'v'+current[p].version+' · ':'')+'App Store';
 });
}
async function refresh(){
 const [a,b,c]=await Promise.all([read(new URL('public-app-versions.json',site)),read(new URL('assets/img/current-ui/preview-release.json',site)),read('https://raw.githubusercontent.com/hmoses/poly-glot-dashboard/main/data/release-status.json')]);
 baseline=a;preview=b;current=selectPublic(c,baseline);paint();
}
root.addEventListener('pg:languagechange',paint);root.addEventListener('pageshow',refresh);refresh();
})(typeof window!=='undefined'?window:globalThis);
