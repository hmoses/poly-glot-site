#!/usr/bin/env python3
"""Browser localization regression for the complete MCP integrations guide."""
import http.server, threading, os, json, re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
base=os.environ.get("PG_TEST_URL","").rstrip("/")
if not base:
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}"
langs=os.environ.get("PG_LANG_CODES","EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM").replace(","," ").split()
def state(page):
    return page.evaluate("""() => {
      let qs=Array.from(document.querySelectorAll('main #pg-mcp-faq > article'));
      let guide=document.querySelector('#mcp-troubleshooting');
      let claude=document.querySelector('#claude-tools-guide-support');
      return {lang:window._pgI18n?.curLang?.(),
       faq:qs.map(a=>({q:a.querySelector('h2')?.textContent.trim(),a:a.querySelector(':scope > p')?.textContent.trim()})),
       eyebrow:document.querySelector('main .eyebrow')?.textContent.trim(),
       title:document.querySelector('main h1')?.textContent.trim(),
       lead:document.querySelector('main .lead')?.textContent.trim(),
       guide:guide?.dataset.mcpTranslation, keys:guide?.dataset.mcpTranslationCount, missing:guide?.dataset.mcpTranslationMissing,
       guideTitle:guide?.querySelector('h2')?.textContent.trim(),
       accordionTitle:claude?.querySelector('summary')?.textContent.trim(),
       guideCoverage:document.documentElement.dataset.pgClaudeGuideCoverage,
       techCoverage:document.documentElement.dataset.pgTechnicalL10n,
       failures:document.querySelector('main p:not([data-mcp-tr]):not([data-pg-tech])')?.textContent.trim().slice(0,200)
      };
    }""")
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1160,"height":800})
    # This browser regression is local-only: avoid waiting on ads, analytics,
    # or font hosts while asynchronous localized guidance settles.
    page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base+"/") else r.abort())
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    baseline=None
    failures=[]
    for code in langs:
        page.goto(base+"/mcp-integrations.html?lang="+code,wait_until="domcontentloaded")
        try:
            page.wait_for_function("""code => {
              let root=document.querySelector('#mcp-troubleshooting');
              let faq=document.querySelectorAll('main #pg-mcp-faq > article');
              return window._pgI18n?.curLang?.()===code &&
                 root?.dataset.mcpActiveLanguage===code &&
                 document.documentElement.dataset.pgClaudeGuideLanguage===code &&
                 faq.length===4 &&
                 (code==='EN' || (root.dataset.mcpTranslation==='complete' &&
                   document.documentElement.dataset.pgClaudeGuideCoverage==='complete'));
            }""",arg=code,timeout=12000)
        except Exception as e:
            diagnostic=page.evaluate("""() => ({
              requested:new URL(location.href).searchParams.get('lang'),
              current:window._pgI18n?.curLang?.(),
              root:document.querySelector('#mcp-troubleshooting')?.dataset,
              html:document.documentElement.dataset,
              faq1:document.querySelector('[data-pg-tech="mcpIntro"]')?.textContent.slice(0,120),
              guide:document.querySelector('[data-pg-claude-l10n="guideTitle"]')?.textContent,
              missing:window._pgSecondaryLocaleAudit?.missing?.slice(0,6)
            })""")
            print("TIMEOUT DIAGNOSTIC",code,json.dumps(diagnostic,ensure_ascii=False)[:3500],flush=True)
            failures.append((code,"load timeout",str(e)[:90],diagnostic))
            if code=="EN":raise AssertionError("English MCP baseline did not load") from e
            continue
        # The visible widget guidance and exact count must agree with the
        # localized source on both MCP documentation routes.
        catalog_path=ROOT/"assets/locales/subpages"/(code.lower()+".json")
        catalog=json.loads(catalog_path.read_text(encoding="utf-8"))
        note="If your client displays the MCP template widget, choose Use in this chat to request a follow-up message in the current client, or copy the prompt. Comparison preparation does not send prompts to other AI services or collect replies."
        exact="Use the same production Poly-Glot MCP server across compatible clients, with 2,075 prompt templates, 17 tools, 38 languages, and Compare Mode."
        expected_note=note if code=="EN" else catalog[note]
        expected_count=exact if code=="EN" else catalog[exact]
        page.wait_for_function("(t)=>document.querySelector('[data-mcp-widget-followup]')?.textContent===t",arg=expected_note,timeout=12000)
        # General subpage localization can trigger the existing troubleshooting
        # re-scan. Require its final complete state after widget copy is visible.
        if code!="EN":
            page.wait_for_function("()=>document.querySelector('#mcp-troubleshooting')?.dataset.mcpTranslation==='complete'",timeout=12000)
        if code in ('ES','RU'):
            # Reproduce the exact race: the generic localizer may split the
            # plain network-error paragraph into two text nodes.
            expected=json.loads((ROOT/'assets/locales/mcp-troubleshooting'/(code.lower()+'.json')).read_text())['strings']['error6Body']
            page.evaluate("""() => {
                const el=document.querySelector('[data-mcp-tr="error6Body"]');
                const t=el.textContent, half=Math.floor(t.length/2);
                el.replaceChildren(document.createTextNode(t.slice(0,half)),document.createTextNode(t.slice(half)));
                window._pgMcpTroubleshootLocale.apply();
            }""")
            page.wait_for_function("""t=>document.querySelector('[data-mcp-tr="error6Body"]')?.textContent.trim()===t && document.querySelector('#mcp-troubleshooting')?.dataset.mcpTranslation==='complete'""",arg=' '.join(expected),timeout=12000)
        x=state(page)
        if code=="EN":baseline=x
        else:
            for i in range(4):
                if x["faq"][i]["a"]==baseline["faq"][i]["a"] or not x["faq"][i]["a"]:
                    failures.append((code,"FAQ"+str(i+1)+" answer remained English"))
                if x["faq"][i]["q"]==baseline["faq"][i]["q"]:
                    failures.append((code,"FAQ"+str(i+1)+" question remained English"))
            for key in ["title","lead","guideTitle","accordionTitle"]:
                if x[key]==baseline[key] or not x[key]:
                    failures.append((code,key+" remained English"))
            if x["guide"]!="complete":failures.append((code,"troubleshooting coverage: "+str(x["guide"])+"/"+str(x["keys"])+" missing="+str(x["missing"])))
            if x["guideCoverage"]!="complete":failures.append((code,"Claude guide coverage: "+str(x["guideCoverage"])))
        if code in ("EN","ES","NL","ZH_TW","AR","VI"):
            print("SAMPLE",code,json.dumps(x,ensure_ascii=False)[:2800],flush=True)
        print("CHECK",code,x["guide"],x["keys"],x["guideCoverage"],x["techCoverage"],flush=True)
        page.goto(base+"/connect.html?lang="+code,wait_until="domcontentloaded")
        page.wait_for_function("(t)=>document.querySelector('[data-mcp-widget-followup]')?.textContent===t",arg=expected_note,timeout=12000)
        page.wait_for_function("(t)=>document.querySelector('[data-mcp-exact-catalog]')?.textContent===t",arg=expected_count,timeout=12000)
        assert (re.search(r"(?<!\d)2[,.]075(?!\d)",expected_count) and re.search(r"(?<!\d)17(?!\d)",expected_count) and re.search(r"(?<!\d)38(?!\d)",expected_count) and not re.search(r"(?<!\d)15(?!\d)",expected_count)),code
    print("BROWSER ERRORS",errors[:12],flush=True)
    print("FAILURES",json.dumps(failures,ensure_ascii=False)[:12000],flush=True)
    browser.close()
    assert not errors,"JavaScript browser errors"
    assert not failures,str(failures[:15])
