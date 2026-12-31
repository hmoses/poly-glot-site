'use strict';
// Actual localized Work docs renderer and chatbot answer; lightweight DOM fixtures, no browser/network.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,'assets/js',f),'utf8');
let locale='EN';
const nodes=[0,1].map(i=>({dataset:{pgMcpMode:String(i)},children:[],replaceChildren(...xs){this.children=xs;}}));
const doc={readyState:'loading',documentElement:{lang:'en'},querySelectorAll(s){return s==='[data-pg-mcp-mode]'?nodes:[];},createElement(tag){return {tagName:tag.toUpperCase(),textContent:''};},createTextNode(s){return {textContent:s};},addEventListener(){}};
const w={_pgI18n:{curLang:()=>locale},addEventListener(){}};
const context=vm.createContext({window:w,document:doc});
vm.runInContext(read('mcp-contract-facts.js'),context);
vm.runInContext(read('work-mode-docs.js'),context);
const f=w.PGMcpContractFacts,docs=w.PGWorkModeDocs;
assert.equal(Object.keys(f.modeText).length,38);
assert.equal(Object.keys(docs.copy).length,38);
for(const k of Object.keys(f.modeText)){
 locale=k;docs.apply();
 assert.equal(docs.key(k),k);
 assert.equal(nodes[0].children[0].tagName,'CODE');
 assert.equal(nodes[0].children[0].textContent,f.executionMode.default);
 assert.equal(nodes[1].children[0].textContent,f.executionMode.optional);
 for(let i=0;i<2;i++){
  assert.equal(nodes[i].children[1].textContent,' — '+f.modeText[k][i],k);
  assert(docs.answer(k).includes(f.modeText[k][i]),k);
 }
 assert(docs.answer(k).includes(docs.copy[k][3]),k); // existing host/entitlement distinction remains
 assert(docs.lookup('executionMode',k),k);
}
console.log('PASS actual renderer and chatbot mode strings in 38 locales (DOM fixture, no network).');
