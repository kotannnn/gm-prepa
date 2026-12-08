"use strict";
/* ============ helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function assignIds(list, pre, keyFn) { const seen = {}; list.forEach(x => { let id = pre + hash(keyFn(x)); while (seen[id]) id += "x"; seen[id] = 1; x.id = id; }); }
assignIds(QS, "q", q => q.fr[0] + "|" + q.fr[1].join("|"));
assignIds(OPEN, "o", o => o.fr[0]);
assignIds(CARDS, "k", k => k.c + k.fr[0] + k.fr[1]);
assignIds(VF, "v", v => v.fr);
assignIds(PAIRS, "p", p => p.fr);
assignIds(SORTS, "s", s => s.fr);
const chById = id => CH.find(c => c.id === id);
{ const ids = new Set(CH.map(c => c.id)); [QS, OPEN, CARDS, VF, PAIRS, SORTS].forEach(arr => { for (let i = arr.length - 1; i >= 0; i--) if (!ids.has(arr[i].c)) arr.splice(i, 1); }); }
const EXAM_AT = new Date("2026-12-09T08:30:00+01:00");

/* ============ state ============ */
const KEY = "gm-examen-v1";
const DEF = () => ({ lang: "fr", theme: null, showFr: true, q: {}, o: {}, k: {}, best: {}, ex: [], read: {}, cur: null, sel: null });
let S = DEF();
try { const r = JSON.parse(localStorage.getItem(KEY) || "null"); if (r && typeof r === "object") S = Object.assign(DEF(), r); } catch (e) { }
["q", "o", "k", "best", "read"].forEach(k => { if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {}; });
if (!Array.isArray(S.ex)) S.ex = [];
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 120); }
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
window.addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => { if (document.hidden) saveNow(); });

/* ============ i18n ============ */
const UI = {
  fr: {
    home: "Accueil", cours: "Cours", qcm: "QCM", questions: "Questions", jeux: "Jeux", examen: "Examen", progres: "Bilan",
    brandSub: "Intro à la gestion et au management",
    heroEy: "L1 Éco-Gestion · Paulin Makita · examen final",
    heroT: "Tout le cours,<br>prêt pour l'examen",
    heroP: "8 chapitres résumés, des centaines de QCM avec corrections, les questions du TD, des questions de cours avec réponses modèles, des jeux et un examen blanc chronométré.",
    until: "avant l'examen", examNow: "C'est le jour J. Bon courage !", examPast: "L'examen est passé.",
    d: "j", h: "h", m: "min", s: "s",
    startQcm: "Lancer un QCM", startExam: "Examen blanc", myErrors: "Mes erreurs", readCourse: "Lire le cours",
    mastered: "QCM maîtrisés", openKnown: "questions sues", bestExam: "meilleure note", cardsKnown: "cartes sues",
    chapters: "Les chapitres", chapter: "Chapitre", progress: "Progression",
    lastMin: "Révision de dernière minute", lastMinP: "Lis l'essentiel de chaque chapitre, puis fais un QCM sur tes erreurs.",
    essential: "L'essentiel à retenir", plainT: "En clair, avec un exemple", toc: "Dans ce chapitre", read: "Lu", markRead: "Marquer comme lu",
    practice: "S'entraîner sur ce chapitre", qcmOf: "QCM", openOf: "Questions", cardsOf: "Cartes",
    qcmT: "QCM d'entraînement", qcmP: "Choisis les chapitres et le mode. Chaque réponse est corrigée tout de suite, avec l'explication.",
    allCh: "Tous", modeT: "Mode", m_all: "Toutes les questions", m_new: "Pas encore maîtrisées", m_err: "Mes erreurs", m_td: "Questions du TD",
    countT: "Nombre de questions", all: "Toutes", start: "Commencer", avail: "questions disponibles", none: "Aucune question pour ce choix.",
    multi: "Plusieurs réponses possibles", single: "Une seule réponse", validate: "Valider", next: "Suivante", finish: "Terminer",
    correct: "Bonne réponse", wrong: "Mauvaise réponse", answerWas: "Réponse correcte", quit: "Quitter",
    result: "Résultat", again: "Recommencer", retryErr: "Refaire mes erreurs", review: "Corrections", back: "Retour",
    tdTag: "TD", showFr: "Afficher l'original français", qOf: "Question", of: "sur",
    openT: "Questions de cours", openP: "Réponds par écrit (ou dans ta tête), puis compare avec la réponse modèle. Les points clés servent à te noter.",
    yourAns: "Ta réponse…", show: "Voir la réponse", hide: "Masquer", knew: "Je savais", toReview: "À revoir", keyPts: "Points clés attendus", model: "Réponse modèle",
    filter: "Filtrer", onlyReview: "Seulement à revoir",
    jeuxT: "Jeux", jeuxP: "Des formats courts pour retenir autrement. Les records sont gardés sur cet appareil.",
    g_cards: "Cartes mémoire", g_cardsD: "Le terme d'un côté, la définition de l'autre.",
    g_flash: "Éclair Vrai / Faux", g_flashD: "60 secondes, un maximum de bonnes réponses.",
    g_pairs: "Associer", g_pairsD: "Relie chaque notion à sa définition.",
    g_sort: "Classer", g_sortD: "Range chaque élément dans la bonne catégorie.",
    flip: "Touche la carte pour la retourner", deckDone: "Paquet terminé", known: "sues",
    vrai: "Vrai", faux: "Faux", score: "Score", best: "Record", time: "Temps", errors: "Erreurs", play: "Jouer", choose: "Choisis une série",
    keyHint: "Clavier : ← Faux · → Vrai",
    examT: "Examen blanc", examP: "Format QCM + questions de cours, chronométré, comme le vrai examen. Les questions sont tirées de tous les chapitres.",
    f_std: "Complet", f_stdD: "30 QCM + 5 questions · 60 min", f_short: "Rapide", f_shortD: "15 QCM + 2 questions · 25 min",
    examLang: "Conseil : passe l'examen blanc en français, comme le jour J.",
    partA: "Partie 1 · QCM", partB: "Partie 2 · Questions de cours", submit: "Rendre la copie", submitC: "Rendre la copie maintenant ?",
    left: "restant", answered: "répondues", timeUp: "Temps écoulé : copie ramassée.",
    correction: "Correction", selfGrade: "Coche les points clés présents dans ta réponse :", note: "Note", saveNote: "Enregistrer la note", saved: "Note enregistrée",
    history: "Historique", noHist: "Aucun examen blanc pour l'instant.", resume: "Reprendre l'examen en cours", abandon: "Abandonner",
    progT: "Ma progression", progP: "Tout est enregistré dans ce navigateur, sur cet appareil.",
    backup: "Sauvegarde", export: "Copier ma progression", exportD: "Copie un code à coller sur un autre appareil (ou à garder).", import: "Importer", importD: "Colle ici un code copié depuis un autre appareil.",
    copied: "Copié dans le presse-papiers", imported: "Progression importée", badImport: "Code invalide",
    reset: "Tout effacer", resetC: "Confirmer l'effacement", resetDone: "Progression effacée",
    pts: "pts", ok: "justes", answeredQ: "répondus", chooseCh: "Chapitres",
    yes: "Oui", no: "Non", theme: "Thème", lang: "Langue",
  },
  ru: {
    home: "Главная", cours: "Теория", qcm: "QCM", questions: "Вопросы", jeux: "Игры", examen: "Экзамен", progres: "Что повторить",
    brandSub: "Введение в управление и менеджмент",
    heroEy: "L1 Éco-Gestion · Паулен Макита · итоговый экзамен",
    heroT: "Весь курс,<br>готовый к экзамену",
    heroP: "8 глав в кратком изложении, сотни QCM с объяснениями, вопросы из TD, вопросы по теории с образцами ответов, игры и пробный экзамен на время. Экзамен на французском, поэтому французские термины везде указаны.",
    until: "до экзамена", examNow: "Сегодня экзамен. Удачи!", examPast: "Экзамен уже прошёл.",
    d: "д", h: "ч", m: "мин", s: "с",
    startQcm: "Начать QCM", startExam: "Пробный экзамен", myErrors: "Мои ошибки", readCourse: "Читать теорию",
    mastered: "QCM освоено", openKnown: "вопросов знаю", bestExam: "лучшая оценка", cardsKnown: "карточек знаю",
    chapters: "Главы", chapter: "Глава", progress: "Прогресс",
    lastMin: "Повторение в последний момент", lastMinP: "Прочитай «главное» по каждой главе, потом пройди QCM по своим ошибкам.",
    essential: "Главное запомнить", plainT: "Простыми словами, на примере", toc: "В этой главе", read: "Прочитано", markRead: "Отметить прочитанным",
    practice: "Тренировка по этой главе", qcmOf: "QCM", openOf: "Вопросы", cardsOf: "Карточки",
    qcmT: "Тренировочные QCM", qcmP: "Выбери главы и режим. Каждый ответ сразу проверяется, с объяснением.",
    allCh: "Все", modeT: "Режим", m_all: "Все вопросы", m_new: "Ещё не освоенные", m_err: "Мои ошибки", m_td: "Вопросы из TD",
    countT: "Количество вопросов", all: "Все", start: "Начать", avail: "вопросов доступно", none: "Для этого выбора нет вопросов.",
    multi: "Можно несколько ответов", single: "Один ответ", validate: "Проверить", next: "Дальше", finish: "Закончить",
    correct: "Правильно", wrong: "Неправильно", answerWas: "Правильный ответ", quit: "Выйти",
    result: "Результат", again: "Ещё раз", retryErr: "Повторить ошибки", review: "Разбор", back: "Назад",
    tdTag: "TD", showFr: "Показывать французский оригинал", qOf: "Вопрос", of: "из",
    openT: "Вопросы по теории", openP: "Ответь письменно (или про себя), потом сравни с образцом. По ключевым пунктам можно себя оценить.",
    yourAns: "Твой ответ…", show: "Показать ответ", hide: "Скрыть", knew: "Знал(а)", toReview: "Повторить", keyPts: "Ключевые пункты", model: "Образец ответа",
    filter: "Фильтр", onlyReview: "Только «повторить»",
    jeuxT: "Игры", jeuxP: "Короткие форматы, чтобы запоминать по-другому. Рекорды сохраняются на этом устройстве.",
    g_cards: "Карточки", g_cardsD: "Термин с одной стороны, определение с другой.",
    g_flash: "Блиц Верно / Неверно", g_flashD: "60 секунд, как можно больше правильных ответов.",
    g_pairs: "Пары", g_pairsD: "Соедини каждое понятие с его определением.",
    g_sort: "Сортировка", g_sortD: "Разложи элементы по правильным категориям.",
    flip: "Нажми на карточку, чтобы перевернуть", deckDone: "Колода пройдена", known: "знаю",
    vrai: "Верно", faux: "Неверно", score: "Счёт", best: "Рекорд", time: "Время", errors: "Ошибки", play: "Играть", choose: "Выбери набор",
    keyHint: "Клавиши: ← Неверно · → Верно",
    examT: "Пробный экзамен", examP: "Формат QCM + вопросы по теории, на время, как настоящий экзамен. Вопросы из всех глав.",
    f_std: "Полный", f_stdD: "30 QCM + 5 вопросов · 60 мин", f_short: "Быстрый", f_shortD: "15 QCM + 2 вопроса · 25 мин",
    examLang: "Совет: проходи пробный экзамен на французском, как в день экзамена.",
    partA: "Часть 1 · QCM", partB: "Часть 2 · Вопросы по теории", submit: "Сдать работу", submitC: "Сдать работу сейчас?",
    left: "осталось", answered: "отвечено", timeUp: "Время вышло: работа сдана.",
    correction: "Проверка", selfGrade: "Отметь ключевые пункты, которые есть в твоём ответе:", note: "Оценка", saveNote: "Сохранить оценку", saved: "Оценка сохранена",
    history: "История", noHist: "Пробных экзаменов пока нет.", resume: "Продолжить начатый экзамен", abandon: "Бросить",
    progT: "Мой прогресс", progP: "Всё сохраняется в этом браузере, на этом устройстве.",
    backup: "Резервная копия", export: "Скопировать прогресс", exportD: "Копирует код, который можно вставить на другом устройстве (или сохранить).", import: "Импорт", importD: "Вставь сюда код, скопированный на другом устройстве.",
    copied: "Скопировано", imported: "Прогресс импортирован", badImport: "Неверный код",
    reset: "Стереть всё", resetC: "Подтвердить удаление", resetDone: "Прогресс стёрт",
    pts: "б.", ok: "верно", answeredQ: "отвечено", chooseCh: "Главы",
    yes: "Да", no: "Нет", theme: "Тема", lang: "Язык",
  }
};
const t = k => (UI[S.lang] && UI[S.lang][k]) || UI.fr[k] || k;
const L = o => (o && (o[S.lang] || o.fr)) || "";

