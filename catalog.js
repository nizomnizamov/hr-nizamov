// hr-nizamov/build.mjs yaratgan (manba: web/lib/hr-catalog.js) — qo'lda tahrirlamang.
(function () {
var module = { exports: {} };
'use strict';
/* HR | Nizamov — kasblar katalogi (2026-12-11, hh uslubidagi platforma, 1-bosqich: sotuv va marketing).

   Uch daraja:
     Soha (sphere)   — sotuv, marketing. Keyin boshqalari qo'shiladi (IT, moliya, boshqaruv…).
     Kasb (prof)     — vakansiyaning roli. `id` = bot profilining kaliti (web/lib/hr-profiles.js → PROFILES):
                       kasb tanlansa, bot shu kasbning anketasi va topshiriqlarini beradi.
     Tarmoq (ind)    — mijoz biznesi: qurilish, umra, klinika… Sotuv kasblarida skript va mijoz e'tirozlari
                       tarmoqdan olinadi — nomzod aynan shu biznes mijozi bilan gaplashib ko'radi.

   Bu fayl — ma'lumot, kod emas. Sayt (hr-nizamov/build.mjs → catalog.js) va bot (hr-profiles.js) bitta manbadan
   o'qiydi. Yangi kasb qo'shish: shu yerga yozuv + hr-profiles.js da shu `id` bilan profil (sinov tekshiradi).
   Maosh — Toshkent bozori, 2026 (OLX.uz, hh e'lonlari: operator 3,5–6 mln, sotuv menejeri 4–20 mln oklad + %,
   SMM 6–12 mln). Vakansiya ochilganda faqat boshlang'ich qiymat — HR o'zgartiradi. */

const SPHERES = [
  { id: 'sales', t: 'Sotuv va mijozlar', d: 'Qo\'ng\'iroq markazi, sotuv bo\'limi, mijozlarni qabul qilish va rahbarlik',
    icon: 'trend' },
  { id: 'marketing', t: 'Marketing va kontent', d: 'Reklama, SMM, video va dizayn, marketing boshqaruvi',
    icon: 'megaphone' }
];

const GROUPS = [
  { id: 'calls', sphere: 'sales', t: 'Qo\'ng\'iroqlar va qabul' },
  { id: 'deals', sphere: 'sales', t: 'Sotuv va bitimlar' },
  { id: 'slead', sphere: 'sales', t: 'Sotuv boshqaruvi' },
  { id: 'ads', sphere: 'marketing', t: 'Reklama va o\'sish' },
  { id: 'content', sphere: 'marketing', t: 'Kontent va SMM' },
  { id: 'prod', sphere: 'marketing', t: 'Video va dizayn' },
  { id: 'mlead', sphere: 'marketing', t: 'Marketing boshqaruvi' }
];

/* kind — botdagi tekshiruv turi (hr-profiles.js):
     voice    — ovoz: skript, e'tirozlar, rus tili (operator, administrator…)
     sales    — sotuv suhbati: e'tirozlar og'irroq (sotuv menejeri, B2B…)
     perf     — reklama mutaxassisi: tajriba, platforma, byudjet, keys (ovozda tushuntiradi)
     content  — matn va SMM: portfolio, sahifalar, test topshiriq
     creative — video va dizayn: ish namunalari (video/rasm)
     lead     — rahbar: jamoa, natijalar, vaziyatli savollar
     face     — brand face: rasm va video
   ind — tarmoq tanlash mantiqiymi (sotuvda — ha; marketingda ixtiyoriy, kasb nomiga qo'shilmaydi).
   script — skript topshirig'i bormi (ha bo'lsa tarmoq skripti qo'yiladi), obj — e'tiroz topshiriqlari bormi. */
const PROFS = [
  // ---------- Sotuv ----------
  { id: 'operator', sphere: 'sales', group: 'calls', t: 'Call-markaz operatori', icon: 'phone', kind: 'voice', ind: true, script: true, obj: true,
    s: 'Kiruvchi va chiquvchi qo\'ng\'iroqlar, so\'rovlarga ishlov, uchrashuvga yozish',
    alt: ['call operator', 'operator', 'call center', 'koll markaz', 'оператор', 'колл центр', 'кол-центр'],
    pay: [3500000, 6000000], shift: '6 kun, 09:00–18:00, dushanba–shanba', format: 'ofis', topic: 'operator',
    duties: ['Saytdan va reklamadan kelgan so\'rovlarga qo\'ng\'iroq qilish', 'Mahsulot va narxni tushuntirish, savollarga javob berish',
             'Mijozni uchrashuv yoki xaridga yozish', 'Har qo\'ng\'iroqni CRM ga kiritish'],
    reqs: ['Aniq va yoqimli nutq', 'O\'zbek tilida erkin, rus tilida suhbat qura olish', 'Kompyuterda ishlash (CRM, Excel boshlang\'ich)'],
    skills: ['Telefon savdosi', 'Skript bilan ishlash', 'E\'tirozlar bilan ishlash', 'CRM'] },
  { id: 'supervayzer', sphere: 'sales', group: 'calls', t: 'Call-markaz supervayzeri', icon: 'headset', kind: 'lead', ind: true, script: false, obj: false,
    s: 'Operatorlar smenasini boshqarish, qo\'ng\'iroqlarni tinglash va o\'rgatish',
    alt: ['supervayzer', 'supervisor', 'katta operator', 'супервайзер', 'старший оператор'],
    pay: [7000000, 12000000], shift: '6 kun, 09:00–18:00', format: 'ofis', topic: 'operator',
    duties: ['8–15 operatorlik smenani boshqarish va kunlik reja', 'Qo\'ng\'iroqlarni tinglab, baholash va qaytar aloqa berish',
             'Yangi operatorlarni o\'qitish va stajirovka', 'Kunlik hisobot: qo\'ng\'iroqlar, konversiya, sifat'],
    reqs: ['Call-markazda kamida 1 yil tajriba', 'Odamlarni o\'rgata olish va talab qila olish', 'Raqamlar bilan ishlash (Excel, CRM hisobotlari)'],
    skills: ['Coaching', 'Qo\'ng\'iroq sifati nazorati', 'KPI', 'Smena rejalash'] },
  { id: 'administrator', sphere: 'sales', group: 'calls', t: 'Administrator (qabulxona)', icon: 'calendar', kind: 'voice', ind: true, script: true, obj: true,
    s: 'Mijozlarni qabul qilish, telefon, yozuv jadvali va kassa',
    alt: ['administrator', 'resepshn', 'qabulxona', 'reception', 'администратор', 'ресепшн'],
    pay: [3500000, 6000000], shift: '6 kun, 08:30–17:30 yoki smenali grafik', format: 'ofis', topic: 'operator',
    duties: ['Mijozlarni kutib olish va yo\'naltirish', 'Telefon va Telegram orqali yozuvga olish', 'Yozuv jadvali va eslatmalar',
             'To\'lov qabul qilish, kunlik kassa hisoboti'],
    reqs: ['Muloyim, ozoda, stressga chidamli', 'O\'zbek va rus tilida muloqot', 'Kompyuter va CRM / jadval dasturi'],
    skills: ['Mijozlarga xizmat', 'Yozuv jadvali', 'Kassa', 'Telefon odobi'] },
  { id: 'sotuvchi', sphere: 'sales', group: 'deals', t: 'Sotuv menejeri', icon: 'trend', kind: 'sales', ind: true, script: true, obj: true,
    s: 'Lidlardan bitimgacha: qo\'ng\'iroq, uchrashuv, taklif va yopish',
    alt: ['sotuv menejeri', 'sotuvchi', 'menejer', 'sales manager', 'менеджер по продажам', 'продажи', 'sotuv'],
    pay: [5000000, 15000000], shift: '6 kun, 09:00–18:00, ofis va uchrashuvlar', format: 'ofis', topic: 'sotuvchi',
    duties: ['Kiruvchi lidlarga ishlov va sovuq qo\'ng\'iroqlar', 'Ofisda yoki mijoz huzurida uchrashuv o\'tkazish',
             'Tijoriy taklif, shartnoma va to\'lovni nazorat qilish', 'Oylik sotuv rejasini bajarish, CRM ni yuritish'],
    reqs: ['Sotuvda kamida 6 oy tajriba (afzal)', 'Ishonchli nutq, e\'tirozlardan qo\'rqmaslik', 'Natija uchun ishlash: oklad + foiz'],
    skills: ['Ehtiyojni aniqlash', 'Taqdimot', 'Bitimni yopish', 'Dojim (follow-up)', 'CRM'] },
  { id: 'konsultant', sphere: 'sales', group: 'deals', t: 'Sotuvchi-konsultant (shou-rum)', icon: 'store', kind: 'voice', ind: true, script: true, obj: true,
    s: 'Shou-rum yoki ofisga kelgan mijozga maslahat berish va sotish',
    alt: ['konsultant', 'sotuvchi konsultant', 'shou rum', 'showroom', 'продавец-консультант', 'консультант'],
    pay: [4000000, 9000000], shift: '6 kun, 10:00–19:00, shou-rumda', format: 'ofis', topic: 'sotuvchi',
    duties: ['Mijozni kutib olish va ehtiyojini aniqlash', 'Mahsulotni ko\'rsatish, taqqoslash, narxni asoslash',
             'Buyurtmani rasmiylashtirish va muddatli to\'lov', 'Ketgan mijozlarga qayta qo\'ng\'iroq'],
    reqs: ['Ochiq, ozoda, muloqotga moyil', 'Mahsulotni o\'rganishga tayyor', 'Sotuv yoki xizmat ko\'rsatishda tajriba afzal'],
    skills: ['Yuzma-yuz sotuv', 'Mahsulot taqdimoti', 'Qo\'shimcha sotuv (upsell)'] },
  { id: 'b2b', sphere: 'sales', group: 'deals', t: 'B2B menejer (korporativ sotuv)', icon: 'briefcase', kind: 'sales', ind: true, script: true, obj: true,
    s: 'Kompaniyalarga sotuv: qaror egasini topish, uchrashuv, shartnoma',
    alt: ['b2b', 'korporativ sotuv', 'biznesni rivojlantirish', 'business development', 'менеджер b2b', 'развитие бизнеса'],
    pay: [8000000, 20000000], shift: '5 kun, 09:00–18:00, uchrashuvlar bilan', format: 'ofis', topic: 'sotuvchi',
    duties: ['Kompaniyalar bazasini yig\'ish va qaror egasiga chiqish', 'Uchrashuv, taqdimot va tijoriy taklif',
             'Uzun bitimni boshqarish: kelishuv, shartnoma, to\'lov', 'Asosiy mijozlar bilan munosabatni ushlab turish'],
    reqs: ['B2B sotuvda kamida 1 yil', 'Rahbarlar bilan teng gaplasha olish', 'Ish yozishmalari va taqdimot tayyorlash'],
    skills: ['Sovuq qo\'ng\'iroq', 'Qaror egasi bilan ishlash', 'Muzokara', 'Tijoriy taklif'] },
  { id: 'mijozmenejer', sphere: 'sales', group: 'deals', t: 'Mijozlar menejeri (qayta sotuv)', icon: 'users', kind: 'voice', ind: true, script: true, obj: true,
    s: 'Mavjud mijozlar bilan ishlash: xizmat, qayta sotuv, ketishni oldini olish',
    alt: ['account manager', 'mijozlar bilan ishlash', 'customer success', 'аккаунт менеджер', 'клиентский менеджер'],
    pay: [5000000, 10000000], shift: '5 kun, 09:00–18:00', format: 'ofis', topic: 'sotuvchi',
    duties: ['Mijozlar bazasi bilan muntazam aloqa', 'Shikoyatlarni hal qilish va qoniqishni o\'lchash',
             'Qayta va qo\'shimcha sotuv', 'To\'lovlar va shartnoma muddatlarini kuzatish'],
    reqs: ['Xizmat ko\'rsatish yoki sotuvda tajriba', 'Sabrli, tartibli, va\'dasini bajaradigan', 'CRM bilan ishlash'],
    skills: ['Mijoz bilan munosabat', 'Shikoyat bilan ishlash', 'Qayta sotuv'] },
  { id: 'rop', sphere: 'sales', group: 'slead', t: 'Sotuv bo\'limi rahbari (ROP)', icon: 'chart', kind: 'lead', ind: true, script: false, obj: false,
    s: 'Sotuv jamoasini qurish, reja, motivatsiya va natija',
    alt: ['rop', 'sotuv bo\'limi rahbari', 'head of sales', 'руководитель отдела продаж', 'роп', 'sotuv direktori'],
    pay: [15000000, 30000000], shift: '6 kun, 09:00–18:00', format: 'ofis', topic: 'boshqa',
    duties: ['Oylik sotuv rejasi va uni menejerlarga taqsimlash', 'Kunlik planyorka, haftalik razbor, qo\'ng\'iroqlarni tinglash',
             'Ishga olish, o\'qitish va motivatsiya tizimi', 'Voronka va konversiyani tahlil qilib, o\'sish nuqtalarini topish'],
    reqs: ['Sotuvda 3+ yil, shundan 1+ yil jamoa boshqaruvi', 'Raqamlar bilan qaror qilish (CRM, voronka, reja-fakt)', 'Natijalarni misol va raqam bilan ko\'rsata olish'],
    skills: ['Jamoa boshqaruvi', 'Reja-fakt', 'Motivatsiya', 'Sotuv skriptlari', 'amoCRM / Bitrix24'] },

  // ---------- Marketing ----------
  { id: 'marketolog', sphere: 'marketing', group: 'ads', t: 'Marketolog', icon: 'megaphone', kind: 'perf', ind: true,
    s: 'Marketing strategiyasi, kanallar, byudjet va lid narxi',
    alt: ['marketolog', 'marketing', 'marketer', 'маркетолог', 'интернет маркетолог', 'digital marketing'],
    pay: [10000000, 20000000], shift: '5 kun, 09:00–18:00, ofis yoki gibrid', format: 'gibrid', topic: 'marketing',
    duties: ['Marketing rejasi: auditoriya, taklif, kanallar va byudjet', 'Reklama va kontent jamoasini yo\'naltirish (target, SMM, dizayn)',
             'Lid narxi, konversiya va ROMI ni o\'lchash', 'Sotuv bo\'limi bilan lid sifati bo\'yicha ishlash'],
    reqs: ['Marketingda kamida 2 yil, raqamli kanallar bilan', 'Keyslar: byudjet, lid narxi, natija', 'Tahliliy fikrlash, Excel/Google Sheets'],
    skills: ['Strategiya', 'Unit-iqtisod (CPL, CAC, ROMI)', 'Meta Ads', 'Kontent marketing', 'Analitika'] },
  { id: 'targetolog', sphere: 'marketing', group: 'ads', t: 'Targetolog', icon: 'target', kind: 'perf', ind: true,
    s: 'Instagram, Facebook, TikTok va Telegram reklamasi: lid va sotuv',
    alt: ['targetolog', 'target', 'smm target', 'таргетолог', 'таргет', 'meta ads', 'media buyer'],
    pay: [6000000, 15000000], shift: '5 kun, 10:00–19:00, masofaviy yoki gibrid', format: 'gibrid', topic: 'marketing',
    duties: ['Reklama kabinetlarini sozlash va yuritish', 'Auditoriya, kreativ va taklifni test qilish',
             'Lid narxi va sifatini kunlik kuzatish', 'Haftalik hisobot: byudjet, lidlar, CPL, xulosalar'],
    reqs: ['Meta Ads (Instagram/Facebook) da 1+ yil', 'Haqiqiy keyslar: byudjet, CPL, lid soni', 'Piksel, lid-forma, UTM bilan ishlash'],
    skills: ['Meta Ads', 'TikTok Ads', 'Telegram Ads', 'A/B test', 'Lid-forma'] },
  { id: 'kontekst', sphere: 'marketing', group: 'ads', t: 'Kontekst reklama mutaxassisi', icon: 'search', kind: 'perf', ind: true,
    s: 'Google Ads va Yandex Direct: qidiruv va media reklama',
    alt: ['kontekst', 'google ads', 'yandex direct', 'контекстолог', 'контекстная реклама', 'ppc'],
    pay: [7000000, 15000000], shift: '5 kun, 10:00–19:00, masofaviy yoki gibrid', format: 'gibrid', topic: 'marketing',
    duties: ['Kalit so\'zlar va minus-so\'zlar yig\'ish', 'Google Ads va Yandex Direct kampaniyalarini sozlash',
             'Konversiya va maqsadlarni (Analytics, Metrika) sozlash', 'Stavka va byudjetni optimallashtirish'],
    reqs: ['Google Ads yoki Yandex Direct da 1+ yil', 'Analytics / Metrika bilan ishlash', 'O\'zbek va rus tilidagi qidiruvni tushunish'],
    skills: ['Google Ads', 'Yandex Direct', 'Semantika', 'Analytics', 'Metrika'] },
  { id: 'seo', sphere: 'marketing', group: 'ads', t: 'SEO mutaxassisi', icon: 'globe', kind: 'perf', ind: true,
    s: 'Saytni Google va Yandex qidiruvida yuqoriga chiqarish',
    alt: ['seo', 'seo mutaxassis', 'сео', 'seo специалист', 'продвижение сайта'],
    pay: [7000000, 15000000], shift: '5 kun, masofaviy yoki gibrid', format: 'masofaviy', topic: 'marketing',
    duties: ['Texnik audit va xatolarni tuzatish rejasi', 'Kalit so\'zlar va sahifa tuzilmasi (o\'zbek va rus)',
             'Kontent va havolalar strategiyasi', 'Search Console, Webmaster va pozitsiyalarni kuzatish'],
    reqs: ['SEO da 1+ yil, natija ko\'rsatilgan saytlar', 'Search Console, Webmaster', 'HTML asoslari'],
    skills: ['Texnik SEO', 'Semantik yadro', 'Lokal SEO', 'Kontent'] },
  { id: 'smm', sphere: 'marketing', group: 'content', t: 'SMM menejer', icon: 'chat', kind: 'content', ind: true,
    s: 'Instagram, Telegram va TikTok sahifalarini yuritish',
    alt: ['smm', 'smm menejer', 'smm manager', 'смм', 'smm менеджер', 'kontent menejer', 'контент менеджер'],
    pay: [5000000, 12000000], shift: '6 kun, 10:00–19:00, suratga olish kunlari ofisda', format: 'gibrid', topic: 'marketing',
    duties: ['Kontent reja va rubrikalar', 'Post, Reels va Stories tayyorlash (mobilograf va dizayner bilan)',
             'Izoh va xabarlarga javob, jamoa bilan muloqot', 'Statistika: qamrov, saqlash, obunachi, so\'rovlar'],
    reqs: ['SMM da 1+ yil, yuritgan sahifalar', 'Savodli yozish (o\'zbek, rus afzal)', 'Trendlarni his qilish, Canva/CapCut'],
    skills: ['Kontent reja', 'Reels', 'Kopirayting', 'Statistika', 'Canva'] },
  { id: 'kopirayter', sphere: 'marketing', group: 'content', t: 'Kopirayter / ssenariynavis', icon: 'type', kind: 'content', ind: true,
    s: 'Reklama matnlari, postlar va Reels ssenariylari',
    alt: ['kopirayter', 'copywriter', 'ssenariy', 'ssenarist', 'копирайтер', 'сценарист', 'matn yozuvchi'],
    pay: [5000000, 10000000], shift: '5 kun, masofaviy, kunlik reja bilan', format: 'masofaviy', topic: 'marketing',
    duties: ['Reklama, lending va post matnlari', 'Reels va video ssenariylari (ilk 3 soniya, chaqiriq)',
             'Tovar va xizmat tavsiflari', 'Matnlarni test natijasiga qarab qayta yozish'],
    reqs: ['Savodli o\'zbek tili (rus tili afzal)', 'Portfolio: kamida 5 ta matn yoki ssenariy', 'Muddatga ishlash'],
    skills: ['Reklama matni', 'Ssenariy', 'Sotuvchi matn', 'Tahrir'] },
  { id: 'brandface', sphere: 'marketing', group: 'content', t: 'Brand face (reklama yuzi)', icon: 'star', kind: 'face', ind: false,
    s: 'Brend reklamasi, Reels va bannerlarda chiqish',
    alt: ['brand face', 'brend yuzi', 'model', 'reklama yuzi', 'лицо бренда', 'блогер'],
    pay: [4000000, 8000000], shift: 'oyiga 6–8 ta suratga olish kuni, har biri 3–4 soat', format: 'ofis', topic: 'brandface',
    duties: ['Reklama videolari va Reels da chiqish', 'Suratga olish kunlariga tayyor kelish', 'Brend obrazini saqlash'],
    reqs: ['Kamera oldida erkin', 'Aniq diksiya', 'Raqobatchi brendlarda chiqmaslik'],
    skills: ['Kamera bilan ishlash', 'Diksiya', 'Mimika'] },
  { id: 'mobilograf', sphere: 'marketing', group: 'prod', t: 'Mobilograf', icon: 'mobile', kind: 'creative', ind: true,
    s: 'Telefonda Reels va TikTok suratga olish va montaj',
    alt: ['mobilograf', 'mobilografer', 'reels maker', 'kontent meyker', 'мобилограф', 'рилсмейкер', 'контент мейкер'],
    pay: [5000000, 12000000], shift: '6 kun, 10:00–19:00, suratga olish joyida', format: 'ofis', topic: 'mobilograf',
    duties: ['Reels, TikTok va Stories suratga olish', 'Telefonda montaj: ritm, matn, musiqa, rang', 'Trend formatlarni brendga moslashtirish',
             'Haftalik kontent rejasini bajarish'],
    reqs: ['Portfolio: kamida 5 ta ish (Reels yoki TikTok)', 'Yaxshi kamerali telefon (iPhone 12+ yoki shunga teng)', 'CapCut / VN / InShot'],
    skills: ['Reels', 'Mobil montaj', 'Kadr va yorug\'lik', 'Trendlar'] },
  { id: 'montajchi', sphere: 'marketing', group: 'prod', t: 'Videomontajchi', icon: 'film', kind: 'creative', ind: true,
    s: 'Reklama roliklari, Reels va YouTube videolarni montaj qilish',
    alt: ['montajchi', 'montajor', 'video montaj', 'video editor', 'монтажер', 'видеомонтажер'],
    pay: [6000000, 12000000], shift: '5 kun, 10:00–19:00, gibrid', format: 'gibrid', topic: 'mobilograf',
    duties: ['Reklama roliklari va Reels montaji', 'Subtitr, grafika va rang korreksiyasi', 'Ovoz va musiqani tozalash',
             'Bir videoning bir nechta formatini tayyorlash'],
    reqs: ['Premiere Pro, DaVinci yoki Final Cut', 'Portfolio: 5+ montaj ishi', 'Muddatga ishlash'],
    skills: ['Montaj', 'Rang korreksiya', 'Motion', 'Ovoz'] },
  { id: 'dizayner', sphere: 'marketing', group: 'prod', t: 'Grafik dizayner', icon: 'pen', kind: 'creative', ind: true,
    s: 'Reklama bannerlari, postlar, brend uslubi',
    alt: ['dizayner', 'grafik dizayner', 'designer', 'дизайнер', 'графический дизайнер', 'smm dizayner'],
    pay: [6000000, 12000000], shift: '5 kun, 10:00–19:00, gibrid', format: 'gibrid', topic: 'marketing',
    duties: ['Reklama kreativlari va post dizayni', 'Brend uslubini saqlash va rivojlantirish', 'Bosma materiallar: banner, flayer, katalog',
             'Targetolog bilan kreativ testlari'],
    reqs: ['Figma, Photoshop, Illustrator', 'Portfolio: Behance, Telegram yoki Drive', 'Tipografiya va kompozitsiya hissi'],
    skills: ['Figma', 'Photoshop', 'Illustrator', 'Reklama kreativi'] },
  { id: 'pm', sphere: 'marketing', group: 'mlead', t: 'Loyiha menejeri (digital)', icon: 'clipboard', kind: 'lead', ind: true,
    s: 'Marketing loyihalarini muddat, byudjet va sifat bilan yetkazish',
    alt: ['pm', 'project manager', 'loyiha menejeri', 'проект менеджер', 'проджект', 'менеджер проектов', 'account'],
    pay: [10000000, 20000000], shift: '5 kun, 09:00–18:00', format: 'gibrid', topic: 'boshqa',
    duties: ['Mijoz bilan maqsad, muddat va byudjetni kelishish', 'Jamoaga vazifa berish va nazorat (dizayn, SMM, target)',
             'Haftalik hisobot va mijoz uchrashuvlari', 'Xavflarni oldindan ko\'rish va muammoni hal qilish'],
    reqs: ['Loyiha boshqaruvida 1+ yil', 'Trello / Notion / Jira / Bitrix24', 'Mijoz bilan ishonchli muloqot'],
    skills: ['Rejalash', 'Mijoz bilan ishlash', 'Jamoa boshqaruvi', 'Hisobot'] },
  { id: 'cmo', sphere: 'marketing', group: 'mlead', t: 'Marketing bo\'limi rahbari', icon: 'compass', kind: 'lead', ind: true,
    s: 'Marketing strategiyasi, jamoa va byudjet uchun javobgar',
    alt: ['cmo', 'marketing direktori', 'marketing rahbari', 'head of marketing', 'директор по маркетингу', 'руководитель маркетинга'],
    pay: [20000000, 40000000], shift: '5 kun, 09:00–18:00', format: 'ofis', topic: 'boshqa',
    duties: ['Yillik marketing strategiyasi va byudjet', 'Jamoani qurish: target, SMM, dizayn, video', 'Lid narxi, CAC va ROMI uchun javobgarlik',
             'Sotuv bo\'limi bilan yagona voronka'],
    reqs: ['Marketingda 4+ yil, 2+ yil jamoa boshqaruvi', 'Byudjet va natija raqamlari bilan keyslar', 'Strategik va tahliliy fikrlash'],
    skills: ['Strategiya', 'Byudjet', 'Jamoa', 'Analitika', 'Brend'] }
];

/* Tarmoqlar. `ask` — botdagi savol («… sohasida ishlaganmisiz?»). `script` — operator va sotuvchi uchun
   skript (raqamlar so'z bilan — diksiya shunda eshitiladi), `obj` — shu biznes mijozining haqiqiy e'tirozlari
   (nomzodga 3 tasi tasodifiy tushadi). `about` — sotuv xususiyati, `focus` — nomzodda nimaga qarash. */
const INDUSTRIES = [
  { id: 'qurilish', t: 'Qurilish va ko\'chmas mulk', icon: 'building', ask: 'Qurilish yoki ko\'chmas mulk sohasida',
    about: 'Kvartira va tijorat joylari. Katta chek, qaror haftalab qabul qilinadi — asosiy maqsad ofis yoki obyektga taklif.',
    focus: 'Katta summani ishonch bilan aytish, ofisga taklif qila olish, uzun kuzatuv (dojim)',
    script: 'Assalomu alaykum! Men Malika, «Yangi Shahar» turar-joy majmuasidanman. Kvartira bo\'yicha so\'rov qoldirgan ekansiz. ' +
            'Bir daqiqa vaqtingiz bormi? Hozir ikki xonali kvartiralar ellik besh kvadratdan boshlanadi, kvadrat metri to\'qqiz yuz ' +
            'ellik dollardan. Boshlang\'ich to\'lov o\'ttiz foiz, qolgani o\'n ikki oyga foizsiz. Sizga necha xonali kvartira qiziq?',
    obj: ['Qimmat ekan, yonidagi majmuada arzonroq.', 'Qurilish hali tugamagan, pulim kuyib ketsa-chi?',
          'Ipotekaga beriladimi? Hozir pulim yetmaydi.', 'Joyi uzoq ekan, metro ham yo\'q.', 'Oilam bilan maslahatlashib, dam olish kuni kelib ko\'ramiz.',
          'Narxlar baribir tushadi, kutib turaman.', 'Hujjatlari to\'liqmi? Kadastr bormi?'] },
  { id: 'umra', t: 'Umra', icon: 'moon', ask: 'Umra yoki turizm sohasida',
    about: 'Mavsumiy talab (Ramazon, ta\'tillar), qaror oila bilan qilinadi. Ishonch — eng katta to\'siq.',
    focus: 'Hurmatli ohang, ishonch uyg\'otish, oila a\'zolari savollariga javob',
    script: 'Assalomu alaykum! Men Malika, «Nur Safar» umra xizmatidanman. Umra safari bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Mart oyidagi guruhimiz o\'n besh kunlik: Madinada besh kun, Makkada o\'n kun, mehmonxona Haramdan uch yuz ' +
            'metrda. Narxi bir ming to\'rt yuz ellik dollar, aviachipta va viza ichida. Necha kishi bo\'lib borishni rejalashtiryapsiz?',
    obj: ['Boshqa firmada ming ikki yuz dollarga aytishdi.', 'Keyingi yil boraman, hozir shoshilmayman.', 'Ota-onam keksa, yo\'lda qiyinalmaydimi?',
          'Sizlarga ishonsam bo\'ladimi? Tanishim aldanib qolgan edi.', 'Mehmonxona aslida uzoq bo\'lib chiqmaydimi?', 'Bo\'lib to\'lasa bo\'ladimi?',
          'Guruh bilan kim boradi? Imomingiz bormi?'] },
  { id: 'travel', t: 'Turizm (travel)', icon: 'plane', ask: 'Turizm yoki aviachipta sohasida',
    about: 'Tez qaror, narxga sezgir mijoz; internetdagi narx bilan solishtiradi. Yo\'nalish va sanani tez taklif qilish muhim.',
    focus: 'Tezlik, aniq narx va sana bilan ishlash, «o\'zim topaman» e\'tiroziga javob',
    script: 'Assalomu alaykum! Men Malika, «Centrum Travel» kompaniyasidanman. Dam olish bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Hozir Turkiyaga yetti kecha, «hammasi ichida» tizimidagi besh yulduzli mehmonxonaga ikki kishilik tur — bir ' +
            'ming bir yuz ellik dollardan, aviachipta bilan. Qaysi sanalarda dam olmoqchisiz?',
    obj: ['Internetda o\'zim arzonroq topaman.', 'Narx oxirgi daqiqada tushadi, kutaman.', 'Bolalarga chegirma bormi?',
          'Reys kechiksa yoki bekor bo\'lsa nima bo\'ladi?', 'Turmush o\'rtog\'im ta\'tilini hali bilmaydi.',
          'O\'tgan yili mehmonxona rasmdagidan boshqacha chiqqan.', 'Viza qilib berasizlarmi?'] },
  { id: 'konsalting', t: 'Konsalting va B2B xizmatlar', icon: 'briefcase', ask: 'Konsalting yoki B2B xizmatlar sohasida',
    about: 'Kompaniyalarga sotuv: qaror egasi — rahbar, bitim haftalab yopiladi, ishonch keys va raqam bilan quriladi.',
    focus: 'Rahbar bilan teng gaplasha olish, savol bilan sotish, keys va raqam keltirish',
    script: 'Assalomu alaykum, Bobur Karimovichmi? Men Malika, «Nizom Consulting» kompaniyasidanman. Biz sotuv bo\'limlarini quramiz. ' +
            'Ikki daqiqa vaqtingiz bo\'lsa, bitta savol: hozir sotuvchilaringiz oyiga nechta lidni bitimga aylantiradi? Mijozlarimiz uch ' +
            'oyda konversiyani o\'rtacha bir yarim barobar oshirgan, xizmat oyiga o\'n ikki million so\'mdan.',
    obj: ['Bizda sotuv yaxshi, konsultant kerak emas.', 'Konsultantlar ko\'p gapiradi, natija yo\'q.', 'Oyiga o\'n ikki million — qimmat.',
          'Avval natija ko\'rsating, keyin to\'laymiz.', 'Men hal qilmayman, rahbar bilan gaplashing.', 'Hozir mavsum emas, keyinroq.',
          'Bizning soha boshqacha, sizning usullar ishlamaydi.'] },
  { id: 'mebel', t: 'Mebel va interyer', icon: 'sofa', ask: 'Mebel yoki interyer sohasida',
    about: 'O\'lchov va dizaynga taklif qilish orqali sotiladi; mijoz bir nechta salonni solishtiradi, muddatli to\'lov muhim.',
    focus: 'O\'lchovchi yoki shou-rumga yozish, sifatni asoslash, muddatli to\'lovni tushuntirish',
    script: 'Assalomu alaykum! Men Malika, «Comfort Mebel» salonidanman. Oshxona mebeli bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? O\'lchovchimiz bepul keladi, uch metrli oshxona to\'plami o\'n sakkiz million so\'mdan, yigirma kunda tayyor ' +
            'bo\'ladi va o\'n ikki oyga muddatli to\'lov bor. O\'lchovchi qaysi kuni kelsa qulay?',
    obj: ['Bozorda shunisini arzonroq qilishadi.', 'Yigirma kun uzoq, menga tezroq kerak.', 'Materiali sifatlimi? Bir yilda ko\'chib ketmaydimi?',
          'Avval salonga kelib o\'zim ko\'raman.', 'Kafolat necha yil?', 'Uyda ta\'mir hali tugamagan.', 'Avval dizayn chizib bering, keyin o\'ylab ko\'ramiz.'] },
  { id: 'talim', t: 'O\'quv markaz va kurslar', icon: 'cap', ask: 'O\'quv markaz yoki ta\'lim sohasida',
    about: 'Ota-ona yoki talaba; bepul sinov darsiga yozish asosiy qadam. Mavsum — avgust–sentyabr va yanvar.',
    focus: 'Sinov darsiga yozish, ota-ona bilan muloqot, natijani va\'da qilmasdan ishonch uyg\'otish',
    script: 'Assalomu alaykum! Men Malika, «Smart Academy» o\'quv markazidanman. Ingliz tili kursi bo\'yicha so\'rov qoldirgan ekansiz. ' +
            'Bir daqiqa vaqtingiz bormi? Guruhlar haftasiga uch marta, bir yarim soatdan, oyiga besh yuz ellik ming so\'m. Birinchi ' +
            'darsga bepul kelib, darajangizni aniqlab olasiz. Sizga ertalabki guruh qulaymi yoki kechki?',
    obj: ['Boshqa markazda to\'rt yuz ming so\'m.', 'Internetda bepul darslar bor-ku.', 'Ishdan keyin charchab qolaman, vaqtim yo\'q.',
          'Avval ham kursga borganman, natija bo\'lmagan.', 'O\'qituvchingiz kim? Sertifikati bormi?', 'Farzandim o\'zi xohlamayapti.',
          'Yozdan keyin boshlayman.'] },
  { id: 'klinika', t: 'Klinika va tibbiyot', icon: 'cross', ask: 'Klinika yoki tibbiyot sohasida',
    about: 'Sog\'liq — nozik mavzu: hurmat, aniqlik va ishonch. Maqsad — qabulga yozish; narx va shifokor haqida savol ko\'p.',
    focus: 'Muloyimlik, tibbiy atamalarni sodda tushuntirish, qabulga yozish, shoshiltirmaslik',
    script: 'Assalomu alaykum! Men Malika, «Numa» oilaviy klinikasidanman. Tekshiruv bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Hozir to\'liq tekshiruv to\'plami bor: shifokor ko\'rigi, qon tahlillari va UZI — hammasi bir kunda, bir ' +
            'million ikki yuz ming so\'m o\'rniga to\'qqiz yuz ming so\'m. Sizga ertaga ertalab qulaymi?',
    obj: ['Davlat poliklinikasida bepul-ku.', 'Shifokoringiz kim, tajribasi qancha?', 'Qimmat ekan, faqat bitta tahlil kerak edi.',
          'Hozir og\'rimayapti, keyinroq boraman.', 'O\'tgan safar navbatda ikki soat kutganman.', 'Natijasi qachon chiqadi?',
          'Uyga kelib tahlil olishasizmi?'] },
  { id: 'restoran', t: 'Restoran, kafe va yetkazib berish', icon: 'food', ask: 'Restoran, kafe yoki yetkazib berish sohasida',
    about: 'Tez xizmat, ko\'p qo\'ng\'iroq; to\'y va tadbir bronlari — katta chek. Mijoz kayfiyati va tezlik hal qiladi.',
    focus: 'Tezlik, xushmuomalalik, buyurtma va bronni aniq qabul qilish',
    script: 'Assalomu alaykum! Men Malika, «Rayhon» restoranidanman. Oilaviy tadbir bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Zalimiz yuz ellik kishilik, bir kishilik menyu ikki yuz ellik ming so\'mdan: salatlar, issiq taom va ' +
            'shirinlik ichida. Tadbiringiz qaysi sanaga rejalashtirilgan?',
    obj: ['Boshqa to\'yxonada ikki yuz mingdan.', 'Faqat zal kerak, oshpazimiz o\'zimizniki.', 'Sanani hali aniq bilmaymiz.',
          'Avval kelib taomlarni tatib ko\'rmoqchiman.', 'Tadbir ko\'chsa, avans qaytariladimi?', 'Musiqa va bezakni ham o\'zingiz qilasizmi?',
          'Buyurtmam kechikib, sovib keldi.'] },
  { id: 'avto', t: 'Avtosalon va avtoservis', icon: 'car', ask: 'Avtosalon yoki avtoservis sohasida',
    about: 'Katta chek, kredit va eski mashinani hisobga olish (trade-in). Asosiy qadam — test-drayv yoki salonga taklif.',
    focus: 'Texnik savollarga ishonch bilan javob, kredit shartlarini aniq aytish, test-drayvga taklif',
    script: 'Assalomu alaykum! Men Malika, «Avto Lux» salonidanman. Yangi avtomobil bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Yangi komplektatsiya uch yuz o\'n besh million so\'mdan, boshlang\'ich to\'lov yigirma foiz, qolgani uch ' +
            'yilga. Test-drayvga shanba kuni kela olasizmi?',
    obj: ['Avtobozorda arzonroq.', 'Navbat qancha? Uch oy kutolmayman.', 'Kredit foizi baland ekan.', 'Eski mashinamni hisobga olasizmi?',
          'Bu mashinalar tez buziladi deyishadi.', 'Rafiqam bilan maslahatlashay.', 'Servis qayerda, ehtiyot qismlar bormi?'] },
  { id: 'gozallik', t: 'Go\'zallik va kosmetologiya', icon: 'spark', ask: 'Go\'zallik saloni yoki kosmetologiya sohasida',
    about: 'Asosan ayollar auditoriyasi, qaror tez lekin ishonch va natija rasmlari muhim. Takroriy tashrif — asosiy daromad.',
    focus: 'Iliq muloqot, xizmatni tushuntirish, yozuvga olish va qayta tashrifga chaqirish',
    script: 'Assalomu alaykum! Men Malika, «Glow» kosmetologiya markazidanman. Yuz parvarishi bo\'yicha so\'rov qoldirgan ekansiz. ' +
            'Bir daqiqa vaqtingiz bormi? Bu oy yuzni chuqur tozalash va parvarish to\'plami uch yuz ellik ming so\'m o\'rniga ikki yuz ' +
            'ellik ming so\'m, birinchi maslahat bepul. Sizga qaysi kun qulay?',
    obj: ['Uyda o\'zim ham qilaman.', 'Terim sezgir, allergiya bo\'lmaydimi?', 'Ustangiz kim? Ishlaridan namuna bormi?',
          'Aksiyadan keyin narx ko\'tariladimi?', 'Bitta muolaja yetadimi yoki kurs kerakmi?', 'Uzoq ekan, yaqinroq joy topaman.',
          'Dugonam boshqa joyni maslahat berdi.'] },
  { id: 'xorijtalim', t: 'Xorijda ta\'lim', icon: 'globe', ask: 'Xorijda ta\'lim yoki konsalting sohasida',
    about: 'Qaror ota-ona bilan, uzun jarayon (hujjat, til sertifikati, viza). Ishonch va jarayonni aniq tushuntirish muhim.',
    focus: 'Ota-ona bilan muloqot, bosqichlarni tushuntirish, kafolat bermasdan ishonch uyg\'otish',
    script: 'Assalomu alaykum! Men Malika, «Study Abroad» markazidanman. Chet elda o\'qish bo\'yicha so\'rov qoldirgan ekansiz. Bir ' +
            'daqiqa vaqtingiz bormi? Koreya universitetlariga hujjat topshirish to\'liq xizmatimiz bir ming ikki yuz dollar: ' +
            'universitet tanlash, hujjatlar va viza bizdan. Farzandingiz hozir nechanchi sinfda yoki kursda?',
    obj: ['Hujjatlarni o\'zim ham topshira olaman.', 'Viza berilmasa pulim qaytadimi?', 'Farzandimni bir o\'zi uzoqqa jo\'natishga qo\'rqaman.',
          'Grant bo\'lsa boraman, pullik qimmat.', 'Tanishimning bolasi borib, qaytib keldi.', 'Til sertifikati hali yo\'q.',
          'Turkiya yoki Koreya — qaysi biri yaxshi, bilmayapmiz.'] },
  { id: 'it', t: 'IT va dasturiy mahsulot', icon: 'laptop', ask: 'IT yoki dasturiy mahsulot sohasida',
    about: 'Biznesga dastur sotish (CRM, hisob, kassa). Demo va bepul sinov orqali; qaror egasi — tadbirkor yoki buxgalter.',
    focus: 'Mahsulotni sodda tilda tushuntirish, demo uchrashuvga yozish, texnik qo\'rquvni yo\'qotish',
    script: 'Assalomu alaykum, Bobur Karimovichmi? Men Malika, «Smartup» kompaniyasidanman. Biz savdo va ombor hisobini yurituvchi ' +
            'dasturni o\'rnatamiz. Ikki daqiqa vaqtingiz bo\'lsa: hozir qoldiqlarni qanday hisoblaysiz — Excelda yoki daftarda? ' +
            'Dasturimiz oyiga to\'qqiz yuz ming so\'mdan, o\'rnatish va o\'qitish bepul.',
    obj: ['Bizda Excel bor, yetadi.', 'Xodimlarim dasturni o\'rganolmaydi.', 'Ma\'lumotlarimiz xavfsizmi?', 'Boshqa dasturdan ko\'chish qiyin.',
          'Internet o\'chsa nima bo\'ladi?', 'Avval bir oy bepul sinab ko\'raylik.', 'Hozirgi dasturimizdan nimasi yaxshi?'] },
  { id: 'moliya', t: 'Bank, kredit va sug\'urta', icon: 'bank', ask: 'Bank, kredit yoki sug\'urta sohasida',
    about: 'Qat\'iy qoidalar va skript; ishonch, shartlarni aniq va halol aytish majburiy. Ko\'p qo\'ng\'iroq, qisqa suhbat.',
    focus: 'Shartlarni aniq va halol aytish, qoidaga amal qilish, ko\'p qo\'ng\'iroqqa chidamlilik',
    script: 'Assalomu alaykum! Men Malika, «Ipak» bankidanman. Iste\'mol krediti bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Ellik million so\'mgacha kreditni garovsiz, yillik yigirma ikki foizdan, o\'ttiz olti oyga beramiz; ' +
            'ariza onlayn, javob bir kunda. Sizga qancha summa kerak?',
    obj: ['Foiz baland ekan, boshqa bankda kamroq.', 'Rasmiy ish joyim yo\'q, beriladimi?', 'Yashirin to\'lovlar bormi?',
          'Kredit tarixim yaxshi emas.', 'Hozircha shunchaki qiziqdim.', 'Sug\'urta majburiymi?', 'Muddatidan oldin yopsam jarima bormi?'] },
  { id: 'chakana', t: 'Chakana savdo va onlayn do\'kon', icon: 'bag', ask: 'Chakana savdo yoki onlayn do\'kon sohasida',
    about: 'Ko\'p buyurtma, kichik-o\'rta chek; tashlab ketilgan savatcha va qayta qo\'ng\'iroq. Tezlik va yetkazib berish muhim.',
    focus: 'Tez va aniq buyurtma qabul qilish, muddatli to\'lov, qo\'shimcha mahsulot taklif qilish',
    script: 'Assalomu alaykum! Men Malika, «Texnomart» onlayn do\'konidanman. Savatchangizda kir yuvish mashinasi qolib ketgan ekan. ' +
            'Bir daqiqa vaqtingiz bormi? Shu model hozir olti million sakkiz yuz ming so\'m, o\'n ikki oyga foizsiz bo\'lib to\'lash ' +
            'mumkin, shahar bo\'ylab yetkazib berish bepul. Buyurtmani rasmiylashtirib qo\'yaymi?',
    obj: ['Marketpleysda arzonroq ko\'rdim.', 'Yetkazib berish qachon? Ertaga kerak.', 'Original ekaniga kafolat bormi?',
          'Muddatli to\'lovga hujjat ko\'p kerakmi?', 'Yoqmasa qaytarsa bo\'ladimi?', 'Hozir pul yo\'q, maoshdan keyin.', 'Do\'konga borib o\'zim ko\'raman.'] },
  { id: 'ulgurji', t: 'Ulgurji savdo va distribyutsiya', icon: 'truck', ask: 'Ulgurji savdo yoki distribyutsiya sohasida',
    about: 'Do\'kon va korxonalarga sotuv: nasiya, narx va yetkazib berish shartlari; muntazam buyurtma — asosiy maqsad.',
    focus: 'Do\'kon egasi bilan muzokara, nasiya va shartlarni kelishish, muntazam buyurtma olish',
    script: 'Assalomu alaykum! Men Malika, «Sifat Distribution» kompaniyasidanman. Do\'koningizga ichimliklar yetkazib berish bo\'yicha ' +
            'qo\'ng\'iroq qildim. Ikki daqiqa vaqtingiz bormi? Bizda yuzdan ortiq mahsulot, buyurtma ertasi kuni yetkaziladi, birinchi ' +
            'buyurtmaga besh foiz chegirma va o\'n to\'rt kunlik nasiya bor. Hozir ichimlikni kimdan olyapsiz?',
    obj: ['Bizda yetkazib beruvchi bor, almashtirmaymiz.', 'Nasiyani o\'ttiz kun qilsangiz olaman.', 'Mahsulotingiz sotilmaydi, xaridor so\'ramaydi.',
          'Oldingi agent kelmay qo\'ygan edi.', 'Narxingiz bozordan qimmat.', 'Muddati o\'tgan mahsulotni qaytarib olasizmi?', 'Xo\'jayin yo\'q, keyin keling.'] },
  { id: 'fitnes', t: 'Fitnes va sport', icon: 'dumbbell', ask: 'Fitnes yoki sport sohasida',
    about: 'Abonement sotuvi: sinov mashg\'ulotiga taklif, mavsumiy (yanvar, bahor). Motivatsiya va qo\'rquvni yengish.',
    focus: 'Energiya, sinov mashg\'ulotiga yozish, «tashlab qo\'yaman» qo\'rquviga javob',
    script: 'Assalomu alaykum! Men Malika, «Fit Life» sport zalidanman. Abonement bo\'yicha so\'rov qoldirgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Uch oylik abonement bir million sakkiz yuz ming so\'m: trenajyor zali, basseyn va murabbiy bilan ikkita ' +
            'bepul mashg\'ulot ichida. Sizga qachon kelib zalni ko\'rish qulay?',
    obj: ['Uyda ham mashq qilsa bo\'ladi.', 'Boshlab, keyin tashlab qo\'yaman.', 'Yaqin atrofda arzonroq zal bor.', 'Murabbiyingiz professionalmi?',
          'Ayollar uchun alohida vaqt bormi?', 'Abonementni muzlatsa bo\'ladimi?', 'Hozir sog\'lig\'im ko\'tarmaydi.'] },
  { id: 'tamir', t: 'Ta\'mir, deraza va qurilish mollari', icon: 'hammer', ask: 'Ta\'mir yoki qurilish mollari sohasida',
    about: 'O\'lchov va smeta orqali sotiladi; mijoz 3–4 joydan narx oladi. Sifat va kafolatni asoslash hal qiladi.',
    focus: 'O\'lchovga yozish, sifatni asoslash, avans va kafolatni tushuntirish',
    script: 'Assalomu alaykum! Men Malika, «Akfa Plast» ustaxonasidanman. Plastik deraza bo\'yicha so\'rov qoldirgan ekansiz. Bir ' +
            'daqiqa vaqtingiz bormi? O\'lchovchimiz bepul boradi, standart deraza kvadrat metri bir million ikki yuz ming so\'mdan, ' +
            'o\'rnatish bilan, besh yil kafolat. O\'lchovchi qaysi kuni borsa qulay?',
    obj: ['Usta tanishim arzonroq qiladi.', 'Profili qaysi davlatniki?', 'Qishda o\'rnatsa bo\'ladimi?', 'Avans bermayman, ishdan keyin to\'layman.',
          'Ta\'mir hali boshlanmagan.', 'Uch joydan narx olib, solishtiraman.', 'Muddat qancha? Uyda bolalar bor.'] },
  { id: 'info', t: 'Onlayn kurslar va ekspertlar', icon: 'play', ask: 'Onlayn kurslar yoki ekspert loyihalari sohasida',
    about: 'Vebinar yoki bepul darsdan keyin sotuv; ko\'p lid, tez qaror, bo\'lib to\'lash. Ishonch — muallif natijasi bilan.',
    focus: 'Tez qo\'ng\'iroq, ehtiyojni aniqlash, bo\'lib to\'lash va kafolatni halol tushuntirish',
    script: 'Assalomu alaykum! Men Malika, «Marketing Pro» onlayn maktabidanman. Bepul vebinarimizda qatnashgan ekansiz. Bir daqiqa ' +
            'vaqtingiz bormi? Sakkiz haftalik targetolog kursi bir million to\'qqiz yuz ming so\'m, oxirida amaliyot va ishga ' +
            'joylashishda yordam. Hozir qaysi sohada ishlayapsiz?',
    obj: ['YouTube\'da bepul darslar bor.', 'Kursdan keyin ish topolmasam-chi?', 'Vaqtim kam, ulgurmayman.',
          'Avval boshqa kurs olib, foydasi bo\'lmagan.', 'Bo\'lib to\'lash bormi?', 'Muallifingiz o\'zi natija qilganmi?', 'Kompyuterim yo\'q, telefonda o\'qisa bo\'ladimi?'] }
];

const FORMATS = [['ofis', 'Ofisda'], ['gibrid', 'Gibrid'], ['masofaviy', 'Masofaviy']];
const EMPLOYMENT = [['full', 'To\'liq kun'], ['part', 'Yarim kun'], ['project', 'Loyiha / frilans']];
const EXP_REQ = [['', 'Talab qilinmaydi'], ['1', '1 yildan'], ['3', '3 yildan']];

const SPHERE_BY = {}, GROUP_BY = {}, PROF_BY = {}, IND_BY = {};
SPHERES.forEach((x) => { SPHERE_BY[x.id] = x; });
GROUPS.forEach((x) => { GROUP_BY[x.id] = x; });
PROFS.forEach((x) => { PROF_BY[x.id] = x; });
INDUSTRIES.forEach((x) => { IND_BY[x.id] = x; });

function prof(id) { return PROF_BY[id] || null; }
function ind(id) { return IND_BY[id] || null; }
function profsOf(sphere) { return PROFS.filter((p) => p.sphere === sphere); }
// Tarmoq nomi kasb nomiga qo'shiladimi (sotuvda — ha: «Sotuv menejeri — Klinika va tibbiyot»).
function vacTitle(profId, indId) {
  const p = prof(profId), i = ind(indId);
  if (!p) return '';
  if (p.sphere !== 'sales' || !i) return p.t;
  // «Turizm (travel)» → «turizm», «IT va dasturiy mahsulot» → «IT» (qisqartma katta harfda qoladi).
  let w = i.t.split(/,| va /)[0].replace(/\s*\(.*\)$/, '').trim();
  if (w !== w.toUpperCase()) w = w.toLowerCase();
  return p.t.replace(/\s*\(.*\)$/, '') + ' — ' + w;
}
function low(s) {
  return String(s || '').toLowerCase().replace(/[ʻʼ'`‘’]/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}
// Qidiruv: «target», «смм», «mobilograf» → kasblar (nom, qisqa tavsif, muqobil nomlar bo'yicha).
function findProfs(q) {
  const s = low(q);
  if (s.length < 2) return [];
  return PROFS.map((p) => {
    const t = low(p.t), alts = p.alt.map(low);
    const score = t.indexOf(s) === 0 ? 3 : alts.some((a) => a.indexOf(s) === 0) ? 2 : (t.indexOf(s) >= 0 || alts.some((a) => a.indexOf(s) >= 0)) ? 1
      : low(p.s).indexOf(s) >= 0 ? 0.5 : 0;
    return { p, score };
  }).filter((x) => x.score).sort((a, b) => b.score - a.score).map((x) => x.p);
}
function findInds(q) {
  const s = low(q);
  if (s.length < 2) return [];
  return INDUSTRIES.filter((i) => low(i.t).indexOf(s) >= 0 || low(i.ask).indexOf(s) >= 0);
}

// Sozlamaga bog'liq savol yoki topshiriq (profilda `when`) shu vakansiyada beriladimi. Sayt muharriri shundan o'qiydi;
// bot `when` ning o'zini ishlatadi — ikkalasi bir xil ekanini web/test/hr.mjs tekshiradi.
function askOn(k, c) {
  const r = c.region || '';
  if (k === 'tech') return !!c.techNeeded;
  if (k === 'city') return !c.techNeeded && !r;
  if (k === 'region') return !!r;
  if (k === 'commute') return !!r && r !== 'any' && r !== 'toshkent_sh' && r !== 'toshkent_v' && !c.techNeeded;
  if (k === 'tj') return !!c.tjAsk;
  if (k === 'ru' || k === 'ru_voice' || k === 'video_ru') return !!c.ruRequired;
  if (k === 'indexp') return !!IND_BY[c.ind];
  return true;                                              // pay: tugma yoki raqam bilan — baribir so'raladi
}

module.exports = { askOn, SPHERES, GROUPS, PROFS, INDUSTRIES, FORMATS, EMPLOYMENT, EXP_REQ, SPHERE_BY, GROUP_BY, PROF_BY, IND_BY,
  prof, ind, profsOf, vacTitle, findProfs, findInds };

window.HRCatalog = module.exports;
})();
