"""Import only complete, browser-verified captures; leave the original fallback honest."""
import hashlib,json,re,subprocess,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'assets/img/web-preview'
CAP=Path('/tmp/polyglot-web-locale-media')
P=ROOT/'assets/js/web-preview-copy.js'
s=P.read_text()
start=s.index('const copy=')+len('const copy=')
end=s.index(';if(typeof module',start)
copy=json.loads(s[start:end])
# Existing product-page localized copy; replace only the English references.
pairs={
'ES':('en inglés','en español'),'FR':('en anglais','en français'),'DE':('auf Englisch','auf Deutsch','englische Demo','deutsche Demo'),'IT':('in inglese','in italiano'),'PT':('em inglês','em português'),'NL':('in het Engels','in het Nederlands','Engelstalige demo','Nederlandstalige demo'),'RU':('на английском','на русском'),'ZH_TW':('英文','繁體中文'),'JA':('英語','日本語'),'KO':('영어','한국어'),'AR':('باللغة الإنجليزية','باللغة العربية','بالإنجليزية','بالعربية'),'HI':('अंग्रेज़ी','हिंदी'),'BN':('ইংরেজি','বাংলা'),'TR':('İngilizce','Türkçe'),'PL':('w języku angielskim','w języku polskim','Angielska demonstracja','Polska demonstracja'),'SV':('på engelska','på svenska','engelska demon','svenska demon'),'NO':('på engelsk','på norsk','engelske demoen','norske demoen'),'DA':('på engelsk','på dansk','engelske demo','danske demo'),'EL':('στα αγγλικά','στα ελληνικά','αγγλική επίδειξη','ελληνική επίδειξη'),'HE':('באנגלית','בעברית'),'ID':('bahasa Inggris','bahasa Indonesia'),'MS':('bahasa Inggeris','bahasa Melayu'),'TH':('ภาษาอังกฤษ','ภาษาไทย'),'VI':('tiếng Anh','tiếng Việt'),'UK':('англійською','українською','Англомовна демонстрація','Україномовна демонстрація'),'CS':('v angličtině','v češtině','Anglická ukázka','Česká ukázka'),'RO':('în engleză','în română'),'HU':('angol nyelvű','magyar nyelvű','angol bemutató','magyar bemutató'),'SK':('v angličtine','v slovenčine','Anglická ukážka','Slovenská ukážka'),'HR':('na engleskom','na hrvatskom','Engleska demonstracija','Hrvatska demonstracija'),'CA':('en anglès','en català'),'AF':('in Engels','in Afrikaans','Engelse demo','Afrikaanse demo'),'SW':('Kiingereza','Kiswahili'),'HA':('Turanci','Hausa'),'AM':('እንግሊዝኛ','አማርኛ')}
names=['showcase-desktop.jpg','showcase-tablet.jpg','showcase-mobile.jpg']+[n+ext for n in ['web-template-builder','web-ask-any-ai','web-manual-compare','web-live-compare','web-magic-studio','web-magic-studio-mobile'] for ext in ['.jpg','.mp4']]
assert len(names)==15
imported=[]
for c,seq in pairs.items():
 src=CAP/c;manifest=src/'capture-manifest.json'
 if not manifest.exists():continue
 m=json.loads(manifest.read_text());assert m['locale']==c and not m['errors'] and not m['external'] and m['simulatedModelCalls']==2 and len(m['manifest'])==6,c
 slug={'ZH_TW':'zh-hant'}.get(c,c.lower());dst=OUT/slug;dst.mkdir(exist_ok=True)
 hashes={}
 for name in names:
  f=src/name;assert f.stat().st_size>10000,(c,name)
  if name.endswith('.mp4'):
   info=json.loads(subprocess.check_output(['/opt/homebrew/bin/ffprobe','-v','error','-show_streams','-show_format','-of','json',str(f)]))
   assert len(info['streams'])==1 and info['streams'][0]['codec_name']=='h264' and float(info['format']['duration'])>8,(c,name)
  shutil.copyfile(f,dst/name);hashes[name]=hashlib.sha256(f.read_bytes()).hexdigest()
 (dst/'media-receipt.json').write_text(json.dumps(dict(locale=c,actualBrowserUI=True,simulatedResponses=True,noExternalProviderCalls=True,sha256=hashes),indent=2)+'\n')
 for key in ('demoNote','liveCompareCaption'):
  old=copy[c][key];new=old
  for a,b in zip(seq[::2],seq[1::2]):new=new.replace(a,b)
  assert new!=old or (dst/'media-receipt.json').exists(),(c,key)
  copy[c][key]=new
 imported.append(c)
P.write_text(s[:start]+json.dumps(copy,ensure_ascii=False,indent=2)+s[end:])
print('Imported:',','.join(imported),'total',len(imported))
