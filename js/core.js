/* =========================================================
   CŒUR DE L'APPLI : sauvegarde, voix, sons, dessins, outils
   ========================================================= */
window.Z = { screens: {} };

/* append() ignore les éléments vides (null/false) au lieu d'écrire "null" */
(function () {
  const ap = Element.prototype.append;
  Element.prototype.append = function (...n) { return ap.apply(this, n.filter(x => x != null && x !== false)); };
})();

/* ---------- Petits outils ---------- */
Z.$ = (sel, root = document) => root.querySelector(sel);
Z.rand = (n) => Math.floor(Math.random() * n);
Z.pick = (arr) => arr[Z.rand(arr.length)];
Z.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Z.rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
Z.wait = (ms) => new Promise(r => setTimeout(r, ms));

/* h('div', {class:'x', onclick: fn}, enfant1, enfant2...) */
Z.h = function (tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(kid) : kid);
  }
  return el;
};

/* ---------- Dates ---------- */
Z.today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
Z.dayNum = (iso = Z.today()) => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

/* ---------- Sauvegarde (reste sur le téléphone) ---------- */
const KEY = 'zouzou-cm1-v1';
function defaultState() {
  return {
    name: 'Zouzou', eclairs: 25, xp: 0,
    streak: { count: 0, last: null },
    words: {}, facts: {}, probs: {}, stickers: {}, route: {},
    owned: { model: ['g2'], color: ['orange'], helmet: ['aucun'], cat: ['aucun'], cat_moezeh: ['aucun'], cat_doudou: ['aucun'], cat_isis: ['aucun'] },
    equip: { model: 'g2', color: 'orange', helmet: 'aucun', cat: 'aucun', cat_moezeh: 'aucun', cat_doudou: 'aucun', cat_isis: 'aucun' },
    daily: { date: null, games: 0, chest: false },
    customWords: [],
    settings: { rate: 0.9, sound: true },
    log: []
  };
}
Z.load = function () {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
  const d = defaultState();
  if (!s) return d;
  for (const k in d) if (s[k] === undefined) s[k] = d[k];
  for (const k of ['owned', 'equip', 'settings', 'daily', 'streak']) s[k] = Object.assign({}, d[k], s[k]);
  if (s.name === 'Zouzou Gabi') s.name = 'Zouzou';   /* demande de Maman : juste « Zouzou » */
  return s;
};
Z.state = Z.load();
Z.save = () => { try { localStorage.setItem(KEY, JSON.stringify(Z.state)); } catch (e) { /* stockage indisponible */ } };
Z.reset = () => { Z.state = defaultState(); Z.save(); };

/* Mission du jour */
Z.daily = function () {
  if (Z.state.daily.date !== Z.today()) Z.state.daily = { date: Z.today(), games: 0, chest: false };
  return Z.state.daily;
};

/* Série de jours (flamme) */
Z.touchStreak = function () {
  const st = Z.state.streak, t = Z.today();
  if (st.last === t) return;
  if (st.last && Z.dayNum(t) - Z.dayNum(st.last) === 1) st.count += 1; else st.count = 1;
  st.last = t;
};
Z.streakAlive = () => {
  const st = Z.state.streak;
  return st.last && (Z.dayNum() - Z.dayNum(st.last)) <= 1 ? st.count : 0;
};

/* Niveau */
Z.levelInfo = function () {
  const xp = Z.state.xp;
  let lvl = 1, need = 40, base = 0;
  while (xp >= base + need) { base += need; lvl++; need = 40 + (lvl - 1) * 20; }
  return { lvl, cur: xp - base, need };
};

/* ---------- Paliers de difficulté : facile → moyen → expert ----------
   Ils suivent le niveau (1-3 facile, 4-6 moyen, 7 et plus expert).
   Maman peut forcer un palier dans l'espace Maman. */
Z.PALIERS = [
  { id: 'facile', name: 'Facile', ico: '🟢', from: 1 },
  { id: 'moyen', name: 'Moyen', ico: '🟠', from: 4 },
  { id: 'expert', name: 'Expert', ico: '🔴', from: 7 }
];
Z.pal = () => {
  const f = Z.state.settings.palier;
  const forced = Z.PALIERS.findIndex(p => p.id === f);
  if (forced >= 0) return forced;
  const lvl = Z.levelInfo().lvl;
  return lvl >= 7 ? 2 : lvl >= 4 ? 1 : 0;
};
Z.palier = () => Z.PALIERS[Z.pal()];
Z.palChip = () => Z.h('span', { class: 'chip palier p' + Z.pal() }, Z.palier().ico + ' ' + Z.palier().name);

/* Plus Jasmin progresse, plus sa Kukirin va vite (affichée sur l'écran du guidon) */
Z.speedOf = (lvl) => Math.min(45, 10 + (lvl - 1) * 4);
Z.modelOf = (id) => ZDATA.models.find(m => m.id === (id || Z.state.equip.model)) || ZDATA.models[0];
/* vitesse = celle du niveau + le bonus du modèle (G2 Max, G4, Ultra…) */
Z.speed = () => Z.speedOf(Z.levelInfo().lvl) + Z.modelOf().bonus;
/* Les roues, la route et le décor tournent/défilent selon la vitesse */
Z.applySpeed = function () {
  const v = Z.speed(), r = document.documentElement.style;
  r.setProperty('--spin', (14 / v).toFixed(2) + 's');     // 10 km/h : 1,4 s par tour ; 45 km/h : 0,3 s
  r.setProperty('--dash', (5 / v).toFixed(2) + 's');
  r.setProperty('--deco', (90 / v).toFixed(1) + 's');
  r.setProperty('--ground', (12 / v).toFixed(2) + 's');
};

/* Fin d'un jeu : récompense + journal */
Z.finishGame = function (kind, eclairs, xp, detail) {
  const before = Z.levelInfo().lvl;
  Z.state.eclairs += eclairs;
  Z.state.xp += xp;
  Z.touchStreak();
  Z.daily().games += 1;
  Z.state.log.push({ d: Z.today(), k: kind, e: eclairs, x: detail || '' });
  if (Z.state.log.length > 300) Z.state.log = Z.state.log.slice(-300);
  Z.save();
  return Z.levelInfo().lvl > before;
};

/* ---------- Répétition espacée (boîtes de Leitner) ----------
   boîte 1 = à revoir aujourd'hui, 2 = demain, 3 = dans 3 j, 4 = 7 j, 5 = 16 j (maîtrisé) */
Z.INTERVALS = [0, 0, 1, 3, 7, 16];
Z.srsUpdate = function (store, id, success) {
  const it = store[id] || { box: 0, due: Z.dayNum(), seen: 0, ok: 0 };
  it.seen += 1;
  if (success) { it.ok += 1; it.box = Math.min(5, it.box + 1); }
  else it.box = 1;
  it.due = Z.dayNum() + Z.INTERVALS[it.box];
  store[id] = it;
  return it;
};
Z.isDue = (it) => it && it.due <= Z.dayNum();

