'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),http=require('node:http');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const engineFilter=process.env.PG_PREVIEW_ENGINE;
if(engineFilter&&!['webkit','chromium'].includes(engineFilter))throw Error('Unknown preview engine: '+engineFilter);
const engines=engineFilter?[{webkit,chromium}[engineFilter]]:[webkit,chromium];
const labels=JSON.parse(fs.readFileSync('assets/img/current-ui/labels.json'));
const workflow=JSON.parse(fs.readFileSync('assets/img/standard-animation/manifest.json')).devices;
const dims={mac:[1200,850],iphone:[390,844],ipad:[1024,768]},demoSteps=['create-tab','providers','collect','results'];
const devices=['mac','iphone','ipad'],tabs=['askanyai','templates','magicstudio','howtouse','history'];
const allPreviewLocales=Object.keys(labels.iphone);
assert.equal(allPreviewLocales.length,38);
assert.deepEqual([...Object.keys(workflow.iphone)].sort(),[...allPreviewLocales].sort());
const partitions=Array.from({length:4},(_,i)=>allPreviewLocales.filter((_,idx)=>idx%4===i));
assert.equal(partitions.flat().length,38);assert.equal(new Set(partitions.flat()).size,38);
const partition=process.env.PG_PREVIEW_PARTITION||'all';
if(!['all','0','1','2','3'].includes(partition))throw Error('Unknown preview partition: '+partition);
const localeCodes=partition==='all'?allPreviewLocales:partitions[Number(partition)];
console.log('Preview locale coverage',partition,localeCodes.length,localeCodes.join(','));

