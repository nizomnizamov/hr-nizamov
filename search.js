// hr-nizamov/build.mjs yaratgan (manba: web/lib/hr-search.js) — qo'lda tahrirlamang.
(function () {
var module = { exports: {} };
'use strict';
/* HR | Nizamov — AI qidiruv. HR kerakli nomzodni oddiy so'z bilan yozadi
   («Chilonzor yoki Yunusoboddan, 20–30 yosh, rus tilini biladigan, 6 mln gacha so'raydigan»),
   AI matnni SHARTLARGA aylantiradi, mos nomzodlarni esa KOD topadi va saralaydi.

   Nima AI ga boradi: faqat HR yozgan so'rov matni va vakansiyalar ro'yxati (id, nom, shahar).
   Nomzodlarning ismi, telefoni va javoblari AI ga BORMAYDI: ro'yxat brauzerda, shu fayldagi `rankItems` bilan
   saralanadi. OpenRouter'da `data_collection: deny`. AI ishlamasa (kalit yo'q, limit, tarmoq) — oddiy qidiruv qoladi.

   Bitta manba, uch joyda ishlaydi:
     web/lib/hr-search.js                          — Node sinovi (web/test/hr.mjs);
     supabase/functions/_shared/_gen/hr-search.js  — hr-api (`POST /api/hr/find`), site/build.mjs ESM ga o'giradi;
     hr-nizamov/dist/search.js                     — sayt (window.HRSearch), hr-nizamov/build.mjs o'raydi.
   Shuning uchun `require` ishlatmang. */

const AI_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Tez va arzon model birinchi, javob bermasa — zaxira (HR bot bilan bir xil tartib, web/lib/hr-ai.js).
// Sinov (2026-12-11, 7 ta o'zbek/rus so'rov): Gemini 2.5 Flash-Lite ~0,8 s; GPT-6 Luna ~2,2 s, eng aniq — zaxira.
const SEARCH_MODELS = ['google/gemini-2.5-flash-lite', 'openai/gpt-6-luna'];
const SEARCH_TIMEOUT_MS = 9000;
const SEARCH_PER_DAY = 400;   // butun tizim bo'yicha kunlik chegara (1 so'rov ≈ $0.0002; kalitning o'zida ham $ limit bor)

const EXP_CODES = ['cc', 'sales', 'other', 'none'];
const RU_OK = { free: ['free'], work: ['free', 'work'], weak: ['free', 'work', 'weak'] };
const SHIFT_OK = { full: ['full'], half: ['half', 'full'], eve: ['eve', 'full'] };
const NEAR_OK = ['city', 'near'];
// Holat guruhlari — saytdagi ish navbatlari bilan bir xil.
const STATUS_GROUPS = { new: ['new'], call: ['lead', 'part'], talk: ['invited', 'came'], reserve: ['reserve'], hired: ['hired'], out: ['out', 'left'] };
// Holat aytilmasa — faqat faol nomzodlar (rad etilgan, ketgan va ishga olingan chiqmaydi; chipni olib tashlasa chiqadi).
const ACTIVE = ['lead', 'part', 'new', 'invited', 'came', 'reserve'];
// Saralashdagi og'irlik: hudud va tajriba — eng muhimi.
const WEIGHT = { places: 3, exp: 3, age: 2, pay: 2, ru: 2, score: 2, words: 2, shift: 1, near: 1, voice: 1 };
const SOFT = Object.keys(WEIGHT);
// Jins (lotin, kirill → lotin): qiz, ayol, xotin-qiz, yigit, erkak, o'g'il bola, девушка, женщина, парень, мужчина.
// Lavozim va umumiy so'z — matndan qidirilmaydi (tajriba maydoni bor): operator, sotuvchi, nomzod, ishchi.
const ROLE_WORD = /^(operator|sotuvchi|prodaves|menejer|manager|nomzod|kandidat|ishchi|xodim|sotrudnik)\w*$/;
const GENDER = /\b(qiz|qizlar|ayol|ayollar|xotin|yigit|yigitlar|erkak|erkaklar|ogil|devushk|jenshin|paren|mujchin|mujskoy|jenskiy|female|male)/;

const SEARCH_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['places', 'age_min', 'age_max', 'pay_min_mln', 'pay_max_mln', 'exp', 'russian', 'shift', 'near',
    'statuses', 'score_min', 'voice', 'vacancy', 'days', 'keywords', 'sort', 'ignored'],
  properties: {
    places: { type: 'array', items: { type: 'string' }, description: 'Tuman, shahar yoki viloyat nomlari — har biri alohida' },
    age_min: { type: 'integer', description: '0 — chegara yo\'q' },
    age_max: { type: 'integer', description: '0 — chegara yo\'q' },
    pay_min_mln: { type: 'number', description: 'million so\'m, 0 — chegara yo\'q' },
    pay_max_mln: { type: 'number', description: 'million so\'m, 0 — chegara yo\'q' },
    exp: { type: 'array', items: { type: 'string', enum: EXP_CODES } },
    russian: { type: 'string', enum: ['', 'free', 'work', 'weak'] },
    shift: { type: 'string', enum: ['', 'full', 'half', 'eve'] },
    near: { type: 'boolean' },
    statuses: { type: 'array', items: { type: 'string', enum: Object.keys(STATUS_GROUPS) } },
    score_min: { type: 'integer', description: '0 — chegara yo\'q' },
    voice: { type: 'boolean' },
    vacancy: { type: 'string', description: 'vakansiya id si yoki bo\'sh' },
    days: { type: 'integer', description: '0 — chegara yo\'q' },
    keywords: { type: 'array', items: { type: 'string' } },
    sort: { type: 'string', enum: ['fit', 'new', 'pay'] },
    ignored: { type: 'array', items: { type: 'string' } }
  }
};

// Tizim xabari so'rovga bog'liq emas (kesh uchun) — so'rov va vakansiyalar faqat foydalanuvchi xabarida.
const SEARCH_SYSTEM = [
  'Sen ishga olish tizimidagi qidiruv yordamchisisan. HR menejer kerakli nomzodni oddiy so\'z bilan yozadi',
  '(o\'zbek lotin, o\'zbek kirill yoki rus tilida). Vazifang — so\'rovni sxemadagi shartlarga aylantirish.',
  'Nomzodlarni sen ko\'rmaysan, faqat shartlarni to\'ldirasan.',
  'ENG MUHIM QOIDA: faqat so\'rovda SO\'Z BILAN AYTILGAN shartni yoz, hech narsani taxmin qilma va «odatda shunday» deb qo\'shma.',
  'Aytilmagan maydon: son — 0, ro\'yxat — [], matn — "", voice va near — false. Masalan: grafik aytilmasa shift — "";',
  'holat aytilmasa statuses — []; vakansiya nomi yoki shahri bilan aytilmasa vacancy — ""; tajriba aytilmasa exp — [].',
  'Misol: «Chilonzordan 25 yoshgacha» → places ["Chilonzor"], age_max 25, qolgan hamma maydon bo\'sh.',
  'Qoidalar:',
  '- places: tuman, shahar yoki viloyat nomlari, so\'rovda yozilganidek («Chilonzor», «Yunusobod», «Samarqand»). Bir nechta bo\'lsa — har biri alohida.',
  '- age_min, age_max: «20–30 yosh» → 20 va 30; «25 dan katta» → 25 va 0; «30 gacha» → 0 va 30. «Yosh» kabi noaniq so\'z — 0.',
  '- pay_min_mln, pay_max_mln: nomzod so\'raydigan oylik, million so\'mda («6 mln gacha» → pay_max_mln 6; «500 ming» → 0.5).',
  '- exp: cc — call centerda yoki operator bo\'lib ISHLAGAN (vakansiya operator bo\'lgani tajriba degani emas); sales — sotuv, savdo, sotuvchi, menejer; other — boshqa soha; none — tajribasiz.',
  '  Sohasiz «tajribali» → ["cc","sales","other"]. «Tajribasiz ham bo\'ladi» — exp bo\'sh qoladi.',
  '- russian: free — erkin, mukammal; work — «rus tilini biladigan», bemalol gaplashadi; weak — ozgina tushunsa ham bo\'ladi.',
  '- shift: full — to\'liq kun; half — yarim kun; eve — kechki smena.',
  '- near: «yaqin yashaydigan», «uzoqdan qatnamaydigan» → true.',
  '- statuses: new — yangi, hali ko\'rilmagan; call — hali qo\'ng\'iroq qilinmagan, anketani chala qoldirgan; talk — suhbatga chaqirilgan',
  '  yoki kelgan; reserve — zaxiradagi; hired — ishga olingan; out — rad etilgan yoki ketgan.',
  '- score_min: «kuchli», «eng yaxshi» → 70; «yaxshi» → 50.',
  '- voice: «ovozli javob yuborgan», «ovozi bor» → true.',
  '- vacancy: faqat vakansiya nomi yoki shahri aniq aytilsa («Samarqanddagi vakansiyaga») — uning id si, aks holda "".',
  '- days: «bugun» → 1; «shu hafta», «oxirgi hafta» → 7; «shu oy» → 30.',
  '- keywords: yuqoridagi maydonlarga tushmaydigan, nomzod javobi yoki izohida uchrashi mumkin bo\'lgan aniq so\'zlar',
  '  (kasb, ko\'nikma, til: «kassir», «ingliz tili», «bank», «Excel»). 1–2 so\'zli, ko\'pi bilan 5 ta. Umumiy so\'z («yaxshi», «nomzod») — yo\'q.',
  '- sort: fit — eng mosi birinchi (odatiy); new — «yangi kelganlar», «oxirgi kelganlar»; pay — «kam maosh so\'raydigan».',
  '- ignored: tizimda maydoni yo\'q yoki tekshirib bo\'lmaydigan talablar, so\'rovdagi so\'z bilan qisqa: jinsi («qiz», «ayol», «yigit»,',
  '  «девушка»), millati, dini, tashqi ko\'rinishi, oilaviy holati, xarakteri («kirishimli», «mas\'uliyatli»). Bular FAQAT ignored ga',
  '  tushadi, keywords ga hech qachon. Jins yoki millatni ism yoki yozuvdan taxmin qilma.',
  '- Qidirilayotgan lavozim («operator kerak», «нужен оператор», «sotuvchi qidiryapman») — shart EMAS: exp, keywords va vacancy',
  '  bo\'sh qoladi. exp faqat «ishlagan», «tajribasi bor», «опыт» kabi so\'z bilan aytilganda.',
].join('\n');

function oneLine(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n || 200); }

