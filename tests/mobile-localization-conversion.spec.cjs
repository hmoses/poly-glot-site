const {test,expect}=require('@playwright/test');
const pages=['','compare-ai-tools.html','multilingual-ai-workspace.html','prompt-templates.html','mcp-integrations.html','privacy-and-pricing.html','connect.html','support.html','privacy.html','terms.html'];
const languages=['EN','ES','FR','DE','IT','PT','NL','RU','ZH','ZH_TW','JA','KO','AR','HI','BN','TR','PL','SV','NO','DA','FI','EL','HE','ID','MS','TH','VI','UK','CS','RO','HU','SK','HR','CA','AF','SW','HA','AM'];
const base=process.env.PG_TEST_URL||'http://127.0.0.1:8765/';
for(const width of [320,390,430,768,1280]){
 for(const lang of languages){
  test('all pages '+lang+' '+width,async({page})=>{
   test.setTimeout(180000);
   await page.setViewportSize({width,height:844});
   // This local layout/locale matrix must not wait on external analytics or AI services.
   await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   for(const path of pages){
    const response=await page.goto(base+path+'?lang='+encodeURIComponent(lang),{waitUntil:'domcontentloaded'});
    expect(response.status()).toBeLessThan(400);
    await page.waitForFunction(()=>window.PGProductFacts&&window._pgI18n);
    await expect.poll(()=>page.evaluate(()=>window.PGProductFacts.lang()),{timeout:10000}).toBe(lang);
    await page.waitForTimeout(350);
    const state=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,locale:window.PGProductFacts.lang(),standard:window.PGProductFacts.facts.standard[window.PGProductFacts.lang()]}));
    expect(state.scroll,state.locale+' '+path+' horizontal overflow').toBeLessThanOrEqual(state.client+2);
    expect(state.standard).toBeTruthy();
    if(lang==='AR'||lang==='HE')expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
    if(!path){
     await expect(page.locator('.hero-phone-mock .pg-phone-prompt-box')).toContainText('<Username>');
     const select=page.locator('.hero-phone-mock .pg-phone-output-select strong');
     if(lang==='EN')expect(await select.evaluate(e=>e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight))).toBeLessThan(1.25);
     await expect(page.locator('[data-pg-fact=standard]').first()).not.toContainText('No accounts, no APIs');
    }else if(!['privacy.html','terms.html'].includes(path)){
     const demo=page.locator('[data-pg-demo-topic]');
     await expect(demo).toBeVisible();
     const buttons=demo.locator('[data-pg-demo-choice]');
     await expect(buttons).toHaveCount(2);
     await buttons.nth(1).click();
     await expect(buttons.nth(1)).toHaveAttribute('aria-pressed','true');
     await expect(demo.locator('[data-pg-demo-body]')).not.toBeEmpty();
     expect(await demo.locator('[data-pg-demo-link]').getAttribute('href')).toContain('lang=');
    }
   }
  });
 }
}
