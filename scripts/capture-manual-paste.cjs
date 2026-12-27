'use strict';
// Capture the exact Manual Compare waiting/pasted screens from pinned app assets.
 // Run in an isolated checkout with verified PG_IOS_PUBLIC and PG_MAC_PUBLIC assets.
 // No external network or host clipboard; synthetic clipboard only, actual buttons.
 // Does not replace the shared standard-animation manifest or other-device assets.
 // Derived from capture-standard-animation.cjs with iPhone-only per-provider paste flow.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {execFileSync}=require('node:child_process');
const story=require('../assets/js/story-copy.json');
const dest=path.resolve(process.env.PG_MANUAL_CAPTURE_DIR||'../manual-captures');fs.mkdirSync(dest,{recursive:true});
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
const targets=[['iphone','ios',390,844]];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const b=await webkit.launch();
 try {
 const results=await Promise.all(targets.map(async([device,platform,width,height])=>{
  const context=await b.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const page=await context.newPage();
  await page.addInitScript(()=>{
    let slot='';
    window.__pgOfflineClipboard={put(x){slot=String(x);},read(){return slot;}};
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>slot,writeText:async x=>{slot=String(x);}}});
  });
  await page.goto(origin+'/'+platform+'/index.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.PGCleanWorkspace&&window.pgDuoResponses&&document.getElementById('pgWorkspaceFooter'));
  await page.evaluate(()=>{
    const plug=window.Capacitor?.Plugins;
    if(plug?.ClipboardPlugin){plug.ClipboardPlugin.readText=async()=>({text:window.__pgOfflineClipboard.read()});plug.ClipboardPlugin.writeText=async o=>window.__pgOfflineClipboard.put(o?.text||'');}
    if(plug?.Clipboard){plug.Clipboard.read=async()=>({value:window.__pgOfflineClipboard.read()});plug.Clipboard.write=async o=>window.__pgOfflineClipboard.put(o?.string||'');}
    if(window.polyglotAnalytics?.capture)window.polyglotAnalytics.capture=()=>{};
  });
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
    const controls={};

    const createTab=page.locator('.tab[onclick="showTab(0)"]');
    await createTab.click();
    await page.evaluate(()=>{document.getElementById('s0').scrollTop=0;document.querySelector('#s0 .search-input').value='';renderGrid('');});
    await page.locator('#s0.active .tpl-card').first().waitFor({state:'visible'});
    assert(await createTab.evaluate(e=>e.classList.contains('active')),device+' '+code+' Create tab');

    // Search the real catalog; LinkedIn is a canonical template title, not synthetic UI.
    await page.locator('#s0 .search-input').fill('LinkedIn');
    const card=page.locator('#tplGrid [data-tpl="LinkedIn Post Writer"]');
    await page.waitForTimeout(450);await card.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));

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

    await field('topic').fill(values.topic);
    await field('tone').evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));

    await field('tone').fill(values.tone);await field('goal').fill(values.goal);
    await field('goal').evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));

    await field('length').fill(values.length);await field('cta').fill(values.cta);
    await field('cta').evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));

    for(const key of fields)assert.equal(await field(key).inputValue(),values[key],device+' '+code+' filled '+key);
    const send=page.locator('#sEditor [onclick="openSendToAI()"]');
    await send.evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}));
    await page.evaluate(()=>document.activeElement?.blur());
    assert(await send.isVisible(),device+' '+code+' template Send');

    const prompt=await page.evaluate(()=>buildPrompt());assert(prompt.includes(values.topic)&&prompt.includes(values.cta)&&!prompt.includes('{{'),device+' '+code+' built template prompt');
    await send.click();
    await page.locator('#sendAISheet:visible').first().waitFor({state:'visible'});
    // Record actual picker partway up its entrance and then fully open.
    await page.locator('#sendAISheet').evaluate(e=>e.style.translate='0 55%');

    await page.locator('#sendAISheet').evaluate(e=>e.style.removeProperty('translate'));
    await page.evaluate(()=>{for(const k of Object.keys(_compareSelected))_toggleCompareProvider(k);});
    await page.locator('#sendAISheet:visible').first().waitFor({state:'visible'});

    await page.evaluate(()=>_toggleCompareProvider('chatgpt'));

    await page.evaluate(()=>{_toggleCompareProvider('claude');const tmp=document.getElementById('pgTemporaryCompare');if(tmp)tmp.checked=true;});
    await page.locator('#sendAISheet').waitFor({state:'visible'});

    await page.evaluate(async()=>{await _sendCompareAll();});
    await page.locator('#pgDuoCards .pg-duo-card').first().waitFor({state:'visible'});
    assert.equal(await page.locator('#pgDuoCards .pg-duo-card').count(),2,device+' '+code);
    assert.equal(await page.evaluate(()=>pgDuoResponses.current().prompt),prompt,device+' '+code+' same template prompt reaches compare');
    const first=story[code][0]+'\n\n'+story[code][1]+'\n\n'+story[code][3];
    const second=story[code][2]+'\n\n'+story[code][4]+'\n\n'+story[code][5];
    const cardFor=key=>page.locator('#pgDuoCards .pg-duo-card[data-provider="'+key+'"]');
    const answer=key=>cardFor(key).locator('textarea');
    const tap=async(key,text,other,otherText)=>{
      const button=cardFor(key).locator('.pg-duo-paste');
      assert.equal(await answer(key).inputValue(),'',code+' '+key+' waiting answer');
      assert.equal(await answer(other).inputValue(),otherText,code+' '+other+' preserved');
      await button.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
      await page.waitForTimeout(150);
      const details=await button.evaluate(e=>{
        const q=e.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;
        return {bounds:[q.left,q.top,q.right,q.bottom],point:[x/innerWidth,y/innerHeight],visible:q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight&&q.width>0&&q.height>0,hit:e.contains(document.elementFromPoint(x,y)),text:e.textContent.trim(),status:e.closest('.pg-duo-card').querySelector('.pg-duo-card-status').textContent.trim()};
      });
      assert(details.visible&&details.hit,code+' '+key+' valid hit '+JSON.stringify(details));
      const before=key+'-waiting';
      const p=await save(code,before,'#pgDuoCards .pg-duo-card[data-provider="'+key+'"] .pg-duo-paste');
      assert.deepEqual(p,details.point,code+' '+key+' exact capture point');
      await page.evaluate(t=>window.__pgOfflineClipboard.put(t),text);
      await button.click();
      await page.waitForFunction(({key,text})=>[...document.querySelectorAll('#pgDuoCards .pg-duo-card')].find(x=>x.dataset.provider===key)?.querySelector('textarea')?.value===text,{key,text});
      assert.equal(await answer(key).inputValue(),text,code+' '+key+' actual paste');
      assert.equal(await answer(other).inputValue(),otherText,code+' '+other+' preserved after paste');
      await page.waitForTimeout(120);
      details.after=key+'-pasted';
      details.afterStatus=await cardFor(key).locator('.pg-duo-card-status').textContent();
      await save(code,details.after,'#pgDuoCards .pg-duo-card[data-provider="'+key+'"]');
      details.before=before;
      controls[key]=details;
    };
    await tap('chatgpt',first,'claude','');
    await tap('claude',second,'chatgpt',first);
    await page.locator('#pgDuoCards').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
    await page.waitForTimeout(150);
    assert.equal(await answer('chatgpt').inputValue(),first,code+' both actual final answers, ChatGPT');
    assert.equal(await answer('claude').inputValue(),second,code+' both actual final answers, Claude');
    await save(code,'manual-results','#pgDuoCards');
    const fsHashes={};
    for(const key of ['chatgpt','claude'])for(const step of [controls[key].before,controls[key].after]){
      const f=path.join(dest,device+'-'+code+'-'+step+'.webp');
      fsHashes[step]=require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex');
    }
    fsHashes['manual-results']=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dest,device+'-'+code+'-manual-results.webp'))).digest('hex');
    manifest[code]={controls,sha256:fsHashes,labels,template:{name:'LinkedIn Post Writer',fields,createTabSelected:true,sendMenuOpened:true,samePrompt:true},title:await page.evaluate(code=>pgCompareDemoTitles[code]||pgCompareDemoTitles.EN,code)};
    console.log('MANUAL',device,code,JSON.stringify(controls));
  }
  await context.close();return [device,manifest];
 }));
 const source={ios:process.env.PG_IOS_SOURCE,mac:process.env.PG_MAC_SOURCE};
 const locales=Object.fromEntries(results).iphone;
 fs.writeFileSync(path.join(dest,'manual-paste-captures.json'),JSON.stringify({sampleOnly:true,source,sourceSize:[390,844],captureMethod:'Offline actual iPhone UI; real per-provider Paste response button clicks; isolated synthetic clipboard; external requests blocked.',locales}));
 console.log('CAPTURED actual UI animation frames');
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
