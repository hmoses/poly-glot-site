#!/usr/bin/env python3
"""Render silent, illustrative 1080p MCP client walkthroughs.
No third-party UI is reproduced and example paid actions are not claimed as live.
Uses the separately supplied Claude reference video without modification.
"""
import html, pathlib, shutil, tempfile, subprocess
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/video/mcp'; OUT.mkdir(parents=True,exist_ok=True)
URL='https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech/mcp'
CLIENTS={
 'chatgpt': ('ChatGPT','Eligible managed workspaces','Plugins → Add custom MCP server','Choose OAuth and install the plugin','Business, Enterprise or Edu; authorized creator'),
 'claude-code': ('Claude Code','Terminal · HTTP transport','claude mcp add --scope user --transport http poly-glot','claude mcp login poly-glot','Sign in through the browser; approve access'),
 'cursor': ('Cursor','Remote HTTP client','Settings → Tools & MCP → Add server','Add the remote HTTP server and approve tools','Check your edition and organization policy'),
 'goose': ('Goose','Remote Streamable HTTP','Extensions → Add custom extension','Select Streamable HTTP and connect','Complete any sign-in and tool permissions'),
 'vscode': ('VS Code','MCP-enabled client','MCP: Add Server → HTTP','Start the server and approve access','Workspace trust and organization policy apply'),
 'windsurf': ('Windsurf','Cascade · Remote MCP','Cascade → MCP settings','Add the remote server and refresh tools','Check remote HTTP and OAuth support in your version'),
}
PROMPT='Use Poly-Glot MCP to check my subscription, find Unit Test Generator, open its fields, and build a sample Python pytest prompt.'
STEPS=['Add the MCP server','Authorize your account','Check subscription status','Discover the template','Build the prompt']
def esc(s): return html.escape(s)
def markup(client, n, phase):
 name, tag, setup, auth, plan=client
 rows=[
  (setup,URL,plan),
  (auth,'OAuth • Apple-linked account','A connector is not an Apple subscription.'),
  ('get_subscription_status', 'Unauthenticated example: subscriptionRequired', 'Live public probe: template access is locked until verified.'),
  ('search_templates → get_template','Unit Test Generator\nIllustrative inputs: Python · pytest · calculator.py\nInclude normal cases, edge cases and exceptions.','Only proceed after verified entitlement; the server returns the actual template fields.'),
  ('build_prompt','Generate unit tests for calculator.py using pytest. Cover valid inputs, boundary cases, exceptions and parameterized tests. Return test_calculator.py and run instructions.','Illustrative output, not a live paid result. The authenticated server returns the actual finished prompt.'),
 ]
 head, body, foot=rows[n]
 if phase==0: body=body[:max(4,len(body)//3)]+' ▌'
 elif phase==1: body=body[:max(10,len(body)*3//4)]+' ▌'
 done='●' if phase==2 else '◌'
 steps=''.join(f'<div class="st {"on" if i==n else "done" if i<n else ""}"><span>{i+1:02d}</span>{esc(s)}</div>' for i,s in enumerate(STEPS))
 color= '#b3a5ff' if n>2 else '#71d7f3'
 return f"""<!doctype html><meta charset=utf-8><style>
 *{{box-sizing:border-box}}body{{margin:0;width:1920px;height:1080px;overflow:hidden;background:radial-gradient(ellipse at 79% 57%,#302151 0%,#14182d 37%,#0c1425 77%);color:#f4f7ff;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',sans-serif}}
 .canvas{{display:grid;grid-template-columns:500px 1fr;gap:62px;padding:78px 65px 0;align-items:start}}.brand{{color:#b7eaff;font-size:25px;letter-spacing:.09em;font-weight:700;background:#1b3e65;border-radius:50px;padding:11px 24px;width:max-content}}h1{{font-size:72px;line-height:1.08;margin:31px 0 20px;font-weight:770;letter-spacing:-1.8px}}.sub{{color:#c5d2e9;font-size:30px;line-height:1.4;margin:0 0 46px}}.st{{display:flex;align-items:center;gap:18px;margin:20px 0;font-size:27px;color:#8fa4c0;font-weight:580}}.st span{{padding:8px 11px;background:#1b3150;border-radius:9px;font-size:22px;color:#a9c6e6}}.st.on{{color:#fff}}.st.on span{{background:#3666a1;color:#fff;box-shadow:0 0 22px #5279a755}}.st.done{{color:#b5ced9}}.st.done span{{background:#204d53;color:#a6f6db}}.features{{font-size:25px;line-height:1.45;color:#9cacc6;margin-top:40px}}.domain{{position:absolute;left:65px;bottom:63px;font-size:30px;color:#a5d8ff;font-weight:670}}
 .device{{margin-top:6px;width:100%;padding:23px;border:4px solid #74798a;border-radius:43px;background:#06070d;box-shadow:0 0 75px #7964ff65;position:relative}}.screen{{height:784px;border-radius:23px;overflow:hidden;background:#11162b;border:1px solid #414960;padding:44px;background:linear-gradient(140deg,#171b33,#11182b 60%,#172039)}}.bar{{display:flex;justify-content:space-between;align-items:center;color:#afbbd4;font-size:23px;border-bottom:1px solid #35435b;padding-bottom:22px;gap:20px}}.bar strong{{font-size:29px;color:#e3ecff}}.tag{{border:1px solid #53637c;padding:9px 17px;border-radius:40px}}.surface{{padding:45px 40px;margin-top:40px;border:1px solid #4b5372;background:#0c1323;border-radius:23px;min-height:425px;box-shadow:0 11px 28px #0005;position:relative}}.state{{color:{color};font-weight:700;letter-spacing:1px;font-size:24px}}.surface h2{{font-size:41px;line-height:1.2;margin:21px 0 22px;color:#f4f7ff;overflow-wrap:anywhere}}.code{{font:27px/1.45 ui-monospace,Menlo,monospace;overflow-wrap:anywhere;color:#a6e8fc;white-space:pre-wrap;background:#172440;border:1px solid #40527a;border-radius:14px;padding:24px;margin:0 0 23px;min-height:100px}}.foot{{font-size:27px;color:#c5d2e9;line-height:1.4}}.progress{{height:8px;width:100%;background:#29324a;border-radius:30px;margin-top:35px;overflow:hidden}}.progress div{{height:100%;width:{(n*3+phase+1)/15*100:.2f}%;background:linear-gradient(90deg,#429ed2,#b6a0ff);border-radius:30px}}.base{{height:29px;background:linear-gradient(#a4a7b6,#3a3e50);border-radius:0 0 75px 75px;width:108%;margin-left:-4%;box-shadow:0 9px 30px #0008}}.legend{{text-align:center;font-size:21px;color:#a5b2ca;margin-top:22px}}.pointer{{position:absolute;right:{55+phase*16}px;top:{28+phase*8}px;width:21px;height:21px;border:3px solid white;border-radius:50%;box-shadow:0 0 8px #fff8}}.small{{font-size:23px}}
 </style><div class="canvas"><aside><div class="brand">POLY-GLOT / MCP</div><h1>Poly-Glot MCP<br>in {esc(name)}</h1><p class="sub">From a connected client to a structured Python test prompt.</p>{steps}<p class="features">15 MCP tools · 2,075 templates<br>38 interface languages</p></aside><main><div class="device"><div class="screen"><div class="bar"><strong>Poly-Glot MCP</strong><span class="tag">{esc(tag)}</span></div><div class="surface"><div class="state">{done} &nbsp; {esc(STEPS[n])}</div><h2>{esc(head)}</h2><div class="code">{esc(body)}</div><div class="foot">{esc(foot)}</div><div class="pointer"></div></div><div class="progress"><div></div></div></div></div><div class="base"></div><p class="legend">Illustrative client walkthrough · actual MCP endpoint · paid actions require verified entitlement</p></main></div><div class="domain">poly-glot.ai</div>"""
def run(args): subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
with tempfile.TemporaryDirectory(prefix='pg-mcp-demo-') as tmp, sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1)
 for key,client in CLIENTS.items():
  folder=pathlib.Path(tmp)/key;folder.mkdir(); files=[]
  for n in range(5):
   for phase in range(3):
    page.set_content(markup(client,n,phase))
    dest=folder/f'{n}-{phase}.jpg'
    page.screenshot(path=str(dest),type='jpeg',quality=92)
    files.append((dest,[.38,.42,3.2][phase]))
  shutil.copyfile(files[2][0],OUT/f'{key}.jpg')
  manifest=folder/'concat.txt'
  manifest.write_text(''.join(f"file '{f}'\nduration {t}\n" for f,t in files)+f"file '{files[-1][0]}'\n")
  run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(manifest),'-vf','fps=30,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','23','-movflags','+faststart','-an',str(OUT/f'{key}.mp4')])
  print('Rendered',key,(OUT/f'{key}.mp4').stat().st_size,flush=True)
 browser.close()
