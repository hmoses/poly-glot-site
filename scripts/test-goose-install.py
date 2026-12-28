#!/usr/bin/env python3
"""Verify localized Goose user-initiated remote installation and preserved manual fallback."""
import functools
import http.server
import os
from pathlib import Path
import threading
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CODES = "EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM".split()
ENDPOINT = "https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp"
EXPECTED = {
    "url": [ENDPOINT], "type": ["streamable_http"], "timeout": ["300"],
    "id": ["poly-glot-ai-workspace"], "name": ["Poly-Glot AI Workspace"],
    "description": ["Poly-Glot AI Workspace MCP"],
}
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
count = 0
with sync_playwright() as p:
    for engine in os.getenv("PG_GOOSE_ENGINES", "chromium,webkit").split(","):
        browser = getattr(p, engine).launch(headless=True)
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        for code in CODES + ["EN","DE","JA","AR","EN"]:
            width = 390 if count % 43 < 38 else (320 if count % 43 < 40 else 1440)
            page.set_viewport_size({"width": width, "height": 844})
            page.goto(base + "/mcp-integrations.html?lang=" + code, wait_until="domcontentloaded")
            page.wait_for_function("""code => {const t=window._pgGooseInstallLocale?.[code], a=document.querySelector('[data-pg-goose-label]'), h=document.querySelector('[data-pg-goose-help]');return window._pgI18n?.curLang?.()===code && t && a?.textContent===t[0] && h?.textContent===t[1];}""", arg=code, timeout=15000)
            assert page.evaluate("Object.keys(window._pgGooseInstallLocale).length") == 38
            a=page.locator("[data-pg-goose-label]")
            assert a.count()==1 and a.is_visible(), code
            assert a.inner_text().strip() and (code=="EN" or a.inner_text()!="Install in Goose"), code
            assert "Goose" in a.inner_text(), code
            assert a.get_attribute("aria-describedby")=="pg-goose-install-help"
            link=a.get_attribute("href")
            parsed=urlparse(link)
            assert parsed.scheme=="goose" and parsed.netloc=="extension" and not parsed.path
            assert parse_qs(parsed.query)==EXPECTED, code
            assert a.bounding_box()["height"] >= 44, code
            a.scroll_into_view_if_needed()
            box=a.bounding_box()
            assert box["x"]>=-1 and box["x"]+box["width"] <= width+1, (code,width,box)
            card=page.locator("article.pg-client-guide-card").filter(has=page.locator("#pg-goose-install"))
            assert ENDPOINT in card.locator("pre").inner_text()
            assert "using-extensions.md" in card.locator("[data-pg-doc-link]").get_attribute("href")
            # Capture the trusted user activation without launching or configuring Goose.
            page.evaluate("""() => {window.__gooseClick=null;document.querySelector('[data-pg-goose-label]').addEventListener('click', e=>{e.preventDefault();window.__gooseClick={trusted:e.isTrusted,url:e.currentTarget.getAttribute('href')};},{once:true});}""")
            a.click()
            assert page.evaluate("window.__gooseClick") == {"trusted":True,"url":link}
            count+=1
            print("PASS",engine,code,width,flush=True)
        browser.close()
server.shutdown()
print(f"PASS {count} actual page / click cases")

