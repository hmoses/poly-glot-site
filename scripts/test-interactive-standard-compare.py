#!/usr/bin/env python3
"""Offline manual comparison and captured animation contract; run from repo root.

Usage: python3 scripts/test-interactive-standard-compare.py [http://localhost:8000/]
Install playwright and its Chromium browser; serve the repository before running.
No provider request is made. All answers are fixture text.
"""
import sys
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv)>1 else "http://localhost:8000/"
LANGS = "EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM".split()
with sync_playwright() as p:
    browser = p.chromium.launch()
    for lang in LANGS:
        page = browser.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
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
    page=browser.new_page(viewport={"width":1200,"height":900},reduced_motion="no-preference")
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
    page.wait_for_function("window.PGManualCompareDemo.state.frame==='collect'",timeout=25000)
    page.wait_for_function("window.PGManualCompareDemo.state.frame==='results' && window.PGManualCompareDemo.state.animation==='complete'",timeout=20000)
    assert manual.locator("img").get_attribute("src").endswith("iphone-EN-results.webp?v=20261224-template")
    page.close()
    browser.close()
print("PASS: 38 localized practice workflows, shared capture player styling and independent Manual Compare animation/reduced-motion/replay/stop")