// Bitta so'rov tanasi (sinovda ham tekshiriladi): faqat so'rov matni va vakansiyalar.
function buildSearchBody(q, vacs) {
  const user = {
    request: oneLine(q, 400),
    vacancies: (vacs || []).slice(0, 30).map((v) => ({ id: String(v.id), title: oneLine(v.title, 80), city: oneLine(v.city, 40) }))
  };
  return {
    models: SEARCH_MODELS,
    messages: [{ role: 'system', content: SEARCH_SYSTEM }, { role: 'user', content: JSON.stringify(user) }],
    max_tokens: 500,
    // temperature YO'Q: Claude Haiku 5.5 va GPT-6 Luna uni rad etadi, `require_parameters` bilan OpenRouter ularni
    // zaxiradan chiqarib tashlaydi (2026-12-11 tekshirilgan). Barqarorlikni qat'iy sxema beradi.
    provider: { require_parameters: true, data_collection: 'deny' },
    response_format: { type: 'json_schema', json_schema: { name: 'hr_search', strict: true, schema: SEARCH_SCHEMA } }
  };
}

/* Model javobini tekshirib, shartlarga aylantiradi. Yaroqsiz qiymat — tashlanadi (aytilmagan deb olinadi).
   ctx: { vacs: [id...], findPlace(text) → {region, district} | null }.
   Joy nomi topilmasa — «hisobga olinmadi» ro'yxatiga tushadi (HR ko'radi). */
