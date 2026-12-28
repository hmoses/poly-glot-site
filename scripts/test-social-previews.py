#!/usr/bin/env python3
"""Regression: static, canonical social cards on every tracked public HTML page."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request,urlopen
from io import BytesIO
from PIL import Image
import argparse,time
ROOT=Path(__file__).resolve().parents[1]
BASE='https://hmoses.github.io/poly-glot-site/'
class Head(HTMLParser):
 def __init__(self):
  super().__init__();self.meta={};self.canonical=[];self.head=False
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='head':self.head=True
  if not self.head:return
  if t=='meta':
   k=a.get('property') or a.get('name')
   if k:self.meta.setdefault(k,[]).append(a.get('content',''))
  if t=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
 def handle_endtag(self,t):
  if t=='head':self.head=False
def public_route(rel):
 return '' if rel=='index.html' else rel[:-len('index.html')] if rel.endswith('/index.html') else rel
def canon(rel):
 return BASE if rel in ('linkedin.html','linkedin-mcp-2026.html') else BASE+public_route(rel)
pages=sorted(list(ROOT.glob('*.html'))+[p for name in ('lang','go','live') for p in (ROOT/name).rglob('*.html')])
assert len(pages)==94 and len(list((ROOT/'lang').rglob('index.html')))==37 and len(list((ROOT/'lang').rglob('web-preview.html')))==37
assert len([p for p in pages if p.name!='web-preview.html'])==56
def validate(rel,src):
 p=Head();p.feed(src);c=canon(rel)
 assert p.canonical==[c],(rel,p.canonical,c)
 def val(k):
  ls=p.meta.get(k,[]);assert len(ls)==1 and ls[0],(rel,k,ls)
  return ls[0]
 assert val('og:url')==c and not urlparse(c).query and not urlparse(c).fragment,(rel,c)
 assert val('og:type') in ('website','article')
 assert val('og:site_name')
 assert val('og:title') and val('og:description') and val('og:image:alt')
 image=val('og:image')
 assert image.startswith(BASE+'assets/img/') and image.endswith('.jpg'),(rel,image)
 assert val('og:image:secure_url')==image and val('og:image:type')=='image/jpeg'
 assert (val('og:image:width'),val('og:image:height'))==('1200','630')
 assert val('twitter:card')=='summary_large_image' and val('twitter:image')==image
 assert val('twitter:title')==val('og:title') and val('twitter:description')==val('og:description') and val('twitter:image:alt')==val('og:image:alt')
 assert ('polyglot-live-social' in image)==rel.startswith('live/'),(rel,image)
 assert ('polyglot-web-preview-social' in image)==rel.endswith('web-preview.html'),(rel,image)
 return image
args=argparse.ArgumentParser();args.add_argument('--live',action='store_true');opts=args.parse_args()
images={validate(p.relative_to(ROOT).as_posix(),p.read_text()) for p in pages}
for image in images:
 local=ROOT/image.removeprefix(BASE)
 with Image.open(local) as im:assert im.format=='JPEG' and im.size==(1200,630),(image,im.format,im.size)
 assert local.stat().st_size>20000,image
print('PASS 94 static pages incl. 37 localized native and 38 web preview routes: complete OG/Twitter cards, clean matching canonical URLs and 1200×630 JPEG thumbnails',flush=True)
if opts.live:
 stamp=str(int(time.time()))
 def fetch(url):
  with urlopen(Request(url,headers={'User-Agent':'PolyGlotSocialPreviewQA/1.0','Cache-Control':'no-cache'}),timeout=20) as r:
   assert r.status==200,(url,r.status)
   return r.read(),r.headers.get('Content-Type','')
 def check(p):
  rel=p.relative_to(ROOT).as_posix()
  url=BASE+public_route(rel)+'?utm_source=chatgpt.com&pg_social_qa='+stamp
  if rel=='mcp-integrations.html':url+='#pg-mcp-client-demos'
  src,mime=fetch(url);assert 'text/html' in mime,(rel,mime)
  return validate(rel,src.decode('utf-8'))
 with ThreadPoolExecutor(max_workers=8) as pool:live_images=set(pool.map(check,pages))
 assert live_images==images
 for image in live_images:
  data,mime=fetch(image+'?pg_social_qa='+stamp)
  assert mime.startswith('image/jpeg'),(image,mime)
  with Image.open(BytesIO(data)) as im:assert im.format=='JPEG' and im.size==(1200,630)
 print('PASS all 94 public uncached UTM route responses and all live JPEG image dimensions/MIME; requested MCP fragment variant',flush=True)
