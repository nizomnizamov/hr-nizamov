/* HR | Nizamov — ishga olish platformasi (2026-12-11, v3: hh uslubi — soha → kasb → tarmoq).
   Sahifalar: Katalog (bosh sahifa: kasblar va tarmoqlar kartochkalari, global qidiruv; kasb va tarmoq sahifalari) ·
   Vakansiyalar (doska va filtrlar, ochish ustasi, muharrir) · Nomzodlar (qidiruv, kasb bo'yicha, ro'yxat yoki kartochka,
   nomzod oynasi) · Hisobot. Kasblar katalogi — web/lib/hr-catalog.js (catalog.js): bot ham shundan o'qiydi.
   Sozlamalar — foydalanuvchi menyusida: bot, xabarnoma, Telegram baza, jamoa, parol. Vakansiya ochish va tahrirlash —
   Vakansiyalar sahifasida. 2026-12-11 dan alohida mahsulot: Call Center OS'da HR qismi yo'q (server ichkarida umumiy).
   Ball (0–100) va holat serverda hisoblanadi: web/lib/hr-profiles.js → talentProfile. Filtr va hisobot brauzerda. */
(function () {
  "use strict";
  var CFG = window.HRN_CONFIG || {};
  var CAT = window.HRCatalog || { SPHERES: [], GROUPS: [], PROFS: [], INDUSTRIES: [], FORMATS: [], EMPLOYMENT: [], EXP_REQ: [], SPHERE_BY: {}, GROUP_BY: {},
    PROF_BY: {}, IND_BY: {}, findProfs: function () { return []; }, findInds: function () { return []; }, vacTitle: function () { return ""; } };
  var DEMO = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]demo\b/.test(location.search);
  var sb = DEMO ? null : window.supabase.createClient(CFG.url, CFG.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "ccos-auth" }
  });

  /* ================= yordamchilar ================= */
  function h(tag, a) {
    var e = document.createElement(tag);
    if (a) for (var k in a) {
      var v = a[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "style") e.style.cssText = v;
      else if (k === "html") e.innerHTML = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, k) {
    if (k == null || k === false) return;
    if (Array.isArray(k)) { k.forEach(function (x) { add(e, x); }); return; }
    e.appendChild(k.nodeType ? k : document.createTextNode(String(k)));
  }
  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5"/>',
    down: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    out: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M14 7l3 3"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    dn: '<path d="M6 9l6 6 6-6"/>',
    spark: '<path d="M11 3.5l1.7 4.8 4.8 1.7-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    // 2026-12-11: katalog belgilari (kasb va tarmoq) va interfeys
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    headset: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 15a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2zM3 15a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2z"/><path d="M19 17v1a3 3 0 0 1-3 3h-3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    type: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    mobile: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
    film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4M3 12h18"/>',
    pen: '<path d="M12 19l7-7 3 3-7 7zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 11h2M14 11h2"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    plane: '<path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3l-4.5 4 .5 8L14 21.5l-2.5-7.5-3 3v2.5L7 21l-1.5-3L2.5 16.5 4 15h2.5z"/>',
    sofa: '<path d="M20 9V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v2"/><path d="M2 11a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><path d="M4 18v2M20 18v2"/>',
    cap: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    food: '<path d="M4 3v8a3 3 0 0 0 3 3v7M7 3v6M10 3v8a3 3 0 0 1-3 3"/><path d="M17 21V3c-2 0-4 2.5-4 6.5S15 14 17 14"/>',
    car: '<path d="M5 17H3v-5l2-5h14l2 5v5h-2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5M3 12h18"/>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    dumbbell: '<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
    hammer: '<path d="M15 12l-8.5 8.5a2.1 2.1 0 0 1-3-3L12 9"/><path d="M17.6 15L22 10.6M20.9 11.7l-6.6-6.6a2 2 0 0 0-2.8 0L10 6.6l7.4 7.4z"/>',
    play: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'
  };
  function icon(n) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "1.8"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true"); s.innerHTML = ICONS[n] || ""; return s;
  }
  function esc(x) { return String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function tk(iso) { var d = new Date(iso); return isNaN(d) ? null : new Date(d.getTime() + 5 * 3600e3); } // Toshkent vaqti
  function p2(n) { return String(n).padStart(2, "0"); }
  function dmy(iso) { var t = tk(iso); return t ? p2(t.getUTCDate()) + "." + p2(t.getUTCMonth() + 1) + "." + t.getUTCFullYear() : ""; }
  function dm(iso) { var t = tk(iso); return t ? p2(t.getUTCDate()) + "." + p2(t.getUTCMonth() + 1) : ""; }
  function hm(iso) { var t = tk(iso); return t ? p2(t.getUTCHours()) + ":" + p2(t.getUTCMinutes()) : ""; }
  function dayKey(iso) { var t = tk(iso); return t ? t.toISOString().slice(0, 10) : ""; }
  function mln(n) { return n ? String(Math.round(n / 1e5) / 10).replace(".", ",") + " mln" : ""; }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function norm(s) { return String(s || "").toLowerCase().replace(/[ʻʼ'`‘’]/g, "").replace(/ё/g, "е"); }
  function initials(n) { var p = String(n || "?").trim().split(/\s+/); return ((p[0] || "?")[0] + (p[1] ? p[1][0] : "")).toUpperCase(); }
  function tel(p) { return "tel:" + String(p || "").replace(/[^\d+]/g, ""); }
  function count(arr, fn) { var o = {}; arr.forEach(function (x) { var k = fn(x); if (k == null || k === "") return; o[k] = (o[k] || 0) + 1; }); return o; }
  function median(a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function enc(x) { return encodeURIComponent(x); }

  /* ================= lug'at ================= */
  var ST = { lead: "Qo'ng'iroq kerak", part: "Anketa yarim", new: "Yangi", invited: "Suhbatga chaqirildi", came: "Suhbatga keldi",
    hired: "Ishga olindi", reserve: "Zaxirada", out: "Rad etildi", left: "Ketdi" };
  var ST_CLS = { new: "new", invited: "acc", came: "acc", hired: "good", out: "bad", left: "bad" };
  // Ish navbatlari — har biri HR ning bitta ishi.
  var TABS = [
    { k: "all", t: "Hammasi" }, { k: "new", t: "Yangi", st: ["new"] }, { k: "call", t: "Qo'ng'iroq", st: ["lead", "part"] },
    { k: "talk", t: "Suhbat", st: ["invited", "came"] }, { k: "reserve", t: "Zaxira", st: ["reserve"] },
    { k: "hired", t: "Ishga olindi", st: ["hired"] }, { k: "out", t: "Rad", st: ["out", "left"] }
  ];
  var TAB = {}; TABS.forEach(function (t) { TAB[t.k] = t; });
  function lvl(s) { return s >= 70 ? 1 : s >= 50 ? 2 : s >= 30 ? 3 : 4; }
  var LVL_T = { 1: "Kuchli", 2: "Yaxshi", 3: "O'rtacha", 4: "Zaif" };
  // Tajriba: sotuv va call-markaz kasblarida — qayerda ishlagan; katalogning boshqa kasblarida — kasbda necha yil.
  var EXP = { cc: "Call center", sales: "Sotuv", other: "Boshqa soha", none: "Tajribasiz", "3+": "3+ yil", "1-3": "1–3 yil", "<1": "1 yilgacha" };
  var EXP_L = { cc: "Call center tajribasi bor", sales: "Sotuv tajribasi bor", other: "Boshqa sohada ishlagan", none: "Tajribasi yo'q",
    "3+": "Kasbda 3 yildan ko'p", "1-3": "Kasbda 1–3 yil", "<1": "Kasbda 1 yilgacha" };
  var RU = { free: "Erkin", work: "Bemalol gaplashadi", weak: "Tushunadi, gapirishi qiyin", no: "Bilmaydi" };
  var SHIFT = { full: "To'liq kun", half: "Faqat yarim kun", eve: "Faqat kechqurun", no: "Grafik mos emas" };
  var REACH = { city: "Shaharning o'zida", near: "Yaqin tumandan", other: "Boshqa viloyatda", far: "Qatnash qiyin", out: "Chet elda" };
  var STAB = { "<3": "3 oydan kam", "3-6": "3–6 oy", "6-12": "6–12 oy", "12+": "1 yildan ko'p" };
  var SRC = { bot: "Telegram bot", "meta-forma": "Meta forma", "insta-forma": "Instagram forma", boshqa: "Boshqa" };
  var ROLE = { admin: "Administrator", hr: "HR", member: "Xodim", editor: "Xodim" };
  var EV = { start: "Botni boshladi", done: "Anketani tugatdi", decision: "Qaror", decide: "Qaror", stage: "Holat o'zgardi", note: "Izoh yozildi",
    rate: "Baho qo'yildi", base_add: "Telegram bazaga joylandi", base_remove: "Telegram bazadan olindi", invite: "Suhbatga taklif yuborildi",
    invite_answer: "Taklifga javob berdi", lead_import: "Jadvaldan qo'shildi", lead_update: "Jadval ma'lumoti yangilandi", lead_merge: "Botda anketani davom ettirdi",
    nudge: "Eslatma yuborildi", say: "HR xabar yozdi", question: "Nomzod savol yozdi", stop: "Anketa to'xtadi", restart: "Qayta boshladi" };
  var DEC = { skrining: "suhbatga", zaxira: "zaxira", rad: "rad", kelmadi: "kelmadi" };
  function srcG(it) { return /^(bot|reklama|target|insta)$/.test(it.src) ? "bot" : SRC[it.src] ? it.src : "boshqa"; }
  function regT(v) { var r = S.regionBy[v]; return r ? r.t : v || ""; }
  function place(it) { return it.district || regT(it.region) || ""; }
  // Kasb va tarmoq: server yuboradi (talentProfile → prof, ind); eski javobda — vakansiyadan.
  function vacById(id) { for (var i = 0; i < S.vacs.length; i++) if (S.vacs[i].id === id) return S.vacs[i]; return null; }
  function profId(it) { return it.prof || (vacById(it.vac) || {}).role || "operator"; }
  function indId(it) { return it.ind || (vacById(it.vac) || {}).ind || ""; }
  function profT(id) { var p = CAT.PROF_BY[id]; return p ? p.t : id || ""; }
  function profShort(id) { return profT(id).replace(/\s*\(.*\)$/, ""); }
  function indT(id) { var i = CAT.IND_BY[id]; return i ? i.t : ""; }
  function sphereOf(id) { var p = CAT.PROF_BY[id]; return p ? p.sphere : "sales"; }
  function fmtT(k) { var f = CAT.FORMATS.filter(function (x) { return x[0] === k; })[0]; return f ? f[1] : ""; }
  function mlnN(n) { return String(Math.round(n / 1e5) / 10).replace(".", ","); }
  function payRange(a, b) { return a && b ? mlnN(a) + "–" + mlnN(b) + " mln" : a ? mlnN(a) + " mln dan" : b ? mlnN(b) + " mln gacha" : ""; }
  // Rangli belgi: soha rangi (sotuv — ko'k, marketing — binafsha, tarmoq — yashil).
  function tile(name, sp, size) { return h("span", { class: "tile s-" + (sp || "sales") + (size ? " " + size : ""), "aria-hidden": "true" }, icon(name)); }
  function qget(qs, k) { var m = ("&" + (qs || "")).match(new RegExp("&" + k + "=([^&]*)")); return m ? decodeURIComponent(m[1]) : ""; }

  function scoreEl(it) { var l = lvl(it.score); return h("span", { class: "sc l" + l, "data-tip": LVL_T[l] + " nomzod · " + it.score + " / 100 ball" }, it.score); }
  // Ball halqasi: kartochka va nomzod oynasida. Rang — daraja, son — aniq ball.
  function ringEl(it, big) {
    var l = lvl(it.score), v = Math.max(0, Math.min(100, it.score || 0));
    return h("span", { class: "ring l" + l + (big ? " big" : ""), style: "--v:" + v, "data-tip": LVL_T[l] + " nomzod · " + it.score + " / 100 ball" }, it.score);
  }
  function avEl(it) {
    return h("div", { class: "av s-" + sphereOf(profId(it)) }, initials(it.name),
      it.status === "new" && !it.seen ? h("i", { class: "nb", "data-tip": "Hali ko'rilmagan" }) : null);
  }
  // Nomzod javoblari botda «men» tilida; HR kartochkasida — qisqa va uchinchi shaxsda. Jadvalda yo'q javob o'zgarmaydi.
  var ANS_T = { "Call centerda ishlaganman": "Call centerda ishlagan", "Sotuvda ishlaganman": "Sotuvda ishlagan", "Boshqa sohada ishlaganman": "Boshqa sohada ishlagan",
    "Hali ishlamaganman": "Hali ishlamagan", "Tajribam yo'q": "Tajribasi yo'q", "Ha, shu sohada ishlaganman": "Shu sohada ishlagan", "Yaqin sohada ishlaganman": "Yaqin sohada ishlagan",
    "Ha, shu soha uchun ishlaganman": "Shu soha uchun ishlagan", "Yaqin soha uchun": "Yaqin soha uchun ishlagan", "Boshqarmaganman": "Boshqarmagan", "Hali boshqarmaganman": "Hali boshqarmagan",
    "Hali yuritmaganman": "Hali yuritmagan", "Ishlamaganman": "Ishlamagan", "Erkin gaplashaman": "Erkin gaplashadi", "Suhbatni bemalol olib boraman": "Bemalol gaplashadi",
    "Tushunaman, lekin gapirish qiyin": "Tushunadi, gapirishi qiyin", "Bilmayman": "Bilmaydi", "Ha, to'liq mos": "To'liq mos", "Ha, mos keladi": "Mos keladi", "Yo'q, mos emas": "Mos emas",
    "Faqat yarim kun ishlay olaman": "Faqat yarim kun", "Faqat kechqurun ishlay olaman": "Faqat kechqurun", "Ha, tayyorman": "Tayyor", "Yo'q, ommaviy chiqmoqchi emasman": "Chiqmoqchi emas",
    "Ha — reklama, TV yoki kino": "Reklama, TV yoki kino", "Blogerman — o'z sahifam bor": "Bloger, o'z sahifasi bor", "Ozroq — tadbir yoki do'stlar uchun video": "Ozroq, tadbir yoki do'stlar uchun",
    "Yo'q, birinchi marta": "Birinchi marta" };
  var ANS_L = { indexp: "Shu tarmoqda", stab: "Oxirgi ishda", shift: "Grafik", budget: "Byudjet", pages: "Sahifalar", team: "Jamoa", plat: "Platforma",
    camexp: "Kamera oldida", public: "Ommaviy chiqish" };
  function ansT(f) {
    if (f.k === "indexp" && f.t === "Yo'q") return "Ishlamagan";
    if (f.k === "niches") return String(f.t).charAt(0).toUpperCase() + String(f.t).slice(1);
    return ANS_T[f.t] || f.t;
  }
  // Kartochkada yorliq «Shu tarmoqda» — javobda soha takrorlanmasin.
  function ansS(f) { var t = ansT(f); return f.k === "indexp" && /^Shu soha/.test(t) ? "Ishlagan" : t; }
  function statusEl(it) { return h("span", { class: "st " + (ST_CLS[it.status] || "") }, ST[it.status] || it.status); }

  /* ================= holat ================= */
  var S = { items: [], byId: {}, vacs: [], regionBy: {}, at: null, me: null, loading: false, err: null, login: false,
    page: "nomzodlar", open: null, detail: null, dErr: null, state: null, stateLoading: false, menu: false,
    q: "", tab: "all", f: blankF(), sort: "score", limit: 50, list: [], ask: null, ai: null, rank: null,
    vid: null, draft: null, draftFor: null, dirty: false, pv: null, team: null, teamLoading: false, nLink: null, bLink: null,
    pid: null, vq: "", vf: blankVf(), view: (function () { try { return localStorage.getItem("hrn-view") || "list"; } catch (e) { return "list"; } })() };
  function blankF() { return { score: "", loc: "", exp: "", age: "", pay: "", vac: "", src: "", voice: false, prof: "", ind: "" }; }
  function blankVf() { return { q: "", st: "open", sphere: "", prof: "", ind: "", city: "", sort: "new" }; }

  /* ================= API ================= */
  function api(path, method, body) {
    if (DEMO) return demoApi(path, method || "GET", body);
    return fnCall("hr-api", { path: path, method: method || "GET", body: body });
  }
  // Edge funksiya: hr-api (nomzodlar, vakansiyalar, bot) va admin-users (jamoa, faqat administrator).
  function fnCall(name, payload) {
    if (DEMO && name !== "hr-api") return demoFn(name, payload);
    return sb.auth.getSession().then(function (r) {
      var s = r.data.session;
      if (!s) { showLogin(); throw new Error("Sessiya tugagan — qayta kiring."); }
      return fetch(CFG.url + "/functions/v1/" + name, { method: "POST",
        headers: { Authorization: "Bearer " + s.access_token, apikey: CFG.key, "Content-Type": "application/json" },
        body: JSON.stringify(payload) });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401) { showLogin(); throw new Error("Sessiya tugagan — qayta kiring."); }
        if (r.status === 403) throw new Error(j.message || "Bu amal uchun ruxsat yo'q.");
        if (!r.ok) throw new Error(j.message || "Server xatosi: " + r.status);
        return j;
      });
    });
  }
  // Mahalliy ko'rik (?demo, faqat localhost): demo/ dagi tayyor javoblar; amallar faqat brauzerda.
  function demoApi(path, method, body) {
    var get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("demo: " + u); return r.json(); }); };
    if (path === "/api/hr/find") return fetch("demo/find", { method: "POST", body: JSON.stringify(body) }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || "AI xatosi"); return j; }); });
    if (path === "/api/hr/pool") return get("demo/pool.json");
    if (path === "/api/hr/state") return get("demo/state");
    if (path === "/api/hr/preview") return fetch("demo/preview", { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); });
    if (path === "/api/hr/vac" && method === "POST") return new Promise(function (res) { setTimeout(function () { res({ vac: { id: body.id || "demo-yangi" } }); }, 300); });
    var m = path.match(/^\/api\/hr\/cand\/([^/]+)$/);
    if (m && method === "GET") return get("demo/cand/" + m[1] + ".json").catch(function () { return { cand: { answers: {}, rating: {} }, media: [], events: [], labels: {}, rubric: [] }; });
    return new Promise(function (res) { setTimeout(function () { res({ ok: true }); }, 200); });
  }

  function demoFn(name, p) {
    if (name === "admin-users" && p.action === "list") return Promise.resolve({ users: [
      { id: "1", login: "demo", name: "Demo administrator", role: "admin", active: true, self: true, lastLogin: new Date().toISOString() },
      { id: "2", login: "dilnoza", name: "Dilnoza Karimova", role: "hr", active: true, lastLogin: new Date(Date.now() - 864e5).toISOString() },
      { id: "3", login: "sardor", name: "Sardor", role: "hr", active: false, lastLogin: null },
      { id: "4", login: "ccos", name: "CCOS xodimi", role: "editor", active: true }] });
    return new Promise(function (res) { setTimeout(function () { res({ ok: true }); }, 200); });
  }

  function load(quiet) {
    if (S.loading) return Promise.resolve();
    S.loading = true; paintTop();
    if (!quiet && !S.items.length) renderView();
    return api("/api/hr/pool").then(function (d) {
      S.items = d.items || []; S.byId = {}; S.items.forEach(function (x) { S.byId[x.id] = x; });
      S.vacs = d.vacs || []; S.regionBy = {}; (d.regions || []).forEach(function (x) { S.regionBy[x.v] = x; });
      S.at = d.at; S.me = Object.assign({}, S.me, d.me); S.err = null;
    }).catch(function (e) { S.err = e.message; }).then(function () {
      S.loading = false; paintTop();
      if (S.page === "nomzodlar" && document.getElementById("lst") && !S.err) paintCands(); else renderView();
      if (S.open) { if (!document.querySelector(".drawer .dh")) paintDrawer(); else paintHead(); }
    });
  }

  /* ================= marshrut ================= */
  var PAGES = [{ k: "bosh", t: "Katalog" }, { k: "vakansiyalar", t: "Vakansiyalar" }, { k: "nomzodlar", t: "Nomzodlar" }, { k: "hisobot", t: "Hisobot" }];
  var NAV_OF = { kasb: "bosh", tarmoq: "bosh" };
  // Manzil: #/ (katalog) · #/kasb/<id> · #/tarmoq/<id> · #/vakansiyalar[/<id> | /new?kasb=&tarmoq=] · #/nomzodlar[/<id>] · #/hisobot · #/sozlamalar
  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, ""), qi = raw.indexOf("?"), qs = qi >= 0 ? raw.slice(qi + 1) : "";
    var p = (qi >= 0 ? raw.slice(0, qi) : raw).split("/");
    var page = ["bosh", "kasb", "tarmoq", "nomzodlar", "vakansiyalar", "hisobot", "sozlamalar"].indexOf(p[0]) >= 0 ? p[0] : "bosh";
    var id = p[1] ? decodeURIComponent(p[1]) : null;
    var vid = page === "vakansiyalar" ? id : null;
    var pid = page === "kasb" || page === "tarmoq" ? id : null;
    var vq = vid === "new" ? qs : "";
    if (page !== "nomzodlar") id = null;
    var pageChanged = page !== S.page || vid !== S.vid || pid !== S.pid || vq !== S.vq;
    if (vid !== S.vid || vq !== S.vq) { S.draft = null; S.dirty = false; }
    S.page = page; S.vid = vid; S.pid = pid; S.vq = vq;
    if (id !== S.open) { S.open = id; S.detail = null; S.dErr = null; S.ask = null; if (id) loadDetail(id); paintDrawer(); }
    return pageChanged;
  }
  window.addEventListener("beforeunload", function (e) { if (S.dirty && S.vid) { e.preventDefault(); e.returnValue = ""; } });
  function go(page, id) {
    var hs = "#/" + (page === "bosh" ? "" : page) + (id ? "/" + enc(id) : "");
    if (location.hash === hs) { renderTop(); renderView(); } else location.hash = hs;
  }
  var lastHash = location.hash;
  window.addEventListener("hashchange", function () {
    // Vakansiya muharriridan saqlamasdan chiqilsa — so'raladi (bekor qilinsa, manzil qaytariladi).
    if (S.dirty && S.vid && location.hash !== lastHash && !confirm("Saqlanmagan o'zgarishlar yo'qoladi. Chiqilsinmi?")) {
      history.replaceState(null, "", lastHash); return;
    }
    lastHash = location.hash;
    var changed = parseHash();
    if (changed) { S.menu = false; renderTop(); renderView(); window.scrollTo(0, 0); }
    else if (S.page === "nomzodlar") { if (S.open) paintRowsSel(); else paintCands(); }
  });
  // Boshqa sahifadan filtr bilan nomzodlarga o'tish (hisobot, vakansiya).
  function showCands(f, tab) { S.f = Object.assign(blankF(), f || {}); S.tab = tab || "all"; S.q = ""; S.ai = null; S.limit = 50; go("nomzodlar"); }

  /* ================= qobiq ================= */
  var root = document.getElementById("app");
  // 2026-12-11: sukut bo'yicha yorug' mavzu (hh uslubi); «Avto» — tizim mavzusi, tanlansa eslab qolinadi.
  function theme() { try { return localStorage.getItem("hrn-tema") || "light"; } catch (e) { return "light"; } }
  function setTheme(t) {
    try { localStorage.setItem("hrn-tema", t); } catch (e) {}
    if (t === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", t);
    renderTop();
  }
  (function () { var t = theme(); if (t !== "auto") document.documentElement.setAttribute("data-theme", t); })();
  document.documentElement.setAttribute("lang", "uz");

  function renderShell() {
    root.innerHTML = "";
    root.appendChild(h("header", { class: "top", id: "top" }));
    root.appendChild(h("div", { class: "wrap", id: "view" }));
    root.appendChild(h("div", { id: "drawer" }));
    renderTop(); renderView(); paintDrawer();
  }
  function renderTop() {
    var top = document.getElementById("top"); if (!top) return;
    top.innerHTML = "";
    var nav = h("nav", { class: "mainnav" }, PAGES.map(function (p) {
      return h("a", { href: "#/" + (p.k === "bosh" ? "" : p.k), class: S.page === p.k || NAV_OF[S.page] === p.k ? "on" : null }, p.t);
    }));
    top.appendChild(h("div", { class: "in" },
      h("a", { class: "logo", href: "#/", "aria-label": "HR | Nizamov" }, h("span", { class: "mk", "aria-hidden": "true" }, "N"), h("b", { class: "tx" }, "HR ", h("span", null, "| Nizamov"))),
      nav, h("div", { class: "sp" }),
      h("button", { class: "ibtn" + (S.loading ? " spin" : ""), id: "rf", "data-tip": "Yangilash", "aria-label": "Yangilash", onclick: function () { load(); } }, icon("refresh")),
      userMenu()));
  }
  function paintTop() { var b = document.getElementById("rf"); if (b) b.className = "ibtn" + (S.loading ? " spin" : ""); }
  function userMenu() {
    var me = S.me || {}, th = theme();
    var box = h("div", { class: "me" },
      h("button", { "aria-label": "Hisob menyusi", "aria-expanded": S.menu ? "true" : "false", onclick: function (e) { e.stopPropagation(); S.menu = !S.menu; renderTop(); } },
        h("span", { class: "u" }, initials(me.login || "?"))));
    if (S.menu) box.appendChild(h("div", { class: "menu", onclick: function (e) { e.stopPropagation(); } },
      h("div", { class: "hd" }, h("b", null, me.login || "—"), h("span", { class: "mute sm" }, ROLE[me.role] || me.role || "")),
      h("div", { class: "theme" }, [["light", "Yorug'"], ["auto", "Avto"], ["dark", "Qorong'i"]].map(function (x) {
        return h("button", { class: th === x[0] ? "on" : null, onclick: function () { setTheme(x[0]); } }, x[1]);
      })),
      h("button", { class: "it mob", onclick: function () { S.menu = false; renderTop(); load(); } }, icon("refresh"), "Yangilash"),
      h("a", { href: "#/sozlamalar", onclick: function () { S.menu = false; } }, icon("gear"), "Sozlamalar"),
      DEMO ? null : h("button", { class: "it", onclick: signOut }, icon("out"), "Chiqish")));
    return box;
  }
  document.addEventListener("click", function () { if (S.menu) { S.menu = false; renderTop(); } });

  function renderView() {
    var v = document.getElementById("view"); if (!v) return;
    v.innerHTML = "";
    if (S.err) v.appendChild(h("div", { class: "err" }, S.err, h("button", { class: "btn sm", onclick: function () { load(); } }, "Qayta urinish")));
    if (!S.items.length && S.loading) { v.appendChild(h("div", { class: "boot" }, h("div", null, h("i"), "Nomzodlar yuklanmoqda…"))); return; }
    ({ bosh: pageHome, kasb: pageProf, tarmoq: pageInd, nomzodlar: pageCands, vakansiyalar: pageVacs, hisobot: pageReport, sozlamalar: pageSettings })[S.page](v);
  }
  function ph(title, sub, tools) {
    return h("div", { class: "ph" }, h("div", null, h("h1", null, title), sub ? h("div", { class: "sub" }, sub) : null), tools || null);
  }
  function card(title, extra, body, cls) {
    return h("section", { class: "card " + (cls || "") }, h("div", { class: "ch" }, h("h3", null, title), extra ? h("span", { class: "x" }, extra) : null), h("div", { class: "cb" }, body));
  }
  function updated() { return S.at ? "yangilandi " + hm(S.at) : ""; }

  /* ================= tooltip va xabar ================= */
  var tipEl = document.getElementById("tip");
  document.addEventListener("mouseover", function (e) {
    var t = e.target.closest && e.target.closest("[data-tip]");
    if (!t) { tipEl.hidden = true; return; }
    tipEl.textContent = t.getAttribute("data-tip"); tipEl.hidden = false;
  });
  document.addEventListener("mousemove", function (e) {
    if (tipEl.hidden) return;
    var x = e.clientX + 14, y = e.clientY + 16, w = tipEl.offsetWidth, hh = tipEl.offsetHeight;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + hh > innerHeight - 8) y = e.clientY - hh - 14;
    tipEl.style.left = x + "px"; tipEl.style.top = y + "px";
  });
  function toast(t, bad) {
    var el = h("div", { class: "toast" + (bad ? " bad" : "") }, t);
    document.getElementById("toasts").appendChild(el);
    setTimeout(function () { el.remove(); }, bad ? 6000 : 3000);
  }
  function copy(t, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(msg || "Nusxalandi"); }, function () { prompt("Nusxa oling:", t); });
  }

  /* ================= 0. Katalog: bosh sahifa, kasb va tarmoq (2026-12-11, hh uslubi) =================
     Soha → kasb → tarmoq. Ma'lumot — web/lib/hr-catalog.js (catalog.js, window.HRCatalog): bot ham shundan o'qiydi.
     Har kasb kartochkasi: bozor maoshi, ochiq vakansiya va bazadagi nomzodlar soni; bosilsa — kasb sahifasi. */
  function ago(iso) {
    var d = Math.floor((Date.now() - Date.parse(iso)) / 864e5);
    return isNaN(d) ? "" : d <= 0 ? "bugun" : d === 1 ? "kecha" : d < 7 ? d + " kun oldin" : dm(iso);
  }
  function crumbs(list) {
    var out = h("nav", { class: "crumb", "aria-label": "Yo'l" });
    list.forEach(function (x, i) {
      if (i) out.appendChild(h("i", null, "/"));
      out.appendChild(x[0] ? h("a", { href: x[0] }, x[1]) : h("span", null, x[1]));
    });
    return out;
  }
  function ul(arr) { return h("ul", { class: "ck" }, (arr || []).map(function (t) { return h("li", null, icon("check"), h("span", null, t)); })); }
  function vacMini(x) {
    var p = CAT.PROF_BY[x.role] || {}, a = S.items.filter(function (it) { return it.vac === x.id; });
    var nw = a.filter(function (it) { return it.status === "new"; }).length;
    return h("a", { class: "mrow", href: "#/vakansiyalar/" + enc(x.id) }, tile(p.icon || "briefcase", p.sphere || "sales", "sm"),
      h("div", { class: "nm" }, h("b", null, x.title), h("span", null, [x.company, x.city, payRange(x.payMin, x.payMax)].filter(Boolean).join(" · "))),
      h("div", { class: "rt" }, x.active ? a.length + " nomzod" : h("span", { class: "tag" }, "Yopiq"), nw ? h("div", { class: "new" }, "+" + nw + " yangi") : null));
  }
  function candMini(x) {
    return h("a", { class: "mrow", href: "#/nomzodlar/" + enc(x.id) }, h("div", { class: "av" }, initials(x.name)),
      h("div", { class: "nm" }, h("b", null, x.name), h("span", null, [profShort(profId(x)), x.age ? x.age + " yosh" : "", place(x), ago(x.at)].filter(Boolean).join(" · "))),
      scoreEl(x));
  }

  // Global qidiruv: kasb, tarmoq, vakansiya, nomzod — bitta maydonda (Enter — birinchi natija).
  function gsearch() {
    var res = h("div", { class: "gres", role: "listbox" }), sel = 0;
    var q = h("input", { type: "search", id: "gq", autocomplete: "off", "aria-label": "Katalogda qidirish",
      placeholder: "Kasb, tarmoq, vakansiya yoki nomzod: targetolog, klinika, Dilnoza…",
      oninput: function () { sel = 0; paint(); }, onfocus: function () { paint(); },
      onblur: function () { setTimeout(function () { res.classList.remove("on"); }, 150); },
      onkeydown: function (e) {
        var links = res.querySelectorAll("a");
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, Math.min(links.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1))); mark(); }
        if (e.key === "Enter" && links[sel]) { e.preventDefault(); location.hash = links[sel].getAttribute("href"); }
      } });
    function mark() { res.querySelectorAll("a").forEach(function (a, i) { a.classList.toggle("on", i === sel); }); }
    function paint() {
      res.innerHTML = "";
      var t = q.value.trim();
      if (t.length < 2) { res.classList.remove("on"); return; }
      var nq = norm(t), dq = t.replace(/\D/g, ""), groups = [];
      var ps = CAT.findProfs(t).slice(0, 5);
      if (ps.length) groups.push(["Kasblar", ps.map(function (p) { return ["#/kasb/" + p.id, tile(p.icon, p.sphere, "sm"), p.t, CAT.SPHERE_BY[p.sphere].t]; })]);
      var is = CAT.findInds(t).slice(0, 4);
      if (is.length) groups.push(["Tarmoqlar", is.map(function (i) { return ["#/tarmoq/" + i.id, tile(i.icon, "ind", "sm"), i.t, "Tarmoq"]; })]);
      var vs = S.vacs.filter(function (x) { return norm([x.title, x.company, x.city].join(" ")).indexOf(nq) >= 0; }).slice(0, 4);
      if (vs.length) groups.push(["Vakansiyalar", vs.map(function (x) { var p = CAT.PROF_BY[x.role] || {};
        return ["#/vakansiyalar/" + enc(x.id), tile(p.icon || "briefcase", p.sphere || "sales", "sm"), x.title, [x.company, x.city, x.active ? "" : "yopiq"].filter(Boolean).join(" · ")]; })]);
      var cs = S.items.filter(function (x) { return norm(x.name).indexOf(nq) >= 0 || (dq.length >= 4 && String((x.phone || "") + " " + (x.phone2 || "")).replace(/\D/g, "").indexOf(dq) >= 0); })
        .sort(function (a, b) { return b.score - a.score; }).slice(0, 5);
      if (cs.length) groups.push(["Nomzodlar", cs.map(function (x) { return ["#/nomzodlar/" + enc(x.id), h("span", { class: "av sm" }, initials(x.name)), x.name, profShort(profId(x)) + " · " + x.score + " ball"]; })]);
      if (!groups.length) res.appendChild(h("div", { class: "gempty" }, "Topilmadi. Kasb nomini boshqacha yozib ko'ring: «sotuvchi», «SMM», «video»."));
      groups.forEach(function (g) {
        res.appendChild(h("div", { class: "gh" }, g[0]));
        g[1].forEach(function (r) {
          res.appendChild(h("a", { href: r[0], role: "option", onmousedown: function (e) { e.preventDefault(); location.hash = r[0]; } }, r[1], h("span", null, h("b", null, r[2]), h("small", null, r[3]))));
        });
      });
      res.classList.add("on"); mark();
    }
    return h("div", { class: "gsearch" }, icon("search"), q, res);
  }

  var OY = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  var HAFTA = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
  // Toshkent vaqti bilan: «Payshanba, 11-dekabr».
  function todayText() { var d = new Date(Date.now() + 5 * 3600e3); return HAFTA[d.getUTCDay()] + ", " + d.getUTCDate() + "-" + OY[d.getUTCMonth()]; }
  function pageHome(v) {
    var it = S.items, open = S.vacs.filter(function (x) { return x.active; });
    var wkAgo = new Date(Date.now() - 7 * 864e5).toISOString();
    var wk = it.filter(function (x) { return x.at > wkAgo; }).length;
    var unseen = it.filter(function (x) { return x.status === "new" && !x.seen; }).length;
    var strong = it.filter(function (x) { return x.score >= 70 && ["out", "left", "hired"].indexOf(x.status) < 0; }).length;
    var pc = count(it, profId), ovc = count(open, function (x) { return x.role; });
    var ic = count(it, indId), ivc = count(open, function (x) { return x.ind || null; });
    var hs = function (n, lab, href, sub) { return h("a", { class: "hstat", href: href }, h("b", null, n), h("span", null, lab), sub ? h("em", null, sub) : null); };

    v.appendChild(h("section", { class: "hero" },
      h("div", { class: "hin" },
        h("div", { class: "eyebrow" }, todayText() + " · ishga olish"),
        h("h1", null, "Sotuv va marketing jamoasini yig'amiz"),
        h("p", null, CAT.PROFS.length + " ta kasb, " + CAT.INDUSTRIES.length + " ta tarmoq. Har kasbga o'z anketasi, amaliy topshirig'i va baholash kartasi — nomzod Telegram botda o'tadi."),
        gsearch(),
        h("div", { class: "hacts" },
          h("a", { class: "btn pri lg", href: "#/vakansiyalar/new" }, icon("plus"), "Vakansiya ochish"),
          h("a", { class: "btn lg", href: "#/nomzodlar" }, icon("users"), "Nomzodlar bazasi"))),
      h("div", { class: "hstats" },
        hs(open.length, "ochiq vakansiya", "#/vakansiyalar", S.vacs.length - open.length ? (S.vacs.length - open.length) + " tasi yopiq" : ""),
        hs(it.length, "nomzod bazada", "#/nomzodlar", wk ? "+" + wk + " shu hafta" : ""),
        h("button", { class: "hstat", onclick: function () { showCands({}, "new"); } }, h("b", null, unseen), h("span", null, "hali ko'rilmagan"), h("em", null, "yangi arizalar")),
        h("button", { class: "hstat", onclick: function () { showCands({ score: "70" }); } }, h("b", null, strong), h("span", null, "kuchli nomzod"), h("em", null, "70+ ball, faol")))));

    CAT.SPHERES.forEach(function (sp) {
      var ps = CAT.PROFS.filter(function (p) { return p.sphere === sp.id; });
      var nC = ps.reduce(function (s, p) { return s + (pc[p.id] || 0); }, 0), nV = ps.reduce(function (s, p) { return s + (ovc[p.id] || 0); }, 0);
      var sec = h("section", { class: "sphere" }, h("div", { class: "shead" }, tile(sp.icon, sp.id, "big"),
        h("div", null, h("h2", null, sp.t), h("p", null, sp.d)),
        h("div", { class: "x" }, h("b", null, nV), " ochiq vakansiya · ", h("b", null, nC), " nomzod")));
      CAT.GROUPS.filter(function (g) { return g.sphere === sp.id; }).forEach(function (g) {
        sec.appendChild(h("div", { class: "glab" }, g.t));
        sec.appendChild(h("div", { class: "pgrid" }, CAT.PROFS.filter(function (p) { return p.group === g.id; }).map(function (p) {
          var nv = ovc[p.id] || 0, nc = pc[p.id] || 0;
          return h("a", { class: "pcard", href: "#/kasb/" + p.id },
            h("div", { class: "pt" }, tile(p.icon, p.sphere), h("span", { class: "pay" }, payRange(p.pay[0], p.pay[1]))),
            h("b", null, p.t), h("p", null, p.s),
            h("div", { class: "pf" }, h("span", { class: nv ? "on" : null }, nv ? nv + " ochiq vakansiya" : "vakansiya yo'q"), h("span", null, nc ? nc + " nomzod" : "nomzod yo'q")));
        })));
      });
      v.appendChild(sec);
    });

    v.appendChild(h("section", { class: "sphere" },
      h("div", { class: "shead" }, tile("building", "ind", "big"),
        h("div", null, h("h2", null, "Tarmoqlar"), h("p", null, "Mijoz biznesi: sotuv vakansiyasida skript, mijoz e'tirozlari va tajriba savoli shu tarmoqqa moslanadi")),
        h("div", { class: "x" }, CAT.INDUSTRIES.length + " ta tarmoq")),
      h("div", { class: "igrid" }, CAT.INDUSTRIES.map(function (i) {
        return h("a", { class: "icard", href: "#/tarmoq/" + i.id }, tile(i.icon, "ind"),
          h("div", null, h("b", null, i.t), h("span", null, [ivc[i.id] ? ivc[i.id] + " vakansiya" : "", ic[i.id] ? ic[i.id] + " nomzod" : ""].filter(Boolean).join(" · ") || "hali vakansiya yo'q")));
      }))));

    var recent = it.slice().sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 6);
    var g = h("div", { class: "grid" });
    g.appendChild(card("So'nggi nomzodlar", h("a", { href: "#/nomzodlar" }, "Hammasi"),
      recent.length ? h("div", { class: "mini" }, recent.map(candMini)) : h("div", { class: "mute" }, "Hali nomzod yo'q."), "c6"));
    g.appendChild(card("Ochiq vakansiyalar", h("a", { href: "#/vakansiyalar" }, "Hammasi"),
      open.length ? h("div", { class: "mini" }, open.slice().sort(function (a, b) { return (b.created || "") > (a.created || "") ? 1 : -1; }).slice(0, 6).map(vacMini))
        : h("div", { class: "mempty" }, "Ochiq vakansiya yo'q.", h("a", { class: "btn sm", href: "#/vakansiyalar/new" }, icon("plus"), "Vakansiya ochish")), "c6"));
    v.appendChild(g);
  }

  // Bot shu kasbda nima so'raydi va nima topshirtiradi (server: roleInfo → flow, rubric).
  var MEDIA_IC = { voice: "mic", video: "film", photo: "photo" };
  // Muharrirda: har bir savol va topshiriq × bilan olib tashlanadi (vakansiya `hide` ro'yxati), pastdan bosib qaytariladi.
  // «Majburiy» savol yo'q — ism va telefon ham olinadi; oqibati qisqa izohda aytiladi. Rozilik doim qoladi (ro'yxatda yo'q).
  function flowEdit(D, touch, onTask) {
    var r = roleOf(D.role), all = r && r.flow && r.flow.all;
    if (!all) return flowCard(D.role);
    var box = h("div", { class: "flow" });
    function on(x) { return !x.when || CAT.askOn(x.k, D); }
    function kept(x) { return D.hide.indexOf(x.k) < 0; }
    function set(keys, off, focus) {
      D.hide = D.hide.filter(function (k) { return keys.indexOf(k) < 0; }).concat(off ? keys : []);
      touch(); paint(); onTask();
      var el = focus && box.querySelector('[data-k="' + focus + '"]'); if (el) el.focus({ preventScroll: true });
    }
    function paint() {
      var st = all.steps.filter(on), ta = all.tasks.filter(on), s1 = st.filter(kept), t1 = ta.filter(kept);
      var gone = st.concat(ta).filter(function (x) { return !kept(x); });
      var ownS = (D.addSteps || []).length, ownT = (D.addTasks || []).length, notes = [];
      var miss = function (k) { return gone.some(function (x) { return x.k === k; }); };
      if (miss("phone")) notes.push("Telefon so'ralmaydi — nomzod bilan faqat Telegram orqali bog'lanasiz.");
      if (miss("name")) notes.push("Ism so'ralmaydi — Telegram'dagi nomi yoziladi.");
      if (!t1.length && !ownT) notes.push(s1.length || ownS ? "Topshiriq qolmadi — nomzod savollardan keyin darhol yakunlaydi." : "Savol ham, topshiriq ham qolmadi — nomzod «Boshlash»ni bosishi bilan ariza yakunlanadi.");
      box.innerHTML = "";
      box.appendChild(h("div", null, h("h4", null, "Anketa · " + s1.length + " ta savol", ownS ? h("span", { class: "mute" }, " + o'zingizniki " + ownS + " ta") : null),
        s1.length ? h("div", { class: "chips" }, s1.map(function (x) {
          return h("button", { class: "sk rm", type: "button", "data-k": x.k, "aria-label": x.lab + " — savolni olib tashlash", onclick: function () { set([x.k], true, x.k); } }, x.lab, icon("x"));
        })) : h("p", { class: "mute sm" }, "Tayyor savollar olib tashlangan.")));
      box.appendChild(h("div", null, h("h4", null, "Topshiriqlar · " + t1.length + " ta", ownT ? h("span", { class: "mute" }, " + o'zingizniki " + ownT + " ta") : null),
        t1.length ? h("ol", { class: "tasks" }, t1.map(function (x) {
          return h("li", null, icon(MEDIA_IC[x.media] || "mic"), h("span", null, x.lab),
            h("button", { class: "rmb", type: "button", "data-k": x.k, "aria-label": x.lab + " — topshiriqni olib tashlash", "data-tip": "Olib tashlash", onclick: function () { set([x.k], true, x.k); } }, icon("x")));
        })) : h("p", { class: "mute sm" }, "Tayyor topshiriqlar olib tashlangan.")));
      if (gone.length) box.appendChild(h("div", { class: "gone" }, h("h4", null, "Olib tashlangan", h("span", { class: "mute" }, " — bosing, qaytadi"),
          gone.length > 1 ? h("button", { class: "lnk", type: "button", onclick: function () { set(gone.map(function (x) { return x.k; }), false); } }, "Hammasini qaytarish") : null),
        h("div", { class: "chips" }, gone.map(function (x) {
          return h("button", { class: "sk add", type: "button", "data-k": x.k, "aria-label": x.lab + " — qaytarish", onclick: function () { set([x.k], false, x.k); } }, icon("plus"), x.lab);
        })), notes.length ? h("p", { class: "gnote" }, notes.join(" ")) : null));
    }
    paint();
    var el = card("Bot qanday tekshiradi", "keraksizini × bilan oling", box);
    el.repaint = paint;                                     // pastdagi sozlama (hudud, rus, tojik tili) ro'yxatni o'zgartiradi
    return el;
  }
  function hidT(D, keys) {
    var f = (roleOf(D.role) || {}).flow, t = ((f && f.all) || { tasks: [] }).tasks.filter(function (x) { return keys.indexOf(x.k) >= 0; });
    return !!t.length && t.every(function (x) { return D.hide.indexOf(x.k) >= 0; });
  }
  var T_SCRIPT = ["script", "video_ad"];
  function flowCard(id) {
    var r = roleOf(id);
    if (!r || !r.flow) return card("Bot qanday tekshiradi", null, h("div", { class: "mute" }, S.state && S.state.err ? S.state.err : "Yuklanmoqda…"));
    var body = h("div", { class: "flow" },
      h("div", null, h("h4", null, "Anketa · " + r.flow.steps.length + " ta savol", h("span", { class: "mute" }, " — ko'pi tugma bilan")),
        h("div", { class: "chips" }, r.flow.steps.map(function (s) { return h("span", { class: "sk" }, s); }))),
      h("div", null, h("h4", null, "Topshiriqlar · " + r.flow.tasks.length + " ta"),
        h("ol", { class: "tasks" }, r.flow.tasks.map(function (t) { return h("li", null, icon(MEDIA_IC[t.media] || "mic"), h("span", null, t.lab)); }))));
    if ((r.rubric || []).length) body.appendChild(h("div", null, h("h4", null, "HR bahosi · mezonlar va vazni"),
      h("div", { class: "rubw" }, r.rubric.map(function (x) {
        return h("div", { class: "r", "data-tip": x.hint || null }, h("span", null, x.lab), h("span", { class: "tr" }, h("i", { style: "width:" + Math.min(100, x.w * 2.5) + "%" })), h("b", null, x.w + "%"));
      }))));
    return card("Bot qanday tekshiradi", "nomzod Telegram botda o'tadi, ~" + Math.max(5, r.flow.steps.length + r.flow.tasks.length * 2) + " daqiqa", body);
  }

  function pageProf(v) {
    var p = CAT.PROF_BY[S.pid];
    if (!p) { v.appendChild(h("div", { class: "card empty" }, h("b", null, "Kasb topilmadi"), h("a", { class: "btn", href: "#/" }, "Katalog"))); return; }
    if (!S.state && !S.stateLoading) loadState();
    var sp = CAT.SPHERE_BY[p.sphere], gr = CAT.GROUP_BY[p.group];
    var its = S.items.filter(function (x) { return profId(x) === p.id; });
    var vacs = S.vacs.filter(function (x) { return x.role === p.id; });
    var strong = its.filter(function (x) { return x.score >= 50; }).length;
    var pays = its.filter(function (x) { return x.pay; }).map(function (x) { return x.pay; });
    v.appendChild(crumbs([["#/", "Katalog"], [null, sp.t], [null, gr.t]]));
    v.appendChild(h("section", { class: "phead card" }, tile(p.icon, p.sphere, "big"),
      h("div", { class: "pm" }, h("h1", null, p.t), h("p", null, p.s),
        h("div", { class: "tags" }, h("span", { class: "tg" }, icon("wallet"), payRange(p.pay[0], p.pay[1]) + " so'm"),
          h("span", { class: "tg" }, icon("pin"), fmtT(p.format)), h("span", { class: "tg" }, icon("clock"), p.shift))),
      h("div", { class: "pa" }, h("a", { class: "btn pri", href: "#/vakansiyalar/new?kasb=" + p.id }, icon("plus"), "Vakansiya ochish"),
        h("button", { class: "btn", onclick: function () { showCands({ prof: p.id }); } }, icon("users"), "Nomzodlar · " + its.length))));
    var L = h("div", { class: "c8 col" }), R = h("div", { class: "c4 col" });
    L.appendChild(card("Kasb tavsifi", "vakansiya ochilganda namuna bo'lib tushadi", h("div", { class: "desc" },
      h("div", null, h("h4", null, "Vazifalar"), ul(p.duties)), h("div", null, h("h4", null, "Talablar"), ul(p.reqs)),
      h("div", { class: "w" }, h("h4", null, "Ko'nikmalar"), h("div", { class: "chips" }, p.skills.map(function (s) { return h("span", { class: "sk" }, s); }))))));
    L.appendChild(flowCard(p.id));
    if (p.ind) L.appendChild(card("Tarmoq bo'yicha vakansiya ochish", p.sphere === "sales" ? "skript va mijoz e'tirozlari tarmoqdan olinadi" : "ixtiyoriy — keys topshirig'i tarmoqqa moslanadi",
      h("div", { class: "ichips" }, CAT.INDUSTRIES.map(function (i) { return h("a", { href: "#/vakansiyalar/new?kasb=" + p.id + "&tarmoq=" + i.id }, icon(i.icon), i.t); }))));
    R.appendChild(card("Vakansiyalar", vacs.length ? vacs.filter(function (x) { return x.active; }).length + " ochiq" : null,
      vacs.length ? h("div", { class: "mini" }, vacs.map(vacMini))
        : h("div", { class: "mempty" }, "Bu kasbda hali vakansiya yo'q.", h("a", { class: "btn sm", href: "#/vakansiyalar/new?kasb=" + p.id }, icon("plus"), "Vakansiya ochish"))));
    R.appendChild(card("Bazada", null, h("div", { class: "kvs" }, kv2("Nomzodlar", its.length),
      kv2("Kuchli (50+ ball)", its.length ? strong + " · " + pct(strong, its.length) + "%" : "—"),
      kv2("Maosh kutilmasi, mediana", pays.length ? mln(median(pays)) : "—"), kv2("Bozor oralig'i", payRange(p.pay[0], p.pay[1])))));
    var top = its.filter(function (x) { return ["out", "left", "hired"].indexOf(x.status) < 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 5);
    if (top.length) R.appendChild(card("Eng kuchli nomzodlar", h("button", { class: "lnk", onclick: function () { showCands({ prof: p.id }); } }, "Hammasi"),
      h("div", { class: "mini" }, top.map(candMini))));
    v.appendChild(h("div", { class: "grid" }, L, R));
  }

  function pageInd(v) {
    var i = CAT.IND_BY[S.pid];
    if (!i) { v.appendChild(h("div", { class: "card empty" }, h("b", null, "Tarmoq topilmadi"), h("a", { class: "btn", href: "#/" }, "Katalog"))); return; }
    var vacs = S.vacs.filter(function (x) { return x.ind === i.id; });
    var its = S.items.filter(function (x) { return indId(x) === i.id; });
    v.appendChild(crumbs([["#/", "Katalog"], [null, "Tarmoqlar"]]));
    v.appendChild(h("section", { class: "phead card" }, tile(i.icon, "ind", "big"),
      h("div", { class: "pm" }, h("h1", null, i.t), h("p", null, i.about), h("div", { class: "focus" }, h("b", null, "Nomzodda nima muhim: "), i.focus)),
      h("div", { class: "pa" }, h("a", { class: "btn pri", href: "#/vakansiyalar/new?tarmoq=" + i.id }, icon("plus"), "Vakansiya ochish"))));
    var row = function (p) {
      return h("a", { class: "prow", href: "#/vakansiyalar/new?kasb=" + p.id + "&tarmoq=" + i.id }, tile(p.icon, p.sphere, "sm"),
        h("div", null, h("b", null, CAT.vacTitle(p.id, i.id)), h("span", null, p.s)), h("span", { class: "go" }, "Ochish", icon("right")));
    };
    var L = h("div", { class: "c8 col" }), R = h("div", { class: "c4 col" });
    L.appendChild(card("Shu tarmoq uchun vakansiya", "kasbni tanlang — tavsif va bot savollari tayyor", h("div", null,
      CAT.SPHERES.map(function (sp) {
        var ps = CAT.PROFS.filter(function (p) { return p.sphere === sp.id && p.ind; });
        return ps.length ? [h("div", { class: "glab" }, sp.t), h("div", { class: "plist" }, ps.map(row))] : null;
      }))));
    L.appendChild(card("Mijoz e'tirozlari", "rolli o'yinda har nomzodga 3 tasi tushadi", h("ol", { class: "objs" }, i.obj.map(function (o) { return h("li", null, o); }))));
    L.appendChild(card("Skript namunasi", "nomzod ovoz chiqarib o'qiydi — diksiya va ishonch", h("p", { class: "quote" }, i.script)));
    R.appendChild(card("Vakansiyalar", vacs.length ? vacs.filter(function (x) { return x.active; }).length + " ochiq" : null,
      vacs.length ? h("div", { class: "mini" }, vacs.map(vacMini))
        : h("div", { class: "mempty" }, "Bu tarmoqda hali vakansiya yo'q.", h("a", { class: "btn sm", href: "#/vakansiyalar/new?tarmoq=" + i.id }, icon("plus"), "Vakansiya ochish"))));
    var top = its.filter(function (x) { return ["out", "left", "hired"].indexOf(x.status) < 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 5);
    if (top.length) R.appendChild(card("Eng kuchli nomzodlar", h("button", { class: "lnk", onclick: function () { showCands({ ind: i.id }); } }, "Hammasi · " + its.length),
      h("div", { class: "mini" }, top.map(candMini))));
    v.appendChild(h("div", { class: "grid" }, L, R));
  }

  /* ================= 1. Nomzodlar ================= */
  function match(it, f) {
    if (S.q && !aiOn()) {
      var q = norm(S.q), dq = S.q.replace(/\D/g, "");
      if (!it._hay) it._hay = norm([it.name, it.place, it.district, it.note, it.leadNote, it.about, it.tg, profT(profId(it)), indT(indId(it))].join(" "));
      var ph2 = String((it.phone || "") + " " + (it.phone2 || "")).replace(/\D/g, "");
      if (it._hay.indexOf(q) < 0 && !(dq.length >= 3 && ph2.indexOf(dq) >= 0)) return false;
    }
    if (f.score) { var l = lvl(it.score); if (f.score === "70" ? l !== 1 : f.score === "50" ? l > 2 : f.score === "30" ? l !== 3 : l !== 4) return false; }
    if (f.loc) {
      var lp = f.loc.split("|");
      if (it.region !== lp[0]) return false;
      if (lp[1] && it.district !== lp[1]) return false;
    }
    if (f.exp && (it.exp || "?") !== f.exp) return false;
    if (f.age) { var a = f.age.split("-"); if (!(it.age >= +a[0] && it.age <= +a[1])) return false; }
    if (f.pay && !(it.pay && it.pay <= +f.pay * 1e6)) return false;
    if (f.vac && it.vac !== f.vac) return false;
    if (f.src && srcG(it) !== f.src) return false;
    if (f.voice && !it.voice) return false;
    if (f.prof && profId(it) !== f.prof) return false;
    if (f.ind && indId(it) !== f.ind) return false;
    return true;
  }
  function inTab(it, k) { var t = TAB[k]; return !t.st || t.st.indexOf(it.status) >= 0; }
  var SORTS = {
    score: ["Eng mos", function (a, b) { return b.score - a.score || (b.at > a.at ? 1 : -1); }],
    new: ["Eng yangi", function (a, b) { return a.at < b.at ? 1 : -1; }],
    pay: ["Maosh: pastdan", function (a, b) { return (a.pay || 9e9) - (b.pay || 9e9) || b.score - a.score; }]
  };
  function activeCount() { var f = S.f, n = 0; for (var k in f) if (f[k]) n++; return n; }

  function words(t) { return String(t || "").trim().split(/\s+/).filter(Boolean).length; }
  function pageCands(v) {
    var q = h("input", { type: "search", id: "q", value: S.q, placeholder: "Ism, telefon yoki kerakli nomzod ta'rifi…", autocomplete: "off",
      "aria-label": "Nomzod qidirish yoki AI bilan topish",
      oninput: function () {
        S.q = q.value; S.limit = 50;
        // So'rov tahrir qilinsa — AI natijasi Enter (yoki tugma) bosilguncha turadi; 1 so'zgacha qisqarsa (ism, telefon) — oddiy qidiruv.
        if (S.ai && !S.ai.loading && words(q.value) <= 1) S.ai = null;
        paintAiBtn(); sugg(!q.value);
        clearTimeout(q._t); q._t = setTimeout(paintCands, 110);
      },
      onfocus: function () { sugg(!q.value); },
      onblur: function () { setTimeout(function () { sugg(false); }, 120); },
      onkeydown: function (e) {
        if (e.key !== "Enter") return;
        var w = words(q.value), t = q.value.replace(/\s+/g, " ").trim();
        if (S.ai && S.ai.q === t && S.list.length) openCand(S.list[0]);
        else if (w >= 3 || (w >= 2 && (!S.list.length || S.ai))) { e.preventDefault(); runAi(t); }
        else if (S.list.length) openCand(S.list[0]);
      } });
    var sg = h("div", { class: "sugg", id: "sugg" }, h("div", { class: "hd" }, icon("spark"), "Kerakli nomzodni oddiy so'z bilan yozing — AI topib beradi"),
      AI_EX.map(function (t) {
        return h("button", { type: "button", onmousedown: function (e) { e.preventDefault(); q.value = t; S.q = t; sugg(false); runAi(t); } }, t);
      }));
    v.appendChild(ph("Nomzodlar", h("span", { id: "sub" }),
      h("div", { class: "search", id: "srch" }, icon("search"), q,
        h("button", { class: "aibtn", type: "button", onclick: function () { runAi(q.value); } }, icon("spark"), h("span", null, "AI bilan topish")),
        h("kbd", null, "/"), sg)));
    v.appendChild(h("div", { class: "aip", id: "aip", "aria-live": "polite" }));
    v.appendChild(h("div", { class: "pchips", id: "pchips", role: "toolbar", "aria-label": "Kasb bo'yicha" }));
    v.appendChild(h("div", { class: "qtabs", id: "qtabs", role: "tablist" }));
    v.appendChild(h("div", { class: "fbar", id: "fbar" }));
    v.appendChild(h("div", { id: "lst" }));
    paintAiBtn();
    paintCands();
  }
  var AI_EX = ["Chilonzor yoki Sergelidan, 20–30 yosh, rus tilini biladigan",
    "Call centerda ishlagan, ovozli javob yuborgan, 6 mln gacha so'raydigan",
    "Shu hafta kelgan, hali qo'ng'iroq qilinmagan kuchli nomzodlar"];
  function sugg(on) { var e = document.getElementById("sugg"); if (e) e.classList.toggle("on", !!on && !S.q); }
  // «AI bilan topish» tugmasi — 2 va undan ko'p so'zli so'rovda (ism yoki telefon uchun kerak emas).
  function paintAiBtn() {
    var box = document.getElementById("srch"), q = document.getElementById("q");
    if (!box || !q) return;
    var t = q.value.replace(/\s+/g, " ").trim();
    box.classList.toggle("ai", words(t) >= 2 && !(S.ai && S.ai.q === t && (S.ai.crit || S.ai.loading)));
  }

  /* ---------- AI qidiruv (web/lib/hr-search.js → search.js, window.HRSearch) ----------
     So'rov matni serverga → AI shartga aylantiradi → saralashni shu yerda kod qiladi (nomzodlar AI ga bormaydi). */
  function critEmpty(c) { return !HRSearch.softKeys(c).length && !c.statuses.length && !c.vac && !c.days; }
  function aiOn() { return !!(S.ai && S.ai.crit && !S.ai.none); }
  function runAi(text) {
    text = String(text || "").replace(/\s+/g, " ").trim();
    if (text.length < 3 || !window.HRSearch) return;
    S.ai = { q: text, loading: true }; S.q = text; S.limit = 50;
    var q = document.getElementById("q"); if (q) { q.value = text; q.blur(); }
    sugg(false); paintAiBtn(); paintCands();
    api("/api/hr/find", "POST", { q: text }).then(function (r) {
      if (!S.ai || S.ai.q !== text) return;
      S.ai = { q: text, crit: r.crit, ms: r.ms, none: critEmpty(r.crit) };
      if (!S.ai.none) { S.f = blankF(); S.tab = "all"; S.sort = "score"; }
    }).catch(function (e) {
      if (S.ai && S.ai.q === text) S.ai = { q: text, err: e.message };
    }).then(function () { paintAiBtn(); paintCands(); });
  }
  var RU_S = { free: "erkin", work: "bemalol", weak: "ozgina bo'lsa ham" };
  var SHIFT_S = { full: "To'liq kun", half: "Yarim kun", eve: "Kechki smena" };
  function rangeT(a, b, f, unit) {
    if (a && b) return f(a) + "–" + f(b) + unit;
    return a ? f(a) + unit + " va undan ko'p" : f(b) + unit + " gacha";
  }
  // AI tushungan shartlar — har biri chip; × bosilsa shu shart olib tashlanadi (AI qayta chaqirilmaydi).
  function aiChips(c) {
    var out = [], re = function () { S.limit = 50; paintCands(); };
    var chip = function (t, rm) { out.push(h("span", { class: "chip" }, t, h("button", { type: "button", "aria-label": "Olib tashlash: " + t, "data-tip": "Olib tashlash", onclick: function () { rm(); re(); } }, icon("x")))); };
    c.places.forEach(function (p, i) { chip(p.district || regT(p.region), function () { c.places.splice(i, 1); }); });
    if (c.ageMin || c.ageMax) chip(rangeT(c.ageMin, c.ageMax, String, " yosh"), function () { c.ageMin = c.ageMax = null; });
    if (c.payMin || c.payMax) chip(rangeT(c.payMin, c.payMax, function (n) { return mln(n).replace(" mln", ""); }, " mln"), function () { c.payMin = c.payMax = null; });
    if (c.exp.length) chip(c.exp.map(function (k) { return EXP_L[k]; }).join(" yoki "), function () { c.exp = []; });
    if (c.ru) chip("Rus tili: " + RU_S[c.ru], function () { c.ru = ""; });
    if (c.shift) chip(SHIFT_S[c.shift], function () { c.shift = ""; });
    if (c.near) chip("Yaqin yashaydi", function () { c.near = false; });
    if (c.scoreMin) chip(c.scoreMin + "+ ball", function () { c.scoreMin = null; });
    if (c.voice) chip("Ovozli javob bor", function () { c.voice = false; });
    c.words.forEach(function (w, i) { chip("«" + w + "»", function () { c.words.splice(i, 1); }); });
    if (c.statuses.length) chip(c.statuses.map(function (g) { return (TAB[g] || {}).t || g; }).join(", "), function () { c.statuses = []; });
    else if (c.active) chip("Faqat faol nomzodlar", function () { c.active = false; });
    if (c.vac) { var v = S.vacs.filter(function (x) { return x.id === c.vac; })[0]; chip(v ? v.title + (v.city ? " · " + v.city : "") : "Vakansiya", function () { c.vac = ""; }); }
    if (c.days) chip(c.days === 1 ? "Bugun kelgan" : "Oxirgi " + c.days + " kun", function () { c.days = null; });
    if (c.sort === "pay") chip("Kam maosh so'raydigan birinchi", function () { c.sort = "fit"; });
    if (c.sort === "new") chip("Yangilari birinchi", function () { c.sort = "fit"; });
    return out;
  }
  function aiOff() { S.ai = null; S.q = ""; var q = document.getElementById("q"); if (q) q.value = ""; paintAiBtn(); S.limit = 50; paintCands(); }
  function paintAi(rk) {
    var box = document.getElementById("aip"); if (!box) return;
    box.innerHTML = ""; box.className = "aip";
    var a = S.ai;
    if (!a) return;
    var lab = h("span", { class: "lab" }, icon("spark"), "AI");
    var close = h("button", { class: "ibtn sm", type: "button", "aria-label": "AI qidiruvni yopish", "data-tip": "Yopish", onclick: aiOff }, icon("x"));
    if (a.loading) { box.appendChild(lab); box.appendChild(h("span", { class: "spin-dot" })); box.appendChild(h("span", { class: "mute" }, "So'rov tahlil qilinmoqda…")); return; }
    if (a.err || a.none) {
      box.classList.add("soft");
      box.appendChild(lab);
      box.appendChild(h("span", null, a.err ? a.err : "So'rovdan aniq shart topilmadi — so'zma-so'z qidiruv ko'rsatildi."));
      if (a.err) box.appendChild(h("button", { class: "lnk", type: "button", onclick: function () { runAi(a.q); } }, "Qayta urinish"));
      box.appendChild(h("span", { class: "sp" })); box.appendChild(close);
      return;
    }
    var c = a.crit;
    box.appendChild(lab);
    aiChips(c).forEach(function (x) { box.appendChild(x); });
    box.appendChild(h("span", { class: "sp" })); box.appendChild(close);
    var soft = HRSearch.softKeys(c).length, good = 0;
    rk.forEach(function (r) { if (r.good) good++; });
    var sum = h("div", { class: "sum" });
    if (soft) sum.appendChild(h("span", null, h("b", null, good), " mos", rk.length - good ? [" · ", h("b", null, rk.length - good), " qisman mos"] : null));
    else sum.appendChild(h("span", null, h("b", null, rk.length), " nomzod"));
    if (c.ignored.length) sum.appendChild(h("span", null, "Hisobga olinmadi: " + c.ignored.map(function (x) { return "«" + x + "»"; }).join(", ") + " — bunday ma'lumot bazada yo'q"));
    box.appendChild(sum);
  }

  function paintCands() {
    if (!document.getElementById("lst")) return;
    var base, rk = [];
    S.rank = null;
    if (aiOn()) {
      rk = HRSearch.rankItems(S.items.filter(function (x) { return match(x, S.f); }), S.ai.crit);
      S.rank = {}; rk.forEach(function (r) { S.rank[r.it.id] = r; });
      base = rk.map(function (r) { return r.it; });
    } else base = S.items.filter(function (x) { return match(x, S.f); });
    var list = base.filter(function (x) { return inTab(x, S.tab); });
    // AI rejimida «Eng mos» — AI shartiga moslik tartibi (rankItems allaqachon saralagan).
    if (!S.rank || S.sort !== "score") list.sort(SORTS[S.sort][1]);
    // Ochiq nomzod holati o'zgarib ro'yxatdan chiqsa ham «keyingi» eski tartib bo'yicha davom etadi (oyna yopilguncha).
    var ids = list.map(function (x) { return x.id; });
    if (!S.open || ids.indexOf(S.open) >= 0 || S.list.indexOf(S.open) < 0) S.list = ids;
    var sub = document.getElementById("sub");
    sub.textContent = S.items.length + " nomzod · " + updated();
    paintAi(rk);

    var qt = document.getElementById("qtabs"); qt.innerHTML = "";
    TABS.forEach(function (t) {
      var n = t.st ? base.filter(function (x) { return inTab(x, t.k); }).length : base.length;
      qt.appendChild(h("button", { class: S.tab === t.k ? "on" : null, role: "tab", "aria-selected": S.tab === t.k ? "true" : "false",
        onclick: function () { S.tab = t.k; S.limit = 50; paintCands(); } }, t.t, h("span", { class: "n" }, n)));
    });
    paintPchips();
    paintFilters();
    if (S.ai && S.ai.loading) {
      var box = document.getElementById("lst"); box.innerHTML = "";
      box.appendChild(h("div", { class: "list" }, h("div", { class: "empty" }, h("span", { class: "spin-dot big" }), h("b", null, "AI mos nomzodlarni qidirmoqda"), "Odatda 1–2 soniya")));
      return;
    }
    paintList(list);
  }
  // Kasb kartochkalari: qaysi kasbda nechta nomzod (boshqa filtrlar hisobga olinadi, kasb filtri — yo'q).
  function paintPchips() {
    var box = document.getElementById("pchips"); if (!box) return;
    box.innerHTML = "";
    var pool = S.items.filter(function (x) { return match(x, Object.assign({}, S.f, { prof: "" })); });
    var pc = count(pool, profId), ids = Object.keys(pc).sort(function (a, b) { return pc[b] - pc[a]; });
    if (S.f.prof && ids.indexOf(S.f.prof) < 0) ids.unshift(S.f.prof);
    if (ids.length < 2 && !S.f.prof) { box.hidden = true; return; }
    box.hidden = false;
    var set = function (k) { S.f.prof = k; S.limit = 50; paintCands(); };
    box.appendChild(h("button", { class: "all" + (!S.f.prof ? " on" : ""), onclick: function () { set(""); } }, "Hamma kasblar", h("em", null, pool.length)));
    ids.forEach(function (k) {
      var p = CAT.PROF_BY[k] || {};
      box.appendChild(h("button", { class: S.f.prof === k ? "on" : null, "aria-pressed": S.f.prof === k ? "true" : "false", onclick: function () { set(S.f.prof === k ? "" : k); } },
        tile(p.icon || "briefcase", p.sphere || "sales", "xs"), profShort(k), h("em", null, pc[k] || 0)));
    });
  }
  function fsel(key, label, opts) {
    var on = !!S.f[key], shown = label;
    opts.forEach(function (o) { (o.group ? o.items : [o]).forEach(function (x) { if (x[0] === S.f[key]) shown = x[2] || x[1]; }); });
    return h("label", { class: "fsel" + (on ? " on" : "") }, h("span", null, shown),
      h("select", { "aria-label": label, onchange: function (e) { S.f[key] = e.target.value; S.limit = 50; paintCands(); } },
        h("option", { value: "" }, label),
        opts.map(function (o) {
          if (o.group) return h("optgroup", { label: o.group }, o.items.map(function (x) { return h("option", { value: x[0], selected: S.f[key] === x[0] || null }, x[1]); }));
          return h("option", { value: o[0], selected: S.f[key] === o[0] || null }, o[1]);
        })));
  }
  function paintFilters() {
    var fb = document.getElementById("fbar"); fb.innerHTML = "";
    // Hudud: viloyat, ko'p nomzodli viloyatda — tumanlari bilan.
    var regC = count(S.items, function (x) { return x.region; });
    var locOpts = Object.keys(regC).sort(function (a, b) { return regC[b] - regC[a]; }).map(function (r) {
      var dc = count(S.items.filter(function (x) { return x.region === r; }), function (x) { return x.district; });
      var ds = Object.keys(dc).sort(function (a, b) { return dc[b] - dc[a]; });
      if (ds.length < 2) return [r, regT(r)];
      return { group: regT(r), items: [[r, "Butun " + regT(r), regT(r)]].concat(ds.map(function (d) { return [r + "|" + d, d]; })) };
    });
    fb.appendChild(fsel("score", "Ball", [["70", "Kuchli · 70+", "Kuchli"], ["50", "Yaxshi va kuchli · 50+", "50+ ball"], ["30", "O'rtacha · 30–49", "O'rtacha"], ["0", "Zaif · 30 dan past", "Zaif"]]));
    fb.appendChild(fsel("loc", "Hudud", locOpts));
    // Tajriba: sotuv kasblarida — qayerda ishlagan, katalogning boshqa kasblarida — kasbda necha yil (bazada borlari ko'rsatiladi).
    var exC = count(S.items, function (x) { return x.exp; });
    var expOpts = [{ group: "Qayerda ishlagan", items: [["cc", "Call center"], ["sales", "Sotuv"], ["other", "Boshqa soha"]] },
      { group: "Kasbda necha yil", items: [["3+", "3 yildan ko'p", "3+ yil"], ["1-3", "1–3 yil"], ["<1", "1 yilgacha"]] }]
      .map(function (g) { return { group: g.group, items: g.items.filter(function (x) { return exC[x[0]] || S.f.exp === x[0]; }) }; })
      .filter(function (g) { return g.items.length; });
    fb.appendChild(fsel("exp", "Tajriba", expOpts.concat([["none", "Tajribasiz"]])));
    var inC = count(S.items, indId), inds = Object.keys(inC);
    if (inds.length) fb.appendChild(fsel("ind", "Tarmoq", inds.sort(function (a, b) { return inC[b] - inC[a]; }).map(function (k) { return [k, indT(k) || k]; })));
    fb.appendChild(fsel("age", "Yosh", [["18-25", "18–25", "18–25 yosh"], ["26-35", "26–35", "26–35 yosh"], ["36-45", "36–45", "36–45 yosh"], ["46-99", "46 va katta", "46+ yosh"]]));
    fb.appendChild(fsel("pay", "Maosh", [["5", "5 mln gacha"], ["7", "7 mln gacha"], ["10", "10 mln gacha"]]));
    if (S.vacs.length > 1) fb.appendChild(fsel("vac", "Vakansiya", S.vacs.map(function (x) { return [x.id, x.title + (x.city ? " · " + x.city : "")]; })));
    if (S.f.src) fb.appendChild(fsel("src", "Manba", Object.keys(SRC).map(function (k) { return [k, SRC[k]]; })));
    fb.appendChild(h("button", { class: "ftog" + (S.f.voice ? " on" : ""), "aria-pressed": S.f.voice ? "true" : "false",
      onclick: function () { S.f.voice = !S.f.voice; S.limit = 50; paintCands(); } }, "Ovozli javob bor"));
    if (activeCount()) fb.appendChild(h("button", { class: "btn ghost sm", onclick: function () { S.f = blankF(); S.limit = 50; paintCands(); } }, "Tozalash"));
    fb.appendChild(h("div", { class: "sp" }));
    fb.appendChild(h("label", { class: "fsel plain" }, h("span", null, SORTS[S.sort][0]), h("select", { "aria-label": "Saralash", onchange: function (e) { S.sort = e.target.value; paintCands(); } },
      Object.keys(SORTS).map(function (k) { return h("option", { value: k, selected: S.sort === k || null }, SORTS[k][0]); }))));
    fb.appendChild(h("div", { class: "vtog", role: "group", "aria-label": "Ko'rinish" }, [["list", "list", "Ro'yxat"], ["cards", "grid", "Kartochkalar"]].map(function (x) {
      return h("button", { class: S.view === x[0] ? "on" : null, "aria-pressed": S.view === x[0] ? "true" : "false", "data-tip": x[2], "aria-label": x[2],
        onclick: function () { S.view = x[0]; try { localStorage.setItem("hrn-view", x[0]); } catch (e) {} paintCands(); } }, icon(x[1]));
    })));
    fb.appendChild(h("button", { class: "ibtn", "data-tip": "Ro'yxatni Excel'ga yuklab olish", "aria-label": "Excel'ga yuklab olish", onclick: function () { csv(S.list.map(function (id) { return S.byId[id]; })); } }, icon("down")));
  }
  function paintList(list) {
    var box = document.getElementById("lst"); box.innerHTML = "";
    if (!list.length) {
      var reset = function () { S.q = ""; S.ai = null; S.f = blankF(); var q = document.getElementById("q"); if (q) q.value = ""; paintAiBtn(); paintCands(); };
      var em = h("div", { class: "empty" });
      if (aiOn()) {
        em.appendChild(h("b", null, "Barcha shartga mos nomzod yo'q"));
        em.appendChild(h("span", null, "Yuqoridagi shartlardan birini olib tashlang — ro'yxat kengayadi."));
      } else if (!S.ai && words(S.q) >= 2) {
        em.appendChild(h("b", null, "So'zma-so'z topilmadi"));
        em.appendChild(h("button", { class: "btn pri", type: "button", onclick: function () { runAi(S.q); } }, icon("spark"), "AI bilan topish"));
      } else {
        em.appendChild(h("b", null, "Hech kim topilmadi"));
        em.appendChild(S.q || activeCount() ? h("button", { class: "lnk", onclick: reset }, "Qidiruv va filtrlarni tozalash") : h("span", null, "Bu bo'limda hozircha nomzod yo'q."));
      }
      box.appendChild(h("div", { class: "list" }, em));
      return;
    }
    var soft = S.rank ? HRSearch.softKeys(S.ai.crit).length : 0;
    var stop = function (e) { e.stopPropagation(); };
    var multi = !S.f.prof && Object.keys(count(list, profId)).length > 1;
    if (S.view === "cards") return paintGrid(box, list, soft);
    var l = h("div", { class: "list" }, h("div", { class: "lhead" }, h("span"), h("span", null, "Nomzod"), h("span", { class: "pay" }, "Maosh"), h("span", null, "Holat"), h("span", null, "Ball"), h("span")));
    list.slice(0, S.limit).forEach(function (it) {
      var meta = [multi ? profShort(profId(it)) : "", it.age ? it.age + " yosh" : "", place(it), EXP[it.exp] || ""].filter(Boolean).join(" · ") || "Ma'lumot kam";
      l.appendChild(h("div", { class: "row" + (S.open === it.id ? " sel" : ""), "data-id": it.id, onclick: function () { openCand(it.id); } },
        h("div", { class: "av" }, initials(it.name)),
        h("div", { class: "nm" },
          h("b", null, it.status === "new" && !it.seen ? h("i", { class: "dot", "data-tip": "Hali ko'rilmagan" }) : null, h("em", null, it.name),
            it.voice ? h("span", { "data-tip": "Ovozli javob: " + it.voice + " ta" }, icon("mic")) : null),
          h("span", null, meta), soft ? fitEl(S.rank[it.id]) : null, statusEl(it)),
        h("div", { class: "pay" }, it.pay ? mln(it.pay) : h("span", { class: "mute" }, "—")),
        h("div", { class: "stc" }, statusEl(it)),
        h("div", null, scoreEl(it)),
        it.phone ? h("a", { class: "call", href: tel(it.phone), onclick: stop, "data-tip": "Qo'ng'iroq: " + it.phone, "aria-label": "Qo'ng'iroq" }, icon("phone")) : h("span")));
    });
    if (list.length > S.limit) l.appendChild(h("div", { class: "lfoot" }, h("button", { class: "btn", onclick: function () { S.limit += 50; paintCands(); } }, "Yana ko'rsatish · " + (list.length - S.limit) + " ta qoldi")));
    box.appendChild(l);
  }
  // Kartochka ko'rinishi (rezyume uslubi): kim, qaysi kasbga, nomi bilan yozilgan javoblar, holat va aloqa.
  function paintGrid(box, list, soft) {
    var g = h("div", { class: "cgrid" }), stop = function (e) { e.stopPropagation(); };
    var kv = function (l, v, full, cls) { return h("div", null, h("dt", null, l), h("dd", { class: cls || null, "data-tip": full || null }, v)); };
    var md = function (n, ic, t) { return n ? h("span", { class: "md", "data-tip": t }, icon(ic), typeof n === "number" ? n : null) : null; };
    list.slice(0, S.limit).forEach(function (it) {
      var ind = indT(indId(it)), all = it.facts || [], isExp = function (f) { return f.k === "pexp" || f.k === "exp"; }, ex = all.filter(isExp)[0];
      var rows = all.filter(function (f) { return !isExp(f); }).slice(0, 3).map(function (f) { return [f.k, ANS_L[f.k] || f.l, ansS(f), f.l + ": " + f.t]; });
      // Javob kam bo'lsa (yarim anketa, reklama formasi) — nomzod haqida ma'lum bo'lgan boshqa narsalar.
      [["ru", "Rus tili", RU[it.ru]], ["shift", "Grafik", SHIFT[it.shift]], ["stab", "Oxirgi ishda", STAB[it.stab]]].forEach(function (x) {
        if (rows.length < 3 && x[2] && !rows.some(function (r) { return r[0] === x[0]; })) rows.push(x);
      });
      g.appendChild(h("article", { class: "ccard" + (S.open === it.id ? " sel" : "") + (it.status === "out" || it.status === "left" ? " dim" : ""), "data-id": it.id, tabindex: "0",
        onclick: function () { openCand(it.id); }, onkeydown: function (e) { if (e.key === "Enter" && e.target === e.currentTarget) openCand(it.id); } },
        h("div", { class: "ct" }, avEl(it),
          h("div", { class: "who" }, h("h3", null, it.name),
            h("span", null, [it.age ? it.age + " yosh" : "", place(it)].filter(Boolean).join(" · ") || "Ma'lumot kam")),
          ringEl(it)),
        h("div", { class: "cp" }, h("b", null, profShort(profId(it))), ind ? h("span", null, ind) : null),
        h("dl", { class: "ckv" },
          kv("Maosh", it.pay ? mln(it.pay) + " so'm" : it.payT || "aytilmagan", null, it.pay ? "m" : it.payT ? null : "no"),
          ex || EXP_L[it.exp] ? kv("Tajriba", ex ? ansT(ex) : EXP_L[it.exp], ex ? ex.l + ": " + ex.t : null) : null,
          rows.map(function (r) { return kv(r[1], r[2], r[3]); })),
        soft ? fitEl(S.rank[it.id]) : null,
        h("div", { class: "cb2" }, statusEl(it), h("span", { class: "sp" }),
          md(it.voice, "mic", "Ovozli javob: " + it.voice + " ta"), md(it.video, "film", "Video: " + it.video + " ta"), md(it.photo, "photo", "Rasm: " + it.photo + " ta"),
          md(!!it.portfolio, "link", "Portfolio bor"),
          it.tg ? h("a", { class: "cact", href: "https://t.me/" + it.tg, target: "_blank", rel: "noopener", onclick: stop, "data-tip": "Telegram", "aria-label": "Telegram: " + it.name }, icon("send")) : null,
          it.phone ? h("a", { class: "cact", href: tel(it.phone), onclick: stop, "data-tip": "Qo'ng'iroq: " + it.phone, "aria-label": "Qo'ng'iroq: " + it.name }, icon("phone")) : null)));
    });
    if (list.length > S.limit) g.appendChild(h("div", { class: "lfoot g" }, h("button", { class: "btn", onclick: function () { S.limit += 50; paintCands(); } }, "Yana ko'rsatish · " + (list.length - S.limit) + " ta qoldi")));
    box.appendChild(g);
  }
  // Qatordagi izoh: nima mos emas va nomzod nimani aytmagan — HR qo'ng'iroqdan oldin ko'radi.
  var UNK_T = { places: "tuman", age: "yosh", pay: "maosh", exp: "tajriba", ru: "rus tili", shift: "grafik", near: "qatnash", words: "matnli javob" };
  function badT(it, k) {
    switch (k) {
      case "places": return place(it);
      case "age": return it.age + " yosh";
      case "pay": return mln(it.pay) + " so'raydi";
      case "exp": return EXP_L[it.exp] || "";
      case "ru": return "rus tili: " + (RU[it.ru] || "").toLowerCase();
      case "shift": return (SHIFT[it.shift] || "").toLowerCase();
      case "near": return (REACH[it.reach] || "").toLowerCase();
      case "score": return it.score + " ball";
      case "voice": return "ovozli javob yo'q";
    }
    return k;
  }
  function unkT(r) {
    return r.unk.map(function (k) { return k === "words" ? S.ai.crit.words.map(function (w) { return "«" + w + "»"; }).join(", ") + " haqida" : UNK_T[k]; }).join(", ");
  }
  function fitEl(r) {
    if (!r) return null;
    if (r.full) return h("span", { class: "fit ok" }, "Hamma shart mos");
    if (r.good) return h("span", { class: "fit" }, h("strong", null, "Mos"), " · aytmagan: " + unkT(r));
    var parts = [];
    if (r.bad.length) parts.push(h("i", null, "Mos emas: " + r.bad.map(function (k) { return badT(r.it, k); }).join(", ")));
    if (r.unk.length) parts.push(h("span", null, (r.bad.length ? " · " : "") + "Aytmagan: " + unkT(r)));
    return h("span", { class: "fit" }, parts);
  }
  function paintRowsSel() {
    document.querySelectorAll(".row, .ccard").forEach(function (r) { r.classList.toggle("sel", r.getAttribute("data-id") === S.open); });
  }
  function csv(list) {
    var cols = [["Ism", "name"], ["Kasb", function (x) { return profT(profId(x)); }], ["Tarmoq", function (x) { return indT(indId(x)); }], ["Telefon", "phone"], ["2-raqam", "phone2"], ["Telegram", function (x) { return x.tg ? "@" + x.tg : ""; }], ["Yosh", "age"],
      ["Hudud", function (x) { return regT(x.region); }], ["Tuman", "district"], ["Tajriba", function (x) { return EXP[x.exp] || ""; }],
      ["Rus tili", function (x) { return RU[x.ru] || ""; }], ["Maosh (mln)", function (x) { return x.pay ? x.pay / 1e6 : x.payT; }], ["Ball", "score"],
      ["Holat", function (x) { return ST[x.status]; }], ["Manba", function (x) { return SRC[srcG(x)]; }], ["Ovozli javob", "voice"],
      ["Portfolio", "portfolio"], ["Sana", function (x) { return dmy(x.at); }], ["HR izohi", "note"], ["Jadvaldagi izoh", "leadNote"]];
    var q = function (v) { v = v == null ? "" : String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [cols.map(function (c) { return c[0]; }).join(";")].concat(list.map(function (x) {
      return cols.map(function (c) { return q(typeof c[1] === "function" ? c[1](x) : x[c[1]]); }).join(";");
    }));
    var a = h("a", { href: URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" })), download: "nomzodlar-" + dayKey(new Date().toISOString()) + ".csv" });
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast(list.length + " ta nomzod faylga yozildi");
  }

  /* ================= nomzod oynasi ================= */
  function openCand(id) { go(S.page, id); }
  function closeDrawer() { go(S.page); }
  function step(d) {
    var i = S.list.indexOf(S.open);
    if (i < 0 || !S.list[i + d]) return;
    openCand(S.list[i + d]);
  }
  document.addEventListener("keydown", function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName);
    if (e.key === "Escape") { if (S.menu) { S.menu = false; renderTop(); } else if (S.open && !typing) closeDrawer(); else if (typing) document.activeElement.blur(); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/" && (S.page === "nomzodlar" || S.page === "bosh")) { var q = document.getElementById(S.page === "bosh" ? "gq" : "q"); if (q) { e.preventDefault(); q.focus(); q.select(); } }
    if (S.open && (e.key === "ArrowRight" || e.key === "j")) step(1);
    if (S.open && (e.key === "ArrowLeft" || e.key === "k")) step(-1);
  });
  function loadDetail(id) {
    api("/api/hr/cand/" + enc(id)).then(function (d) {
      if (S.open !== id) return; S.detail = d;
      var it = S.byId[id]; if (it && !it.seen) { it.seen = new Date().toISOString(); if (S.page === "nomzodlar") paintCands(); }
    }).catch(function (e) { if (S.open === id) S.dErr = e.message; }).then(function () { if (S.open === id) paintDrawer(); });
  }

  function paintDrawer() {
    var box = document.getElementById("drawer"); if (!box) return;
    box.innerHTML = "";
    document.body.style.overflow = S.open ? "hidden" : "";
    if (!S.open) return;
    var it = S.byId[S.open];
    box.appendChild(h("div", { class: "dbg", onclick: closeDrawer }));
    var dr = h("aside", { class: "drawer", role: "dialog", "aria-modal": "true", "aria-label": it ? it.name : "Nomzod" });
    box.appendChild(dr);
    var i = S.list.indexOf(S.open);
    dr.appendChild(h("div", { class: "dnav" },
      h("button", { class: "ibtn", disabled: i <= 0 || null, onclick: function () { step(-1); }, "data-tip": "Oldingi (←)", "aria-label": "Oldingi nomzod" }, icon("left")),
      h("button", { class: "ibtn", disabled: i < 0 || i >= S.list.length - 1 || null, onclick: function () { step(1); }, "data-tip": "Keyingi (→)", "aria-label": "Keyingi nomzod" }, icon("right")),
      i >= 0 ? h("span", null, (i + 1) + " / " + S.list.length) : null, h("span", { class: "sp" }),
      h("button", { class: "ibtn", onclick: closeDrawer, "data-tip": "Yopish (Esc)", "aria-label": "Yopish" }, icon("x"))));
    if (!it) { dr.appendChild(h("div", { class: "empty" }, S.loading || !S.items.length ? "Yuklanmoqda…" : "Nomzod topilmadi.")); return; }
    dr.appendChild(h("div", { class: "dh", id: "dh" }));
    var body = h("div", { class: "db" });
    dr.appendChild(body);
    paintHead();
    var d = S.detail, isBot = it.kind !== "lead";

    body.appendChild(h("div", { class: "contact" },
      it.phone ? h("a", { class: "btn pri", href: tel(it.phone) }, icon("phone"), it.phone) : h("span", { class: "mute" }, "Telefon yo'q"),
      it.phone ? h("button", { class: "btn", onclick: function () { copy(it.phone, "Raqam nusxalandi"); }, "data-tip": "Raqamni nusxalash", "aria-label": "Raqamni nusxalash" }, icon("copy")) : null,
      it.phone2 ? h("a", { class: "btn", href: tel(it.phone2), "data-tip": "Ikkinchi raqam" }, it.phone2) : null,
      it.tg ? h("a", { class: "btn", href: "https://t.me/" + it.tg, target: "_blank", rel: "noopener" }, icon("send"), "Telegram") : null));

    body.appendChild(h("div", { class: "sect" }, h("h4", null, "Holat"), h("div", { id: "dstat" })));
    paintStatus();

    var F = function (k, v) { return v ? h("div", null, h("span", null, k), h("b", null, v)) : null; };
    var vac = S.vacs.filter(function (x) { return x.id === it.vac; })[0];
    var SKIP_F = { exp: 1, pexp: 1, ru: 1, shift: 1, stab: 1 };
    body.appendChild(h("div", { class: "sect" }, h("h4", null, "Ma'lumot"), h("div", { class: "facts" },
      F("Kasb", profT(profId(it))), F("Tarmoq", indT(indId(it))),
      F("Yosh", it.age ? it.age + " yosh" : ""), F("Hudud", it.place || place(it)), F("Qatnash", REACH[it.reach]),
      F("Tajriba", EXP_L[it.exp] ? EXP_L[it.exp] + (it.stab ? " · oxirgi ishda " + STAB[it.stab] : "") : ""),
      F("Rus tili", RU[it.ru]), F("Grafik", SHIFT[it.shift]), F("Maosh kutilmasi", it.pay ? mln(it.pay) + " so'm" : it.payT),
      S.vacs.length > 1 && vac ? F("Vakansiya", vac.title + (vac.city ? " · " + vac.city : "")) : null,
      F("Manba", SRC[srcG(it)]), F(isBot ? "Botga kelgan" : "Bazaga qo'shilgan", dmy(it.at)),
      (it.facts || []).filter(function (x) { return !SKIP_F[x.k]; }).map(function (x) { return F(x.l, ansT(x)); }),
      (it.extra || []).map(function (x) { return F(x.l, x.t); }))));
    if (it.portfolio) body.appendChild(h("div", { class: "sect" }, h("h4", null, "Portfolio"), h("p", { class: "plink" }, linkify(it.portfolio))));
    if (it.about) body.appendChild(h("div", { class: "sect" }, h("h4", null, "O'zi haqida"), h("p", { class: "quote" }, it.about)));

    if (S.dErr) body.appendChild(h("div", { class: "err" }, S.dErr));
    var media = d ? (d.media || []).filter(function (x) { return x.url; }) : [];
    if (!d && !S.dErr && isBot) body.appendChild(h("div", { class: "sect mute" }, "Javoblar yuklanmoqda…"));
    var onlyVoice = media.every(function (x) { return x.kind === "voice"; });
    if (media.length) body.appendChild(h("div", { class: "sect" }, h("h4", null, onlyVoice ? "Ovozli javoblar" : "Javoblar va ishlar", h("span", { class: "x" }, media.length + " ta")),
      h("div", { class: "media" }, media.map(function (x) {
        var lab = (d.labels && d.labels[x.task]) || "Fayl";
        return h("div", { class: "m" }, h("span", null, lab + (x.dur ? " · " + Math.round(x.dur) + " soniya" : "")),
          x.kind === "voice" ? h("audio", { controls: true, preload: "none", src: x.url })
            : x.kind === "video" ? h("video", { controls: true, preload: "none", src: x.url, style: "max-width:100%;border-radius:10px" })
            : x.kind === "photo" ? h("img", { src: x.url, alt: lab, style: "max-width:100%;border-radius:10px" })
            : h("a", { href: x.url, target: "_blank", rel: "noopener" }, "Faylni ochish"));
      }))));

    // Izoh — maydondan chiqqanda o'zi saqlanadi.
    var saved = h("span", { class: "saved" });
    var note = h("textarea", { placeholder: "Qo'ng'iroq natijasi, taassurot, kelishilgan narsalar…", maxlength: 2000, "aria-label": "HR izohi" });
    note.value = (d && d.cand && d.cand.note != null ? d.cand.note : it.note) || "";
    var last = note.value;
    var saveNote = function () {
      if (note.value === last) return;
      var val = note.value; saved.textContent = "Saqlanmoqda…";
      api("/api/hr/cand/" + enc(it.id) + "/note", "POST", { note: val }).then(function () {
        last = val; it.note = val; it._hay = null; if (d && d.cand) d.cand.note = val; saved.textContent = "Saqlandi";
      }).catch(function (e) { saved.textContent = ""; toast("Izoh saqlanmadi: " + e.message, true); });
    };
    note.addEventListener("blur", saveNote);
    body.appendChild(h("div", { class: "sect" }, h("h4", null, "Izoh", h("span", { class: "x" }, saved)), note,
      it.leadNote ? h("p", { class: "note" }, "Jadvaldagi belgi: «" + it.leadNote + "»") : null));

    var more = function (title, extra, inner, open) {
      return h("details", { class: "more", open: open || null }, h("summary", null, title, extra ? h("span", { class: "x" }, extra) : null), h("div", { class: "in" }, inner));
    };
    body.appendChild(more("Ball tafsiloti", it.score + " / 100", h("ul", { class: "why" }, (it.why || []).map(function (w) { return h("li", { class: w[0] ? null : "n" }, w[1]); }))));
    if (d) {
      var ans = (d.cand && d.cand.answers) || {}, labs = d.labels || {};
      var qa = Object.keys(labs).filter(function (k) { return ans[k] && ["lead", "consent", "name", "phone"].indexOf(k) < 0 && (ans[k].t || ans[k].v); });
      if (qa.length) body.appendChild(more("Anketa javoblari", qa.length + " ta", h("div", { class: "qa" }, qa.map(function (k) {
        return h("div", null, h("span", null, labs[k]), h("p", null, String(ans[k].t || ans[k].v)));
      }))));
      if (isBot && (d.rubric || []).length) body.appendChild(more("Baholash", it.rating != null ? "o'rtacha " + String(it.rating).replace(".", ",") + " / 5" : "ovozni tinglab baholang", h("div", { id: "drub" })));
      if (isBot) body.appendChild(inviteForm(it));
      var ev = (d.events || []).filter(function (e) { return EV[e.kind]; }).slice().reverse().slice(0, 30);
      if (ev.length) body.appendChild(more("Tarix", ev.length + " ta voqea", h("ul", { class: "tl" }, ev.map(function (e) {
        var x = e.data || {}, ex = x.decision !== undefined ? (DEC[x.decision] || "bekor qilindi") : x.to || "";
        return h("li", null, h("span", null, dm(e.at) + " " + hm(e.at)), h("div", null, EV[e.kind], ex ? h("span", { class: "mute" }, " · " + ex) : null, x.by ? h("span", { class: "mute" }, " · " + x.by) : null));
      }))));
      paintRubric();
    }
    body.appendChild(h("div", { class: "sect", id: "dbase" }));
    paintBase();
  }
  // Portfolio matnidagi havolalar — faqat http(s) yoki domen ko'rinishidagi so'zlar havola bo'ladi (innerHTML ishlatilmaydi).
  function linkify(t) {
    return String(t).split(/(\s+)/).map(function (w) {
      var u = w.replace(/[),.;]+$/, "");
      if (/^https?:\/\/\S+$/i.test(u) || /^(www\.|t\.me\/|instagram\.com\/|behance\.net\/|dribbble\.com\/|youtube\.com\/|youtu\.be\/|drive\.google\.com\/|tiktok\.com\/)\S*$/i.test(u)) {
        return [h("a", { href: /^https?:/i.test(u) ? u : "https://" + u, target: "_blank", rel: "noopener noreferrer" }, u), w.slice(u.length)];
      }
      return w;
    });
  }
  function paintHead() {
    var el = document.getElementById("dh"), it = S.byId[S.open]; if (!el || !it) return;
    el.innerHTML = "";
    var l = lvl(it.score);
    add(el, [h("div", { class: "av s-" + sphereOf(profId(it)) }, initials(it.name)),
      h("div", { style: "min-width:0;flex:1" }, h("h2", null, it.name),
        h("div", { class: "meta" }, [profShort(profId(it)) + (indT(indId(it)) ? " · " + indT(indId(it)) : ""), it.age ? it.age + " yosh" : "", place(it)].filter(Boolean).join(" · ")),
        h("div", { class: "badges" }, statusEl(it), h("span", { class: "mute sm" }, LVL_T[l] + " nomzod"))), ringEl(it, true)]);
  }

  /* --- holatni o'zgartirish --- */
  var MOVES = [["invited", "Suhbatga chaqirildi"], ["came", "Keldi"], ["nocome", "Kelmadi"], ["hired", "Ishga olindi"], ["reserve", "Zaxiraga"], ["out", "Rad etish"], ["left", "Ketdi"]];
  function paintStatus() {
    var box = document.getElementById("dstat"), it = S.byId[S.open]; if (!box || !it) return;
    box.innerHTML = "";
    var busy = !!S.busy;
    var shown = MOVES.filter(function (m) {
      if (m[0] === "nocome") return it.status === "invited";
      if (m[0] === "left") return it.status === "hired" || it.status === "left";
      return true;
    });
    box.appendChild(h("div", { class: "stbtns" }, shown.map(function (m) {
      var on = it.status === m[0];
      return h("button", { class: on ? "on" : null, disabled: on || busy || null, onclick: function () { pick(it, m[0]); } }, m[1]);
    })));
    var manual = it.decision || ["Skrining", "Intervyu", "Sinov", "Ishda", "Ketgan"].indexOf(it.stage) >= 0;
    if (S.ask && S.ask.id === it.id) {
      box.appendChild(h("div", { class: "ask" }, h("div", null, h("b", null, "Nomzodga Telegramda javob yuborilsinmi?"),
        h("div", { class: "mute sm" }, "Xushmuomala, tayyor matn: " + (S.ask.k === "reserve" ? "zaxiraga olinganini" : "bu safar mos kelmaganini") + " bildiradi.")),
        h("div", { class: "r" },
          h("button", { class: "btn pri sm", onclick: function () { var k = S.ask.k; S.ask = null; move(it, k, true); } }, "Ha, yuborish"),
          h("button", { class: "btn sm", onclick: function () { var k = S.ask.k; S.ask = null; move(it, k, false); } }, "Yo'q, faqat belgilash"),
          h("button", { class: "btn ghost sm", onclick: function () { S.ask = null; paintStatus(); } }, "Bekor qilish"))));
    } else if (manual && !busy) {
      box.appendChild(h("p", { class: "note" }, h("button", { class: "lnk", onclick: function () { move(it, "reset"); } }, "Holatni bekor qilish"),
        " — nomzod boshlang'ich holatiga qaytadi"));
    }
  }
  function pick(it, k) {
    // Zaxira va rad — botdan kelgan nomzodga xabar yuborish ixtiyoriy, har safar so'raladi. Jadval lidiga xabar bormaydi.
    if ((k === "reserve" || k === "out") && it.kind !== "lead") { S.ask = { id: it.id, k: k }; paintStatus(); return; }
    move(it, k, false);
  }
  function move(it, k, tell) {
    var id = enc(it.id), call = function (p, b) { return api("/api/hr/cand/" + id + p, "POST", b); };
    var ch = Promise.resolve(), told = false;
    if (k === "invited" || k === "came" || k === "hired") {
      if (it.decision && it.decision !== "skrining") ch = ch.then(function () { return call("/decide", { decision: "skrining", tell: false }); });
      ch = ch.then(function () { return call("/stage", { stage: { invited: "Skrining", came: "Intervyu", hired: "Ishda" }[k] }); });
    } else if (k === "left") ch = call("/stage", { stage: "Ketgan" });
    else if (k === "reserve" || k === "out" || k === "nocome") {
      ch = call("/decide", { decision: { reserve: "zaxira", out: "rad", nocome: "kelmadi" }[k], tell: !!tell }).then(function (r) { told = !!(r && r.told); });
    } else if (k === "reset") {
      ch = call("/decide", { decision: null, tell: false }).then(function () { return call("/stage", { stage: it.kind === "done" ? "Bot filtri" : "Ariza" }); });
    }
    var prev = it.status;
    it.status = k === "nocome" ? "out" : k === "reset" ? (it.kind === "lead" ? "lead" : it.kind === "done" ? "new" : "part") : k;
    S.busy = true; paintStatus(); paintHead(); if (S.page === "nomzodlar") paintCands();
    ch.then(function () {
      S.busy = false;
      toast(it.name + ": " + (ST[it.status] || "holat yangilandi").toLowerCase() + (told ? " · nomzodga xabar yuborildi" : ""));
      return load(true);
    }).catch(function (e) {
      S.busy = false; it.status = prev; toast("Saqlanmadi: " + e.message, true);
      paintStatus(); paintHead(); if (S.page === "nomzodlar") paintCands();
    }).then(function () { paintStatus(); });
  }

  function paintRubric() {
    var box = document.getElementById("drub"), it = S.byId[S.open], d = S.detail; if (!box || !it || !d) return;
    box.innerHTML = "";
    var rt = (d.cand && d.cand.rating) || {};
    box.appendChild(h("div", { class: "rub" }, d.rubric.map(function (r) {
      return h("div", { class: "r" }, h("span", { "data-tip": r.hint || null }, r.lab),
        h("span", { class: "dots" }, [1, 2, 3, 4, 5].map(function (n) {
          return h("button", { class: rt[r.k] === n ? "on" : null, "aria-label": r.lab + ": " + n, onclick: function () {
            var v = rt[r.k] === n ? 0 : n, b = {}; b[r.k] = v;
            if (v) rt[r.k] = v; else delete rt[r.k];
            paintRubric();
            api("/api/hr/cand/" + enc(it.id) + "/rate", "POST", { rating: b }).then(function () { load(true); }).catch(function (e) { toast("Baho saqlanmadi: " + e.message, true); });
          } }, n);
        })));
    })));
  }
  function inviteForm(it) {
    var when = h("input", { type: "text", placeholder: "Masalan: ertaga, 11:00", maxlength: 120 });
    var where = h("input", { type: "text", placeholder: "Manzil yoki mo'ljal", maxlength: 200 });
    var note = h("input", { type: "text", placeholder: "Ixtiyoriy: pasport olib keling", maxlength: 400 });
    var btn = h("button", { class: "btn pri", onclick: function () {
      if (!when.value.trim()) { when.focus(); toast("Kun va soatni yozing", true); return; }
      btn.disabled = true;
      api("/api/hr/cand/" + enc(it.id) + "/invite", "POST", { when: when.value.trim(), place: where.value.trim(), note: note.value.trim() }).then(function () {
        toast("Taklif yuborildi. Nomzod javob bersa, Telegramga xabar keladi"); when.value = ""; note.value = ""; load(true);
      }).catch(function (e) { toast("Yuborilmadi: " + e.message, true); }).then(function () { btn.disabled = false; });
    } }, icon("send"), "Taklifni yuborish");
    return h("details", { class: "more" }, h("summary", null, "Suhbatga Telegram orqali taklif", h("span", { class: "x" }, "nomzod «Boraman» bosadi")),
      h("div", { class: "in", style: "display:grid;gap:10px" }, h("label", { class: "fld" }, "Kun va soat", when), h("label", { class: "fld" }, "Manzil", where),
        h("label", { class: "fld" }, "Qo'shimcha", note), h("div", null, btn)));
  }
  function paintBase() {
    var box = document.getElementById("dbase"), it = S.byId[S.open]; if (!box || !it) return;
    box.innerHTML = "";
    var act = function (method, msg) {
      return function () {
        api("/api/hr/cand/" + enc(it.id) + "/base", method).then(function () { it.inBase = method === "POST"; toast(msg); paintBase(); load(true); })
          .catch(function (e) { toast(e.message, true); });
      };
    };
    box.appendChild(h("p", { class: "note", style: "margin:0" }, it.inBase ? "Telegram HR bazada bor. " : "Telegram HR bazada yo'q. ",
      it.inBase ? h("button", { class: "lnk", onclick: act("DELETE", "Telegram bazadan olindi") }, "Bazadan olish")
        : h("button", { class: "lnk", onclick: act("POST", "Telegram HR bazaga joylandi") }, "Bazaga joylash")));
  }

  /* ================= 2. Vakansiyalar ================= */
  // 2026-12-11: vakansiya ochish va tahrirlash shu yerda (oldin Call Center OS panelida edi). Server tekshiradi:
  // /api/hr/vac (saqlash, normSteps/normTasks), /api/hr/preview (nomzod ko'radigan suhbat — bot matnlaridan).
  var SRC_LINKS = [["", "Umumiy havola"], ["olx", "OLX"], ["hh", "hh.uz"], ["tg", "Telegram kanal"], ["insta", "Instagram"]];
  var TASK_MEDIA = [["voice", "Ovozli xabar"], ["video", "Video"], ["photo", "Rasm"]];
  function botName() { return S.state && S.state.bot && S.state.bot.on && S.state.bot.username || ""; }
  function vacLink(id, src) { var b = botName(); return b ? "https://t.me/" + b + "?start=" + id + (src ? "__" + src : "") : ""; }
  function isAdmin() { return !!(S.me && S.me.role === "admin"); }

  function pageVacs(v) {
    if (!S.state && !S.stateLoading) loadState();
    if (S.vid === "new" && !wizDone()) return pageWizard(v);
    if (S.vid) return pageVacEdit(v);
    var nOpen = S.vacs.filter(function (x) { return x.active; }).length;
    v.appendChild(ph("Vakansiyalar", S.vacs.length + " ta · " + nOpen + " ochiq · har biriga o'z bot havolasi",
      h("div", { class: "tools" }, h("a", { class: "btn pri", href: "#/vakansiyalar/new" }, icon("plus"), "Yangi vakansiya"))));
    if (!S.vacs.length) {
      v.appendChild(h("div", { class: "card empty" }, h("b", null, "Hali vakansiya yo'q"), "Kasbni tanlang — tavsif, bot savollari va topshiriqlar tayyor bo'lib keladi.",
        h("a", { class: "btn pri", href: "#/vakansiyalar/new" }, icon("plus"), "Yangi vakansiya")));
      return;
    }
    v.appendChild(h("div", { class: "board" }, h("aside", { class: "side", id: "vside" }), h("div", { class: "vmain", id: "vmain" })));
    paintBoard();
  }
  // Doska filtrlari (hh uslubi): har bo'limdagi son — shu bo'limdan tashqari hamma filtr qo'llangandagi natija.
  function vacMatch(x, F, skip) {
    if (skip !== "st" && (F.st === "open" ? !x.active : F.st === "closed" ? x.active : false)) return false;
    if (skip !== "sphere" && F.sphere && sphereOf(x.role) !== F.sphere) return false;
    if (skip !== "prof" && F.prof && x.role !== F.prof) return false;
    if (skip !== "ind" && F.ind && (x.ind || "-") !== F.ind) return false;
    if (skip !== "city" && F.city && (x.city || "") !== F.city) return false;
    if (F.q && norm([x.title, x.company, x.city, profT(x.role), indT(x.ind)].join(" ")).indexOf(norm(F.q)) < 0) return false;
    return true;
  }
  var VSORT = { new: ["Yangi birinchi", function (a, b) { return (b.created || "") > (a.created || "") ? 1 : -1; }],
    cands: ["Nomzodi ko'p", function (a, b) { return candsOf(b.id).length - candsOf(a.id).length; }],
    pay: ["Maosh yuqori", function (a, b) { return (b.payMax || b.payMin || 0) - (a.payMax || a.payMin || 0); }] };
  function candsOf(vid) { return S.items.filter(function (it) { return it.vac === vid; }); }
  function paintBoard() {
    var side = document.getElementById("vside"); if (!side) return;
    var F = S.vf;
    side.innerHTML = "";
    var re = function () { paintBoard(); };
    var facet = function (key, title, opts) {
      var pool = S.vacs.filter(function (x) { return vacMatch(x, Object.assign({}, F, { q: "" }), key); });
      var rows = opts.map(function (o) { return { v: o[0], t: o[1], ic: o[2], n: pool.filter(function (x) { return o[3](x); }).length }; })
        .filter(function (r) { return r.n || F[key] === r.v; });
      if (!rows.length) return null;
      return h("div", null, h("h5", null, title), h("div", { class: "flist" },
        h("button", { class: !F[key] ? "on" : null, onclick: function () { F[key] = ""; if (key === "sphere") F.prof = ""; re(); } }, h("span", null, "Hammasi"), h("em", null, pool.length)),
        rows.map(function (r) {
          return h("button", { class: F[key] === r.v ? "on" : null, onclick: function () { F[key] = F[key] === r.v ? "" : r.v; re(); } },
            r.ic || null, h("span", null, r.t), h("em", null, r.n));
        })));
    };
    var q = h("input", { type: "search", placeholder: "Lavozim, kompaniya, shahar", "aria-label": "Vakansiya qidirish",
      oninput: function () { F.q = q.value; clearTimeout(q._t); q._t = setTimeout(paintVacList, 100); } });
    q.value = F.q;
    var stN = function (k) { return S.vacs.filter(function (x) { return vacMatch(x, Object.assign({}, F, { q: "" }), "st") && (k === "all" || (k === "open") === !!x.active); }).length; };
    var cities = Object.keys(count(S.vacs, function (x) { return x.city || null; }));
    var any = F.sphere || F.prof || F.ind || F.city || F.q || F.st !== "open";
    var box = h("details", { class: "sidebox", open: innerWidth > 1100 || null }, h("summary", null, "Filtrlar", any ? h("span", { class: "dot" }) : null),
      h("div", { class: "sbody" },
        h("div", { class: "search sm" }, icon("search"), q),
        h("div", { class: "seg", role: "tablist" }, [["open", "Ochiq"], ["all", "Hammasi"], ["closed", "Yopiq"]].map(function (s) {
          return h("button", { class: F.st === s[0] ? "on" : null, role: "tab", onclick: function () { F.st = s[0]; re(); } }, s[1], h("em", null, stN(s[0])));
        })),
        facet("sphere", "Soha", CAT.SPHERES.map(function (sp) { return [sp.id, sp.t, tile(sp.icon, sp.id, "xs"), function (x) { return sphereOf(x.role) === sp.id; }]; })),
        facet("prof", "Kasb", CAT.PROFS.map(function (p) { return [p.id, p.t, null, function (x) { return x.role === p.id; }]; })),
        facet("ind", "Tarmoq", CAT.INDUSTRIES.map(function (i) { return [i.id, i.t, null, function (x) { return x.ind === i.id; }]; })
          .concat([["-", "Tarmoqsiz", null, function (x) { return !x.ind; }]])),
        cities.length > 1 ? facet("city", "Shahar", cities.sort().map(function (c) { return [c, c, null, function (x) { return x.city === c; }]; })) : null,
        any ? h("button", { class: "btn ghost sm", onclick: function () { S.vf = blankVf(); re(); } }, "Filtrlarni tozalash") : null));
    side.appendChild(box);
    paintVacList();
  }
  function paintVacList() {
    var main = document.getElementById("vmain"); if (!main) return;
    var F = S.vf;
    main.innerHTML = "";
    var list = S.vacs.filter(function (x) { return vacMatch(x, F); }).sort(VSORT[F.sort][1]);
    main.appendChild(h("div", { class: "rhead" }, h("b", null, list.length + " ta vakansiya"), h("span", { class: "sp" }),
      h("label", { class: "fsel plain" }, h("span", null, VSORT[F.sort][0]), h("select", { "aria-label": "Saralash", onchange: function (e) { F.sort = e.target.value; paintVacList(); } },
        Object.keys(VSORT).map(function (k) { return h("option", { value: k, selected: F.sort === k || null }, VSORT[k][0]); })))));
    if (!list.length) {
      main.appendChild(h("div", { class: "card empty" }, h("b", null, "Mos vakansiya yo'q"), F.st === "open" ? "Yopilganlari ham kerak bo'lsa — «Hammasi» ni tanlang." : "Filtrlarni o'zgartiring.",
        h("button", { class: "btn", onclick: function () { S.vf = blankVf(); paintBoard(); } }, "Filtrlarni tozalash")));
      return;
    }
    list.forEach(function (x) { main.appendChild(vacCard(x)); });
    main.appendChild(h("p", { class: "note" }, "Yopilgan vakansiyaga bot yangi anketa qabul qilmaydi, nomzodlar bazada qoladi. Nomzodi bor vakansiyani o'chirib bo'lmaydi."));
  }
  function vacCard(x) {
    var a = candsOf(x.id), c = function (fn) { return a.filter(fn).length; };
    var p = CAT.PROF_BY[x.role], ind = CAT.IND_BY[x.ind];
    var hired = c(function (it) { return it.status === "hired"; }), need = x.need || 0;
    var link = vacLink(x.id, "");
    var payR = payRange(x.payMin, x.payMax);
    var st = function (lab, n, f, tab) {
      return h("button", { type: "button", onclick: function () { showCands(Object.assign({ vac: x.id }, f || {}), tab); }, "data-tip": "Bosing — ro'yxatni ochadi" },
        h("span", null, lab), h("b", null, n));
    };
    return h("article", { class: "vcard" + (x.active ? "" : " off") },
      h("div", { class: "vtop" }, tile(p ? p.icon : "briefcase", sphereOf(x.role)),
        h("div", { class: "vt" }, h("a", { class: "vtt", href: "#/vakansiyalar/" + enc(x.id) }, x.title),
          h("div", { class: "vco" }, [x.company || "Kompaniya ko'rsatilmagan", x.city, x.created ? "ochilgan " + dmy(x.created) : ""].filter(Boolean).join(" · "))),
        h("div", { class: "vpay" }, payR ? h("b", null, payR + " so'm") : h("span", { class: "mute" }, "maosh ko'rsatilmagan"))),
      h("div", { class: "vtags" },
        h("span", { class: "tag" + (x.active ? " good" : "") }, x.active ? "Qabul ochiq" : "Yopiq"),
        x.linkOnly ? h("span", { class: "tg", "data-tip": "Botning umumiy ro'yxatida ko'rinmaydi" }, icon("link"), "Faqat havola") : null,
        p ? h("a", { class: "tg", href: "#/kasb/" + p.id }, p.t) : null,
        ind ? h("a", { class: "tg", href: "#/tarmoq/" + ind.id }, icon(ind.icon), ind.t) : null,
        x.format ? h("span", { class: "tg" }, icon("pin"), fmtT(x.format)) : null),
      h("div", { class: "vstats" },
        st("Nomzodlar", a.length),
        st("Yangi", c(function (it) { return it.status === "new"; }), null, "new"),
        st("Kuchli 50+", c(function (it) { return it.score >= 50 && ["out", "left", "hired"].indexOf(it.status) < 0; }), { score: "50" }),
        st("Suhbatda", c(function (it) { return it.status === "invited" || it.status === "came"; }), null, "talk"),
        h("div", null, h("span", null, "Ishga olindi"), h("b", null, hired, need ? h("small", null, " / " + need) : null),
          need ? h("div", { class: "prog" }, h("i", { style: "width:" + Math.min(100, pct(hired, need)) + "%" })) : null)),
      h("div", { class: "vacts" },
        h("button", { class: "btn pri sm", onclick: function () { showCands({ vac: x.id }); } }, "Nomzodlar"),
        h("a", { class: "btn sm", href: "#/vakansiyalar/" + enc(x.id) }, icon("edit"), "Tahrirlash"),
        h("button", { class: "btn sm", disabled: !link || null, "data-tip": link || (S.state ? "Bot ulanmagan — Sozlamalar" : "Bot holati olinmoqda…"), onclick: function () { copy(link, "Bot havolasi nusxalandi"); } }, icon("copy"), "Bot havolasi"),
        h("span", { class: "sp" }),
        h("button", { class: "btn ghost sm", onclick: function () { vacActive(x, !x.active); } }, x.active ? "Qabulni yopish" : "Qayta ochish")));
  }

  /* --- yangi vakansiya ustasi: 1) kasb 2) tarmoq 3) tavsif va bot (muharrir) --- */
  function wizDone() {
    var p = CAT.PROF_BY[qget(S.vq, "kasb")];
    if (!p) return false;
    return !p.ind || !!qget(S.vq, "tarmoq");
  }
  function wizSteps(n) {
    return h("div", { class: "wsteps" }, ["Kasb", "Tarmoq", "Tavsif va bot"].map(function (t, i) {
      return h("span", { class: i + 1 === n ? "on" : i + 1 < n ? "done" : null }, h("i", null, i + 1 < n ? "✓" : i + 1), t);
    }));
  }
  function pageWizard(v) {
    var k = qget(S.vq, "kasb"), t = qget(S.vq, "tarmoq"), p = CAT.PROF_BY[k], pre = CAT.IND_BY[t];
    v.appendChild(ph("Yangi vakansiya", null, h("div", { class: "tools" }, h("a", { class: "btn ghost", href: "#/vakansiyalar" }, "Bekor qilish"))));
    v.appendChild(wizSteps(p ? 2 : 1));
    if (!p) {
      var cards = [];
      var q = h("input", { type: "search", placeholder: "Kasbni qidiring: operator, SMM, mobilograf…", "aria-label": "Kasb qidirish", autofocus: true,
        oninput: function () {
          var hits = q.value.trim().length >= 2 ? CAT.findProfs(q.value).map(function (x) { return x.id; }) : null;
          cards.forEach(function (c) { c.el.hidden = !!hits && hits.indexOf(c.id) < 0; });
          v.querySelectorAll(".wgroup").forEach(function (g) { g.hidden = !g.querySelector(".pcard:not([hidden])"); });
        } });
      v.appendChild(h("h2", { class: "wq" }, pre ? "«" + pre.t + "» uchun qaysi kasb kerak?" : "Qaysi kasb kerak?"));
      v.appendChild(h("p", { class: "wsub" }, "Kasb tanlansa — vazifalar, talablar, bot anketasi, topshiriqlar va baholash kartasi tayyor bo'lib keladi."));
      v.appendChild(h("div", { class: "search wsearch" }, icon("search"), q));
      CAT.SPHERES.forEach(function (sp) {
        CAT.GROUPS.filter(function (g) { return g.sphere === sp.id; }).forEach(function (g) {
          var grid = h("div", { class: "pgrid" });
          CAT.PROFS.filter(function (x) { return x.group === g.id && (!pre || x.ind); }).forEach(function (x) {
            var el = h("a", { class: "pcard", href: "#/vakansiyalar/new?kasb=" + x.id + (pre ? "&tarmoq=" + pre.id : "") },
              h("div", { class: "pt" }, tile(x.icon, x.sphere), h("span", { class: "pay" }, payRange(x.pay[0], x.pay[1]))), h("b", null, x.t), h("p", null, x.s));
            cards.push({ id: x.id, el: el }); grid.appendChild(el);
          });
          if (grid.children.length) v.appendChild(h("div", { class: "wgroup" }, h("div", { class: "glab" }, sp.t + " · " + g.t), grid));
        });
      });
      return;
    }
    v.appendChild(h("div", { class: "wsel" }, tile(p.icon, p.sphere), h("div", null, h("b", null, p.t), h("span", null, CAT.SPHERE_BY[p.sphere].t)),
      h("a", { class: "lnk", href: "#/vakansiyalar/new" }, "O'zgartirish")));
    v.appendChild(h("h2", { class: "wq" }, "Mijoz qaysi tarmoqda?"));
    v.appendChild(h("p", { class: "wsub" }, p.sphere === "sales"
      ? "Skript, mijoz e'tirozlari va «shu sohada ishlaganmisiz?» savoli tarmoqdan olinadi — nomzod aynan shu biznes mijozi bilan gaplashib ko'radi."
      : "Ixtiyoriy: tanlansa, keys topshirig'i shu tarmoqqa moslanadi va nomzoddan shu soha uchun ishlaganmi deb so'raladi."));
    v.appendChild(h("div", { class: "igrid" },
      h("a", { class: "icard none", href: "#/vakansiyalar/new?kasb=" + p.id + "&tarmoq=-" }, tile("grid", "sales"),
        h("div", null, h("b", null, "Tarmoqsiz"), h("span", null, "umumiy vakansiya, tayyor skript"))),
      CAT.INDUSTRIES.map(function (i) {
        return h("a", { class: "icard", href: "#/vakansiyalar/new?kasb=" + p.id + "&tarmoq=" + i.id }, tile(i.icon, "ind"),
          h("div", null, h("b", null, i.t), h("span", null, CAT.vacTitle(p.id, i.id))));
      })));
  }
  function vacActive(x, on) {
    if (!on && !confirm("«" + x.title + "» yopilsinmi? Bot yangi anketa qabul qilmaydi, nomzodlar bazada qoladi.")) return;
    api("/api/hr/vac/" + enc(x.id) + "/active", "POST", { active: on }).then(function () {
      x.active = on; (S.state && S.state.vacs || []).forEach(function (y) { if (y.id === x.id) y.active = on; });
      toast(on ? "Vakansiya ochildi" : "Vakansiya yopildi"); if (document.getElementById("vside")) paintBoard(); else renderView();
    }).catch(function (e) { toast(e.message, true); });
  }
  function loadState() {
    S.stateLoading = true;
    return api("/api/hr/state").then(function (d) { S.state = d; }).catch(function (e) { S.state = { err: e.message }; })
      .then(function () { S.stateLoading = false; if (S.page === "vakansiyalar" && !S.vid) paintBoard(); else if (S.page === "vakansiyalar" || S.page === "sozlamalar" || S.page === "kasb") renderView(); });
  }

  /* --- muharrir --- */
  function roleOf(id) { return ((S.state && S.state.roles) || []).filter(function (r) { return r.id === id; })[0] || null; }
  function roleForm(id) {
    var r = roleOf(id);
    return (r && r.form) || { scriptLab: "Skript — nomzod ovoz chiqarib o'qiydi", objections: true, tech: true, age: false, payLab: "Maosh", script: true, intro: true };
  }
  // Yangi vakansiya namunasi: bot profilining sukutlari + katalogdagi bozor maoshi va grafik (kasb kartochkasidagi bilan bir xil).
  function defOf(role) {
    var d = Object.assign({}, (roleOf(role) || {}).defaults || {}), p = CAT.PROF_BY[role];
    if (p) { d.payMin = p.pay[0]; d.payMax = p.pay[1]; d.shiftText = p.shift; }
    return d;
  }
  // Ko'p qatorli matn (vazifalar, talablar) — katalog namunasi bilan bir xilmi (o'zgartirilmagan bo'lsa yangi kasb namunasi qo'yiladi).
  function sameText(a, b) { return String(a || "").trim() === String(b || "").trim(); }
  function draftOf(id) {
    var st = S.state || {}, v = id === "new" ? null : (st.vacs || []).filter(function (x) { return x.id === id; })[0];
    if (id !== "new" && !v) return null;
    // Yangi vakansiya ustadan keladi: #/vakansiyalar/new?kasb=<kasb>&tarmoq=<tarmoq | ->.
    var cp = v ? null : CAT.PROF_BY[qget(S.vq, "kasb")], ci = cp && cp.ind ? CAT.IND_BY[qget(S.vq, "tarmoq")] : null;
    var c = (v && v.cfg) || {}, role = v ? v.role : cp ? cp.id : ((st.roles || [])[0] || {}).id || "operator";
    // Yangi vakansiya kasb namunasi bilan ochiladi — bo'sh maydon bo'lsa bot nomzodga namunaviy matnni ko'rsatib qo'ymasin.
    var d = v ? {} : defOf(role);
    return {
      id: v ? v.id : "", title: v ? v.title || "" : (CAT.vacTitle(role, ci ? ci.id : "") || (roleOf(role) || {}).title || "Call operator"), role: role,
      need: v ? v.need || 1 : 1,
      company: c.company || "", city: c.city || (v ? "" : d.city || ""), addr: c.addr || "", perks: c.perks || "",
      payMin: c.payMin || d.payMin || "", payMax: c.payMax || d.payMax || "", ageMin: c.ageMin || "", ageMax: c.ageMax || "",
      shiftText: c.shiftText || d.shiftText || "", introQ: c.introQ || "",
      scriptText: c.scriptText || (ci && cp.script ? ci.script : d.scriptText) || "",
      ind: v ? c.ind || "" : ci ? ci.id : "", format: v ? c.format || "" : cp ? cp.format : "", emp: v ? c.emp || "" : "full", expReq: c.expReq || "",
      duties: v ? c.duties || "" : cp ? cp.duties.join("\n") : "", reqs: v ? c.reqs || "" : cp ? cp.reqs.join("\n") : "",
      objections: (c.objections || []).join("\n"),
      // Formada yo'q maydonlar (min/max uzunlik, kalit, variant kodi va h.k.) nusxada qoladi — saqlashda jimgina yo'qolmasin.
      addSteps: (c.addSteps || []).map(function (x) { return Object.assign({}, x, { lab: x.lab || "", q: x.q || "", type: x.type || "text",
        opts: (x.opts || []).map(function (o) { return Object.assign({}, o, { t: o.t || "", stop: o.stop === "custom" || o.stop === true, flag: o.flag || "" }); }) }); }),
      addTasks: (c.addTasks || []).map(function (x) { return Object.assign({}, x, { lab: x.lab || "", q: x.q || "", media: x.media || "voice", askMin: x.askMin || 20 }); }),
      region: c.region || "", baseTopic: c.baseTopic || "",
      ruRequired: v ? c.ruRequired !== false : d.ruRequired !== false, tjAsk: !!c.tjAsk, payButtons: v ? !!c.payButtons : true,
      techNeeded: v ? !!c.techNeeded : !!(cp && cp.format === "masofaviy"), active: v ? v.active !== false : true,
      linkOnly: !!c.linkOnly, hide: (c.hide || []).slice()
    };
  }
  function num(x) { var n = parseFloat(String(x == null ? "" : x).replace(/\s/g, "").replace(",", ".")); return isFinite(n) ? n : 0; }
  function vacBody(D, isNew) {
    var t = function (x) { return String(x || "").trim(); };
    return { id: isNew ? t(D.id) : S.vid, title: t(D.title), role: D.role, need: parseInt(D.need, 10) || 1,
      payMin: Math.round(num(D.payMin)), payMax: Math.round(num(D.payMax)), ageMin: Math.round(num(D.ageMin)), ageMax: Math.round(num(D.ageMax)),
      company: t(D.company), city: t(D.city), addr: t(D.addr), perks: t(D.perks), shiftText: t(D.shiftText), scriptText: t(D.scriptText),
      introQ: t(D.introQ), objections: D.objections || "", addSteps: D.addSteps || [], addTasks: D.addTasks || [],
      region: D.region || "", baseTopic: D.baseTopic || "", ruRequired: !!D.ruRequired, tjAsk: !!D.tjAsk, payButtons: !!D.payButtons,
      techNeeded: !!D.techNeeded, active: !!D.active, linkOnly: !!D.linkOnly, hide: D.hide || [],
      ind: D.ind || "", format: D.format || "", emp: D.emp || "", expReq: D.expReq || "", duties: t(D.duties), reqs: t(D.reqs) };
  }
  // Nomzod birinchi ko'radigan narsa bo'sh qolmasin — aks holda bot namunaviy matnni ko'rsatadi.
  function vacProblem(D) {
    if (!String(D.title || "").trim()) return "Lavozim nomini yozing.";
    if (!String(D.shiftText || "").trim()) return "Ish grafigini yozing — nomzod uni birinchi xabarda ko'radi.";
    if (!D.techNeeded && D.format !== "masofaviy" && !String(D.city || "").trim()) return "Ish joyi (shahar)ni yozing.";
    var lo = num(D.payMin), hi = num(D.payMax);
    if (!lo && !hi) return "Maoshni yozing — oraliq ochiq aytilsa, mos kelmaydiganlar o'zi chiqadi.";
    if (lo && hi && hi < lo) return "Maosh: «gacha» «dan» dan kichik.";
    var a1 = num(D.ageMin), a2 = num(D.ageMax);
    if (a1 && a2 && a2 < a1) return "Yosh: «gacha» «dan» dan kichik.";
    if (roleForm(D.role).script && !hidT(D, T_SCRIPT) && String(D.scriptText || "").trim().length < 60) return "Topshiriq matnini yozing — kamida 2–3 gap.";
    return "";
  }
  function editHash() { return "#/vakansiyalar/" + enc(S.vid); }

  function pageVacEdit(v) {
    if (!S.state || S.stateLoading) { v.appendChild(h("div", { class: "boot" }, h("div", null, h("i"), "Vakansiya yuklanmoqda…"))); return; }
    if (S.state.err) { v.appendChild(h("div", { class: "err" }, S.state.err, h("button", { class: "btn sm", onclick: function () { S.state = null; loadState(); } }, "Qayta urinish"))); return; }
    var isNew = S.vid === "new";
    if (!S.draft || S.draftFor !== S.vid) {
      var d = draftOf(S.vid);
      if (!d) { v.appendChild(h("div", { class: "card empty" }, h("b", null, "Vakansiya topilmadi"), h("a", { class: "btn", href: "#/vakansiyalar" }, "Vakansiyalar"))); return; }
      S.draft = d; S.draftFor = S.vid; S.dirty = false; S.pv = null;
    }
    var D = S.draft, RF = roleForm(D.role);
    var nCands = isNew ? 0 : S.items.filter(function (it) { return it.vac === S.vid; }).length;
    function touch() { S.dirty = true; if (S.pv && !S.pv.stale) { S.pv.stale = true; paintPv(); } }
    function inp(key, label, o) {
      o = o || {};
      var i = h(o.area ? "textarea" : "input", { type: o.area ? null : "text", rows: o.rows || null, maxlength: o.max || null, placeholder: o.ph || null,
        inputmode: o.mode || null, readonly: o.ro || null, "aria-label": label });
      i.value = o.get ? o.get(D[key]) : (D[key] == null ? "" : D[key]);
      var hint = o.hint ? h("span", { class: "hint" }) : null;
      i.addEventListener("input", function () { D[key] = o.set ? o.set(i.value) : i.value; touch(); if (hint) o.hint(hint); });
      if (hint) o.hint(hint);
      return h("label", { class: "fld" + (o.wide ? " w" : "") }, label, i, hint);
    }
    function sel(key, label, opts, o) {
      o = o || {};
      var s = h("select", { "aria-label": label }, opts.map(function (x) { return h("option", { value: x[0] }, x[1]); }));
      s.value = D[key] || "";
      s.addEventListener("change", function () { var old = D[key]; D[key] = s.value; touch(); if (o.change) o.change(old, s.value); });
      return h("label", { class: "fld" + (o.wide ? " w" : "") }, label, h("span", { class: "selw" }, s), o.note ? h("span", { class: "hint" }, o.note) : null);
    }
    var mlnIn = { mode: "decimal", get: function (x) { return x ? String(Math.round(x / 1e5) / 10).replace(".", ",") : ""; },
                  set: function (x) { var n = num(x); return n ? Math.round(n * 1e6) : ""; } };
    var save = h("button", { class: "btn pri", onclick: function () { saveVac(D, isNew, msg, save); } }, "Saqlash");
    var msg = h("span", { class: "fmsg", role: "status" });

    v.appendChild(ph(isNew ? "Yangi vakansiya" : (D.title || S.vid),
      isNew ? "Nomzod botda ko'radigan hamma narsa — shu sahifada" : "Kod: " + S.vid + " · " + nCands + " ta nomzod",
      h("div", { class: "tools" }, h("button", { class: "btn ghost", onclick: leaveEdit }, "Bekor qilish"), save)));
    if (isNew) v.appendChild(wizSteps(3));

    var L = h("div", { class: "c8 vform" }), R = h("div", { class: "c4 vside" });
    // 1. Kasb va lavozim (2026-12-11): kasb — bot savollari va topshiriqlari; tarmoq — skript, e'tirozlar, tajriba savoli.
    var CP = CAT.PROF_BY[D.role] || {};
    function autoTitle(oldRole, oldInd) {
      var was = CAT.vacTitle(oldRole, oldInd);
      if (!D.title || D.title === was || D.title === (roleOf(oldRole) || {}).title) D.title = CAT.vacTitle(D.role, D.ind) || D.title;
    }
    function indScript(ind, role) { var i = CAT.IND_BY[ind]; return i && (CAT.PROF_BY[role] || {}).script ? i.script : ((roleOf(role) || {}).defaults || {}).scriptText || ""; }
    function onProf(old, nw) {
      var po = CAT.PROF_BY[old] || {}, pn = CAT.PROF_BY[nw] || {};
      var a = defOf(old), z = defOf(nw);
      if (isNew) {
        ["shiftText", "payMin", "payMax"].forEach(function (k) { if (!D[k] || String(D[k]) === String(a[k] || "")) D[k] = z[k] || ""; });
        D.ruRequired = z.ruRequired !== false;
      }
      if (!D.scriptText || sameText(D.scriptText, a.scriptText) || sameText(D.scriptText, indScript(D.ind, old))) D.scriptText = indScript(pn.ind ? D.ind : "", nw);
      var oldInd = D.ind;
      if (!pn.ind) D.ind = "";
      ["duties", "reqs"].forEach(function (k) { if (!D[k] || sameText(D[k], (po[k] || []).join("\n"))) D[k] = (pn[k] || []).join("\n"); });
      if (!D.format || D.format === po.format) { D.format = pn.format || ""; D.techNeeded = D.format === "masofaviy"; }
      autoTitle(old, oldInd);
      renderView();
    }
    function onInd(old, nw) {
      if (CP.script && (!D.scriptText || sameText(D.scriptText, indScript(old, D.role)))) D.scriptText = indScript(nw, D.role);
      autoTitle(D.role, old);
      renderView();
    }
    var profSel = h("select", { "aria-label": "Kasb" }, CAT.SPHERES.map(function (sp) {
      return CAT.GROUPS.filter(function (g) { return g.sphere === sp.id; }).map(function (g) {
        return h("optgroup", { label: sp.t + " · " + g.t }, CAT.PROFS.filter(function (p) { return p.group === g.id; }).map(function (p) { return h("option", { value: p.id }, p.t); }));
      });
    }));
    if (!CAT.PROF_BY[D.role]) profSel.appendChild(h("option", { value: D.role }, (roleOf(D.role) || {}).title || D.role));
    profSel.value = D.role;
    profSel.addEventListener("change", function () { var old = D.role; D.role = profSel.value; touch(); onProf(old, profSel.value); });
    L.appendChild(card("Kasb va lavozim", isNew ? null : nCands ? "kasb o'zgarsa, anketani davom ettirayotganlar yangi savollarga o'tadi" : null, h("div", { class: "fg" },
      inp("title", "Lavozim nomi — e'londa va botda", { max: 80, ph: "Sotuv menejeri — klinika", wide: true }),
      h("label", { class: "fld" }, "Kasb — bot savollari va topshiriqlari shunga qarab", h("span", { class: "selw" }, profSel)),
      CP.ind !== false ? sel("ind", "Mijoz tarmog'i", [["", "— tarmoqsiz —"]].concat(CAT.INDUSTRIES.map(function (i) { return [i.id, i.t]; })),
        { change: onInd, note: CP.sphere === "sales" ? "Skript, mijoz e'tirozlari va tajriba savoli shundan" : "Ixtiyoriy: keys topshirig'i va tajriba savoli shundan" }) : h("span"),
      sel("format", "Ish formati", CAT.FORMATS, { change: function (o, n) { D.techNeeded = n === "masofaviy"; renderView(); } }),
      sel("emp", "Bandlik", CAT.EMPLOYMENT),
      sel("expReq", "Tajriba talabi", CAT.EXP_REQ, { note: "E'londa ko'rinadi; bot rad etmaydi — ball va belgida" }),
      inp("need", "Nechta odam kerak", { max: 3, mode: "numeric", ph: "1" }),
      isNew ? inp("id", "Kod — havolada ko'rinadi (ixtiyoriy)", { max: 32, ph: "avtomatik" }) : inp("id", "Kod — o'zgarmaydi", { ro: true }),
      inp("duties", "Vazifalar — har qatorda bittasi", { area: true, rows: 4, max: 1200, wide: true, ph: "Kiruvchi qo'ng'iroqlarga javob berish\nMijozni uchrashuvga yozish",
        hint: function (e) { e.textContent = "Botning birinchi xabarida 3 tasi ko'rinadi; hammasi — AI yordamchida (nomzod savoliga javob)."; } }),
      inp("reqs", "Talablar — har qatorda bittasi", { area: true, rows: 3, max: 1200, wide: true, ph: "Aniq nutq\nRus tilida suhbat" }))));
    // 2. Birinchi xabar
    L.appendChild(card("Nomzod birinchi xabarda ko'radi", "bot vakansiya kartochkasi", h("div", { class: "fg" },
      inp("company", "Kompaniya (ixtiyoriy)", { max: 80, ph: "«Yuksak Umra»" }),
      inp("city", "Ish joyi — shahar", { max: 60, ph: "Toshkent" }),
      inp("addr", "Manzil, mo'ljal (ixtiyoriy)", { max: 120, ph: "Chilonzor 9-kvartal, metro yonida", wide: true }),
      inp("payMin", RF.payLab + ", dan (mln so'm)", Object.assign({ ph: "3" }, mlnIn)),
      inp("payMax", RF.payLab + ", gacha (mln so'm)", Object.assign({ ph: "8" }, mlnIn)),
      RF.age ? inp("ageMin", "Yosh, dan (ixtiyoriy)", { max: 2, mode: "numeric", ph: "20" }) : null,
      RF.age ? inp("ageMax", "Yosh, gacha (ixtiyoriy)", { max: 2, mode: "numeric", ph: "30" }) : null,
      inp("shiftText", "Ish grafigi", { max: 160, ph: "6 kun, 09:00–18:00, dushanba–shanba", wide: true }),
      inp("perks", "Nima taklif qilamiz (ixtiyoriy)", { max: 200, ph: "rasmiy ishga joylashish, bepul o'qitish, har oy bonus", wide: true }))));
    // 3. Topshiriqlar — faqat shu kasbda bor maydonlar (skript, e'tirozlar, tanishtiruv savoli). Qolgani — kasbning tayyor topshiriqlari.
    // Olib tashlangan topshiriqning matni ham ko'rinmaydi (yozilgani saqlanib qoladi).
    var taskBox = h("div", { class: "tbox" });
    var flowEl = flowEdit(D, touch, paintTasks);
    function reflow() { if (flowEl.repaint) flowEl.repaint(); }
    L.appendChild(flowEl);
    L.appendChild(taskBox);
    function paintTasks() {
      var taskF = [];
      if (RF.script && !hidT(D, T_SCRIPT)) taskF.push(inp("scriptText", RF.scriptLab, { area: true, rows: 4, max: 1500, wide: true, hint: function (e) {
          e.textContent = /Reklama/.test(RF.scriptLab) ? "Brendning haqiqiy reklama matni, 20–40 soniyalik: mahsulot, foyda, narx yoki aksiya, chaqiriq."
            : "Shu mijozning haqiqiy qo'ng'iroq boshi: salomlashish, sabab, savol. Raqam va narx bo'lsin — diksiya shunda eshitiladi." +
              (D.ind && CP.script ? " Tarmoq tanlanganda — tarmoq namunasi qo'yiladi." : "");
        } }));
      if (RF.objections && !hidT(D, ["obj"])) taskF.push(inp("objections", "E'tirozlar — har qatorda bittasi (nomzodga 3 tasi tushadi)", { area: true, rows: 5, wide: true, ph: "Qimmat ekan-ku.\nO'ylab ko'raman.\nBoshqa joyda arzonroq.", hint: function (e) {
          var n = String(D.objections || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).length;
          e.className = "hint" + (n && n < 3 ? " bad" : "");
          e.textContent = !n ? (D.ind ? "Bo'sh qolsa — «" + indT(D.ind) + "» tarmog'ining tayyor e'tirozlari ishlatiladi." : "Bo'sh qolsa — kasbning tayyor bazasi ishlatiladi.")
            : n < 3 ? n + " ta — kamida 3 ta kerak, aks holda tayyor baza ishlatiladi."
            : n < 10 ? n + " ta. 10 tadan ko'p bo'lsa, nomzodlarga har xil e'tiroz tushadi." : n + " ta — yaxshi.";
        } }));
      if (RF.intro !== false && !hidT(D, ["intro"])) taskF.push(inp("introQ", "Ovozli tanishtiruv savoli (ixtiyoriy)", { area: true, rows: 2, max: 900, wide: true,
          ph: RF.objections ? "O'zingizni 30 soniyada tanishtiring: ismingiz, qayerda ishlagansiz, nega sotuvda ishlamoqchisiz."
            : "O'zingizni 30–60 soniyada tanishtiring: tajribangiz, eng yaxshi natijangiz va nega aynan shu vakansiya.",
          hint: function (e) { e.textContent = "Bo'sh qolsa — kasbning standart savoli."; } }));
      taskBox.innerHTML = "";
      if (taskF.length) taskBox.appendChild(card("Topshiriq matnlari", RF.objections ? "ovozli" : null, h("div", { class: "fg" }, taskF)));
    }
    paintTasks();
    // 4–5. O'z savollari va topshiriqlari
    L.appendChild(ownSteps(D, touch));
    L.appendChild(ownTasks(D, touch));
    // 6. Bot sozlamalari
    var ticks = [["active", "Qabul ochiq", "Yopilsa bot yangi anketa olmaydi"],
      ["linkOnly", "Faqat havola orqali", "Botning umumiy ro'yxatida ko'rinmaydi — sinov yoki yopiq tanlov uchun"], ["ruRequired", "Rus tili majburiy", "Bilmasa — belgi qo'yiladi"],
      ["tjAsk", "Tojik tilini so'rash", ""], ["payButtons", "Maosh kutilmasi — tugmalar bilan", "Nomzod raqam yozmaydi, oraliq tanlaydi"]];
    if (RF.tech && D.format !== "masofaviy") ticks.push(["techNeeded", "Masofaviy ish — texnika o'zidan", "Shahar so'ralmaydi"]);
    L.appendChild(card("Bot sozlamalari", null, h("div", null,
      h("div", { class: "fg" },
        sel("region", "Hudud savoli", [["", "— so'ralmasin —"]].concat((S.state.regions || []).filter(function (r) { return r.v !== "chet"; }).map(function (r) { return [r.v, r.t]; })).concat([["any", "Istalgan hudud (masofaviy)"]]),
          { note: "Bot «qayerda yashaysiz?» deb tuman bo'yicha so'raydi", change: reflow }),
        sel("baseTopic", "Telegram bazadagi topik", [["", "— roldan avtomatik —"]].concat((S.state.baseTopics || []).map(function (t) { return [t.k, t.name]; })))),
      h("div", { class: "ticks" }, ticks.map(function (x) {
        var c = h("input", { type: "checkbox" }); c.checked = !!D[x[0]];
        c.addEventListener("change", function () { D[x[0]] = c.checked; touch(); reflow(); });
        return h("label", { class: "tick" }, c, h("span", null, h("b", null, x[1]), x[2] ? h("small", null, x[2]) : null));
      })))));
    // Pastki amallar
    var del = !isNew && isAdmin() ? h("button", { class: "btn ghost danger", disabled: nCands ? true : null,
      "data-tip": nCands ? "Nomzodi bor vakansiya o'chirilmaydi — qabulni yoping" : null, onclick: function () { delVac(D); } }, "O'chirish") : null;
    L.appendChild(h("div", { class: "fbar2" }, h("button", { class: "btn pri", onclick: function () { saveVac(D, isNew, msg, null); } }, "Saqlash"),
      h("button", { class: "btn", onclick: function () { preview(D, isNew); } }, "Suhbatni ko'rish"), msg, h("span", { class: "sp" }), del));

    // O'ng ustun: nomzod ko'radigan suhbat, havolalar
    R.appendChild(h("section", { class: "card", id: "pv" }));
    if (!isNew) {
      var b = botName();
      R.appendChild(card("Havolalar", "e'longa qo'ying", b ? h("div", { class: "links" }, SRC_LINKS.map(function (s) {
        var u = vacLink(S.vid, s[0]);
        return h("div", { class: "lk" }, h("div", null, h("b", null, s[1]), h("code", null, u.replace("https://", ""))),
          h("button", { class: "ibtn", "aria-label": s[1] + " havolasini nusxalash", "data-tip": "Nusxalash", onclick: function () { copy(u, s[1] + " havolasi nusxalandi"); } }, icon("copy")));
      }), h("p", { class: "note" }, "Bot nomzod qaysi havoladan kelganini yozib qo'yadi — hisobotda manba bo'yicha ko'rinadi."))
        : h("p", { class: "mute" }, "Bot ulanmagan — havolalar ", h("a", { href: "#/sozlamalar" }, "Sozlamalar"), "da bot ulangandan keyin chiqadi.")));
    }
    v.appendChild(h("div", { class: "grid" }, L, R));
    paintPv();
  }
  function ownSteps(D, touch) {
    function upd() { touch(); renderView(); }
    var box = h("div", null, h("p", { class: "mute sm", style: "margin:0 0 12px" }, "Rolning standart savollaridan keyin, ism va telefondan oldin beriladi. Bo'sh savol saqlanmaydi."));
    D.addSteps.forEach(function (q, i) {
      var name = h("input", { type: "text", maxlength: 60, placeholder: "Nomi — ro'yxatda ko'rinadi", "aria-label": "Savol nomi" }); name.value = q.lab;
      name.addEventListener("input", function () { q.lab = name.value; touch(); });
      var ty = h("select", { "aria-label": "Javob turi" }, h("option", { value: "text" }, "Matn javob"), h("option", { value: "choice" }, "Tugmali tanlov")); ty.value = q.type || "text";
      ty.addEventListener("change", function () { q.type = ty.value; if (q.type === "choice" && !(q.opts || []).length) q.opts = [{ t: "" }, { t: "" }]; upd(); });
      var qt = h("textarea", { rows: 2, maxlength: 600, placeholder: "Savol matni — nomzod shuni ko'radi", "aria-label": "Savol matni" }); qt.value = q.q;
      qt.addEventListener("input", function () { q.q = qt.value; touch(); });
      var opts = q.type === "choice" ? h("div", { class: "opts" }, (q.opts || []).map(function (o, j) {
        var t = h("input", { type: "text", maxlength: 60, placeholder: "Variant " + (j + 1), "aria-label": "Variant " + (j + 1) }); t.value = o.t;
        t.addEventListener("input", function () { o.t = t.value; touch(); });
        var st = h("input", { type: "checkbox" }); st.checked = !!o.stop;
        st.addEventListener("change", function () { o.stop = st.checked; touch(); });
        return h("div", { class: "opt" }, t, h("label", { class: "tick sm", "data-tip": "Shu variant tanlansa, bot anketani muloyim to'xtatadi" }, st, "To'xtatadi"),
          o.flag && !o.stop ? h("span", { class: "mute sm" }, "belgi: " + o.flag) : null,
          h("button", { class: "ibtn", "aria-label": "Variantni o'chirish", onclick: function () { q.opts.splice(j, 1); upd(); } }, icon("x")));
      }), h("button", { class: "btn sm", onclick: function () { q.opts = (q.opts || []).concat([{ t: "" }]); upd(); } }, icon("plus"), "Variant")) : null;
      box.appendChild(h("div", { class: "qbox" }, h("div", { class: "qtop" }, name, h("span", { class: "selw" }, ty), moveBtns(D.addSteps, i, upd, "Savolni")), qt, opts));
    });
    if (D.addSteps.length < 10) box.appendChild(h("button", { class: "btn", onclick: function () { D.addSteps.push({ lab: "", q: "", type: "text" }); upd(); } }, icon("plus"), "Savol qo'shish"));
    return card("Qo'shimcha savollar", D.addSteps.length ? D.addSteps.length + " ta" : "ixtiyoriy", box);
  }
  function ownTasks(D, touch) {
    function upd() { touch(); renderView(); }
    var box = h("div", null, h("p", { class: "mute sm", style: "margin:0 0 12px" }, "Standart topshiriqlardan keyin so'raladi: ovozli xabar, video yoki rasm."));
    D.addTasks.forEach(function (t, i) {
      var name = h("input", { type: "text", maxlength: 60, placeholder: "Nomi — ro'yxatda ko'rinadi", "aria-label": "Topshiriq nomi" }); name.value = t.lab;
      name.addEventListener("input", function () { t.lab = name.value; touch(); });
      var md = h("select", { "aria-label": "Topshiriq turi" }, TASK_MEDIA.map(function (x) { return h("option", { value: x[0] }, x[1]); })); md.value = t.media || "voice";
      md.addEventListener("change", function () { t.media = md.value; upd(); });
      var sec = null;
      if (t.media !== "photo") {
        var si = h("input", { type: "text", inputmode: "numeric", maxlength: 3, "aria-label": "Necha soniya" }); si.value = t.askMin || 20;
        si.addEventListener("input", function () { t.askMin = parseInt(si.value, 10) || 20; touch(); });
        sec = h("label", { class: "secw" }, si, "soniya");
      }
      var qt = h("textarea", { rows: 2, maxlength: 900, placeholder: t.media === "photo" ? "Qanday rasm kerakligini yozing" : "Topshiriq matni — nomzod shuni ko'radi", "aria-label": "Topshiriq matni" }); qt.value = t.q;
      qt.addEventListener("input", function () { t.q = qt.value; touch(); });
      box.appendChild(h("div", { class: "qbox" }, h("div", { class: "qtop" }, name, h("span", { class: "selw" }, md), sec, moveBtns(D.addTasks, i, upd, "Topshiriqni")), qt));
    });
    if (D.addTasks.length < 6) box.appendChild(h("button", { class: "btn", onclick: function () { D.addTasks.push({ lab: "", q: "", media: "voice", askMin: 20 }); upd(); } }, icon("plus"), "Topshiriq qo'shish"));
    return card("Qo'shimcha topshiriqlar", D.addTasks.length ? D.addTasks.length + " ta" : "ixtiyoriy", box);
  }
  function moveBtns(arr, i, upd, what) {
    var mv = function (d) { var x = arr.splice(i, 1)[0]; arr.splice(i + d, 0, x); upd(); };
    return h("span", { class: "mv" },
      h("button", { class: "ibtn", "aria-label": "Yuqoriga", disabled: i === 0 || null, onclick: function () { mv(-1); } }, icon("up")),
      h("button", { class: "ibtn", "aria-label": "Pastga", disabled: i === arr.length - 1 || null, onclick: function () { mv(1); } }, icon("dn")),
      h("button", { class: "ibtn", "aria-label": what + " o'chirish", onclick: function () { arr.splice(i, 1); upd(); } }, icon("x")));
  }
  function saveVac(D, isNew, msg, btn) {
    var bad = vacProblem(D);
    if (bad) { msg.className = "fmsg bad"; msg.textContent = bad; toast(bad, true); return; }
    msg.className = "fmsg"; msg.textContent = "Saqlanmoqda…"; if (btn) btn.disabled = true;
    api("/api/hr/vac", "POST", vacBody(D, isNew)).then(function (d) {
      S.dirty = false; toast("Vakansiya saqlandi");
      var id = d.vac && d.vac.id;
      return Promise.all([loadState(), load(true)]).then(function () {
        S.draft = null;
        if (isNew && id) go("vakansiyalar", id); else renderView();
      });
    }).catch(function (e) { msg.className = "fmsg bad"; msg.textContent = e.message; if (btn) btn.disabled = false; });
  }
  function delVac(D) {
    if (!confirm("«" + (D.title || S.vid) + "» butunlay o'chirilsinmi? Bu qaytarilmaydi. Tarqatilgan bot havolalari ishlamay qoladi.")) return;
    api("/api/hr/vac/" + enc(S.vid), "DELETE").then(function () {
      S.dirty = false; S.draft = null; toast("Vakansiya o'chirildi");
      return Promise.all([loadState(), load(true)]).then(function () { go("vakansiyalar"); });
    }).catch(function (e) { toast(e.message, true); });
  }
  function leaveEdit() {
    if (S.dirty && !confirm("Saqlanmagan o'zgarishlar yo'qoladi. Chiqilsinmi?")) return;
    S.dirty = false; S.draft = null; go("vakansiyalar");
  }
  function preview(D, isNew) {
    S.pv = { loading: true, messages: (S.pv && S.pv.messages) || [] }; paintPv();
    api("/api/hr/preview", "POST", vacBody(D, isNew)).then(function (d) { S.pv = { messages: d.messages || [], stale: false }; })
      .catch(function (e) { S.pv = { err: e.message, messages: [] }; }).then(paintPv);
    if (innerWidth < 900) setTimeout(function () { var e = document.getElementById("pv"); if (e) e.scrollIntoView({ behavior: "smooth" }); }, 50);
  }
  function paintPv() {
    var box = document.getElementById("pv"); if (!box) return;
    box.innerHTML = "";
    var P = S.pv, D = S.draft;
    box.appendChild(h("div", { class: "ch" }, h("h3", null, "Nomzod ko'radigan suhbat"),
      P && !P.loading ? h("span", { class: "x" }, h("button", { class: "lnk", onclick: function () { preview(D, S.vid === "new"); } }, "Yangilash")) : null));
    var b = h("div", { class: "cb" }); box.appendChild(b);
    if (!P) {
      b.appendChild(h("p", { class: "mute", style: "margin:0 0 12px" }, "Bot nomzodga yuboradigan har bir xabar — saqlashdan oldin tekshiring."));
      b.appendChild(h("button", { class: "btn", onclick: function () { preview(D, S.vid === "new"); } }, "Suhbatni ko'rish"));
      return;
    }
    if (P.loading) { b.appendChild(h("div", { class: "mute" }, h("span", { class: "spin-dot" }), " Tayyorlanmoqda…")); return; }
    if (P.err) { b.appendChild(h("div", { class: "err" }, P.err)); return; }
    if (P.stale) b.appendChild(h("div", { class: "stale" }, "Maydonlar o'zgardi — ", h("button", { class: "lnk", onclick: function () { preview(D, S.vid === "new"); } }, "yangilash")));
    b.appendChild(h("div", { class: "chat" }, P.messages.map(function (m) {
      if (m.who === "note") return h("div", { class: "pnote" }, m.text);
      return h("div", { class: "bub" }, m.text,
        m.buttons && m.buttons.length ? h("div", { class: "kb" }, m.buttons.map(function (t) { return h("span", null, t); })) : null,
        m.note ? h("small", null, m.note) : null);
    })));
    b.appendChild(h("p", { class: "note" }, "E'tirozlar har nomzodga tasodifiy tanlanadi — bu yerda namuna."));
  }

  /* ================= 3. Hisobot ================= */
  function bars(rows, o) {
    o = o || {};
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat([1]));
    var total = o.total || rows.reduce(function (s, r) { return s + r.value; }, 0);
    return h("div", { class: "bars" }, rows.map(function (r) {
      return h("div", { class: "r" + (r.onclick ? " click" : ""), onclick: r.onclick || null, "data-tip": r.label + ": " + r.value + " (" + pct(r.value, total) + "%)" + (r.onclick ? "\nBosing — ro'yxatni ochadi" : "") },
        h("span", { class: "lb" }, r.label), h("span", { class: "tr" }, h("i", { style: "width:" + Math.max(r.value ? 1.5 : 0, r.value * 100 / max) + "%" })),
        h("span", { class: "v" }, r.value));
    }));
  }
  function funnel(steps) {
    var top0 = steps[0].value || 1;
    return h("div", { class: "funnel" }, steps.map(function (s, i) {
      var prev = i ? steps[i - 1].value : 0;
      return h("div", { class: "r", "data-tip": s.label + ": " + s.value + (i ? "\nOldingi bosqichdan " + pct(s.value, prev) + "%" : "") },
        h("span", { class: "lb" }, s.label),
        h("span", { class: "tr" }, h("i", { style: "width:" + Math.max(s.value ? 1 : 0, s.value * 100 / top0) + "%" })),
        h("span", { class: "v" }, h("b", null, s.value), i ? h("span", null, pct(s.value, prev) + "%") : null));
    }));
  }
  function columns(days, series) {
    var W = 720, H = 200, L = 28, B = 22, T = 8;
    var tot = days.map(function (d) { return series.reduce(function (s, se) { return s + (d.v[se.k] || 0); }, 0); });
    var stepY = Math.ceil(Math.max.apply(null, tot.concat([4])) / 4), max = stepY * 4;
    var cw = (W - L) / days.length, bw = Math.max(3, Math.min(16, cw - 5));
    var svg = '<svg class="chsvg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Kunlik oqim">';
    for (var g = 0; g <= 4; g++) {
      var y = T + (H - B - T) * (1 - g / 4);
      svg += '<line class="gl" x1="' + L + '" x2="' + W + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + stepY * g + "</text>";
    }
    days.forEach(function (d, i) {
      var x = L + i * cw + (cw - bw) / 2, y0 = H - B, tip = d.lab;
      series.forEach(function (se, si) {
        var v = d.v[se.k] || 0; tip += "\n" + se.t + ": " + v;
        if (!v) return;
        var hh = (H - B - T) * v / max, gap = si ? 2 : 0;
        svg += '<rect class="c' + (si + 1) + '" x="' + x + '" y="' + (y0 - hh + gap) + '" width="' + bw + '" height="' + Math.max(1, hh - gap) + '" rx="2"/>';
        y0 -= hh;
      });
      svg += '<rect class="hit" x="' + (L + i * cw) + '" y="' + T + '" width="' + cw + '" height="' + (H - B - T) + '" data-tip="' + esc(tip) + '"/>';
      if (i % 5 === 0 || i === days.length - 1) svg += '<text x="' + (x + bw / 2) + '" y="' + (H - 5) + '" text-anchor="middle">' + d.short + "</text>";
    });
    svg += "</svg>";
    return h("div", null, h("div", { class: "legend" }, series.map(function (se, si) {
      return h("span", null, h("i", { style: "background:var(--c" + (si + 1) + ")" }), se.t + " · " + days.reduce(function (s, d) { return s + (d.v[se.k] || 0); }, 0));
    })), h("div", { html: svg }));
  }
  function pageReport(v) {
    var it = S.items, n = function (fn) { return it.filter(fn).length; };
    var strong = n(function (x) { return x.score >= 50; });
    var talk = n(function (x) { return ["invited", "came", "hired", "left"].indexOf(x.status) >= 0; });
    var came = n(function (x) { return ["came", "hired", "left"].indexOf(x.status) >= 0; });
    var hired = n(function (x) { return x.status === "hired"; });
    var need = S.vacs.filter(function (x) { return x.active; }).reduce(function (s, x) { return s + (x.need || 0); }, 0);
    var bot = n(function (x) { return x.kind !== "lead"; });
    v.appendChild(ph("Hisobot", "Butun baza bo'yicha · " + updated()));
    var K = function (lab, val, kf, small) { return h("div", { class: "card kpi" }, h("div", { class: "lab" }, lab), h("div", { class: "val" }, val, small ? h("small", null, small) : null), h("div", { class: "kf" }, kf)); };
    v.appendChild(h("div", { class: "kpis" },
      K("Nomzodlar", it.length, bot + " botdan · " + (it.length - bot) + " reklama formasidan"),
      K("Kuchli nomzodlar", strong, pct(strong, it.length) + "% — 50 va undan yuqori ball"),
      K("Suhbatga chaqirilgan", talk, came + " tasi keldi"),
      K("Ishga olindi", hired, need ? "ochiq vakansiyalarda " + need + " o'rin" : "", need ? " / " + need : "")));

    var g = h("div", { class: "grid" });
    g.appendChild(card("Ishga olish voronkasi", "har bosqich oldingisining ichida", funnel([
      { label: "Barcha nomzodlar", value: it.length },
      { label: "Ko'rib chiqilgan", value: n(function (x) { return ["lead", "part", "new"].indexOf(x.status) < 0; }) },
      { label: "Suhbatga chaqirilgan", value: talk + n(function (x) { return x.status === "out" && /Skrining|Intervyu|Sinov/.test(x.stage); }) },
      { label: "Suhbatga kelgan", value: came },
      { label: "Ishga olingan", value: hired + n(function (x) { return x.status === "left"; }) }
    ]), "c7"));

    var srcs = Object.keys(SRC).filter(function (k) { return it.some(function (x) { return srcG(x) === k; }); });
    g.appendChild(card("Manbalar", "qaysi reklama sifatli nomzod beradi", h("table", { class: "t" },
      h("thead", null, h("tr", null, h("th", null, "Manba"), h("th", { class: "r" }, "Nomzod"), h("th", { class: "r" }, "Kuchli"), h("th", { class: "r" }, "Suhbatga"))),
      h("tbody", null, srcs.map(function (k) {
        var a = it.filter(function (x) { return srcG(x) === k; }), s = a.filter(function (x) { return x.score >= 50; }).length;
        return h("tr", { class: "click", onclick: function () { showCands({ src: k }); }, "data-tip": "Bosing — shu manbadagi nomzodlar" },
          h("td", null, SRC[k]), h("td", { class: "r" }, a.length), h("td", { class: "r" }, pct(s, a.length) + "%"),
          h("td", { class: "r" }, a.filter(function (x) { return ["invited", "came", "hired", "left"].indexOf(x.status) >= 0; }).length));
      }))), "c5"));

    var days = [], idx = {};
    for (var i = 29; i >= 0; i--) {
      var dd = new Date(Date.now() - i * 864e5).toISOString(), k = dayKey(dd);
      idx[k] = days.length; days.push({ lab: dmy(dd), short: dm(dd), v: {} });
    }
    it.forEach(function (x) { if (x.kind === "lead") return; var j = idx[dayKey(x.at)]; if (j === undefined) return; var s = x.kind === "done" ? "done" : "part"; days[j].v[s] = (days[j].v[s] || 0) + 1; });
    g.appendChild(card("Botga kelganlar — 30 kun", "reklama formasi lidlarida sana yo'q", columns(days, [{ k: "done", t: "Anketani tugatgan" }, { k: "part", t: "Yarim qolgan" }]), "c8"));

    var pays = it.filter(function (x) { return x.pay; });
    var PB = [["4 mln gacha", 0, 4e6], ["4–5 mln", 4e6 + 1, 5e6], ["5–6 mln", 5e6 + 1, 6e6], ["6–8 mln", 6e6 + 1, 8e6], ["8–10 mln", 8e6 + 1, 10e6], ["10 mln dan ko'p", 10e6 + 1, 1e13]];
    g.appendChild(card("Maosh kutilmasi", "o'rtachasi " + mln(median(pays.map(function (x) { return x.pay; }))), bars(PB.map(function (b) {
      return { label: b[0], value: pays.filter(function (x) { return x.pay >= b[1] && x.pay <= b[2]; }).length };
    })), "c4"));

    var locs = count(it, function (x) { return x.region ? (x.district && x.region === "toshkent_sh" ? x.region + "|" + x.district : x.region) : null; });
    g.appendChild(card("Hududlar", "eng ko'p nomzod", bars(Object.keys(locs).sort(function (a, b) { return locs[b] - locs[a]; }).slice(0, 8).map(function (k) {
      var p = k.split("|"), noDist = p[0] === "toshkent_sh" && !p[1];
      return { label: p[1] ? p[1] : noDist ? "Toshkent sh., tumani yo'q" : regT(p[0]), value: locs[k], onclick: noDist ? null : function () { showCands({ loc: k }); } };
    }), { total: it.length }), "c6"));
    var ex = count(it, function (x) { return x.exp; });
    g.appendChild(card("Tajriba", null, bars(["cc", "sales", "other", "3+", "1-3", "<1", "none"].filter(function (k) { return ex[k]; }).map(function (k) {
      return { label: EXP[k], value: ex[k] || 0, onclick: function () { showCands({ exp: k }); } };
    }), { total: it.length }), "c6"));

    // Kasb va tarmoq kesimi: qaysi kasbga nomzod oson topiladi, qayerda kuchlilar kam.
    var talkSt = ["invited", "came", "hired", "left"];
    var slice = function (keyFn, labFn, filt) {
      var by = count(it, keyFn);
      return h("div", { class: "tscroll" }, h("table", { class: "t" },
        h("thead", null, h("tr", null, h("th", null, ""), h("th", { class: "r" }, "Nomzod"), h("th", { class: "r" }, "Kuchli"), h("th", { class: "r" }, "Suhbatga"), h("th", { class: "r" }, "Ishga"))),
        h("tbody", null, Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (k) {
          var a = it.filter(function (x) { return keyFn(x) === k; }), s2 = a.filter(function (x) { return x.score >= 50; }).length;
          var f = {}; f[filt] = k;
          return h("tr", { class: "click", onclick: function () { showCands(f); }, "data-tip": "Bosing — shu nomzodlar" },
            h("td", null, labFn(k)), h("td", { class: "r" }, a.length), h("td", { class: "r" }, pct(s2, a.length) + "%"),
            h("td", { class: "r" }, a.filter(function (x) { return talkSt.indexOf(x.status) >= 0; }).length),
            h("td", { class: "r" }, a.filter(function (x) { return x.status === "hired"; }).length));
        }))));
    };
    if (Object.keys(count(it, profId)).length > 1) g.appendChild(card("Kasblar bo'yicha", "kuchli — 50+ ball", slice(profId, function (k) {
      var p = CAT.PROF_BY[k] || {};
      return h("span", { class: "tcell" }, tile(p.icon || "briefcase", p.sphere || "sales", "xs"), profShort(k));
    }, "prof"), "c7"));
    if (Object.keys(count(it, indId)).length) g.appendChild(card("Tarmoqlar bo'yicha", "vakansiya tarmog'i", slice(function (x) { return indId(x) || null; }, function (k) {
      var i = CAT.IND_BY[k] || {};
      return h("span", { class: "tcell" }, tile(i.icon || "building", "ind", "xs"), i.t || k);
    }, "ind"), "c5"));
    v.appendChild(g);
  }

  /* ================= Sozlamalar ================= */
  // 2026-12-11: hammasi shu yerda — bot, xabarnoma, Telegram baza, jamoa va parol (oldin Call Center OS panelida edi).
  function pageSettings(v) {
    if (!S.state && !S.stateLoading) loadState();
    var adm = isAdmin();
    v.appendChild(ph("Sozlamalar", adm ? "Bot, xabarnomalar, jamoa va hisob" : "Bot holati va hisob"));
    var st = S.state || {}, g = h("div", { class: "grid" });
    var kv = function (k, val, ok) { return h("div", { class: "kv" }, h("span", null, k), h("b", { class: ok === true ? "ok" : ok === false ? "no" : null }, val)); };
    var row = function () { return h("div", { class: "brow" }, Array.prototype.slice.call(arguments)); };
    var act = function (path, done, okMsg) {
      return function (e) {
        var b = e.currentTarget; b.disabled = true;
        api(path, "POST", {}).then(function (d) { if (okMsg) toast(okMsg); if (done) done(d); renderView(); })
          .catch(function (er) { toast(er.message, true); b.disabled = false; });
      };
    };
    if (!S.state) g.appendChild(h("div", { class: "card c12 empty" }, "Holat tekshirilmoqda…"));
    else if (st.err) g.appendChild(h("div", { class: "err c12" }, st.err));
    else {
      var b = st.bot || {}, nt = st.notify || {}, ba = st.base || {};
      // Bot
      var botBody = h("div", null,
        kv("Holati", b.on ? "Ishlayapti" : b.username ? "Ulanmagan" : "Token yo'q", !!b.on),
        kv("Bot", b.username ? h("a", { href: "https://t.me/" + b.username, target: "_blank", rel: "noopener" }, "@" + b.username) : "—"),
        kv("Javob kutayotgan xabarlar", b.pending || 0),
        b.lastError ? kv("Oxirgi xato", b.lastError, false) : null);
      if (!b.on && b.username && adm) botBody.appendChild(row(h("button", { class: "btn pri", onclick: act("/api/hr/bot-setup", function (d) { st.bot = d.bot; }, "Bot ulandi") }, "Botni ulash")));
      else if (!b.username) botBody.appendChild(h("p", { class: "note" }, "Bot tokeni serverga qo'yilmagan. Administrator: node deploy.mjs bot"));
      botBody.appendChild(h("p", { class: "note" }, "Nomzod buyruqlari: /holat — anketam qayerda, /bekor — to'xtatish, /ochirish — ma'lumotimni o'chirish."));
      g.appendChild(card("Telegram bot", null, botBody, "c4"));

      // Xabarnoma — nomzod anketani tugatganda mas'ulning Telegram'iga ish kartochkasi
      var nb = h("div", null, h("p", { class: "mute sm", style: "margin:0 0 10px" }, "Nomzod anketani tugatganda Telegram'ingizga kartochka keladi: ovozi, ma'lumoti va tugmalar."));
      if (nt.linked) {
        nb.appendChild(kv("Ulangan", nt.who ? nt.who + (nt.user ? " (@" + nt.user + ")" : "") : nt.env ? "server sozlamasidan" : "Ha", true));
        if (adm) nb.appendChild(row(h("button", { class: "btn", onclick: act("/api/hr/notify-test", null, "Yuborildi — Telegram'ni tekshiring") }, "Sinov xabari"),
          nt.env ? null : h("button", { class: "btn ghost danger", onclick: act("/api/hr/notify-off", function (d) { st.notify = d.notify; }) }, "Uzish")));
      } else if (!adm) nb.appendChild(kv("Ulangan", "Yo'q", false));
      else if (!b.on) nb.appendChild(h("p", { class: "note" }, "Avval bot ulansin."));
      else if (S.nLink) {
        nb.appendChild(row(h("a", { class: "btn pri", href: S.nLink, target: "_blank", rel: "noopener" }, "Telegram'da ochish"),
          h("button", { class: "btn", onclick: function () { S.nLink = null; S.state = null; loadState(); } }, "Tekshirish")));
        nb.appendChild(h("p", { class: "note" }, "Ochilgan chatda «Start» ni bosing — bot «✓ Ulandi» deb javob beradi. Havola 15 daqiqa amal qiladi."));
      } else nb.appendChild(row(h("button", { class: "btn pri", onclick: act("/api/hr/notify-link", function (d) { S.nLink = d.url; }) }, "Xabarnomani ulash")));
      g.appendChild(card("Yangi nomzod xabarnomasi", null, nb, "c4"));

      // Telegram baza — forum-guruh: saralangan nomzodlar lavozim topiklarida, doimiy arxiv
      var bb = h("div", null, h("p", { class: "mute sm", style: "margin:0 0 10px" }, "«Bazaga» qo'shilgan nomzod guruhdagi lavozim topigiga tushadi: ovoz, kartochka va heshteglar."));
      if (ba.linked) {
        bb.appendChild(kv("Guruh", (ba.title || "Ulangan") + (ba.forum ? "" : " · Topics yoqilmagan!"), !!ba.forum));
        var tn = (st.baseTopics || []).filter(function (t) { return (ba.topics || []).indexOf(t.k) >= 0; }).map(function (t) { return t.name; });
        bb.appendChild(kv("Topiklar", tn.length ? tn.length + " ta" : "birinchi nomzodda yaratiladi"));
        if (adm) bb.appendChild(row(h("button", { class: "btn", onclick: act("/api/hr/base-test", null, "Yuborildi — guruhni tekshiring") }, "Sinov xabari"),
          h("button", { class: "btn ghost danger", onclick: act("/api/hr/base-off", function (d) { st.base = d.base; }) }, "Uzish")));
      } else if (!adm) bb.appendChild(kv("Guruh", "Ulanmagan", false));
      else if (!b.on) bb.appendChild(h("p", { class: "note" }, "Avval bot ulansin."));
      else if (S.bLink) {
        bb.appendChild(row(h("a", { class: "btn pri", href: S.bLink.url, target: "_blank", rel: "noopener" }, "Guruhni tanlash"),
          h("button", { class: "btn", onclick: function () { S.bLink = null; S.state = null; loadState(); } }, "Tekshirish")));
        bb.appendChild(h("div", { class: "lk", style: "margin-top:12px" }, h("div", null, h("b", null, "Yoki guruhga shu buyruqni yozing"), h("code", null, S.bLink.cmd)),
          h("button", { class: "ibtn", "aria-label": "Buyruqni nusxalash", onclick: function () { copy(S.bLink.cmd, "Buyruq nusxalandi"); } }, icon("copy"))));
        bb.appendChild(h("p", { class: "note" }, "Kod 30 daqiqa amal qiladi. Bot guruhda admin bo'lsin: xabar yuborish, o'chirish va «Manage topics» huquqi bilan."));
      } else bb.appendChild(row(h("button", { class: "btn pri", onclick: act("/api/hr/base-link", function (d) { S.bLink = d; }) }, "Guruhni ulash")));
      g.appendChild(card("Telegram baza", null, bb, "c4"));
    }
    if (adm) g.appendChild(teamCard());
    g.appendChild(accountCard());
    g.appendChild(card("Ball qanday hisoblanadi", "0–100, hamma nomzodga bir xil", h("div", null,
      h("table", { class: "t" }, h("tbody", null, [
        ["Anketa", "botda oxirigacha 25 · yarim 12 · faqat forma 8"], ["Ovozli javob", "bor 10 · jami 1 daqiqadan ko'p +5"],
        ["Tajriba", "call center 25 · sotuv 18 · boshqa soha 8"], ["Rus tili", "erkin 15 · bemalol 12 · sust 5"],
        ["Maosh kutilmasi", "6 mln gacha 10 · 8 gacha 6 · 10 gacha 3"], ["Yosh va grafik", "18–35 yosh 5 · to'liq kun 5"],
        ["HR bahosi", "3 dan yuqori qo'shadi, past ayiradi (±12)"]
      ].map(function (r) { return h("tr", null, h("td", { style: "width:160px" }, h("b", null, r[0])), h("td", null, r[1])); }))),
      h("p", { class: "note" }, "Yuqoridagisi — call-markaz va sotuv kasblari. Marketing, kontent, video va rahbar kasblarida:"),
      h("table", { class: "t" }, h("tbody", null, [
        ["Anketa va fayllar", "oxirigacha 25 · ovoz, video yoki rasm 10, ikki va undan ko'p +5"], ["Kasbiy tajriba", "3+ yil 25 · 1–3 yil 20 · 1 yilgacha 10"],
        ["Portfolio yoki jamoa", "havola 15 · havolasiz 7 · rahbarlarda: 6+ kishilik jamoa 15, 2–5 kishi 9"],
        ["Maosh kutilmasi", "vakansiya oralig'ida 10 · biroz yuqori 6 · yuqori 3"], ["Yosh, grafik, tarmoq", "5 + 5 · shu tarmoqda ishlagan +5"]
      ].map(function (r) { return h("tr", null, h("td", { style: "width:160px" }, h("b", null, r[0])), h("td", null, r[1])); }))),
      h("p", { class: "note" }, "Ma'lumot yo'q bo'lsa o'rtacha qiymat olinadi. Kuchli — 70+, yaxshi — 50–69, o'rtacha — 30–49, zaif — 30 dan past.")), "c8"));
    v.appendChild(g);
  }

  /* --- Jamoa: HR xodimlari (faqat administrator; admin-users funksiyasi) --- */
  function teamCard() {
    var c = h("section", { class: "card c12", id: "team" });
    if (!S.team && !S.teamLoading) loadTeam();
    paintTeam(c);
    return c;
  }
  function loadTeam() {
    S.teamLoading = true;
    return fnCall("admin-users", { action: "list" }).then(function (d) {
      // Jamoa — HR xodimlari va administratorlar. Boshqa rollar (Call Center OS xodimlari) bu yerda ko'rinmaydi.
      S.team = (d.users || []).filter(function (u) { return u.role === "hr" || u.role === "admin"; });
    }).catch(function (e) { S.team = { err: e.message }; }).then(function () {
      S.teamLoading = false; var c = document.getElementById("team"); if (c) paintTeam(c);
    });
  }
  function paintTeam(c) {
    c.innerHTML = "";
    var T = S.team;
    c.appendChild(h("div", { class: "ch" }, h("h3", null, "Jamoa"), h("span", { class: "x" }, "HR xodimlari nomzodlar bilan ishlaydi; sozlamalar — faqat administratorda")));
    var b = h("div", { class: "cb" }); c.appendChild(b);
    if (!T) { b.appendChild(h("div", { class: "mute" }, "Yuklanmoqda…")); return; }
    if (T.err) { b.appendChild(h("div", { class: "err" }, T.err)); return; }
    var call = function (body, okMsg) {
      return fnCall("admin-users", body).then(function () { toast(okMsg); S.team = null; return loadTeam(); }).catch(function (e) { toast(e.message, true); });
    };
    b.appendChild(h("table", { class: "t team" }, h("thead", null, h("tr", null, h("th", null, "Xodim"), h("th", null, "Rol"), h("th", null, "Oxirgi kirish"), h("th", null, "Holat"), h("th", null, ""))),
      h("tbody", null, T.map(function (u) {
        var hr = u.role === "hr" && !u.self;
        return h("tr", null,
          h("td", null, h("b", null, u.name || u.login), h("div", { class: "mute sm" }, u.login + (u.self ? " · siz" : ""))),
          h("td", null, ROLE[u.role] || u.role),
          h("td", null, u.lastLogin ? dmy(u.lastLogin) + " " + hm(u.lastLogin) : h("span", { class: "mute" }, "hali kirmagan")),
          h("td", null, h("span", { class: "tag" + (u.active ? " good" : "") }, u.active ? "Faol" : "Bloklangan")),
          h("td", { class: "r" }, hr ? h("span", { class: "racts" },
            h("button", { class: "btn sm", onclick: function () {
              var pw = prompt("«" + (u.name || u.login) + "» uchun yangi parol (kamida 8 belgi):", genPw());
              if (pw) call({ action: "update", id: u.id, password: pw }, "Yangi parol o'rnatildi — uni xodimga shaxsan bering");
            } }, "Parol"),
            h("button", { class: "btn sm", onclick: function () {
              if (u.active && !confirm("«" + (u.name || u.login) + "» bloklansinmi? Saytga kira olmaydi.")) return;
              call({ action: "update", id: u.id, active: !u.active }, u.active ? "Bloklandi" : "Blok olindi");
            } }, u.active ? "Bloklash" : "Ochish"),
            h("button", { class: "btn sm ghost danger", onclick: function () {
              if (!confirm("«" + (u.name || u.login) + "» hisobi butunlay o'chirilsinmi? Bu qaytarilmaydi. Nomzodlar va ularning tarixi joyida qoladi.")) return;
              call({ action: "delete", id: u.id }, "Hisob o'chirildi");
            } }, "O'chirish")) : null));
      }))));
    // Yangi HR xodimi
    var lg = h("input", { type: "text", maxlength: 32, placeholder: "masalan, dilnoza", autocapitalize: "none", spellcheck: "false", "aria-label": "Login" });
    var nm = h("input", { type: "text", maxlength: 80, placeholder: "Dilnoza Karimova", "aria-label": "Ism" });
    var pw = h("input", { type: "text", maxlength: 64, "aria-label": "Parol", autocomplete: "off" }); pw.value = genPw();
    var m = h("span", { class: "fmsg", role: "status" });
    var add = h("button", { class: "btn pri", onclick: function () {
      var l = lg.value.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,32}$/.test(l)) { m.className = "fmsg bad"; m.textContent = "Login: 3–32 belgi, kichik lotin harflari, raqam, nuqta, chiziqcha."; return; }
      if (pw.value.length < 8) { m.className = "fmsg bad"; m.textContent = "Parol kamida 8 belgi."; return; }
      add.disabled = true; m.className = "fmsg"; m.textContent = "Qo'shilmoqda…";
      fnCall("admin-users", { action: "create", login: l, name: nm.value.trim(), role: "hr", password: pw.value }).then(function () {
        toast("«" + l + "» qo'shildi — login va parolni xodimga shaxsan bering"); S.team = null; loadTeam();
      }).catch(function (e) { add.disabled = false; m.className = "fmsg bad"; m.textContent = e.message; });
    } }, icon("plus"), "Qo'shish");
    b.appendChild(h("div", { class: "addu" }, h("h4", null, "Yangi HR xodimi"),
      h("div", { class: "fg f4" }, h("label", { class: "fld" }, "Login", lg), h("label", { class: "fld" }, "Ism", nm),
        h("label", { class: "fld" }, "Parol", h("span", { class: "pwrow" }, pw, h("button", { class: "ibtn", "aria-label": "Yangi parol", "data-tip": "Boshqa parol", onclick: function () { pw.value = genPw(); } }, icon("refresh")))),
        h("div", { class: "fld end" }, add)), m));
  }
  function genPw() {
    var a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = new Uint32Array(12), s = "";
    crypto.getRandomValues(r); for (var i = 0; i < 12; i++) s += a[r[i] % a.length];
    return s;
  }

  /* --- Hisob: parolni o'zgartirish --- */
  function accountCard() {
    var me = S.me || {};
    var o = h("input", { type: "password", autocomplete: "current-password", "aria-label": "Joriy parol" });
    var n1 = h("input", { type: "password", autocomplete: "new-password", "aria-label": "Yangi parol" });
    var n2 = h("input", { type: "password", autocomplete: "new-password", "aria-label": "Yangi parol takrori" });
    var m = h("span", { class: "fmsg", role: "status" });
    var btn = h("button", { class: "btn", type: "submit" }, "Parolni o'zgartirish");
    var f = h("form", { class: "pwf", onsubmit: function (e) {
      e.preventDefault();
      var bad = function (t) { m.className = "fmsg bad"; m.textContent = t; };
      if (!o.value) return bad("Joriy parolni kiriting.");
      if (n1.value.length < 8) return bad("Yangi parol kamida 8 belgi bo'lsin.");
      if (n1.value !== n2.value) return bad("Yangi parol ikki marta bir xil yozilsin.");
      if (DEMO) return bad("Ko'rik rejimida parol o'zgarmaydi.");
      btn.disabled = true; m.className = "fmsg"; m.textContent = "Tekshirilmoqda…";
      sb.auth.getUser().then(function (r) {
        var email = r.data && r.data.user && r.data.user.email;
        if (!email) throw new Error("Sessiya tugagan — qayta kiring.");
        return sb.auth.signInWithPassword({ email: email, password: o.value });
      }).then(function (r) {
        if (r.error) throw new Error("Joriy parol noto'g'ri.");
        return sb.auth.updateUser({ password: n1.value });
      }).then(function (r) {
        if (r.error) throw new Error(r.error.message);
        o.value = n1.value = n2.value = ""; m.className = "fmsg ok"; m.textContent = "Parol o'zgartirildi.";
      }).catch(function (er) { bad(er.message); }).then(function () { btn.disabled = false; });
    } },
      h("label", { class: "fld" }, "Joriy parol", o), h("label", { class: "fld" }, "Yangi parol", n1), h("label", { class: "fld" }, "Takrorlang", n2),
      h("div", { class: "brow" }, btn, DEMO ? null : h("button", { class: "btn ghost", type: "button", onclick: signOut }, icon("out"), "Chiqish")), m);
    return card("Hisob", null, h("div", null, kv2("Login", me.login || "—"), kv2("Rol", ROLE[me.role] || me.role || "—"), f), "c4");
  }
  function kv2(k, v) { return h("div", { class: "kv" }, h("span", null, k), h("b", null, v)); }

  /* ================= kirish ================= */
  function showLogin(msg) {
    S.login = true; root.innerHTML = ""; document.body.style.overflow = "";
    var login = h("input", { type: "text", autocomplete: "username", autocapitalize: "none", spellcheck: "false", "aria-label": "Login" });
    var pw = h("input", { type: "password", autocomplete: "current-password", "aria-label": "Parol" });
    var m = h("div", { class: "msg", role: "alert" }, msg || "");
    var btn = h("button", { class: "btn pri", type: "submit" }, "Kirish");
    var f = h("form", { class: "card", onsubmit: function (e) {
      e.preventDefault();
      var l = login.value.trim().toLowerCase(); if (!l || !pw.value) { m.textContent = "Login va parolni kiriting."; return; }
      var email = l.indexOf("@") < 0 ? l + "@" + (CFG.loginDomain || "login.ccos.invalid") : l;
      btn.disabled = true; m.textContent = "";
      sb.auth.signInWithPassword({ email: email, password: pw.value }).then(function (r) {
        if (r.error) { m.textContent = /invalid login/i.test(r.error.message) ? "Login yoki parol noto'g'ri." : /banned/i.test(r.error.message) ? "Hisob bloklangan." : r.error.message; btn.disabled = false; return; }
        return sb.rpc("touch_login").then(function () { return sb.rpc("me"); }).then(function (x) {
          var me = x && x.data;
          if (!me || !(me.isMember || me.hrOnly)) { m.textContent = "Hisobingizga hali rol berilmagan — administratorga murojaat qiling."; btn.disabled = false; return sb.auth.signOut(); }
          start(me);
        });
      }).catch(function () { m.textContent = "Server bilan aloqa yo'q."; btn.disabled = false; });
    } },
      h("div", { class: "logo" }, h("span", { class: "mk", "aria-hidden": "true" }, "N"), "HR ", h("span", null, "| Nizamov")),
      h("label", { class: "fld" }, "Login", login), h("label", { class: "fld" }, "Parol", pw), btn, m);
    root.appendChild(h("div", { class: "login" }, f));
    login.focus();
  }
  function signOut() { sb.auth.signOut().then(function () { S.items = []; S.me = null; showLogin(); }); }

  function start(me) {
    S.login = false; S.me = { login: me.login, role: me.role, hrOnly: !!me.hrOnly };
    parseHash(); renderShell(); load();
  }
  function boot() {
    if (DEMO) { start({ login: "demo", role: "admin" }); return; }
    sb.auth.getSession().then(function (r) {
      if (!r.data.session) return showLogin();
      return sb.rpc("me").then(function (x) {
        var me = x && x.data;
        if (!me) return showLogin();
        if (!me.isMember && !me.hrOnly) return showLogin("Hisobingizga hali rol berilmagan.");
        start(me);
      });
    }).catch(function () { showLogin("Server bilan aloqa yo'q."); });
    sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_OUT") showLogin(); });
    // Oyna ko'rinib turganda 2 daqiqada bir jim yangilanadi (nomzod oynasi ochiq yoki yozilayotgan bo'lsa — yo'q).
    setInterval(function () {
      var typing = /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName);
      if (!document.hidden && !S.login && !S.open && !S.vid && !typing && S.items.length) load(true);
    }, 120000);
  }
  boot();
})();
