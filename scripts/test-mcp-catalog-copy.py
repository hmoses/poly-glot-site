"""Keep MCP catalog copy and machine-readable docs aligned with the canonical catalog."""
import pathlib, re, subprocess, json
root=pathlib.Path(__file__).resolve().parents[1]
files=subprocess.check_output(['git','-C',str(root),'ls-files'],text=True).splitlines()
aliases={'assets/js/device-app-localization-runtime.js','assets/js/device-ui-i18n-clean.js','assets/js/device-ui-i18n.js'}
for f in files:
    if f in aliases or not (f.startswith(('assets/js/','assets/locales/subpages/','knowledge/')) or f in {'connect.html','mcp-integrations.html','linkedin-mcp-2026.html','linkedin.html','linkedin-post.md','llms.txt','scripts/build_og.py'}):continue
    p=root/f
    if not p.is_file() or p.suffix not in {'.json','.js','.html','.md','.txt','.py'}:continue
    assert not re.search(r'1,000\+|1\.000\+|1000\+',p.read_text()),f
assert '2,075 unique templates' in (root/'llms.txt').read_text()
assert '2,075 unique templates' in (root/'knowledge/mcp-integrations.md').read_text()
print('PASS: canonical MCP catalog and localized copy')

exact = "Use the same production Poly-Glot MCP server across compatible clients, with 2,075 prompt templates, 15 tools, 38 languages, and Compare Mode."
note = "If your client displays the MCP template widget, choose Use in this chat to request a follow-up message in the current client, or copy the prompt. Comparison preparation does not send prompts to other AI services or collect replies."
assert exact in (root/'connect.html').read_text()
assert note in (root/'connect.html').read_text()
guide=(root/'mcp-integrations.html').read_text()
assert note in guide
assert 'href="#pg-client-specific-guides"' in guide and 'id="pg-client-specific-guides"' in guide
assert 'href="#client-setup"' not in guide
for filename in ('knowledge/mcp-integrations.md','llms.txt'):
    assert note in (root/filename).read_text()
paths=sorted(p for p in (root/'assets/locales/subpages').glob('*.json') if p.stem not in ('en','report'))
assert len(paths)==37
for p in paths:
    d=json.loads(p.read_text())
    assert re.search(r'2[,.]075',d[exact]) and '15' in d[exact] and '38' in d[exact],p
    assert 'Use in this chat' in d[note] and d[note]!=note,p
print('PASS: 38 exact MCP catalog counts, client follow-up guidance, setup anchor and machine-readable docs')
