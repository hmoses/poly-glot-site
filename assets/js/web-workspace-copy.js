(function(root){'use strict';
const labels={
  "EN": [
    "Poly-Glot in your browser",
    "Use AI templates and compare responses in your browser.",
    "Coming soon",
    "Open web workspace",
    "No Apple device required.",
    "$9.99/month or $79.99/year (USD)",
    "3-day free trial for eligible new subscribers. Stripe securely manages web subscriptions and confirms the price, trial and renewal terms at checkout.",
    "Web and native Apple app subscriptions are separate."
  ],
  "ES": [
    "Poly-Glot en tu navegador",
    "Usa plantillas de IA y compara respuestas en tu navegador.",
    "Próximamente",
    "Abrir espacio web",
    "No necesitas un dispositivo Apple.",
    "9,99 USD/mes o 79,99 USD/año",
    "Prueba gratuita de 3 días para nuevos suscriptores elegibles. Stripe gestiona de forma segura las suscripciones web y confirma el precio, la prueba y la renovación al pagar.",
    "Las suscripciones web y de la app nativa de Apple son independientes."
  ],
  "FR": [
    "Poly-Glot dans votre navigateur",
    "Utilisez les modèles IA et comparez les réponses dans votre navigateur.",
    "Bientôt disponible",
    "Ouvrir l’espace web",
    "Aucun appareil Apple nécessaire.",
    "9,99 USD/mois ou 79,99 USD/an",
    "Essai gratuit de 3 jours pour les nouveaux abonnés éligibles. Stripe gère les abonnements web de façon sécurisée et confirme le prix, l’essai et le renouvellement au paiement.",
    "Les abonnements web et de l’app native Apple sont distincts."
  ],
  "DE": [
    "Poly-Glot im Browser",
    "Nutzen Sie KI-Vorlagen und vergleichen Sie Antworten im Browser.",
    "Demnächst verfügbar",
    "Web-Arbeitsbereich öffnen",
    "Kein Apple-Gerät erforderlich.",
    "9,99 USD/Monat oder 79,99 USD/Jahr",
    "3 Tage kostenlos testen für berechtigte neue Abonnenten. Stripe verwaltet Web-Abos sicher und bestätigt Preis, Testphase und Verlängerungsbedingungen beim Bezahlen.",
    "Web-Abo und natives Apple-App-Abo sind getrennt."
  ],
  "IT": [
    "Poly-Glot nel browser",
    "Usa i modelli IA e confronta le risposte nel browser.",
    "Prossimamente",
    "Apri area web",
    "Non serve un dispositivo Apple.",
    "9,99 USD/mese o 79,99 USD/anno",
    "Prova gratuita di 3 giorni per i nuovi abbonati idonei. Stripe gestisce in sicurezza gli abbonamenti web e conferma prezzo, prova e rinnovo al pagamento.",
    "Gli abbonamenti web e all’app nativa Apple sono distinti."
  ],
  "PT": [
    "Poly-Glot no navegador",
    "Use modelos de IA e compare respostas no navegador.",
    "Em breve",
    "Abrir espaço web",
    "Não é necessário um dispositivo Apple.",
    "US$ 9,99/mês ou US$ 79,99/ano",
    "Teste gratuito de 3 dias para novos assinantes elegíveis. A Stripe gerencia assinaturas web com segurança e confirma preço, teste e renovação no pagamento.",
    "As assinaturas web e do app nativo Apple são separadas."
  ],
  "NL": [
    "Poly-Glot in je browser",
    "Gebruik AI-sjablonen en vergelijk antwoorden in je browser.",
    "Binnenkort",
    "Webwerkruimte openen",
    "Geen Apple-apparaat nodig.",
    "9,99 USD/maand of 79,99 USD/jaar",
    "3 dagen gratis proberen voor in aanmerking komende nieuwe abonnees. Stripe beheert webabonnementen veilig en bevestigt prijs, proefperiode en verlenging bij het afrekenen.",
    "Webabonnementen en abonnementen op de native Apple-app staan los van elkaar."
  ],
  "RU": [
    "Poly-Glot в браузере",
    "Используйте ИИ-шаблоны и сравнивайте ответы в браузере.",
    "Скоро",
    "Открыть веб-версию",
    "Устройство Apple не требуется.",
    "9,99 USD/мес. или 79,99 USD/год",
    "3 дня бесплатно для новых подписчиков, которым доступно пробное предложение. Stripe безопасно управляет веб-подписками и подтверждает цену, пробный период и продление при оплате.",
    "Веб-подписка и подписка на приложение Apple оформляются отдельно."
  ],
  "ZH": [
    "在浏览器中使用 Poly-Glot",
    "在浏览器中使用 AI 模板并比较回复。",
    "即将推出",
    "打开网页版工作空间",
    "无需 Apple 设备。",
    "每月 9.99 美元或每年 79.99 美元",
    "符合条件的新订阅用户可免费试用 3 天。Stripe 安全管理网页订阅，并在结账时确认价格、试用及续订条款。",
    "网页版与 Apple 原生应用的订阅相互独立。"
  ],
  "ZH_TW": [
    "在瀏覽器中使用 Poly-Glot",
    "在瀏覽器中使用 AI 範本並比較回覆。",
    "即將推出",
    "開啟網頁版工作空間",
    "無需 Apple 裝置。",
    "每月 9.99 美元或每年 79.99 美元",
    "符合資格的新訂閱者可免費試用 3 天。Stripe 安全管理網頁訂閱，並於結帳時確認價格、試用及續訂條款。",
    "網頁版與 Apple 原生應用程式的訂閱彼此獨立。"
  ],
  "JA": [
    "ブラウザで Poly-Glot",
    "ブラウザで AI テンプレートを使い、回答を比較できます。",
    "近日公開",
    "ウェブ版を開く",
    "Apple デバイスは不要です。",
    "月額 9.99 米ドルまたは年額 79.99 米ドル",
    "対象となる新規契約者は3日間無料で試せます。Stripe がウェブ版の契約を安全に管理し、決済時に価格・試用・更新条件を確認できます。",
    "ウェブ版と Apple ネイティブアプリの契約は別です。"
  ],
  "KO": [
    "브라우저에서 Poly-Glot",
    "브라우저에서 AI 템플릿을 사용하고 응답을 비교하세요.",
    "출시 예정",
    "웹 작업 공간 열기",
    "Apple 기기가 필요하지 않습니다.",
    "월 9.99달러 또는 연 79.99달러 (USD)",
    "자격이 있는 신규 구독자는 3일간 무료로 체험할 수 있습니다. Stripe가 웹 구독을 안전하게 관리하며 결제 시 가격, 체험 및 갱신 조건을 확인합니다.",
    "웹 구독과 Apple 네이티브 앱 구독은 별개입니다."
  ],
  "AR": [
    "Poly-Glot في متصفحك",
    "استخدم قوالب الذكاء الاصطناعي وقارن الإجابات في متصفحك.",
    "قريبًا",
    "افتح مساحة العمل على الويب",
    "لا حاجة إلى جهاز Apple.",
    "9.99 دولار أمريكي شهريًا أو 79.99 دولارًا سنويًا",
    "تجربة مجانية لمدة 3 أيام للمشتركين الجدد المؤهلين. تدير Stripe اشتراكات الويب بأمان وتؤكد السعر وشروط التجربة والتجديد عند الدفع.",
    "اشتراكات الويب وتطبيق Apple الأصلي منفصلة."
  ],
  "HI": [
    "अपने ब्राउज़र में Poly-Glot",
    "अपने ब्राउज़र में AI टेम्पलेट इस्तेमाल करें और उत्तरों की तुलना करें।",
    "जल्द आ रहा है",
    "वेब वर्कस्पेस खोलें",
    "Apple डिवाइस की आवश्यकता नहीं है।",
    "9.99 USD/माह या 79.99 USD/वर्ष",
    "पात्र नए ग्राहकों के लिए 3 दिन का निःशुल्क परीक्षण। Stripe वेब सदस्यता को सुरक्षित रूप से प्रबंधित करता है और भुगतान पर मूल्य, परीक्षण और नवीनीकरण की शर्तें बताता है।",
    "वेब और मूल Apple ऐप की सदस्यताएँ अलग हैं।"
  ],
  "BN": [
    "আপনার ব্রাউজারে Poly-Glot",
    "ব্রাউজারে AI টেমপ্লেট ব্যবহার করুন এবং উত্তর তুলনা করুন।",
    "শীঘ্রই আসছে",
    "ওয়েব ওয়ার্কস্পেস খুলুন",
    "Apple ডিভাইসের প্রয়োজন নেই।",
    "9.99 USD/মাস বা 79.99 USD/বছর",
    "যোগ্য নতুন গ্রাহকদের জন্য ৩ দিনের বিনামূল্যের ট্রায়াল। Stripe নিরাপদে ওয়েব সাবস্ক্রিপশন পরিচালনা করে এবং পেমেন্টের সময় মূল্য, ট্রায়াল ও নবায়নের শর্ত নিশ্চিত করে।",
    "ওয়েব ও নেটিভ Apple অ্যাপের সাবস্ক্রিপশন আলাদা।"
  ],
  "TR": [
    "Tarayıcınızda Poly-Glot",
    "Tarayıcınızda yapay zekâ şablonlarını kullanın ve yanıtları karşılaştırın.",
    "Çok yakında",
    "Web çalışma alanını aç",
    "Apple cihazı gerekmez.",
    "Aylık 9,99 USD veya yıllık 79,99 USD",
    "Uygun yeni aboneler için 3 günlük ücretsiz deneme. Stripe web aboneliklerini güvenle yönetir ve ödeme sırasında fiyatı, deneme ve yenileme koşullarını doğrular.",
    "Web ve yerel Apple uygulaması abonelikleri ayrıdır."
  ],
  "PL": [
    "Poly-Glot w przeglądarce",
    "Korzystaj z szablonów AI i porównuj odpowiedzi w przeglądarce.",
    "Wkrótce",
    "Otwórz przestrzeń webową",
    "Urządzenie Apple nie jest potrzebne.",
    "9,99 USD/mies. lub 79,99 USD/rok",
    "3 dni bezpłatnego okresu próbnego dla uprawnionych nowych subskrybentów. Stripe bezpiecznie obsługuje subskrypcje webowe i potwierdza cenę, okres próbny i odnowienie przy płatności.",
    "Subskrypcje webowe i natywnej aplikacji Apple są oddzielne."
  ],
  "SV": [
    "Poly-Glot i webbläsaren",
    "Använd AI-mallar och jämför svar i webbläsaren.",
    "Kommer snart",
    "Öppna webbarbetsytan",
    "Ingen Apple-enhet behövs.",
    "9,99 USD/månad eller 79,99 USD/år",
    "3 dagars kostnadsfri provperiod för berättigade nya prenumeranter. Stripe hanterar webbprenumerationer säkert och bekräftar pris, provperiod och förnyelse vid betalning.",
    "Webbprenumerationen och den inbyggda Apple-appens prenumeration är separata."
  ],
  "NO": [
    "Poly-Glot i nettleseren",
    "Bruk KI-maler og sammenlign svar i nettleseren.",
    "Kommer snart",
    "Åpne nettarbeidsområdet",
    "Ingen Apple-enhet er nødvendig.",
    "9,99 USD/måned eller 79,99 USD/år",
    "3 dagers gratis prøveperiode for kvalifiserte nye abonnenter. Stripe håndterer nettabonnementer sikkert og bekrefter pris, prøveperiode og fornyelse ved betaling.",
    "Nettabonnementet og abonnementet på Apple-appen er separate."
  ],
  "DA": [
    "Poly-Glot i browseren",
    "Brug AI-skabeloner, og sammenlign svar i browseren.",
    "Kommer snart",
    "Åbn webarbejdsområdet",
    "Ingen Apple-enhed påkrævet.",
    "9,99 USD/måned eller 79,99 USD/år",
    "3 dages gratis prøveperiode for kvalificerede nye abonnenter. Stripe håndterer webabonnementer sikkert og bekræfter pris, prøveperiode og fornyelse ved betaling.",
    "Webabonnementer og abonnementer på Apple-appen er separate."
  ],
  "FI": [
    "Poly-Glot selaimessasi",
    "Käytä tekoälymalleja ja vertaile vastauksia selaimessasi.",
    "Tulossa pian",
    "Avaa verkkotyötila",
    "Apple-laitetta ei tarvita.",
    "9,99 USD/kk tai 79,99 USD/vuosi",
    "3 päivän maksuton kokeilu siihen oikeutetuille uusille tilaajille. Stripe hallinnoi verkkotilauksia turvallisesti ja vahvistaa hinnan, kokeilun ja uusimisehdot kassalla.",
    "Verkkotilaus ja Apple-natiivisovelluksen tilaus ovat erillisiä."
  ],
  "EL": [
    "Poly-Glot στο πρόγραμμα περιήγησης",
    "Χρησιμοποιήστε πρότυπα AI και συγκρίνετε απαντήσεις στο πρόγραμμα περιήγησης.",
    "Σύντομα",
    "Άνοιγμα διαδικτυακού χώρου",
    "Δεν απαιτείται συσκευή Apple.",
    "9,99 USD/μήνα ή 79,99 USD/έτος",
    "Δωρεάν δοκιμή 3 ημερών για δικαιούχους νέους συνδρομητές. Η Stripe διαχειρίζεται με ασφάλεια τις διαδικτυακές συνδρομές και επιβεβαιώνει τιμή, δοκιμή και ανανέωση κατά την πληρωμή.",
    "Οι συνδρομές web και της εγγενούς εφαρμογής Apple είναι ξεχωριστές."
  ],
  "HE": [
    "Poly-Glot בדפדפן שלך",
    "השתמש בתבניות AI והשווה תשובות בדפדפן.",
    "בקרוב",
    "פתח סביבת עבודה באינטרנט",
    "אין צורך במכשיר Apple.",
    "9.99 דולר לחודש או 79.99 דולר לשנה (USD)",
    "ניסיון חינם של 3 ימים למנויים חדשים זכאים. Stripe מנהלת בבטחה את מנויי האינטרנט ומאשרת את המחיר, הניסיון ותנאי החידוש בתשלום.",
    "מנוי האינטרנט ומנוי אפליקציית Apple המקורית נפרדים."
  ],
  "ID": [
    "Poly-Glot di browser Anda",
    "Gunakan templat AI dan bandingkan jawaban di browser Anda.",
    "Segera hadir",
    "Buka ruang kerja web",
    "Tidak memerlukan perangkat Apple.",
    "9,99 USD/bulan atau 79,99 USD/tahun",
    "Uji coba gratis 3 hari untuk pelanggan baru yang memenuhi syarat. Stripe mengelola langganan web dengan aman serta mengonfirmasi harga, uji coba dan perpanjangan saat pembayaran.",
    "Langganan web dan aplikasi native Apple terpisah."
  ],
  "MS": [
    "Poly-Glot dalam pelayar anda",
    "Gunakan templat AI dan bandingkan respons dalam pelayar anda.",
    "Akan datang",
    "Buka ruang kerja web",
    "Peranti Apple tidak diperlukan.",
    "9.99 USD/bulan atau 79.99 USD/tahun",
    "Percubaan percuma 3 hari untuk pelanggan baharu yang layak. Stripe mengurus langganan web dengan selamat dan mengesahkan harga, percubaan dan pembaharuan semasa pembayaran.",
    "Langganan web dan aplikasi asli Apple adalah berasingan."
  ],
  "TH": [
    "Poly-Glot ในเบราว์เซอร์ของคุณ",
    "ใช้เทมเพลต AI และเปรียบเทียบคำตอบในเบราว์เซอร์ของคุณ",
    "เร็ว ๆ นี้",
    "เปิดพื้นที่ทำงานบนเว็บ",
    "ไม่จำเป็นต้องมีอุปกรณ์ Apple",
    "9.99 USD/เดือน หรือ 79.99 USD/ปี",
    "ทดลองใช้ฟรี 3 วันสำหรับสมาชิกใหม่ที่มีสิทธิ์ Stripe จัดการการสมัครสมาชิกเว็บอย่างปลอดภัยและยืนยันราคา การทดลองใช้ และเงื่อนไขต่ออายุเมื่อชำระเงิน",
    "การสมัครสมาชิกเว็บและแอป Apple แบบเนทีฟแยกจากกัน"
  ],
  "VI": [
    "Poly-Glot trong trình duyệt",
    "Dùng mẫu AI và so sánh câu trả lời trong trình duyệt.",
    "Sắp ra mắt",
    "Mở không gian làm việc web",
    "Không cần thiết bị Apple.",
    "9,99 USD/tháng hoặc 79,99 USD/năm",
    "Dùng thử miễn phí 3 ngày cho người đăng ký mới đủ điều kiện. Stripe quản lý gói web an toàn và xác nhận giá, thời gian dùng thử và điều khoản gia hạn khi thanh toán.",
    "Gói web và gói ứng dụng Apple gốc là riêng biệt."
  ],
  "UK": [
    "Poly-Glot у браузері",
    "Використовуйте шаблони ШІ та порівнюйте відповіді у браузері.",
    "Незабаром",
    "Відкрити вебпростір",
    "Пристрій Apple не потрібен.",
    "9,99 USD/міс. або 79,99 USD/рік",
    "3 дні безкоштовно для нових передплатників, які відповідають умовам. Stripe безпечно керує вебпідписками та підтверджує ціну, пробний період і поновлення під час оплати.",
    "Вебпідписка та підписка на нативний застосунок Apple є окремими."
  ],
  "CS": [
    "Poly-Glot v prohlížeči",
    "Používejte šablony AI a porovnávejte odpovědi v prohlížeči.",
    "Již brzy",
    "Otevřít webový prostor",
    "Zařízení Apple není potřeba.",
    "9,99 USD/měsíc nebo 79,99 USD/rok",
    "3denní zkušební období zdarma pro oprávněné nové předplatitele. Stripe bezpečně spravuje webové předplatné a při platbě potvrdí cenu, zkušební období a obnovení.",
    "Webové předplatné a předplatné nativní aplikace Apple jsou oddělené."
  ],
  "RO": [
    "Poly-Glot în browser",
    "Folosește șabloane AI și compară răspunsuri în browser.",
    "În curând",
    "Deschide spațiul web",
    "Nu ai nevoie de un dispozitiv Apple.",
    "9,99 USD/lună sau 79,99 USD/an",
    "Perioadă de probă gratuită de 3 zile pentru noii abonați eligibili. Stripe gestionează în siguranță abonamentele web și confirmă prețul, proba și reînnoirea la plată.",
    "Abonamentul web și abonamentul aplicației native Apple sunt separate."
  ],
  "HU": [
    "Poly-Glot a böngészőben",
    "Használj AI-sablonokat és hasonlítsd össze a válaszokat a böngészőben.",
    "Hamarosan",
    "Webes munkaterület megnyitása",
    "Nincs szükség Apple-eszközre.",
    "9,99 USD/hó vagy 79,99 USD/év",
    "3 napos ingyenes próba a jogosult új előfizetőknek. A Stripe biztonságosan kezeli a webes előfizetéseket, és fizetéskor megerősíti az árat, a próbát és a megújítást.",
    "A webes és a natív Apple-alkalmazás előfizetése különálló."
  ],
  "SK": [
    "Poly-Glot v prehliadači",
    "Používajte šablóny AI a porovnávajte odpovede v prehliadači.",
    "Už čoskoro",
    "Otvoriť webový priestor",
    "Zariadenie Apple nie je potrebné.",
    "9,99 USD/mesiac alebo 79,99 USD/rok",
    "3-dňové bezplatné skúšobné obdobie pre oprávnených nových predplatiteľov. Stripe bezpečne spravuje webové predplatné a pri platbe potvrdzuje cenu, skúšku a obnovenie.",
    "Webové predplatné a predplatné natívnej aplikácie Apple sú oddelené."
  ],
  "HR": [
    "Poly-Glot u pregledniku",
    "Koristite AI predloške i usporedite odgovore u pregledniku.",
    "Uskoro",
    "Otvori web-radni prostor",
    "Apple uređaj nije potreban.",
    "9,99 USD/mjesečno ili 79,99 USD/godišnje",
    "3 dana besplatnog probnog razdoblja za nove pretplatnike koji ispunjavaju uvjete. Stripe sigurno upravlja web-pretplatama i potvrđuje cijenu, probno razdoblje i obnovu pri plaćanju.",
    "Web-pretplata i pretplata na izvornu Apple aplikaciju odvojene su."
  ],
  "CA": [
    "Poly-Glot al navegador",
    "Utilitza plantilles d’IA i compara respostes al navegador.",
    "Properament",
    "Obre l’espai web",
    "No cal cap dispositiu Apple.",
    "9,99 USD/mes o 79,99 USD/any",
    "Prova gratuïta de 3 dies per als nous subscriptors elegibles. Stripe gestiona les subscripcions web de manera segura i confirma preu, prova i renovació en el pagament.",
    "Les subscripcions web i de l’aplicació nativa d’Apple són independents."
  ],
  "AF": [
    "Poly-Glot in jou blaaier",
    "Gebruik KI-sjablone en vergelyk antwoorde in jou blaaier.",
    "Binnekort",
    "Maak webwerkruimte oop",
    "Geen Apple-toestel nodig nie.",
    "9,99 USD/maand of 79,99 USD/jaar",
    "3 dae gratis proefperiode vir kwalifiserende nuwe intekenaars. Stripe bestuur webintekeninge veilig en bevestig prys, proefperiode en hernuwing by betaling.",
    "Webintekeninge en intekeninge op die inheemse Apple-toep is apart."
  ],
  "SW": [
    "Poly-Glot kwenye kivinjari chako",
    "Tumia violezo vya AI na linganisha majibu kwenye kivinjari chako.",
    "Inakuja hivi karibuni",
    "Fungua nafasi ya kazi ya wavuti",
    "Huhitaji kifaa cha Apple.",
    "USD 9.99 kwa mwezi au USD 79.99 kwa mwaka",
    "Jaribio la bila malipo la siku 3 kwa wasajili wapya wanaostahiki. Stripe inasimamia usajili wa wavuti kwa usalama na kuthibitisha bei, jaribio na masharti ya upya wakati wa malipo.",
    "Usajili wa wavuti na wa programu asilia ya Apple ni tofauti."
  ],
  "HA": [
    "Poly-Glot a burauzarka",
    "Yi amfani da samfuran AI ka kwatanta amsoshi a burauzarka.",
    "Nan ba da jimawa ba",
    "Buɗe wurin aiki na yanar gizo",
    "Ba a buƙatar na’urar Apple.",
    "USD 9.99 a wata ko USD 79.99 a shekara",
    "Gwaji kyauta na kwanaki 3 ga sababbin masu rajista da suka cancanta. Stripe yana kula da rajistar yanar gizo cikin aminci kuma yana tabbatar da farashi, gwaji da sabuntawa lokacin biya.",
    "Rajistar yanar gizo da ta manhajar Apple ta asali dabam suke."
  ],
  "AM": [
    "Poly-Glot በአሳሽዎ",
    "በአሳሽዎ የAI ቅጾችን ይጠቀሙ እና መልሶችን ያነጻጽሩ።",
    "በቅርቡ ይመጣል",
    "የድር የሥራ ቦታን ክፈት",
    "የApple መሣሪያ አያስፈልግም።",
    "9.99 USD በወር ወይም 79.99 USD በዓመት",
    "ለብቁ አዲስ ተመዝጋቢዎች የ3 ቀን ነፃ ሙከራ። Stripe የድር ምዝገባዎችን በደህንነት ያስተዳድራል፣ በክፍያ ጊዜ ዋጋ፣ ሙከራ እና የእድሳት ውሎችን ያረጋግጣል።",
    "የድር እና የApple ተወላጅ መተግበሪያ ምዝገባዎች የተለያዩ ናቸው።"
  ]
};
if(typeof module!=='undefined'&&module.exports)module.exports=labels;
if(!root.document)return;
function render(){const c=String(root._pgI18n?.curLang?.()||document.documentElement.lang||'EN').toUpperCase().replace(/-/g,'_').replace('ZH_HANT','ZH_TW').replace('ZH_HANS','ZH');const l=labels[c]||labels.EN;document.querySelectorAll('[data-pg-web-copy]').forEach(e=>{e.textContent=l[Number(e.dataset.pgWebCopy)];});}
root.addEventListener('pg:languagechange',render);root.addEventListener('pageshow',render);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});else render();
})(typeof window!=='undefined'?window:globalThis);
