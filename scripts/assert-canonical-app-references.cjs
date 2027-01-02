'use strict';
const assert=require('node:assert/strict');
module.exports=function assertCanonicalAppReferences(llms){
// The canonical app URL may appear in multiple independently useful retrieval sections.
// Each required reference must remain exact; reject alternative schemes/hosts/paths.
const canonicalApp='https://app.poly-glot.ai/',appReferences=[
 llms.split('## Compare workflows and access by platform')[1]?.split('## Canonical product facts')[0],
 llms.split('## Canonical product facts')[1]?.split('## Key pages')[0],
 llms.split('<!-- PG_WEB_PREVIEW_REF_START -->')[1]?.split('<!-- PG_WEB_PREVIEW_REF_END -->')[0]
];
const canonicalRefs=llms.match(/https:\/\/app\.poly-glot\.ai\/(?=[\s.)\]<>`]|$)/g)||[];
assert(canonicalRefs.length>=appReferences.length,'missing canonical browser app references');
assert.equal((llms.match(/app\.poly-glot\.ai/gi)||[]).length,canonicalRefs.length,'noncanonical browser app URL');
assert(appReferences.every(section=>section&&section.includes(canonicalApp)),'required browser app section lacks canonical URL');
assert(appReferences[0].includes('Open '+canonicalApp+'.'),'web trial launch target');
assert(appReferences[1].includes('web at '+canonicalApp+' (United States first)'),'platform launch target');
assert(appReferences[2].includes('- Public trial: '+canonicalApp+'\n'),'preview launch target');
};
