"""Verify public canonical sitemap and submit only changed pages after deployment."""
import argparse,hashlib,json,subprocess
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from xml.etree import ElementTree as ET
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
CFG=json.loads((ROOT/'scripts/indexnow-config.json').read_text())
BASE=CFG['base'];KEYFILE=CFG['keyFile'];KEY=KEYFILE.removesuffix('.txt')
class Page(HTMLParser):
 def __init__(self):super().__init__();self.canon=[];self.robots=[];self.locales={}
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='link' and a.get('rel')=='canonical':self.canon.append(a.get('href'))
  if tag=='link' and a.get('rel')=='alternate' and a.get('hreflang'):self.locales[a['hreflang']]=a.get('href')
  if tag=='meta' and a.get('name')=='robots':self.robots.append(a.get('content',''))
def inventory():
 urls=[u.text for u in ET.parse(ROOT/'sitemap.xml').findall('.//{*}loc')]
 assert len(urls)==len(set(urls)) and len(urls)>=84
 assert (ROOT/KEYFILE).read_text().strip()==KEY
 for url in urls:
  assert url.startswith(BASE) and not urlsplit(url).query and not urlsplit(url).fragment
  suffix=url.removeprefix(BASE)
  file=ROOT/(suffix+'index.html' if not suffix or suffix.endswith('/') else suffix)
  h=Page();h.feed(file.read_text())
  assert h.canon==[url] and not any('noindex' in s for s in h.robots),(url,h.canon,h.robots)
  if suffix.startswith('lang/') or suffix in ('','web-preview.html'):
   assert len(h.locales)==39 and url in h.locales.values() and 'x-default' in h.locales,url
 return urls
def live(url):
 r=urlopen(Request(url,headers={'User-Agent':'PolyGlot-Site-Verification/1.0'}),timeout=30)
 assert r.status==200 and r.url==url,(url,r.status,r.url)
 return r.read()
def main():
 p=argparse.ArgumentParser();p.add_argument('--submit',action='store_true');p.add_argument('--initial-recent-redesign',action='store_true');p.add_argument('--since');p.add_argument('--receipt',type=Path);a=p.parse_args()
 urls=inventory();print('Verified canonical sitemap:',len(urls),'URLs; 38 localized landing and preview pairs')
 if not a.submit:return
 assert a.initial_recent_redesign != bool(a.since),'Specify recent redesign or explicit previous deployed commit'
 if a.since:
  changed=set(subprocess.check_output(['git','diff','--name-only',a.since,'HEAD'],cwd=ROOT,text=True).splitlines())
  urls=[u for u in urls if (u.removeprefix(BASE)+( 'index.html' if u.endswith('/') else '')) in changed]
 if not urls:print('No changed canonical URLs');return
 assert live(BASE+KEYFILE).decode().strip()==KEY
 published=ET.fromstring(live(BASE+'sitemap.xml'))
 assert set(urls)<={u.text for u in published.findall('.//{*}loc')}
 for url in urls:
  page=Page();page.feed(live(url).decode())
  assert page.canon==[url] and not any('noindex' in s for s in page.robots),url
 payload={'host':urlsplit(BASE).hostname,'key':KEY,'keyLocation':BASE+KEYFILE,'urlList':urls}
 req=Request('https://api.indexnow.org/indexnow',data=json.dumps(payload).encode(),headers={'Content-Type':'application/json; charset=utf-8'},method='POST')
 with urlopen(req,timeout=45) as r:status=r.status
 assert status in (200,202),status
 result={'status':status,'submitted':len(urls),'indexingConfirmed':False,'urls':urls}
 if a.receipt:a.receipt.write_text(json.dumps(result,indent=2)+'\n')
 print('IndexNow',status,'submitted',len(urls),'URLs; indexing not confirmed')
if __name__=='__main__':main()
