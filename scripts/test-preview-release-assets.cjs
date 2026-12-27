'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const dir='assets/img/current-ui/',release=JSON.parse(fs.readFileSync(dir+'preview-release.json')),names=JSON.parse(fs.readFileSync(dir+'labels.json')),workflow=JSON.parse(fs.readFileSync(dir+'workflow-labels.json'));
const dims={mac:[1200,850],iphone:[390,844],ipad:[1024,768]},tabs=['askanyai','templates','magicstudio','howtouse','history'],steps=['demo-prompt','demo-providers','compare','demo-results'];
function check(filename,width,height){
 const b=fs.readFileSync(dir+filename);assert(b.length>1000,filename);assert.equal(b.toString('ascii',0,4),'RIFF',filename);assert.equal(b.toString('ascii',8,12),'WEBP',filename);
 let offset=12,actual;
 while(offset+8<b.length){const type=b.toString('ascii',offset,offset+4),n=b.readUInt32LE(offset+4),p=offset+8;
 if(type==='VP8 '){assert.equal(b.subarray(p+3,p+6).toString('hex'),'9d012a',filename);actual=[b.readUInt16LE(p+6)&16383,b.readUInt16LE(p+8)&16383];break;}
 if(type==='VP8X'){actual=[b.readUIntLE(p+4,3)+1,b.readUIntLE(p+7,3)+1];break;}
 if(type==='VP8L'){const bits=b.readUInt32LE(p+1);actual=[(bits&16383)+1,((bits>>>14)&16383)+1];break;}
 offset=p+n+(n%2);
 }assert.deepEqual(actual,[width,height],filename);
}
assert.equal(release.locales,38);let count=0;
for(const [d,[w,h]] of Object.entries(dims)){const codes=Object.keys(names[d]);assert.equal(codes.length,38);assert.deepEqual(codes.sort(),Object.keys(workflow[d]).sort());for(const l of codes){assert.equal(names[d][l].length,5);const r=workflow[d][l];assert.equal(r.labels.length,4);assert.equal(r.points.length,4);assert(r.title);for(const s of tabs.concat(steps)){check(d+'-'+l+'-'+s+'.webp',w,h);count++}if(d==='iphone'){check(d+'-'+l+'-hero.webp',430,932);count++;}}}
assert.equal(count,release.fullViewportImages+release.workflowImages);
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(release.duoPreserved.path)).digest('hex'),release.duoPreserved.sha256);
const html=fs.readFileSync('index.html','utf8');assert(html.includes('id="pg-legacy-site-demo" hidden inert aria-hidden="true"'));const cache=JSON.parse(fs.readFileSync('assets/js/demo-cache-versions.json','utf8'));for(const name of ['actual-site-demo.js','manual-compare-demo.js']){const intended=cache[name];assert.match(intended,/^\d{8}-[a-z0-9-]+$/);const urls=[...html.matchAll(/<script\b[^>]*\bsrc="(assets\/js\/[^"?]+)\?v=([^"]+)"[^>]*>/g)].filter(m=>m[1]==='assets/js/'+name);assert.equal(urls.length,1,name+' must have one versioned script load');assert.equal(urls[0][2],intended,name+' cache-bust contract');assert(fs.existsSync('assets/js/'+name));}assert(fs.existsSync('assets/img/standard-animation/manifest.json'));
console.log('PASS',count,'full-sized localized previews / workflows; original Duo artwork checksum preserved');
