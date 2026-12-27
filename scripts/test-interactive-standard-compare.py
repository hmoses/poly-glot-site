#!/usr/bin/env python3
"""Offline manual comparison and captured animation contract; run from repo root.

Usage: python3 scripts/test-interactive-standard-compare.py [http://localhost:8000/]
Install playwright and its Chromium browser; serve the repository before running.
No provider request is made. All answers are fixture text.
"""
import sys
import os
import json
from pathlib import Path
from PIL import Image
from urllib.parse import urlencode, urlsplit
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv)>1 else "http://localhost:8000/"
origin=urlsplit(URL)
assert origin.scheme=="http" and origin.hostname in ("127.0.0.1","localhost","::1") and not origin.username and not origin.password, "Run this regression only against a local loopback site"
LANGS = "EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM".split()
# Each tap is anchored to measured pixels from the original captured screen.
root=Path(__file__).resolve().parents[1]
evidence=json.loads((root/"assets/img/standard-animation/manual-paste-controls.json").read_text())
assert evidence["sourceSize"]==[390,844] and set(evidence["locales"])==set(LANGS)
for lang,controls in evidence["locales"].items():
    im=Image.open(root/evidence["source"].replace("{locale}",lang)).convert("RGB")
    assert im.size==(390,844)
    for provider in ("chatgpt","claude"):
        left,top,right,bottom=controls[provider]
        assert right-left>300 and 40<=bottom-top<=48 and 0<=left<right<=390 and 0<=top<bottom<=844
        # Green button background away from text, checked against actual pixels.
        for x in (50,80,310,340):
            for y in (top+9,(top+bottom)//2,bottom-9):
                r,g,b=im.getpixel((x,y))
                assert g>r+14 and g>b+3, (lang,provider,x,y,(r,g,b))
    assert controls["chatgpt"][3]<controls["claude"][1]
    assert all(controls[k].strip() for k in ("paste","response","detail"))
with sync_playwright() as p:
    opts={}
    if os.getenv("PG_CHROMIUM_EXECUTABLE"):opts={"executable_path":os.environ["PG_CHROMIUM_EXECUTABLE"],"args":["--no-sandbox"]}
    browser = p.chromium.launch(**opts)
    def offline_page(**kwargs):
        page=browser.new_page(service_workers='block',**kwargs)
        # The website demo needs no external provider, analytics, payment, or API traffic.
        def route_local(route):
            u=urlsplit(route.request.url)
            if u.scheme==origin.scheme and u.netloc==origin.netloc:
                route.continue_()
            else:
                route.abort()
        page.route("**/*",route_local)
        return page
    for lang in LANGS:
        page = offline_page(viewport={"width":390,"height":844},reduced_motion="reduce")
        page.goto(URL+"?"+urlencode({"lang":lang}),wait_until="domcontentloaded")
        modes=page.locator("#compare-modes")
        modes.wait_for(state="visible")
        page.wait_for_function("c=>window.PGProductFacts?.facts?.standard[c] && document.querySelector('#compare-modes [data-pg-compare-mode=standard]').textContent===window.PGProductFacts.facts.standard[c]",arg=lang)
        assert modes.locator("h2").nth(0).inner_text()==page.evaluate("c=>window.PGManualCompareNames[c]",lang)
        assert modes.locator("h2").nth(1).inner_text()==page.evaluate("c=>window.PGProductFacts.facts.live[c][0]",lang)
        assert modes.locator("[data-pg-compare-mode=stream]").inner_text()==page.evaluate("c=>window.PGLiveCompareSummaries[c]+' '+window.PGProductFacts.facts.live[c][1]",lang)
        assert modes.locator("[data-pg-compare-mode=pricing]").inner_text()==page.evaluate("c=>window.PGProductFacts.facts.livePricing[c].slice(0,2).join(' ')",lang)
        assert modes.evaluate("(el)=>el.scrollWidth<=el.clientWidth+1")
        modes.locator('a[href="#pg-compare-guide"]').click()
        assert page.locator("#pg-compare-guide").is_visible()
        assert page.locator("#pg-compare-guide-title").inner_text()==page.evaluate("c=>window.PGManualCompareNames[c]",lang)
        assert page.locator("#pg-live-stream").is_visible()
        page.wait_for_function("window.PGActualSiteDemo?.state.ready")
        assert page.locator("[data-demo-step='3']").inner_text()==page.evaluate("c=>window.PGManualCompareNames[c]",lang)

        # Actual captured iPhone UI: both modes use the same presentation.
        manual=page.locator("#pg-manual-stream")
        live=page.locator("#pg-live-stream")
        manual.wait_for(state="visible")
        page.wait_for_function("window.PGManualCompareDemo?.ready && window.PGPremiumSite?.ready")
        assert manual.get_attribute("data-pg-frame")=="results"
        assert manual.get_attribute("data-pg-locale")==lang
        assert manual.locator(".pg-example-caption").inner_text()==live.locator(".pg-example-caption").inner_text()
        assert manual.locator(".pg-demo-replay").inner_text()==live.locator(".pg-demo-replay").inner_text()
        assert manual.locator("img").get_attribute("src").endswith(f"iphone-{lang}-results.webp?v=20261224-template")
        page.wait_for_function("document.querySelector('#pg-manual-iphone-frame').complete && document.querySelector('#pg-manual-iphone-frame').naturalWidth>0")
        assert manual.locator(".pg-live-iphone-cursor").is_hidden()
        assert manual.evaluate("(el)=>el.scrollWidth<=el.clientWidth+1")
        # Shared styling, visual geometry, and one-column mobile layout.
        for cls in [".pg-live-iphone-hardware",".pg-live-iphone-screen"]:
            a=manual.locator(cls).bounding_box()
            b=live.locator(cls).bounding_box()
            assert abs(a["width"]-b["width"])<=1 and abs(a["height"]-b["height"])<=1,(lang,cls,a,b)
        assert manual.evaluate("(el)=>getComputedStyle(el).gridTemplateColumns.split(' ').length===1")
        manual.locator(".pg-demo-replay").click()
        assert manual.get_attribute("data-pg-animation")=="complete"  # reduced motion
        demo=page.locator("#pg-compare-practice")
        demo.wait_for(state="visible")
        assert demo.get_attribute("dir")==("rtl" if lang in ("AR","HE") else "ltr")
        assert demo.locator(".pc-note").first.inner_text()==page.evaluate("c => window.PGWorkspaceRecoveryCopy[c][4]",lang)
        assert demo.locator(".pc-prompt").inner_text().strip()
        assert demo.locator("[data-pc-action=prepare]").is_disabled()
        demo.locator("input").nth(0).check()
        assert demo.locator("[data-pc-action=prepare]").is_disabled()
        demo.locator("input").nth(1).check()
        demo.locator("[data-pc-action=prepare]").click()
        for i in range(2):
            card=demo.locator("article").nth(i)
            assert card.locator(".pc-sample").is_hidden()
            card.locator("[data-pc-action=send]").click()
            assert card.locator(".pc-sample").inner_text()==page.evaluate("([c,i])=>window._pgMacDemoResponses[c][i]",[lang,i])
            assert card.locator("[data-pc-action=paste]").is_hidden()
            card.locator("[data-pc-action=copy]").click()
            card.locator("[data-pc-action=paste]").click()
            assert card.get_attribute("data-collected")=="true"
        demo.locator("[data-pc-action=pick]").nth(1).click()
        assert demo.locator(".pc-result").inner_text()=="✓ Claude"
        assert demo.evaluate("(el)=>el.scrollWidth<=el.clientWidth+1")
        demo.locator("[data-pc-action=reset]").click()
        assert demo.locator(".pc-grid").is_hidden()
        assert demo.locator("[data-pc-action=prepare]").is_disabled()
        page.goto(URL.rstrip("/")+"/compare-ai-tools.html?"+urlencode({"lang":lang}),wait_until="domcontentloaded")
        walk=page.locator("[data-pg-demo-topic=compare]")
        walk.wait_for(state="visible")
        page.wait_for_function("c=>window.PGManualCompareNames?.[c] && document.querySelector('[data-pg-demo-choice=compare]').textContent===window.PGManualCompareNames[c]",arg=lang)
        assert walk.locator("[data-pg-demo-link]").get_attribute("href").endswith("#pg-compare-guide")
        walk.locator("[data-pg-demo-choice=live]").click()
        assert walk.locator("[data-pg-demo-link]").get_attribute("href").endswith("#pg-live-stream")
        assert page.locator("a[data-pg-guide-href='compare-ai-tools.html#live-compare']").first.is_visible()
        walk.locator("[data-pg-demo-choice=compare]").click()
        walk.locator("[data-pg-demo-link]").click()
        assert page.locator("#pg-compare-guide").is_visible()
        assert page.locator("#pg-compare-practice").is_visible()
        page.close()
    page=offline_page(viewport={"width":1200,"height":900},reduced_motion="no-preference")
    page.goto(URL,wait_until="domcontentloaded")
    page.wait_for_function("window.PGActualSiteDemo?.state.ready")
    page.locator("[data-demo-step='3']").click()
    page.wait_for_function("window.PGActualSiteDemo?.state.playback==='running'")
    page.wait_for_function("window.PGActualSiteDemo?.state.frame==='provider-one'",timeout=15000)
    page.wait_for_function("window.PGActualSiteDemo?.state.frame==='results'",timeout=30000)
    page.locator("#pg-actual-demo-play").click()
    page.wait_for_function("window.PGActualSiteDemo?.state.playback==='running'")
    page.locator("#pg-actual-demo-play").click()
    page.wait_for_function("window.PGActualSiteDemo?.state.playback==='paused'")
    # Explicitly exercise the dedicated Manual Compare player without disturbing Live.
    page.locator('#compare-modes a[href="#pg-compare-guide"]').click()
    page.wait_for_function("window.PGManualCompareDemo?.ready")
    manual=page.locator("#pg-manual-stream")
    if manual.get_attribute("data-pg-animation")=="running":
        manual.locator(".pg-demo-replay").click()
    manual.locator(".pg-demo-replay").click()
    page.wait_for_function("window.PGManualCompareDemo.state.animation==='running'")
    page.wait_for_function("window.PGManualCompareDemo.state.frame==='provider-one'",timeout=15000)
    manual.locator(".pg-demo-replay").click()
    assert manual.get_attribute("data-pg-animation")=="paused"
    manual.locator(".pg-demo-replay").click()
    page.wait_for_function("window.PGManualCompareDemo.state.phase==='chatgpt-paste-detail'",timeout=25000)
    assert manual.get_attribute("data-tap-provider")=="chatgpt"
    assert manual.get_attribute("data-pg-frame")=="collect"
    inset=manual.locator(".pg-manual-paste-detail")
    assert inset.is_visible()
    assert inset.locator("p").inner_text()==evidence["locales"]["EN"]["detail"]
    assert inset.locator(".pg-manual-detail-crop").get_attribute("data-source-frame")=="collected-one"
    assert inset.locator(".pg-manual-detail-crop .pg-live-iphone-cursor").is_visible()
    assert "iphone-EN-collected-one.webp" in inset.locator(".pg-manual-detail-crop").evaluate("(e)=>getComputedStyle(e).backgroundImage")
    page.wait_for_function("window.PGManualCompareDemo.state.phase==='chatgpt-collected'",timeout=10000)
    assert inset.is_hidden()
    assert manual.get_attribute("data-pg-frame")=="collected-one"
    page.wait_for_function("window.PGManualCompareDemo.state.phase==='claude-paste'",timeout=10000)
    assert manual.get_attribute("data-tap-provider")=="claude"
    cursor=manual.locator(".pg-live-iphone-screen .pg-live-iphone-cursor")
    assert cursor.is_visible()
    bounds=evidence["locales"]["EN"]["claude"]
    point=cursor.evaluate("(e)=>[parseFloat(e.style.left),parseFloat(e.style.top)]")
    assert abs(point[0]-(bounds[0]+bounds[2])/2/390*100)<0.1
    assert abs(point[1]-(bounds[1]+bounds[3])/2/844*100)<0.1
    page.wait_for_function("window.PGManualCompareDemo.state.phase==='results' && window.PGManualCompareDemo.state.animation==='complete'",timeout=10000)
    assert manual.locator("img").get_attribute("src").endswith("iphone-EN-results.webp?v=20261224-template")
    page.close()
    browser.close()
print("PASS: 38 localized practice workflows, actual Paste control evidence and ordered per-provider tap phases, shared player styling and replay/stop")
