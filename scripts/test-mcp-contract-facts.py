"""Offline website MCP contract parity, independent runtime vs registry."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(p):return (ROOT/p).read_text()
facts=json.loads(re.search(r'const facts=(.+);',read('assets/js/mcp-contract-facts.js')).group(1))
v=facts['runtimeVersion'];r=facts['registryVersion']
assert (v,r)==('1.12.1','1.12.1'), 'Independently verified runtime and latest registry release; both currently match'
assert facts['toolsCount']==len(set(facts['toolNames']))==17
assert {'prepare_work','review_work'}<=set(facts['toolNames'])
assert facts['templateCount']==2075 and facts['languageCount']==38
m=facts['executionMode'];assert m=={'default':'draft','optional':'assisted_work','serverPerformsExternalActions':False}
assert len(facts['modeText'])==38
for k,lines in facts['modeText'].items():
 assert len(lines)==2 and all(isinstance(s,str) and s.strip() for s in lines)
 if k!='EN':assert lines!=facts['modeText']['EN'],k
for folder in ['mcp-technical','subpages']:
 files=[p for p in (ROOT/'assets/locales'/folder).glob('*.json') if v in p.read_text()]
 assert len(files)==38,(folder,len(files))
 for p in files:assert '1.12.0' not in p.read_text(),p
for p in ['index.html','connect.html','mcp-integrations.html']:
 s=read(p);assert 'Live MCP · v'+v in s and 'Official MCP Registry · v'+r in s,p
 assert 'Live MCP · v1.12.0' not in s
for p in ['assets/js/mcp-technical-accuracy.js','assets/js/claude-guide-locales.js']:
 assert '1.12.0' not in read(p),p
llms=read('llms.txt');line=next(x for x in llms.splitlines() if 'Total tools:' in x)
assert set(re.findall(r'`([a-z_]+)`',line))==set(facts['toolNames'])
assert 'Anonymous read-only' in line and 'Protected' in line
for p in ['llms.txt','knowledge/mcp-integrations.md','knowledge/compare-ai-tools.md']:
 s=read(p);assert 'MCP runtime '+v in s and 'executionMode' in s and 'assisted_work' in s and 'draft' in s
 assert 'MCP assisted Work is a proposed expansion' not in s
s=read('mcp-integrations.html');assert 'data-pg-mcp-mode="0"' in s and 'data-pg-mcp-mode="1"' in s
js=read('assets/js/work-mode-docs.js');assert '...modeLines(k)' in js and 'data-pg-mcp-mode' in js
for p in ['index.html','connect.html','compare-ai-tools.html','mcp-integrations.html']:
 s=read(p);assert s.index('mcp-contract-facts.js')<s.index('work-mode-docs.js')
live=read('scripts/test-mcp-live-access.py');assert "health['version']==facts['runtimeVersion']" in live and "registry['version']==facts['registryVersion']" in live
assert "mode['enum']==[facts['executionMode']['default'],facts['executionMode']['optional']]" in live
print('PASS offline MCP contract: exact current independently verified versions, 76 localized count rows, 38 localized mode summaries, 17 tool IDs, both human/LLM docs and rendering hooks.')
