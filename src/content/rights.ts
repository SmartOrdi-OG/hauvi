import type { LangCode } from '../i18n/languages'

/** „Wer zahlt was?“ – allgemeine Infos zum Mietrecht in Österreich (MRG/WEG), Stand 12/2026.
 *  ENTWURF: vor dem ersten echten Haus juristisch prüfen lassen (siehe TODO.md, Phase 4).
 *  Deutsch ist Quelle; Übersetzungen müssen inhaltlich identisch bleiben. */
export type RightsItem = { title: string; who: string; text: string }
export type Rights = { title: string; intro: string; items: RightsItem[]; help: string; disclaimer: string }

const de: Rights = {
  title: 'Wer zahlt was?',
  intro: 'Ein kurzer Überblick für Mieter:innen. Was genau gilt, hängt von Mietvertrag, Baujahr und Gesetz ab.',
  items: [
    { title: 'Stiegenhaus, Lift, Dach, Leitungen im Haus', who: 'Vermieter bzw. Eigentümergemeinschaft', text: 'Laufende Kosten wie Reinigung oder Müll kommen oft über die Betriebskosten.' },
    { title: 'Ernste Schäden in der Wohnung', who: 'Vermieter', text: 'Zum Beispiel Wasserrohrbruch in der Wand, gefährliche Elektrik oder Schimmel durch einen Bauschaden. Sofort melden!' },
    { title: 'Therme / Heizung (mitvermietet)', who: 'Reparatur und Austausch: meist der Vermieter', text: 'Die regelmäßige Wartung musst du meistens selbst machen lassen.' },
    { title: 'Kleine Dinge in der Wohnung', who: 'Meistens du', text: 'Zum Beispiel Glühbirnen oder Dichtungen. Schäden, die du selbst verursachst, zahlst du.' },
    { title: 'Ausmalen beim Auszug', who: 'Kommt darauf an', text: 'Normale Abnutzung musst du in der Regel nicht beseitigen. Klauseln „unbedingt ausmalen“ sind oft ungültig – lass dich vorher beraten.' },
    { title: 'Betriebskosten-Abrechnung', who: 'Vermieter muss abrechnen', text: 'Die Abrechnung für das Vorjahr muss bis 30. Juni kommen. Du darfst die Belege einsehen.' },
  ],
  help: 'Kostenlose Beratung: Arbeiterkammer (für Arbeitnehmer:innen), Mieterschutz-Vereine und Mietervereinigung.',
  disclaimer: 'Allgemeine Information, keine Rechtsberatung. Eigentumswohnungen (WEG) und manche Mietverträge haben eigene Regeln.',
}

const en: Rights = {
  title: 'Who pays for what?',
  intro: 'A short overview for tenants. What exactly applies depends on your tenancy agreement, the building’s age and the law.',
  items: [
    { title: 'Stairwell, lift, roof, pipes in the building', who: 'Landlord or owners’ association', text: 'Running costs such as cleaning or waste are often charged through the operating costs.' },
    { title: 'Serious damage in the flat', who: 'Landlord', text: 'For example a burst pipe in the wall, dangerous wiring or mould caused by a structural defect. Report it immediately!' },
    { title: 'Gas boiler / heating (rented with the flat)', who: 'Repair and replacement: usually the landlord', text: 'Regular servicing is usually your responsibility.' },
    { title: 'Small things in the flat', who: 'Usually you', text: 'For example light bulbs or seals. You pay for damage you cause yourself.' },
    { title: 'Painting when you move out', who: 'It depends', text: 'You usually don’t have to fix normal wear and tear. Clauses saying you must always repaint are often invalid – get advice first.' },
    { title: 'Operating cost statement', who: 'The landlord must provide it', text: 'The statement for the previous year must arrive by 30 June. You may inspect the receipts.' },
  ],
  help: 'Free advice: the Chamber of Labour (Arbeiterkammer, for employees), tenant protection associations and the Mietervereinigung.',
  disclaimer: 'General information, not legal advice. Owner-occupied flats (WEG) and some tenancy agreements have their own rules.',
}

