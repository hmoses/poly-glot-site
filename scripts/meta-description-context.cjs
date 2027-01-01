'use strict';
const assert=require('node:assert/strict');
const lang=c=>({ZH:'zh-Hans',ZH_TW:'zh-Hant',NO:'no'}[c]||c.toLowerCase());
const clean=s=>String(s).replace(/\s+/gu,' ').trim();
const length=s=>[...s].length;
function landing(code,story,compact){
 // Existing native feature sentence; locale-aware segmentation preserves
 // thousands separators, punctuation, and CJK sentence boundaries.
 const segmenter=new Intl.Segmenter(lang(code),{granularity:'sentence'});
 const first=clean([...segmenter.segment(story[5])][0].segment);
 assert(first&&first.includes('Pro'),code+' native Pro feature context');
 const text=clean(story[0]+' '+first+' '+compact[1]);
 // Keep whole localized clauses rather than truncate arbitrary characters.
 return length(text)<=210?text:clean(first+' '+compact[1]);
}
function web(code,v){
 const text=clean(v.title+' — '+v.intro+' '+v.status+' · '+v.region);
 // CJK can convey the same information in fewer characters. Where concise,
 // add the existing explicit platform compatibility statement.
 return length(text)<100?clean(text+' '+v.noApple):text;
}
module.exports={landing,web,length};