function parseSearchReply(content, ctx) {
  let j = null;
  try { j = typeof content === 'string' ? JSON.parse(content) : content; } catch (e) { return null; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
  ctx = ctx || {};
  const int = (x, lo, hi) => { const n = Math.round(Number(x) || 0); return n >= lo && n <= hi ? n : null; };
  const arr = (x) => (Array.isArray(x) ? x : []);
  const pick = (x, allowed) => arr(x).map(String).filter((v, i, a) => allowed.indexOf(v) >= 0 && a.indexOf(v) === i);
  const ignored = arr(j.ignored).map((s) => oneLine(s, 60)).filter(Boolean).slice(0, 6);
  const places = [];
  arr(j.places).slice(0, 8).forEach((s) => {
    s = oneLine(s, 40);
    if (!s) return;
    const p = ctx.findPlace ? ctx.findPlace(s) : null;
    if (!p || !p.region) { ignored.push(s); return; }
    if (!places.some((x) => x.region === p.region && x.district === (p.district || ''))) places.push({ region: p.region, district: p.district || '' });
  });
  let ageMin = int(j.age_min, 14, 80), ageMax = int(j.age_max, 14, 80);
  if (ageMin && ageMax && ageMin > ageMax) { const t = ageMin; ageMin = ageMax; ageMax = t; }
  const mln = (x) => { const n = Number(x) || 0; return n >= 0.1 && n <= 300 ? Math.round(n * 1e6) : null; };
  let payMin = mln(j.pay_min_mln), payMax = mln(j.pay_max_mln);
  if (payMin && payMax && payMin > payMax) { const t = payMin; payMin = payMax; payMax = t; }
  const vacs = (ctx.vacs || []).map(String);
  // Jinsga oid so'z filtr bo'lmaydi — model adashib keywords ga qo'ysa ham «hisobga olinmadi» ga o'tadi.
  const words = [];
  arr(j.keywords).forEach((s) => {
    s = oneLine(s, 30).toLowerCase();
    if (s.length < 2 || words.indexOf(s) >= 0) return;
    const fs = fold(s);
    if (GENDER.test(fs)) ignored.push(s);
    else if (!ROLE_WORD.test(fs)) words.push(s);
  });
  words.splice(5);
  return {
    places,
    ageMin, ageMax, payMin, payMax,
    exp: pick(j.exp, EXP_CODES),
    ru: RU_OK[j.russian] ? String(j.russian) : '',
    shift: SHIFT_OK[j.shift] ? String(j.shift) : '',
    near: j.near === true,
    statuses: pick(j.statuses, Object.keys(STATUS_GROUPS)),
    active: true,
    scoreMin: int(j.score_min, 1, 100),
    voice: j.voice === true,
    vac: vacs.indexOf(String(j.vacancy || '')) >= 0 ? String(j.vacancy) : '',
    days: int(j.days, 1, 366),
    words,
    sort: ['new', 'pay'].indexOf(j.sort) >= 0 ? j.sort : 'fit',
    ignored: ignored.filter((s, i, a) => a.indexOf(s) === i)
  };
}

/* input: { key, q, vacs: [{id, title, city}], findPlace, fetch?, url?, timeoutMs? }
   Qaytaradi: { crit, ms, model } yoki null. Hech qachon xato tashlamaydi. */
async function aiSearch(input) {
  const key = String((input && input.key) || '').trim();
  const q = oneLine(input && input.q, 400);
  if (!key || q.length < 2) return null;
  const f = input.fetch || (typeof fetch === 'function' ? fetch : null);
  if (!f) return null;
  const t0 = Date.now();
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), input.timeoutMs || SEARCH_TIMEOUT_MS) : null;
  try {
    const r = await f(input.url || AI_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'X-Title': 'HR Nizamov qidiruv' },
      body: JSON.stringify(buildSearchBody(q, input.vacs)),
      signal: ctl ? ctl.signal : undefined
    });
    if (!r || !r.ok) return null;
    const d = await r.json();
    const ch = d && d.choices && d.choices[0];
    if (!ch || ch.error) return null;
    let content = ch.message && ch.message.content;
    if (Array.isArray(content)) content = content.map((p) => (p && p.text) || '').join('');
    const crit = parseSearchReply(content, { vacs: (input.vacs || []).map((v) => v.id), findPlace: input.findPlace });
    if (!crit) return null;
    return { crit, ms: Date.now() - t0, model: String(d.model || '') };
  } catch (e) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/* ---------- saralash (brauzerda; sinovda ham) ---------- */