const ar: Rights = {
  title: 'من يدفع ماذا؟',
  intro: 'نظرة سريعة للمستأجرين. ما ينطبق بالضبط يعتمد على عقد الإيجار وسنة بناء المبنى والقانون.',
  items: [
    { title: 'الدرج، المصعد، السطح، المواسير داخل المبنى', who: 'المؤجر أو جمعية الملاك', text: 'التكاليف الجارية مثل التنظيف والقمامة تُحسب غالباً ضمن مصاريف التشغيل.' },
    { title: 'أضرار خطيرة في الشقة', who: 'المؤجر', text: 'مثل انفجار ماسورة في الحائط، أو كهرباء خطيرة، أو عفن بسبب عيب في البناء. أبلغ فوراً!' },
    { title: 'السخان / التدفئة (مؤجرة مع الشقة)', who: 'الإصلاح والاستبدال: غالباً على المؤجر', text: 'الصيانة الدورية غالباً عليك أنت.' },
    { title: 'أشياء صغيرة في الشقة', who: 'غالباً أنت', text: 'مثل اللمبات أو الجلَب. الأضرار التي تسببها بنفسك تدفعها أنت.' },
    { title: 'الدهان عند الخروج من الشقة', who: 'حسب الحالة', text: 'عادةً لست ملزماً بإصلاح الاستهلاك العادي. البنود التي تُلزمك بالدهان في كل الأحوال كثيراً ما تكون باطلة – استشر قبلها.' },
    { title: 'حساب مصاريف التشغيل', who: 'المؤجر ملزم بتقديمه', text: 'حساب السنة السابقة يجب أن يصل حتى 30 يونيو. ومن حقك الاطلاع على الإيصالات.' },
  ],
  help: 'استشارة مجانية: غرفة العمال (Arbeiterkammer، للموظفين)، وجمعيات حماية المستأجرين، وMietervereinigung.',
  disclaimer: 'معلومات عامة وليست استشارة قانونية. الشقق المملوكة (WEG) وبعض عقود الإيجار لها قواعد خاصة.',
}

const tr: Rights = {
  title: 'Kim neyi öder?',
  intro: 'Kiracılar için kısa bir özet. Tam olarak neyin geçerli olduğu kira sözleşmesine, binanın yapım yılına ve yasaya bağlıdır.',
  items: [
    { title: 'Merdiven boşluğu, asansör, çatı, binadaki borular', who: 'Ev sahibi veya kat malikleri', text: 'Temizlik veya çöp gibi sürekli giderler çoğu zaman işletme giderlerine yansıtılır.' },
    { title: 'Dairedeki ciddi hasarlar', who: 'Ev sahibi', text: 'Örneğin duvarda patlayan boru, tehlikeli elektrik tesisatı veya yapı kusurundan kaynaklanan küf. Hemen bildirin!' },
    { title: 'Kombi / ısıtma (daireyle birlikte kiralanan)', who: 'Onarım ve değişim: çoğunlukla ev sahibi', text: 'Düzenli bakımı çoğunlukla siz yaptırmalısınız.' },
    { title: 'Dairedeki küçük şeyler', who: 'Çoğunlukla siz', text: 'Örneğin ampuller veya contalar. Kendi verdiğiniz zararı siz ödersiniz.' },
    { title: 'Taşınırken boya', who: 'Duruma göre', text: 'Normal yıpranmayı genellikle gidermek zorunda değilsiniz. "Her durumda boyanacak" maddeleri çoğu zaman geçersizdir – önce danışın.' },
    { title: 'İşletme gideri hesabı', who: 'Ev sahibi hesap vermek zorunda', text: 'Önceki yılın hesabı en geç 30 Haziran’a kadar gelmelidir. Belgeleri inceleme hakkınız var.' },
  ],
  help: 'Ücretsiz danışmanlık: Çalışanlar Odası (Arbeiterkammer, çalışanlar için), kiracı koruma dernekleri ve Mietervereinigung.',
  disclaimer: 'Genel bilgidir, hukuki danışmanlık değildir. Mülk daireler (WEG) ve bazı kira sözleşmeleri için farklı kurallar geçerlidir.',
}

