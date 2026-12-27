/* Paint code/literal ranges without wrapping or rewriting localized text.
   Lexical coloring is progressive enhancement; the semantic code CSS works
   even on browsers without the CSS Custom Highlight API. */
(function(w,d){
'use strict';
const toolNames = [
  'get_language_options','get_subscription_status','open_workspace','search_templates',
  'get_template','build_prompt','prepare_compare','get_custom_model_capabilities',
  'validate_custom_model','run_custom_model','prepare_custom_compare','transcribe_audio',
  'detect_language','translate_text','localize_text'
];
const literalRx = new RegExp(
  '(?:https?:\\/\\/[^\\s<>"\u201d\u2019()]+|(?:~\\/|\\.)[a-zA-Z0-9._/-]*\\/mcp(?:_config)?\\.json|(?<![\\w./])mcp(?:_config)?\\.json(?![\\w.])|(?<![\\w])(?:'+toolNames.join('|')+'|mcpServers|serverUrl|streamable-http|localhost|stdio|npm install)(?![\\w])|(?<![\\w/])\\/mcp(?![\\w/])|(?<![\\w])(?:claude mcp (?:add|login)|goose (?:session|configure))(?![\\w]))','g'
);
const categories=['literal','key','string','command','flag','number','punctuation'];
const scope='body';
const ignored='script,style,noscript,textarea,input,select,option,svg,canvas,[hidden],[aria-hidden="true"],#pgChat,video,audio,iframe,button';
const sampleSelector='pre,.pg-code-snippet-content,.code-block:not(.pg-code-snippet),.mcp-endpoint code';
let scheduled=0;
function classify(text){
  const t=text.trim();
  if (/^[{\[]/.test(t)&&/["'][^"']+["']\s*:/.test(t)) return 'json';
  if (/^(?:claude mcp|goose (?:session|configure)|npm (?:install|run)|npx |curl |git )/.test(t))return 'shell';
  if (/^https?:\/\/\S+$/.test(t)) return 'endpoint';
  return 'prompt';
}
function recordMatches(node,rx,kind,out,categoryFn){
  rx.lastIndex=0;let match;
  while((match=rx.exec(node.data))){
    const range=d.createRange();
    range.setStart(node,match.index);
    range.setEnd(node,match.index+match[0].length);
    (out[categoryFn?categoryFn(match):kind]||out.literal).push(range);
    if(!match[0].length)rx.lastIndex++;
  }
}
function refresh(){
  const body=d.querySelector(scope);if(!body)return;
  const samples=Array.from(body.querySelectorAll(sampleSelector)).filter(el=>!el.closest(ignored));
  for(const el of samples){
    let kind=classify(el.textContent||'');
    // Nested pre blocks belong to their complete copyable sample.
    const outer=el.parentElement&&el.parentElement.closest(sampleSelector);
    if(outer&&outer.dataset.pgCodeKind&&outer.dataset.pgCodeKind!=='prompt')kind=outer.dataset.pgCodeKind;
    if(el.dataset.pgCodeKind!==kind)el.dataset.pgCodeKind=kind;
  }
  if(!w.CSS||!w.CSS.highlights||typeof w.Highlight!=='function')return;
  const out=Object.fromEntries(categories.map(key=>[key,[]]));
  const walker=d.createTreeWalker(body,NodeFilter.SHOW_TEXT,{
    acceptNode(node){
      const p=node.parentElement;
      return p&&node.data.trim()&&!p.closest(ignored)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
    }
  });
  let node;
  while((node=walker.nextNode())){
    const parent=node.parentElement, block=parent.closest(sampleSelector);
    const kind=block?.dataset.pgCodeKind;
    if(kind==='json'){
      recordMatches(node,/"(?:\\.|[^"\\])*"\s*(?=:)|"(?:\\.|[^"\\])*"|\b(?:true|false|null|-?\d+(?:\.\d+)?)\b|[{}[\],:]/g,'key',out,m=>{
        if(m[0][0]==='"')return /:\s*$/.test(node.data.slice(m.index+m[0].length).match(/^\s*:/)?.[0]||'')?'key':'string';
        return /[{}[\],:]/.test(m[0][0])?'punctuation':'number';
      });
    }else if(kind==='shell'){
      recordMatches(node,/(?:https?:\/\/[^\s"']+|"(?:\\.|[^"\\])*"|'[^']*')|(?<![\w-])--?[a-zA-Z][\w-]*|\b(?:claude|goose|npm|npx|curl|git)\b|\b(?:mcp|add|login|session|configure)\b/g,'command',out,m=>/^(?:https?:\/\/|["'])/.test(m[0])?'string':m[0][0]==='-'?'flag':'command');
    }else if(!parent.closest('code,kbd,samp')||kind==='prompt'){
      // Only exact technical tokens, never broad product prose. Inline code
      // already has semantic styling; no duplicate color layer is needed.
      recordMatches(node,literalRx,'literal',out);
    }
  }
  for(const name of categories)w.CSS.highlights.set('pg-code-'+name,new w.Highlight(...out[name]));
  d.documentElement.dataset.pgCodeHighlightReady='1';
}
function schedule(delay=120){
  clearTimeout(scheduled);
  scheduled=setTimeout(refresh,delay);
}
function init(){
  refresh();
  // Localization scripts can replace text after an async locale fetch.
  // Observe only technical guidance roots, not animated phone demos/chat.
  const roots=d.querySelectorAll('#connect,#pg-mcp-account-guide,#mcp-troubleshooting,#pg-client-specific-guides,#mcp-invocation-guide,#active-mcp,#other-clients,#pg-page-guide,#pg-mcp-faq,#claude-tools-guide-support,#pg-mcp-tools,.pg-mcp-connect-panel,main');
  const observer=new MutationObserver(()=>schedule());
  for(const root of roots)if(!Array.from(roots).some(other=>other!==root&&other.contains(root)))observer.observe(root,{childList:true,subtree:true,characterData:true});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
w.addEventListener('pg:languagechange',()=>{schedule(160);setTimeout(()=>schedule(0),700)});
w.addEventListener('pageshow',()=>schedule());
w._pgCodeHighlight={refresh,toolNames};
})(window,document);
