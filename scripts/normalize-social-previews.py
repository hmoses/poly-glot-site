#!/usr/bin/env python3
"""Write complete, static social metadata on public non-generated pages.

Localized landing pages are emitted with matching metadata by
build-localized-landings.cjs. No query, fragment, shared prompt, or analytics
data goes into canonical or social card metadata.
"""
from pathlib import Path
from html.parser import HTMLParser
from html import escape
import re
ROOT=Path(__file__).resolve().parents[1]
BASE='https://hmoses.github.io/poly-glot-site/'
WORKSPACE='assets/img/polyglot-linkedin-mcp-parrot-2026-v8.jpg'
LIVE='assets/img/polyglot-live-social-20261225.jpg'
WORKSPACE_ALT='Poly-Glot official parrot icon, compare 8 AIs, 38 languages, 2,000+ templates and MCP on iPhone, iPad and Mac'
LIVE_ALT='Poly-Glot AI Live — live conversation translation on iPhone, iPad and Mac'
DEFAULT_DESCRIPTIONS={
 'privacy.html':'Read the privacy policy for Poly-Glot AI Workspace.',
 'terms.html':'Read the terms of use for Poly-Glot AI Workspace.',
 'support.html':'Find help with Poly-Glot AI Workspace, subscriptions, setup and features.',
 'seo-setup.html':'Search visibility and verification setup checklist for Poly-Glot AI Workspace.',
 'go/index.html':'Download Poly-Glot AI Workspace on iPhone, iPad and Mac.',
 'go/stats/index.html':'Poly-Glot AI Workspace distribution link information.',
}
FIELDS=['og:type','og:site_name','og:title','og:description','og:url','og:image','og:image:secure_url','og:image:type','og:image:width','og:image:height','og:image:alt','twitter:card','twitter:title','twitter:description','twitter:image','twitter:image:alt']
class Head(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.meta={};self.title='';self.in_title=False;self.canonical=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='title':self.in_title=True
        elif tag=='meta':self.meta[a.get('name') or a.get('property')]=a.get('content','')
        elif tag=='link' and a.get('rel')=='canonical':self.canonical=a.get('href')
    def handle_endtag(self,tag):
        if tag=='title':self.in_title=False
    def handle_data(self,data):
        if self.in_title:self.title+=data
def route(rel):
    if rel=='index.html':return BASE
    if rel in ('linkedin.html','linkedin-mcp-2026.html'):return BASE  # intentional campaign aliases
    return BASE+(rel[:-len('index.html')] if rel.endswith('/index.html') else rel)
def rewrite(p):
    src=p.read_text();rel=p.relative_to(ROOT).as_posix()
    m=re.search(r'<head(?:\s[^>]*)?>[\s\S]*?</head>',src,re.I)
    assert m,rel
    head=m.group(0);parser=Head();parser.feed(head)
    meta=parser.meta; live=rel.startswith('live/')
    title=meta.get('og:title') or parser.title.strip()
    desc=meta.get('og:description') or meta.get('description') or DEFAULT_DESCRIPTIONS.get(rel) or title
    img=BASE+(LIVE if live else WORKSPACE)
    alt=LIVE_ALT if live else WORKSPACE_ALT
    canonical=route(rel)
    values={
      'og:type':meta.get('og:type') or 'website',
      'og:site_name':'Poly-Glot AI Live' if live else 'Poly-Glot AI Workspace',
      'og:title':title,'og:description':desc,'og:url':canonical,
      'og:image':img,'og:image:secure_url':img,'og:image:type':'image/jpeg',
      'og:image:width':'1200','og:image:height':'630','og:image:alt':alt,
      'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':desc,
      'twitter:image':img,'twitter:image:alt':alt,
    }
    def remove(m):
        a=Head();a.feed(m.group(0))
        return '' if any(k in a.meta for k in FIELDS) or a.canonical else m.group(0)
    head=re.sub(r'\n?<!-- PG_SOCIAL_PREVIEW_START -->[\s\S]*?<!-- PG_SOCIAL_PREVIEW_END -->\n?', '', head)
    head=re.sub(r'<(?:meta|link)\b[^>]*>',remove,head,flags=re.I)
    # Keep appearance/idempotence and insert scraper metadata early, after title.
    block='<link rel="canonical" href="'+escape(canonical,quote=True)+'">\n'
    block+='\n'.join('<meta '+('property' if k.startswith('og:') else 'name')+'="'+k+'" content="'+escape(values[k],quote=True)+'">' for k in FIELDS)
    head=re.sub(r'(</title>)',lambda m:m.group(1)+'\n<!-- PG_SOCIAL_PREVIEW_START -->\n'+block+'\n<!-- PG_SOCIAL_PREVIEW_END -->\n',head,count=1,flags=re.I)
    # Remove emptied markers if this is a subsequent run.
    head=re.sub(r'<!-- PG_SOCIAL_PREVIEW_START -->\s*<!-- PG_SOCIAL_PREVIEW_END -->\s*','',head)
    p.write_text(src[:m.start()]+head+src[m.end():])
for p in sorted(list(ROOT.glob('*.html'))+list((ROOT/'live').rglob('*.html'))+list((ROOT/'go').rglob('*.html'))):
    rewrite(p)
print('Normalized static preview metadata for root, live and go pages.')
