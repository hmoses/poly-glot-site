#!/usr/bin/env python3
"""Exercise every MCP demo lightbox, focus, playback, locale and mobile layout."""
import http.server,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
CLIENTS=['claude','chatgpt','claude-code','cursor','goose','vscode','windsurf']
LANGS='EN ES FR DE IT PT NL RU ZH ZH_TW JA KO AR HI BN TR PL SV NO DA FI EL HE ID MS TH VI UK CS RO HU SK HR CA AF SW HA AM'.split()
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,outputfile):
  try:super().copyfile(source,outputfile)
  except (BrokenPipeError,ConnectionResetError):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
 engine=os.environ.get('PG_LIGHTBOX_ENGINE','chromium')
 channel=(os.environ.get('PG_CHROMIUM_CHANNEL') or ('chrome' if Path('/Applications/Google Chrome.app').is_dir() else '')) if engine=='chromium' else ''
 opts={'args':['--no-sandbox']} if engine=='chromium' else {}
 if channel:opts['channel']=channel
 browser=getattr(p,engine).launch(headless=True,**opts)
 print('Media browser:',channel or engine,flush=True)
 page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce',service_workers='block')
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 def goto(lang='EN'):
  page.goto(base+'mcp-integrations.html?lang='+lang+'#pg-mcp-client-demos',wait_until='domcontentloaded')
  page.wait_for_function("l=>document.querySelector('#pg-mcp-video-lightbox')?.dataset.lightboxLanguage===l",arg=lang)
  assert page.locator('[data-pg-lightbox-open]').count()==7
 def verify_open(i):
  button=page.locator('[data-pg-lightbox-open]').nth(i)
  button.click()
  assert page.locator('#pg-mcp-video-lightbox').is_visible()
  assert page.locator('#pg-mcp-video-title').inner_text()==page.locator('.pg-mcp-demo-grid h4').nth(i).inner_text()
  assert page.locator('#pg-mcp-lightbox-player').evaluate('(v)=>v.src.endsWith("/"+'+repr(CLIENTS[i])+ '+".mp4")')
  page.wait_for_function("()=>document.querySelector('#pg-mcp-lightbox-player').readyState>=1",timeout=12000)
  assert page.locator('#pg-mcp-lightbox-player').evaluate('v=>v.videoWidth===1920&&v.videoHeight===1080&&v.controls&&v.playsInline')
  assert page.locator('#pg-mcp-video-lightbox').evaluate('d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&d.scrollWidth<=d.clientWidth+1}')
  assert page.locator('html').evaluate('e=>e.classList.contains("pg-mcp-lightbox-open")')
  assert page.locator('#pg-mcp-client-demos video').evaluate_all('vs=>vs.every(v=>v.paused)')
 def verify_closed(i):
  page.wait_for_function("()=>!document.querySelector('#pg-mcp-video-lightbox').open&&!document.querySelector('#pg-mcp-lightbox-player').hasAttribute('src')")
  assert page.locator('[data-pg-lightbox-open]').nth(i).evaluate('e=>e===document.activeElement')
  assert not page.locator('html').evaluate('e=>e.classList.contains("pg-mcp-lightbox-open")')
 goto()
 for i,name in enumerate(CLIENTS):
  verify_open(i)
  if i%2:page.keyboard.press('Escape')
  else:page.locator('#pg-mcp-video-close').click()
  verify_closed(i)
  print('PASS desktop video, modal, dismissal and focus:',name,flush=True)
 verify_open(0);page.mouse.click(3,3);verify_closed(0)
 print('PASS click outside to dismiss',flush=True)
 page.set_viewport_size({'width':320,'height':568})
 for lang in (LANGS if engine=='chromium' else ['EN','AR','JA']):
  goto(lang)
  btn=page.locator('[data-pg-lightbox-open]').first
  assert btn.is_visible() and btn.get_attribute('aria-label')
  assert page.locator('#pg-mcp-video-close').get_attribute('aria-label')
  if lang!='EN':assert not btn.get_attribute('aria-label').startswith('Expand video'),lang
  assert page.locator('#pg-mcp-account-guide').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),lang
  if lang in ['EN','AR','JA']:
   verify_open(0);page.locator('#pg-mcp-video-close').click();verify_closed(0)
 print('PASS '+engine+': localized button/close labels, 320px layout and EN/AR/JA mobile video',flush=True)
 browser.close()
server.shutdown()
