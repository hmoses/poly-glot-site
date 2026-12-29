"""Verify the sitemap and notify IndexNow only of exact deployed canonical changes.
Run validation in CI; explicitly run the post-deploy command once with the
previous successfully deployed commit and a durable external receipt directory.
No automatic retry and no notification of unverified or unchanged URLs.
"""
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
def canonical_file(url):
 if not url.startswith(BASE) or urlsplit(url).query or urlsplit(url).fragment:raise ValueError('URL outside exact project canonical scope')
 suffix=url.removeprefix(BASE)
 return suffix+'index.html' if not suffix or suffix.endswith('/') else suffix
def page_check(url,data):
 p=Page();p.feed(data.decode())
 if p.canon!=[url] or any('noindex' in s.lower() for s in p.robots):raise ValueError('Invalid public canonical '+url)
 return p
def inventory():
 urls=[u.text for u in ET.parse(ROOT/'sitemap.xml').findall('.//{*}loc')]
 if len(urls)!=len(set(urls)) or len(urls)<84:raise ValueError('Incomplete or duplicate sitemap')
 if (ROOT/KEYFILE).read_text().strip()!=KEY:raise ValueError('Invalid project key file')
 for url in urls:
  f=canonical_file(url);p=page_check(url,(ROOT/f).read_bytes())
  suffix=url.removeprefix(BASE)
  if suffix.startswith('lang/') or suffix in ('','web-preview.html'):
   if len(p.locales)!=39 or url not in p.locales.values() or 'x-default' not in p.locales:raise ValueError('Missing language alternates '+url)
 return urls
def live(url):
 with urlopen(Request(url,headers={'User-Agent':'PolyGlot-Site-Verification/1.0'}),timeout=30) as r:
  if r.status!=200 or r.url!=url:raise ValueError('Unexpected public response '+url)
  return r.read()
def changed_canonical_urls(urls,changed):
 if len(urls)!=len(set(urls)):raise ValueError('Duplicate canonical URL')
 return [u for u in urls if canonical_file(u) in changed]
def git(*args):return subprocess.check_output(['git',*args],cwd=ROOT)
def exact_live_record(url,source,fetch=live):
 actual=fetch(url)
 page_check(url,actual)
 if actual!=source:raise ValueError('Live bytes differ from exact deployed source '+url)
 return {'url':url,'sha256':hashlib.sha256(actual).hexdigest()}
def notify(urls,receipt_dir,prev,head,source,fetch=live,send=None):
 if not urls:return None
 receipt_dir.mkdir(parents=True,exist_ok=True)
 receipt=receipt_dir/('indexnow-'+head+'.json')
 if receipt.exists():raise FileExistsError('Already attempted this deployed commit; reconcile receipt, never repeat automatically')
 if fetch(BASE+KEYFILE).decode().strip()!=KEY:raise ValueError('Public key mismatch')
 published=ET.fromstring(fetch(BASE+'sitemap.xml'))
 published_urls={u.text for u in published.findall('.//{*}loc')}
 if not set(urls)<=published_urls:raise ValueError('Public sitemap missing changed URL')
 records=[exact_live_record(u,source(canonical_file(u)),fetch) for u in urls]
 result={'state':'request_in_progress_no_retry','previousDeployCommit':prev,'deployedCommit':head,'urls':urls,'verifiedPublicHashes':records,'indexingConfirmed':False}
 with receipt.open('x') as f:json.dump(result,f,indent=2);f.write('\n')
 payload={'host':urlsplit(BASE).hostname,'key':KEY,'keyLocation':BASE+KEYFILE,'urlList':urls}
 def post(p):
  req=Request('https://api.indexnow.org/indexnow',data=json.dumps(p).encode(),headers={'Content-Type':'application/json; charset=utf-8'},method='POST')
  with urlopen(req,timeout=45) as r:return r.status
 try:
  status=(send or post)(payload)
  result.update(state={200:'accepted',202:'accepted_pending_key_verification'}.get(status,'unexpected_no_retry'),status=status,submitted=len(urls))
 except Exception as e:
  result.update(state='request_error_no_retry',error=type(e).__name__)
  receipt.write_text(json.dumps(result,indent=2)+'\n')
  raise
 receipt.write_text(json.dumps(result,indent=2)+'\n')
 if status not in (200,202):raise ValueError('Unexpected IndexNow response; reconcile, do not repeat')
 return result
def main():
 p=argparse.ArgumentParser();p.add_argument('--submit',action='store_true');p.add_argument('--since',help='Last successfully deployed commit');p.add_argument('--receipt-dir',type=Path,help='Durable receipt directory outside repo');a=p.parse_args()
 urls=inventory();print('Verified canonical sitemap:',len(urls),'URLs; 38 localized landing and preview pairs')
 if not a.submit:return
 if not a.since or not a.receipt_dir:raise SystemExit('--submit requires --since <previous successful deploy> and --receipt-dir <durable directory>')
 if git('status','--porcelain').strip():raise SystemExit('Use a clean exact deployed checkout')
 head=git('rev-parse','HEAD').decode().strip();prev=git('rev-parse',a.since+'^{commit}').decode().strip()
 if subprocess.run(['git','merge-base','--is-ancestor',prev,head],cwd=ROOT).returncode:raise SystemExit('Previous deploy is not an ancestor')
 changed=set(git('diff','--name-only',prev,head).decode().splitlines())
 selected=changed_canonical_urls(urls,changed)
 result=notify(selected,a.receipt_dir,prev,head,lambda f:git('show',head+':'+f))
 if result:print('IndexNow',result['status'],'submitted',len(selected),'changed exact canonical URLs; indexing not confirmed')
 else:print('No changed canonical URLs')
if __name__=='__main__':main()
