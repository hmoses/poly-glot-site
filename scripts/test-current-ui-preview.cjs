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
 check(stage.getBoundingClientRect().height<=540,'compact phone preview');check(document.getElementById('pg-current-hero-img').getBoundingClientRect().height<=210,'compact hero');
 root.scrollIntoView({block:'center'});
 for(const code of Object.keys(labels.iphone)){
  window._pgI18n.setLang(code,'');
  for(const device of devices){
   root.querySelector('button[data-device="'+device+'"]').click();
   const fixed=stage.getBoundingClientRect().height;
   const frame=document.getElementById('pg-current-full-preview');
   const box=frame.getBoundingClientRect();
   check(device==='iphone'?box.height>box.width:box.width>box.height,'device-specific aspect ratio '+device);
   check(box.width>=stage.clientWidth*(device==='iphone'?.55:device==='mac'?.75:.85),'uses available width '+device);
   for(const [i,tab] of tabs.entries()){
    const btn=root.querySelector('[data-screen="'+tab+'"]');btn.click();
    await Promise.race([image.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('image decode timeout '+code+' '+device+' '+tab)),4000))]);
    check(btn.textContent===labels[device][code][i],code+' localized tab '+tab);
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
 return count;
 },{devices,tabs,labels});
 await page.setViewportSize({width:1440,height:960});
 await page.evaluate(()=>{window._pgI18n.setLang('EN','');document.querySelector('button[data-device="mac"]').click();document.querySelector('button[data-screen="askanyai"]').click();});
 await page.locator('#pg-current-image').evaluate(img=>img.decode());
 const desktop=await page.evaluate(()=>{const f=document.getElementById('pg-current-full-preview'),s=document.querySelector('.pg-current-stage'),r=f.getBoundingClientRect();return {width:r.width,height:r.height,stage:s.clientWidth};});
 assert(desktop.width>=700&&desktop.width>desktop.height&&desktop.width>=desktop.stage*.75,JSON.stringify(desktop));
 console.log('PASS',engine.name(),n,'localized screen switches, fixed per-device frame, mobile and desktop geometry',desktop);
 }finally{await b.close();}}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
