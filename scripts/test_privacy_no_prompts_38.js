// Smoke-test the published privacy statement in every supported UI locale.
// Deliberately self-contained: no browser runtime or network required.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("privacy.html", "utf8");
const script = fs.readFileSync("assets/js/privacy-analytics-locales.js", "utf8");
const sentence = "It does not transmit prompt text or AI responses.";
assert.ok(html.includes('<p id="pgAnalyticsPolicyNoPrompts">' + sentence + "</p>"),
  "Missing clear English privacy disclosure");
assert.ok(html.includes("id=\"pgAnalyticsPolicy\" data-no-translate"),
  "Existing localizer must not overwrite curated privacy translations");
assert.ok(html.includes("privacy-analytics-locales.js?v=20270101-pseudonymous"),
  "Privacy page must invalidate the previous locale script cache");
const semantic={"ES": ["estadísticas anónimas", "estadísticas de uso seudonimizadas"], "FR": ["statistiques anonymes", "statistiques d’utilisation pseudonymisées"], "DE": ["anonyme Statistiken", "pseudonymisierte Nutzungsstatistiken"], "IT": ["statistiche anonime", "statistiche di utilizzo pseudonimizzate"], "PT": ["estatísticas anônimas", "estatísticas de uso pseudonimizadas"], "NL": ["anonieme statistieken", "gepseudonimiseerde gebruiksstatistieken"], "RU": ["анонимную аналитику", "псевдонимизированную аналитику использования"], "ZH": ["匿名分析", "假名化使用分析"], "ZH_TW": ["匿名分析", "假名化使用分析"], "JA": ["匿名分析", "仮名化された利用分析"], "KO": ["익명 분석", "가명 처리된 이용 분석"], "AR": ["التحليلات المجهولة", "تحليلات الاستخدام ذات المعرّفات المستعارة"], "HI": ["गुमनाम विश्लेषण", "छद्मनामित उपयोग विश्लेषण"], "BN": ["বেনামী বিশ্লেষণ", "ছদ্মনামযুক্ত ব্যবহার বিশ্লেষণ"], "TR": ["anonim analitiği", "takma kimlikli kullanım analitiğini"], "PL": ["anonimowych statystyk", "pseudonimizowanych statystyk użytkowania"], "SV": ["anonym statistik", "pseudonymiserad användningsstatistik"], "NO": ["anonym statistikk", "pseudonymisert bruksstatistikk"], "DA": ["anonym statistik", "pseudonymiseret brugsstatistik"], "FI": ["nimettömät tilastot", "pseudonymisoidut käyttötilastot"], "EL": ["ανώνυμα αναλυτικά στοιχεία", "ψευδωνυμοποιημένα αναλυτικά στοιχεία χρήσης"], "HE": ["ניתוח אנונימי", "ניתוח שימוש עם מזהים בדויים"], "ID": ["analitik anonim", "analitik penggunaan berpseudonim"], "MS": ["analitik tanpa nama", "analitik penggunaan berpseudonim"], "TH": ["การวิเคราะห์แบบไม่ระบุตัวตน", "การวิเคราะห์การใช้งานด้วยตัวระบุแทนตัวตน"], "VI": ["phân tích ẩn danh", "phân tích sử dụng được mã hóa định danh bằng bí danh"], "UK": ["анонімну аналітику", "псевдонімізовану аналітику використання"], "CS": ["anonymní analytiku", "pseudonymizovanou analytiku používání"], "RO": ["analiza anonimă", "analiza pseudonimizată a utilizării"], "HU": ["névtelen elemzést", "álnevesített használati elemzést"], "SK": ["anonymnú analytiku", "pseudonymizovanú analytiku používania"], "HR": ["anonimnu analitiku", "pseudonimiziranu analitiku korištenja"], "CA": ["analítica anònima", "analítica d’ús pseudonimitzada"], "AF": ["anonieme ontleding", "gepseudonimiseerde gebruiksontleding"], "SW": ["uchanganuzi usiotambulisha mtu", "uchanganuzi wa matumizi unaotumia vitambulishi mbadala"], "HA": ["nazari ba tare da bayyana suna ba", "nazarin amfani da ke amfani da madadin lambobin shaida"], "AM": ["ስም-አልባ ትንታኔን", "በተተኪ መለያዎች የሚጠቀም የአጠቃቀም ትንታኔን"]};
const expected = ["EN","ES","FR","DE","IT","PT","NL","RU","ZH","ZH_TW",
  "JA","KO","AR","HI","BN","TR","PL","SV","NO","DA","FI","EL","HE",
  "ID","MS","TH","VI","UK","CS","RO","HU","SK","HR","CA","AF","SW","HA","AM"];