/* ============ icons ============ */
const I = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  cours: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/>',
  qcm: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 12 3 3 6-6"/>',
  questions: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.2A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5"/><path d="M12 16.5h.01"/>',
  jeux: '<rect x="2" y="7" width="20" height="12" rx="5"/><path d="M7 11v4M5 13h4"/><path d="M16 12h.01M18 14h.01"/>',
  examen: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/>',
  progres: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  cards: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  sort: '<path d="M4 6h10M4 12h7M4 18h4"/><path d="M18 4v16M15 17l3 3 3-3"/>',
};
const ic = (k, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[k] || ""}</svg>`;

/* ============ toast ============ */
let toastT;
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200); }

/* ============ stats ============ */
function qStat(q) { return S.q[q.id]; }
function isMastered(q) { const r = S.q[q.id]; return !!(r && r.l === 1); }
function isError(q) { const r = S.q[q.id]; return !!(r && r.l === 0); }
function chStats(cid) {
  const qs = QS.filter(q => !cid || q.c === cid), os = OPEN.filter(o => !cid || o.c === cid), ks = CARDS.filter(k => !cid || k.c === cid);
  const m = qs.filter(isMastered).length, e = qs.filter(isError).length;
  const ok = os.filter(o => S.o[o.id] && S.o[o.id].s === 1).length;
  const kk = ks.filter(k => S.k[k.id] === 1).length;
  return { nq: qs.length, m, e, no: os.length, ok, nk: ks.length, kk, pct: qs.length ? Math.round(100 * m / qs.length) : 0 };
}
function bestExam() { return S.ex.length ? Math.max(...S.ex.map(e => e.note)) : null; }
const fmtNote = n => (Math.round(n * 2) / 2).toString().replace(".", ",");

/* ============ shell ============ */
const NAV = ["home", "cours", "qcm", "questions", "jeux", "examen"];
function routeParts() { const h = (location.hash || "#/").replace(/^#\/?/, ""); return h.split("/").filter(Boolean); }
function shell() {
  const r = routeParts()[0] || "home";
  $("#nav").innerHTML = NAV.concat("progres").map(k => `<a href="#/${k === "home" ? "" : k}" class="${r === k ? "on" : ""}">${t(k)}</a>`).join("");
  $("#tabbar").innerHTML = NAV.map(k => `<a href="#/${k === "home" ? "" : k}" class="${r === k ? "on" : ""}" aria-label="${t(k)}">${ic(k)}<span>${t(k)}</span></a>`).join("");
  $("#lang-fr").setAttribute("aria-pressed", S.lang === "fr"); $("#lang-ru").setAttribute("aria-pressed", S.lang === "ru");
  $("#brand-sub").textContent = t("brandSub");
  $("#theme-btn").innerHTML = ic(isDark() ? "sun" : "moon");
  $("#prog-btn").innerHTML = ic("progres"); $("#prog-btn").setAttribute("aria-label", t("progres"));
  $("#prog-btn").classList.toggle("on", r === "progres");
  document.documentElement.lang = S.lang;
}
function isDark() { return S.theme ? S.theme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
function applyTheme() { document.documentElement.dataset.theme = isDark() ? "dark" : "light"; }
function render(html) { $("#app").innerHTML = `<div class="view">${html}</div>`; }

let timers = [];
function clearTimers() { timers.forEach(x => { clearInterval(x); clearTimeout(x); }); timers = []; }
let keyHandler = null;
function setKeys(fn) { keyHandler = fn; }
document.addEventListener("keydown", e => { if (keyHandler && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) keyHandler(e); });

function route() {
  clearTimers(); setKeys(null); FL = null;
  const [r, a, b] = routeParts();
  const v = { "": viewHome, home: viewHome, cours: viewCours, qcm: viewQcm, questions: viewOpen, jeux: viewJeux, examen: viewExam, progres: viewProg }[r || ""] || viewHome;
  v(a, b);
  shell();
  if (!keepScroll) window.scrollTo(0, 0);
  keepScroll = false;
  $("#app").focus({ preventScroll: true });
}
let keepScroll = false;
function rerender() { keepScroll = true; route(); }  
window.addEventListener("hashchange", route);

/* ============ HOME ============ */
function countdownHTML() {
  const ms = EXAM_AT - Date.now();
  if (ms <= 0) return `<div class="cd-msg">${ms > -6 * 3600e3 ? t("examNow") : t("examPast")}</div>`;
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
  const cell = (v, u) => `<div class="cd-cell"><b>${String(v).padStart(2, "0")}</b><span>${u}</span></div>`;
  return `<div class="cd-row">${d > 0 ? cell(d, t("d")) : ""}${cell(h, t("h"))}${cell(m, t("m"))}${cell(s, t("s"))}</div><div class="cd-cap">${t("until")} · 9/12 · 8:30</div>`;
}
function ring(p, col) {
  const r = 17, c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="${r}" class="ring-bg"/><circle cx="20" cy="20" r="${r}" class="ring-fg" style="stroke:${col}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}"/></svg>`;
}
function viewHome() {
  const all = chStats(null), be = bestExam();
  const errN = QS.filter(isError).length;
  render(`
  <section class="hero">
    <div class="hero-txt">
      <p class="eyebrow">${t("heroEy")}</p>
      <h1>${t("heroT")}</h1>
      <p class="lead">${t("heroP")}</p>
      <div class="cta">
        <a class="btn primary" href="#/qcm">${t("startQcm")} ${ic("arrow")}</a>
        <a class="btn" href="#/examen">${t("startExam")}</a>
        ${errN ? `<a class="btn ghost" href="#/qcm/err">${t("myErrors")} <span class="pill bad">${errN}</span></a>` : ""}
      </div>
    </div>
    <div class="ticker" id="cd">${countdownHTML()}</div>
  </section>
  <section class="stats">
    <div class="stat"><b>${all.m}<small>/${all.nq}</small></b><span>${t("mastered")}</span></div>
    <div class="stat"><b>${all.ok}<small>/${all.no}</small></b><span>${t("openKnown")}</span></div>
    <div class="stat"><b>${all.kk}<small>/${all.nk}</small></b><span>${t("cardsKnown")}</span></div>
    <div class="stat"><b>${be === null ? "–" : fmtNote(be)}<small>/20</small></b><span>${t("bestExam")}</span></div>
  </section>
  ${homeBilan()}
  <h2 class="sec-h">${t("chapters")}</h2>
  <section class="ch-grid">
    ${CH.map((c, i) => { const st = chStats(c.id); return `
    <a class="ch-card" href="#/cours/${c.id}" style="--cc:${c.col};--i:${i}">
      <span class="ch-num">${c.n.padStart(2, "0")}</span>
      <span class="ch-t">${esc(L(c).t)}</span>
      <span class="ch-s">${esc(L(c).s)}</span>
      <span class="ch-foot">${ring(st.pct, c.col)}<span>${st.m}/${st.nq} QCM · ${st.ok}/${st.no} ${t("openOf").toLowerCase()}</span>${S.read[c.id] ? `<span class="pill ok">${t("read")}</span>` : ""}</span>
    </a>`; }).join("")}
  </section>
  <section class="panel lastmin">
    <div><h3>${t("lastMin")}</h3><p>${t("lastMinP")}</p></div>
    <div class="cta"><a class="btn" href="#/cours">${t("readCourse")}</a><a class="btn primary" href="#/qcm/err">${t("myErrors")}</a></div>
  </section>`);
  timers.push(setInterval(() => { const el = $("#cd"); if (el) el.innerHTML = countdownHTML(); }, 1000));
}