const bs: Rights = {
  title: 'Ko šta plaća?',
  intro: 'Kratak pregled za stanare. Šta tačno važi zavisi od ugovora o najmu, godine izgradnje i zakona.',
  items: [
    { title: 'Stubište, lift, krov, cijevi u zgradi', who: 'Stanodavac ili zajednica vlasnika', text: 'Tekući troškovi kao čišćenje ili smeće često idu preko režijskih troškova (Betriebskosten).' },
    { title: 'Ozbiljna oštećenja u stanu', who: 'Stanodavac', text: 'Na primjer pukla cijev u zidu, opasna električna instalacija ili buđ zbog građevinskog nedostatka. Odmah prijavi!' },
    { title: 'Terma / grijanje (iznajmljeno sa stanom)', who: 'Popravka i zamjena: uglavnom stanodavac', text: 'Redovan servis uglavnom moraš sam/a organizovati.' },
    { title: 'Sitnice u stanu', who: 'Uglavnom ti', text: 'Na primjer sijalice ili brtve. Štetu koju sam/a napraviš plaćaš ti.' },
    { title: 'Krečenje pri iseljenju', who: 'Zavisi', text: 'Normalno habanje obično ne moraš popravljati. Klauzule „obavezno krečenje" su često nevažeće – prije toga se posavjetuj.' },
    { title: 'Obračun režijskih troškova', who: 'Stanodavac mora dostaviti obračun', text: 'Obračun za prethodnu godinu mora stići do 30. juna. Imaš pravo uvida u račune.' },
  ],
  help: 'Besplatno savjetovanje: Radnička komora (Arbeiterkammer, za zaposlene), udruženja za zaštitu stanara i Mietervereinigung.',
  disclaimer: 'Opšta informacija, nije pravni savjet. Stanovi u vlasništvu (WEG) i neki ugovori o najmu imaju posebna pravila.',
}

const ro: Rights = {
  title: 'Cine plătește ce?',
  intro: 'O scurtă privire de ansamblu pentru chiriași. Ce se aplică exact depinde de contractul de închiriere, anul construcției și lege.',
  items: [
    { title: 'Casa scării, liftul, acoperișul, conductele din clădire', who: 'Proprietarul sau asociația proprietarilor', text: 'Costurile curente, precum curățenia sau gunoiul, sunt adesea incluse în cheltuielile de exploatare.' },
    { title: 'Daune grave în locuință', who: 'Proprietarul', text: 'De exemplu o țeavă spartă în perete, instalație electrică periculoasă sau mucegai cauzat de un defect de construcție. Anunță imediat!' },
    { title: 'Centrala / încălzirea (închiriată cu locuința)', who: 'Reparare și înlocuire: de regulă proprietarul', text: 'Revizia periodică este de obicei responsabilitatea ta.' },
    { title: 'Lucruri mărunte în locuință', who: 'De obicei tu', text: 'De exemplu becuri sau garnituri. Daunele pe care le provoci tu le plătești tu.' },
    { title: 'Zugrăvitul la mutare', who: 'Depinde', text: 'De regulă nu trebuie să repari uzura normală. Clauzele „zugrăvire obligatorie" sunt adesea nevalabile – cere sfat înainte.' },
    { title: 'Decontul cheltuielilor de exploatare', who: 'Proprietarul trebuie să îl facă', text: 'Decontul pentru anul anterior trebuie să sosească până la 30 iunie. Ai dreptul să vezi chitanțele.' },
  ],
  help: 'Consultanță gratuită: Camera Muncii (Arbeiterkammer, pentru angajați), asociațiile de protecție a chiriașilor și Mietervereinigung.',
  disclaimer: 'Informații generale, nu consultanță juridică. Locuințele în proprietate (WEG) și unele contracte au reguli proprii.',
}

const pl: Rights = {
  title: 'Kto za co płaci?',
  intro: 'Krótki przegląd dla najemców. Co dokładnie obowiązuje, zależy od umowy najmu, roku budowy i przepisów.',
  items: [
    { title: 'Klatka schodowa, winda, dach, rury w budynku', who: 'Wynajmujący lub wspólnota właścicieli', text: 'Bieżące koszty, np. sprzątanie czy śmieci, często wchodzą w koszty eksploatacji.' },
    { title: 'Poważne szkody w mieszkaniu', who: 'Wynajmujący', text: 'Np. pęknięta rura w ścianie, niebezpieczna instalacja elektryczna lub pleśń z powodu wady budowlanej. Zgłoś od razu!' },
    { title: 'Piec gazowy / ogrzewanie (wynajęte z mieszkaniem)', who: 'Naprawa i wymiana: zwykle wynajmujący', text: 'Regularny przegląd zwykle należy do ciebie.' },
    { title: 'Drobne rzeczy w mieszkaniu', who: 'Zwykle ty', text: 'Np. żarówki czy uszczelki. Za szkody wyrządzone przez siebie płacisz ty.' },
    { title: 'Malowanie przy wyprowadzce', who: 'To zależy', text: 'Zwykle nie musisz usuwać normalnego zużycia. Klauzule „zawsze malować" są często nieważne – najpierw zasięgnij porady.' },
    { title: 'Rozliczenie kosztów eksploatacji', who: 'Wynajmujący musi je przedstawić', text: 'Rozliczenie za poprzedni rok musi dotrzeć do 30 czerwca. Masz prawo wglądu w rachunki.' },
  ],
  help: 'Bezpłatne porady: Izba Pracy (Arbeiterkammer, dla pracowników), stowarzyszenia ochrony lokatorów i Mietervereinigung.',
  disclaimer: 'Informacja ogólna, nie porada prawna. Mieszkania własnościowe (WEG) i niektóre umowy mają własne zasady.',
}

