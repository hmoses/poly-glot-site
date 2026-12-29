/** Single source for all 17 MCP tool-card descriptions.
 * Seven original descriptions reuse i18n.js. Eight additional descriptions reuse
 * the existing complete 37-translation MCP catalog. Tool IDs stay untranslated.
 * DOM selectors survive the copy-button wrapper used by code-copy.js.
 */
(function(w,d){'use strict';
var TOOLS=['search_templates','get_template','build_prompt','prepare_compare','get_language_options','get_subscription_status','open_workspace','transcribe_audio','detect_language','translate_text','localize_text','get_custom_model_capabilities','validate_custom_model','run_custom_model','prepare_custom_compare','prepare_work','review_work'];
var EN=[
'Search 2,000+ templates','View template details','Fill & generate prompts','Compare across 2–8 AIs',
'38 supported languages','Check your plan','Launch full workspace',
'Transcribe audio for Poly-Glot workflows','Detect text language and map it to a supported language',
'Translate text while preserving meaning and formatting',
'Localize text for a target language, locale, audience, and tone',
'Show Bring Your Own Model capabilities and requirements',
'Validate a developer-supplied custom model endpoint',
'Run a Poly-Glot prompt against a custom model endpoint',
'Prepare Compare Mode with built-in AI providers and custom models','Prepare a document or code task for the host AI.','Review an editable draft and export text or Markdown.'
];
var TITLES={"EN":"17 Tools Available","ES":"17 herramientas disponibles","FR":"17 outils disponibles","DE":"17 Tools verfügbar","IT":"17 strumenti disponibili","PT":"17 ferramentas disponíveis","NL":"17 beschikbare tools","RU":"17 доступных инструментов","ZH":"17 项可用工具","ZH_TW":"17 個可用工具","JA":"利用可能なツール 17 個","KO":"사용 가능한 도구 17개","AR":"17 أداة متاحة","HI":"17 उपकरण उपलब्ध","BN":"১৭টি টুল উপলব্ধ","TR":"17 araç mevcut","PL":"17 dostępnych narzędzi","SV":"17 tillgängliga verktyg","NO":"17 tilgjengelige verktøy","DA":"17 tilgængelige værktøjer","FI":"17 työkalua käytettävissä","EL":"17 διαθέσιμα εργαλεία","HE":"17 כלים זמינים","ID":"17 alat tersedia","MS":"17 alat tersedia","TH":"เครื่องมือที่มีให้ใช้ 17 รายการ","VI":"17 công cụ có sẵn","UK":"Доступно 17 інструментів","CS":"17 dostupných nástrojů","RO":"17 instrumente disponibile","HU":"17 elérhető eszköz","SK":"17 dostupných nástrojov","HR":"17 dostupnih alata","CA":"17 eines disponibles","AF":"17 beskikbare nutsmiddels","SW":"Zana 17 zinapatikana","HA":"Akwai kayan aiki 17","AM":"17 መሣሪያዎች ይገኛሉ"};
var OPEN_LISTING={"EN":"Open listing →","ES":"Abrir ficha →","FR":"Ouvrir la fiche →","DE":"Eintrag öffnen →","IT":"Apri la scheda →","PT":"Abrir lista →","NL":"Vermelding openen →","RU":"Открыть запись →","ZH":"打开条目 →","ZH_TW":"開啟目錄條目 →","JA":"掲載ページを開く →","KO":"등록 페이지 열기 →","AR":"فتح القائمة ←","HI":"लिस्टिंग खोलें →","BN":"তালিকা খুলুন →","TR":"Listeyi aç →","PL":"Otwórz wpis →","SV":"Öppna listning →","NO":"Åpne oppføring →","DA":"Åbn opslag →","FI":"Avaa listaus →","EL":"Άνοιγμα καταχώρισης →","HE":"פתיחת רישום ←","ID":"Buka daftar →","MS":"Buka senarai →","TH":"เปิดรายการ →","VI":"Mở danh sách →","UK":"Відкрити запис →","CS":"Otevřít záznam →","RO":"Deschide lista →","HU":"Bejegyzés megnyitása →","SK":"Otvoriť záznam →","HR":"Otvori popis →","CA":"Obre la fitxa →","AF":"Maak lys oop →","SW":"Fungua orodha →","HA":"Buɗe jerin →","AM":"ዝርዝሩን ክፈት →"};
var cards=[],root=null,scheduled=false,observer=null;
function locale(){
 var i=w._pgI18n,raw=i&&typeof i.curLang==='function'?i.curLang():localStorage.getItem('pgLang')||'EN';
 return String(raw||'EN').toUpperCase().replace(/-/g,'_');
}
function lookup(code,index){
 if(index>=15)return w.PGWorkModeDocs?.copy?.[code]?.[index-10]||EN[index];
 if(code==='EN')return EN[index];
 var dict=w._pgI18n&&w._pgI18n.dictionary||{},table=dict[code]||dict[code.replace('_','-')]||{};
 if(index<7){
  var value=table['mcpT'+(index+1)+'d'];
  if(!value)return EN[index];
  // An obsolete translation still says 2–9 providers; the contract supports 2–8.
  return index===3?value.replace(/9/g,'8'):value;
 }
 var expanded=w._pgMcpToolCopy||{},list=expanded[code]||expanded[code.replace('_','-')];
 return list&&list[index-7]||EN[index];
}
function init(){
 root=d.getElementById('pg-mcp-tools');if(!root)return;
 cards=TOOLS.map(function(name){
  var code=Array.from(root.querySelectorAll('.pg-mcp-motion-card code')).find(function(el){return el.textContent.trim()===name;});
  return code&&code.closest('.pg-mcp-motion-card');
 });
 if(cards.some(function(card){return !card;}))w.console&&console.warn('Poly-Glot: not all 17 MCP tool cards were found');
 if('MutationObserver' in w){
  observer=new MutationObserver(function(){schedule();});
  observer.observe(root,{subtree:true,childList:true,characterData:true});
 }
 apply();
}
function apply(){
 scheduled=false;
 if(!root)return;
 var code=locale(),rtl=code==='AR'||code==='HE';
 cards.forEach(function(card,index){
  if(!card)return;
  var p=card.querySelector('p');if(!p)return;
  var value=lookup(code,index);
  if(p.textContent!==value)p.textContent=value;
  if(rtl)p.setAttribute('dir','auto');else p.removeAttribute('dir');
 });
 var header=d.getElementById('pg-mcp-tools-summary'),title=header&&header.querySelector('.pg-mcp-tools-toggle-title');
 var dictionary=w._pgI18n&&w._pgI18n.dictionary||{};
 var table=dictionary[code]||dictionary[code.replace('_','-')]||{};
 var label=TITLES[code]||'17 Tools Available';
 if(title&&title.textContent!==label)title.textContent=label;
 // Directory listing descriptions and CTAs use the same supported interface locales.
 var listing=d.getElementById('mcp-listings');
 if(listing){
   listing.querySelectorAll('[data-i18n]').forEach(function(el){
     var key=el.getAttribute('data-i18n');
     var value=key==='mcpOpenL'?OPEN_LISTING[code]:(table[key]||null);
     if(value&&el.children.length===0&&el.textContent!==value)el.textContent=value;
   });
 }
 root.setAttribute('dir',rtl?'rtl':'ltr');
}
function schedule(){
 if(scheduled)return;
 scheduled=true;
 if(w.requestAnimationFrame)w.requestAnimationFrame(apply);else setTimeout(apply,0);
}
w.addEventListener('pg:languagechange',function(){schedule();setTimeout(schedule,180);});
w.addEventListener('pageshow',schedule);
w._pgMcpToolsLocale={apply:apply,count:function(){return cards.filter(Boolean).length;},tools:TOOLS};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);
