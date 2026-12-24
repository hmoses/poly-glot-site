'use strict';
// Captures the actual iOS web UI in isolated browser contexts, never a provider request.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {execFileSync}=require('node:child_process');
const source=path.resolve(process.env.PG_IOS_PUBLIC||'../www');
const dest=path.resolve('assets/img/live-iphone');fs.mkdirSync(dest,{recursive:true});
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let f=path.resolve(source,decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1)||'index.html');if(!f.startsWith(source+path.sep)){res.writeHead(403).end();return;}fs.readFile(f,(e,b)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(b);});});
const width=430,height=932;
assert.match(process.env.PG_IOS_SOURCE||'',/^[0-9a-f]{40}$/,'Set PG_IOS_SOURCE to the checked-out iOS source commit');
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await webkit.launch();try{
async function newPage(){const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
await page.goto(origin+'/index.html',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>window.pgDuoResponses&&window.PGCleanWorkspace&&document.getElementById('pgLiveAskEntry'));
await page.addStyleTag({content:'body{overflow:hidden!important} #toast,#pgNameModal,#pgOnboarding,#paywallOverlay,#pg-analytics-consent,#pgUpdatePrompt,#pg-release-announcement,#pg-manual-release-announcement,#pgGatewayRetry,#trialBanner,#pg-release-announcement-modal{display:none!important} *{animation:none!important;transition:none!important}'});
return page;}
const initial=await newPage();const all=await initial.evaluate(()=>Object.keys(pgRecoveryGuide));assert.equal(all.length,38);await initial.close();
const codes=process.env.PG_CAPTURE_CODES?process.env.PG_CAPTURE_CODES.split(','):all;
let manifest={};
for(const code of codes){
 const page=await newPage();
 await page.evaluate(code=>{
 window._hasPremiumAccess=()=>true;window._pgVerifyPremium=async()=>true;window._pgCriticalUpdateRequired=false;window._beginFirstSendTrial=async()=>true;window.PGDictation.guardSend=async()=>true;
 if(document.getElementById('pgLiveSetup')&&!document.getElementById('pgLiveSetup').hidden)document.getElementById('pgLiveSetupClose').click();
 pgDuoResponses.close();closeSendToAI();_switchUILang(code);showTab(3);
 document.getElementById('polyglotGreeting')?.style.setProperty('display','none','important');
 const prompt=document.getElementById('createPromptArea');prompt.value='';prompt.dispatchEvent(new Event('input',{bubbles:true}));
 const language=SUPPORTED_LANGUAGES.find(l=>l.code===code.replace('_','-'));if(language)setLanguage(language.code,language.name,language.flag);
 document.getElementById('s3').scrollTop=0;window.scrollTo(0,0);
 const original=window.__pgOriginalFetch||(window.__pgOriginalFetch=window.fetch.bind(window));window.__pgFixtureRequests=0;window.__pgFixtureContinue=[];
 // Emulate only the app's catalog and streaming transport. The real app code parses
 // the chunks, renders live text, and imports each completed answer itself.
 window.fetch=async(input,opts)=>{
  const u=String(input);
  if(u==='https://openrouter.ai/api/v1/models'){window.__pgCatalogRequests=(window.__pgCatalogRequests||0)+1;return new Promise(resolve=>{window.__pgReleaseCatalog=()=>resolve(new Response(JSON.stringify({data:[{id:'openai/gpt-4o-mini',name:'GPT-4o mini'},{id:'anthropic/claude-3-haiku',name:'Claude 3 Haiku'}]}),{headers:{'content-type':'application/json'}}));});}
  if(u==='https://openrouter.ai/api/v1/chat/completions'){
   const request=JSON.parse(opts.body);if(!request.stream)throw Error('Expected real streaming request');window.__pgFixtureRequests++;
   const answer=request.model.startsWith('openai/')?_t('demoResp1'):_t('demoResp2');
   const chars=Array.from(answer);const middle=Math.max(1,Math.floor(chars.length*.28)),next=Math.max(middle+1,Math.floor(chars.length*.65));const enc=new TextEncoder();
   const frame=(content,finish_reason=null)=>enc.encode('data: '+JSON.stringify({choices:[{delta:{content},finish_reason}]})+'\n\n');
   return new Response(new ReadableStream({start(controller){controller.enqueue(frame(chars.slice(0,middle).join('')));window.__pgFixtureContinue.push((complete)=>{if(!complete)controller.enqueue(frame(chars.slice(middle,next).join('')));else{controller.enqueue(frame(chars.slice(next).join(''),'stop'));controller.close();}});}}),{headers:{'content-type':'text/event-stream'}});
  }return original(input,opts);
 };
 },code);
 await page.waitForTimeout(100);
 const frames=[];
 async function save(name,selector,scroll=false){
  if(scroll&&selector)await page.locator(selector+':visible').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(65);
  const point=selector?await page.locator(selector+':visible').first().evaluate(el=>{let r=el.getBoundingClientRect();return r.width&&r.height&&r.top>=0&&r.bottom<=innerHeight?[(r.left+r.width/2)/innerWidth,(r.top+r.height/2)/innerHeight]:null;}):null;
  const f=path.join(dest,code+'-'+name);
  await page.screenshot({path:f+'.png',animations:'disabled'});
  execFileSync('cwebp',['-quiet','-q','87',f+'.png','-o',f+'.webp']);fs.unlinkSync(f+'.png');frames.push({name,point});
 }
 const labels=await page.evaluate(()=>({ask:_t('createTitle'),live:document.getElementById('pgLiveAskEntry').innerText.trim(),language:document.getElementById('uiLangPicker').selectedOptions[0]?.textContent.trim()||_uiLang}));
 await save('empty','#createPromptArea');
 await page.evaluate(()=>{const e=document.getElementById('createPromptArea');e.value=Array.from(_t('demoPrompt')).slice(0,Math.ceil(Array.from(_t('demoPrompt')).length*.42)).join('');e.dispatchEvent(new Event('input',{bubbles:true}));});
 await save('typing','#createPromptArea');
 await page.evaluate(()=>{const e=document.getElementById('createPromptArea');e.value=_t('demoPrompt');e.dispatchEvent(new Event('input',{bubbles:true}));});
 await save('prompt','#pgLiveAskEntry');
 await page.locator('#pgLiveAskEntry:visible').first().click();await page.locator('#pgLiveSetup:visible').first().waitFor({state:'visible'});
 labels.setup=await page.locator('#pgLiveSetupTitle:visible').first().innerText();
 // First capture the real connection screen with no secret/password displayed.
 await save('setup','#pgLiveSetupToken');
 await page.locator('#pgLiveSetupToken:visible').first().fill('offline-');
 await page.waitForFunction(()=>window.__pgCatalogRequests===1&&typeof window.__pgReleaseCatalog==='function'&&document.getElementById('pgLiveLoadModels').disabled);
 await save('key','#pgLiveSetupToken',true);
 await page.locator('#pgLiveSetupToken:visible').first().fill('offline-preview-only');
 labels.load=await page.locator('#pgLiveSetup #pgLiveLoadModels').first().innerText();
 // The current app automatically requests the catalog when the key is entered.
 // Hold only the offline response so the genuine Load models control remains visible.
 assert(await page.locator('#pgLiveSetup #pgLiveGatewayModels').first().evaluate(e=>e.hidden),'catalog must still be hidden while loading');
 await save('load-models','#pgLiveLoadModels',true);
 await page.evaluate(()=>window.__pgReleaseCatalog());
 await page.waitForFunction(()=>!document.getElementById('pgLiveLoadModels').disabled&&!document.getElementById('pgLiveGatewayModels').hidden&&document.querySelector('[data-gateway-model="chatgpt"] option[value="openai/gpt-4o-mini"]')&&document.querySelector('[data-gateway-model="claude"] option[value="anthropic/claude-3-haiku"]'));
 labels.catalog=await page.locator('#pgLiveSetup #pgLiveChoose').first().innerText();
 assert(await page.locator('#pgLiveSetup #pgLiveGatewayModels input[type="checkbox"]:checked').count()===0,'show catalog before selecting models');
 await save('catalog','[data-gateway-model="chatgpt"]',true);
 for(const [key,model] of [['chatgpt','openai/gpt-4o-mini'],['claude','anthropic/claude-3-haiku']]){
  const select=page.locator('[data-gateway-model="'+key+'"]:visible').first();
  await select.evaluate(el=>{el.closest('.pg-live-model-choice').querySelector('input').click()});
  await select.selectOption(model);
  if(key==='chatgpt')await save('model-one','[data-gateway-model="chatgpt"]',true);
 }
 labels.start=await page.locator('#pgLiveSetupStart:visible').first().innerText();
 // Show model choices; then show the actual Start control including disclosure.
 await save('models','[data-gateway-model="claude"]',true);
 await save('start','#pgLiveSetupStart',true);
 await page.locator('#pgLiveSetupStart:visible').first().click();
 await page.waitForFunction(()=>window.__pgFixtureRequests===2&&[...document.getElementById('pgLiveResults').querySelectorAll('pre')].length===2&&[...document.getElementById('pgLiveResults').querySelectorAll('pre')].every(e=>e.textContent.length>0));
 await page.locator('#pgLiveResults:visible').first().scrollIntoViewIfNeeded();
 labels.stop=await page.locator('#pgLiveStop:visible').first().innerText();
 await save('stream',null);
 await page.evaluate(()=>window.__pgFixtureContinue.forEach(f=>f(false)));
 await page.waitForTimeout(180);await save('stream-more',null);
 await page.evaluate(()=>window.__pgFixtureContinue.forEach(f=>f(true)));
 await page.waitForFunction(()=>{let x=pgDuoResponses.current();return !!x?.answers.chatgpt&&!!x?.answers.claude;});
 await page.locator('#pgLiveResults:visible').first().scrollIntoViewIfNeeded();await save('result',null);
 manifest[code]={labels,frames};await page.close();
 console.log('CAPTURE',code,frames.length,'actual iPhone frames; two intercepted example streams');
}
fs.writeFileSync(path.join(dest,process.env.PG_CAPTURE_CODES?'pilot.json':'manifest.json'),JSON.stringify({width,height,sourceCommit:process.env.PG_IOS_SOURCE,sampleOnly:true,locales:manifest}));
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
