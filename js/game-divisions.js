/* =========================================================
   JEU 7 — L'ATELIER DES DIVISIONS (avec les 3 poules : Coquillette mène, Omelette et Cacahuète aident)
   ---------------------------------------------------------
   Programme de CM1 : division posée d'un entier par un nombre à un
   chiffre ; sens de la division (partage, groupement) ; quotient et reste
   (17 = (3 × 5) + 2) ; le reste est toujours plus petit que le diviseur.
   5 étapes, de la manipulation à la division posée :
     1. Les 4 mots      : dividende, diviseur, quotient, reste
     2. Je partage      : distribuer des boulons dans des boîtes
     3. Combien de fois ? « Dans 29, combien de fois 6 ? » (avec la table)
     4. Je pose         : la division euclidienne posée, pas à pas, + la preuve
     5. Problèmes       : partage ou paquets, quotient et reste dans une histoire
   Couleurs fixes (repères pour un dys) : dividende bleu, diviseur orange,
   quotient vert, reste rouge.
   ========================================================= */
(function () {
  const h = Z.h;
  const WORDS = {
    dividende: { c: 'c-dividende', def: 'le nombre que je partage' },
    diviseur: { c: 'c-diviseur', def: 'en combien je partage, ou la taille des paquets' },
    quotient: { c: 'c-quotient', def: 'combien dans chaque part' },
    reste: { c: 'c-reste', def: 'ce qui reste à la fin. Il est toujours plus petit que le diviseur' }
  };
  const ETAPES = [
    { n: 1, ico: '📖', t: 'Les 4 mots', s: 'Dividende, diviseur, quotient, reste' },
    { n: 2, ico: '🔩', t: 'Je partage', s: 'Je distribue les boulons dans les boîtes' },
    { n: 3, ico: '🔎', t: 'Combien de fois ?', s: 'Dans 29, combien de fois 6 ?' },
    { n: 4, ico: '✏️', t: 'Je pose la division', s: 'Pas à pas, avec la preuve' },
    { n: 5, ico: '🕵️', t: 'Problèmes de partage', s: 'Loulou, les croquettes et les boulons' }
  ];
  const dv = () => { if (!Z.state.div) Z.state.div = { done: {} }; return Z.state.div; };
  const parle = (N, d) => `${N} divisé par ${d}`;
  const pl = (n, mot) => `${n} ${n > 1 ? mot : mot.replace(/s$/, '')}`;
  const tw = (w, txt) => h('b', { class: WORDS[w].c }, txt);

  Z.divBadge = () => { const n = Object.keys(dv().done).length; return n ? `⭐ ${n} / 5` : 'Nouveau !'; };

  /* ---------- l'algorithme de la division posée ---------- */
  function etapesDe(N, d) {
    const D = String(N).split('').map(Number);
    let pos = 0, X = D[0];
    while (X < d && pos < D.length - 1) { pos++; X = X * 10 + D[pos]; }
    const st = [];
    for (;;) {
      const q = Math.floor(X / d), p = q * d, r = X - p;
      st.push({ X, e: pos, q, p, r });
      if (pos >= D.length - 1) break;
      pos++; X = r * 10 + D[pos];
    }
    return { D, st, prise: st[0].e + 1 };
  }
  const rand = (a, b) => a + Z.rand(b - a + 1);

  /* ---------- la potence (dessin de la division posée) ----------
     P = { N, d, st, D, upto: { i, ph, abaisse }, q: '…', hl: 'partiel' | role, roles: true } */
  function potence(P) {
    const n = P.D.length, cols = n + 1;
    const rows = [];
    const row = () => Array.from({ length: cols }, () => ({ t: '' }));
    const r0 = row(); P.D.forEach((x, k) => { r0[k + 1] = { t: String(x), k }; });
    rows.push({ cells: r0, role: 'dividende' });
    const u = P.upto;
    P.st.forEach((s, i) => {
      if (i > u.i) return;
      const end = s.e + 1;
      if (i < u.i || u.ph >= 2) {
        const pr = row(), ps = String(s.p), start = end - ps.length + 1;
        ps.split('').forEach((c, k) => { pr[start + k] = { t: c, ul: true }; });
        pr[start - 1] = { t: '−', ul: true };
        rows.push({ cells: pr, role: 'produit' });
      }
      if (i < u.i || u.ph >= 3) {
        const rr = row(), rs = String(s.r), start = end - rs.length + 1;
        rs.split('').forEach((c, k) => { rr[start + k] = { t: c }; });
        const last = i === P.st.length - 1;
        if (!last && (i < u.i || u.abaisse)) rr[end + 1] = { t: String(P.D[s.e + 1]), down: i === u.i };
        rows.push({ cells: rr, role: last ? 'reste' : 'partiel', i });
      }
    });
    const left = h('div', { class: 'pot-left' }, rows.map((R, ri) => {
      let hl = false;
      if (P.hl === 'partiel') {
        if (u.i === 0 && ri === 0) hl = 'prise';
        else if (R.role === 'partiel' && R.i === u.i - 1) hl = 'row';
      } else if (P.hl && P.hl === R.role) hl = 'row';
      const el = h('div', { class: 'pot-row' + (hl === 'row' ? ' hl' : '') + (R.role === 'dividende' ? ' c-dividende' : R.role === 'reste' ? ' c-reste' : ''), 'data-role': R.role },
        R.cells.map((c, k) => h('span', {
          class: 'cell' + (c.ul ? ' ul' : '') + (c.down ? ' down' : '') + (hl === 'prise' && k >= 1 && k <= P.st[0].e + 1 ? ' hl' : '')
            + (P.abaisser != null && R.role === 'dividende' && c.k === P.abaisser ? ' a-abaisser' : ''),
          'data-k': c.k != null ? c.k : ''
        }, c.t)));
      return el;
    }));
    const right = h('div', { class: 'pot-right' },
      h('div', { class: 'pot-d c-diviseur' + (P.hl === 'diviseur' ? ' hl' : ''), 'data-role': 'diviseur' }, String(P.d)),
      h('div', { class: 'pot-q c-quotient' + (P.hl === 'quotient' ? ' hl' : ''), 'data-role': 'quotient' }, P.q || ' '));
    return h('div', { class: 'potence' + (P.mono ? ' mono' : '') }, left, right);
  }
  /* potence complète (tout est écrit) */
  const potenceFinie = (N, d, extra = {}) => {
    const E = etapesDe(N, d);
    return potence(Object.assign({ N, d, D: E.D, st: E.st, upto: { i: E.st.length - 1, ph: 3 }, q: E.st.map(s => s.q).join('').replace(/^0+(?=\d)/, '') }, extra));
  };

  /* ---------- outils communs ---------- */
  function choix(grid, values, bonne, onOk, aide) {
    let essais = 0;
    values.forEach(v => {
      const b = h('button', { class: 'choice', onclick: () => {
        if (grid.dataset.done || b.classList.contains('bad')) return;
        essais++;
        if (v === bonne) { grid.dataset.done = '1'; b.classList.add('good'); Z.sfx.good(); onOk(essais); }
        else {
          b.classList.add('bad'); Z.sfx.bad();
          if (essais >= 2) [...grid.children].forEach(x => { if (x._v === bonne) x.classList.add('hint-good'); });
          aide(v, essais);
        }
      } }, String(v));
      b._v = v;
      grid.appendChild(b);
    });
    if (values.length === 3 && values.every(v => typeof v === 'number')) grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    return grid;
  }
  const autour = (bonne, ecarts, min = 0, max = 999) => {
    const s = new Set([bonne]);
    for (const e of Z.shuffle(ecarts)) { const v = bonne + e; if (v >= min && v <= max) s.add(v); if (s.size >= 3) break; }
    return Z.shuffle([...s]);
  };
  const tableDe = (d, X) => h('div', { class: 'table-strip' },
    h('span', { class: 'ts-t' }, `Table de ${d} :`),
    Array.from({ length: 9 }, (_, k) => h('span', { class: 'ts' + (X != null && (k + 1) * d <= X && (k + 2) * d > X ? ' on' : '') }, String((k + 1) * d))));

  function fin(shell, n, erreurs, eclairs, lignes) {
    const s = dv(); s.done[n] = Math.max(s.done[n] || 0, erreurs <= 1 ? 3 : erreurs <= 4 ? 2 : 1); Z.save();
    Z.endScreen(shell, {
      medal: erreurs <= 1 ? '🥇' : erreurs <= 4 ? '🥈' : '🥉', kind: 'divisions', eclairs, xp: 20 + Math.max(0, 10 - erreurs * 2),
      title: erreurs <= 1 ? 'Champion de la division !' : 'Bravo, c’est réussi !',
      lines: [`${erreurs} erreur${erreurs > 1 ? 's' : ''}`].concat(lignes || []), detail: 'etape' + n,
      again: () => Z.go('divisions'), againLabel: '➗ Les étapes'
    });
  }

  /* ---------- MENU ---------- */
  Z.screens.divisions = function () {
    const shell = Z.shell({ title: 'Divisions' });
    shell.setSteps(0, 0);
    const s = dv(), next = (ETAPES.find(e => !s.done[e.n]) || ETAPES[3]).n;
    const t = `Cot cot ! Salut champion, c'est moi, Coquillette, la poule noire ! Ici, c'est moi la cheffe de l'atelier des divisions. Mes copines Omelette et Cacahuète m'aident : Omelette compte les boulons, et Cacahuète vérifie qu'il n'en reste pas trop. Diviser, c'est partager en parts égales, ou faire des paquets. On avance étape par étape : commence par l'étape ${next}.`;
    shell.root.append(h('h2', null, '➗ L’Atelier des Divisions'), Z.loulouSays(t),
      h('div', { class: 'col' }, ETAPES.map(e => h('button', {
        class: 'btn etape-div' + (e.n === next ? ' conseil' : ''),
        onclick: () => { Z.sfx.vroum(); Z.go('divEtape', e.n); }
      }, h('span', { class: 'ed-ico' }, e.ico),
        h('span', { class: 'grow' }, `${e.n}. ${e.t}`, h('small', null, e.s)),
        h('span', { class: 'ed-st' }, s.done[e.n] ? '⭐'.repeat(s.done[e.n]) : e.n === next ? '👉' : '')))));
  };

  /* ---------- 1. LES 4 MOTS ---------- */
  function mots() {
    const shell = Z.shell({ title: 'Les 4 mots' });
    const G = 8;
    let k = 0, err = 0;
    const lecon = () => {
      shell.clear(); shell.setSteps(G, 0);
      const t = `17 boulons, partagés dans 3 boîtes. Dans chaque boîte, il y a 5 boulons, et il en reste 2. 17, c'est le dividende : le nombre que je partage. 3, c'est le diviseur : en combien je partage. 5, c'est le quotient : combien dans chaque part. 2, c'est le reste. Le reste est toujours plus petit que le diviseur. On écrit : 17 égale 3 fois 5, plus 2.`;
      shell.root.append(h('h2', null, '📖 Les 4 mots de la division'),
        Z.loulouSays('Regarde bien : on partage 17 boulons dans 3 boîtes. Cot cot !', { speak: false }),
        h('div', { class: 'card center col' },
          h('div', { class: 'boites' }, [0, 1, 2].map(() => h('div', { class: 'boite' }, h('div', { class: 'bt-in' }, '🔩'.repeat(5)), '📦'))),
          h('div', { class: 'reste-tas' }, 'Il reste : 🔩🔩')),
        h('div', { class: 'card center' }, potenceFinie(17, 3)),
        h('div', { class: 'card col' },
          ...Object.entries({ dividende: '17', diviseur: '3', quotient: '5', reste: '2' }).map(([w, v]) =>
            h('div', { class: 'row def-mot' }, h('span', { class: 'pastille ' + WORDS[w].c }, v), h('span', { class: 'grow' }, tw(w, 'Le ' + w), ' : ' + WORDS[w].def + '.'), Z.ear(`${v}, c'est le ${w} : ${WORDS[w].def}.`))),
          h('div', { class: 'egalite' }, tw('dividende', '17'), ' = (', tw('diviseur', '3'), ' × ', tw('quotient', '5'), ') + ', tw('reste', '2'))),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); q(); } }, 'J’ai compris, je joue ! ➡️'));
      Z.speak(t);
    };
    const q = () => {
      if (k >= G) return fin(shell, 1, err, 10, ['Tu connais les 4 mots !']);
      shell.clear(); shell.setSteps(G, k);
      const d = rand(3, 9), qq = rand(2, 9), r = rand(1, d - 1), N = d * qq + r;
      const w = Z.pick(Object.keys(WORDS));
      const val = { dividende: N, diviseur: d, quotient: qq, reste: r }[w];
      const help = h('div');
      const done = (essais) => {
        if (essais === 1) Z.pop('✓'); k++;
        Z.speak(`Oui ! ${val}, c'est le ${w}.`).then(() => setTimeout(q, 400));
      };
      const rate = (txt) => { err++; help.innerHTML = ''; help.append(h('div', { class: 'tip' }, '💡 ', txt, ' ', Z.ear(txt))); Z.speak(txt); };
      if (k % 2 === 0) {
        /* A : un nombre brille, quel est son nom ? */
        const pot = potenceFinie(N, d, { hl: w, mono: true });
        const grid = h('div', { class: 'choices' });
        let essais = 0;
        Object.keys(WORDS).forEach(m => {
          const b = h('button', { class: 'choice mot ' + WORDS[m].c, onclick: () => {
            if (grid.dataset.done || b.classList.contains('bad')) return;
            essais++;
            if (m === w) { grid.dataset.done = 1; b.classList.add('good'); Z.sfx.good(); done(essais); return; }
            b.classList.add('bad'); Z.sfx.bad();
            rate(`Non, le ${m}, c'est ${WORDS[m].def}. Le nombre qui brille, c'est ${val}.`);
            if (essais >= 2) [...grid.children].forEach(x => { if (x._m === w) x.classList.add('hint-good'); });
          } }, m);
          b._m = m; grid.appendChild(b);
        });
        const t = `Le nombre qui brille, c'est ${val}. Comment s'appelle-t-il ?`;
        shell.root.append(h('h2', null, 'Comment s’appelle le nombre qui brille ?'),
          h('div', { class: 'card center col' }, pot, h('div', { class: 'row', style: { justifyContent: 'center' } }, Z.ear(t))), grid, help);
        Z.speak(t);
      } else {
        /* B : touche le … dans la division */
        let essais = 0;
        const pot = potenceFinie(N, d, { mono: true });
        pot.classList.add('touchable');
        pot.addEventListener('click', (e) => {
          const el = e.target.closest('[data-role]'); if (!el || pot.dataset.done) return;
          const role = el.dataset.role;
          if (role === 'produit' || role === 'partiel') return;
          essais++;
          if (role === w) { pot.dataset.done = 1; el.classList.add('hl'); Z.sfx.good(); done(essais); }
          else { Z.sfx.bad(); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500);
            rate(`Ça, c'est le ${role}. Le ${w}, c'est ${WORDS[w].def}.`);
            if (essais >= 2) pot.querySelector(`[data-role="${w}"]`).classList.add('hint-row'); }
        });
        const t = `Touche le ${w} dans la division.`;
        shell.root.append(h('h2', null, 'Touche le ', tw(w, w), ' !'),
          h('div', { class: 'card center col' }, pot, h('div', { class: 'row', style: { justifyContent: 'center' } }, Z.ear(t))), help);
        Z.speak(t);
      }
    };
    lecon();
  }

  /* ---------- 2. JE PARTAGE ---------- */
  const OBJETS = [
    { e: '🔩', o: 'boulons', b: 'boîtes', be: '📦', une: 'chaque boîte' },
    { e: '🐟', o: 'croquettes', b: 'gamelles', be: '🥣', une: 'chaque gamelle' },
    { e: '⭐', o: 'autocollants', b: 'pages', be: '📒', une: 'chaque page' },
    { e: '🍬', o: 'bonbons', b: 'copains', be: '🧒', une: 'chaque copain' }
  ];
  function partage() {
    const shell = Z.shell({ title: 'Je partage' });
    const G = 4, objs = Z.shuffle(OBJETS);
    let k = 0, err = 0;
    const un = () => {
      if (k >= G) return fin(shell, 2, err, 10, ['Tu sais partager !']);
      shell.clear(); shell.setSteps(G, k);
      const O = objs[k % objs.length];
      const d = rand(2, Z.pal() >= 1 ? 5 : 4), qq = rand(2, 5), r = rand(1, d - 1), N = d * qq + r;
      let tas = N, tours = 0;
      const tasEl = h('div', { class: 'tas' });
      const boites = h('div', { class: 'boites' });
      const bx = Array.from({ length: d }, () => { const i = h('div', { class: 'bt-in' }); boites.append(h('div', { class: 'boite' }, i, O.be)); return i; });
      const msg = h('div');
      const draw = () => { tasEl.textContent = tas ? O.e.repeat(tas) : '—'; bx.forEach(i => { i.textContent = O.e.repeat(tours); }); };
      const btn = h('button', { class: 'btn green wide', onclick: () => {
        if (tas < d) return;
        Z.sfx.tap(); tas -= d; tours++; draw();
        boites.classList.remove('tour'); void boites.offsetWidth; boites.classList.add('tour');
        if (tas < d) { btn.remove(); fini(); }
        else Z.speak(`Un de plus dans ${O.une}. Il en reste ${tas}.`);
      } }, '🤲 Je distribue un tour');
      const fini = () => {
        const t1 = `Il reste ${pl(tas, O.o)}. C'est moins que ${d} : pas assez pour faire un tour de plus !`;
        msg.append(h('div', { class: 'tip' }, '✋ ', t1));
        Z.speak(t1 + ` Combien de ${O.o} dans ${O.une} ?`);
        const g1 = h('div', { class: 'choices' });
        const g2 = h('div', { class: 'choices' });
        msg.append(h('h3', null, `Combien de ${O.o} dans ${O.une} ? `, tw('quotient', '(le quotient)')), choix(g1, autour(qq, [1, -1, 2, r]), qq, (e) => {
          if (e > 1) err++;
          Z.speak(`Oui, ${qq} dans ${O.une}. C'est le quotient. Et combien en reste-t-il ?`);
          msg.append(h('h3', null, `Combien en reste-t-il ? `, tw('reste', '(le reste)')), choix(g2, autour(r, [1, -1, 2, d]), r, (e2) => {
            if (e2 > 1) err++;
            k++;
            const t = `Bravo ! ${parle(N, d)} : le quotient est ${qq}, le reste est ${r}. ${N} égale ${d} fois ${qq}, plus ${r}.`;
            msg.append(h('div', { class: 'card center col' },
              h('div', { class: 'egalite' }, tw('dividende', String(N)), ' ÷ ', tw('diviseur', String(d))),
              h('div', { class: 'egalite' }, 'quotient ', tw('quotient', String(qq)), ', reste ', tw('reste', String(r))),
              h('div', { class: 'egalite' }, tw('dividende', String(N)), ' = (', tw('diviseur', String(d)), ' × ', tw('quotient', String(qq)), ') + ', tw('reste', String(r)))),
              h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); un(); } }, 'Suivant ➡️'));
            Z.speak(t);
          }, () => { Z.speak(`Compte ce qui est resté dans le tas, en haut.`); }));
        }, () => { Z.speak(`Compte les ${O.o} dans une seule ${O.b === 'copains' ? 'part' : O.b.slice(0, -1)}.`); }));
      };
      draw();
      const t = `On partage ${N} ${O.o} entre ${d} ${O.b}, pareil pour tout le monde. Appuie sur le bouton pour en donner un à chacun, tour après tour.`;
      shell.root.append(h('h2', null, `${O.e} ${N} ${O.o} pour ${d} ${O.b}`), Z.loulouSays(t, { speak: false }),
        h('div', { class: 'card col' }, h('div', { class: 'tas-t' }, 'Le tas :'), tasEl, boites), btn, msg);
      Z.speak(t);
    };
    un();
  }

  /* ---------- 3. COMBIEN DE FOIS ? ---------- */
  /* question réutilisée par la division posée : « Dans X, combien de fois d ? » */
  function combienDeFois(X, d, zone, onOk, onErr) {
    const qq = Math.floor(X / d);
    const help = h('div');
    const vals = autour(qq, Z.pal() >= 1 ? [1, -1, 2] : [1, -1], 0, 9);
    const grid = h('div', { class: 'choices' });
    const montre = Z.pal() === 0;
    const strip = tableDe(d);
    const tBtn = montre ? null : h('button', { class: 'btn ghost', onclick: () => { tBtn.replaceWith(strip); Z.speak(`La table de ${d}.`); } }, `💡 Voir la table de ${d}`);
    zone.append(montre ? strip : tBtn, choix(grid, vals, qq, onOk, (v) => {
      onErr && onErr();
      const t = v * d > X ? `${d} fois ${v} égale ${v * d}. C'est plus que ${X} : trop grand !`
        : `${d} fois ${v} égale ${v * d}. Il resterait ${X - v * d}, c'est encore plus que ${d} : tu peux mettre plus !`;
      help.innerHTML = ''; help.append(h('div', { class: 'tip' }, '💡 ', t, ' ', Z.ear(t)));
      Z.speak(t);
    }), help);
  }
  function combien() {
    const shell = Z.shell({ title: 'Combien de fois ?' });
    const G = 6;
    let k = 0, err = 0;
    const intro = () => {
      shell.clear(); shell.setSteps(G, 0);
      const t = `Pour poser une division, il faut savoir répondre à une question : dans 29, combien de fois 6 ? Je cherche dans la table de 6 le plus grand résultat qui ne dépasse pas 29. 6 fois 4 égale 24 : ça va. 6 fois 5 égale 30 : trop grand ! Donc, dans 29, il y a 4 fois 6, et il reste 29 moins 24, égale 5.`;
      shell.root.append(h('h2', null, '🔎 Combien de fois ?'), Z.loulouSays(t, { speak: false }),
        h('div', { class: 'card center col' }, h('div', { class: 'question q-div' }, 'Dans 29, combien de fois 6 ?'), tableDe(6, 29),
          h('div', null, '6 × 4 = 24 ✅ · 6 × 5 = 30 ❌ trop grand'),
          h('div', { class: 'egalite' }, tw('dividende', '29'), ' = (', tw('diviseur', '6'), ' × ', tw('quotient', '4'), ') + ', tw('reste', '5'))),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); q(); } }, 'À moi ! ➡️'));
      Z.speak(t);
    };
    const q = () => {
      if (k >= G) return fin(shell, 3, err, 10, ['La table t’aide à diviser !']);
      shell.clear(); shell.setSteps(G, k);
      const d = rand(Z.pal() === 0 ? 2 : 3, 9), qq = rand(1, 9), r = rand(0, d - 1), X = d * qq + r;
      const zone = h('div', { class: 'col' });
      const t = `Dans ${X}, combien de fois ${d} ?`;
      shell.root.append(h('div', { class: 'card center' }, h('div', { class: 'row', style: { justifyContent: 'center' } }, h('div', { class: 'question q-div' }, t), Z.ear(t))), zone);
      combienDeFois(X, d, zone, () => {
        const t2 = `Oui ! ${d} fois ${qq} égale ${qq * d}. Et il reste combien ? ${X} moins ${qq * d} ?`;
        Z.speak(t2);
        const g = h('div', { class: 'choices' });
        zone.append(h('h3', null, `${d} × ${qq} = ${qq * d}. Il reste : ${X} − ${qq * d} = ?`), choix(g, autour(r, [1, -1, 2, d], 0), r, (e) => {
          if (e > 1) err++;
          k++;
          Z.speak(`Bravo : il reste ${r}. ${r} est plus petit que ${d}, c'est bon !`).then(() => setTimeout(q, 500));
        }, () => { const t3 = `De ${qq * d} pour aller jusqu'à ${X}, combien faut-il ?`; Z.speak(t3); }));
      }, () => { err++; });
      Z.speak(t);
    };
    intro();
  }

  /* ---------- 4. JE POSE LA DIVISION ---------- */
  function genere(chiffres) {
    const ds = Z.pal() === 0 ? [2, 3, 4, 5] : Z.pal() === 1 ? [3, 4, 5, 6, 7] : [4, 5, 6, 7, 8, 9];
    for (let t = 0; t < 800; t++) {
      const N = rand(Math.pow(10, chiffres - 1), Math.pow(10, chiffres) - 1), d = Z.pick(ds);
      const E = etapesDe(N, d);
      if (E.st.some(s => s.q === 0)) continue;          // pas de 0 au quotient (cas difficile, pour plus tard)
      if (E.st.length < 2) continue;                   // au moins 2 tours
      return { N, d };
    }
    return { N: 156, d: 4 };
  }
  /* une division posée, pas à pas (réutilisée par les devoirs : Z.divPosee) */
  function divPosee(shell, N, d, onFini, o = {}) {
    let err = 0;
    const E = etapesDe(N, d);
    const U = { i: 0, ph: 0, abaisse: false };
    let qs = '';
    const vue = h('div', { class: 'card center pot-zone' });
    const zone = h('div', { class: 'col' });
    const draw = (extra = {}) => { vue.innerHTML = ''; vue.append(potence(Object.assign({ N, d, D: E.D, st: E.st, upto: U, q: qs }, extra))); };
    shell.clear(); shell.setSteps(o.steps ? o.steps[0] : 0, o.steps ? o.steps[1] : 0);
    shell.root.append(h('h2', null, `${N} ÷ ${d}`), vue, zone);

    const etape = () => {
      const s = E.st[U.i];
      zone.innerHTML = ''; U.ph = 0; draw({ hl: 'partiel' });
      const t = `Dans ${s.X}, combien de fois ${d} ?`;
      zone.append(h('div', { class: 'consigne-div' }, '1️⃣ ', h('b', null, t), ' ', Z.ear(t)));
      combienDeFois(s.X, d, zone, () => {
        qs += s.q; U.ph = 1; draw();
        const t2 = `Oui, ${s.q}. J'écris ${s.q} au quotient. Je multiplie : ${d} fois ${s.q} ?`;
        zone.innerHTML = ''; zone.append(h('div', { class: 'consigne-div' }, '2️⃣ ', h('b', null, `Je multiplie : ${d} × ${s.q} = ?`), ' ', Z.ear(`${d} fois ${s.q} ?`)));
        Z.speak(t2);
        const g = h('div', { class: 'choices' });
        zone.append(choix(g, autour(s.p, [d, -d, 1, 10], 0), s.p, (e) => {
          if (e > 1) err++;
          U.ph = 2; draw();
          const t3 = `Je soustrais : ${s.X} moins ${s.p} ?`;
          zone.innerHTML = ''; zone.append(h('div', { class: 'consigne-div' }, '3️⃣ ', h('b', null, `Je soustrais : ${s.X} − ${s.p} = ?`), ' ', Z.ear(t3)));
          Z.speak(t3);
          const g2 = h('div', { class: 'choices' });
          zone.append(choix(g2, autour(s.r, [1, -1, 2, 10], 0), s.r, (e2) => {
            if (e2 > 1) err++;
            U.ph = 3; draw();
            const last = U.i === E.st.length - 1;
            const ok = `${s.r} est plus petit que ${d} : c'est bon !`;
            zone.innerHTML = '';
            zone.append(h('div', { class: 'tip bon' }, '✅ ', ok));
            if (last) return finale(ok);
            const c = E.D[s.e + 1];
            const t4 = `${ok} Maintenant, j'abaisse le ${c}. Touche le ${c} en haut.`;
            draw({ abaisser: s.e + 1 });
            const abaisse = () => { if (U.abaisse) return; Z.sfx.vroum(); U.abaisse = true; draw(); setTimeout(() => { U.i++; U.abaisse = false; etape(); }, 700); };
            vue.querySelector('.a-abaisser').addEventListener('click', abaisse);
            zone.append(h('button', { class: 'btn green wide', onclick: abaisse }, `⬇️ J’abaisse le ${c}`));
            Z.speak(t4);
          }, () => { err++; Z.speak(`De ${s.p} pour aller jusqu'à ${s.X}, combien faut-il ?`); }));
        }, () => { err++; Z.speak(`Regarde la table de ${d} : ${d} fois ${s.q}.`); }));
      }, () => { err++; });
      Z.speak(t);
    };
    const finale = (ok) => {
      const Q = Number(qs), r = E.st[E.st.length - 1].r;
      draw({ hl: 'reste' });
      const t = `${ok} ${parle(N, d)} : le quotient est ${Q}, et le reste est ${r}. La preuve : ${d} fois ${Q}, plus ${r}, égale ${N}. C'est juste !`;
      zone.append(h('div', { class: 'card center col' },
        h('div', { class: 'egalite' }, 'Quotient : ', tw('quotient', String(Q))),
        h('div', { class: 'egalite' }, 'Reste : ', tw('reste', String(r))),
        h('div', { class: 'preuve-t' }, '🔍 La preuve :'),
        h('div', { class: 'preuve' }, '(', tw('diviseur', String(d)), ' × ', tw('quotient', String(Q)), ') + ', tw('reste', String(r)), ' = ', tw('dividende', String(N)), ' ✅'),
        Z.ear(t)),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); onFini(err); } }, o.label || 'J’ai fini ! 🏁'));
      Z.sfx.win(); Z.confetti(60);
      Z.speak(t);
    };
    if (E.prise > 1) {
      const c0 = E.D[0], X = E.st[0].X;
      const t = `Dans ${c0}, combien de fois ${d} ? Zéro fois : ${c0}, c'est plus petit que ${d}. Alors je prends 2 chiffres : ${X}.`;
      draw({ hl: 'partiel' });
      zone.append(h('div', { class: 'tip' }, '👀 ', t, ' ', Z.ear(t)),
        h('button', { class: 'btn green wide', onclick: () => { Z.sfx.tap(); etape(); } }, `OK, je prends ${X} ➡️`));
      Z.speak(t);
    } else etape();
  }
  Z.divPosee = divPosee;

  function poser() {
    const shell = Z.shell({ title: 'Je pose' });
    const plan = Z.pal() === 0 ? [2, 2, 3] : Z.pal() === 1 ? [2, 3, 3] : [3, 3, 4];
    const G = plan.length;
    let k = 0, err = 0;
    const intro = () => {
      shell.clear(); shell.setSteps(G, 0);
      const t = `Pour poser une division, j'écris le dividende à gauche, et le diviseur à droite, dans la potence. Le quotient s'écrit sous le diviseur. Ensuite, je répète 3 gestes : combien de fois ? Je multiplie. Je soustrais. Puis j'abaisse le chiffre suivant, et je recommence. À la fin, je vérifie que le reste est plus petit que le diviseur, et je fais la preuve.`;
      shell.root.append(h('h2', null, '✏️ Je pose la division'), Z.loulouSays(t, { speak: false }),
        h('div', { class: 'card center' }, potenceFinie(156, 4)),
        h('div', { class: 'card col gestes' },
          h('div', null, '1️⃣ ', h('b', null, 'Combien de fois ?'), ' Dans 15, combien de fois 4 ? → 3'),
          h('div', null, '2️⃣ ', h('b', null, 'Je multiplie :'), ' 4 × 3 = 12'),
          h('div', null, '3️⃣ ', h('b', null, 'Je soustrais :'), ' 15 − 12 = 3'),
          h('div', null, '⬇️ ', h('b', null, 'J’abaisse'), ' le chiffre suivant, et je recommence.'),
          h('div', null, '✅ ', h('b', null, 'La preuve :'), ' (4 × 39) + 0 = 156')),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); une(); } }, 'Je pose ma première division ! ➡️'));
      Z.speak(t);
    };
    const une = () => {
      if (k >= G) return fin(shell, 4, err, 15, ['Tu sais poser une division !']);
      const { N, d } = genere(plan[k]);
      divPosee(shell, N, d, (e) => { err += e; k++; une(); }, { steps: [G, k], label: k + 1 < G ? 'Division suivante ➡️' : 'J’ai fini ! 🏁' });
    };
    intro();
  }

  /* ---------- 5. PROBLÈMES ---------- */
  const HIST = [
    (N, d) => ({ txt: `Loulou a ${N} croquettes. Il les partage dans ${d} gamelles, pareil dans chaque gamelle.`, qq: `Combien de croquettes dans chaque gamelle ?`, qr: `Combien de croquettes reste-t-il ?`, fin: (q, r) => `Il y a ${pl(q, 'croquettes')} dans chaque gamelle, et il en reste ${r}.` }),
    (N, d) => ({ txt: `Au garage, il y a ${N} boulons. Le mécano fait des sachets de ${d} boulons.`, qq: `Combien de sachets pleins peut-il faire ?`, qr: `Combien de boulons restent en dehors des sachets ?`, fin: (q, r) => `Il fait ${q} sachets pleins, et il reste ${pl(r, 'boulons')}.` }),
    (N, d) => ({ txt: `Zouzou a ${N} €. Une petite trottinette miniature coûte ${d} €.`, qq: `Combien de miniatures peut-il acheter ?`, qr: `Combien d’euros lui reste-t-il ?`, fin: (q, r) => `Il peut acheter ${q} miniatures, et il lui reste ${r} €.` }),
    (N, d) => ({ txt: `Zouzou a ${N} autocollants. Il en colle ${d} sur chaque page de son album.`, qq: `Combien de pages pleines aura-t-il ?`, qr: `Combien d’autocollants restent ?`, fin: (q, r) => `Il remplit ${q} pages, et il reste ${pl(r, 'autocollants')}.` })
  ];
  function problemes() {
    const shell = Z.shell({ title: 'Problèmes' });
    const hs = Z.shuffle(HIST).slice(0, 3);
    const G = Z.pal() >= 1 ? 4 : 3;
    let k = 0, err = 0;
    const un = () => {
      if (k >= G) return fin(shell, 5, err, 12, ['Détective de la division !']);
      shell.clear(); shell.setSteps(G, k);
      const minibus = k === 3;
      const d = minibus ? rand(8, 9) : rand(3, 9), qq = rand(2, minibus ? 6 : 9), r = rand(1, d - 1), N = d * qq + r;
      const H = minibus ? { txt: `${N} élèves partent en sortie. Dans chaque minibus, il y a ${d} places.` } : hs[k](N, d);
      const zone = h('div', { class: 'col' });
      shell.root.append(h('h2', null, '🕵️ Problème ' + (k + 1)), Z.loulouSays(H.txt), zone);
      const ops = Z.shuffle([[`${N} ÷ ${d}`, parle(N, d)], [`${N} × ${d}`, `${N} fois ${d}`], [`${N} − ${d}`, `${N} moins ${d}`]]);
      const g = h('div', { class: 'choices' });
      zone.append(h('h3', null, 'Quel calcul je fais ? ', Z.ear('Quel calcul je fais ? ' + ops.map(o => o[1]).join(', ou ') + ' ?')), choix(g, ops.map(o => o[0]), `${N} ÷ ${d}`, (e) => {
        if (e > 1) err++;
        Z.speak(`Oui ! On partage, ou on fait des paquets : c'est une division. ${parle(N, d)}.`);
        zone.append(h('div', { class: 'card center' }, potenceFinie(N, d, { upto: { i: -1, ph: 0 }, q: '' })));
        if (minibus) {
          const t = `${parle(N, d)} : ${qq} minibus pleins, et il reste ${pl(r, 'élèves')}. Combien de minibus faut-il pour emmener tout le monde ?`;
          const g3 = h('div', { class: 'choices' });
          zone.append(h('div', { class: 'tip' }, `${N} = (${d} × ${qq}) + ${r}`), h('h3', null, 'Combien de minibus faut-il pour emmener tout le monde ?'),
            choix(g3, Z.shuffle([qq, qq + 1, qq - 1]), qq + 1, (e3) => {
              if (e3 > 1) err++; k++;
              const tf = `Bravo ! ${qq} minibus pleins, plus un minibus pour ${r > 1 ? 'les ' + r + ' élèves qui restent' : 'l’élève qui reste'} : il faut ${qq + 1} minibus. On ne laisse personne !`;
              zone.append(h('div', { class: 'tip bon' }, '✅ ', tf), h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); un(); } }, 'Suivant ➡️'));
              Z.speak(tf);
            }, () => { Z.speak(`Attention ! Et ${r > 1 ? 'les ' + r + ' élèves qui restent' : 'l’élève qui reste'}, on ${r > 1 ? 'les' : 'le'} laisse à l'école ?`); }));
          Z.speak(t);
          return;
        }
        const g1 = h('div', { class: 'choices' });
        zone.append(h('h3', null, H.qq, ' ', tw('quotient', '(le quotient)')), choix(g1, autour(qq, [1, -1, 2]), qq, (e1) => {
          if (e1 > 1) err++;
          Z.speak(`Oui, ${qq}. ${H.qr}`);
          const g2 = h('div', { class: 'choices' });
          zone.append(h('h3', null, H.qr, ' ', tw('reste', '(le reste)')), choix(g2, autour(r, [1, -1, 2, d], 0), r, (e2) => {
            if (e2 > 1) err++; k++;
            const tf = H.fin(qq, r);
            zone.append(h('div', { class: 'tip bon' }, '✅ ', tf, ' ', Z.ear(tf)), h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); un(); } }, 'Suivant ➡️'));
            Z.speak('Bravo ! ' + tf);
          }, () => { Z.speak(`${d} fois ${qq} égale ${d * qq}. ${N} moins ${d * qq} ?`); }));
        }, (v) => { Z.speak(`Dans ${N}, combien de fois ${d} ? ${d} fois ${v} égale ${d * v}.`); }));
      }, () => { Z.speak(`On partage ${N} en parts de ${d}, ou en ${d} parts égales. Quel calcul fait des parts ?`); }));
    };
    un();
  }

  const JEUX = { 1: mots, 2: partage, 3: combien, 4: poser, 5: problemes };
  Z.screens.divEtape = (n) => JEUX[n]();
})();
