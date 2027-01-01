#!/usr/bin/env python3
"""Offline manual comparison and captured animation contract; run from repo root.

Usage: python3 scripts/test-interactive-standard-compare.py [http://localhost:8000/]
Install playwright and its Chromium browser; serve the repository before running.
No provider request is made. All answers are fixture text.
"""
import sys
import os
import json
import hashlib
from pathlib import Path
from PIL import Image
from urllib.parse import urlencode, urlsplit
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv)>1 else "http://localhost:8000/"
origin=urlsplit(URL)
assert origin.scheme=="http" and origin.hostname in ("127.0.0.1","localhost","::1") and not origin.username and not origin.password, "Run this regression only against a local loopback site"
LANGS = "EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM".split()
# Both taps are anchored to actual waiting-state screenshots and hit-tested
# DOM rectangles from the pinned offline source.
root=Path(__file__).resolve().parents[1]
frames_dir=root/"assets/img/standard-animation"
evidence=json.loads((frames_dir/"manual-paste-captures.json").read_text())
standard=json.loads((frames_dir/"manifest.json").read_text())
assert evidence["sampleOnly"] is True and evidence["sourceSize"]==[390,844]
assert evidence["source"]==standard["source"] and set(evidence["locales"])==set(LANGS)
for lang,data in evidence["locales"].items():
    assert set(data["controls"])=={"chatgpt","claude"}
    expected_frames={"chatgpt-waiting","chatgpt-pasted","claude-waiting","claude-pasted","manual-results"}
    assert set(data["sha256"])==expected_frames
    for frame,sha in data["sha256"].items():
        path=frames_dir/f"iphone-{lang}-{frame}.webp"
        assert hashlib.sha256(path.read_bytes()).hexdigest()==sha,(lang,frame)
        with Image.open(path) as im:
            assert im.size==(390,844) and im.format=="WEBP",(lang,frame)
    for provider,control in data["controls"].items():
        assert control["visible"] is True and control["hit"] is True
        assert control["before"]==provider+"-waiting" and control["after"]==provider+"-pasted"
        assert all(control[k].strip() for k in ("text","status","afterStatus"))
        assert control["status"]!=control["afterStatus"],(lang,provider)
        left,top,right,bottom=control["bounds"]
        assert right-left>300 and 40<=bottom-top<=48 and 0<=left<right<=390 and 0<=top<bottom<=844
        point=control["point"]
        assert abs(point[0]-(left+right)/2/390)<1e-8 and abs(point[1]-(top+bottom)/2/844)<1e-8
        with Image.open(frames_dir/f"iphone-{lang}-{provider}-waiting.webp") as src:
            im=src.convert("RGB")
            for x in (50,80,310,340):
                for y in (round(top+9),round((top+bottom)/2),round(bottom-9)):
                    r,g,b=im.getpixel((x,y))
                    assert g>r+14 and g>b+3,(lang,provider,x,y,(r,g,b))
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
        print("Checking localized Manual Compare",lang,flush=True)
        page = offline_page(viewport={"width":390,"height":844},reduced_motion="reduce")
        page.goto(URL+"?"+urlencode({"lang":lang}),wait_until="domcontentloaded")
        modes=page.locator("#compare-modes")
        modes.wait_for(state="visible")
        # Wait for all semantic mode copy (rather than one field before the
        # deferred localization scripts finish), and compare rendered whitespace.
        page.wait_for_function("""c=>{
          const norm=s=>String(s).replace(/\\s+/g,' ').trim();
          const facts=window.PGProductFacts?.facts,names=window.PGManualCompareNames,summaries=window.PGLiveCompareSummaries;
          const modes=document.querySelector('#compare-modes'),heads=modes?.querySelectorAll('h2');
          const read=k=>norm(modes?.querySelector('[data-pg-compare-mode='+k+']')?.innerText);
          return facts?.standard[c]&&names?.[c]&&summaries?.[c]&&heads?.length===2&&
           norm(heads[0].innerText)===norm(names[c])&&norm(heads[1].innerText)===norm(facts.live[c][0])&&
           read('standard')===norm(facts.standard[c])&&read('stream')===norm(summaries[c]+' '+facts.live[c][1])&&
           read('pricing')===norm(facts.livePricing[c].slice(0,2).join(' '));
        }""",arg=lang)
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
        assert manual.get_attribute("data-pg-frame")=="manual-results"
        assert manual.get_attribute("data-pg-locale")==lang
        assert manual.locator(".pg-example-caption").inner_text()==live.locator(".pg-example-caption").inner_text()
        assert manual.locator(".pg-demo-replay").inner_text()==live.locator(".pg-demo-replay").inner_text()
        assert manual.locator("img").get_attribute("src").endswith(f"iphone-{lang}-manual-results.webp?v=20261227-authentic-paste")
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
        page.wait_for_function("location.hash==='#pg-compare-guide' && document.querySelector('#pg-compare-guide')?.closest('details')?.open")
        page.locator("#pg-compare-guide").wait_for(state="visible")
        practice=page.locator("#pg-compare-practice")
        try:
            practice.wait_for(state="visible",timeout=15000)
            page.wait_for_function("""c=>{const p=document.querySelector('#pg-compare-practice');return p&&!p.hidden&&p.getAttribute('dir')===(['AR','HE'].includes(c)?'rtl':'ltr')&&p.querySelector('.pc-prompt')?.textContent.trim()&&p.querySelector('.pc-note')?.textContent===window.PGWorkspaceRecoveryCopy?.[c]?.[4]}""",arg=lang,timeout=15000)
        except Exception as exc:
            observed=page.evaluate("""()=>{const p=document.querySelector('#pg-compare-practice');return {exists:!!p,hidden:p?.hidden,locale:window._pgI18n?.curLang?.(),dir:p?.dir,deviceUI:!!window._pgDeviceUI,replyData:!!window._pgMacDemoResponses,disclosure:!!window.PGWorkspaceRecoveryCopy}}""")
            raise AssertionError(f"{lang}: localized Manual Compare practice did not become visible and ready: {observed}") from exc
        assert practice.is_visible()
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
    def start_manual(page,manual):
        replay=manual.locator(".pg-demo-replay")
        replay.scroll_into_view_if_needed()
        if manual.get_attribute("data-pg-animation")=="running":
            replay.click()
        replay.click()
        # IntersectionObserver may begin autoplay as the browser scrolls to
        # Replay. If this first click stopped that run, use the now-visible
        # Replay control explicitly; do not pretend it was already running.
        if manual.get_attribute("data-pg-animation")=="paused":
            replay.click()
        page.wait_for_function("window.PGManualCompareDemo.state.animation==='running'")
    start_manual(page,manual)
    page.wait_for_function("window.PGManualCompareDemo.state.frame==='provider-one'",timeout=15000)
    manual.locator(".pg-demo-replay").click()
    assert manual.get_attribute("data-pg-animation")=="paused"
    manual.locator(".pg-demo-replay").click()
    def verify_paste_sequence(page,manual,lang):
        cursor=manual.locator(".pg-live-iphone-screen .pg-live-iphone-cursor")
        assert manual.locator(".pg-manual-paste-detail").count()==0
        ctrl=evidence["locales"][lang]["controls"]
        for key in ("chatgpt","claude"):
            phase=key+"-paste"
            page.wait_for_function("phase=>window.PGManualCompareDemo.state.phase===phase",arg=phase,timeout=25000)
            assert manual.get_attribute("data-tap-provider")==key
            assert manual.get_attribute("data-pg-frame")==key+"-waiting"
            assert manual.locator("img").get_attribute("src").endswith(f"iphone-{lang}-{key}-waiting.webp?v=20261227-authentic-paste")
            assert cursor.is_visible()
            assert manual.locator(".pg-live-iphone-stage").inner_text()==("ChatGPT" if key=="chatgpt" else "Claude")+" · "+ctrl[key]["text"]
            point=cursor.evaluate("(e)=>[parseFloat(e.style.left),parseFloat(e.style.top)]")
            assert abs(point[0]-ctrl[key]["point"][0]*100)<0.1
            assert abs(point[1]-ctrl[key]["point"][1]*100)<0.1
            page.wait_for_function("phase=>window.PGManualCompareDemo.state.phase===phase",arg=key+"-collected",timeout=10000)
            assert manual.get_attribute("data-pg-frame")==key+"-pasted"
            assert cursor.is_hidden()
        page.wait_for_function("window.PGManualCompareDemo.state.phase==='results' && window.PGManualCompareDemo.state.animation==='complete'",timeout=10000)
        assert manual.locator("img").get_attribute("src").endswith(f"iphone-{lang}-manual-results.webp?v=20261227-authentic-paste")
        assert cursor.is_hidden()
    verify_paste_sequence(page,manual,"EN")
    page.close()
    for lang in ("JA","AR"):
        page=offline_page(viewport={"width":390,"height":844},reduced_motion="no-preference")
        page.goto(URL+"?"+urlencode({"lang":lang}),wait_until="domcontentloaded")
        page.locator('#compare-modes a[href="#pg-compare-guide"]').click()
        page.wait_for_function("window.PGManualCompareDemo?.ready")
        manual=page.locator("#pg-manual-stream")
        start_manual(page,manual)
        verify_paste_sequence(page,manual,lang)
        page.close()
    browser.close()
print("PASS: 38 localized practice workflows, 190 authentic Manual Compare captures and ordered per-provider tap phases (EN/JA/AR), shared player styling and replay/stop")
