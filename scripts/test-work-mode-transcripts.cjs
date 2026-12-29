'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8895/').replace(/\/$/,'')+'/';
const fixtures=[
 ['work-document-manual',6,'Return and paste sample replies; no provider requests','Export the reviewed Markdown deliverable'],
 ['work-code-live-preview',4,'Optional Live Compare preview—local fixture only','Stream two clearly simulated responses']
];
const cases=[['EN','web-preview.html',1280],['JA','lang/ja/web-preview.html',390],['AR','lang/ar/web-preview.html',390]];
(async()=>{for(const engine of [chromium,webkit]){const b=await engine.launch();try{
 const ctx=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort());
 const page=await ctx.newPage();
 for(const [lang,route,width] of cases){
  await page.setViewportSize({width,height:844});
  const resp=await page.goto(base+route,{waitUntil:'domcontentloaded'});assert(resp.ok());
  assert.equal(await page.locator('html').getAttribute('dir'),lang==='AR'?'rtl':'ltr');
  const section=page.locator('#web-work-mode');
  assert.equal(await section.locator('details[lang=en]').count(),2);
  for(const [name,count,...required] of fixtures){
   const article=section.locator('article').filter({has:page.locator('source[src$="'+name+'.mp4"]')});
   assert.equal(await article.count(),1);
   const details=article.locator('details[lang=en]'),summary=details.locator('summary'),p=details.locator('p');
   assert(await summary.isVisible());assert(await p.isHidden());
   await summary.focus();assert(await summary.evaluate(e=>e===document.activeElement));
   await page.keyboard.press('Enter');assert.equal(await details.getAttribute('open'),'');assert(await p.isVisible());
   const cueText=await p.textContent();
   const vtt=fs.readFileSync('assets/img/web-preview/work-mode/'+name+'.vtt','utf8');
   const cues=Array.from(vtt.matchAll(/^\d\d:\d\d:\d\d\.\d{3} --> [^\r\n]+\r?\n([^\r\n]+(?:\r?\n(?!\r?\n)[^\r\n]+)*)/gm),m=>m[1].trim().replace(/\r?\n/g,' '));
   assert.equal(cues.length,count);assert.equal(cueText,cues.join(' · '));for(const cue of required)assert(cueText.includes(cue));
   assert(await summary.evaluate(e=>e===document.activeElement));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.keyboard.press('Enter');assert.equal(await details.getAttribute('open'),null);assert(await p.isHidden());
   assert(await summary.evaluate(e=>e===document.activeElement));
  }
  console.log('PASS',engine.name(),lang,width,'both keyboard disclosure transcripts');
 }
 }finally{await b.close()}}console.log('PASS 12 keyboard-open/close, exact cue text, focus and responsive disclosure checks')})().catch(e=>{console.error(e);process.exitCode=1});
