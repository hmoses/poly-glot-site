const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('assets/js/chatbot-provider-updates.js','utf8');
const raw=fs.readFileSync('assets/js/provider-access-copy.js','utf8').match(/const locales=(\{.*?\});/s);
const provider=JSON.parse(raw[1]);const security=require('../assets/js/ai-security-chat-locales.js');const w={PGProviderAccessCopy:provider,PGAISecurityCopy:security,addEventListener(){}};
const doc={readyState:'complete',getElementById(){return null}};
vm.runInNewContext(source,{window:w,document:doc});
const api=w.PGChatUpdates;
assert.equal(Object.keys(api.locales).length,38);
assert.deepEqual(Object.keys(api.locales).sort(),Object.keys(provider).sort());
for(const [l,r] of Object.entries(api.locales)){
 assert.equal(api.lookup(provider[l][0],l),'provider access');assert.equal(api.lookup(r.label,l),'latest workflow updates');
 for(const phrase of r.provider)assert.equal(api.lookup(phrase,l),'provider access');
 for(const phrase of r.updates)assert.equal(api.lookup(phrase,l),'latest workflow updates');
 assert(api.provider(l).includes(provider[l][1])&&api.provider(l).includes(provider[l][2]));
 assert(api.recent(l).includes(r.body));assert(api.answerTopic('latest workflow updates',l,'').includes(r.label));
}
assert.equal(api.lookup('Can I use ChatGPT Plus?', 'EN'),'provider access');
assert.equal(api.lookup('same Apple account','EN'),'cross device');
assert.equal(api.lookup('free trial', 'EN'),null);assert.equal(api.lookup('cancel subscription','EN'),null);
const page=fs.readFileSync('index.html','utf8');
assert(page.includes('PGChatUpdates.lookup(q,_chatLang())')&&page.includes('PGChatUpdates.answerTopic(topic,lang,answer)'));
assert(page.includes('value="AI provider access"')&&page.includes('value="Latest workflow updates"'));
assert(page.includes('chatbot-provider-updates.js'));
console.log('PASS 38 localized chatbot topic and typed-query routes, provider access and version-qualified recent workflows');

assert.deepEqual(Object.keys(security).sort(),Object.keys(api.locales).sort());for(const [l,row] of Object.entries(security)){assert.equal(api.lookup(row[0],l),'ai security');assert(api.answerTopic('ai security',l,'').includes(row[1]));assert(row[1].length>100);}
for(const q of ['Prompt injection attacks','Can people DDOS providers?','Can users send a flood of prompts?'])assert.equal(api.lookup(q,'EN'),'ai security');assert(page.includes('value="AI security"')&&page.includes('ai-security-chat-locales.js'));console.log('PASS 38 localized prompt injection and flood security routes');