// Kirill → lotin, apostrof va katta harfsiz: «Кассир», «kassir», «KASSIR» bir xil topiladi.
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya',
  ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
function fold(s) {
  return String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, (ch) => (CYR[ch] != null ? CYR[ch] : ch))
    .replace(/[ʻʼ'`‘’]/g, '').replace(/\s+/g, ' ');
}

// Shart bormi (chip olib tashlansa — bo'sh/null bo'ladi).
function has(c, k) {
  switch (k) {
    case 'places': case 'exp': case 'words': return !!(c[k] && c[k].length);
    case 'age': return !!(c.ageMin || c.ageMax);
    case 'pay': return !!(c.payMin || c.payMax);
    case 'ru': case 'shift': return !!c[k];
    case 'near': case 'voice': return c[k] === true;
    case 'score': return !!c.scoreMin;
    default: return false;
  }
}
function softKeys(c) { return SOFT.filter((k) => has(c, k)); }

// Bitta shart bitta nomzodga: 1 — mos, 0 — mos emas, null — nomzod bu haqda aytmagan.
function check(it, c, k) {
  switch (k) {
    case 'places': {
      if (!it.region) return null;
      let maybe = false;
      for (const p of c.places) {
        if (it.region !== p.region) continue;
        if (!p.district || it.district === p.district) return 1;
        if (!it.district) maybe = true;
      }
      return maybe ? null : 0;
    }
    case 'age': if (!it.age) return null; return (!c.ageMin || it.age >= c.ageMin) && (!c.ageMax || it.age <= c.ageMax) ? 1 : 0;
    case 'pay': if (!it.pay) return null; return (!c.payMin || it.pay >= c.payMin) && (!c.payMax || it.pay <= c.payMax) ? 1 : 0;
    case 'exp': if (!it.exp) return null; return c.exp.indexOf(it.exp) >= 0 ? 1 : 0;
    case 'ru': if (!it.ru) return null; return RU_OK[c.ru].indexOf(it.ru) >= 0 ? 1 : 0;
    case 'shift': if (!it.shift) return null; return SHIFT_OK[c.shift].indexOf(it.shift) >= 0 ? 1 : 0;
    case 'near': if (!it.reach) return null; return NEAR_OK.indexOf(it.reach) >= 0 ? 1 : 0;
    case 'score': return it.score >= c.scoreMin ? 1 : 0;
    case 'voice': return it.voice > 0 ? 1 : 0;
    case 'words': {
      if (it._fold == null) it._fold = fold([it.about, (it.extra || []).map((x) => x.t).join(' '), it.note, it.leadNote, it.payT].join(' ')).trim();
      // Erkin matnda so'z yo'qligi — «mos emas» degani emas (ko'pchilik o'zi haqida yozmagan): topilsa mos, topilmasa noma'lum.
      return it._fold && c.words.some((w) => it._fold.indexOf(fold(w)) >= 0) ? 1 : null;
    }
    default: return null;
  }
}

// Qat'iy shartlar (navbat, vakansiya, sana) — mos kelmasa nomzod umuman chiqmaydi.
function passHard(it, c, now) {
  if (c.statuses && c.statuses.length) {
    if (!c.statuses.some((g) => STATUS_GROUPS[g].indexOf(it.status) >= 0)) return false;
  } else if (c.active && ACTIVE.indexOf(it.status) < 0) return false;
  if (c.vac && it.vac !== c.vac) return false;
  if (c.days) {
    const t = Date.parse(it.at || '');
    if (!(t >= (now || Date.now()) - c.days * 864e5)) return false;
  }
  return true;
}

/* Nomzodlarni shartga mosligi bo'yicha saralaydi.
   Qaytaradi: [{ it, fit (0..1), full (hamma shart mos), good (birorta shartga zid emas — ba'zisini aytmagan bo'lishi mumkin),
   ok: [kalit], bad: [kalit], unk: [kalit] }] — eng mosi birinchi.
   Birorta sharti ham tasdiqlanmagan yoki mosligi 30% dan past nomzod chiqmaydi. Noma'lum (nomzod aytmagan) shart — qisman hisoblanadi. */
function rankItems(items, c, opt) {
  opt = opt || {};
  const keys = softKeys(c);
  const total = keys.reduce((s, k) => s + WEIGHT[k], 0);
  const out = [];
  (items || []).forEach((it) => {
    if (!passHard(it, c, opt.now)) return;
    const r = { it, fit: 1, full: true, good: true, ok: [], bad: [], unk: [] };
    if (keys.length) {
      let got = 0, sure = 0;
      keys.forEach((k) => {
        const v = check(it, c, k);
        if (v === 1) { r.ok.push(k); got += WEIGHT[k]; sure += WEIGHT[k]; }
        else if (v === 0) r.bad.push(k);
        else { r.unk.push(k); got += WEIGHT[k] * 0.35; }
      });
      r.fit = got / total;
      if (!sure || r.fit < 0.3) return;
      r.good = !r.bad.length;
      r.full = r.good && !r.unk.length;
    }
    out.push(r);
  });
  // Avval birorta shartga zid bo'lmaganlar («mos»), keyin qisman moslar; ichida — moslik, keyin ball.
  const by = {
    fit: (a, b) => (b.good - a.good) || b.fit - a.fit || b.it.score - a.it.score,
    new: (a, b) => (a.it.at < b.it.at ? 1 : a.it.at > b.it.at ? -1 : b.fit - a.fit),
    pay: (a, b) => (a.it.pay || 9e9) - (b.it.pay || 9e9) || b.fit - a.fit
  };
  return out.sort(by[c.sort] || by.fit);
}

// Kunlik hisoblagich kaliti (Toshkent sanasi).
function dayKey(now) { return new Date((now || Date.now()) + 5 * 3600 * 1000).toISOString().slice(0, 10); }

module.exports = {
  aiSearch, buildSearchBody, parseSearchReply, rankItems, softKeys, check, fold, dayKey,
  SEARCH_SCHEMA, SEARCH_MODELS, SEARCH_PER_DAY, SEARCH_TIMEOUT_MS, STATUS_GROUPS, ACTIVE, WEIGHT
};

window.HRSearch = module.exports;
})();
