#!/usr/bin/env python3
"""Verify public MCP connectivity and the anonymous Apple entitlement gate.
These calls use no credentials, start no trial and do not invoke an external AI provider.
"""
import json,re,urllib.request as u,urllib.error as e
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
facts=json.loads(re.search(r'const facts=(.+);', (ROOT/'assets/js/mcp-contract-facts.js').read_text()).group(1))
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
assert (health['status'],health['tools'],health['templates'],health['supportedLanguages'],health['freeTemplates'])==('ok',facts['toolsCount'],facts['templateCount'],facts['languageCount'],0)
assert health['trial']['requiresApplePurchaseAuthorization'] and health['trial']['renewsAutomaticallyUnlessCanceled']
assert health['pricing']['dailyFreeSends']==0
registry_response=get('https://registry.modelcontextprotocol.io/v0.1/servers/io.github.hmoses%2Fpoly-glot-ai-workspace/versions/latest')
registry=registry_response['server']
registry_status=registry_response['_meta']['io.modelcontextprotocol.registry/official']
assert registry_status['status']=='active' and registry_status['isLatest'] is True
registry_facts=registry['_meta']['io.modelcontextprotocol.registry/publisher-provided']['polyglot']
assert (registry_facts['mcpToolCount'],registry_facts['templateCount'],registry_facts['supportedLanguages'])==(facts['toolsCount'],facts['templateCount'],facts['languageCount'])
assert len(registry_facts['mcpTools'])==17 and set(registry_facts['mcpTools'])==set(facts['toolNames'])
assert registry['remotes'][0]['url']==url and registry['remotes'][0]['type']=='streamable-http'
assert f"Official MCP Registry · v{registry['version']}" in (ROOT/'mcp-integrations.html').read_text()
assert health['version']==facts['runtimeVersion'] and registry['version']==facts['registryVersion'],('registry/runtime version',registry['version'],health['version'])
print('PASS registry/runtime',registry['version'],health['version'],flush=True)
oauth=get(base+'/.well-known/oauth-protected-resource/mcp')
assert 'mcp:read' in oauth['scopes_supported'] and oauth['authorization_servers']
authorization=get(base+'/.well-known/oauth-authorization-server')
assert 'S256' in authorization['code_challenge_methods_supported'] and 'registration_endpoint' in authorization
assert 'refresh_token' in authorization['grant_types_supported']
print('PASS OAuth discovery, registration and PKCE',flush=True)
init=rpc('initialize',{'protocolVersion':'2025-03-26','capabilities':{},'clientInfo':{'name':'Poly-Glot website regression','version':'1.0'}},1)
assert init['serverInfo']['version']==health['version'],('initialize/registry version',init['serverInfo']['version'],registry['version'])
headers['MCP-Protocol-Version']=init['protocolVersion']
rpc('notifications/initialized')
tools=rpc('tools/list',{},2)['tools']
assert {t['name'] for t in tools}==set(facts['toolNames'])==set(registry_facts['mcpTools'])
assert all(all(isinstance(t.get('annotations',{}).get(k),bool) for k in ('readOnlyHint','openWorldHint','destructiveHint')) for t in tools)
mode=next(t for t in tools if t['name']=='prepare_work')['inputSchema']['properties']['executionMode']
assert mode['enum']==[facts['executionMode']['default'],facts['executionMode']['optional']]
assert len(tools)==17 and len({t['name'] for t in tools})==17
assert {'get_subscription_status','search_templates','get_template','build_prompt','prepare_work','review_work'}<=set(t['name'] for t in tools)
status=call('get_subscription_status',{},3)['entitlement']
assert status['status']=='subscriptionRequired' and status['isPro'] is False and status['trialStarted'] is False
assert status['purchaseRequired'] and status['proTemplatesLocked']
search=call('search_templates',{'query':'Unit Test Generator','limit':5,'uiLanguage':'EN'},4)
assert search['results']==[] and search['entitlement']['purchaseRequired']
languages=call('get_language_options',{},5)
assert languages['view']=='languages' and len(languages['languages'])==38
capabilities=call('get_custom_model_capabilities',{},6)
assert capabilities['view']=='byom_capabilities'
workspace=call('open_workspace',{},7)
assert workspace['results']==[] and workspace['entitlement']['purchaseRequired'] and not workspace['entitlement']['isPro']
print('PASS actual MCP initialize/list and all five public tools; anonymous workspace/catalog locked',flush=True)
# A direct protected operation must trigger the standard OAuth challenge before
# any protected tool content is inspected or returned. Stub inputs cannot
# invoke providers; the absent/invalid bearer is deliberately unauthenticated.
protected=[
 ('get_template',{'name':'Unit Test Generator','uiLanguage':'EN'}),
 ('build_prompt',{'name':'Unit Test Generator','values':{'language':'Python','framework':'pytest'},'uiLanguage':'EN','inputLanguage':'EN','outputLanguage':'EN'}),
 ('prepare_compare',{}),('prepare_custom_compare',{}),('validate_custom_model',{}),
 ('run_custom_model',{}),('transcribe_audio',{}),('detect_language',{}),
 ('translate_text',{}),('localize_text',{}),('prepare_work',{}),('review_work',{}),
]
resource_metadata=base+'/.well-known/oauth-protected-resource/mcp'
fixture='invalid-website-regression-fixture'
for i,(name,args) in enumerate(protected,8):
 for token in (None,fixture):
  req_headers={**headers}
  if token:req_headers['Authorization']='Bearer '+token
  msg={'jsonrpc':'2.0','method':'tools/call','id':i,'params':{'name':name,'arguments':args}}
  request=u.Request(url,data=json.dumps(msg).encode(),headers=req_headers,method='POST')
  try:
   with u.urlopen(request,timeout=20) as response:
    raise AssertionError((name,'invalid bearer' if token else 'missing bearer','protected direct operation did not return HTTP 401',response.status))
  except e.HTTPError as denied:
   with denied:
    assert denied.code==401,(name,denied.code)
    challenge=denied.headers.get('WWW-Authenticate','')
    assert challenge.startswith('Bearer '),(name,'missing Bearer challenge')
    assert 'resource_metadata="'+resource_metadata+'"' in challenge,(name,'missing OAuth resource metadata')
    assert 'scope="mcp:read mcp:write"' in challenge,(name,'missing MCP scope')
    assert ('error="invalid_token"' in challenge)==bool(token),(name,'incorrect token challenge')
    assert 'no-store' in denied.headers.get('Cache-Control',''),(name,'cacheable auth challenge')
    assert 'www-authenticate' in denied.headers.get('Access-Control-Expose-Headers','').lower(),(name,'challenge unavailable to browser clients')
    raw=denied.read().decode()
    assert json.loads(raw)=={'error':'invalid_token' if token else 'authorization_required'},(name,'unexpected protected challenge payload')
    assert fixture not in raw and fixture not in challenge,(name,'credential echoed')
print('PASS all 12 direct protected operations: absent/invalid bearer → HTTP 401, standard resource metadata, no premium payload',flush=True)
print('Public discovery/status/search remain locked without Pro. Signed-in paid access requires separate real entitlement verification.',flush=True)
