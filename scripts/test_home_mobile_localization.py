#!/usr/bin/env python3
"""Regression for mobile Mac showcase captions and live site locale transitions."""
import asyncio,os,threading,http.server,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
async def main():
    os.chdir(ROOT)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',8877),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(headless=True,args=['--no-sandbox'])
        page=await browser.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        await page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1:") else r.abort())
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        await page.goto('http://127.0.0.1:8877/?lang=FR',wait_until='domcontentloaded',timeout=30000)
        await page.wait_for_function('window._pgI18n&&window._pgDeviceUI&&window._pgI18n.curLang()==="FR"',timeout=15000)
        await page.wait_for_function('window.PGCurrentPreview?.state.ready')
        await page.evaluate("document.getElementById('screenshots').closest('details').open=true")
        await page.locator('#pg-current-preview [data-device="mac"]').click()
        labels=json.loads((ROOT/'assets/img/current-ui/labels.json').read_text())['mac']
        tabs=['askanyai','templates','magicstudio','howtouse','history']
        async def check(code,tab):
            await page.locator('#pg-current-preview [data-screen="'+tab+'"]').click()
            await page.wait_for_function("(suffix)=>{const i=document.getElementById('pg-current-image');return i.complete&&i.naturalWidth===1200&&i.src.includes(suffix)}",arg='mac-'+code+'-'+tab+'.webp')
            data=await page.evaluate("""() => {
              const r=document.getElementById('pg-current-preview'), t=r.querySelector('[data-screen][aria-selected="true"]'), i=document.getElementById('pg-current-image');
              return {lang:window._pgI18n.curLang(),active:t.dataset.screen,caption:t.textContent.trim(),device:r.dataset.device,
              previewLocale:r.lang,title:document.querySelector('#demo [data-i18n="demoH"]').textContent.trim(),expected:window._pgI18n.gt('demoH',window._pgI18n.curLang()),alt:i.alt,visible:i.getBoundingClientRect().width>0,overflow:r.scrollWidth-r.clientWidth};
            }""")
            expected=labels[code][tabs.index(tab)]
            assert data['lang']==code and data['device']=='mac' and data['active']==tab,(code,tab,data)
            assert data['caption']==expected and expected in data['alt'],(code,tab,data)
            assert data['title']==data['expected'] and data['previewLocale']==code.lower(),(code,tab,data)
            assert data['visible'] and data['overflow']<=2,(code,tab,data)
            print('PASS',code,tab,data['caption'],flush=True)
        for tab in tabs: await check('FR',tab)
        assert await page.locator("#demo").is_visible(), "Primary workflow is always visible"
        heading=page.locator('#demo .section-title[data-i18n="demoH"]')
        await heading.scroll_into_view_if_needed()
        await page.screenshot(path='mobile-french-localization-check.png',full_page=False)
        dims=await heading.evaluate('(e)=>({scroll:e.scrollWidth,client:e.clientWidth,rect:e.getBoundingClientRect().toJSON()})')
        assert dims['scroll']<=dims['client']+4,dims
        await page.evaluate("window._pgI18n.setLang('EN','🇺🇸')")
        await check('EN','askanyai')
        await page.evaluate("window._pgI18n.setLang('FR','🇫🇷')")
        await check('FR','templates')
        assert not errors,errors[:6]
        await browser.close()
    server.shutdown()
    print('PASS: mobile locale transitions, 5 Mac tabs, heading fit and FR-EN-FR switches')
if __name__=='__main__':asyncio.run(main())