for (const code of expected) {
  const nodes = new Map([
    ["pgAnalyticsPolicyHeading",{textContent:"Optional in-app analytics"}],
    ["pgAnalyticsPolicyBody",{textContent:"If you enable anonymous analytics"}],
    ["pgAnalyticsPolicyNoPrompts",{textContent:sentence}],
    ["pgAnalyticsPolicy",{dir:"ltr"}],
  ]);
  const document = {
    readyState:"complete",
    getElementById:(id)=>nodes.get(id)||null,
    addEventListener:()=>{},
  };
  const window = {
    _pgI18n:{curLang:()=>code},
    addEventListener:()=>{},
  };
  vm.runInNewContext(script,{window,document}, {timeout:3000});
  const body=nodes.get("pgAnalyticsPolicyBody").textContent;
  if(code!=="EN"){assert(body.includes(semantic[code][1]),code+" pseudonymous terminology");assert(!body.includes(semantic[code][0]),code+" must not promise anonymous data");}
  else assert(body.includes("pseudonymous usage data"));
  assert(body.includes("PostHog")&&body.includes("IP")&&body.includes("MCP"),code+" transit and separate logs retained");
  const words = nodes.get("pgAnalyticsPolicyNoPrompts").textContent;
  assert.ok(typeof words==="string"&&words.length>12, code+" translation missing");
  if(code!=="EN")assert.notEqual(words,sentence,code+" English fallback");
  else assert.equal(words,sentence);
  assert.equal(nodes.get("pgAnalyticsPolicy").dir,
    ["AR","HE"].includes(code)?"rtl":"ltr");
  assert.equal(window._pgAnalyticsPolicyLocale.languages.length,38,
    "Expected precisely 38 locale entries");
}
console.log("PASS: standalone prompt/privacy disclosure localized for all 38 languages");

// The native Photo-to-AI privacy addendum must never reintroduce the
// historical coming-soon state while localizing an available feature.
const photo=fs.readFileSync("assets/js/photo-to-ai-locales.js","utf8"),photoPolicy=fs.readFileSync("assets/js/photo-ocr-policy-locales.js","utf8");
for(const code of expected){
 const nodes=new Map(["pgPhotoPrivacyHeading","pgPhotoPrivacyOCR","pgPhotoPrivacyTransfer","pgPhotoPrivacyTrial","pgPhotoPrivacyPolicy"].map(k=>[k,{textContent:"",setAttribute(k,v){this[k]=v;}}]));
 const window={_pgI18n:{curLang:()=>code},addEventListener(){}},document={readyState:"complete",getElementById:id=>nodes.get(id)||null,addEventListener(){}};
 const context=vm.createContext({window,document});
 vm.runInContext(photo,context);
 vm.runInContext(photoPolicy,context);
 const row=window.PGPhotoAILocales[code];
 assert.equal(nodes.get("pgPhotoPrivacyHeading").textContent,"📷 "+row.feature+" · Mac · iPhone · iPad",code+" current native availability");
 assert.equal(nodes.get("pgPhotoPrivacyTrial").textContent,row.locked,code+" existing native Pro gate");
 assert.equal(nodes.get("pgPhotoPrivacyOCR").textContent,row.ocrMeaning);
 assert.equal(nodes.get("pgPhotoPrivacyPolicy").dir,["AR","HE"].includes(code)?"rtl":"ltr");
}
console.log("PASS: native Photo-to-AI privacy availability and Pro gating in all 38 locales");
