#!/usr/bin/env python3
"""Verify localized, user-initiated MCP installation and preserved manual fallbacks."""
import base64
import functools
import http.server
import json
import os
from pathlib import Path
import threading
from urllib.parse import urlparse, parse_qs, unquote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CODES = "EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM".split()
ENDPOINT = "https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp"
CLIENTS = ("Goose", "Cursor", "VS Code")
EXPECTED = {
    "url": [ENDPOINT], "type": ["streamable_http"], "timeout": ["300"],
    "id": ["poly-glot-ai-workspace"], "name": ["Poly-Glot AI Workspace"],
    "description": ["Poly-Glot AI Workspace MCP"],
}
def verify(client, link):
    u = urlparse(link)
    q = parse_qs(u.query)
    if client == "Goose":
        assert (u.scheme,u.netloc,u.path)==("goose","extension","")
        assert q==EXPECTED
    elif client == "Cursor":
        assert (u.scheme,u.netloc,u.path)==("https","cursor.com","/install-mcp")
        assert set(q)=={"name","config"} and q["name"]==["Poly-Glot AI Workspace"]
        assert json.loads(base64.b64decode(q["config"][0],validate=True))=={"url":ENDPOINT}
    else:
        assert (u.scheme,u.netloc,u.path)==("https","vscode.dev","/redirect")
        assert set(q)=={"url"}
        target=urlparse(q["url"][0])
        assert (target.scheme,target.netloc,target.path)==("vscode","","mcp/install")
        assert json.loads(unquote(target.query))=={"name":"poly-glot-ai-workspace","type":"http","url":ENDPOINT}
    assert not u.fragment and not u.username and not u.password

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
count=0; pages=0
with sync_playwright() as p:
    for engine in os.getenv("PG_MCP_INSTALL_ENGINES", "chromium,webkit").split(","):
        browser = getattr(p, engine).launch(headless=True)
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        for i,code in enumerate(CODES+["EN","DE","JA","AR","EN"]):
            width=390 if i<38 else 320 if i<40 else 1440
            page.set_viewport_size({"width":width,"height":844})
            page.goto(base+"/mcp-integrations.html?lang="+code,wait_until="domcontentloaded")
            page.wait_for_function("""code => {const t=window._pgMcpInstallLocale?.[code],cards=[...document.querySelectorAll('[data-pg-install-client]')];return window._pgI18n?.curLang?.()===code&&t&&cards.length===3&&cards.every(c=>{const v=t[c.dataset.pgInstallClient];return v&&c.querySelector('[data-pg-install-label]')?.textContent===v[0]&&c.querySelector('[data-pg-install-help]')?.textContent===v[1]});}""",arg=code,timeout=15000)
            assert page.evaluate("Object.keys(window._pgMcpInstallLocale).length")==38
            for client in CLIENTS:
                panel=page.locator('[data-pg-install-client="'+client+'"]')
                a=panel.locator("[data-pg-install-label]")
                help=panel.locator("[data-pg-install-help]")
                assert a.count()==1 and a.is_visible() and help.is_visible(),(code,client)
                assert client in a.inner_text() and client in help.inner_text()
                assert code=="EN" or a.inner_text()!="Install in "+client
                assert a.get_attribute("aria-describedby")==help.get_attribute("id")
                link=a.get_attribute("href");verify(client,link)
                a.scroll_into_view_if_needed()
                page.wait_for_function("""client => {const a=document.querySelector('[data-pg-install-client="'+client+'"] [data-pg-install-label]');return a && a.getBoundingClientRect().height>=43.99 && parseFloat(getComputedStyle(a).minHeight)>=44 && getComputedStyle(a).display==='inline-flex';}""",arg=client,timeout=5000)
                box=a.bounding_box()
                assert box["x"]>=-1 and box["x"]+box["width"]<=width+1,(code,client,width,box)
                card=page.locator("article.pg-client-guide-card").filter(has=panel)
                assert ENDPOINT in card.locator("pre").inner_text()
                assert card.locator("[data-pg-doc-link]").get_attribute("href").startswith("https://")
                # Verify genuine user activation without launching external apps or updating config.
                a.evaluate("""a => {window.__mcpInstallClick=null;a.addEventListener('click',e=>{e.preventDefault();window.__mcpInstallClick={trusted:e.isTrusted,url:e.currentTarget.getAttribute('href')};},{once:true});}""")
                a.click()
                assert page.evaluate("window.__mcpInstallClick")=={"trusted":True,"url":link}
                count+=1
            pages+=1
            print("PASS",engine,code,width,"3 buttons",flush=True)
        browser.close()
server.shutdown()
print(f"PASS {pages} page cases and {count} verified button activations")
