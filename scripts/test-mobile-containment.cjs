'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const base=(process.env.PG_TEST_URL||'http://127.0.0.1:8871/').replace(/\/$/,'')+'/';
const langs='EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM'.split(' ');
const widths=[320,375,390,430],slug=l=>({ZH:'zh-hans',ZH_TW:'zh-hant'}[l]||l.toLowerCase());
(async()=>{for(const engine of [chromium,webkit]){const b=await engine.launch();try{
 const ctx=await b.newContext({viewport:{width:390,height:844},reducedMotion:'no-preference',serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort());
 const p=await ctx.newPage();
 await p.goto(base+'?lang=EN',{waitUntil:'domcontentloaded'});
 // A real early wheel interaction cancels the existing fresh-visit top reset.
 await p.mouse.wheel(0,700);await p.waitForFunction(()=>scrollY>0);await p.waitForLoadState('load');
 await p.waitForFunction(()=>!document.documentElement.classList.contains('pg-fresh-visit-start')&&window.PGProductFacts&&window._pgI18n&&window.pgChat&&window.PGStorySite?.ready,undefined,{timeout:90000});
 assert(await p.evaluate(()=>scrollY>0),engine.name()+' real early user scroll survives page load');
 for(const l of langs){
  await p.evaluate(l=>_pgI18n.setLang(l,''),l);await p.waitForFunction(l=>PGProductFacts.lang()===l,l);
  for(const width of widths){
   await p.setViewportSize({width,height:844});
   // Fixed controls are explicitly inspected at the footer rather than relying on scrollWidth.
   await p.evaluate(()=>document.querySelector('#pg-final-cta a').scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForFunction(()=>document.querySelector('.pg-sticky-download').classList.contains('pg-story-demo-hidden'));
   assert(await p.locator('.pg-sticky-download').isHidden());assert.equal(await p.locator('.pg-sticky-download').getAttribute('aria-hidden'),'true');
   await p.evaluate(()=>window.scrollBy({top:document.querySelector('#features .feature-primary').getBoundingClientRect().top-130,behavior:'instant'}));
   await p.waitForFunction(()=>!document.querySelector('.pg-sticky-download').classList.contains('pg-story-demo-hidden'));
   await p.waitForTimeout(80);
   const results=await p.evaluate(()=>{
    const r=n=>{let x=n.getBoundingClientRect();return {x:x.left,y:x.top,right:x.right,bottom:x.bottom,w:x.width,h:x.height}};
    const root=document.documentElement.clientWidth,c=document.querySelector('#pg-final-cta'),card=r(c),children=[...c.children].map(n=>({box:r(n),scroll:n.scrollWidth,client:n.clientWidth,txt:n.innerText}));
    const textBounds=[...c.querySelectorAll('h2,p,a')].flatMap(e=>{const range=document.createRange();range.selectNodeContents(e);return [...range.getClientRects()].map(x=>({x:x.left,right:x.right}))});
    const sticky=document.querySelector('.pg-sticky-download'),chat=document.querySelector('#pgChat-bubble'),s=r(sticky),ch=r(chat);
    const hit=n=>{const q=r(n),t=document.elementFromPoint(q.x+q.w/2,q.y+q.h/2);return !!t&&n.contains(t)};
    const h=document.querySelector('#features h2'),f=document.querySelector('#features .feature-primary'),gap=r(f).y-r(h).bottom;
    return{root,vh:innerHeight,card,children,textBounds,sticky:s,chat:ch,stickyHit:hit(sticky),chatHit:hit(chat),href:sticky.href,padding:parseFloat(getComputedStyle(document.body).paddingBottom),gap,opacity:getComputedStyle(f).opacity,transform:getComputedStyle(f).transform,dir:document.documentElement.dir,heading:c.querySelector('h2').innerText,footerHref:c.querySelector('a').href};
   });
   const inside=(box,left=0,right=results.root)=>box.x>=left-1&&box.right<=right+1;
   assert(inside(results.card,12,results.root-12),JSON.stringify({l,width,results}));
   for(const x of results.children)assert(inside(x.box,results.card.x,results.card.right)&&x.scroll<=x.client+2,JSON.stringify({l,width,x}));
   for(const x of results.textBounds)assert(inside(x,results.card.x,results.card.right),JSON.stringify({l,width,x}));
   assert(results.heading.trim());assert(results.dir===(['AR','HE'].includes(l)?'rtl':'ltr'));
   assert(inside(results.sticky)&&inside(results.chat));assert(results.sticky.h>=44&&results.chat.w>=44&&results.chat.h>=44);
   assert(results.sticky.right+12<=results.chat.x+1&&Math.abs(results.sticky.bottom-results.chat.bottom)<=1,JSON.stringify({l,width,results}));
   assert(results.sticky.bottom<=results.vh-10&&results.chat.bottom<=results.vh-10);
   assert(results.stickyHit&&results.chatHit,JSON.stringify({l,width,results}));
   assert(results.padding>=results.sticky.h+12&&results.padding>=results.chat.h+12);
   assert(results.href.includes('id6804499285')&&results.footerHref.includes('id6804499285'));
   assert(results.gap>=0&&results.gap<=20&&results.opacity==='1'&&results.transform==='none',JSON.stringify({l,width,results}));
  }
  console.log('PASS',engine.name(),l,'320/375/390/430 actual card/text + sticky/chat + feature containment');
 }
 // Actual chat control opens/closes; no provider request, no download link click.
 await p.locator('#pgChat-bubble').click();await p.waitForFunction(()=>document.querySelector('#pgChat-window').classList.contains('open'));
 assert(await p.locator('.pg-sticky-download').isHidden());const rect=await p.locator('#pgChat-window').boundingBox();assert(rect.x>=0&&rect.x+rect.width<=430&&rect.y>=0&&rect.y+rect.height<=844);
 await p.evaluate(()=>pgChat.toggle());await p.waitForFunction(()=>!document.querySelector('#pgChat-window').classList.contains('open'));assert(await p.locator('.pg-sticky-download').isVisible());
 // Cold native homepage representative locales, and all server-rendered landing routes.
 for(const l of ['EN','DE','JA','AR','HE']){await p.setViewportSize({width:375,height:667});await p.goto(base+'?lang='+l,{waitUntil:'domcontentloaded'});await p.waitForFunction(l=>window.PGProductFacts?.lang()===l,l);assert(await p.evaluate(()=>{let r=document.querySelector('#pg-final-cta').getBoundingClientRect();return r.left>=12&&r.right<=document.documentElement.clientWidth-12}));}
 for(const [i,l] of langs.entries()){if(l==='EN')continue;await p.setViewportSize({width:i%2?320:430,height:844});let resp=await p.goto(base+'lang/'+slug(l)+'/',{waitUntil:'domcontentloaded'});assert(resp.ok());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));assert(await p.locator('.pg-locale-download').count()>0);for(const a of await p.locator('.pg-locale-download').all()){let box=await a.boundingBox();if(box)assert(box.x>=-1&&box.x+box.width<=await p.evaluate(()=>document.documentElement.clientWidth)+1&&box.height>=44);}}
 console.log('PASS',engine.name(),'cold native + 37 localized landing routes');
 }finally{await b.close()}}
 console.log('PASS 304 mobile language/width/engine containment checks + 84 cold route checks and chat functionality');
})().catch(e=>{console.error(e);process.exitCode=1});
