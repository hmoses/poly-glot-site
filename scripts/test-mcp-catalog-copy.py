"""Keep MCP catalog copy and machine-readable docs aligned with the canonical catalog."""
import pathlib, re, subprocess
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