/* ---------- Voix (synthèse vocale du téléphone) ---------- */
let voice = null, maleVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('fr'));
  voice = vs.find(v => /google/i.test(v.name) && /fr-FR/i.test(v.lang.replace('_', '-')))
       || vs.find(v => /fr-FR/i.test(v.lang.replace('_', '-')))
       || vs[0] || null;
  // Une voix d'homme si le téléphone en a une (Thomas sur iPhone, voix « frd » sur Android…)
  maleVoice = vs.find(v => /fr-FR/i.test(v.lang.replace('_', '-')) && /thomas|nicolas|daniel|henri|jacques|paul|male|homme|frd/i.test(v.name)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

let speakToken = 0;
/* Pauses de lecture (demandées par Maman) : 0,25 s après une virgule, 1,5 s après un point final.
   Le texte est découpé en morceaux lus l'un après l'autre, avec un vrai silence entre eux :
   l'enfant a le temps de comprendre chaque morceau avant le suivant. */
Z.PAUSE_COMMA = 250;
Z.PAUSE_END = 1500;
function chunksOf(text) {
  const parts = text.match(/[^,;:.!?…]+[,;:.!?…]*/g) || [text];
  return parts.map(t => t.trim()).filter(t => /[\p{L}\p{N}]/u.test(t)).map(t => {
    const last = t.slice(-1);
    const pause = /[.!?…]/.test(last) ? Z.PAUSE_END : /[,;:]/.test(last) ? Z.PAUSE_COMMA : 0;
    return { t, pause };
  });
}
function speakOne(text, rate, pitch, my, v) {
  return new Promise(resolve => {
    if (my !== speakToken) return resolve();
    // Prononciation : "Moezeh" se dit "Moizè" (le texte affiché ne change pas)
    const u = new SpeechSynthesisUtterance(text.replace(/Moezeh/g, "Moizè"));
    u.lang = 'fr-FR';
    if (v || voice) u.voice = v || voice;
    u.rate = rate; u.pitch = pitch;
    let done = false;
    const fin = () => { if (!done) { done = true; resolve(); } };
    u.onend = fin; u.onerror = fin;
    speechSynthesis.speak(u);
    setTimeout(fin, 3000 + text.length * 150);
  });
}
/* Exercices de français : « ils » et « elles » sont lus « ils avec un S », « elles avec un S »,
   pour bien les distinguer de il et elle au singulier (demande de Maman). */
Z.avecS = (t) => String(t).replace(/\b(ils|elles)\b(\s*»)?/gi, '$1$2, avec un S,').replace(/,\s*,/g, ',').replace(/,\s*([:.?!;])/g, '$1');
Z.speak = function (text, opts = {}) {
  if (Z.plurielS && text) text = Z.avecS(text);
  if (!('speechSynthesis' in window) || !text) return Promise.resolve();
  const my = ++speakToken;
  speechSynthesis.cancel();
  /* Voix de Loulou "dessin animé" (aiguë, petite voix d'enfant) pour tout ce que dit Loulou.
     Un mot seul à apprendre est lu avec une voix NATURELLE : le cerveau doit entendre
     les vrais sons du mot, sans déformation. */
  const singleWord = !/\s/.test(text.trim());
  const cartoon = Z.state.settings.cartoon !== false && !opts.natural && !singleWord && opts.pitch === undefined;
  const nk = /^poules/.test(Z.narrator || '') ? 'poules' : Z.narrator;
  const rate = (opts.rate || 1) * Z.state.settings.rate * (cartoon ? (({ loulou: 1.0, moezeh: 1.05, doudou: 0.95, isis: 0.98, franklin: 0.9, poules: 1.05, zaptan: 1.05 })[nk] || 1) : 1);
  /* Chaque chat a sa voix : Loulou = la plus aiguë (petite voix d'enfant),
     Moezeh = un peu plus grave et tonique (le coach des maths), Doudou = douce et posée */
  const VOICES = { poules: { p: 1.75, r: 1.05 }, franklin: { p: 1.25, r: 0.9 }, isis: { p: 1.65, r: 0.98 }, loulou: { p: 2.0, r: 1.0 }, moezeh: { p: 1.45, r: 1.05 }, doudou: { p: 1.8, r: 0.95 }, zaptan: { p: 1.3, r: 1.05 } };
  const vc = VOICES[nk] || VOICES.loulou;
  const pitch = opts.pitch !== undefined ? opts.pitch : cartoon ? vc.p : 1.0;
  return (async () => {
    await Z.wait(60);
    const chunks = singleWord ? [{ t: text.trim(), pause: 0 }] : chunksOf(text);
    for (const c of chunks) {
      if (my !== speakToken) return;
      await speakOne(c.t, rate, pitch, my, opts.male ? maleVoice : null);
      if (my !== speakToken) return;
      if (c.pause) await Z.wait(c.pause);
    }
  })();
};
Z.stopSpeak = () => { speakToken++; if ('speechSynthesis' in window) speechSynthesis.cancel(); };

/* Bouton haut-parleur */
Z.ear = (text, opts) => Z.h('button', {
  class: 'ear', 'aria-label': 'Écouter',
  onclick: (ev) => { ev.stopPropagation(); Z.sfx.tap(); Z.speak(typeof text === 'function' ? text() : text, opts); }
}, '🔊');

/* ---------- Sons (fabriqués, aucun fichier) ---------- */
let ac = null;
function actx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type = 'sine', vol = 0.15, when = 0, slide = 0) {
  if (!Z.state.settings.sound) return;
  const c = actx(); if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };
Z.sfx = {
  tap() { tone(700, 0.06, 'triangle', 0.08); },
  good() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.13, i * 0.07)); buzz(25); },
  bad() { tone(330, 0.15, 'sine', 0.1, 0, -80); tone(262, 0.22, 'sine', 0.08, 0.12, -60); buzz([20, 40, 20]); },
  coin() { tone(988, 0.07, 'square', 0.05); tone(1319, 0.25, 'square', 0.05, 0.07); },
  drum() { tone(140, 0.18, 'sine', 0.35, 0, -90); tone(90, 0.25, 'triangle', 0.15, 0.01, -40); buzz(30); },
  vroum() { tone(90, 0.6, 'sawtooth', 0.06, 0, 260); tone(120, 0.6, 'square', 0.03, 0.05, 300); },
  click() { tone(1500, 0.03, 'square', 0.05); },
  win() { [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.12)); buzz([40, 60, 40]); },
  camera() { tone(2000, 0.04, 'square', 0.06); tone(600, 0.12, 'triangle', 0.08, 0.05); }
};

/* ---------- Confettis ---------- */
Z.confetti = function (n = 110) {
  const cv = Z.h('canvas', { class: 'confetti' });
  document.body.appendChild(cv);
  const W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext('2d');
  const cols = ['#facc15', '#22c55e', '#3b82f6', '#ef4444', '#a855f7', '#f97316'];
  const ps = Array.from({ length: n }, () => ({
    x: W / 2 + (Math.random() - .5) * 80, y: H * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4,
    s: 6 + Math.random() * 8, c: Z.pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .4
  }));
  let t = 0;
  (function frame() {
    g.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .45; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
    if (++t < 130) requestAnimationFrame(frame); else cv.remove();
  })();
};

/* Petit message volant (+5 ⚡, Bravo…) */
Z.pop = function (text, cls = '') {
  const el = Z.h('div', { class: 'pop ' + cls }, text);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1400);
};

/* Fenêtre par-dessus l'écran */
Z.modal = function (content, { onClose, closable = true } = {}) {
  const box = Z.h('div', { class: 'modal-box' }, content);
  const bg = Z.h('div', { class: 'modal' }, box);
  const close = () => { bg.remove(); onClose && onClose(); };
  if (closable) bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
  document.body.appendChild(bg);
  return close;
};

/* ---------- Mots : lecture du format "b[eau]-cou(p)" ---------- */
Z.parseWord = function (spec) {
  const syl = spec.split('-').map(part => {
    const segs = []; let i = 0;
    while (i < part.length) {
      const ch = part[i];
      if (ch === '[' || ch === '(') {
        const close = ch === '[' ? ']' : ')';
        const j = part.indexOf(close, i);
        segs.push({ t: part.slice(i + 1, j), k: ch === '[' ? 'trick' : 'mute' });
        i = j + 1;
      } else {
        let j = i; while (j < part.length && !'[('.includes(part[j])) j++;
        segs.push({ t: part.slice(i, j), k: 'n' });
        i = j;
      }
    }
    /* « ~ » = un vrai trait d'union dans le mot (celui-là, c'est-à-dire) */
    segs.forEach(sg => { sg.t = sg.t.replace(/~/g, '-'); });
    return { segs, text: segs.map(s => s.t).join('') };
  });
  return { syl, word: syl.map(s => s.text).join('') };
};

/* Affiche un mot en syllabes colorées (bleu / rouge), piège surligné, lettres muettes grisées */
Z.wordEl = function (parsed, { big = false, tricks = true, cls = '' } = {}) {
  /* mot avec trait d'union (celui-là) : jamais coupé en deux lignes, et un peu plus petit s'il est long */
  const hy = parsed.word.includes('-') && !parsed.word.includes(' ');
  return Z.h('span', { class: 'word ' + (big ? 'big ' : '') + (hy ? 'insecable ' : '') + cls,
    style: big && hy && parsed.word.length > 8 ? { fontSize: (2.6 * 8 / parsed.word.length).toFixed(2) + 'em' } : null },
    parsed.syl.map((s, i) => Z.h('span', { class: 'syl s' + (i % 2) },
      s.segs.map(sg => Z.h('span', { class: tricks ? ('seg-' + sg.k) : '' }, sg.t)))));
};

/* Tous les mots (programme + mots ajoutés par Maman) */
Z.allWords = () => {
  const base = ZDATA.words.concat(Z.state.customWords || []), ids = new Set(base.map(w => w.id));
  /* + les mots des devoirs (ils reviennent en révision) */
  const hw = (Z.homeworkWords ? Z.homeworkWords() : []).filter(w => !ids.has(w.id) && ids.add(w.id));
  return base.concat(hw);
};

/* ---------- Dessins (SVG) ---------- */
Z.art = {};
Z.colorOf = (id) => (ZDATA.colors.find(c => c.id === id) || ZDATA.colors[0]).c;
Z.helmetOf = (id) => (ZDATA.helmets.find(c => c.id === id) || ZDATA.helmets[0]);