/* ============ COURS ============ */
function viewCours(cid, jump) {
  const c = cid && chById(cid);
  if (!c) {
    render(`<header class="page-h"><p class="eyebrow">${t("cours")}</p><h1>${t("chapters")}</h1></header>
    <section class="ch-list">${CH.map((x, i) => { const st = chStats(x.id); return `
      <a class="ch-row" href="#/cours/${x.id}" style="--cc:${x.col};--i:${i}">
        <span class="ch-num">${x.n.padStart(2, "0")}</span>
        <span class="ch-mid"><span class="ch-t">${esc(L(x).t)}</span><span class="ch-s">${esc(L(x).s)}</span></span>
        <span class="bar"><i style="width:${st.pct}%"></i></span>
        ${S.read[x.id] ? `<span class="pill ok">${t("read")}</span>` : `<span class="pill">${st.pct}%</span>`}
      </a>`; }).join("")}</section>`);
    return;
  }
  const idx = CH.indexOf(c), prev = CH[idx - 1], next = CH[idx + 1];
  const sec = (c.sec[S.lang] || c.sec.fr);
  const st = chStats(c.id);
  render(`
  <header class="ch-head" style="--cc:${c.col}">
    <a class="back" href="#/cours">← ${t("chapters")}</a>
    <p class="eyebrow">${t("chapter")} ${c.n}</p>
    <h1>${esc(L(c).t)}</h1>
    ${S.lang === "ru" && S.showFr ? `<p class="fr-orig">${esc(c.fr.t)}</p>` : ""}
    <p class="lead">${esc(L(c).s)}</p>
  </header>
  <div class="ch-layout" style="--cc:${c.col}">
    <aside class="toc">
      <p class="toc-h">${t("toc")}</p>
      <ol>${sec.map((s, i) => `<li><a href="#/cours/${c.id}" data-jump="s${i}">${esc(s[0])}</a></li>`).join("")}</ol>
      <div class="toc-act">
        <a class="btn sm primary" href="#/qcm/ch/${c.id}">${t("qcmOf")} · ${st.nq}</a>
        <a class="btn sm" href="#/questions/${c.id}">${t("openOf")} · ${st.no}</a>
        <a class="btn sm" href="#/jeux/cartes/${c.id}">${t("cardsOf")} · ${st.nk}</a>
      </div>
    </aside>
    <article class="prose">
      ${c.plain ? `<div class="plain"><h2>${t("plainT")}</h2>${c.plain[S.lang] || c.plain.fr}</div>` : ""}
      <div class="essential"><h2>${t("essential")}</h2><ul>${(c.key[S.lang] || c.key.fr).map(k => `<li>${k}</li>`).join("")}</ul></div>
      ${sec.map((s, i) => `<section id="s${i}" class="sec"><h2><span class="sec-n">${c.n}.${i + 1}</span>${esc(s[0])}</h2>${s[1]}</section>`).join("")}
      <div class="ch-end">
        <button class="btn ${S.read[c.id] ? "ok" : ""}" data-act="read">${S.read[c.id] ? ic("check") + " " + t("read") : t("markRead")}</button>
        <a class="btn primary" href="#/qcm/ch/${c.id}">${t("practice")} ${ic("arrow")}</a>
      </div>
      <nav class="pn">${prev ? `<a href="#/cours/${prev.id}">← ${esc(L(prev).t)}</a>` : "<span></span>"}${next ? `<a href="#/cours/${next.id}">${esc(L(next).t)} →</a>` : ""}</nav>
    </article>
  </div>`);
  $$("[data-jump]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const el = document.getElementById(a.dataset.jump); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }));
  $("[data-act=read]").addEventListener("click", () => { S.read[c.id] = S.read[c.id] ? 0 : 1; save(); rerender(); });
  if (jump) setTimeout(() => { const el = document.getElementById(jump); if (el) { el.scrollIntoView({ block: "start" }); el.classList.add("flash-sec"); } }, 30);
}

/* ============ QCM ============ */
let RUN = null; // {list:[q], i, picked:[], done:bool, res:[{q,ok,picked}] }
function poolFor(sel) {
  let p = QS.filter(q => sel.ch.includes(q.c));
  if (sel.mode === "new") p = p.filter(q => !isMastered(q));
  if (sel.mode === "err") p = p.filter(isError);
  if (sel.mode === "td") p = p.filter(q => q.td);
  return p;
}
function defaultSel() { return { ch: CH.map(c => c.id), mode: "all", n: 20 }; }
function viewQcm(a, b) {
  if (a === "run" && RUN) return renderRun();
  if (a === "err") { S.sel = Object.assign(defaultSel(), { mode: "err", n: 0 }, b && chById(b) ? { ch: [b] } : {}); return startRun(); }
  if (a === "ch" && b && chById(b)) { S.sel = Object.assign(defaultSel(), { ch: [b], mode: "all", n: 0 }); return startRun(); }
  const sel = S.sel && Array.isArray(S.sel.ch) ? S.sel : (S.sel = defaultSel());
  const pool = poolFor(sel);
  const counts = [10, 20, 40, 0];
  render(`
  <header class="page-h"><p class="eyebrow">${t("qcm")}</p><h1>${t("qcmT")}</h1><p class="lead">${t("qcmP")}</p></header>
  <section class="panel setup">
    <div class="field"><p class="lbl">${t("chooseCh")}</p>
      <div class="chips">
        <button class="chip ${sel.ch.length === CH.length ? "on" : ""}" data-all>${t("allCh")}</button>
        ${CH.map(c => `<button class="chip ${sel.ch.includes(c.id) ? "on" : ""}" data-ch="${c.id}" style="--cc:${c.col}" title="${esc(L(c).t)}"><i class="dot"></i>${t("chapter")} ${c.n}<small>${esc(shortT(c))}</small></button>`).join("")}
      </div></div>
    <div class="field"><p class="lbl">${t("modeT")}</p>
      <div class="seg wide">${["all", "new", "err", "td"].map(m => `<button data-mode="${m}" aria-pressed="${sel.mode === m}">${t("m_" + m)}<small>${poolFor(Object.assign({}, sel, { mode: m })).length}</small></button>`).join("")}</div></div>
    <div class="field"><p class="lbl">${t("countT")}</p>
      <div class="seg">${counts.map(n => `<button data-n="${n}" aria-pressed="${sel.n === n}">${n || t("all")}</button>`).join("")}</div></div>
    <div class="setup-foot"><span class="muted">${pool.length} ${t("avail")}</span>
      <button class="btn primary lg" data-start ${pool.length ? "" : "disabled"}>${t("start")} ${ic("arrow")}</button></div>
  </section>`);
  $$("[data-ch]").forEach(bt => bt.onclick = () => { const id = bt.dataset.ch; if (sel.ch.length === CH.length) sel.ch = [id]; else sel.ch = sel.ch.includes(id) ? sel.ch.filter(x => x !== id) : sel.ch.concat(id); if (!sel.ch.length) sel.ch = CH.map(c => c.id); save(); rerender(); });
  $("[data-all]").onclick = () => { sel.ch = CH.map(c => c.id); save(); rerender(); };
  $$("[data-mode]").forEach(bt => bt.onclick = () => { sel.mode = bt.dataset.mode; save(); rerender(); });
  $$("[data-n]").forEach(bt => bt.onclick = () => { sel.n = +bt.dataset.n; save(); rerender(); });
  $("[data-start]").onclick = startRun;
}
function shortT(c) { const s = L(c).t; return s.length > 26 ? s.slice(0, 24) + "…" : s; }
function startRun() {
  const sel = S.sel || defaultSel();
  let pool = shuffle(poolFor(sel));
  if (sel.n) pool = pool.slice(0, sel.n);
  if (!pool.length) { render(`<div class="panel empty"><p>${t("none")}</p><a class="btn" href="#/qcm">${t("back")}</a></div>`); return; }
  RUN = { list: pool, i: 0, picked: [], done: false, res: [] };
  save();
  if (location.hash !== "#/qcm/run") location.hash = "#/qcm/run"; else renderRun();
}
const isMulti = q => Array.isArray(q.a);
const goodSet = q => (Array.isArray(q.a) ? q.a : [q.a]);
function qBlock(q) { const d = q[S.lang] || q.fr; return d; }
function frOrig(q) { return S.lang === "ru" && S.showFr ? `<p class="fr-orig">${esc(q.fr[0])}</p>` : ""; }
function renderRun() {
  if (!RUN) { location.hash = "#/qcm"; return; }
  if (RUN.i >= RUN.list.length) return renderRunEnd();
  const q = RUN.list[RUN.i], d = qBlock(q), c = chById(q.c), multi = isMulti(q), good = goodSet(q);
  const answered = RUN.done;
  const opts = d[1].map((o, i) => {
    let cls = "";
    if (answered) { if (good.includes(i)) cls = "good"; else if (RUN.picked.includes(i)) cls = "bad"; }
    else if (RUN.picked.includes(i)) cls = "sel";
    return `<button class="opt ${cls}" data-o="${i}" ${answered ? "disabled" : ""}><span class="k">${multi ? `<i class="box"></i>` : String.fromCharCode(65 + i)}</span><span class="ot">${esc(o)}${S.lang === "ru" && S.showFr && answered ? `<small class="fr-o">${esc(q.fr[1][i] || "")}</small>` : ""}</span></button>`;
  }).join("");
  const ok = answered && RUN.res[RUN.res.length - 1].ok;
  render(`
  <div class="run" style="--cc:${c.col}">
    <div class="run-top"><a class="back" href="#/qcm">✕ ${t("quit")}</a><span class="muted">${t("qOf")} ${RUN.i + 1} ${t("of")} ${RUN.list.length}</span><span class="pill">${RUN.res.filter(r => r.ok).length} ✓</span></div>
    <div class="bar run-bar"><i style="width:${100 * RUN.i / RUN.list.length}%"></i></div>
    <article class="qcard">
      <p class="q-meta"><span class="tag" style="--cc:${c.col}">${t("chapter")} ${c.n}</span>${q.td ? `<span class="tag td">${t("tdTag")}</span>` : ""}<span class="muted">${multi ? t("multi") : t("single")}</span></p>
      <h2 class="q-t">${esc(d[0])}</h2>${frOrig(q)}
      <div class="opts">${opts}</div>
      ${answered ? `<div class="fb ${ok ? "ok" : "bad"}"><b>${ok ? ic("check") + t("correct") : ic("x") + t("wrong")}</b><p>${esc(d[2])}</p></div>` : ""}
      <div class="q-act">
        ${!answered && multi ? `<button class="btn primary" data-val ${RUN.picked.length ? "" : "disabled"}>${t("validate")}</button>` : ""}
        ${answered ? `<button class="btn primary" data-next>${RUN.i + 1 < RUN.list.length ? t("next") : t("finish")} ${ic("arrow")}</button>` : ""}
      </div>
    </article>
    ${S.lang === "ru" ? `<label class="tgl"><input type="checkbox" ${S.showFr ? "checked" : ""} data-showfr> ${t("showFr")}</label>` : ""}
  </div>`);
  $$("[data-o]").forEach(b => b.onclick = () => pick(+b.dataset.o));
  const v = $("[data-val]"); if (v) v.onclick = validate;
  const n = $("[data-next]"); if (n) { n.onclick = nextQ; n.focus({ preventScroll: true }); }
  const sf = $("[data-showfr]"); if (sf) sf.onchange = () => { S.showFr = sf.checked; save(); rerender(); };
  setKeys(e => {
    if (!RUN) return;
    const k = e.key;
    if (!RUN.done && /^[1-6a-fA-F]$/.test(k)) { const i = /\d/.test(k) ? +k - 1 : k.toLowerCase().charCodeAt(0) - 97; if (i < d[1].length) pick(i); }
    else if (k === "Enter") { if (RUN.done) nextQ(); else if (isMulti(q) && RUN.picked.length) validate(); }
  });
}
function pick(i) {
  const q = RUN.list[RUN.i];
  if (RUN.done) return;
  if (isMulti(q)) { RUN.picked = RUN.picked.includes(i) ? RUN.picked.filter(x => x !== i) : RUN.picked.concat(i); renderRun(); }
  else { RUN.picked = [i]; validate(); }
}
function validate() {
  const q = RUN.list[RUN.i], good = goodSet(q);
  const ok = RUN.picked.length === good.length && good.every(g => RUN.picked.includes(g));
  RUN.done = true; RUN.res.push({ q, ok, picked: RUN.picked.slice() });
  const r = S.q[q.id] || { n: 0, k: 0 }; r.n++; if (ok) r.k++; r.l = ok ? 1 : 0; r.t = Date.now(); S.q[q.id] = r; save();
  renderRun();
}
function nextQ() { RUN.i++; RUN.picked = []; RUN.done = false; renderRun(); window.scrollTo(0, 0); }
function renderRunEnd() {
  const ok = RUN.res.filter(r => r.ok).length, n = RUN.res.length, errs = RUN.res.filter(r => !r.ok);
  render(`
  <section class="result panel">
    <p class="eyebrow">${t("result")}</p>
    <div class="big-score">${ok}<small>/${n}</small></div>
    <div class="bar"><i style="width:${n ? 100 * ok / n : 0}%"></i></div>
    <div class="cta center"><button class="btn primary" data-again>${t("again")}</button>${errs.length ? `<button class="btn" data-err>${t("retryErr")} (${errs.length})</button>` : ""}<a class="btn ghost" href="#/qcm">${t("back")}</a></div>
  </section>
  ${errs.length ? `<h2 class="sec-h">${t("review")}</h2><section class="review">${errs.map(r => reviewItem(r.q, r.picked)).join("")}</section>` : ""}`);
  $("[data-again]").onclick = startRun;
  const e = $("[data-err]"); if (e) e.onclick = () => { RUN = { list: shuffle(errs.map(r => r.q)), i: 0, picked: [], done: false, res: [] }; renderRun(); window.scrollTo(0, 0); };
}
function reviewItem(q, picked) {
  const d = qBlock(q), good = goodSet(q), c = chById(q.c);
  return `<article class="rv" style="--cc:${c.col}"><p class="q-meta"><span class="tag" style="--cc:${c.col}">${t("chapter")} ${c.n}</span>${q.td ? `<span class="tag td">TD</span>` : ""}</p>
  <h3>${esc(d[0])}</h3>${frOrig(q)}
  <ul class="rv-o">${d[1].map((o, i) => `<li class="${good.includes(i) ? "good" : (picked || []).includes(i) ? "bad" : ""}">${good.includes(i) ? ic("check") : (picked || []).includes(i) ? ic("x") : '<i class="sp"></i>'}${esc(o)}</li>`).join("")}</ul>
  <p class="rv-e">${esc(d[2])}</p></article>`;
}

/* ============ OPEN QUESTIONS ============ */
let openFilter = { ch: "all", rev: false };
function viewOpen(cid) {
  if (cid && chById(cid)) openFilter.ch = cid;
  let list = OPEN.filter(o => openFilter.ch === "all" || o.c === openFilter.ch);
  if (openFilter.rev) list = list.filter(o => !(S.o[o.id] && S.o[o.id].s === 1));
  render(`
  <header class="page-h"><p class="eyebrow">${t("questions")}</p><h1>${t("openT")}</h1><p class="lead">${t("openP")}</p></header>
  <div class="filters">
    <div class="chips">
      <button class="chip ${openFilter.ch === "all" ? "on" : ""}" data-f="all">${t("allCh")}</button>
      ${CH.map(c => `<button class="chip ${openFilter.ch === c.id ? "on" : ""}" data-f="${c.id}" style="--cc:${c.col}"><i class="dot"></i>${c.n}</button>`).join("")}
    </div>
    <label class="tgl"><input type="checkbox" data-rev ${openFilter.rev ? "checked" : ""}> ${t("onlyReview")}</label>
  </div>
  <section class="open-list">${list.map(o => openCard(o)).join("") || `<p class="muted">${t("none")}</p>`}</section>`);
  $$("[data-f]").forEach(b => b.onclick = () => { openFilter.ch = b.dataset.f; location.hash = openFilter.ch === "all" ? "#/questions" : "#/questions/" + openFilter.ch; if (routeParts()[1] === openFilter.ch || openFilter.ch === "all") rerender(); });
  $("[data-rev]").onchange = e => { openFilter.rev = e.target.checked; rerender(); };
  bindOpen();
}
function openCard(o) {
  const d = o[S.lang] || o.fr, c = chById(o.c), st = S.o[o.id] || {};
  return `<article class="ocard ${st.s === 1 ? "known" : st.s === 0 ? "rev" : ""}" data-oid="${o.id}" style="--cc:${c.col}">
    <p class="q-meta"><span class="tag" style="--cc:${c.col}">${t("chapter")} ${c.n}</span>${o.td ? `<span class="tag td">TD</span>` : ""}${st.s === 1 ? `<span class="pill ok">${t("knew")}</span>` : st.s === 0 ? `<span class="pill bad">${t("toReview")}</span>` : ""}</p>
    <h3>${esc(d[0])}</h3>${S.lang === "ru" && S.showFr ? `<p class="fr-orig">${esc(o.fr[0])}</p>` : ""}
    <textarea placeholder="${t("yourAns")}" data-txt rows="3">${esc(st.txt || "")}</textarea>
    <div class="q-act"><button class="btn sm" data-show>${t("show")}</button></div>
    <div class="answer" hidden>
      <p class="lbl">${t("model")}</p><div class="model">${d[1]}</div>
      ${S.lang === "ru" && S.showFr ? `<details class="fr-model"><summary>FR</summary><div class="model">${o.fr[1]}</div></details>` : ""}
      <p class="lbl">${t("keyPts")}</p><ul class="keys">${d[2].map(k => `<li>${esc(k)}</li>`).join("")}</ul>
      <div class="q-act"><button class="btn sm ok" data-s="1">${ic("check")} ${t("knew")}</button><button class="btn sm bad" data-s="0">${t("toReview")}</button></div>
    </div></article>`;
}
function bindOpen(root = document) {
  $$("[data-oid]", root).forEach(card => {
    const id = card.dataset.oid;
    const ta = $("[data-txt]", card);
    if (ta) ta.oninput = () => { S.o[id] = Object.assign(S.o[id] || {}, { txt: ta.value }); save(); };
    const sh = $("[data-show]", card), ans = $(".answer", card);
    if (sh) sh.onclick = () => { ans.hidden = !ans.hidden; sh.textContent = ans.hidden ? t("show") : t("hide"); };
    $$("[data-s]", card).forEach(b => b.onclick = () => {
      S.o[id] = Object.assign(S.o[id] || {}, { s: +b.dataset.s }); save();
      card.classList.toggle("known", b.dataset.s === "1"); card.classList.toggle("rev", b.dataset.s === "0");
      const meta = $(".q-meta", card); $$(".pill", meta).forEach(p => p.remove());
      meta.insertAdjacentHTML("beforeend", b.dataset.s === "1" ? `<span class="pill ok">${t("knew")}</span>` : `<span class="pill bad">${t("toReview")}</span>`);
    });
  });
}

/* ============ GAMES ============ */
function chSelect(cur, attr = "data-gch") {
  return `<div class="chips">${[["all", t("allCh")]].concat(CH.map(c => [c.id, c.n])).map(([id, lab]) => { const c = chById(id); return `<button class="chip ${cur === id ? "on" : ""}" ${attr}="${id}" ${c ? `style="--cc:${c.col}"` : ""}>${c ? '<i class="dot"></i>' : ""}${lab}</button>`; }).join("")}</div>`;
}
function viewJeux(g, arg) {
  if (g === "cartes") return gameCards(arg);
  if (g === "eclair") return gameFlash(arg);
  if (g === "paires") return gamePairs(arg);
  if (g === "classer") return gameSort(arg);
  const games = [["cartes", "cards", "g_cards", CARDS.length], ["eclair", "bolt", "g_flash", VF.length], ["paires", "link", "g_pairs", PAIRS.length], ["classer", "sort", "g_sort", SORTS.length]];
  render(`<header class="page-h"><p class="eyebrow">${t("jeux")}</p><h1>${t("jeuxT")}</h1><p class="lead">${t("jeuxP")}</p></header>
  <section class="game-grid">${games.map(([k, i, n, cnt], j) => `<a class="game" href="#/jeux/${k}" style="--i:${j}"><span class="g-ic">${ic(i)}</span><span class="g-t">${t(n)}</span><span class="g-d">${t(n + "D")}</span><span class="g-f">${cnt} · ${t("best")}: ${S.best[k] != null ? S.best[k] : "–"}</span></a>`).join("")}</section>`);
}
/* --- cards --- */
let CD = null;
function gameCards(cid) {
  cid = cid === "all" ? "all" : (cid && chById(cid) ? cid : (CD && CD.cid) || "all");
  if (!CD || CD.cid !== cid || CD.fresh) {
    let deck = CARDS.filter(k => cid === "all" || k.c === cid);
    if (CD && CD.onlyRev) deck = deck.filter(k => S.k[k.id] !== 1);
    CD = { cid, deck: shuffle(deck), i: 0, flip: false, onlyRev: CD ? CD.onlyRev : false, fresh: false };
  }
  const k = CD.deck[CD.i], known = CARDS.filter(x => (cid === "all" || x.c === cid) && S.k[x.id] === 1).length, tot = CARDS.filter(x => cid === "all" || x.c === cid).length;
  const head = `<header class="page-h"><a class="back" href="#/jeux">← ${t("jeux")}</a><h1>${t("g_cards")}</h1></header>
  <div class="filters">${chSelect(cid)}<label class="tgl"><input type="checkbox" data-onlyrev ${CD.onlyRev ? "checked" : ""}> ${t("onlyReview")}</label></div>`;
  if (!k) {
    render(head + `<section class="panel result"><p class="eyebrow">${t("deckDone")}</p><div class="big-score">${known}<small>/${tot}</small></div><p class="muted">${t("known")}</p><div class="cta center"><button class="btn primary" data-restart>${t("again")}</button></div></section>`);
  } else {
    const d = k[S.lang] || k.fr, c = chById(k.c);
    render(head + `<p class="muted center">${CD.i + 1} / ${CD.deck.length} · ${known}/${tot} ${t("known")}</p>
    <div class="flip-wrap"><button class="flip ${CD.flip ? "on" : ""}" data-flip style="--cc:${c.col}" aria-label="${t("flip")}">
      <span class="face front"><span class="tag" style="--cc:${c.col}">${t("chapter")} ${c.n}</span><b>${esc(d[0])}</b>${S.lang === "ru" && S.showFr ? `<small class="fr-orig">${esc(k.fr[0])}</small>` : ""}<em>${t("flip")}</em></span>
      <span class="face back"><b class="bt">${esc(d[0])}</b><span>${esc(d[1])}</span></span>
    </button></div>
    <div class="cta center"><button class="btn bad" data-kn="0">${t("toReview")}</button><button class="btn ok" data-kn="1">${ic("check")} ${t("knew")}</button></div>`);
    $("[data-flip]").onclick = () => { CD.flip = !CD.flip; $("[data-flip]").classList.toggle("on", CD.flip); };
    $$("[data-kn]").forEach(b => b.onclick = () => { S.k[k.id] = +b.dataset.kn; save(); CD.i++; CD.flip = false; const kn = CARDS.filter(x => S.k[x.id] === 1).length; S.best.cartes = kn; gameCards(cid); });
    setKeys(e => { if (e.key === " ") { e.preventDefault(); $("[data-flip]").click(); } if (e.key === "ArrowRight") $("[data-kn='1']").click(); if (e.key === "ArrowLeft") $("[data-kn='0']").click(); });
  }
  $$("[data-gch]").forEach(b => b.onclick = () => { CD.fresh = true; location.hash = "#/jeux/cartes/" + b.dataset.gch; if (routeParts()[2] === b.dataset.gch) gameCards(b.dataset.gch); });
  $("[data-onlyrev]").onchange = e => { CD.onlyRev = e.target.checked; CD.fresh = true; gameCards(cid); };
  const r = $("[data-restart]"); if (r) r.onclick = () => { CD.fresh = true; gameCards(cid); };
}
/* --- flash true/false --- */
let FL = null;
function gameFlash(cid) {
  cid = cid && chById(cid) ? cid : "all";
  const pool = VF.filter(v => cid === "all" || v.c === cid);
  render(`<header class="page-h"><a class="back" href="#/jeux">← ${t("jeux")}</a><h1>${t("g_flash")}</h1><p class="lead">${t("g_flashD")}</p></header>
  <div class="filters">${chSelect(cid)}</div>
  <section class="panel center"><p class="muted">${pool.length} · ${t("best")}: ${S.best.eclair != null ? S.best.eclair : "–"}</p><button class="btn primary lg" data-go ${pool.length ? "" : "disabled"}>${t("play")} ${ic("bolt")}</button><p class="muted small">${t("keyHint")}</p></section>`);
  $$("[data-gch]").forEach(b => b.onclick = () => { location.hash = "#/jeux/eclair/" + b.dataset.gch; });
  $("[data-go]").onclick = () => { FL = { list: shuffle(pool), i: 0, score: 0, end: Date.now() + 60000, miss: [], lock: false }; flashStep(); timers.push(setInterval(flashTick, 200)); };
}
function flashTick() {
  if (!FL) return; const left = Math.max(0, FL.end - Date.now()); const el = $("#fl-t"); if (el) el.textContent = Math.ceil(left / 1000) + " s";
  const b = $("#fl-bar"); if (b) b.style.width = (100 * left / 60000) + "%";
  if (left <= 0) flashEnd();
}
function flashStep() {
  if (!FL) return;
  if (FL.i >= FL.list.length) { FL.list = FL.list.concat(shuffle(FL.list)); }
  const v = FL.list[FL.i], c = chById(v.c);
  render(`<div class="flash" style="--cc:${c.col}"><div class="run-top"><a class="back" href="#/jeux">✕</a><b id="fl-t">60 s</b><span class="pill">${t("score")} ${FL.score}</span></div>
  <div class="bar"><i id="fl-bar" style="width:${100 * Math.max(0, FL.end - Date.now()) / 60000}%"></i></div>
  <div class="fl-card" id="fl-card"><span class="tag" style="--cc:${c.col}">${t("chapter")} ${c.n}</span><p>${esc(S.lang === "ru" ? v.ru : v.fr)}</p>${S.lang === "ru" && S.showFr ? `<small class="fr-orig">${esc(v.fr)}</small>` : ""}</div>
  <div class="fl-btns"><button class="btn bad lg" data-a="0">${t("faux")}</button><button class="btn ok lg" data-a="1">${t("vrai")}</button></div></div>`);
  flashTick();
  $$("[data-a]").forEach(b => b.onclick = () => flashAns(b.dataset.a === "1"));
  setKeys(e => { if (e.key === "ArrowRight" || e.key.toLowerCase() === "v") flashAns(true); if (e.key === "ArrowLeft" || e.key.toLowerCase() === "f") flashAns(false); });
}
function flashAns(a) {
  if (!FL || FL.lock) return; const v = FL.list[FL.i]; const ok = a === v.ok;
  if (ok) FL.score++; else FL.miss.push(v);
  const card = $("#fl-card"); FL.lock = true;
  if (card) card.classList.add(ok ? "ok" : "bad");
  setTimeout(() => { if (!FL || routeParts()[1] !== "eclair") return; FL.lock = false; FL.i++; if (Date.now() < FL.end) flashStep(); }, ok ? 260 : 700);
}
function flashEnd() {
  if (!FL) return; clearTimers(); const sc = FL.score, miss = FL.miss; FL = null;
  const rec = S.best.eclair == null || sc > S.best.eclair; if (rec) { S.best.eclair = sc; save(); }
  render(`<section class="panel result"><p class="eyebrow">${t("g_flash")}</p><div class="big-score">${sc}</div><p class="muted">${t("best")}: ${S.best.eclair}${rec && sc ? " ★" : ""}</p><div class="cta center"><button class="btn primary" data-re>${t("again")}</button><a class="btn ghost" href="#/jeux">${t("jeux")}</a></div></section>
  ${miss.length ? `<h2 class="sec-h">${t("review")}</h2><section class="review">${miss.map(v => `<article class="rv"><h3>${esc(S.lang === "ru" ? v.ru : v.fr)}</h3><p class="rv-e"><b>${v.ok ? t("vrai") : t("faux")}</b></p></article>`).join("")}</section>` : ""}`);
  $("[data-re]").onclick = () => gameFlash(routeParts()[2]);
  setKeys(null);
}
/* --- pairs --- */
let PR = null;
function gamePairs(id) {
  const set = PAIRS.find(p => p.id === id);
  if (!set) {
    render(`<header class="page-h"><a class="back" href="#/jeux">← ${t("jeux")}</a><h1>${t("g_pairs")}</h1><p class="lead">${t("choose")}</p></header>
    <section class="set-list">${PAIRS.map(p => { const c = chById(p.c); return `<a class="set" href="#/jeux/paires/${p.id}" style="--cc:${c.col}"><span class="tag" style="--cc:${c.col}">${t("chapter")} ${c.n}</span><b>${esc(L(p))}</b><span class="muted">${p.items.length} · ${S.best["p_" + p.id] != null ? t("best") + ": " + S.best["p_" + p.id] + " " + t("errors").toLowerCase() : ""}</span></a>`; }).join("")}</section>`);
    return;
  }
  const ru = S.lang === "ru";
  const items = set.items.map((it, i) => ({ i, a: ru ? it[2] : it[0], b: ru ? it[3] : it[1] }));
  PR = { set, left: shuffle(items), right: shuffle(items), selL: null, done: [], err: 0, t0: Date.now() };
  drawPairs();
}
function drawPairs() {
  const c = chById(PR.set.c);
  const fin = PR.done.length === PR.left.length;
  render(`<header class="page-h"><a class="back" href="#/jeux/paires">← ${t("g_pairs")}</a><h1>${esc(L(PR.set))}</h1><p class="muted">${t("errors")}: ${PR.err}</p></header>
  ${fin ? `<section class="panel result"><div class="big-score">${PR.err}<small> ${t("errors").toLowerCase()}</small></div><p class="muted">${t("time")}: ${Math.round((Date.now() - PR.t0) / 1000)} s</p><div class="cta center"><button class="btn primary" data-re>${t("again")}</button><a class="btn ghost" href="#/jeux/paires">${t("back")}</a></div></section>` : ""}
  <section class="pairs" style="--cc:${c.col}">
    <div class="pcol">${PR.left.map(x => `<button class="pi ${PR.done.includes(x.i) ? "done" : ""} ${PR.selL === x.i ? "sel" : ""}" data-l="${x.i}" ${PR.done.includes(x.i) ? "disabled" : ""}>${esc(x.a)}</button>`).join("")}</div>
    <div class="pcol">${PR.right.map(x => `<button class="pi def ${PR.done.includes(x.i) ? "done" : ""}" data-r="${x.i}" ${PR.done.includes(x.i) ? "disabled" : ""}>${esc(x.b)}</button>`).join("")}</div>
  </section>`);
  $$("[data-l]").forEach(b => b.onclick = () => { PR.selL = +b.dataset.l; drawPairs(); });
  $$("[data-r]").forEach(b => b.onclick = () => {
    if (PR.selL === null) { b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400); return; }
    if (+b.dataset.r === PR.selL) { PR.done.push(PR.selL); PR.selL = null; if (PR.done.length === PR.left.length) { const k = "p_" + PR.set.id; if (S.best[k] == null || PR.err < S.best[k]) S.best[k] = PR.err; S.best.paires = Object.keys(S.best).filter(x => x.startsWith("p_")).length; save(); } drawPairs(); }
    else { PR.err++; b.classList.add("shake", "wrongp"); setTimeout(() => { drawPairs(); }, 380); }
  });
  const re = $("[data-re]"); if (re) re.onclick = () => gamePairs(PR.set.id);
}
/* --- sort --- */
let SR = null;
function gameSort(id) {
  const set = SORTS.find(p => p.id === id);
  if (!set) {
    render(`<header class="page-h"><a class="back" href="#/jeux">← ${t("jeux")}</a><h1>${t("g_sort")}</h1><p class="lead">${t("choose")}</p></header>
    <section class="set-list">${SORTS.map(p => { const c = chById(p.c); return `<a class="set" href="#/jeux/classer/${p.id}" style="--cc:${c.col}"><span class="tag" style="--cc:${c.col}">${t("chapter")} ${c.n}</span><b>${esc(L(p))}</b><span class="muted">${p.items.length} · ${(p.bins[S.lang] || p.bins.fr).join(" / ")}</span></a>`; }).join("")}</section>`);
    return;
  }
  SR = { set, list: shuffle(set.items), i: 0, ok: 0, miss: [], last: null };
  drawSort();
}
function drawSort() {
  const set = SR.set, c = chById(set.c), bins = set.bins[S.lang] || set.bins.fr, ru = S.lang === "ru";
  if (SR.i >= SR.list.length) {
    const k = "s_" + set.id; if (S.best[k] == null || SR.ok > S.best[k]) S.best[k] = SR.ok; S.best.classer = Object.keys(S.best).filter(x => x.startsWith("s_")).length; save();
    render(`<header class="page-h"><a class="back" href="#/jeux/classer">← ${t("g_sort")}</a><h1>${esc(L(set))}</h1></header>
    <section class="panel result"><div class="big-score">${SR.ok}<small>/${SR.list.length}</small></div><div class="cta center"><button class="btn primary" data-re>${t("again")}</button><a class="btn ghost" href="#/jeux/classer">${t("back")}</a></div></section>
    ${SR.miss.length ? `<h2 class="sec-h">${t("review")}</h2><section class="review">${SR.miss.map(m => `<article class="rv"><h3>${esc(ru ? m[1] : m[0])}</h3><p class="rv-e">→ <b>${esc(bins[m[2]])}</b></p></article>`).join("")}</section>` : ""}`);
    $("[data-re]").onclick = () => gameSort(set.id); return;
  }
  const it = SR.list[SR.i];
  render(`<header class="page-h"><a class="back" href="#/jeux/classer">← ${t("g_sort")}</a><h1>${esc(L(set))}</h1><p class="muted">${SR.i + 1} / ${SR.list.length} · ${SR.ok} ✓</p></header>
  <div class="sort" style="--cc:${c.col}">
    <div class="sort-item" id="sort-item">${esc(ru ? it[1] : it[0])}${ru && S.showFr ? `<small class="fr-orig">${esc(it[0])}</small>` : ""}</div>
    ${SR.last ? `<p class="sort-fb ${SR.last.ok ? "ok" : "bad"}">${SR.last.ok ? "✓" : "✕ " + esc(ru ? SR.last.it[1] : SR.last.it[0]) + " → " + esc(bins[SR.last.it[2]])}</p>` : ""}
    <div class="bins">${bins.map((b, i) => `<button class="bin" data-b="${i}">${esc(b)}</button>`).join("")}</div>
  </div>`);
  $$("[data-b]").forEach(b => b.onclick = () => { const ok = +b.dataset.b === it[2]; if (ok) SR.ok++; else SR.miss.push(it); SR.last = { ok, it }; SR.i++; drawSort(); });
  setKeys(e => { const n = +e.key; if (n >= 1 && n <= bins.length) $(`[data-b="${n - 1}"]`).click(); });
}

