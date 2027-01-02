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
