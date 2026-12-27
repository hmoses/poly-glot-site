'use strict';
const assert=require('node:assert/strict');
const check=(value,message)=>assert(value,typeof message==='string'?message:JSON.stringify(message));
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'');
const endpoint='https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp';
const languages='EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM'.split(' ');
function luminance(hex){const cs=hex.match(/../g).map(c=>parseInt(c,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*cs[0]+.7152*cs[1]+.0722*cs[2];}
for(const [foreground,background] of [['c5e7ff','20364b'],['c5e7ff','29465d'],['e3d1ff','101c2c'],['a8f3cd','101c2c'],['91d9ff','101c2c'],['ffd797','101c2c'],['ffb8d6','101c2c'],['aebfd1','101c2c'],['e7edf7','101c2c']]){
 const ratio=(luminance(foreground)+.05)/(luminance(background)+.05);
 check(ratio>=4.5,[foreground,background,ratio]);
}
async function load(page,file,lang){
 await page.goto(base+'/'+file+'?lang='+lang+'&utm_source=chatgpt.com#pg-mcp-client-demos',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.documentElement.dataset.pgCodeHighlightReady==='1');
 if(file!=='seo-setup.html')await page.waitForFunction(l=>document.querySelector('[data-pg-mcp-auth]')?.dataset.pgMcpAuthLanguage===l,lang);
 await page.evaluate(()=>{document.querySelectorAll("#pg-mcp-tools").forEach(e=>{e.open=true;for(let a=e.parentElement;a;a=a.parentElement)if(a.tagName==="DETAILS")a.open=true});window._pgCodeHighlight.refresh()});
 // Wait for the actual same-origin stylesheet and rendered inline-code style
 // after asynchronous locale refresh; do not treat transient old CSS as final.
 await page.waitForFunction(()=>{
  const sheet=[...document.styleSheets].find(s=>s.href?.includes('assets/css/code-highlighting.css'));
  const inline=[...document.querySelectorAll('code:not(.pg-code-snippet-content)')].find(n=>n.getBoundingClientRect().width>0&&!n.closest('pre,.pg-code-snippet-content'));
  return sheet&&sheet.cssRules.length>0&&inline&&getComputedStyle(inline).backgroundColor!=='rgba(0, 0, 0, 0)'&&getComputedStyle(inline).fontFamily.includes('monospace');
 });
}
async function inspect(page,file,lang,width,engine){
 const metrics=await page.evaluate(()=>{
  const samples=[...document.querySelectorAll('.pg-code-snippet-content')].filter(n=>n.getBoundingClientRect().width>0);
  const blocks=samples.map(n=>{
   const b=n.parentElement.querySelector('[data-pg-copy-button]'),nr=n.getBoundingClientRect(),br=b?.getBoundingClientRect();
   return {kind:n.dataset.pgCodeKind, text:n.textContent.trim(),overflow:n.scrollWidth>n.clientWidth+3,
    overlap:br?br.left<nr.right&&br.right>nr.left&&br.top<nr.bottom&&br.bottom>nr.top:false};
  });
  const inline=[...document.querySelectorAll('code:not(.pg-code-snippet-content)')].find(n=>n.getBoundingClientRect().width>0&&!n.closest('pre,.pg-code-snippet-content'));
  const ranges=kind=>[...CSS.highlights.get('pg-code-'+kind)||[]].map(r=>r.toString());
  return {blocks,inline:inline?{fg:getComputedStyle(inline).color,bg:getComputedStyle(inline).backgroundColor,font:getComputedStyle(inline).fontFamily}:null,keys:ranges('key'),strings:ranges('string'),commands:ranges('command'),flags:ranges('flag'),literals:ranges('literal'),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+2};
 });
 check(!metrics.overflow,[engine,file,lang,width,'page overflow']);
 check(metrics.inline?.font.includes('monospace')&&metrics.inline.bg!=='rgba(0, 0, 0, 0)',[engine,file,lang,'inline distinction',metrics.inline]);
 check(metrics.blocks.every(x=>!x.overflow&&!x.overlap),[engine,file,lang,width,metrics.blocks.filter(x=>x.overflow||x.overlap)]);
 if(file!=='seo-setup.html'){
  check(metrics.blocks.some(x=>x.kind==='endpoint'&&x.text.includes(endpoint)),[file,lang,'endpoint']);
  check(metrics.blocks.some(x=>x.kind==='shell'&&x.text.includes('claude mcp login poly-glot')),[file,lang,'command']);
  check(metrics.blocks.some(x=>x.kind==='prompt'),[file,lang,'prompt']);
  check(metrics.commands.includes('claude')&&metrics.flags.includes('--scope')&&metrics.strings.some(t=>t.includes(endpoint)),[file,lang,'shell colors']);
  check(metrics.literals.some(x=>x.includes('get_subscription_status')),[file,lang,'bare tool literal']);
  check(!metrics.literals.includes('MCP')&&!metrics.literals.includes('Poly-Glot'),[file,lang,'arbitrary prose highlighted']);
 }
 if(file==='mcp-integrations.html'||file==='connect.html'){
  check(metrics.keys.includes('"mcpServers"')&&metrics.keys.includes('"url"'),[file,lang,'JSON keys']);
  check(metrics.strings.some(x=>x.includes(endpoint)),[file,lang,'JSON strings']);
 }
}
(async()=>{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch();try{const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  for(const [file,lang,width] of [['mcp-integrations.html','EN',1280],['mcp-integrations.html','AR',320],['connect.html','JA',390],['index.html','EN',320],['seo-setup.html','EN',390]]){
   await page.setViewportSize({width,height:844});await load(page,file,lang);await inspect(page,file,lang,width,engine.name());
   if(process.env.PG_CODE_SCREENSHOT_DIR&&engine===chromium&&file==='mcp-integrations.html'&&lang==='EN'){
    const dir=process.env.PG_CODE_SCREENSHOT_DIR;fs.mkdirSync(dir,{recursive:true});
    await page.locator('.pg-client-guide-card').first().screenshot({path:path.join(dir,'json-config.png')});
    await page.locator('[data-pg-mcp-auth] .pg-code-snippet').nth(2).screenshot({path:path.join(dir,'shell-command.png')});
   }
  }
  console.log('PASS '+engine.name()+': highlighted inline, JSON, shell, endpoints and prompt styles; RTL and mobile Copy geometry');
  if(engine===chromium){
   await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:base});
   await page.setViewportSize({width:390,height:844});
   for(const lang of languages){
    await load(page,'mcp-integrations.html',lang);
    const prompt=page.locator('[data-pg-mcp-auth-key="4"]');
    assert.equal(await prompt.getAttribute('data-pg-code-kind'),'prompt',lang);
    assert.equal(await prompt.textContent(),await page.evaluate(l=>window._pgMcpAuthCopy[l][4],lang),lang);
    await inspect(page,'mcp-integrations.html',lang,390,engine.name());
   }
   await load(page,'mcp-integrations.html','EN');
   const samples=page.locator('.pg-code-snippet');
   for(const kind of ['endpoint','shell','json','prompt']){
    const block=samples.filter({has:page.locator('.pg-code-snippet-content[data-pg-code-kind="'+kind+'"]')}).first();
    const original=(await block.locator('.pg-code-snippet-content').textContent()).replace(/\u00a0/g,' ').trim();
    await block.locator('[data-pg-copy-button]').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),original,kind);
    if(kind==='json')check(Object.values(JSON.parse(original)).length>0,'pasted JSON invalid');
   }
   console.log('PASS Chromium: 38 localized prompts and literal ranges; exact real clipboard for endpoint, JSON, shell and natural-language prompt');
  }
  }finally{await browser.close();}
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