/* ============ EXAM ============ */
const FORMATS = { std: { n: 30, o: 5, min: 60 }, short: { n: 15, o: 2, min: 25 } };
function buildExam(fk) {
  const f = FORMATS[fk];
  const by = {}; CH.forEach(c => by[c.id] = shuffle(QS.filter(q => q.c === c.id)));
  const qs = []; let k = 0;
  while (qs.length < f.n && k < 500) { CH.forEach(c => { if (qs.length < f.n && by[c.id].length) qs.push(by[c.id].pop().id); }); k++; }
  const chs = shuffle(CH.map(c => c.id)); const os = [];
  for (const cid of chs) { if (os.length >= f.o) break; const cand = shuffle(OPEN.filter(o => o.c === cid)); if (cand.length) os.push(cand[0].id); }
  return { f: fk, start: Date.now(), end: Date.now() + f.min * 60000, qs: shuffle(qs), os, ans: {}, txt: {}, done: false, chk: {}, savedNote: false };
}
const qById = id => QS.find(q => q.id === id), oById = id => OPEN.find(o => o.id === id);
function viewExam() {
  const E = S.cur;
  if (E && !E.done) return renderExam();
  if (E && E.done) return renderExamCorr();
  render(`<header class="page-h"><p class="eyebrow">${t("examen")}</p><h1>${t("examT")}</h1><p class="lead">${t("examP")}</p></header>
  <section class="fmt-grid">
    <button class="fmt" data-f="std"><span class="g-ic">${ic("examen")}</span><b>${t("f_std")}</b><span>${t("f_stdD")}</span></button>
    <button class="fmt" data-f="short"><span class="g-ic">${ic("bolt")}</span><b>${t("f_short")}</b><span>${t("f_shortD")}</span></button>
  </section>
  ${S.lang === "ru" ? `<p class="note-tip">${t("examLang")} <button class="link" data-tofr>FR</button></p>` : ""}
  <h2 class="sec-h">${t("history")}</h2>
  ${histHTML()}`);
  $$("[data-f]").forEach(b => b.onclick = () => { S.cur = buildExam(b.dataset.f); saveNow(); renderExam(); window.scrollTo(0, 0); });
  const tf = $("[data-tofr]"); if (tf) tf.onclick = () => { S.lang = "fr"; save(); rerender(); };
}
function histHTML() {
  if (!S.ex.length) return `<p class="muted">${t("noHist")}</p>`;
  return `<section class="hist">${S.ex.slice().reverse().map(e => `<div class="hrow"><span>${new Date(e.d).toLocaleString(S.lang === "ru" ? "ru-RU" : "fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span><span class="muted">${e.f === "short" ? t("f_short") : t("f_std")} · QCM ${e.qok}/${e.qn}</span><b class="${e.note >= 10 ? "okc" : "badc"}">${fmtNote(e.note)}/20</b></div>`).join("")}</section>`;
}
function examLeft() { return S.cur ? S.cur.end - Date.now() : 0; }
function fmtT(ms) { ms = Math.max(0, ms); const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60; return `${m}:${String(s).padStart(2, "0")}`; }
function renderExam() {
  const E = S.cur;
  const nAns = E.qs.filter(id => (E.ans[id] || []).length).length + E.os.filter(id => (E.txt[id] || "").trim()).length;
  render(`<div class="exam">
  <div class="exam-bar"><b id="ex-t">${fmtT(examLeft())}</b><span class="muted" id="ex-n">${nAns}/${E.qs.length + E.os.length} ${t("answered")}</span><button class="btn sm primary" data-submit>${t("submit")}</button></div>
  <h2 class="part-h">${t("partA")}</h2>
  ${E.qs.map((id, n) => { const q = qById(id); if (!q) return ""; const d = qBlock(q), multi = isMulti(q), pk = E.ans[id] || []; return `
  <article class="eq" data-q="${id}"><p class="q-meta"><span class="qn">${n + 1}</span><span class="muted">${multi ? t("multi") : t("single")}</span></p>
    <h3>${esc(d[0])}</h3>${frOrig(q)}
    <div class="opts">${d[1].map((o, i) => `<button class="opt ${pk.includes(i) ? "sel" : ""}" data-i="${i}"><span class="k">${multi ? `<i class="box"></i>` : String.fromCharCode(65 + i)}</span><span class="ot">${esc(o)}</span></button>`).join("")}</div></article>`; }).join("")}
  <h2 class="part-h">${t("partB")}</h2>
  ${E.os.map((id, n) => { const o = oById(id); if (!o) return ""; const d = o[S.lang] || o.fr; return `
  <article class="eq" data-o="${id}"><p class="q-meta"><span class="qn">${n + 1}</span></p><h3>${esc(d[0])}</h3>${S.lang === "ru" && S.showFr ? `<p class="fr-orig">${esc(o.fr[0])}</p>` : ""}
  <textarea rows="6" placeholder="${t("yourAns")}" data-t>${esc(E.txt[id] || "")}</textarea></article>`; }).join("")}
  <div class="cta center"><button class="btn primary lg" data-submit>${t("submit")}</button><button class="btn ghost" data-abandon>${t("abandon")}</button></div>
  </div>`);
  $$("[data-q]").forEach(card => { const id = card.dataset.q, q = qById(id); $$("[data-i]", card).forEach(b => b.onclick = () => {
    const i = +b.dataset.i; let pk = E.ans[id] || [];
    if (isMulti(q)) pk = pk.includes(i) ? pk.filter(x => x !== i) : pk.concat(i); else pk = pk.includes(i) ? [] : [i];
    E.ans[id] = pk; save(); $$("[data-i]", card).forEach(x => x.classList.toggle("sel", pk.includes(+x.dataset.i))); updN();
  }); });
  $$("[data-o]").forEach(card => { const ta = $("[data-t]", card); ta.oninput = () => { E.txt[card.dataset.o] = ta.value; save(); updN(); }; });
  function updN() { const n = E.qs.filter(id => (E.ans[id] || []).length).length + E.os.filter(id => (E.txt[id] || "").trim()).length; const el = $("#ex-n"); if (el) el.textContent = `${n}/${E.qs.length + E.os.length} ${t("answered")}`; }
  $$("[data-submit]").forEach(b => b.onclick = () => { if (b.dataset.armed) return submitExam(); $$("[data-submit]").forEach(x => { x.dataset.armed = 1; x.textContent = t("submitC"); }); });
  $("[data-abandon]").onclick = e => { const b = e.currentTarget; if (b.dataset.armed) { S.cur = null; saveNow(); rerender(); return; } b.dataset.armed = 1; b.textContent = t("abandon") + " ?"; };
  timers.push(setInterval(() => { const el = $("#ex-t"); const left = examLeft(); if (el) { el.textContent = fmtT(left); el.classList.toggle("low", left < 5 * 60000); } if (left <= 0) { toast(t("timeUp")); submitExam(); } }, 500));
}
function submitExam() { const E = S.cur; if (!E) return; clearTimers(); E.done = true; E.dEnd = Date.now(); saveNow(); renderExamCorr(); window.scrollTo(0, 0); }
function examScore(E) {
  const qn = E.qs.length, qok = E.qs.filter(id => { const q = qById(id); if (!q) return false; const pk = E.ans[id] || [], g = goodSet(q); return pk.length === g.length && g.every(x => pk.includes(x)); }).length;
  let op = 0; E.os.forEach(id => { const o = oById(id); if (!o) return; const n = o.fr[2].length, c = (E.chk[id] || []).filter(Boolean).length; op += n ? c / n : 0; });
  const qPts = qn ? 12 * qok / qn : 0, oPts = E.os.length ? 8 * op / E.os.length : 0;
  return { qn, qok, qPts, oPts, note: Math.round((qPts + oPts) * 2) / 2 };
}
function renderExamCorr() {
  const E = S.cur, sc = examScore(E);
  render(`<section class="panel result">
    <p class="eyebrow">${t("correction")}</p>
    <div class="big-score" id="ex-note">${fmtNote(sc.note)}<small>/20</small></div>
    <p class="muted" id="ex-det">QCM ${sc.qok}/${sc.qn} → ${sc.qPts.toFixed(1)}/12 · ${t("questions")} ${sc.oPts.toFixed(1)}/8</p>
    <div class="cta center">${E.savedNote ? `<span class="pill ok">${t("saved")}</span>` : `<button class="btn primary" data-savenote>${t("saveNote")}</button>`}<button class="btn" data-new>${t("examen")} +</button></div>
  </section>
  <h2 class="part-h">${t("partB")}</h2>
  ${E.os.map(id => { const o = oById(id); if (!o) return ""; const d = o[S.lang] || o.fr, ch = E.chk[id] || []; return `
  <article class="eq corr" data-o="${id}"><h3>${esc(d[0])}</h3>
    <div class="mine"><p class="lbl">${t("yourAns")}</p><p>${esc(E.txt[id] || "—").replace(/\n/g, "<br>")}</p></div>
    <p class="lbl">${t("model")}</p><div class="model">${d[1]}</div>
    <p class="lbl">${t("selfGrade")}</p>
    <ul class="checks">${d[2].map((k, i) => `<li><label><input type="checkbox" data-k="${i}" ${ch[i] ? "checked" : ""}> ${esc(k)}</label></li>`).join("")}</ul>
  </article>`; }).join("")}
  <h2 class="part-h">${t("partA")}</h2>
  <section class="review">${E.qs.map(id => { const q = qById(id); return q ? reviewItem(q, E.ans[id] || []) : ""; }).join("")}</section>`);
  $$("[data-o]").forEach(card => $$("[data-k]", card).forEach(cb => cb.onchange = () => {
    const id = card.dataset.o; const arr = E.chk[id] || []; arr[+cb.dataset.k] = cb.checked; E.chk[id] = arr; save();
    const s2 = examScore(E); $("#ex-note").innerHTML = `${fmtNote(s2.note)}<small>/20</small>`; $("#ex-det").textContent = `QCM ${s2.qok}/${s2.qn} → ${s2.qPts.toFixed(1)}/12 · ${t("questions")} ${s2.oPts.toFixed(1)}/8`;
    if (E.savedNote && S.ex.length) { S.ex[S.ex.length - 1].note = s2.note; save(); }
  }));
  const sv = $("[data-savenote]"); if (sv) sv.onclick = () => { const s2 = examScore(E); S.ex.push({ d: E.dEnd || Date.now(), f: E.f, qn: s2.qn, qok: s2.qok, note: s2.note }); E.savedNote = true;
    E.qs.forEach(id => { const q = qById(id); if (!q) return; const pk = E.ans[id] || [], g = goodSet(q); const ok = pk.length === g.length && g.every(x => pk.includes(x)); const r = S.q[id] || { n: 0, k: 0 }; r.n++; if (ok) r.k++; r.l = ok ? 1 : 0; r.t = Date.now(); S.q[id] = r; });
    saveNow(); toast(t("saved")); rerender(); };
  $("[data-new]").onclick = () => { S.cur = null; saveNow(); rerender(); };
}

/* ============ BILAN (what is learned, what to review) ============ */
const BUI = {
  fr: {
    bT: "Bilan : que réviser ?", bP: "Ici tu vois, chapitre par chapitre et thème par thème, ce que tu sais déjà et ce qu'il faut revoir. Tout se met à jour à chaque réponse.",
    sum0: "Tu n'as encore répondu à aucune question. Commence par un chapitre : lis « L'essentiel », puis fais son QCM. Le bilan apparaîtra ici.",
    sumMaster: "maîtrisés", sumAcc: "de bonnes réponses", sumSeen: "questions déjà travaillées",
    plan: "Ton plan, dans l'ordre", planEmpty: "Tout est maîtrisé. Fais un examen blanc pour vérifier que tout tient en conditions réelles.",
    pStart: "Commence le chapitre {n} ({t}) : lis « L'essentiel » (5 min), puis fais son QCM.",
    pTheme: "Revois le thème « {s} » (chapitre {n}) : {e} erreur(s). Relis cette partie du cours, puis refais tes erreurs.",
    pErr: "Refais tes {e} questions ratées : c'est le moyen le plus rapide de gagner des points.",
    pOpen: "Reprends les {e} questions de cours marquées « à revoir ».",
    pExam: "Fais un examen blanc rapide (25 min) pour te tester en conditions réelles.",
    lv0: "Pas commencé", lv1: "À revoir en priorité", lv2: "En cours", lv3: "Bien", lv4: "Maîtrisé",
    ad0: "Tu n'as pas encore travaillé ce chapitre. Lis « L'essentiel », puis lance son QCM.",
    ad1: "Tu te trompes souvent ici ({a} % de bonnes réponses). Relis le cours sur les thèmes en rouge, puis refais tes erreurs.",
    ad2: "La base est là, mais {r} questions n'ont jamais été vues. Continue le QCM de ce chapitre.",
    ad3: "C'est solide. Refais seulement tes erreurs et une ou deux questions de cours.",
    ad4: "Chapitre maîtrisé. Passe aux chapitres plus faibles.",
    themes: "Thèmes du chapitre", seen: "vues", ok: "justes", errs: "erreurs", reread: "Relire",
    tNo: "pas encore travaillé", tBad: "à revoir", tMid: "moyen", tGood: "acquis",
    redo: "Refaire mes erreurs", chQcm: "QCM du chapitre", openRev: "Questions à revoir",
    remember: "Ce que tu as raté : la bonne réponse à retenir", more: "et {n} autres…",
    exams: "Examens blancs", trend: "Dernière note", accLbl: "bonnes réponses",
  },
  ru: {
    bT: "Что повторить?", bP: "Здесь видно по каждой главе и каждой теме, что ты уже знаешь и что нужно повторить. Всё обновляется после каждого ответа.",
    sum0: "Ты ещё не ответил(а) ни на один вопрос. Начни с любой главы: прочитай «Главное», потом пройди её QCM. Тогда здесь появится оценка.",
    sumMaster: "освоено", sumAcc: "правильных ответов", sumSeen: "вопросов уже пройдено",
    plan: "Твой план по порядку", planEmpty: "Всё освоено. Пройди пробный экзамен, чтобы проверить себя в реальных условиях.",
    pStart: "Начни главу {n} ({t}): прочитай «Главное» (5 минут), потом пройди её QCM.",
    pTheme: "Повтори тему «{s}» (глава {n}): ошибок — {e}. Перечитай эту часть теории и перепройди ошибки.",
    pErr: "Перепройди {e} вопросов с ошибками: так быстрее всего набрать баллы.",
    pOpen: "Вернись к {e} вопросам по теории с пометкой «повторить».",
    pExam: "Пройди быстрый пробный экзамен (25 минут), чтобы проверить себя.",
    lv0: "Не начато", lv1: "Повторить в первую очередь", lv2: "В процессе", lv3: "Хорошо", lv4: "Освоено",
    ad0: "Эту главу ты ещё не проходил(а). Прочитай «Главное» и запусти её QCM.",
    ad1: "Здесь много ошибок ({a}% правильных). Перечитай теорию по красным темам и перепройди ошибки.",
    ad2: "Основа есть, но {r} вопросов ещё не пройдено. Продолжай QCM этой главы.",
    ad3: "Хорошо знаешь. Перепройди только ошибки и пару вопросов по теории.",
    ad4: "Глава освоена. Переходи к более слабым главам.",
    themes: "Темы главы", seen: "пройдено", ok: "верно", errs: "ошибок", reread: "Перечитать",
    tNo: "ещё не начато", tBad: "повторить", tMid: "средне", tGood: "усвоено",
    redo: "Перепройти ошибки", chQcm: "QCM главы", openRev: "Вопросы «повторить»",
    remember: "Где была ошибка: правильный ответ, который надо запомнить", more: "и ещё {n}…",
    exams: "Пробные экзамены", trend: "Последняя оценка", accLbl: "правильных",
  }
};
const bt = (k, v) => { let s = (BUI[S.lang] && BUI[S.lang][k]) || BUI.fr[k] || k; if (v) Object.keys(v).forEach(x => { s = s.split("{" + x + "}").join(v[x]); }); return s; };

/* map each question to the course section (theme) it talks about, by shared vocabulary */
const STOPW = new Set("dans pour avec entre leurs cette celui celle sont elles entreprise entreprises quelle quelles quels lequel laquelle selon moins toute toutes etre avoir faire aussi chaque comme alors leur nous vous doit peuvent permet consiste depuis toujours plusieurs ensemble partie autres notre votre their apres avant encore".split(" "));
const normT = s => String(s).replace(/<[^>]+>/g, " ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const wordsOf = s => normT(s).split(/[^a-z0-9]+/).filter(w => w.length >= 5 && !STOPW.has(w));
CH.forEach(c => {
  c._sw = c.sec.fr.map(s => ({ all: new Set(wordsOf(s[0] + " " + s[1])), head: new Set(wordsOf(s[0])) }));
});
function topicOf(x) {
  if (x._t != null) return x._t;
  const c = chById(x.c); if (!c || !c._sw.length) return (x._t = 0);
  const ws = wordsOf(x.fr[0] + " " + (Array.isArray(x.fr[1]) ? x.fr[1].join(" ") : "") + " " + x.fr[2]);
  let best = 0, bs = -1;
  c._sw.forEach((sw, i) => {
    let sc = 0;
    ws.forEach(w => { if (sw.all.has(w)) { const df = c._sw.filter(z => z.all.has(w)).length; sc += 1 / df + (sw.head.has(w) ? 1.5 : 0); } });
    if (sc > bs) { bs = sc; best = i; }
  });
  return (x._t = best);
}
function chLevel(st) {
  if (!st.seen) return 0;
  const acc = st.m / st.seen;
  if (st.m / st.nq >= .8) return 4;
  if (acc < .5) return 1;
  if (st.m / st.nq >= .5 && acc >= .7) return 3;
  return 2;
}
const LV_COL = ["var(--muted)", "var(--bad)", "var(--gold)", "var(--teal)", "var(--ok)"];
function chBilan(c) {
  const qs = QS.filter(q => q.c === c.id), seenQ = qs.filter(q => S.q[q.id]);
  const st = { nq: qs.length, seen: seenQ.length, m: qs.filter(isMastered).length, e: qs.filter(isError).length };
  st.acc = st.seen ? Math.round(100 * st.m / st.seen) : 0;
  st.lv = chLevel(st);
  st.themes = c.sec.fr.map((s, i) => {
    const tq = qs.filter(q => topicOf(q) === i);
    const sn = tq.filter(q => S.q[q.id]).length, ok = tq.filter(isMastered).length, er = tq.filter(isError).length;
    let lvl = "no"; if (sn) lvl = er / sn > .4 ? "bad" : ok / sn >= .8 ? "good" : "mid";
    return { i, n: tq.length, sn, ok, er, lvl, name: (c.sec[S.lang] || c.sec.fr)[i][0] };
  });
  st.errQ = qs.filter(isError);
  st.openRev = OPEN.filter(o => o.c === c.id && S.o[o.id] && S.o[o.id].s === 0).length;
  st.prio = st.lv === 1 ? 0 : st.lv === 0 ? 1 : st.lv === 2 ? 2 : st.lv === 3 ? 3 : 4;
  return st;
}
function viewProg() {
  const rows = CH.map(c => ({ c, st: chBilan(c) }));
  const allSeen = rows.reduce((n, r) => n + r.st.seen, 0), allM = rows.reduce((n, r) => n + r.st.m, 0), allE = rows.reduce((n, r) => n + r.st.e, 0);
  const acc = allSeen ? Math.round(100 * allM / allSeen) : 0, pct = Math.round(100 * allM / QS.length);
  /* plan */
  const plan = [];
  const weakTheme = [];
  rows.forEach(r => r.st.themes.forEach(th => { if (th.er) weakTheme.push({ c: r.c, th }); }));
  weakTheme.sort((a, b) => b.th.er - a.th.er);
  weakTheme.slice(0, 2).forEach(w => plan.push({ txt: bt("pTheme", { s: w.th.name, n: w.c.n, e: w.th.er }), href: `#/cours/${w.c.id}/s${w.th.i}`, href2: `#/qcm/err/${w.c.id}` }));
  const notStarted = rows.filter(r => !r.st.seen);
  notStarted.slice(0, 2).forEach(r => plan.push({ txt: bt("pStart", { n: r.c.n, t: L(r.c).t }), href: `#/cours/${r.c.id}`, lab: t("cours"), href2: `#/qcm/ch/${r.c.id}` }));
  if (allE) plan.push({ txt: bt("pErr", { e: allE }), href2: "#/qcm/err" });
  const openRev = OPEN.filter(o => S.o[o.id] && S.o[o.id].s === 0).length;
  if (openRev) plan.push({ txt: bt("pOpen", { e: openRev }), href2: "#/questions" });
  if (!S.ex.length && allSeen > 30) plan.push({ txt: bt("pExam"), href2: "#/examen" });
  const ordered = rows.slice().sort((a, b) => a.st.prio - b.st.prio || a.st.acc - b.st.acc);
  render(`<header class="page-h"><p class="eyebrow">${t("progres")}</p><h1>${bt("bT")}</h1><p class="lead">${bt("bP")}</p></header>
  <section class="bil-sum panel">
    ${allSeen ? `<div class="bs-n"><b>${pct}%</b><span>${allM}/${QS.length} QCM ${bt("sumMaster")}</span></div>
    <div class="bs-n"><b>${acc}%</b><span>${bt("sumAcc")}</span></div>
    <div class="bs-n"><b>${allSeen}</b><span>${bt("sumSeen")}</span></div>
    ${S.ex.length ? `<div class="bs-n"><b>${fmtNote(S.ex[S.ex.length - 1].note)}<small>/20</small></b><span>${bt("trend")}</span></div>` : ""}` : `<p>${bt("sum0")}</p>`}
  </section>
  <h2 class="sec-h">${bt("plan")}</h2>
  ${plan.length ? `<ol class="plan">${plan.slice(0, 5).map(p => `<li><span>${esc(p.txt)}</span><span class="plan-a">${p.href ? `<a class="btn sm" href="${p.href}">${p.lab || bt("reread")}</a>` : ""}${p.href2 ? `<a class="btn sm primary" href="${p.href2}">${t("start")}</a>` : ""}</span></li>`).join("")}</ol>` : `<p class="muted">${bt("planEmpty")}</p>`}
  <h2 class="sec-h">${t("chapters")}</h2>
  <section class="bil-list">${ordered.map(({ c, st }) => `
    <article class="bil" style="--cc:${c.col};--lv:${LV_COL[st.lv]}">
      <header class="bil-h"><span class="ch-num sm">${c.n.padStart(2, "0")}</span><b>${esc(L(c).t)}</b><span class="lvl">${bt("lv" + st.lv)}</span></header>
      <div class="bil-bars"><div><span class="pb"><i style="width:${Math.round(100 * st.m / st.nq)}%"></i></span><small>QCM ${st.m}/${st.nq} ${bt("sumMaster")}</small></div>
        <div><span class="pb"><i style="width:${st.acc}%;background:var(--lv)"></i></span><small>${st.seen ? st.acc + " % " + bt("accLbl") : "–"}</small></div></div>
      <p class="advice">${bt("ad" + st.lv, { a: st.acc, r: st.nq - st.seen })}</p>
      <details ${st.lv === 1 ? "open" : ""}><summary>${bt("themes")}</summary>
        <ul class="themes">${st.themes.map(th => `<li class="th-${th.lvl}"><i class="dot"></i><a href="#/cours/${c.id}/s${th.i}">${esc(th.name)}</a><small>${th.sn ? `${th.ok}/${th.sn} ${bt("ok")}${th.er ? ` · ${th.er} ${bt("errs")}` : ""}` : bt("tNo")}</small></li>`).join("")}</ul>
      </details>
      ${st.errQ.length ? `<details><summary>${bt("remember")} (${st.errQ.length})</summary><ul class="remember">${st.errQ.slice(0, 6).map(q => { const d = qBlock(q); const g = goodSet(q); return `<li><b>${esc(d[0])}</b><span>→ ${esc(g.map(i => d[1][i]).join(" · "))}</span></li>`; }).join("")}${st.errQ.length > 6 ? `<li class="muted">${bt("more", { n: st.errQ.length - 6 })}</li>` : ""}</ul></details>` : ""}
      <div class="bil-act">${st.e ? `<a class="btn sm bad" href="#/qcm/err/${c.id}">${bt("redo")} (${st.e})</a>` : ""}<a class="btn sm primary" href="#/qcm/ch/${c.id}">${bt("chQcm")}</a><a class="btn sm" href="#/cours/${c.id}">${t("cours")}</a>${st.openRev ? `<a class="btn sm" href="#/questions/${c.id}">${bt("openRev")} (${st.openRev})</a>` : ""}</div>
    </article>`).join("")}</section>
  <h2 class="sec-h">${bt("exams")}</h2>${histHTML()}
  <h2 class="sec-h">${t("backup")}</h2>
  <section class="panel backup">
    <div><b>${t("export")}</b><p class="muted">${t("exportD")}</p><button class="btn" data-exp>${t("export")}</button></div>
    <div><b>${t("import")}</b><p class="muted">${t("importD")}</p><textarea rows="2" data-imp></textarea><button class="btn" data-doimp>${t("import")}</button></div>
    <div><button class="btn bad" data-reset>${t("reset")}</button></div>
  </section>`);
  $("[data-exp]").onclick = async () => { const code = btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({}, S, { cur: null }))))); try { await navigator.clipboard.writeText(code); toast(t("copied")); } catch (e) { const ta = $("[data-imp]"); ta.value = code; ta.select(); toast(t("copied")); } };
  $("[data-doimp]").onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($("[data-imp]").value.trim())))); if (!o || typeof o !== "object" || !o.q) throw 0; S = Object.assign(DEF(), o); saveNow(); toast(t("imported")); applyTheme(); rerender(); } catch (e) { toast(t("badImport")); } };
  $("[data-reset]").onclick = e => { const b = e.currentTarget; if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = t("resetC"); return; } const keep = { lang: S.lang, theme: S.theme }; S = Object.assign(DEF(), keep); saveNow(); toast(t("resetDone")); rerender(); };
}
function homeBilan() {
  const rows = CH.map(c => ({ c, st: chBilan(c) })).filter(r => r.st.lv <= 2).sort((a, b) => a.st.prio - b.st.prio || a.st.acc - b.st.acc).slice(0, 3);
  if (!rows.length) return "";
  return `<section class="panel home-bil"><div class="hb-h"><h3>${bt("bT")}</h3><a class="btn sm" href="#/progres">${t("progres")} →</a></div>
  <ul>${rows.map(({ c, st }) => `<li style="--cc:${c.col};--lv:${LV_COL[st.lv]}"><span class="ch-num sm">${c.n.padStart(2, "0")}</span><span><b>${esc(L(c).t)}</b><small>${bt("ad" + st.lv, { a: st.acc, r: st.nq - st.seen })}</small></span><span class="lvl">${bt("lv" + st.lv)}</span></li>`).join("")}</ul></section>`;
}

/* ============ boot ============ */
$("#lang-fr").onclick = () => { S.lang = "fr"; save(); rerender(); };
$("#lang-ru").onclick = () => { S.lang = "ru"; save(); rerender(); };
$("#theme-btn").onclick = () => { S.theme = isDark() ? "light" : "dark"; save(); applyTheme(); shell(); };
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (!S.theme) { applyTheme(); shell(); } });
applyTheme();
route();
