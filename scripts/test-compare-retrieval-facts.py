"""Protect the first-party retrieval summaries against platform conflation."""
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
for name,section,end in (
 ("llms.txt","## Compare workflows and access by platform","## Canonical product facts"),
 ("knowledge/compare-ai-tools.md","## Which comparison workflow should I use?","## How does Poly-Glot compare"),
):
 text=(ROOT/name).read_text()
 assert text.index(section)<1000, name
 body=text.split(section,1)[1].split(end,1)[0]
 for phrase in ("up to eight supported AI destinations","two or three supported OpenRouter models","first qualifying Send","72 hour","no automatic","unless canceled","prepare_compare","OpenRouter API key"):
  assert phrase.lower().replace("-"," ") in body.lower().replace("-"," "),(name,phrase)
 assert re.search(r"no provider API key",body,re.I)
 assert re.search(r"(does not send requests|never sends)",body,re.I)
 assert "https://app.poly-glot.ai/" in body
 assert "United States first" in body
 assert "paid web subscriptions are not currently available" in body.lower()
 print("PASS",name,"manual, streaming, native/web trials and MCP distinctions")

# Compare the publicly published English FAQ and preview content. This does
# not use private source credentials or invoke providers.
from html.parser import HTMLParser
class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip=0
        self.words=[]
    def handle_starttag(self,tag,attrs):
        if tag in ("script","style"): self.skip+=1
    def handle_endtag(self,tag):
        if tag in ("script","style"): self.skip-=1
    def handle_data(self,data):
        if not self.skip:self.words.append(data)
def visible(name):
    p=VisibleText()
    p.feed((ROOT/name).read_text())
    return " ".join(" ".join(p.words).split()).lower()

compare=visible("compare-ai-tools.html")
for phrase in ("manual compare does not automatically call ai provider apis",
               "paste their answers into the workspace", "no card required",
               "no automatic subscription or charge",
               "web and native apple app subscriptions are separate",
               "united states first"):
    assert phrase in compare,("compare-ai-tools.html",phrase)
preview=visible("web-preview.html")
for phrase in ("two or three supported models","regular ai handoff still supports eight destinations"):
    assert phrase in preview,("web-preview.html",phrase)
print("PASS public comparison and web preview HTML workflow facts")
