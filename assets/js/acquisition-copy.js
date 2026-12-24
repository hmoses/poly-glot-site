/* Acquisition labels for the same 38 languages as the native app. */
(function(root){
'use strict';
const labels={
EN:["8 AIs. 38 Languages. One Workspace.","Download on the App Store","Three ways to use AI","App preview","Languages"],
ES:["8 IA. 38 idiomas. Un espacio de trabajo.","Descargar en App Store","Tres formas de usar la IA","Vista previa de la app","Idiomas"],
FR:["8 IA. 38 langues. Un espace de travail.","Télécharger sur l’App Store","Trois façons d’utiliser l’IA","Aperçu de l’application","Langues"],
DE:["8 KIs. 38 Sprachen. Ein Arbeitsbereich.","Im App Store laden","Drei Wege zur KI-Nutzung","App-Vorschau","Sprachen"],
IT:["8 IA. 38 lingue. Un’area di lavoro.","Scarica su App Store","Tre modi per usare l’IA","Anteprima dell’app","Lingue"],
PT:["8 IAs. 38 idiomas. Um espaço de trabalho.","Baixe na App Store","Três formas de usar IA","Prévia do app","Idiomas"],
NL:["8 AI’s. 38 talen. Eén werkruimte.","Download in de App Store","Drie manieren om AI te gebruiken","Appvoorbeeld","Talen"],
RU:["8 ИИ. 38 языков. Одно рабочее пространство.","Скачать в App Store","Три способа использования ИИ","Предпросмотр приложения","Языки"],
ZH:["8 个 AI。38 种语言。一个工作空间。","在 App Store 下载","三种 AI 使用方式","应用预览","语言"],
ZH_TW:["8 個 AI。38 種語言。一個工作空間。","在 App Store 下載","三種 AI 使用方式","App 預覽","語言"],
JA:["8つのAI。38言語。1つのワークスペース。","App Storeでダウンロード","AIを使う3つの方法","アプリのプレビュー","言語"],
KO:["8개의 AI. 38개 언어. 하나의 작업 공간.","App Store에서 다운로드","AI를 사용하는 세 가지 방법","앱 미리보기","언어"],
AR:["8 أدوات ذكاء اصطناعي. 38 لغة. مساحة عمل واحدة.","تنزيل من App Store","ثلاث طرق لاستخدام الذكاء الاصطناعي","معاينة التطبيق","اللغات"],
HI:["8 AI। 38 भाषाएँ। एक कार्यक्षेत्र।","App Store से डाउनलोड करें","AI इस्तेमाल करने के तीन तरीके","ऐप का पूर्वावलोकन","भाषाएँ"],
BN:["৮টি AI। ৩৮টি ভাষা। একটি কর্মক্ষেত্র।","App Store থেকে ডাউনলোড করুন","AI ব্যবহারের তিনটি উপায়","অ্যাপের পূর্বরূপ","ভাষা"],
TR:["8 yapay zekâ. 38 dil. Tek çalışma alanı.","App Store’dan indir","Yapay zekâyı kullanmanın üç yolu","Uygulama önizlemesi","Diller"],
PL:["8 AI. 38 języków. Jedna przestrzeń robocza.","Pobierz z App Store","Trzy sposoby korzystania z AI","Podgląd aplikacji","Języki"],
SV:["8 AI. 38 språk. En arbetsyta.","Hämta i App Store","Tre sätt att använda AI","Förhandsvisning av appen","Språk"],
NO:["8 KI-er. 38 språk. Ett arbeidsområde.","Last ned i App Store","Tre måter å bruke KI på","Forhåndsvisning av appen","Språk"],
DA:["8 AI’er. 38 sprog. Ét arbejdsområde.","Hent i App Store","Tre måder at bruge AI på","Forhåndsvisning af appen","Sprog"],
FI:["8 tekoälyä. 38 kieltä. Yksi työtila.","Lataa App Storesta","Kolme tapaa käyttää tekoälyä","Sovelluksen esikatselu","Kielet"],
EL:["8 εργαλεία AI. 38 γλώσσες. Ένας χώρος εργασίας.","Λήψη από το App Store","Τρεις τρόποι χρήσης AI","Προεπισκόπηση εφαρμογής","Γλώσσες"],
HE:["8 כלי AI. 38 שפות. סביבת עבודה אחת.","הורדה מה-App Store","שלוש דרכים להשתמש ב-AI","תצוגה מקדימה של האפליקציה","שפות"],
ID:["8 AI. 38 bahasa. Satu ruang kerja.","Unduh di App Store","Tiga cara menggunakan AI","Pratinjau aplikasi","Bahasa"],
MS:["8 AI. 38 bahasa. Satu ruang kerja.","Muat turun di App Store","Tiga cara menggunakan AI","Pratonton aplikasi","Bahasa"],
TH:["8 AI · 38 ภาษา · พื้นที่ทำงานเดียว","ดาวน์โหลดบน App Store","สามวิธีในการใช้ AI","ตัวอย่างแอป","ภาษา"],
VI:["8 AI. 38 ngôn ngữ. Một không gian làm việc.","Tải trên App Store","Ba cách sử dụng AI","Xem trước ứng dụng","Ngôn ngữ"],
UK:["8 ШІ. 38 мов. Один робочий простір.","Завантажити з App Store","Три способи використання ШІ","Попередній перегляд застосунку","Мови"],
CS:["8 AI. 38 jazyků. Jeden pracovní prostor.","Stáhnout z App Store","Tři způsoby využití AI","Náhled aplikace","Jazyky"],
RO:["8 AI. 38 de limbi. Un singur spațiu de lucru.","Descarcă din App Store","Trei moduri de a folosi AI","Previzualizare aplicație","Limbi"],
HU:["8 MI. 38 nyelv. Egy munkaterület.","Letöltés az App Store-ból","Az MI használatának három módja","Alkalmazás előnézete","Nyelvek"],
SK:["8 AI. 38 jazykov. Jeden pracovný priestor.","Stiahnuť z App Store","Tri spôsoby využitia AI","Ukážka aplikácie","Jazyky"],
HR:["8 AI. 38 jezika. Jedan radni prostor.","Preuzmi s App Storea","Tri načina korištenja AI-ja","Pregled aplikacije","Jezici"],
CA:["8 IA. 38 llengües. Un espai de treball.","Descarrega a l’App Store","Tres maneres d’utilitzar la IA","Previsualització de l’app","Idiomes"],
AF:["8 KI’s. 38 tale. Een werkruimte.","Laai af in die App Store","Drie maniere om KI te gebruik","Toepassingvoorskou","Tale"],
SW:["AI 8. Lugha 38. Nafasi moja ya kazi.","Pakua kwenye App Store","Njia tatu za kutumia AI","Onyesho la programu","Lugha"],
HA:["AI 8. Harsuna 38. Wurin aiki guda.","Sauke a App Store","Hanyoyi uku na amfani da AI","Duban manhaja","Harsuna"],
AM:["8 AI። 38 ቋንቋዎች። አንድ የሥራ ቦታ።","ከApp Store ያውርዱ","AI የሚጠቀሙባቸው ሦስት መንገዶች","የመተግበሪያ ቅድመ እይታ","ቋንቋዎች"]
};
if(typeof module!=='undefined'&&module.exports)module.exports=labels;
if(!root.document)return;
root.PGAcquisitionCopy=labels;
function render(){
 const code=String(root._pgI18n?.curLang?.()||document.documentElement.lang||'EN').toUpperCase().replace(/-/g,'_').replace('ZH_HANT','ZH_TW').replace('ZH_HANS','ZH');
 const l=labels[code]||labels.EN,rtl=['AR','HE'].includes(code);
 document.querySelectorAll('[data-pg-acquisition]').forEach(e=>{const v=l[Number(e.dataset.pgAcquisition)];if(v&&e.textContent!==v)e.textContent=v;e.dir=rtl?'rtl':'ltr';});
}
root.addEventListener('pg:languagechange',render);root.addEventListener('pageshow',render);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});else render();
})(typeof window!=='undefined'?window:globalThis);