/* Zouzou sur sa trottinette Kukirin G2 (vue de côté) */
Z.art.rider = function ({ color, helmet, rider = true, model } = {}) {
  const c = color || Z.colorOf(Z.state.equip.color);
  const M = Z.modelOf(model);
  /* Chaque modèle a sa silhouette (d'après les vraies Kukirin) :
     G2 = compacte · G2 Max = longue, roues fines à jantes alu, grand guidon à clignotants
     G2 Ultra = roues larges, double moteur doré, rétros, double phare, néons
     G4 = tout-terrain haute, grosses roues à crampons, garde-boue moto, gros ressorts
     G4 Ultra = la plus grande : crampons géants, rampe de LED, selle, néons */
  const SPEC = {
    g2:      { R: 22, rx: 58, fx: 166, lift: 0,  th: 12, A: 34, B: 172, bar: [134, 172], stemW: 11, tyre: 'med',    springs: 'front', spr: '#fbbf24', fender: 'small', light: 'one' },
    g2max:   { R: 25, rx: 46, fx: 178, lift: 3,  th: 14, A: 20, B: 188, bar: [122, 186], stemW: 12, tyre: 'thin',   springs: 'both',  spr: '#fbbf24', fender: 'small', light: 'big', signals: 1, battery: 1, accent: '#22d3ee' },
    g2ultra: { R: 26, rx: 46, fx: 178, lift: 5,  th: 16, A: 20, B: 188, bar: [120, 188], stemW: 15, tyre: 'fat',    springs: 'both',  spr: '#ef4444', fender: 'sport', light: 'dual', signals: 1, mirrors: 1, battery: 1, glow: 1, gold: 1, accent: '#facc15' },
    g4:      { R: 30, rx: 42, fx: 182, lift: 12, th: 14, A: 18, B: 190, bar: [126, 182], stemW: 14, tyre: 'knobby', springs: 'big',   spr: '#fbbf24', fender: 'moto',  light: 'round', cross: 1, dual: 1, accent: '#84cc16' },
    g4ultra: { R: 33, rx: 40, fx: 186, lift: 16, th: 18, A: 14, B: 194, bar: [118, 190], stemW: 17, tyre: 'knobby', springs: 'big',   spr: '#ef4444', fender: 'moto',  light: 'bar', cross: 1, dual: 1, signals: 1, mirrors: 1, battery: 1, glow: 1, gold: 1, seat: 1, accent: '#facc15' }
  };
  const P = SPEC[M.id] || SPEC.g2;
  const R = P.R, cy = 176 - R, L = P.lift;
  const t = 120 - L, bt = t + P.th + 10, A = P.A, B = P.B, barY = 38 - L;
  const rimC = P.gold ? '#d4a017' : c;
  const wheelG = (x) => {
    let w = '';
    if (P.tyre === 'thin') {        // pneu fin + grande jante alu à 5 branches
      w = `<circle cx="${x}" cy="${cy}" r="${R}" fill="#111827"/><circle cx="${x}" cy="${cy}" r="${R - 5}" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.5"/>`
        + [0, 72, 144, 216, 288].map(d => { const r = (d - 90) * Math.PI / 180; return `<path d="M${x} ${cy} L${(x + Math.cos(r) * (R - 7)).toFixed(1)} ${(cy + Math.sin(r) * (R - 7)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; }).join('')
        + `<circle cx="${x}" cy="${cy}" r="5" fill="#111827"/>`;
    } else if (P.tyre === 'fat') {  // pneu très large + moteur doré
      w = `<circle cx="${x}" cy="${cy}" r="${R}" fill="#111827"/><circle cx="${x}" cy="${cy}" r="${R - 3}" fill="none" stroke="#374151" stroke-width="5" stroke-dasharray="3 3"/><circle cx="${x}" cy="${cy}" r="${R - 13}" fill="${rimC}" stroke="#92400e" stroke-width="1.5"/><path d="M${x + 2} ${cy - 8} l-5 8 h4 l-3 7 l8 -10 h-4 l3 -5z" fill="#111827"/>`;
    } else if (P.tyre === 'knobby') { // gros crampons tout-terrain
      w = `<circle cx="${x}" cy="${cy}" r="${R - 3}" fill="#111827"/><circle cx="${x}" cy="${cy}" r="${R - 2}" fill="none" stroke="#111827" stroke-width="7" stroke-dasharray="6 4"/><circle cx="${x}" cy="${cy}" r="${R - 9}" fill="none" stroke="#374151" stroke-width="3"/><circle cx="${x}" cy="${cy}" r="${R - 15}" fill="${rimC}"/><circle cx="${x}" cy="${cy}" r="${R - 20}" fill="#111827"/>`
        + (P.gold ? `<path d="M${x + 2} ${cy - 8} l-5 8 h4 l-3 7 l8 -10 h-4 l3 -5z" fill="#fde047"/>` : '');
    } else {                         // G2 : pneu moyen, jante couleur
      w = `<circle cx="${x}" cy="${cy}" r="${R}" fill="#111827"/><circle cx="${x}" cy="${cy}" r="${R}" fill="none" stroke="#4b5563" stroke-width="4" stroke-dasharray="5 3"/><circle cx="${x}" cy="${cy}" r="${R - 11}" fill="${c}"/><circle cx="${x}" cy="${cy}" r="4" fill="#111827"/><path d="M${x} ${cy - 10} V${cy + 10} M${x - 10} ${cy} H${x + 10}" stroke="#111827" stroke-width="2.5"/>`;
    }
    return `<g class="wheel" style="transform-origin:${x}px ${cy}px">${w}</g>`;
  };
  // ressort en zigzag entre deux points
  const coil = (x1, y1, x2, y2, n, col, amp, sw) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    let d = `M${x1} ${y1}`;
    for (let i = 1; i < n; i++) { const k = i / n, sgn = i % 2 ? 1 : -1; d += ` L${(x1 + dx * k + nx * amp * sgn).toFixed(1)} ${(y1 + dy * k + ny * amp * sgn).toFixed(1)}`; }
    return `<path d="${d} L${x2} ${y2}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linejoin="round"/>`;
  };
  const sx = B - 14, sy = t + 4;   // pied de la tige
  const two = !color && !!(ZDATA.colors.find(x => x.id === Z.state.equip.color) || {}).two;
  const deck = two ? '#111827' : c, band = two ? c : '#111827', label = two ? '#fff' : '#111827';
  const hm = Z.helmetOf(helmet || Z.state.equip.helmet);
  /* Formes de casque (la tête est centrée en 112,41) */
  const D = { // dôme
    aucun: `<path d="M94 38 a18 18 0 0 1 36 0 z" fill="${hm.c}" stroke="#374151" stroke-width="2"/><path d="M100 30 q12 -8 24 0" stroke="#d1d5db" stroke-width="2" fill="none"/>`
  };
  const dome = `<path d="M94 38 a18 18 0 0 1 36 0 z" fill="${hm.c}" stroke="#374151" stroke-width="2"/>`;
  const shapes = {
    oreilles: `<path d="M97 28 l-2 -15 l11 9 z M127 28 l2 -15 l-11 9 z" fill="${hm.c}" stroke="#374151" stroke-width="1.5"/><path d="M98 25 l-1 -8 l6 5 z M126 25 l1 -8 l-6 5 z" fill="#f2b3b3"/>`,
    flamme: `<path d="M96 30 q-4 -14 6 -18 q-2 8 4 10 q0 -12 10 -16 q-3 9 3 13 q4 -9 12 -8 q-5 6 -1 12 q6 -2 6 6" fill="#facc15" stroke="#dc2626" stroke-width="2"/>`,
    dino: `<path d="M96 24 l3 -9 l5 7 l4 -10 l5 9 l5 -10 l4 10 l5 -7 l2 9" fill="#15803d" stroke="#14532d" stroke-width="1.5"/>`,
    requin: `<path d="M104 21 l10 -18 l8 20 z" fill="${hm.c}" stroke="#374151" stroke-width="2"/><path d="M118 36 l3 -4 l3 4 l3 -4 l3 4" stroke="#fff" stroke-width="2" fill="none"/>`,
    eclair: `<path d="M114 2 l-8 14 h7 l-5 12 l14 -17 h-7 l5 -9z" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>`,
    viking: `<path d="M96 30 q-14 -2 -12 -20 q5 10 14 12 z M128 30 q14 -2 12 -20 q-5 10 -14 12 z" fill="#fef3c7" stroke="#92400e" stroke-width="1.5"/><path d="M94 36 h36" stroke="#a16207" stroke-width="3"/><circle cx="104" cy="31" r="1.5" fill="#a16207"/><circle cx="112" cy="29" r="1.5" fill="#a16207"/><circle cx="120" cy="31" r="1.5" fill="#a16207"/>`,
    crete: `<path d="M98 24 l1 -14 l5 10 l3 -15 l5 13 l4 -15 l4 14 l5 -11 l2 13 z" fill="#ec4899" stroke="#9d174d" stroke-width="1.5"/>`,
    antennes: `<path d="M104 22 l-6 -14 M120 22 l6 -14" stroke="#4d7c0f" stroke-width="2.5"/><circle cx="98" cy="7" r="4" fill="#facc15"/><circle cx="126" cy="7" r="4" fill="#facc15"/><circle cx="106" cy="30" r="2.5" fill="#fff"/><circle cx="118" cy="30" r="2.5" fill="#fff"/>`,
    integral: `<path d="M94 38 L94 50 Q96 59 108 60 L110 46 L113 38 Z" fill="${hm.c}" stroke="#374151" stroke-width="1.5"/><path d="M110 61 Q123 63 131 53 L131 49 L127 49 Q122 57 111 57 Z" fill="${hm.c}" stroke="#374151" stroke-width="1.5"/><path d="M113 36 h18 v11 q-8 3 -18 0 z" fill="#38bdf8" opacity=".45" stroke="#111827" stroke-width="1.5"/>`,
    pilote: `<rect x="112" y="30" width="20" height="7" rx="3" fill="#111827"/><path d="M96 30 h30" stroke="#fff" stroke-width="3"/><path d="M100 24 h22" stroke="#facc15" stroke-width="2"/>`
  };
  const helmetSvg = (hm.id === 'aucun' ? D.aucun : dome) + (shapes[hm.id] || '');
  const kid = rider ? `
    <!-- jambes -->
    <path d="M92 128 L98 96" stroke="#1e3a8a" stroke-width="11" stroke-linecap="round"/>
    <path d="M110 128 L106 96" stroke="#1e3a8a" stroke-width="11" stroke-linecap="round"/>
    <ellipse cx="90" cy="129" rx="10" ry="5" fill="#111827"/><ellipse cx="112" cy="129" rx="10" ry="5" fill="#111827"/>
    <!-- corps (maillot de foot) -->
    <rect x="88" y="56" width="30" height="44" rx="12" fill="#1d4ed8"/>
    <text x="103" y="86" font-size="16" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">10</text>
    <!-- bras vers le guidon -->
    <path d="M112 66 Q135 64 150 46" stroke="#1d4ed8" stroke-width="9" stroke-linecap="round" fill="none"/>
    <circle cx="151" cy="45" r="5" fill="#f2c9a8"/>
    <!-- tête (d'après la photo de Jasmin : cheveux châtain foncé, frange, yeux marron) -->
    <path d="M95 36 Q94 52 102 55 L104 40 Z" fill="#3b2416"/>
    <circle cx="112" cy="41" r="17" fill="#f2c9a8"/>
    <ellipse cx="103" cy="43" rx="3.5" ry="5" fill="#e6b38f"/>
    <path d="M100 37 Q112 44 129 40 L129 35 L100 35 Z" fill="#3b2416"/>
    <path d="M118 37 q6 6 11 3" stroke="#2a180d" stroke-width="2" fill="none"/>
    <ellipse cx="120" cy="45" rx="2.8" ry="3.4" fill="#4a2c1a"/>
    <circle cx="121" cy="44" r="1" fill="#fff"/>
    <path d="M117 41 q3 -1.5 6 0" stroke="#3b2416" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M114 51 q5 4 10 -1" stroke="#9a3b2b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="115" cy="49" r="2.4" fill="#f4a7a0" opacity=".55"/>
    <!-- casque -->
    ${helmetSvg}` : '';
  const F = P.fender === 'moto'
    ? `<path d="M${P.fx - R - 6} ${cy - R + 4} Q${P.fx} ${cy - R - 18} ${P.fx + R + 10} ${cy - R + 8} L${P.fx + R + 6} ${cy - R + 15} Q${P.fx} ${cy - R - 8} ${P.fx - R} ${cy - R + 10} Z" fill="${c}" stroke="#111827" stroke-width="2"/>
       <path d="M${P.rx - R - 4} ${cy - 2} Q${P.rx - R} ${cy - R - 10} ${P.rx + 10} ${cy - R - 6}" stroke="#111827" stroke-width="9" fill="none" stroke-linecap="round"/>`
    : `<path d="M${P.rx - R} ${cy - 4} Q${P.rx - R + 6} ${cy - R - 6} ${P.rx + 8} ${cy - R - 2}" stroke="#111827" stroke-width="${P.fender === 'sport' ? 8 : 5}" fill="none" stroke-linecap="round"/>
       <path d="M${P.fx - R + 2} ${cy - R + 4} Q${P.fx + 2} ${cy - R - 8} ${P.fx + R} ${cy - 4}" stroke="${two ? '#111827' : c}" stroke-width="${P.fender === 'sport' ? 8 : 5}" fill="none" stroke-linecap="round"/>`;
  const lights = {
    one: `<path d="M156 ${52 - L} l14 -3 l1 8 l-14 2 z" fill="#fef9c3" stroke="#111827" stroke-width="2"/><path d="M173 ${50 - L} l16 -6 M173 ${54 - L} l18 0" stroke="#fde68a" stroke-width="2"/>`,
    big: `<path d="M155 ${50 - L} l18 -4 l2 12 l-18 3 z" fill="#fef9c3" stroke="#111827" stroke-width="2"/><path d="M177 ${48 - L} l20 -8 M177 ${53 - L} l22 0 M177 ${58 - L} l20 7" stroke="#fde68a" stroke-width="2.2"/>`,
    dual: `<circle cx="162" cy="${48 - L}" r="5" fill="#fef9c3" stroke="#111827" stroke-width="2"/><circle cx="164" cy="${60 - L}" r="5" fill="#fef9c3" stroke="#111827" stroke-width="2"/><path d="M169 ${46 - L} l22 -6 M171 ${59 - L} l22 2" stroke="#fde68a" stroke-width="2.5"/>`,
    round: `<circle cx="164" cy="${54 - L}" r="9" fill="#fef9c3" stroke="#111827" stroke-width="3"/><circle cx="164" cy="${54 - L}" r="4" fill="#fde047"/><path d="M175 ${50 - L} l20 -6 M175 ${56 - L} l22 2" stroke="#fde68a" stroke-width="2.5"/>`,
    bar: `<rect x="146" y="${44 - L}" width="30" height="7" rx="3" fill="#e0f2fe" stroke="#111827" stroke-width="2"/><path d="M150 ${47.5 - L} h22" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 2"/><path d="M178 ${44 - L} l20 -8 M178 ${48 - L} l22 0 M178 ${52 - L} l20 8" stroke="#bae6fd" stroke-width="2.5"/><circle cx="165" cy="${60 - L}" r="6" fill="#fef9c3" stroke="#111827" stroke-width="2"/>`
  };
  const [b0, b1] = P.bar;
  return `<svg viewBox="0 0 220 180" class="rider-svg" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="112" cy="172" rx="${86 + (R - 22)}" ry="6" fill="rgba(0,0,0,.18)"/>
    <!-- traits de vitesse -->
    <path d="M4 112 h26 M0 124 h20 M8 100 h16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${(0.15 + Z.speed() / 50).toFixed(2)}"/>
    ${P.glow ? `<ellipse cx="${(A + B) / 2}" cy="${bt + 8}" rx="${(B - A) / 2}" ry="7" fill="#22d3ee" opacity=".6"/>` : ''}
    ${P.seat ? `<path d="M${A + 30} ${t} L${A + 34} ${t - 28}" stroke="#111827" stroke-width="5"/><path d="M${A + 16} ${t - 30} Q${A + 34} ${t - 38} ${A + 52} ${t - 30} Q${A + 34} ${t - 24} ${A + 16} ${t - 30} Z" fill="#111827"/><path d="M${A + 22} ${t - 31} q12 -4 24 0" stroke="${c}" stroke-width="2" fill="none"/>` : ''}
    <!-- tige + fourche + suspension avant -->
    <path d="M${sx} ${sy} L152 ${40 - L}" stroke="${c}" stroke-width="${P.stemW}" stroke-linecap="round"/>
    ${P.dual ? `<path d="M${sx - 7} ${sy} L146 ${44 - L}" stroke="#111827" stroke-width="4" stroke-linecap="round"/>` : `<path d="M${sx - 3} ${sy - 22} L155 ${58 - L}" stroke="#111827" stroke-width="3" stroke-linecap="round"/>`}
    ${P.accent ? `<path d="M${sx + 3} ${sy - 10} L${155} ${48 - L}" stroke="${P.accent}" stroke-width="2.5" stroke-linecap="round"/>` : ''}
    <path d="M${sx} ${sy} L${P.fx} ${cy}" stroke="#111827" stroke-width="${P.springs === 'big' ? 10 : 8}" stroke-linecap="round"/>
    ${coil(sx + 1, sy + 3, sx + (P.fx - sx) * 0.7, sy + (cy - sy) * 0.7, P.springs === 'big' ? 9 : 7, P.spr, P.springs === 'big' ? 6 : 4.5, P.springs === 'big' ? 3.5 : 2.5)}
    <!-- guidon -->
    <path d="M${b0} ${barY + 2} Q152 ${barY - 4} ${b1} ${barY - 2}" stroke="#111827" stroke-width="${P.cross ? 8 : 7}" fill="none" stroke-linecap="round"/>
    ${P.cross ? `<path d="M${b0 + 10} ${barY - 6} L${b1 - 10} ${barY - 9}" stroke="#111827" stroke-width="3" stroke-linecap="round"/>` : ''}
    <rect x="${b0}" y="${barY - 3}" width="10" height="8" rx="3" fill="${c}"/><rect x="${b1 - 9}" y="${barY - 6}" width="10" height="8" rx="3" fill="${c}"/>
    ${P.signals ? `<circle cx="${b0 - 2}" cy="${barY + 1}" r="3.5" fill="#fb923c" stroke="#111827" stroke-width="1.2"/><circle cx="${b1 + 2}" cy="${barY - 2}" r="3.5" fill="#fb923c" stroke="#111827" stroke-width="1.2"/>` : ''}
    ${P.mirrors ? `<path d="M${b0 + 6} ${barY - 2} L${b0 + 2} ${barY - 14} M${b1 - 6} ${barY - 4} L${b1 - 2} ${barY - 16}" stroke="#111827" stroke-width="2"/><ellipse cx="${b0 + 1}" cy="${barY - 17}" rx="6" ry="4" fill="#94a3b8" stroke="#111827" stroke-width="1.5"/><ellipse cx="${b1 - 1}" cy="${barY - 19}" rx="6" ry="4" fill="#94a3b8" stroke="#111827" stroke-width="1.5"/>` : ''}
    <rect x="${P.R > 28 ? 144 : 146}" y="${barY - 11}" width="${P.R > 28 ? 22 : 18}" height="10" rx="2.5" fill="#111827" stroke="${c}" stroke-width="1.5"/>
    <text x="${P.R > 28 ? 155 : 155}" y="${barY - 3}" font-size="7" font-weight="700" text-anchor="middle" fill="#38bdf8" font-family="Arial">${Z.speed()}</text>
    ${lights[P.light]}
    <!-- plateau -->
    <path d="M${A + 4} ${t} L${A + 22} ${t + 4} L${B - 12} ${t + 2} L${B} ${t + 10} L${B - 6} ${bt - 2} L${A + 14} ${bt} L${A} ${t + 14} Z" fill="${deck}" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M${A + 20} ${t + 10} L${B - 10} ${t + 8} L${B - 14} ${t + 14} L${A + 18} ${t + 16} Z" fill="${band}"/>
    ${two ? `<path d="M${B - 50} ${t + 4} l14 0 l-10 ${P.th + 4} l-14 0 z M${B - 32} ${t + 4} l8 0 l-10 ${P.th + 4} l-8 0 z" fill="${c}"/>` : ''}
    ${P.accent ? `<path d="M${A + 22} ${t + 5} L${B - 14} ${t + 3}" stroke="${P.accent}" stroke-width="3" stroke-linecap="round"/>` : ''}
    ${P.battery ? `<rect x="${A + 30}" y="${bt - 1}" width="${B - A - 60}" height="${P.R > 28 ? 10 : 7}" rx="3" fill="#374151" stroke="#111827" stroke-width="1.5"/>` : ''}
    <text x="${(A + B) / 2}" y="${bt - 4}" font-size="${M.id === 'g2' ? 7.5 : 9}" font-weight="700" text-anchor="middle" fill="${label}" font-family="Arial" letter-spacing="1">${M.label}</text>
    <!-- aileron arrière + bras arrière + suspension arrière -->
    <path d="M${A - 4} ${t} L${A + 18} ${t - 4} L${A + 22} ${t + 4} L${A + 4} ${t + 6} Z" fill="#111827"/>
    <path d="M${A + 30} ${bt - 2} L${P.rx} ${cy}" stroke="#111827" stroke-width="${P.springs === 'big' ? 10 : 8}" stroke-linecap="round"/>
    ${P.springs !== 'front' ? coil(A + 44, t + 6, A + 28, bt + 2, P.springs === 'big' ? 7 : 5, P.spr, P.springs === 'big' ? 5 : 3.5, P.springs === 'big' ? 3.5 : 2.5) : ''}
    <!-- garde-boue -->
    ${F}
    <!-- roues -->
    ${wheelG(P.rx)}
    ${wheelG(P.fx)}
    <g transform="translate(0 ${-L})">${kid}</g>
  </svg>`;
};

/* Loulou le chat (assis, de face) */
/* Les 3 chats de la maison, dessinés d'après les photos :
   - Loulou : noir et blanc, masque noir, bande blanche jusqu'au nez, yeux vert-jaune
   - Moezeh : tigré gris-brun ET blanc (poitrail, ventre, museau, pattes blancs), yeux verts
   - Isis : tigrée brun-gris, museau et menton blancs, pattes rousses, yeux verts, collier gris
   - Doudou : tigrée brun doré aux reflets roux, menton clair, queue annelée, yeux vert-jaune */
Z.CATS = {
  loulou: { name: 'Loulou', fur: '#1c1c1f', mask: '#1c1c1f', face: '#f7f7f5', bib: '#f7f7f5', paw: '#f7f7f5', stripe: null, eye: '#c4c25a', nose: '#e79a9a', blaze: true },
  moezeh: { name: 'Moezeh', fur: '#7a7266', mask: '#7a7266', face: '#f7f7f5', bib: '#f7f7f5', paw: '#f7f7f5', stripe: '#3a342d', eye: '#8fb35a', nose: '#e8a3a3', blaze: true },
  isis: { name: 'Isis', fur: '#8b7655', mask: '#8b7655', face: '#8b7655', bib: '#f3eee4', paw: '#c98b4e', stripe: '#3b3022', eye: '#86a85c', nose: '#d98c84', blaze: false, ginger: '#b98b54' },
  doudou: { name: 'Doudou', fur: '#9a7a4e', mask: '#9a7a4e', face: '#9a7a4e', bib: '#e6d3ae', paw: '#a8875a', stripe: '#4a3a26', eye: '#b9b552', nose: '#d99a8a', blaze: false, ginger: '#c48a4a' }
};
/* ---------- Franklin, la tortue (d'après la photo : tortue d'Hermann) ----------
   Carapace noire en dôme, écailles bordées de jaune, tête et pattes beiges écailleuses. */
Z.art.franklin = function ({ mood = 'happy' } = {}) {
  const Y = '#e6c463', K = '#1f1a14', S = '#d6c393', SD = '#a8956a';
  const scute = (d, cx, cy) => `<path d="${d}" fill="#2a2219" stroke="${Y}" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="${cx}" cy="${cy}" rx="5" ry="4" fill="${Y}" opacity=".85"/>`;
  const eye = (x) => mood === 'think'
    ? `<path d="M${x - 6} 83 q6 -4 12 0" stroke="#3b2f1e" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${x}" cy="82" r="7" fill="#fff" stroke="#3b2f1e" stroke-width="1.5"/><circle cx="${x + 1}" cy="83" r="4" fill="#2b1d10"/><circle cx="${x + 2.5}" cy="81" r="1.5" fill="#fff"/>`;
  return `<svg viewBox="0 -4 120 134" class="cat-svg" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="60" cy="124" rx="48" ry="5" fill="rgba(0,0,0,.18)"/>
    <ellipse cx="22" cy="113" rx="13" ry="10" fill="${S}"/><ellipse cx="98" cy="113" rx="13" ry="10" fill="${S}"/>
    <path d="M14 119 l-2 4 M20 121 v4 M26 121 l2 4 M94 121 l-2 4 M100 121 v4 M106 119 l2 4" stroke="#7a6a48" stroke-width="2" stroke-linecap="round"/>
    <circle cx="18" cy="109" r="2" fill="${SD}"/><circle cx="25" cy="112" r="2" fill="${SD}"/><circle cx="95" cy="110" r="2" fill="${SD}"/><circle cx="101" cy="113" r="2" fill="${SD}"/>
    <path d="M6 100 Q6 18 60 16 Q114 18 114 100 Z" fill="${K}"/>
    ${scute('M46 24 L74 24 L80 40 L60 50 L40 40 Z', 60, 35)}
    ${scute('M14 66 Q16 44 36 36 L50 54 L44 80 L12 82 Z', 30, 62)}
    ${scute('M106 66 Q104 44 84 36 L70 54 L76 80 L108 82 Z', 90, 62)}
    ${scute('M44 58 L60 52 L76 58 L74 72 L46 72 Z', 60, 63)}
    <path d="M7 92 Q60 106 113 92 L113 101 Q60 114 7 101 Z" fill="${Y}"/>
    <path d="M20 96 v8 M34 99 v9 M48 101 v9 M72 101 v9 M86 99 v9 M100 96 v8" stroke="${K}" stroke-width="3"/>
    <rect x="47" y="84" width="26" height="22" rx="8" fill="${S}"/>
    <ellipse cx="60" cy="84" rx="24" ry="19" fill="${S}"/>
    <path d="M40 76 Q60 58 80 76 Q70 70 60 70 Q50 70 40 76 Z" fill="${SD}"/>
    <path d="M48 70 l4 3 M56 67 l2 4 M64 67 l-2 4 M72 70 l-4 3" stroke="#8a7a55" stroke-width="1.6" stroke-linecap="round"/>
    ${eye(51)}${eye(69)}
    <ellipse cx="44" cy="92" rx="4" ry="2.5" fill="#f2a7a0" opacity=".6"/><ellipse cx="76" cy="92" rx="4" ry="2.5" fill="#f2a7a0" opacity=".6"/>
    <path d="M51 94 q9 7 18 0" stroke="#5b4a2e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </svg>`;
};

/* ---------- Les 3 poules, toujours ensemble : Coquillette (la noire), Omelette (la grise), Cacahuète (la petite rousse).
   Elles sont sur 3 ateliers, et sur chacun c'est une autre qui mène la danse (devant, en grand) :
   divisions = Coquillette, mesures = Cacahuète, lire et écrire = Omelette. ---------- */
Z.POULES = {
  coquillette: { name: 'Coquillette', body: '#1f2026', wing: '#3a3d4a', shade: '#0b0c10' },
  omelette: { name: 'Omelette', body: '#9ca3af', wing: '#c7ccd3', shade: '#6b7280' },
  cacahuete: { name: 'Cacahuète', body: '#c2581c', wing: '#e8843f', shade: '#7c2d12' }
};
/* narrateur 'poules_<cheffe>' : la cheffe devant au milieu, les deux autres derrière */
Z.art.poules = function ({ mood = 'happy', lead = 'coquillette' } = {}) {
  const autres = ['coquillette', 'omelette', 'cacahuete'].filter(x => x !== lead);
  return Z.pouleSvg([[-4, 0.78, false, autres[0], null, 10], [124, 0.78, true, autres[1], null, 10], [24, 1.02, false, lead, null, 2]], mood);
};
/* une poule seule (garage) */
Z.art.poule = function (id, { acc, mood = 'happy' } = {}) {
  return Z.pouleSvg([[24, 1.2, false, id, acc]], mood, -12);
};
Z.pouleSvg = function (list, mood, dy = 0) {
  const poule = (tx, sc, flip, body, wing, shade, acc, ty = 0) => {
    const eye = mood === 'think'
      ? `<path d="M37 31 q4 -3 8 0" stroke="#111" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
      : `<circle cx="41" cy="31" r="4.6" fill="#fff"/><circle cx="42" cy="31.5" r="2.8" fill="#111"/><circle cx="43" cy="30" r="1" fill="#fff"/>`;
    return `<g transform="translate(${tx} ${ty}) scale(${flip ? -sc : sc} ${sc})">
      <path d="M8 66 Q-6 48 4 36 Q10 50 16 52 Q8 40 14 30 Q20 46 26 54 Z" fill="${shade}"/>
      <ellipse cx="30" cy="70" rx="25" ry="21" fill="${body}"/>
      <path d="M14 66 Q28 56 40 68 Q30 84 16 76 Z" fill="${wing}"/>
      <path d="M18 70 q8 -3 14 2 M18 75 q8 -2 12 2" stroke="${shade}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M30 92 v12 M38 91 v13" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M25 104 h10 M33 104 h10" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      <path d="M36 56 Q30 36 38 26" stroke="${body}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <circle cx="40" cy="32" r="13" fill="${body}"/>
      <path d="M32 21 q2 -9 6 -3 q3 -8 6 -1 q4 -6 5 3 q-8 4 -17 1 Z" fill="#dc2626"/>
      <path d="M51 31 l10 4 l-10 4 Z" fill="#fbbf24" stroke="#b45309" stroke-width="1"/>
      <path d="M50 40 q3 8 -2 9 q-4 -2 -1 -9 Z" fill="#dc2626"/>
      ${eye}
      <circle cx="47" cy="38" r="2.4" fill="#f9a8a8" opacity=".7"/>
      ${acc && acc !== 'aucun' ? `<g transform="translate(${acc === 'lunettes' ? '4 6' : (acc === 'bandana' || acc === 'noeud') ? '5 12' : '10 6'}) scale(.5)">${Z.catAcc(acc)}</g>` : ''}
    </g>`;
  };
  return `<svg viewBox="0 -4 120 134" class="cat-svg" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="60" cy="110" rx="46" ry="5" fill="rgba(0,0,0,.18)"/>
    <g transform="translate(0 ${dy})">
    ${list.map(([tx, sc, flip, id, acc, ty]) => { const c = Z.POULES[id]; return poule(tx, sc, flip, c.body, c.wing, c.shade, acc || Z.state.equip[Z.catKey(id)] || 'aucun', ty); }).join('')}
    </g>
  </svg>`;
};

/* ---------- Zaptan, le border collie (noir et blanc) : le permis trottinette ----------
   Tête noire avec liste blanche, museau et poitrail blancs, oreilles mi-dressées
   dont la pointe retombe, yeux marron, petite langue rose. Tête centrée comme celle
   des chats (60,52) pour que les accessoires du garage lui aillent. */
Z.art.zaptan = function ({ acc, mood = 'happy' } = {}) {
  const K = '#17171b', W = '#f8f8f6', G = '#d9d9d4';
  const a = acc || Z.state.equip[Z.catKey('zaptan')] || 'aucun';
  const eye = (x) => mood === 'think'
    ? `<path d="M${x - 6} 52 q6 -4 12 0" stroke="#3b2416" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="51" rx="6" ry="6.6" fill="#6b3f1d"/><circle cx="${x}" cy="51.5" r="3.4" fill="#1a0f08"/><circle cx="${x + 2}" cy="48.6" r="1.9" fill="#fff"/>`;
  return `<svg viewBox="0 -4 120 134" class="cat-svg" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="60" cy="124" rx="40" ry="5" fill="rgba(0,0,0,.18)"/>
    <!-- queue en panache, bout blanc -->
    <path class="tail" d="M86 114 q30 -2 26 -34 q-2 -8 -8 -6 q2 22 -20 30 Z" fill="${K}"/>
    <path d="M112 80 q-2 -8 -8 -6 q1 6 0 10 q5 0 8 -4 Z" fill="${W}"/>
    <!-- corps -->
    <ellipse cx="60" cy="98" rx="32" ry="27" fill="${K}"/>
    <!-- collerette et poitrail blancs -->
    <path d="M34 84 Q60 72 86 84 Q84 112 72 124 L48 124 Q36 112 34 84 Z" fill="${W}"/>
    <path d="M44 96 q4 6 0 12 M76 96 q-4 6 0 12 M56 104 q4 5 0 10 M64 104 q-4 5 0 10" stroke="${G}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <!-- pattes avant blanches -->
    <rect x="40" y="102" width="15" height="20" rx="7" fill="${W}"/><rect x="65" y="102" width="15" height="20" rx="7" fill="${W}"/>
    <path d="M44 121 v-4 M48 121 v-4 M69 121 v-4 M73 121 v-4" stroke="${G}" stroke-width="1.6" stroke-linecap="round"/>
    <!-- oreilles mi-dressées, la pointe retombe vers l'extérieur -->
    <path d="M33 40 Q26 18 34 8 Q44 14 52 30 Z" fill="${K}"/>
    <path d="M34 8 Q24 8 20 18 Q28 15 33 17 Z" fill="${K}"/>
    <path d="M36 32 Q32 20 36 14 Q42 20 46 30 Z" fill="#6b5b5b"/>
    <path d="M87 40 Q94 18 86 8 Q76 14 68 30 Z" fill="${K}"/>
    <path d="M86 8 Q96 8 100 18 Q92 15 87 17 Z" fill="${K}"/>
    <path d="M84 32 Q88 20 84 14 Q78 20 74 30 Z" fill="#6b5b5b"/>
    <!-- tête noire -->
    <ellipse cx="60" cy="50" rx="30" ry="26" fill="${K}"/>
    <!-- liste blanche du front jusqu'au museau -->
    <path d="M56 24 Q60 22 64 24 L66 46 Q76 56 76 66 Q60 78 44 66 Q44 56 54 46 Z" fill="${W}"/>
    <!-- museau -->
    <ellipse cx="60" cy="66" rx="16" ry="11" fill="${W}"/>
    ${eye(46)}${eye(74)}
    <path d="M40 43 q6 -4 11 -1 M80 43 q-6 -4 -11 -1" stroke="#3a3a40" stroke-width="2" fill="none" stroke-linecap="round"/>
    <!-- truffe -->
    <ellipse cx="60" cy="59.5" rx="6.5" ry="4.6" fill="#111"/><ellipse cx="58" cy="58" rx="2" ry="1.2" fill="#fff" opacity=".6"/>
    <path d="M60 64 v4 M60 68 q-6 5 -11 1 M60 68 q6 5 11 1" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>
    <!-- langue -->
    <path d="M55 70 q5 1 10 0 q1 9 -5 10 q-6 -1 -5 -10 Z" fill="#f47a8c" stroke="#c2485c" stroke-width="1"/>
    <path d="M60 71 v5" stroke="#c2485c" stroke-width="1"/>
    <circle cx="42" cy="64" r="3.4" fill="#f9a8b4" opacity=".55"/><circle cx="78" cy="64" r="3.4" fill="#f9a8b4" opacity=".55"/>
    <!-- collier vert et médaille en os -->
    <path d="M38 80 Q60 90 82 80" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M54 88 h12 a2.5 2.5 0 1 1 0 4 a2.5 2.5 0 1 1 0 4 h-12 a2.5 2.5 0 1 1 0 -4 a2.5 2.5 0 1 1 0 -4 Z" fill="#facc15" stroke="#b45309" stroke-width="1"/>
    ${a !== 'aucun' ? Z.catAcc(a) : ''}
  </svg>`;
};

/* clé de rangement des accessoires : 'cat' pour Loulou, 'cat_moezeh', 'cat_doudou', 'cat_isis' */
Z.catKey = (id) => (!id || id === 'loulou') ? 'cat' : 'cat_' + id;
/* accessoire du garage, dessiné dans le repère d'une tête de chat (centre 60,52) */
Z.catAcc = function (a) {
  let extra = '';
  if (a === 'bandana') extra = `<path d="M38 78 L82 78 L60 96 Z" fill="#ef4444"/><circle cx="60" cy="84" r="3" fill="#fff"/>`;
  if (a === 'lunettes') extra = `<rect x="36" y="46" width="20" height="13" rx="5" fill="#111827" stroke="#facc15" stroke-width="2.5"/><rect x="64" y="46" width="20" height="13" rx="5" fill="#111827" stroke="#facc15" stroke-width="2.5"/><path d="M56 52 H64" stroke="#facc15" stroke-width="3"/>`;
  if (a === 'couronne') extra = `<path d="M40 22 L46 8 L53 18 L60 4 L67 18 L74 8 L80 22 Z" fill="#facc15" stroke="#b45309" stroke-width="2"/>`;
  if (a === 'noeud') extra = `<path d="M47 84 l13 6 l-13 6 z M73 84 l-13 6 l13 6 z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.2"/><circle cx="60" cy="90" r="3.5" fill="#991b1b"/>`;
  if (a === 'casquette') extra = `<path d="M36 30 a24 19 0 0 1 48 0 z" fill="#2563eb" stroke="#1e3a8a" stroke-width="2"/><path d="M34 30 h54 q-4 7 -28 6 q-22 0 -26 -6z" fill="#1e40af"/><circle cx="60" cy="13" r="2.5" fill="#1e3a8a"/>`;
  if (a === 'chapeau') extra = `<path d="M44 22 L48 -2 L72 -2 L76 22 Z" fill="#111827"/><rect x="34" y="20" width="52" height="6" rx="3" fill="#111827"/><rect x="46" y="14" width="28" height="5" fill="#7c3aed"/><path d="M64 4 l2 4 l4 0 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 0z" fill="#facc15"/>`;
  if (a === 'casque') extra = `<path d="M34 30 a26 22 0 0 1 52 0 z" fill="${Z.colorOf(Z.state.equip.color)}" stroke="#374151" stroke-width="2"/>`;
  return extra;
};
Z.art.cat = function ({ acc, mood = 'happy', who } = {}) {
  const id = who || 'loulou';
  if (id === 'franklin') return Z.art.franklin({ mood });
  if (/^poules/.test(id)) return Z.art.poules({ mood, lead: id.split('_')[1] || 'coquillette' });
  if (id === 'zaptan') return Z.art.zaptan({ acc, mood });
  if (Z.POULES[id]) return Z.art.poule(id, { acc, mood });
  const k = Z.CATS[id] || Z.CATS.loulou;
  const a = acc || Z.state.equip[Z.catKey(id)] || 'aucun';
  const extra = Z.catAcc(a);
  const eye = (x) => `<ellipse cx="${x}" cy="53" rx="6.5" ry="7.5" fill="${k.eye}"/><ellipse cx="${x}" cy="53" rx="2.4" ry="6" fill="#111"/><circle cx="${x + 2}" cy="50" r="1.8" fill="#fff"/>`;
  const eyes = mood === 'think'
    ? `<path d="M42 54 q6 -4 12 0 M66 54 q6 -4 12 0" stroke="${k.eye}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : eye(48) + eye(72);
  const st = k.stripe;
  // rayures du corps, de la queue et du front (chats tigrés)
  const bodyStripes = st ? `<path d="M32 88 q8 4 6 14 M88 88 q-8 4 -6 14 M30 102 q8 2 8 12 M90 102 q-8 2 -8 12" stroke="${st}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>` : '';
  const tailRings = st ? `<path d="M96 108 l6 -5 M104 100 l7 -2 M108 90 l7 1 M108 80 l7 3" stroke="${st}" stroke-width="4" stroke-linecap="round"/>` : '';
  const foreheadM = st ? `<path d="M50 30 l4 10 l6 -8 l6 8 l4 -10 M40 38 l7 5 M80 38 l-7 5 M60 26 v8" stroke="${st}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  const cheekStripes = st ? `<path d="M30 56 l8 1 M31 62 l7 -1 M90 56 l-8 1 M89 62 l-7 -1" stroke="${st}" stroke-width="2.5" stroke-linecap="round"/>` : '';
  const ginger = k.ginger ? `<ellipse cx="44" cy="92" rx="10" ry="7" fill="${k.ginger}" opacity=".7"/><ellipse cx="80" cy="100" rx="9" ry="8" fill="${k.ginger}" opacity=".6"/><ellipse cx="72" cy="34" rx="8" ry="5" fill="${k.ginger}" opacity=".55"/>` : '';
  // tête : masque coloré + bande blanche (Loulou, Moezeh) ou tête tigrée avec museau clair (Doudou)
  const head = k.blaze
    ? `<ellipse cx="60" cy="52" rx="32" ry="28" fill="${k.face}"/>
       <path d="M28 54 Q27 24 60 24 Q93 24 92 54 Q88 64 82 66 Q76 60 67 47 L60 31 L53 47 Q44 60 38 66 Q31 63 28 54 Z" fill="${k.mask}"/>`
    : `<ellipse cx="60" cy="52" rx="32" ry="28" fill="${k.face}"/>
       <ellipse cx="60" cy="68" rx="15" ry="10" fill="${k.bib}"/>`;
  const collar = id === 'doudou' ? `<path d="M38 80 Q60 90 82 80" stroke="#ec4899" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="88" r="4.5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/>`
    : id === 'isis' ? `<path d="M38 80 Q60 90 82 80" stroke="#9ca3af" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="88" r="4" fill="#e5e7eb" stroke="#6b7280" stroke-width="1"/>`
    : id === 'moezeh' ? `<path d="M38 80 Q60 90 82 80" stroke="#2563eb" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="55" y="84" width="10" height="9" rx="2" fill="#facc15" stroke="#b45309" stroke-width="1"/><text x="60" y="91.5" font-size="7" font-weight="700" text-anchor="middle" fill="#7c2d12" font-family="Arial">×</text>` : '';
  return `<svg viewBox="0 -4 120 134" class="cat-svg" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="60" cy="124" rx="38" ry="5" fill="rgba(0,0,0,.18)"/>
    <path class="tail" d="M88 112 q30 -6 22 -36" stroke="${k.fur}" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${tailRings}
    <ellipse cx="60" cy="96" rx="32" ry="28" fill="${k.fur}"/>
    ${ginger}${bodyStripes}
    <ellipse cx="60" cy="104" rx="20" ry="21" fill="${k.bib}"/>
    <path d="M30 34 L36 8 L52 26 Z" fill="${k.mask}"/><path d="M90 34 L84 8 L68 26 Z" fill="${k.mask}"/>
    <path d="M35 30 L38 15 L47 26 Z" fill="#f2b3b3"/><path d="M85 30 L82 15 L73 26 Z" fill="#f2b3b3"/>
    ${head}
    ${foreheadM}${cheekStripes}
    ${eyes}
    <path d="M56 63 h8 l-4 5 z" fill="${k.nose}"/>
    <path d="M60 68 q-5 6 -10 2 M60 68 q5 6 10 2" stroke="#6b6b6b" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M20 62 h20 M20 69 l20 -3 M100 62 h-20 M100 69 l-20 -3" stroke="#9ca3af" stroke-width="1.4"/>
    <ellipse cx="44" cy="122" rx="10" ry="6" fill="${k.paw}"/><ellipse cx="76" cy="122" rx="10" ry="6" fill="${k.paw}"/>
    ${collar}
    ${extra}
  </svg>`;
};
Z.svg = (str, cls = '') => Z.h('div', { class: 'art ' + cls, html: str });

/* Bulle de Loulou qui parle (texte affiché + lu à voix haute) */
Z.loulouSays = function (text, { speak = true, mood, who } = {}) {
  if (speak) Z.speak(text);
  return Z.h('div', { class: 'loulou-says' },
    Z.svg(Z.art.cat({ mood, who: who || Z.narrator }), 'mini-cat'),
    Z.h('div', { class: 'bubble' }, Z.h('span', null, text), Z.ear(text)));
};

/* ---------- Portraits de la famille (dessinés d'après les photos) ---------- */
Z.art.face = function (id) {
  const skin = '#f3cdb0', skinD = '#e3b494';
  const base = (shirt, extraTop = '', hairBack = '', hairFront = '', eyes = '#4a2c1a', brows = '#3b2416', browW = 3) => `
  <svg viewBox="0 0 120 130" class="face-svg" xmlns="http://www.w3.org/2000/svg">
    ${hairBack}
    <path d="M14 130 Q16 100 44 96 L76 96 Q104 100 106 130 Z" fill="${shirt}"/>
    <rect x="50" y="80" width="20" height="20" rx="6" fill="${skinD}"/>
    <ellipse cx="33" cy="60" rx="6" ry="9" fill="${skinD}"/><ellipse cx="87" cy="60" rx="6" ry="9" fill="${skinD}"/>
    <ellipse cx="60" cy="56" rx="26" ry="31" fill="${skin}"/>
    <ellipse cx="50" cy="59" rx="3.4" ry="4" fill="${eyes}"/><ellipse cx="70" cy="59" rx="3.4" ry="4" fill="${eyes}"/>
    <circle cx="51.2" cy="57.6" r="1.2" fill="#fff"/><circle cx="71.2" cy="57.6" r="1.2" fill="#fff"/>
    <path d="M43 50 q7 -4 13 -1 M64 49 q6 -3 13 1" stroke="${brows}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>
    <path d="M60 60 q-3 9 1 11" stroke="${skinD}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M51 76 q9 6 18 0" stroke="#a0453a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="45" cy="70" r="4" fill="#f4a7a0" opacity=".45"/><circle cx="75" cy="70" r="4" fill="#f4a7a0" opacity=".45"/>
    ${hairFront}
    ${extraTop}
  </svg>`;

  if (id === 'charlie') {
    // cheveux plaqués en arrière avec chignon, lunettes rondes dorées, barbe courte, débardeur blanc, chaîne
    const hairBack = `<circle cx="60" cy="14" r="9" fill="#4a3426"/>`;
    const hairFront = `<path d="M34 50 Q32 20 60 20 Q88 20 86 50 Q82 34 60 32 Q38 34 34 50 Z" fill="#4a3426"/>
      <path d="M44 28 q16 -6 32 0" stroke="#6b4c36" stroke-width="1.5" fill="none"/>`;
    const beard = `<path d="M35 64 Q38 90 60 90 Q82 90 85 64 Q80 82 60 83 Q40 82 35 64 Z" fill="#7a5a3f" opacity=".55"/>
      <path d="M50 72 q10 -3 20 0" stroke="#7a5a3f" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>`;
    const glasses = `<circle cx="49" cy="59" r="8.5" fill="rgba(255,255,255,.15)" stroke="#c9a54a" stroke-width="1.8"/>
      <circle cx="71" cy="59" r="8.5" fill="rgba(255,255,255,.15)" stroke="#c9a54a" stroke-width="1.8"/>
      <path d="M57.5 58 q2.5 -2 5 0 M40.5 57 L33 55 M79.5 57 L87 55" stroke="#c9a54a" stroke-width="1.6" fill="none"/>`;
    const shirt = `<path d="M30 130 L36 102 Q60 112 84 102 L90 130 Z" fill="#f5f0e6"/>`;
    const chain = `<path d="M46 98 Q60 116 74 98" stroke="#c0c4c8" stroke-width="2.4" fill="none" stroke-dasharray="2 1.5"/>
      <rect x="28" y="62" width="4" height="8" rx="2" fill="#fff" stroke="#d1d5db"/>`;
    return base(skin, beard + glasses + shirt + chain, hairBack, hairFront, '#5a3d2a', '#4a3426', 2.6);
  }
  if (id === 'gabriel') {
    // grosses boucles foncées avec mèches cuivrées, sourcils épais, boucle d'oreille, t-shirt noir à éclair rouge
    let curls = '';
    const pts = [[34, 40], [40, 28], [50, 20], [62, 17], [74, 21], [84, 30], [88, 42], [30, 54], [90, 56], [44, 34], [58, 28], [72, 30], [32, 68], [88, 70]];
    pts.forEach(([x, y], i) => { curls += `<circle cx="${x}" cy="${y}" r="${i > 11 ? 7 : 11}" fill="#2e2522"/>`; });
    // reflets cuivrés : de petites mèches sur quelques boucles (pas d'arc continu qui ferait un bandeau)
    const copper = [[44, 22], [66, 13], [82, 24], [32, 36], [90, 40], [56, 22]].map(([x, y]) => `<path d="M${x - 5} ${y + 2} q5 -6 10 0" stroke="#c4622f" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join('');
    const fringe = [[38, 38, 8], [47, 31, 9], [58, 28, 10], [70, 29, 10], [80, 35, 8], [86, 43, 6], [34, 46, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2e2522"/>`).join('');
    const extra = `<circle cx="88" cy="66" r="1.8" fill="#e5e7eb" stroke="#9ca3af" stroke-width=".6"/>
      <path d="M52 112 l8 -9 l-2 7 l8 -1 l-9 11 l2 -7 z" fill="#ef4444"/>
      <circle cx="36" cy="118" r="2" fill="#ef4444"/><circle cx="84" cy="114" r="2" fill="#fff"/><circle cx="90" cy="122" r="1.5" fill="#fff"/>`;
    return base('#151515', extra, curls, fringe + copper, '#3b2416', '#2e2522', 4);
  }
  if (id === 'cecile') {
    // Maman : longs cheveux châtains ondulés avec petites mèches blondes, yeux marron, tunique blanche brodée terracotta
    const hairBack = `<path d="M30 50 Q24 18 60 16 Q96 18 92 52 Q98 80 96 104 Q90 116 80 112 Q86 90 80 70 L40 70 Q34 90 40 112 Q28 116 24 104 Q22 80 30 50 Z" fill="#5b3a24"/>
      <path d="M28 70 q-4 18 4 34 M92 70 q4 18 -4 34" stroke="#e6c07a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M33 78 q-3 14 3 28 M87 78 q3 14 -3 28" stroke="#f2d898" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    const hairFront = `<path d="M34 52 Q30 22 62 20 Q90 22 86 50 Q80 34 64 32 Q50 36 40 46 Q37 50 34 52 Z" fill="#5b3a24"/>
      <path d="M44 30 q12 -8 30 -4 M40 38 q8 -8 16 -8 M66 26 q12 2 17 14 M52 25 q-10 4 -14 12" stroke="#e6c07a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M58 23 q10 -2 18 4 M46 34 q6 -5 12 -5" stroke="#f5dea3" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M29 46 Q25 66 32 86 L38 84 Q33 66 37 48 Z" fill="#5b3a24"/><path d="M91 46 Q95 66 88 86 L82 84 Q87 66 83 48 Z" fill="#5b3a24"/>
      <path d="M31 52 q-2 16 3 30 M89 52 q2 16 -3 30" stroke="#e6c07a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const tunic = `<path d="M48 97 L60 118 L72 97" fill="#f3cdb0"/>
      <path d="M46 96 L60 120 L74 96" stroke="#b5643c" stroke-width="3" fill="none"/>
      <path d="M42 97 L60 126 L78 97" stroke="#b5643c" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>
      <path d="M24 124 q6 -8 12 -2 M88 120 q6 -6 10 2" stroke="#b5643c" stroke-width="2" fill="none"/>
      <circle cx="33" cy="70" r="1.6" fill="#7c4a2d"/>`;
    return base('#f7f2e8', tunic, hairBack, hairFront, '#4a2c1a', '#5b3a24', 2.4);
  }
  // Jasmin (Zouzou) : cheveux châtain foncé avec frange sur le côté, yeux marron, maillot n°10
  const hair = `<path d="M33 54 Q30 22 60 22 Q90 22 87 54 Q84 40 72 38 Q58 44 40 40 Q35 46 33 54 Z" fill="#3b2416"/>
    <path d="M48 32 q14 10 34 4" stroke="#2a180d" stroke-width="2" fill="none"/>`;
  const num = `<text x="60" y="124" font-size="18" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">10</text>`;
  return base('#1d4ed8', num, '', hair, '#4a2c1a', '#3b2416', 2.8);
};

/* Un membre de la famille qui encourage (bulle + voix) */
/* Voix de la famille : Maman naturelle, Charlie et Gabriel avec des voix d'hommes (graves sans excès ; Gabriel, plus jeune, un peu moins grave) */
Z.FAMILY_VOICE = { cecile: { pitch: 0.95 }, charlie: { pitch: 0.72, rate: 0.95, male: true }, gabriel: { pitch: 0.82, rate: 0.98, male: true } };
Z.familySays = function (id, text, { speak = true } = {}) {
  const fv = Z.FAMILY_VOICE[id] || { pitch: 0.95 };
  if (speak) Z.speak(text, fv);
  return Z.h('div', { class: 'loulou-says' },
    Z.svg(Z.art.face(id), 'mini-cat'),
    Z.h('div', { class: 'bubble' }, Z.h('span', null, text), Z.ear(text, fv)));
};

/* ---------- Typographie française : la ponctuation ne commence jamais une ligne ----------
   Partout dans la page (même le texte ajouté plus tard), l'espace avant ? ! : ; » % € ) … . ,
   et après « ( devient une espace insécable : le signe reste collé au mot qui le précède. */
(function () {
  const AVANT = /[ \t\n]+(?=[?!:;»%€)….,])/g, APRES = /([«(])[ \t\n]+/g, NB = ' ';
  const SAUTE = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1 };
  function fixe(n) {
    const p = n.parentNode;
    if (!p || SAUTE[p.nodeName] || (p.closest && p.closest('[contenteditable]'))) return;
    const t = n.data.replace(AVANT, NB).replace(APRES, '$1' + NB);
    /* « Bonjour » et « ! » dans deux morceaux de texte voisins */
    const prev = n.previousSibling;
    if (/^[?!:;»…]/.test(t) && prev && prev.nodeType === 3 && /[ \t]$/.test(prev.data)) prev.data = prev.data.replace(/[ \t]+$/, NB);
    if (t !== n.data) n.data = t;
  }
  function parcourt(root) {
    if (root.nodeType === 3) return fixe(root);
    if (root.nodeType !== 1 || SAUTE[root.nodeName]) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const l = [];
    while (w.nextNode()) l.push(w.currentNode);
    l.forEach(fixe);
  }
  function demarre() {
    parcourt(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') fixe(m.target); else m.addedNodes.forEach(parcourt);
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) demarre(); else document.addEventListener('DOMContentLoaded', demarre);
})();
