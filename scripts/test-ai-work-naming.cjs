'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),{copy,workflowGuidance}=require('../assets/js/work-mode-docs.js'),names=require('../assets/js/ai-work-names.json');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8896/').replace(/\/$/,'')+'/';
(async()=>{assert.equal(Object.keys(names).length,38);
for(const engine of [chromium,webkit]){const b=await engine.launch();try{const p=await b.newPage({viewport:{width:390,height:844}});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PGChatUpdates&&window.PGWorkModeDocs&&window.pgChat&&window._pgI18n);
 await p.evaluate(()=>{_pgI18n.setLang('EN','');pgChat.clear();pgChat.ask('AI Work')});
 await p.waitForSelector('[data-pg-work-reply]',{state:'attached'});
 for(const [l,row] of Object.entries(copy)){
  await p.evaluate(code=>_pgI18n.setLang(code,''),l);
  await p.waitForFunction(({l,title,body})=>PGWorkModeDocs.key()===l&&document.querySelector('#pg-work-mode-docs summary')?.textContent===title&&document.querySelector('[data-pg-work-reply] .pgChat-text')?.textContent.includes(body),{l,title:row[0],body:row[1]});
  assert.equal(await p.evaluate(l=>PGChatUpdates.lookup(PGWorkModeDocs.copy[l][0],l),l),'work mode');const g=workflowGuidance[l],slug=({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase()),link='https://hmoses.github.io/poly-glot-site/'+(l==='EN'?'':'lang/'+slug+'/')+'web-preview.html#work-interactive-guide';const reply=p.locator('[data-pg-work-reply] .pgChat-text');for(const value of [g.provider,g.ios,g.mac,g.web])assert((await reply.textContent()).includes(value),l+' '+value);assert.equal(await reply.locator('a').filter({hasText:g.help}).getAttribute('href'),link);assert.equal(await p.evaluate(l=>PGChatUpdates.lookup(PGWorkModeDocs.copy[l][0]+' prompt injection',l),l),'ai security');assert.deepEqual(await p.locator('#pg-work-mode-docs [data-pg-work-source-guidance]').allTextContents(),[g.provider,'iPhone / iPad · '+g.ios,'Mac · '+g.mac]);assert.equal(await p.locator('#pgChat-messages .user .pgChat-text').innerText(),'AI Work');assert(row[0].startsWith(names[l].work+' — '));
 }
 await p.goto(base+'mcp-integrations.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PGWorkModeDocs&&window._pgI18n);
 for(const [l,row] of Object.entries(copy)){
  await p.evaluate(code=>_pgI18n.setLang(code,''),l);
  await p.waitForFunction(({l,name,body})=>PGWorkModeDocs.key()===l&&document.querySelector('#pg-work-mode-mcp-docs [data-pg-work-name]')?.textContent===name&&document.querySelector('#pg-work-mode-mcp-docs [data-pg-work-copy="3"]')?.textContent.replace(/\s+/g,' ').trim()===body.replace(/\s+/g,' ').trim(),{l,name:names[l].work,body:row[3]});
 }
 console.log('PASS',engine.name(),'all 38 AI Work titles, live chatbot and MCP section switches, preserved conversation');
 }finally{await b.close()}}
})().catch(e=>{console.error(e);process.exitCode=1});