const uk: Rights = {
  title: 'Хто за що платить?',
  intro: 'Короткий огляд для орендарів. Що саме діє, залежить від договору оренди, року будівлі та закону.',
  items: [
    { title: 'Сходи, ліфт, дах, труби в будинку', who: 'Орендодавець або спільнота власників', text: 'Поточні витрати, як-от прибирання чи сміття, часто входять в експлуатаційні витрати.' },
    { title: 'Серйозні пошкодження в квартирі', who: 'Орендодавець', text: 'Наприклад, прорив труби в стіні, небезпечна електропроводка або цвіль через будівельний дефект. Повідомте негайно!' },
    { title: 'Газовий котел / опалення (орендоване з квартирою)', who: 'Ремонт і заміна: зазвичай орендодавець', text: 'Регулярне технічне обслуговування зазвичай на вас.' },
    { title: 'Дрібниці в квартирі', who: 'Зазвичай ви', text: 'Наприклад, лампочки чи ущільнювачі. За шкоду, яку ви завдали самі, платите ви.' },
    { title: 'Фарбування при виїзді', who: 'Залежить від ситуації', text: 'Звичайне зношення зазвичай усувати не потрібно. Пункти «фарбувати обов’язково» часто недійсні – спершу проконсультуйтеся.' },
    { title: 'Розрахунок експлуатаційних витрат', who: 'Орендодавець зобов’язаний його надати', text: 'Розрахунок за попередній рік має надійти до 30 червня. Ви маєте право переглянути квитанції.' },
  ],
  help: 'Безкоштовна консультація: Палата праці (Arbeiterkammer, для працівників), організації захисту орендарів і Mietervereinigung.',
  disclaimer: 'Загальна інформація, не юридична консультація. Для квартир у власності (WEG) і деяких договорів діють власні правила.',
}

const fa: Rights = {
  title: 'چه کسی هزینهٔ چه چیزی را می‌دهد؟',
  intro: 'خلاصه‌ای کوتاه برای مستأجران. آنچه دقیقاً صدق می‌کند به قرارداد اجاره، سال ساخت ساختمان و قانون بستگی دارد.',
  items: [
    { title: 'راه‌پله، آسانسور، سقف، لوله‌های داخل ساختمان', who: 'موجر یا انجمن مالکان', text: 'هزینه‌های جاری مثل نظافت یا زباله اغلب از طریق هزینه‌های جاری ساختمان (Betriebskosten) گرفته می‌شود.' },
    { title: 'خرابی‌های جدی در آپارتمان', who: 'موجر', text: 'مثلاً ترکیدن لوله در دیوار، سیم‌کشی خطرناک یا کپک به‌خاطر نقص ساختمانی. فوراً اطلاع دهید!' },
    { title: 'آبگرمکن / شوفاژ (همراه آپارتمان اجاره شده)', who: 'تعمیر و تعویض: معمولاً موجر', text: 'سرویس دوره‌ای معمولاً بر عهدهٔ شماست.' },
    { title: 'چیزهای کوچک در آپارتمان', who: 'معمولاً شما', text: 'مثلاً لامپ یا واشر. خسارتی که خودتان بزنید را خودتان می‌پردازید.' },
    { title: 'رنگ‌کاری هنگام تخلیه', who: 'بستگی دارد', text: 'معمولاً لازم نیست استهلاک عادی را برطرف کنید. بندهای «رنگ‌کاری در هر حال» اغلب باطل‌اند – قبلش مشاوره بگیرید.' },
    { title: 'صورت‌حساب هزینه‌های جاری', who: 'موجر موظف است ارائه دهد', text: 'صورت‌حساب سال قبل باید تا ۳۰ ژوئن برسد. حق دارید رسیدها را ببینید.' },
  ],
  help: 'مشاورهٔ رایگان: اتاق کار (Arbeiterkammer، برای کارکنان)، انجمن‌های حمایت از مستأجران و Mietervereinigung.',
  disclaimer: 'اطلاعات عمومی است، نه مشاورهٔ حقوقی. آپارتمان‌های ملکی (WEG) و برخی قراردادها قواعد خودشان را دارند.',
}

export const RIGHTS: Record<LangCode, Rights> = { de, en, ar, tr, bs, ro, pl, uk, fa }
