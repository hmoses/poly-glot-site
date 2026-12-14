'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),http=require('node:http');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const labels=JSON.parse(fs.readFileSync('assets/img/current-ui/labels.json'));
const devices=['mac','iphone','ipad'],tabs=['askanyai','templates','magicstudio','howtouse','history'];
for(const device of devices){assert.equal(Object.keys(labels[device]).length,38);for(const [code,names] of Object.entries(labels[device])){assert.equal(names.length,5);for(const tab of tabs)assert(fs.statSync('assets/img/current-ui/'+device+'-'+code+'-'+tab+'.webp').size>1000);}}
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const f=path.resolve('.','.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));const name=fs.existsSync(f)&&fs.statSync(f).isDirectory()?path.join(f,'index.html'):f;if(!name.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}fs.readFile(name,(e,b)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream'});res.end(b);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
for(const engine of [webkit,chromium]){const b=await engine.launch();try{
 const page=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.PGCurrentPreview?.state.ready&&window._pgI18n);
 const n=await page.evaluate(async ({devices,tabs,labels})=>{
 const root=document.getElementById('pg-current-preview'),image=document.getElementById('pg-current-image'),stage=root.querySelector('.pg-current-stage');const disclosure=document.getElementById('screenshots').closest('details');disclosure.open=false;if(root.getClientRects().length)throw Error('dropdown does not hide preview');disclosure.open=true;
 const check=(v,m)=>{if(!v)throw Error(m);};let count=0;
 check(stage.getBoundingClientRect().height<=540,'compact phone preview');check(document.getElementById('pg-current-hero-img').getBoundingClientRect().height>0&&document.getElementById('pg-current-hero-img').getBoundingClientRect().height<=480,'visible compact iPhone hero');
 root.scrollIntoView({block:'center'});
 for(const code of Object.keys(labels.iphone)){
  window._pgI18n.setLang(code,'');
  const hero=document.getElementById('pg-current-hero-img');await hero.decode();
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
   check((device!=='mac')===(getComputedStyle(shell.querySelector('.pg-device-home')).display!=='none'),'touch-device home indicator');
   check([...root.querySelectorAll('[data-screen]')].every(b=>{const t=b.getBoundingClientRect(),r=display.getBoundingClientRect();return t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1;}),'all tabs fit display '+device+' '+code);
   check(device==='iphone'?box.height>box.width:box.width>box.height,'device-specific aspect ratio '+device);
   check(box.width>=stage.clientWidth*(device==='iphone'?.55:device==='mac'?.75:.8),'uses available width '+device);
   for(const [i,tab] of tabs.entries()){
    const btn=root.querySelector('[data-screen="'+tab+'"]');btn.click();
    await Promise.race([image.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('image decode timeout '+code+' '+device+' '+tab)),4000))]);
    check(btn.textContent===(tab==='magicstudio'?'Magic Studio':labels[device][code][i]),code+' localized tab '+tab);
    check(new URL(image.src).pathname.endsWith(device+'-'+code+'-'+tab+'.webp')&&image.naturalWidth>0,code+' image');
    check(Math.abs(stage.getBoundingClientRect().height-fixed)<1,'stable height');
    check(root.scrollWidth<=root.clientWidth+2,'horizontal overflow '+code);
    check(btn.getBoundingClientRect().height>=44,'touch target');
    check(root.querySelector('#pg-current-tap-hint').textContent.includes(window._pgMacPreviewTabCTA.invitations[code]),code+' localized hint');
    check(root.querySelector('.pg-device-display').contains(btn),'feature tabs inside device');
    if(tab==='askanyai'){check(frame.scrollHeight>frame.clientHeight,'full captured controls can be reached');frame.scrollTop=frame.scrollHeight;check(frame.scrollTop>0,'scrollable preview');}
    count+=7;
   }
  }
 }
 check([...document.querySelectorAll('.pg-legacy-device-preview')].every(e=>getComputedStyle(e).display==='none'),'legacy hidden');
 disclosure.open=false;document.querySelector('#pg-compact-hero a').click();check(disclosure.open&&PGCurrentPreview.state.device==='iphone','hero opens iPhone preview');
 return count;
 },{devices,tabs,labels});
 await page.setViewportSize({width:320,height:640});
 await page.evaluate(()=>{window._pgI18n.setLang('DE','');document.querySelector('button[data-device="ipad"]').click();});
 const narrow=await page.evaluate(()=>{const r=document.querySelector('#pg-current-preview'),d=r.querySelector('.pg-device-display'),b=d.getBoundingClientRect();return {fits:r.scrollWidth<=r.clientWidth+2,tabs:[...d.querySelectorAll('[data-screen]')].every(t=>{const a=t.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1}),hero:document.getElementById('pg-current-hero-img').getBoundingClientRect().height};});
 assert(narrow.fits&&narrow.tabs&&narrow.hero>0&&narrow.hero<=480,JSON.stringify(narrow));
 await page.setViewportSize({width:1440,height:960});
 await page.evaluate(()=>{window._pgI18n.setLang('EN','');document.querySelector('button[data-device="mac"]').click();document.querySelector('button[data-screen="askanyai"]').click();});
 await page.locator('#pg-current-image').evaluate(img=>img.decode());
 await page.evaluate(()=>document.querySelector('button[data-device="ipad"]').click());
 const tablet=await page.evaluate(()=>{const f=document.querySelector('.pg-tablet-shell'),d=f.querySelector('.pg-device-display'),r=d.getBoundingClientRect();return {width:r.width,height:r.height,ratio:r.width/r.height,background:getComputedStyle(f).backgroundImage};});
 assert(tablet.width<=620&&Math.abs(tablet.ratio-4/3)<.02&&!tablet.background.includes('original-mac-frame'),JSON.stringify(tablet));
 await page.evaluate(()=>document.querySelector('button[data-device="mac"]').click());
 const desktop=await page.evaluate(()=>{const f=document.getElementById('pg-current-full-preview'),s=document.querySelector('.pg-current-stage'),r=f.getBoundingClientRect();return {width:r.width,height:r.height,stage:s.clientWidth};});
 assert(desktop.width>=700&&desktop.width>desktop.height&&desktop.width>=desktop.stage*.75,JSON.stringify(desktop));
 console.log('PASS',engine.name(),n,'localized screen switches, fixed per-device frame, mobile and desktop geometry',desktop);
 }finally{await b.close();}}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
