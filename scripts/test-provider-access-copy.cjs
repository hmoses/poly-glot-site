const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('assets/js/provider-access-copy.js','utf8');
let code='EN';let change;const nodes=[0,1,2].map(i=>({dataset:{pgProviderAccess:String(i)}}));
const w={PGProductFacts:{lang:()=>code},addEventListener(n,f){if(n==='pg:languagechange')change=f}};
const doc={readyState:'complete',querySelectorAll:()=>nodes};
vm.runInNewContext(src,{window:w,document:doc});
const langCodes=[...fs.readFileSync('assets/js/i18n.js','utf8').matchAll(/\{code:"([A-Z_]+)",flag:/g)].map(m=>m[1]);
assert.equal(langCodes.length,38);assert.deepEqual(Object.keys(w.PGProviderAccessCopy).sort(),langCodes.sort());
for(const c of langCodes){code=c;change();for(let i=0;i<3;i++){assert.equal(nodes[i].textContent,w.PGProviderAccessCopy[c][i]);assert(nodes[i].textContent.trim());assert.equal(nodes[i].dir,['AR','HE'].includes(c)?'rtl':'ltr');}}
for(const p of ["index.html", "compare-ai-tools.html", "multilingual-ai-workspace.html", "prompt-templates.html", "privacy-and-pricing.html"]){const h=fs.readFileSync(p,'utf8');assert.equal((h.match(/id="pg-provider-access"/g)||[]).length,1);assert(h.includes('provider-access-copy.js'));for(let i=0;i<3;i++)assert(h.includes('data-pg-provider-access="'+i+'"'));}
console.log('PASS: 38 website languages, language-change and RTL behavior, five page placements');
