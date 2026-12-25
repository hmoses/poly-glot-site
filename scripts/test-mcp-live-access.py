#!/usr/bin/env python3
"""Verify public MCP connectivity and the anonymous Apple entitlement gate.
These calls use no credentials, start no trial and do not invoke an external AI provider.
"""
import json,urllib.request as u,urllib.error as e
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
base='https://br-steep-leaf-ae2o29qz-mcp.compute.c-2.us-east-2.aws.neon.tech'
url=base+'/mcp'
headers={'Content-Type':'application/json','Accept':'application/json, text/event-stream','User-Agent':'PolyGlot-Website-Regression/1.0'}
def get(url):
 with u.urlopen(u.Request(url,headers={'Accept':'application/json','User-Agent':headers['User-Agent']}),timeout=20) as r:return json.load(r)
def rpc(method,params=None,id=None):
 msg={'jsonrpc':'2.0','method':method}
 if params is not None:msg['params']=params
 if id is not None:msg['id']=id
 with u.urlopen(u.Request(url,data=json.dumps(msg).encode(),headers=headers,method='POST'),timeout=20) as r:
  if r.headers.get('Mcp-Session-Id'):headers['Mcp-Session-Id']=r.headers['Mcp-Session-Id']
  raw=r.read().decode('utf8')
  if not raw.strip():return None
  if 'text/event-stream' in r.headers.get('Content-Type',''):raw=[v[6:] for v in raw.splitlines() if v.startswith('data: ')][-1]
  response=json.loads(raw)
  assert 'error' not in response,(method,response)
  return response['result']
def call(name,args,id):
 data=rpc('tools/call',{'name':name,'arguments':args},id)
 if 'structuredContent' in data:return data['structuredContent']
 return json.loads(data['content'][0]['text'])
health=get(base+'/')
assert (health['status'],health['tools'],health['templates'],health['supportedLanguages'],health['freeTemplates'])==('ok',15,2075,38,0)
assert health['trial']['requiresApplePurchaseAuthorization'] and health['trial']['renewsAutomaticallyUnlessCanceled']
assert health['pricing']['dailyFreeSends']==0
registry=get('https://registry.modelcontextprotocol.io/v0.1/servers/io.github.hmoses%2Fpoly-glot-ai-workspace/versions/latest')['server']
assert registry['remotes'][0]['url']==url and registry['remotes'][0]['type']=='streamable-http'
assert f"Official MCP Registry · v{registry['version']}" in (ROOT/'mcp-integrations.html').read_text()
assert registry['version']==health['version'],('registry/runtime version',registry['version'],health['version'])
print('PASS registry/runtime',registry['version'],health['version'],flush=True)
oauth=get(base+'/.well-known/oauth-protected-resource/mcp')
assert 'mcp:read' in oauth['scopes_supported'] and oauth['authorization_servers']
authorization=get(base+'/.well-known/oauth-authorization-server')
assert 'S256' in authorization['code_challenge_methods_supported'] and 'registration_endpoint' in authorization
assert 'refresh_token' in authorization['grant_types_supported']
print('PASS OAuth discovery, registration and PKCE',flush=True)
init=rpc('initialize',{'protocolVersion':'2025-03-26','capabilities':{},'clientInfo':{'name':'Poly-Glot website regression','version':'1.0'}},1)
assert init['serverInfo']['version']==registry['version'],('initialize/registry version',init['serverInfo']['version'],registry['version'])
headers['MCP-Protocol-Version']=init['protocolVersion']
rpc('notifications/initialized')
tools=rpc('tools/list',{},2)['tools']
assert len(tools)==15 and len({t['name'] for t in tools})==15
assert {'get_subscription_status','search_templates','get_template','build_prompt'}<=set(t['name'] for t in tools)
status=call('get_subscription_status',{},3)['entitlement']
assert status['status']=='subscriptionRequired' and status['isPro'] is False and status['trialStarted'] is False
assert status['purchaseRequired'] and status['proTemplatesLocked']
search=call('search_templates',{'query':'Unit Test Generator','limit':5,'uiLanguage':'EN'},4)
assert search['results']==[] and search['entitlement']['purchaseRequired']
print('PASS actual MCP initialize/list/status/search; anonymous catalog locked',flush=True)
for i,(name,args) in enumerate([
 ('get_template',{'name':'Unit Test Generator','uiLanguage':'EN'}),
 ('build_prompt',{'name':'Unit Test Generator','values':{'language':'Python','framework':'pytest'},'uiLanguage':'EN','inputLanguage':'EN','outputLanguage':'EN'})],5):
 data=call(name,args,i)
 print('Gate',name,'view',data.get('view'),'keys',sorted(data),flush=True)
 assert data['entitlement']['purchaseRequired'] and data['entitlement']['isPro'] is False
 template=data.get('template') or {}
 assert data.get('view')=='locked',data.get('view')
 assert not template.get('fields') and not template.get('prompt') and not template.get('hasPrompt') and not data.get('prompt') and not data.get('result'),sorted(template)
 print('Locked template metadata only:',sorted(template),flush=True)
print('PASS protected fields and prompt body blocked without subscription',flush=True)
