const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('assets/js/workspace-recovery-copy.js','utf8');
const nodes=[{dataset:{pgRecovery:'0,1,2,3'}}];
let code='EN';const w={PGProductFacts:{lang:()=>code},addEventListener(){}};
const doc={readyState:'complete',querySelectorAll:()=>nodes};
vm.runInNewContext(src,{window:w,document:doc});
assert.equal(Object.keys(w.PGWorkspaceRecoveryCopy).length,38);
for(const c of Object.keys(w.PGWorkspaceRecoveryCopy)){
 code=c;vm.runInNewContext(src,{window:w,document:doc});assert(nodes[0].textContent.includes(w.PGWorkspaceRecoveryCopy[c][0]));assert.equal(nodes[0].dir,c==='AR'||c==='HE'?'rtl':'ltr');
}
for(const page of ['index.html','compare-ai-tools.html','multilingual-ai-workspace.html','prompt-templates.html','privacy-and-pricing.html','connect.html','mcp-integrations.html']){
 const html=fs.readFileSync(page,'utf8');assert(html.includes('data-pg-recovery=')&&html.includes('workspace-recovery-copy.js'));
}
console.log('PASS 38 locales, RTL, seven pages, native recovery copy and script integration');
