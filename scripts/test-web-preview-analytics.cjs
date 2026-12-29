const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const assert=require('node:assert/strict');const fs=require('node:fs');
(async()=>{for(const engine of [chromium,webkit]){const browser=await engine.launch({headless:true});
const context=await browser.newContext();let tags=0;
await context.route('https://www.googletagmanager.com/**',r=>{tags++;return r.fulfill({status:200,contentType:'application/javascript',body:''})});
await context.route('https://www.google-analytics.com/**',r=>r.abort());
const page=await context.newPage();
for(const lang of ['','lang/fi/','lang/ar/']){
await page.goto((process.env.PG_TEST_URL||'http://127.0.0.1:8897').replace(/\/$/,'')+'/'+lang+'web-preview.html');await page.evaluate(()=>localStorage.removeItem('pg_web_preview_google_consent_v1'));await page.reload();
const prev=tags;await page.waitForTimeout(150);assert.equal(tags,prev);
await page.locator('[data-analytics-allow]').click();await page.waitForFunction(()=>window.dataLayer?.some(x=>x[0]==='event'&&x[1]==='page_view'));assert.equal(tags,prev+1);
let rows=await page.evaluate(()=>window.dataLayer.map(x=>Array.from(x)));assert(rows.some(x=>x[0]==='config'&&x[2].allow_ad_personalization_signals===false));assert(rows.filter(x=>x[0]==='event'&&x[1]==='page_view').length===1);assert(!JSON.stringify(rows).includes('utm_'));
await page.locator('[data-analytics-deny]').click();assert(await page.evaluate(()=>window['ga-disable-G-MECD55W2RG']===true));await page.reload();await page.waitForTimeout(100);assert.equal(tags,prev+1);
}
await browser.close();console.log('PASS',engine.name(),'consent, revocation and localized preview, no real GA traffic')}
})().catch(e=>{console.error(e);process.exit(1)})
