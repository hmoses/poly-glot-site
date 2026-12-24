'use strict';
// Generate read-only website previews from actual app sources, using fresh browser contexts.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {execFileSync}=require('node:child_process');
const dest=path.resolve('assets/img/standard-animation');fs.mkdirSync(dest,{recursive:true});
const home=process.env.HOME;
assert.match(process.env.PG_IOS_SOURCE||'',/^[a-f0-9]{40}$/);assert.match(process.env.PG_MAC_SOURCE||'',/^[a-f0-9]{40}$/);
const ios=process.env.PG_IOS_PUBLIC||path.join(home,'PolyGlot-gateway-ios-20261213/www');
const mac=process.env.PG_MAC_PUBLIC||path.join(home,'PolyGlot-gateway-mac-20261213/PolyGlotAI/PolyGlotAI/Resources/public');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),m=u.pathname.match(/^\/(ios|mac)\/(.*)$/);if(!m){res.writeHead(404).end();return;}
 const root=path.resolve(m[1]==='ios'?ios:mac),f=path.resolve(root,decodeURIComponent(m[2]||'index.html'));
 if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(f,(err,bytes)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(bytes);});
});
// Offline actual UI workflow. No external provider requests or production purchase state.
const targets=[['iphone','ios',390,844],['ipad','ios',1024,768],['mac','mac',1200,850]];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const b=await webkit.launch();
 try {
 const results=await Promise.all(targets.map(async([device,platform,width,height])=>{
  const page=await b.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await page.goto(origin+'/'+platform+'/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.PGCleanWorkspace&&window.pgDuoResponses&&document.getElementById('pgWorkspaceFooter'));
  await page.addStyleTag({content:'body{overflow:hidden!important} #toast,#pgNameModal,#pgOnboarding,#paywallOverlay,#pg-analytics-consent,#pgUpdatePrompt,#pg-release-announcement,#pg-manual-release-announcement,#pgGatewayRetry,#trialBanner,#pg-release-announcement-modal{display:none!important} *{animation:none!important;transition:none!important}'});
  const manifest={};
  const all=await page.evaluate(()=>Object.keys(pgRecoveryGuide));assert.equal(all.length,38);const codes=process.env.PG_CAPTURE_CODES?process.env.PG_CAPTURE_CODES.split(','):all;
  const save=async(code,step,id)=>{const f=path.join(dest,device+'-'+code+'-'+step); const r=await page.evaluate(id=>{const e=document.getElementById(id),q=e?.getBoundingClientRect();return q&&q.width>0&&q.height>0?[(q.left+q.width/2)/innerWidth,(q.top+q.height/2)/innerHeight]:null;},id);await page.screenshot({path:f+'.jpg',type:'jpeg',quality:92,animations:'disabled'});execFileSync('cwebp',['-quiet','-q','84',f+'.jpg','-o',f+'.webp']);fs.unlinkSync(f+'.jpg');return r;};
  for(const code of codes){
    const labels=await page.evaluate(code=>{window._hasPremiumAccess=()=>true;window._pgVerifyPremium=async()=>true;window._pgCriticalUpdateRequired=false;window._beginFirstSendTrial=async()=>true;window.PGDictation.guardSend=async()=>true;pgDuoResponses.close();closeSendToAI();_switchUILang(code);showTab(3);document.getElementById('polyglotGreeting')?.style.setProperty('display','none','important');const a=document.getElementById('createPromptArea');a.value='';a.dispatchEvent(new Event('input',{bubbles:true}));window.scrollTo(0,0);document.getElementById('s3').scrollTop=0;const c=PGHomeExperience.locales[code];return [c[0],c[1],c[2],c[3]];},code);
    const frames=[];
    async function frame(name,id,step){const point=await save(code,name,id);frames.push({name,point:point&&point.every(v=>v>=0&&v<=1)?point:null,step});}
    await frame('empty','createPromptArea',0);
    await page.evaluate(()=>{const a=document.getElementById('createPromptArea');a.value=Array.from(_t('demoPrompt')).slice(0,Math.ceil(Array.from(_t('demoPrompt')).length*.45)).join('');a.dispatchEvent(new Event('input',{bubbles:true}));});
    await frame('typing','createPromptArea',0);
    await page.evaluate(()=>{const a=document.getElementById('createPromptArea');a.value=_t('demoPrompt');a.dispatchEvent(new Event('input',{bubbles:true}));});
    await frame('prompt','createSendBtn',0);
    await page.evaluate(async()=>{await _createSend();for(const k of Object.keys(_compareSelected))_toggleCompareProvider(k);});
    await page.locator('#sendAISheet:visible').first().waitFor({state:'visible'});
    await frame('providers-empty','cmpChk_chatgpt',1);
    await page.evaluate(()=>_toggleCompareProvider('chatgpt'));
    await frame('provider-one','cmpChk_claude',1);
    await page.evaluate(()=>{_toggleCompareProvider('claude');const tmp=document.getElementById('pgTemporaryCompare');if(tmp)tmp.checked=true;});
    await page.locator('#sendAISheet').waitFor({state:'visible'});
    await frame('providers','cmpSendBtn',1);
    await page.evaluate(async()=>{await _sendCompareAll();});
    await page.locator('#pgDuoCards .pg-duo-card').first().waitFor({state:'visible'});
    assert.equal(await page.locator('#pgDuoCards .pg-duo-card').count(),2,device+' '+code);
    await frame('collect','pgDuoCards',2);
    await page.evaluate(code=>{if(!pgDuoResponses.importShared('chatgpt',_t('demoResp1'),'website-animation-chatgpt-'+code))throw Error('Sample import failed');document.getElementById('pgDuoCards').scrollIntoView({block:'start',behavior:'instant'});},code);
    await frame('collected-one','pgDuoCards',2);
    await page.evaluate(code=>{if(!pgDuoResponses.importShared('claude',_t('demoResp2'),'website-animation-claude-'+code))throw Error('Sample import failed');document.getElementById('pgDuoCards').scrollIntoView({block:'start',behavior:'instant'});},code);
    await frame('results','pgDuoCards',3);
    manifest[code]={labels,frames,title:await page.evaluate(code=>pgCompareDemoTitles[code]||pgCompareDemoTitles.EN,code)};
    console.log('DEMO',device,code,frames.length);
  }
  await page.close();return [device,manifest];
 }));
 fs.writeFileSync(path.join(dest,process.env.PG_CAPTURE_CODES?'pilot.json':'manifest.json'),JSON.stringify({sampleOnly:true,source:{ios:process.env.PG_IOS_SOURCE,mac:process.env.PG_MAC_SOURCE},devices:Object.fromEntries(results)}));
 console.log('CAPTURED actual UI animation frames');
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
