'use strict';
// Generate read-only website previews from actual app sources, using fresh browser contexts.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {execFileSync}=require('node:child_process');
const dest=path.resolve('assets/img/current-ui');fs.mkdirSync(dest,{recursive:true});
const home=process.env.HOME;
const ios=process.env.PG_IOS_PUBLIC||path.join(home,'PolyGlot-gateway-ios-20261213/www');
const mac=process.env.PG_MAC_PUBLIC||path.join(home,'PolyGlot-gateway-mac-20261213/PolyGlotAI/PolyGlotAI/Resources/public');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),m=u.pathname.match(/^\/(ios|mac)\/(.*)$/);if(!m){res.writeHead(404).end();return;}
 const root=path.resolve(m[1]==='ios'?ios:mac),f=path.resolve(root,decodeURIComponent(m[2]||'index.html'));
 if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(f,(err,bytes)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(bytes);});
});
const targets=[['iphone','ios',390,844],['ipad','ios',1024,768],['mac','mac',1200,850]];
const tabs=[['askanyai','s3'],['templates','s0'],['magicstudio','s3'],['howtouse','s1'],['history','s2']];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const b=await webkit.launch();
 try{
 const manifests=await Promise.all((process.env.PG_CAPTURE_HERO_ONLY?targets.filter(x=>x[0]==='iphone'):targets).map(async([device,platform,width,height])=>{
 const page=await b.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await page.goto(origin+'/'+platform+'/index.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.pgRecoveryGuide&&window.pgDuoResponses&&document.getElementById('pg-magic-launch'),{timeout:15000});
 const codes=await page.evaluate(()=>Object.keys(pgRecoveryGuide));assert.equal(codes.length,38);
 const manifest={};
 await page.addStyleTag({content:'body{overflow:hidden!important} #toast,#pgNameModal,#pgOnboarding,#paywallOverlay,#pg-analytics-consent,#pgUpdatePrompt,#pg-release-announcement,#pg-manual-release-announcement,#pgGatewayRetry,#trialBanner,#pg-release-announcement-modal{display:none!important} *{animation:none!important;transition:none!important}'});
 for(const lang of codes){
 await page.evaluate(code=>{_switchUILang(code);},lang);
 // Wait until asynchronous local template catalog is rendered.
 await page.waitForTimeout(160);
 const labels=await page.evaluate(()=>[...document.querySelectorAll('.tabs .tab')].map(x=>x.innerText.trim()));
 assert.equal(labels.length,4,device+' '+lang);
 manifest[lang]=[labels[0],labels[1],(await page.locator('#pg-magic-launch').getAttribute('title'))||'Magic Studio',labels[2],labels[3]];
 if(device==='iphone'){
  await page.setViewportSize({width:430,height:932});
  await page.evaluate(()=>{
   document.querySelectorAll('.screen').forEach(x=>{x.classList.toggle('active',x.id==='s3');x.scrollTop=0;});
   document.querySelectorAll('.tabs .tab').forEach((x,i)=>x.classList.toggle('active',i===0));
   document.getElementById('polyglotGreeting')?.style.setProperty('display','none','important');
   document.getElementById('createPromptArea').value='';
   document.getElementById('app').scrollTop=0;window.scrollTo(0,0);
  });
  const f=path.join(dest,'iphone-'+lang+'-hero');
  await page.screenshot({path:f+'.jpg',type:'jpeg',quality:92,animations:'disabled'});
  execFileSync('cwebp',['-quiet','-q','88',f+'.jpg','-o',f+'.webp']);fs.unlinkSync(f+'.jpg');
 }
 if(process.env.PG_CAPTURE_HERO_ONLY)continue;
 for(const [tab,id] of tabs){
 if(process.env.PG_CAPTURE_ASK_ONLY&&tab!=='askanyai')continue;
 const captureHeight=(tab==='askanyai'||tab==='magicstudio')?height+400:height;
 await page.setViewportSize({width,height:captureHeight});
 await page.evaluate(({id,tab})=>{
 const all=['s3','s0','s1','s2'];
 document.querySelectorAll('.screen').forEach(x=>{x.classList.toggle('active',x.id===id);x.scrollTop=0;});
 document.querySelectorAll('.tabs .tab').forEach((x,i)=>x.classList.toggle('active',all[i]===id));
 const e=document.getElementById(id);if(!e)throw Error('Missing screen '+id);
 document.getElementById('polyglotGreeting')?.style.setProperty('display','none','important');
 const prompt=document.getElementById('createPromptArea');if(prompt)prompt.value='';
 if(tab==='history'&&typeof _renderHistory==='function')_renderHistory();
 // Illustrate the subscribed catalog in this offline, throwaway preview only.
 // The app source and all production entitlement checks remain unchanged.
 if(tab==='templates'){const old=window._hideProCatalog;try{window._hideProCatalog=()=>false;renderGrid('');}finally{window._hideProCatalog=old;}if(!document.querySelector('#tplGrid .tpl-card'))throw Error('Template catalog not rendered');}
 if(tab==='howtouse'){window.PGWorkflowGuide?.refresh();if(typeof _demoStart==='function')_demoStart();}
 document.querySelectorAll('#s1 details').forEach(d=>d.open=false);
 window.scrollTo(0,0);document.getElementById('app').scrollTop=0;
 },{id,tab});
 if(tab==='askanyai'){const visible=await page.evaluate(()=>{const btn=document.querySelector('#createActionRow button[onclick*="_createSend"]');return !!btn&&btn.getBoundingClientRect().bottom<=innerHeight;});assert(visible,device+' '+lang+' Send control must be captured');}
 const f=path.join(dest,device+'-'+lang+'-'+tab);
 if(tab==='magicstudio'){
  // Static, offline marketing fixture: render the real editor without initiating
  // a purchase or external AI request. No production code or entitlement changes.
  await page.evaluate(async()=>{const verify=window._pgVerifyPremium,has=window._hasPremiumAccess;try{window._pgVerifyPremium=async()=>true;window._hasPremiumAccess=()=>true;await document.getElementById('pg-magic-launch').onclick();}finally{window._pgVerifyPremium=verify;window._hasPremiumAccess=has;}});
  const panel=page.locator('#pg-magic-overlay > section');await panel.waitFor({state:'visible'});
  await panel.screenshot({path:f+'.jpg',type:'jpeg',quality:90,animations:'disabled'});
  await page.evaluate(()=>document.getElementById('pg-magic-close').click());
 }else{
  const top=await page.locator('.tabs').evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom));
  await page.screenshot({path:f+'.jpg',type:'jpeg',quality:90,animations:'disabled',clip:{x:0,y:top,width,height:captureHeight-top}});
 }execFileSync('cwebp',['-quiet','-q','84',f+'.jpg','-o',f+'.webp']);fs.unlinkSync(f+'.jpg');
 }
 if(lang==='EN'||lang==='AM')console.log('CAPTURE',device,lang);
 }
 await page.close();return [device,manifest];
 }));
 const labels=Object.fromEntries(manifests);
 if(!process.env.PG_CAPTURE_HERO_ONLY)fs.writeFileSync(path.join(dest,'labels.json'),JSON.stringify(labels));
 console.log('CAPTURED',process.env.PG_CAPTURE_HERO_ONLY?38:3*38*5+38,'current UI views');
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
