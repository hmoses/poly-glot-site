'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium,webkit}=require('playwright'),copy=require('../assets/js/web-preview-copy.js'),names=require('../assets/js/ai-work-names.json');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8913/').replace(/\/$/,'')+'/';
const langs=Object.keys(copy),slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase());
assert.equal(langs.length,38);
for(const l of langs){const r=l==='EN'?'':'lang/'+slug(l)+'/';const h=fs.readFileSync(r+'index.html','utf8');assert(h.includes('href="#pg-web-preview-callout"'),l);assert(h.includes('id="pg-web-preview-callout"'),l)}
const llms=fs.readFileSync('llms.txt','utf8');assert(llms.includes('`prepare_work`, `review_work`'));
for(const file of ['llms.txt','knowledge/mcp-integrations.md']){const docs=fs.readFileSync(file,'utf8');assert(docs.includes('Official registry release: 1.12.1 / 17 tools'),file+' current registry');assert(docs.includes('live remote runtime also reports 1.12.1 / 17 tools'),file+' runtime');assert(docs.includes('On December 25 the registry, public health response and MCP initialize handshake all reported 1.11.3 / 15 tools'),file+' dated history');assert(!docs.includes('Official registry release: 1.11.3'),file+' no stale current fact');}
for(const file of ['connect.html','mcp-integrations.html']){const html=fs.readFileSync(file,'utf8');assert(html.includes('Official MCP Registry · v1.12.1'),file+' registry label');assert(html.includes('Live MCP · v1.12.1 · Streamable HTTP · OAuth/PKCE · 17'),file+' runtime label');assert(!html.includes('Official MCP Registry · v1.11.3'),file+' no stale label');}require('./assert-canonical-app-references.cjs')(llms);
(async()=>{for(const engine of [chromium,webkit]){const b=await engine.launch();try{let ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort());
let p=await ctx.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{window.pgForcedScrollCalls=[];const f=window.scrollTo;window.scrollTo=function(...a){pgForcedScrollCalls.push(a);return f.apply(window,a)}});
const ready=()=>p.waitForFunction(()=>window._pgI18n?.LANGS?.length===38&&window.PGProductFacts&&window.PGWebPreviewCopy&&document.querySelector('#pg-ai-work-coming-soon')?.dataset.workComingLocale);
await p.goto(base+'?lang=EN',{waitUntil:'load'});await ready();assert.equal(await p.evaluate(()=>scrollY),0);
await p.evaluate(()=>scrollTo(0,2000));await p.waitForTimeout(450);await p.reload({waitUntil:'load'});await ready();await p.waitForTimeout(500);
assert(Math.abs((await p.evaluate(()=>scrollY))-2000)<120,'native refresh restoration');
assert.equal(await p.evaluate(()=>pgForcedScrollCalls.filter(x=>x[0]===0&&x[1]===0).length),0,'no forced reset');
for(const l of [...langs,'EN']){
 await p.evaluate(l=>{const f=_pgI18n.LANGS.find(x=>x.code===l);_pgI18n.setLang(l,f.flag)},l);
 await p.waitForFunction(l=>document.querySelector('#pg-ai-work-coming-soon')?.dataset.workComingLocale===l&&document.querySelector('#pg-mobile-menu [href="#pg-web-preview-callout"]')?.textContent===PGWebPreviewCopy[l].cta,l);
 assert.equal(await p.locator('#pg-mobile-menu [data-work-coming-nav]').textContent(),names[l].work);
 assert.equal(await p.locator('html').getAttribute('dir'),['AR','HE'].includes(l)?'rtl':'ltr');
 const toggle=p.locator('.nav-mobile-toggle'),menu=p.locator('#pg-mobile-menu'),link=menu.locator('[href="#pg-web-preview-callout"]'),label=engine.name()+' '+l;
 // After changing locale, await the actual closed menu and a stable button
 // position across animation frames, including RTL layout reflow.
 await p.waitForFunction(()=>{const b=document.querySelector('.nav-mobile-toggle'),m=document.querySelector('#pg-mobile-menu');return b?.getAttribute('aria-expanded')==='false'&&!m?.classList.contains('show-mobile');});
 await toggle.scrollIntoViewIfNeeded();
 await toggle.evaluate(async b=>{let before=null;for(let i=0;i<120;i++){await new Promise(requestAnimationFrame);const r=b.getBoundingClientRect(),v=[r.x,r.y,r.width,r.height];if(before&&v.every((n,i)=>Math.abs(n-before[i])<.1))return;before=v;}throw Error('Navigation button layout did not stabilize');});
 await toggle.click();
 await p.waitForFunction(()=>{const b=document.querySelector('.nav-mobile-toggle'),m=document.querySelector('#pg-mobile-menu');return b?.getAttribute('aria-expanded')==='true'&&m?.classList.contains('show-mobile');},null,{timeout:10000}).catch(async e=>{const state=await p.evaluate(()=>{const b=document.querySelector('.nav-mobile-toggle'),r=b.getBoundingClientRect(),m=document.querySelector('#pg-mobile-menu');return {expanded:b.getAttribute('aria-expanded'),menu:m.className,locale:window._pgI18n?.curLang(),direction:document.documentElement.dir,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,200)};});throw Error(label+' real navigation open failed: '+JSON.stringify(state)+' '+e.message);});
 assert.equal(await toggle.getAttribute('aria-expanded'),'true');await link.waitFor({state:'visible'});assert(await link.isVisible());await p.keyboard.press('Escape');await p.waitForFunction(()=>document.querySelector('.nav-mobile-toggle')?.getAttribute('aria-expanded')==='false');assert.equal(await toggle.getAttribute('aria-expanded'),'false');
 console.log('PASS',engine.name(),l,'menu language/RTL/open/close');
}
await p.locator('.nav-mobile-toggle').click();await p.locator('#pg-mobile-menu [href="#pg-web-preview-callout"]').click();await p.waitForFunction(()=>location.hash==='#pg-web-preview-callout');assert.equal(await p.locator('.nav-mobile-toggle').getAttribute('aria-expanded'),'false');
await p.reload({waitUntil:'load'});await ready();assert.equal(await p.evaluate(()=>location.hash),'#pg-web-preview-callout');
for(const l of ['FI','AR','JA','ZH_TW']){await p.goto(base+'lang/'+slug(l)+'/',{waitUntil:'domcontentloaded'});assert.equal(await p.locator('.pg-work-locale-nav [href="#pg-web-preview-callout"]').textContent(),copy[l].cta)}
assert.deepEqual(errors,[]);console.log('PASS',engine.name(),'native refresh, anchor, 38 locale switch, cold links');}finally{await b.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