for(const device of devices){assert.equal(Object.keys(labels[device]).length,38);for(const [code,names] of Object.entries(labels[device])){assert.equal(names.length,5);for(const tab of tabs)assert(fs.statSync('assets/img/current-ui/'+device+'-'+code+'-'+tab+'.webp').size>1000);}}
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const f=path.resolve('.','.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));const name=fs.existsSync(f)&&fs.statSync(f).isDirectory()?path.join(f,'index.html'):f;if(!name.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.readFile(name,(e,b)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream'});res.end(b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
for(const engine of engines){const b=await engine.launch();try{
 const page=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.PGCurrentPreview?.state.ready&&window._pgI18n);
 // Mac artwork aperture must not become an oversized dark rectangle on
 // mobile WebKit: the shell must preserve the intrinsic 1374 × 958 geometry.
 await page.waitForFunction(()=>window.PGActualSiteDemo?.state.ready);
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:844});
  for(const code of ['EN','AR']){
   const geometry=await page.evaluate(async code=>{
    _pgI18n.setLang(code,'');const root=document.getElementById('pg-actual-site-demo');root.querySelector('[data-demo-device="iphone"]').click();root.querySelector('[data-demo-device="mac"]').click();root.querySelector('[data-demo-step="3"]').click();
    const h=root.querySelector('.pg-demo-hardware'),s=root.querySelector('.pg-demo-screen'),i=root.querySelector('img');await i.decode();
    const a=h.getBoundingClientRect(),r=s.getBoundingClientRect(),scale=Math.min(r.width/i.naturalWidth,r.height/i.naturalHeight);
    return {ratio:a.width/a.height,screen:[(r.left-a.left)/a.width,(r.top-a.top)/a.height,r.width/a.width,r.height/a.height],letterbox:(r.height-scale*i.naturalHeight)/r.height,frame:getComputedStyle(h).backgroundImage,overflow:root.scrollWidth>root.clientWidth+2};
   },code);
   assert(Math.abs(geometry.ratio-1374/958)<.005&&geometry.screen.every((v,j)=>Math.abs(v-[.102,.0522,.7955,.8165][j])<.002)&&geometry.letterbox<.02&&geometry.frame.includes('original-mac-frame')&&!geometry.overflow,JSON.stringify({width,code,geometry}));
  }
 }
 console.log('PASS',engine.name(),'Mac artwork aperture at 320/390/768/1440 px, English and Arabic, full screen visible');
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>_pgI18n.setLang('EN',''));
 const n=await page.evaluate(async ({devices,tabs,labels,dims,localeCodes})=>{
 const root=document.getElementById('pg-current-preview'),image=document.getElementById('pg-current-image'),stage=root.querySelector('.pg-current-stage');const disclosure=document.getElementById('screenshots').closest('details');disclosure.open=false;if(root.getClientRects().length)throw Error('dropdown does not hide preview');disclosure.open=true;
 const check=(v,m)=>{if(!v)throw Error(m);};const loaded=img=>new Promise((ok,fail)=>{let n=0;const tick=()=>{if(img.complete&&img.naturalWidth)return ok();if(++n>80)return fail(Error('image not loaded '+img.src));setTimeout(tick,50);};tick();});let count=0;
 check(stage.getBoundingClientRect().height<=540,'compact phone preview');check(document.getElementById('pg-current-hero-img').getBoundingClientRect().height>0&&document.getElementById('pg-current-hero-img').getBoundingClientRect().height<=400,'visible compact iPhone hero');
 root.scrollIntoView({block:'center'});
 for(const code of localeCodes){
  window._pgI18n.setLang(code,'');
  const hero=document.getElementById('pg-current-hero-img');await loaded(hero);
  check(new URL(hero.src).pathname.endsWith('iphone-'+code+'-hero.webp')&&hero.naturalWidth===430&&hero.naturalHeight===932,code+' localized iPhone hero');
  const hr=hero.getBoundingClientRect();check(Math.abs(hr.width/hr.height-430/932)<.005,'proportional uncropped hero');
  for(const device of devices){
   root.querySelector('button[data-device="'+device+'"]').click();
   const fixed=stage.getBoundingClientRect().height;
   const frame=document.getElementById('pg-current-full-preview');
   const box=frame.getBoundingClientRect();
   const shell=root.querySelector('.pg-device-shell'),display=root.querySelector('.pg-device-display');
   check(shell.classList.contains(device==='ipad'?'pg-tablet-shell':device==='iphone'?'pg-phone-shell':'pg-laptop-shell'),'device identity');
   check((device==='mac')===getComputedStyle(shell).backgroundImage.includes('original-mac-frame'),'Mac art only on Mac');
   check((device==='ipad')===(getComputedStyle(shell.querySelector('.pg-tablet-camera')).display!=='none'),'iPad camera only on tablet');
   if(device!=='mac'){
    const a=shell.getBoundingClientRect(),r=display.getBoundingClientRect(),style=getComputedStyle(shell);
    const inset=[r.left-a.left,r.top-a.top,a.right-r.right,a.bottom-r.bottom];
    check(Math.max(...inset)-Math.min(...inset)<1,'even bezel '+device+' '+code);
    check(Math.abs(inset[0]-(device==='iphone'?5:7))<1,'thin mobile bezel '+device+' '+code);
    check(style.backgroundImage==='none'&&style.backgroundColor==='rgb(8, 9, 12)','dark neutral bezel '+device);
    check(Math.abs(parseFloat(getComputedStyle(display).borderTopLeftRadius)-(parseFloat(style.borderTopLeftRadius)-inset[0]))<1,'concentric device corners');
    if(device==='iphone')check(getComputedStyle(shell,'::before').display==='none'&&getComputedStyle(shell,'::after').display==='none','no artificial top/bottom chin');
   }
   check(getComputedStyle(shell.querySelector('.pg-device-home')).display==='none','no duplicate native chrome');
   const strip=root.querySelector('.pg-current-app-tabs'),stripBox=strip.getBoundingClientRect(),outer=root.getBoundingClientRect();check(stripBox.left>=outer.left-1&&stripBox.right<=outer.right+1&&[...strip.querySelectorAll('[data-screen]')].every(b=>{const t=b.getBoundingClientRect();return t.top>=outer.top-1&&t.bottom<=display.getBoundingClientRect().top+1;}),'scrollable screen controls stay inside preview '+device+' '+code);
   check(device==='iphone'?box.height>box.width:box.width>box.height,'device-specific aspect ratio '+device);
   check(device==='iphone'?box.width<=220:box.width>=stage.clientWidth*(device==='mac'?.75:.8),'uses proportional width '+device);
   for(const [i,tab] of tabs.entries()){
    const btn=root.querySelector('[data-screen="'+tab+'"]');btn.scrollIntoView({block:'nearest',inline:'nearest'});const br=btn.getBoundingClientRect(),sr=strip.getBoundingClientRect();check(br.left>=sr.left-2&&br.right<=sr.right+2,'screen tab reachable '+tab+' '+code);btn.click();
    await loaded(image);
    check(btn.textContent===labels[device][code][i],code+' localized tab '+tab);
    check(new URL(image.src).pathname.endsWith(device+'-'+code+'-'+tab+'.webp')&&image.naturalWidth===dims[device][0]&&image.naturalHeight===dims[device][1],code+' full viewport image');
    check(Math.abs(stage.getBoundingClientRect().height-fixed)<1,'stable height');
    check(root.scrollWidth<=root.clientWidth+2,'horizontal overflow '+code);
    check(btn.getBoundingClientRect().height>=44,'touch target');
    check(root.querySelector('#pg-current-tap-hint').textContent.includes(window._pgMacPreviewTabCTA.invitations[code]),code+' localized hint');
    check(getComputedStyle(root.querySelector('#pg-current-tap-hint')).display==='none',code+' no distracting gallery instruction banner');
    const buttons=[...strip.querySelectorAll('button')],ys=buttons.map(b=>b.getBoundingClientRect().top);
    check(buttons.length===5&&Math.max(...ys)-Math.min(...ys)<2&&getComputedStyle(strip).overflowX==='auto',code+' compact single-row scrollable screen tabs');
    const note=document.querySelector('#screenshots>.container>.pg-capture-version');
    check(note&&note.getBoundingClientRect().top>=root.getBoundingClientRect().bottom-1,code+' preview version follows the device');

    check(!root.querySelector('.pg-device-display').contains(btn),'web controls outside device');
    if(tab==='askanyai'){check(frame.scrollHeight<=frame.clientHeight+1,'full app viewport fits without cropping or scrolling');check(getComputedStyle(image).objectFit==='contain','preserve image aspect ratio');}
    count+=7;
   }
  }
 }
 check([...document.querySelectorAll('.pg-legacy-device-preview')].every(e=>getComputedStyle(e).display==='none'),'legacy hidden');
 disclosure.open=false;document.querySelector('#pg-compact-hero a').click();check(disclosure.open&&PGCurrentPreview.state.device==='iphone','hero opens iPhone preview');
 return count;
 },{devices,tabs,labels,dims,localeCodes});
 assert.equal(n,localeCodes.length*devices.length*tabs.length*7);
 await page.setViewportSize({width:320,height:640});
 await page.evaluate(()=>{window._pgI18n.setLang('DE','');document.querySelector('button[data-device="ipad"]').click();});
 const narrow=await page.evaluate(()=>{const r=document.querySelector('#pg-current-preview'),d=r.querySelector('.pg-device-display'),b=d.getBoundingClientRect();return {fits:r.scrollWidth<=r.clientWidth+2,tabs:[...d.querySelectorAll('[data-screen]')].every(t=>{const a=t.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1}),hero:document.getElementById('pg-current-hero-img').getBoundingClientRect().height};});
 assert(narrow.fits&&narrow.tabs&&narrow.hero>0&&narrow.hero<=400,JSON.stringify(narrow));
 await page.setViewportSize({width:1440,height:960});
 await page.evaluate(()=>{window._pgI18n.setLang('EN','');document.querySelector('button[data-device="mac"]').click();document.querySelector('button[data-screen="askanyai"]').click();});
 await page.waitForFunction(()=>document.getElementById('pg-current-image').complete&&document.getElementById('pg-current-image').naturalWidth>0);
 await page.evaluate(()=>document.querySelector('button[data-device="ipad"]').click());
 const tablet=await page.evaluate(()=>{const f=document.querySelector('.pg-tablet-shell'),d=f.querySelector('.pg-device-display'),r=d.getBoundingClientRect();return {width:r.width,height:r.height,ratio:r.width/r.height,background:getComputedStyle(f).backgroundImage};});
 assert(tablet.width<=620&&Math.abs(tablet.ratio-4/3)<.02&&!tablet.background.includes('original-mac-frame'),JSON.stringify(tablet));
 await page.evaluate(()=>document.querySelector('button[data-device="mac"]').click());
 const desktop=await page.evaluate(()=>{const f=document.getElementById('pg-current-full-preview'),s=document.querySelector('.pg-current-stage'),r=f.getBoundingClientRect();return {width:r.width,height:r.height,stage:s.clientWidth};});
 assert(desktop.width>=700&&desktop.width>desktop.height&&desktop.width>=desktop.stage*.75,JSON.stringify(desktop));
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:960});
  for(const device of ['iphone','ipad']){
   await page.evaluate(device=>document.querySelector('#pg-current-preview [data-device="'+device+'"]').click(),device);
   const g=await page.evaluate(()=>{const shell=document.querySelector('#pg-current-preview .pg-device-shell'),display=shell.querySelector('.pg-device-display'),s=shell.getBoundingClientRect(),d=display.getBoundingClientRect();return {insets:[d.left-s.left,d.top-s.top,s.right-d.right,s.bottom-d.bottom],ratio:d.width/d.height,overflow:document.querySelector('#pg-current-preview').scrollWidth>document.querySelector('#pg-current-preview').clientWidth+2};});
   const inset=device==='iphone'?(width<=768?5:6):(width<=768?7:11),ratio=device==='iphone'?390/844:4/3;
   assert(g.insets.every(x=>Math.abs(x-inset)<1)&&Math.abs(g.ratio-ratio)<.005&&!g.overflow,JSON.stringify({width,device,g}));
  }
 }
 console.log('PASS',engine.name(),'even, thin device bezels at 5 viewport widths');
 await page.waitForFunction(()=>window.PGActualSiteDemo?.state.ready);
 const demoCount=await page.evaluate(async({devices,workflow,dims,demoSteps,localeCodes})=>{
 const root=document.getElementById('pg-actual-site-demo');if(root.closest('details'))throw Error('Primary workflow must not be collapsed');
 const image=document.getElementById('pg-actual-demo-image');const loaded=img=>new Promise((ok,fail)=>{let n=0;const tick=()=>{if(img.complete&&img.naturalWidth)return ok();if(++n>80)return fail(Error('image not loaded '+img.src));setTimeout(tick,50);};tick();});let count=0;
 for(const code of localeCodes){
  window._pgI18n.setLang(code,'');
  for(const device of devices){root.querySelector('[data-demo-device="'+device+'"]').click();
   const frame=root.querySelector('.pg-demo-screen').getBoundingClientRect();
   for(let step=0;step<4;step++){const btn=root.querySelector('[data-demo-step="'+step+'"]');btn.click();await loaded(image);
    if(image.naturalWidth!==dims[device][0]||image.naturalHeight!==dims[device][1]||!image.src.includes(device+'-'+code+'-'+demoSteps[step]+'.webp')||btn.textContent!==(step===3?window.PGManualCompareNames[code]:workflow[device][code].labels[step]))throw Error('demo mismatch '+code+' '+device+' '+step);
    if(Math.abs(root.querySelector('.pg-demo-screen').getBoundingClientRect().height-frame.height)>1)throw Error('demo frame changes size');
    if(getComputedStyle(image).objectFit!=='contain')throw Error('stretched screen');
    if(root.scrollWidth>root.clientWidth+2)throw Error('demo overflow '+code);
    if(document.getElementById('pg-actual-demo-note').textContent!==window.PGWorkspaceRecoveryCopy[code][4])throw Error('missing localized example label');
    count++;
   }
  }
 }
 return count;
 },{devices,workflow,dims,demoSteps,localeCodes});
 assert.equal(demoCount,localeCodes.length*devices.length*demoSteps.length);
 console.log('PASS',engine.name(),demoCount,'actual localized workflow frames');
 console.log('PASS',engine.name(),n,'localized screen switches, fixed per-device frame, mobile and desktop geometry',desktop);
 }finally{await b.close();}}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
