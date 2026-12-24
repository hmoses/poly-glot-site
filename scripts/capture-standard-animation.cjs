'use strict';
// Generate read-only website previews from actual app sources, using fresh browser contexts.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {execFileSync}=require('node:child_process');
const story=require('../assets/js/story-copy.json');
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
  const save=async(code,step,id)=>{const f=path.join(dest,device+'-'+code+'-'+step); const r=await page.evaluate(id=>{const e=document.getElementById(id)||document.querySelector(id),q=e?.getBoundingClientRect();return q&&q.width>0&&q.height>0?[(q.left+q.width/2)/innerWidth,(q.top+q.height/2)/innerHeight]:null;},id);await page.screenshot({path:f+'.jpg',type:'jpeg',quality:92,animations:'disabled'});execFileSync('cwebp',['-quiet','-q','84',f+'.jpg','-o',f+'.webp']);fs.unlinkSync(f+'.jpg');return r;};
  for(const code of codes){
    const labels=await page.evaluate(code=>{
      window._hasPremiumAccess=()=>true;window._pgVerifyPremium=async()=>true;window._pgCriticalUpdateRequired=false;
      window._beginFirstSendTrial=async()=>true;window.PGDictation.guardSend=async()=>true;
      // Test-only verified entitlement in an isolated offline browser; never alters app source.
      window._checkAppTrial=async()=>{_trialChecked=true;};window.checkProStatus=async()=>{_proChecked=true;_isPro=true;};
      _trialChecked=true;_proChecked=true;_isPro=true;
      pgDuoResponses.close();closeSendToAI();_createPromptText='';curTpl=null;
      document.getElementById('sEditor').classList.remove('active');document.querySelector('#s0 .search-input').value='';_activeGoal='all';localStorage.removeItem('pg_template_drafts_v1');
      _switchUILang(code);showTab(3);window.scrollTo(0,0);
      const c=PGHomeExperience.locales[code];return [c[0],c[1],c[2],c[3]];
    },code);
    await page.waitForFunction(c=>c==='EN'||!!_tplLang[c],code);
    const frames=[];
    async function frame(name,id,step,delay=2800){const point=await save(code,name,id);frames.push({name,point:point&&point.every(v=>v>=0&&v<=1)?point:null,step,delay});}
    const createTab=page.locator('.tab[onclick="showTab(0)"]');
    await createTab.click();
    await page.evaluate(()=>{document.getElementById('s0').scrollTop=0;document.querySelector('#s0 .search-input').value='';renderGrid('');});
    await page.locator('#s0.active .tpl-card').first().waitFor({state:'visible'});
    assert(await createTab.evaluate(e=>e.classList.contains('active')),device+' '+code+' Create tab');
    await frame('create-tab','.tab[onclick="showTab(0)"]',0,2800);
    // Search the real catalog; LinkedIn is a canonical template title, not synthetic UI.
    await page.locator('#s0 .search-input').fill('LinkedIn');
    const card=page.locator('#tplGrid [data-tpl="LinkedIn Post Writer"]');
    await page.waitForTimeout(450);await card.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await frame('templates','#tplGrid [data-tpl="LinkedIn Post Writer"]',0,3200);
    if(process.env.PG_CAPTURE_CATALOG_ONLY){manifest[code]={frames};console.log('CATALOG',device,code);continue;}
    await card.evaluate(e=>e.click());
    await page.locator('#sEditor.active #eBody .field-input').first().waitFor({state:'visible'});
    assert(await createTab.evaluate(e=>e.classList.contains('active')),device+' '+code+' Create remains selected');
    await page.waitForTimeout(350);await page.evaluate(()=>{document.querySelectorAll('#sEditor .field-input').forEach(e=>{e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));});});
    const fields=await page.locator('#sEditor .field-input').evaluateAll(es=>es.map(e=>e.dataset.key));
    assert.deepEqual(fields,['topic','tone','goal','length','cta'],device+' '+code+' real template fields');
    const field=k=>page.locator('#sEditor [data-key="'+k+'"]');
    const tone=await page.evaluate(()=>{const hint=_fieldHintT('tone','professional');return hint&&hint.length<65?hint:'Professional';});
    const values={topic:story[code][0],tone:code==='EN'?'Professional':tone,goal:story[code][2],length:'150–200',cta:story[code][1]};
    await field('topic').evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));
    await frame('template-selected','#sEditor [data-key="topic"]',0,2800);
    await field('topic').fill(values.topic);
    await field('tone').evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));
    await frame('fields-one','#sEditor [data-key="tone"]',0,2800);
    await field('tone').fill(values.tone);await field('goal').fill(values.goal);
    await field('goal').evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));
    await frame('fields-more','#sEditor [data-key="goal"]',0,2800);
    await field('length').fill(values.length);await field('cta').fill(values.cta);
    await field('cta').evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));
    await frame('fields-filled','#sEditor [data-key="cta"]',0,3200);
    for(const key of fields)assert.equal(await field(key).inputValue(),values[key],device+' '+code+' filled '+key);
    const send=page.locator('#sEditor [onclick="openSendToAI()"]');
    await send.evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));
    await page.evaluate(()=>document.activeElement?.blur());
    assert(await send.isVisible(),device+' '+code+' template Send');
    await frame('prompt','#sEditor [onclick="openSendToAI()"]',0,3200);
    const prompt=await page.evaluate(()=>buildPrompt());assert(prompt.includes(values.topic)&&prompt.includes(values.cta)&&!prompt.includes('{{'),device+' '+code+' built template prompt');
    await send.click();
    await page.locator('#sendAISheet:visible').first().waitFor({state:'visible'});
    // Record actual picker partway up its entrance and then fully open.
    await page.locator('#sendAISheet').evaluate(e=>e.style.translate='0 55%');
    await frame('menu-opening','#sendAISheet',1,300);
    await page.locator('#sendAISheet').evaluate(e=>e.style.removeProperty('translate'));
    await page.evaluate(()=>{for(const k of Object.keys(_compareSelected))_toggleCompareProvider(k);});
    await page.locator('#sendAISheet:visible').first().waitFor({state:'visible'});
    await frame('providers-empty','cmpChk_chatgpt',1,3200);
    await page.evaluate(()=>_toggleCompareProvider('chatgpt'));
    await frame('provider-one','cmpChk_claude',1,2800);
    await page.evaluate(()=>{_toggleCompareProvider('claude');const tmp=document.getElementById('pgTemporaryCompare');if(tmp)tmp.checked=true;});
    await page.locator('#sendAISheet').waitFor({state:'visible'});
    await frame('providers','cmpSendBtn',1,3200);
    await page.evaluate(async()=>{await _sendCompareAll();});
    await page.locator('#pgDuoCards .pg-duo-card').first().waitFor({state:'visible'});
    assert.equal(await page.locator('#pgDuoCards .pg-duo-card').count(),2,device+' '+code);
    assert.equal(await page.evaluate(()=>pgDuoResponses.current().prompt),prompt,device+' '+code+' same template prompt reaches compare');
    await frame('collect','pgDuoCards',2,3500);
    await page.evaluate(({code,text})=>{if(!pgDuoResponses.importShared('chatgpt',text,'website-animation-chatgpt-'+code))throw Error('Sample import failed');document.getElementById('pgDuoCards').scrollIntoView({block:'start',behavior:'instant'});},{code,text:story[code][0]+'\n\n'+story[code][1]+'\n\n'+story[code][3]});
    await frame('collected-one','pgDuoCards',2);
    await page.evaluate(({code,text})=>{if(!pgDuoResponses.importShared('claude',text,'website-animation-claude-'+code))throw Error('Sample import failed');document.getElementById('pgDuoCards').scrollIntoView({block:'start',behavior:'instant'});},{code,text:story[code][2]+'\n\n'+story[code][4]+'\n\n'+story[code][5]});
    await frame('results','pgDuoCards',3);
    manifest[code]={labels,frames,template:{name:'LinkedIn Post Writer',fields,createTabSelected:true,sendMenuOpened:true,samePrompt:true},title:await page.evaluate(code=>pgCompareDemoTitles[code]||pgCompareDemoTitles.EN,code)};
    console.log('DEMO',device,code,frames.length);
  }
  await page.close();return [device,manifest];
 }));
 if(process.env.PG_CAPTURE_CATALOG_ONLY){
  const file=path.join(dest,'manifest.json'),m=JSON.parse(fs.readFileSync(file));
  for(const [device,locales] of results)for(const [code,data] of Object.entries(locales)){const entry=m.devices[device][code];entry.frames.splice(0,2,...data.frames);}
  fs.writeFileSync(file,JSON.stringify(m));
 }else fs.writeFileSync(path.join(dest,process.env.PG_CAPTURE_CODES?'pilot.json':'manifest.json'),JSON.stringify({sampleOnly:true,source:{ios:process.env.PG_IOS_SOURCE,mac:process.env.PG_MAC_SOURCE},devices:Object.fromEntries(results)}));
 console.log('CAPTURED actual UI animation frames');
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
