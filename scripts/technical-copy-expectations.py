"""Independent reviewed source composition for the browser technical audit.

The native Apple subscription policy is deliberately separate from the browser
card-free trial; this script never reads rendered text as its expected value.
"""
import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent

def source_object(path, declaration):
    text=(ROOT/path).read_text(encoding="utf-8")
    match=re.search(declaration+r"=(\{[^\n]+\});",text)
    assert match, path
    return json.loads(match[1])

NATIVE_OLD=source_object("assets/js/subscription-funnel-2026.js",r"var policy")
NATIVE_NEW=source_object("assets/js/subscription-funnel-locales-2026.js",r"const policy")
RUNTIME_EN=source_object("assets/js/mcp-technical-accuracy.js",r"var EN")
assert set(NATIVE_OLD)==set(NATIVE_NEW) and len(NATIVE_OLD)==38
assert all(len(v)==4 and all(v) for v in [*NATIVE_OLD.values(),*NATIVE_NEW.values()])

class TechnicalHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.key=None
        self.values={}
    def handle_starttag(self,tag,attrs):
        key=dict(attrs).get("data-pg-tech")
        if key:
            self.key=key
            self.values[key]=""
    def handle_data(self,data):
        if self.key:
            self.values[self.key]+=data
    def handle_endtag(self,tag):
        if tag=="p": self.key=None

mcp_html=TechnicalHTML()
mcp_html.feed((ROOT/"mcp-integrations.html").read_text(encoding="utf-8"))
MCP_FAQ_EN=mcp_html.values
assert set(MCP_FAQ_EN)=={"mcpIntro","mcpCount"}
assert all(term in MCP_FAQ_EN["mcpCount"] for term in (
    "17 tools","seven core tools","four BYOM tools","four language and audio tools",
    "two AI Work tools","authenticated trial or Pro account"))
assert all(term in RUNTIME_EN["mcpCount"] for term in ("17 tools","seven core tools","four BYOM tools","four language and audio tools","two AI Work tools","verified Apple-authorized trial or Pro"))
assert all(term in RUNTIME_EN["mcpIntro"] for term in ("Streamable HTTP","Read-only discovery does not start a trial","verified server-side entitlements"))
assert all(term in MCP_FAQ_EN["mcpIntro"] for term in (
    "Streamable HTTP","Read-only discovery does not start a trial","verified server-side entitlements"))

def expected_text(page,lang,key,catalog):
    """Expected final text, using the exact native source for each page."""
    # The reviewed EN FAQ is the static page copy: the dedicated FAQ
    # locale runtime preserves that original EN text on language restore.
    # Technical accuracy may reapply its independently reviewed EN wording.
    # Both sources must satisfy the hard semantic assertions above.
    if page=="mcp-integrations.html" and lang=="EN" and key in MCP_FAQ_EN:
        return sorted({MCP_FAQ_EN[key],RUNTIME_EN[key]})
    if page=="mcp-integrations.html" and lang!="EN" and key in ("mcpIntro","mcpCount"):
        # Dedicated localized troubleshooting FAQ has its own reviewed
        # overrides (checked separately), not raw catalog text.
        return None
    if page in ("connect.html","terms.html") and key in (
        "freeAnswer","termsTrial","termsGated"):
        return " ".join(NATIVE_OLD[lang])
    if page=="privacy-and-pricing.html":
        p=NATIVE_NEW[lang]
        if key=="pricingTrial": return " ".join((p[0],p[1],p[3]))
        if key=="pricingExpired": return " ".join((p[2],p[3]))
    if page=="prompt-templates.html":
        p=NATIVE_NEW[lang]
        # Actual pricing note is reasserted by the current subscription policy.
        if key=="templatesFree": return " ".join((p[0],p[2]))
        if key=="templatesPro": return " ".join((p[0],p[1],p[3]))
    return (RUNTIME_EN if lang=="EN" else catalog)[key]

if __name__=="__main__":
    for lang in NATIVE_NEW:
        catalog=json.loads((ROOT/"assets/locales/mcp-technical"/(lang.lower()+".json")).read_text())["strings"]
        assert set(catalog)==set(RUNTIME_EN)
        for page,keys in {
            "connect.html":["freeAnswer","appAnswer"],
            "terms.html":["termsTrial","termsGated"],
            "privacy-and-pricing.html":["pricingTrial","pricingExpired"],
            "prompt-templates.html":["templatesFree","templatesPro"],
        }.items():
            assert all(expected_text(page,lang,k,catalog) for k in keys)
    print("PASS native policy composition and 38 technical catalogs")
