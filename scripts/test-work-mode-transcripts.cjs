'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8895/').replace(/\/$/,'')+'/';
const labels=require('../assets/js/work-transcript-labels.json');
const fixtures=[['manual',5],['live',4]];
const cases=Object.keys(labels).map(l=>[l,l==='EN'?'web-preview.html':'lang/'+({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase())+'/web-preview.html',l==='EN'?1280:390]);
(async()=>{for(const engine of [chromium,webkit]){const b=await engine.launch();try{
 const ctx=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort());
 const page=await ctx.newPage();
 for(const [lang,route,width] of cases){
  await page.setViewportSize({width,height:844});
  const resp=await page.goto(base+route,{waitUntil:'domcontentloaded'});assert(resp.ok());
  assert.equal(await page.locator('html').getAttribute('dir'),['AR','HE'].includes(lang)?'rtl':'ltr');
  const section=page.locator('#web-work-mode');
  const tag=({ZH:'zh-Hans',ZH_TW:'zh-Hant'}[lang]||lang.toLowerCase());assert.equal(await section.locator('details[lang="'+tag+'"]').count(),2);
  for(const [flow,count] of fixtures){const name=lang+'-'+flow;
   const article=section.locator('article').filter({has:page.locator('source[src$="'+name+'.mp4"]')});
   assert.equal(await article.count(),1);
   const details=article.locator('details[lang="'+tag+'"]'),summary=details.locator('summary'),p=details.locator('p');
   assert.equal(await summary.innerText(),labels[lang]);assert(await summary.isVisible());assert(await p.isHidden());
   await summary.focus();assert(await summary.evaluate(e=>e===document.activeElement));
   await page.keyboard.press('Enter');assert.equal(await details.getAttribute('open'),'');assert(await p.isVisible());
   const cueText=await p.textContent();
   const vtt=fs.readFileSync('assets/img/web-preview/work-mode/full-localized/'+name+'.vtt','utf8');
   const cues=Array.from(vtt.matchAll(/^\d\d:\d\d:\d\d\.\d{3} --> [^\r\n]+\r?\n([^\r\n]+(?:\r?\n(?!\r?\n)[^\r\n]+)*)/gm),m=>m[1].trim().replace(/\r?\n/g,' '));
   assert.equal(cues.length,count);assert.equal(cueText,cues.join(' · '));
   assert(await summary.evaluate(e=>e===document.activeElement));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.keyboard.press('Enter');assert.equal(await details.getAttribute('open'),null);assert(await p.isHidden());
   assert(await summary.evaluate(e=>e===document.activeElement));
  }
  console.log('PASS',engine.name(),lang,width,'both keyboard disclosure transcripts');
 }
 }finally{await b.close()}}console.log('PASS 152 keyboard-open/close, exact cue text, focus and responsive disclosure checks')})().catch(e=>{console.error(e);process.exitCode=1});
