#!/usr/bin/env python3
"""Regression: account-aware MCP docs, 38 language maps, media and responsive layout."""
import json,re,os,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
FILES=['index.html','connect.html','mcp-integrations.html']
CLIENTS=['claude','chatgpt','claude-code','cursor','goose','vscode','windsurf']
LANGS="EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM".split()
src=(ROOT/'assets/js/mcp-account-guide-locales.js').read_text()
strings=json.loads(re.search(r'const copy=(\{.*?\});\nfunction apply',src).group(1))
assert set(strings)==set(LANGS)
for k,v in strings.items():
 assert len(v)==8 and all(s.strip() for s in v),k
 assert all(t in v[7] for t in ('Sign in with Apple','Continue','HTTP 401','Pro')),k
 if k!='EN': assert all(a!=b for a,b in zip(v,strings['EN'])),k
for f in FILES:
 s=(ROOT/f).read_text()
 assert s.count('id="pg-mcp-account-guide"')==1
 assert 'claude mcp login poly-glot' in s and re.search(r'Official MCP Registry · v\d+\.\d+\.\d+',s)
 assert 'mcp-account-guide-locales.js?' in s
 assert 'get_subscription_status → search_templates → get_template → build_prompt' in s
 if f!='mcp-integrations.html': assert 'href="mcp-integrations.html#pg-mcp-client-demos"' in s
for name in CLIENTS:
 for ext in ('jpg','mp4'):
  path=ROOT/f'assets/video/mcp/{name}.{ext}'
  assert path.is_file() and path.stat().st_size>20000,path
  assert (f'assets/video/mcp/{name}.{ext}') in (ROOT/'mcp-integrations.html').read_text()
  if ext=='mp4': assert b'ftyp' in path.read_bytes()[:24],path
assert 'freeTemplates\')==0' in (ROOT/'.github/workflows/live-mcp-docs.yml').read_text()
print('PASS static: 38 complete locales, 3 routes, all 7 video/poster pairs, OAuth/entitlement contract',flush=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,outputfile):
  try: super().copyfile(source,outputfile)
  except (BrokenPipeError,ConnectionResetError): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
 # Bundled Playwright Chromium on macOS does not include H.264. Use
 # an isolated headless Chrome context there (never the user's profile).
 channel=os.environ.get('PG_CHROMIUM_CHANNEL') or ('chrome' if Path('/Applications/Google Chrome.app').is_dir() else '')
 browser=p.chromium.launch(headless=True,args=['--no-sandbox'],**({'channel':channel} if channel else {}))
 print('Media browser:',channel or 'bundled chromium',flush=True)
 page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block')
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 for lang in LANGS:
  page.goto(base+'mcp-integrations.html?lang='+lang,wait_until='domcontentloaded')
  page.wait_for_function("l=>document.querySelector('[data-pg-mcp-auth]')?.dataset.pgMcpAuthLanguage===l",arg=lang,timeout=15000)
  expected=strings[lang]
  assert page.locator('[data-pg-mcp-auth-key="0"]').inner_text()==expected[0],lang
  assert page.locator('[data-pg-mcp-auth-key="4"]').inner_text()==expected[4],lang
  assert page.locator('[data-pg-mcp-auth-key="7"]').inner_text()==expected[7],lang
  assert page.locator('#pg-mcp-client-demos video').count()==7
  assert page.locator('#pg-mcp-client-demos video[preload="none"]').count()==7
  assert page.locator('#pg-mcp-account-guide').evaluate("(e)=>e.scrollWidth<=e.clientWidth+2"),lang
 print('PASS real Chromium: 38 languages, mobile guide and seven video embeds',flush=True)
 for file in FILES:
  for lang in ['EN','AR','JA']:
   page.goto(base+file+'?lang='+lang,wait_until='domcontentloaded')
   page.wait_for_function("l=>document.querySelector('[data-pg-mcp-auth]')?.dataset.pgMcpAuthLanguage===l",arg=lang,timeout=15000)
   assert page.locator('[data-pg-mcp-auth-key="2"]').text_content()==strings[lang][2],(file,lang)
   assert page.locator('[data-pg-mcp-auth-key="7"]').text_content()==strings[lang][7],(file,lang)
   assert page.locator('[data-pg-mcp-auth] [data-pg-copy-button]').count()>=4
   if file=='index.html': assert page.locator('a[href="mcp-integrations.html"]:visible').count()>=1
   else: assert page.locator('[data-pg-mcp-auth]').is_visible()
 print('PASS entry points: EN, AR (RTL), JA (3 routes), copy buttons',flush=True)
 page.goto(base+'mcp-integrations.html?lang=EN',wait_until='domcontentloaded')
 page.set_viewport_size({'width':1440,'height':900})
 page.context.grant_permissions(['clipboard-read','clipboard-write'],origin=base.rstrip('/'))
 page.locator('[data-pg-mcp-auth-key="4"]').locator('..').locator('[data-pg-copy-button]').click()
 assert page.evaluate('navigator.clipboard.readText()')==strings['EN'][4]
 page.locator('[data-pg-mcp-auth] .pg-code-snippet').nth(2).locator('[data-pg-copy-button]').click()
 assert 'claude mcp login poly-glot' in page.evaluate('navigator.clipboard.readText()')
 print('PASS real clipboard: prompt and Claude Code setup',flush=True)
 assert page.locator('#pg-mcp-account-guide').evaluate("(e)=>e.scrollWidth<=e.clientWidth+2")
 for name in CLIENTS:
  v=page.locator(f'video:has(source[src="assets/video/mcp/{name}.mp4"])')
  v.evaluate("(el)=>{el.preload='metadata';el.load()}")
  page.wait_for_function("name=>[...document.querySelectorAll('video')].find(v=>v.querySelector('source')?.getAttribute('src')==='assets/video/mcp/'+name+'.mp4')?.readyState>=1",arg=name,timeout=12000)
  meta=v.evaluate("v=>[v.videoWidth,v.videoHeight,v.duration]")
  assert meta[0:2]==[1920,1080] and 15<meta[2]<35,(name,meta)
 print('PASS Chromium: all 7 silent 1080p media files load metadata',flush=True)
 browser.close()
server.shutdown()
