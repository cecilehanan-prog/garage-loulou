/* =========================================================
   JEU 8 — L'ATELIER DES MESURES (avec les 3 poules : Cacahuète mène)
   ---------------------------------------------------------
   Bilan de Jasmin (sept.-nov.) : Mesure 5/11, c'est le point le plus faible
   en maths. Programme de CM1 (grandeurs et mesures) : longueurs, masses,
   contenances et conversions ; durées (h, min, s ; siècles et années) ;
   périmètre.
   5 étapes :
     1. La bonne unité  : quelle mesure va avec quel objet ?
     2. Les longueurs   : km, m, cm, mm, avec le tableau de conversion
     3. Masses et contenances : kg, g ; L, cL, mL
     4. Les durées      : h, min, s, jours, siècles (1 h = 60 min, pas 100 !)
     5. Le périmètre    : le tour d'une figure, et des problèmes
   Après chaque bonne réponse, le tableau rempli ou la règle s'affiche :
   il voit POURQUOI, puis il passe à la suite quand il veut.
   ========================================================= */
(function () {
  const h = Z.h;
  const N = ' ';
  const ETAPES = [
    { n: 1, ico: '🤔', t: 'La bonne unité', s: 'Mètre, kilo, litre ou minute ?' },
    { n: 2, ico: '📏', t: 'Les longueurs', s: 'km, m, cm, mm avec le tableau' },
    { n: 3, ico: '⚖️', t: 'Masses et contenances', s: 'kg et g ; L, cL et mL' },
    { n: 4, ico: '⏰', t: 'Les durées', s: '1 h = 60 min, pas 100 !' },
    { n: 5, ico: '🔲', t: 'Le périmètre', s: 'Le tour d’une figure, et des problèmes' }
  ];
  const ms = () => { if (!Z.state.mes) Z.state.mes = { done: {} }; return Z.state.mes; };
  Z.mesBadge = () => { const n = Object.keys(ms().done).length; return n ? `⭐ ${n} / 5` : 'Nouveau !'; };
  const rand = (a, b) => a + Z.rand(b - a + 1);
  const fmt = (n) => Number(n).toLocaleString('fr-FR').replace(/\s/g, N);
  const M = (v, u) => `${fmt(v)}${N}${u}`;

  /* ---------- la voix : « 3 m » → « 3 mètres » ---------- */
  const NOMS = { km: 'kilomètre', m: 'mètre', cm: 'centimètre', mm: 'millimètre', kg: 'kilogramme', g: 'gramme', L: 'litre', cL: 'centilitre', mL: 'millilitre', min: 'minute', h: 'heure', s: 'seconde' };
  const parle = (t) => String(t)
    .replace(/(\d[\d\s  ]*)\s*(km|cm|mm|kg|cL|mL|min|m|g|L|h|s)(?![A-Za-zÀ-ÿ])/g, (_, n, u) => {
      const v = n.replace(/[\s  ]/g, '');
      return `${v} ${NOMS[u]}${Number(v) > 1 ? 's' : ''} `;
    })
    .replace(/…/g, ' combien ').replace(/=/g, ' égale ').replace(/×/g, ' fois ').replace(/\s+/g, ' ').trim();

  /* ---------- le tableau de conversion ---------- */
  const LONG = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
  const MASSE = ['kg', 'hg', 'dag', 'g'];
  const CONT = ['L', 'dL', 'cL', 'mL'];
  /* parts = [[nombre, unité], …] ; cible = l'unité qu'on veut */
  function tableau(cols, parts, cible) {
    const cells = {};
    let last = -1;
    parts.forEach(([v, u]) => {
      const d = String(v).split(''), e = cols.indexOf(u);
      d.forEach((c, i) => { cells[e - (d.length - 1 - i)] = c; });
      last = Math.max(last, e);
    });
    const ci = cible ? cols.indexOf(cible) : -1;
    const zeros = {};
    for (let k = last + 1; k <= ci; k++) if (cells[k] === undefined) { cells[k] = '0'; zeros[k] = true; }
    return h('div', { class: 'grille-wrap' }, h('table', { class: 'grille mesures' },
      h('tr', null, cols.map((c, k) => h('th', { class: k === ci ? 'hl' : '' }, c))),
      h('tr', null, cols.map((c, k) => h('td', { class: [(cells[k] !== undefined ? 'rempli' : ''), (zeros[k] ? 'zero' : ''), (k === ci ? 'cur' : '')].join(' ').trim() }, cells[k] || '')))));
  }

  /* ---------- les dessins du périmètre ---------- */
  const SV = (w, hh, inner) => { const d = h('div', { class: 'fig-mes' }); d.innerHTML = `<svg viewBox="0 0 ${w} ${hh}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`; return d; };
  const lab = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="17" font-weight="700" fill="#1e3a8a" font-family="inherit">${t}</text>`;
  function figRect(L, l, u, fill = '#bbf7d0') {
    const w = 170, hh = Math.max(55, Math.min(110, Math.round(170 * l / L)));
    const x = 45, y = 30;
    return SV(260, hh + 60, `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${fill}" stroke="#15803d" stroke-width="4" rx="3"/>`
      + lab(x + w / 2, y - 14, M(L, u)) + lab(x + w / 2, y + hh + 16, M(L, u))
      + `<text x="${x - 8}" y="${y + hh / 2}" text-anchor="end" dominant-baseline="middle" font-size="17" font-weight="700" fill="#1e3a8a">${M(l, u)}</text>`
      + `<text x="${x + w + 8}" y="${y + hh / 2}" text-anchor="start" dominant-baseline="middle" font-size="17" font-weight="700" fill="#1e3a8a">${M(l, u)}</text>`);
  }
  const figCarre = (c, u) => SV(260, 190, `<rect x="75" y="30" width="110" height="110" fill="#fde68a" stroke="#b45309" stroke-width="4" rx="3"/>`
    + lab(130, 16, M(c, u)) + lab(130, 158, M(c, u))
    + `<text x="67" y="85" text-anchor="end" dominant-baseline="middle" font-size="17" font-weight="700" fill="#1e3a8a">${M(c, u)}</text>`
    + `<text x="193" y="85" text-anchor="start" dominant-baseline="middle" font-size="17" font-weight="700" fill="#1e3a8a">${M(c, u)}</text>`);
  const figTri = (a, b, c, u) => SV(260, 180, `<polygon points="40,150 220,150 95,30" fill="#fbcfe8" stroke="#be185d" stroke-width="4" stroke-linejoin="round"/>`
    + lab(130, 168, M(a, u))
    + `<text x="166" y="84" text-anchor="start" dominant-baseline="middle" font-size="17" font-weight="700" fill="#1e3a8a">${M(b, u)}</text>`
    + `<text x="60" y="84" text-anchor="end" dominant-baseline="middle" font-size="17" font-weight="700" fill="#1e3a8a">${M(c, u)}</text>`);

  /* ---------- une série de questions ----------
     gen(k) → { q, dit, visu, bonne, faux: [[valeur, pourquoi c'est faux], …], indice, regle, apres } */
  function serie(n, G, lecon, gen) {
    const E = ETAPES[n - 1];
    const shell = Z.shell({ title: E.t });
    let k = 0, err = 0;
    const ask = () => {
      if (k >= G) return fin(shell, n, err);
      shell.clear(); shell.setSteps(G, k);
      const Q = gen(k);
      const tip = h('div');
      const suite = h('div');
      const grid = h('div', { class: 'choices' });
      const opts = Z.shuffle([[Q.bonne, null]].concat(Q.faux.filter(([v], i, a) => v !== Q.bonne && a.findIndex(x => x[0] === v) === i).slice(0, 2)));
      let essais = 0;
      opts.forEach(([v, pourquoi]) => {
        const b = h('button', { class: 'choice', onclick: () => {
          if (grid.dataset.done || b.classList.contains('bad')) return;
          essais++;
          if (v === Q.bonne) {
            grid.dataset.done = '1'; b.classList.add('good'); Z.sfx.good();
            if (essais === 1) Z.pop('✓');
            tip.innerHTML = '';
            const t = Q.regle || '';
            suite.append(h('div', { class: 'card col' }, Q.apres ? Q.apres() : null, t ? h('div', { class: 'regle-mes' }, '✅ ', t, ' ', Z.ear(parle(t))) : null),
              h('button', { class: 'btn green wide', onclick: () => { Z.sfx.tap(); k++; ask(); } }, k + 1 >= G ? 'J’ai fini ! 🏁' : 'Suivant ➡️'));
            Z.speak('Oui ! ' + parle(t));
            setTimeout(() => suite.scrollIntoView({ block: 'end', behavior: 'smooth' }), 100);
            return;
          }
          err++; b.classList.add('bad'); Z.sfx.bad();
          if (essais >= 2) [...grid.children].forEach(x => { if (x._v === Q.bonne) x.classList.add('hint-good'); });
          const t = (pourquoi ? pourquoi + ' ' : '') + (Q.indice || '');
          tip.innerHTML = ''; tip.append(h('div', { class: 'tip' }, '💡 ', t));
          Z.speak((essais >= 2 ? '' : 'Pas grave. ') + parle(t));
        } }, v);
        b._v = v; grid.appendChild(b);
      });
      if (opts.every(([v]) => v.length <= 5)) { grid.style.gridTemplateColumns = `repeat(${opts.length}, minmax(0, 1fr))`; grid.classList.add('trois-mes'); }
      shell.root.append(h('h2', null, `${E.ico} ${E.t}`),
        Q.visu ? h('div', { class: 'card center' }, Q.visu) : null,
        h('div', { class: 'card center row', style: { justifyContent: 'center' } },
          h('div', { class: 'question q-mes' }, Q.q), Z.ear(Q.dit || parle(Q.q))),
        grid, tip, suite);
      Z.speak(Q.dit || parle(Q.q));
    };
    shell.clear(); shell.setSteps(G, 0);
    lecon(shell, () => { Z.sfx.vroum(); ask(); });
  }

  function fin(shell, n, erreurs) {
    const s = ms(); s.done[n] = Math.max(s.done[n] || 0, erreurs <= 1 ? 3 : erreurs <= 4 ? 2 : 1); Z.save();
    Z.endScreen(shell, {
      medal: erreurs <= 1 ? '🥇' : erreurs <= 4 ? '🥈' : '🥉', kind: 'mesures', eclairs: 15, xp: 20 + Math.max(0, 10 - erreurs * 2),
      title: erreurs <= 1 ? 'Champion des mesures !' : 'Bravo, c’est réussi !',
      lines: [`${erreurs} erreur${erreurs > 1 ? 's' : ''}`], detail: 'etape' + n,
      again: () => Z.go('mesures'), againLabel: '📏 Les étapes'
    });
  }

  const leconEcran = (shell, titre, dire, blocs, go) => {
    shell.root.append(h('h2', null, titre), Z.loulouSays(dire), ...blocs,
      h('button', { class: 'btn orange wide', onclick: go }, 'J’ai compris, je joue ! ➡️'));
  };
  const regle = (lignes) => h('div', { class: 'card rule' }, lignes.map(l => h('div', null, l)));

  /* ---------- MENU ---------- */
  Z.screens.mesures = function () {
    const shell = Z.shell({ title: 'Mesures' });
    shell.setSteps(0, 0);
    const s = ms(), next = (ETAPES.find(e => !s.done[e.n]) || ETAPES[1]).n;
    const t = `Cot cot ! Salut champion, c'est moi, Cacahuète, la petite poule rousse ! Ici, c'est moi la cheffe de l'atelier des mesures. Coquillette tient le mètre, Omelette surveille la balance, et moi, je ne perds jamais une unité de vue ! Mesurer, c'est dire combien c'est long, lourd, combien ça contient, ou combien de temps ça dure. On avance étape par étape : commence par l'étape ${next}.`;
    shell.root.append(h('h2', null, '📏 L’Atelier des Mesures'), Z.loulouSays(t),
      h('div', { class: 'col' }, ETAPES.map(e => h('button', {
        class: 'btn etape-div etape-mes' + (e.n === next ? ' conseil' : ''),
        onclick: () => { Z.sfx.vroum(); Z.go('mesEtape', e.n); }
      }, h('span', { class: 'ed-ico' }, e.ico),
        h('span', { class: 'grow' }, `${e.n}. ${e.t}`, h('small', null, e.s)),
        h('span', { class: 'ed-st' }, s.done[e.n] ? '⭐'.repeat(s.done[e.n]) : e.n === next ? '👉' : '')))));
  };

  /* ---------- 1. LA BONNE UNITÉ ---------- */
  const OBJETS = [
    ['La longueur de ta trottinette', '🛴', M(1, 'm'), [M(1, 'km'), M(1, 'cm')], 'longueur'],
    ['La distance de la maison à l’école', '🏫', M(2, 'km'), [M(2, 'm'), M(2, 'cm')], 'longueur'],
    ['La longueur d’un crayon', '✏️', M(15, 'cm'), [M(15, 'm'), M(15, 'km')], 'longueur'],
    ['L’épaisseur d’une pièce de 1 euro', '🪙', M(2, 'mm'), [M(2, 'm'), M(2, 'km')], 'longueur'],
    ['La hauteur d’une porte', '🚪', M(2, 'm'), [M(2, 'cm'), M(2, 'km')], 'longueur'],
    ['La masse de Loulou le chat', '🐱', M(4, 'kg'), [M(4, 'g'), M(400, 'kg')], 'masse'],
    ['La masse d’une plume', '🪶', M(1, 'g'), [M(1, 'kg'), M(100, 'kg')], 'masse'],
    ['La masse d’une voiture', '🚗', M(1000, 'kg'), [M(1000, 'g'), M(10, 'kg')], 'masse'],
    ['Un paquet de croquettes', '🥣', M(2, 'kg'), [M(2, 'g'), M(200, 'kg')], 'masse'],
    ['L’eau d’une grande bouteille', '💧', M(1, 'L'), [M(1, 'mL'), M(100, 'L')], 'contenance'],
    ['L’eau d’une baignoire', '🛁', M(150, 'L'), [M(150, 'mL'), M(15, 'cL')], 'contenance'],
    ['Le sirop dans une cuillère', '🥄', M(5, 'mL'), [M(5, 'L'), M(50, 'L')], 'contenance'],
    ['Un verre d’eau', '🥛', M(20, 'cL'), [M(20, 'L'), M(2, 'mL')], 'contenance'],
    ['Un match de foot', '⚽', M(90, 'min'), [M(90, 's'), M(90, 'h')], 'durée'],
    ['Se brosser les dents', '🪥', M(2, 'min'), [M(2, 'h'), M(2, 's')], 'durée'],
    ['Une nuit de sommeil', '😴', M(10, 'h'), [M(10, 'min'), M(10, 's')], 'durée']
  ];
  const FAMILLES = {
    longueur: 'C’est une longueur : km, m, cm ou mm.', masse: 'C’est une masse (combien c’est lourd) : kg ou g.',
    contenance: 'C’est une contenance (combien de liquide) : L, cL ou mL.', 'durée': 'C’est une durée : h, min ou s.'
  };
  function unite() {
    const list = Z.shuffle(OBJETS.slice()).slice(0, 8);
    serie(1, 8, (shell, go) => leconEcran(shell, '🤔 Les unités de mesure',
      'Pour chaque chose qu’on mesure, il y a une unité. La longueur, en mètres. La masse, en kilos ou en grammes. Le liquide, en litres. Le temps, en heures, minutes et secondes. Regarde le tableau, puis on joue : trouve la mesure qui a du sens !',
      [regle([
        h('span', null, '📏 ', h('b', null, 'Longueur'), ' : km, m, cm, mm'),
        h('span', null, '⚖️ ', h('b', null, 'Masse'), ' : kg, g'),
        h('span', null, '🧴 ', h('b', null, 'Contenance'), ' : L, cL, mL'),
        h('span', null, '⏰ ', h('b', null, 'Durée'), ' : h, min, s')]),
       h('div', { class: 'tip' }, '💡 Pense à la vraie vie : une trottinette mesure 1 mètre, pas 1 kilomètre !')], go),
    (k) => {
      const [obj, e, bonne, faux, fam] = list[k];
      return {
        visu: h('div', { class: 'gros-emoji' }, e),
        q: obj + N + '?', dit: obj + ' : quelle est la bonne mesure ?',
        bonne, faux: faux.map(v => [v, `${v}, ça n’a pas de sens ici.`]),
        indice: 'Imagine-le en vrai. ' + FAMILLES[fam],
        regle: `${obj} : ${bonne}.`
      };
    });
  }

  /* ---------- 2. LES LONGUEURS ---------- */
  const GEN_LONG = [
    () => { const a = rand(2, 9); return { q: `${M(a, 'm')} = … cm`, bonne: M(a * 100, 'cm'), faux: [[M(a * 10, 'cm'), '1 m, ce n’est pas 10 cm.'], [M(a * 1000, 'cm'), 'Trop de zéros !']], indice: `1 m = 100 cm.`, regle: `1 m = 100 cm, donc ${M(a, 'm')} = ${M(a * 100, 'cm')}.`, apres: () => tableau(LONG, [[a, 'm']], 'cm') }; },
    () => { const a = rand(2, 9); return { q: `${M(a, 'km')} = … m`, bonne: M(a * 1000, 'm'), faux: [[M(a * 100, 'm'), 'Il manque un zéro.'], [M(a * 10, 'm'), 'Il manque des zéros.']], indice: `1 km = 1${N}000 m.`, regle: `1 km = 1${N}000 m, donc ${M(a, 'km')} = ${M(a * 1000, 'm')}.`, apres: () => tableau(LONG, [[a, 'km']], 'm') }; },
    () => { const a = rand(2, 9); return { q: `${M(a, 'cm')} = … mm`, bonne: M(a * 10, 'mm'), faux: [[M(a * 100, 'mm'), 'Trop de zéros !'], [M(a, 'mm'), 'Un millimètre est plus petit : il en faut plus.']], indice: `1 cm = 10 mm.`, regle: `1 cm = 10 mm, donc ${M(a, 'cm')} = ${M(a * 10, 'mm')}.`, apres: () => tableau(LONG, [[a, 'cm']], 'mm') }; },
    () => { const a = rand(2, 9); return { q: `${M(a * 100, 'cm')} = … m`, bonne: M(a, 'm'), faux: [[M(a * 10, 'm'), 'Le mètre est plus grand : il en faut moins.'], [M(a * 1000, 'm'), 'Le mètre est plus grand que le centimètre : le nombre doit devenir plus petit.']], indice: `100 cm = 1 m.`, regle: `100 cm = 1 m, donc ${M(a * 100, 'cm')} = ${M(a, 'm')}.`, apres: () => tableau(LONG, [[a * 100, 'cm']], 'm') }; },
    () => { const a = rand(1, 4), b = rand(11, 95); return { q: `${M(a, 'm')} ${M(b, 'cm')} = … cm`, bonne: M(a * 100 + b, 'cm'), faux: [[M(a * 10 + b, 'cm'), '1 m, c’est 100 cm, pas 10.'], [M(a * 1000 + b, 'cm'), 'Regarde bien le tableau : trop de chiffres.']], indice: `1 m = 100 cm. Je transforme les mètres, puis j’ajoute ${M(b, 'cm')}.`, regle: `${M(a, 'm')} = ${M(a * 100, 'cm')}, plus ${M(b, 'cm')} : ${M(a * 100 + b, 'cm')}.`, apres: () => tableau(LONG, [[a, 'm'], [b, 'cm']], 'cm') }; },
    () => { const a = rand(1, 3), b = 50 * rand(2, 18); return { q: `${M(a, 'km')} ${M(b, 'm')} = … m`, bonne: M(a * 1000 + b, 'm'), faux: [[M(a * 100 + b, 'm'), '1 km, c’est 1 000 m, pas 100.'], [M(a + b, 'm'), 'Il faut d’abord transformer les kilomètres en mètres.']], indice: `1 km = 1${N}000 m.`, regle: `${M(a, 'km')} = ${M(a * 1000, 'm')}, plus ${M(b, 'm')} : ${M(a * 1000 + b, 'm')}.`, apres: () => tableau(LONG, [[a, 'km'], [b, 'm']], 'm') }; },
    () => { const a = rand(2, 9); return { q: `${M(a * 1000, 'm')} = … km`, bonne: M(a, 'km'), faux: [[M(a * 100, 'km'), 'Le kilomètre est très grand : il en faut beaucoup moins.'], [M(a * 10, 'km'), '1 000 m = 1 km.']], indice: `1${N}000 m = 1 km.`, regle: `1${N}000 m = 1 km, donc ${M(a * 1000, 'm')} = ${M(a, 'km')}.`, apres: () => tableau(LONG, [[a * 1000, 'm']], 'km') }; },
    () => { const a = rand(2, 9); return { q: `${M(a, 'm')} = … mm`, bonne: M(a * 1000, 'mm'), faux: [[M(a * 100, 'mm'), 'Ça, ce sont des centimètres. Le millimètre est encore plus petit.'], [M(a * 10, 'mm'), 'Il manque des zéros.']], indice: `1 m = 1${N}000 mm.`, regle: `1 m = 1${N}000 mm, donc ${M(a, 'm')} = ${M(a * 1000, 'mm')}.`, apres: () => tableau(LONG, [[a, 'm']], 'mm') }; }
  ];
  function longueurs() {
    const ordre = Z.shuffle(GEN_LONG.slice());
    serie(2, 8, (shell, go) => leconEcran(shell, '📏 Les longueurs',
      'Voici le tableau des longueurs. Chaque colonne vaut 10 fois plus que celle de droite. Pour convertir, je mets le chiffre des unités dans la colonne de l’unité, puis j’ajoute des zéros jusqu’à la colonne que je veux. Retiens bien : 1 kilomètre égale 1000 mètres. 1 mètre égale 100 centimètres. 1 centimètre égale 10 millimètres.',
      [h('div', { class: 'card center col' }, h('div', { class: 'hint' }, `Exemple : 3${N}m = 300${N}cm`), tableau(LONG, [[3, 'm']], 'cm')),
       regle([h('span', null, h('b', null, `1${N}km = 1${N}000${N}m`), ' 🛴'), h('span', null, h('b', null, `1${N}m = 100${N}cm`), ' 🚪'), h('span', null, h('b', null, `1${N}cm = 10${N}mm`), ' 🐜')]),
       h('div', { class: 'tip' }, '💡 Le chiffre des unités va dans la colonne de l’unité. Les cases vides jusqu’à la colonne voulue : des 0.')], go),
    (k) => ordre[k % ordre.length]());
  }

  /* ---------- 3. MASSES ET CONTENANCES ---------- */
  const GEN_MC = [
    () => { const a = rand(2, 9); return { q: `${M(a, 'kg')} = … g`, bonne: M(a * 1000, 'g'), faux: [[M(a * 100, 'g'), 'Il manque un zéro.'], [M(a * 10, 'g'), 'Il manque des zéros.']], indice: `1 kg = 1${N}000 g.`, regle: `1 kg = 1${N}000 g, donc ${M(a, 'kg')} = ${M(a * 1000, 'g')}.`, apres: () => tableau(MASSE, [[a, 'kg']], 'g') }; },
    () => { const a = rand(2, 9); return { q: `Loulou a ${M(a * 1000, 'g')} de croquettes. Combien de kg${N}?`, bonne: M(a, 'kg'), faux: [[M(a * 100, 'kg'), 'Le kilo est plus lourd que le gramme : le nombre devient plus petit.'], [M(a * 10, 'kg'), '1 000 g = 1 kg.']], indice: `1${N}000 g = 1 kg.`, regle: `1${N}000 g = 1 kg, donc ${M(a * 1000, 'g')} = ${M(a, 'kg')}.`, apres: () => tableau(MASSE, [[a * 1000, 'g']], 'kg') }; },
    () => { const a = rand(1, 3), b = 50 * rand(1, 18); return { q: `${M(a, 'kg')} ${M(b, 'g')} = … g`, bonne: M(a * 1000 + b, 'g'), faux: [[M(a * 100 + b, 'g'), '1 kg, c’est 1 000 g, pas 100.'], [M(a + b, 'g'), 'Il faut d’abord transformer les kilos en grammes.']], indice: `1 kg = 1${N}000 g.`, regle: `${M(a, 'kg')} = ${M(a * 1000, 'g')}, plus ${M(b, 'g')} : ${M(a * 1000 + b, 'g')}.`, apres: () => tableau(MASSE, [[a, 'kg'], [b, 'g']], 'g') }; },
    () => { const a = rand(2, 9); return { q: `${M(a, 'L')} = … cL`, bonne: M(a * 100, 'cL'), faux: [[M(a * 10, 'cL'), 'Ça, ce sont des décilitres. 1 L = 100 cL.'], [M(a * 1000, 'cL'), 'Ça, ce sont des millilitres. 1 L = 100 cL.']], indice: `1 L = 100 cL.`, regle: `1 L = 100 cL, donc ${M(a, 'L')} = ${M(a * 100, 'cL')}.`, apres: () => tableau(CONT, [[a, 'L']], 'cL') }; },
    () => { const a = rand(2, 9); return { q: `${M(a, 'L')} = … mL`, bonne: M(a * 1000, 'mL'), faux: [[M(a * 100, 'mL'), 'Ça, ce sont des centilitres. Le millilitre est encore plus petit.'], [M(a * 10, 'mL'), 'Il manque des zéros.']], indice: `1 L = 1${N}000 mL.`, regle: `1 L = 1${N}000 mL, donc ${M(a, 'L')} = ${M(a * 1000, 'mL')}.`, apres: () => tableau(CONT, [[a, 'L']], 'mL') }; },
    () => { const a = rand(2, 9); return { q: `${M(a * 100, 'cL')} = … L`, bonne: M(a, 'L'), faux: [[M(a * 10, 'L'), 'Le litre est plus grand : il en faut moins.'], [M(a * 1000, 'L'), 'Le litre est plus grand que le centilitre : le nombre devient plus petit.']], indice: `100 cL = 1 L.`, regle: `100 cL = 1 L, donc ${M(a * 100, 'cL')} = ${M(a, 'L')}.`, apres: () => tableau(CONT, [[a * 100, 'cL']], 'L') }; },
    () => { const b = 5 * rand(2, 19); return { q: `Une bouteille de ${M(1, 'L')} ${M(b, 'cL')}. Combien de cL${N}?`, bonne: M(100 + b, 'cL'), faux: [[M(10 + b, 'cL'), '1 L, c’est 100 cL, pas 10.'], [M(1 + b, 'cL'), 'Il faut d’abord transformer le litre en centilitres.']], indice: `1 L = 100 cL.`, regle: `${M(1, 'L')} = ${M(100, 'cL')}, plus ${M(b, 'cL')} : ${M(100 + b, 'cL')}.`, apres: () => tableau(CONT, [[1, 'L'], [b, 'cL']], 'cL') }; },
    () => { const a = rand(2, 9); return { q: `${M(a, 'cL')} = … mL`, bonne: M(a * 10, 'mL'), faux: [[M(a * 100, 'mL'), 'Trop de zéros !'], [M(a, 'mL'), 'Le millilitre est plus petit : il en faut plus.']], indice: `1 cL = 10 mL.`, regle: `1 cL = 10 mL, donc ${M(a, 'cL')} = ${M(a * 10, 'mL')}.`, apres: () => tableau(CONT, [[a, 'cL']], 'mL') }; }
  ];
  function massesContenances() {
    const ordre = Z.shuffle(GEN_MC.slice());
    serie(3, 8, (shell, go) => leconEcran(shell, '⚖️ Masses et contenances',
      'Ça marche comme les longueurs, avec un tableau. Pour les masses : 1 kilogramme égale 1000 grammes. Pour les liquides : 1 litre égale 100 centilitres, et 1000 millilitres.',
      [h('div', { class: 'card center col' }, h('div', { class: 'hint' }, '⚖️ Les masses'), tableau(MASSE, [[2, 'kg']], 'g'), h('div', { class: 'hint' }, `2${N}kg = 2${N}000${N}g`)),
       h('div', { class: 'card center col' }, h('div', { class: 'hint' }, '🧴 Les contenances'), tableau(CONT, [[1, 'L']], 'cL'), h('div', { class: 'hint' }, `1${N}L = 100${N}cL`)),
       regle([h('b', null, `1${N}kg = 1${N}000${N}g`), h('b', null, `1${N}L = 100${N}cL = 1${N}000${N}mL`), h('b', null, `1${N}cL = 10${N}mL`)])], go),
    (k) => ordre[k % ordre.length]());
  }

  /* ---------- 4. LES DURÉES ---------- */
  const hm = (H, m) => `${H}${N}h${N}${String(m).padStart(2, '0')}`;
  const GEN_DUR = [
    () => { const a = rand(2, 5); return { q: `${M(a, 'h')} = … min`, bonne: M(a * 60, 'min'), faux: [[M(a * 100, 'min'), 'Attention ! 1 heure, c’est 60 minutes, pas 100.'], [M(a * 60 + 20, 'min'), 'Compte de 60 en 60.']], indice: `1 h = 60 min.`, regle: `1 h = 60 min, donc ${M(a, 'h')} = ${a} × 60 = ${M(a * 60, 'min')}.` }; },
    () => { const a = rand(1, 2), b = Z.pick([10, 15, 20, 30, 45]); return { q: `${M(a, 'h')} ${M(b, 'min')} = … min`, bonne: M(a * 60 + b, 'min'), faux: [[M(a * 100 + b, 'min'), 'Attention ! 1 heure, c’est 60 minutes, pas 100.'], [M(a * 60, 'min'), `Tu as oublié les ${b} minutes.`]], indice: `1 h = 60 min. Puis j’ajoute ${M(b, 'min')}.`, regle: `${M(a, 'h')} = ${M(a * 60, 'min')}, plus ${M(b, 'min')} : ${M(a * 60 + b, 'min')}.` }; },
    () => { const t = Z.pick([75, 80, 90, 100, 130, 150]), H = Math.floor(t / 60), m = t % 60; const bonne = `${M(H, 'h')} ${M(m, 'min')}`; return { q: `${M(t, 'min')} = …`, bonne, faux: [[`${M(Math.floor(t / 100), 'h')} ${M(t % 100, 'min')}`, 'Attention ! 1 heure, c’est 60 minutes, pas 100.'], [`${M(H + 1, 'h')} ${M(m, 'min')}`, 'Compte combien de fois 60 dans ' + t + '.']], indice: `1 h = 60 min. Combien de fois 60 dans ${t}${N}?`, regle: `${t} = 60 × ${H} + ${m}, donc ${M(t, 'min')} = ${bonne}.` }; },
    () => { const a = rand(2, 5); return { q: `${M(a, 'min')} = … s`, bonne: M(a * 60, 's'), faux: [[M(a * 100, 's'), 'Attention ! 1 minute, c’est 60 secondes, pas 100.'], [M(a * 10, 's'), '1 minute, c’est 60 secondes.']], indice: `1 min = 60 s.`, regle: `1 min = 60 s, donc ${M(a, 'min')} = ${M(a * 60, 's')}.` }; },
    () => { const H = rand(7, 16), m = 5 * rand(7, 11), d = 5 * rand(3, 7); const tot = m + d; const bonne = hm(H + 1, tot - 60);
      return { q: `Tu pars en trottinette à ${hm(H, m)}. Le trajet dure ${M(d, 'min')}. À quelle heure arrives-tu${N}?`, dit: `Tu pars en trottinette à ${H} heures ${m}. Le trajet dure ${d} minutes. À quelle heure arrives-tu ?`,
        bonne, faux: [[`${H}${N}h${N}${tot}`, `Il n’y a pas ${tot} minutes dans une heure : à 60 minutes, on passe à l’heure suivante.`], [hm(H + 1, tot - 50), 'Compte jusqu’à 60, puis continue dans l’heure suivante.']],
        indice: `De ${hm(H, m)} à ${hm(H + 1, 0)}, il y a ${60 - m} minutes.`, regle: `${hm(H, m)} + ${60 - m} min = ${hm(H + 1, 0)}, puis encore ${tot - 60} min : ${bonne}.` }; },
    () => { const a = rand(2, 5); return { q: `${a} siècles = … ans`, bonne: `${fmt(a * 100)}${N}ans`, faux: [[`${fmt(a * 10)}${N}ans`, '1 siècle, c’est 100 ans.'], [`${fmt(a * 1000)}${N}ans`, '1 000 ans, c’est un millénaire. 1 siècle, c’est 100 ans.']], indice: '1 siècle = 100 ans.', regle: `1 siècle = 100 ans, donc ${a} siècles = ${a * 100} ans.` }; },
    () => { const a = rand(2, 4); return { q: `${a} jours = … h`, bonne: M(a * 24, 'h'), faux: [[M(a * 12, 'h'), 'Une journée entière, avec la nuit, c’est 24 heures.'], [M(a * 60, 'h'), '60, ce sont les minutes dans une heure. 1 jour = 24 h.']], indice: '1 jour = 24 h.', regle: `1 jour = 24 h, donc ${a} jours = ${a} × 24 = ${M(a * 24, 'h')}.` }; },
    () => { const x = Z.pick([[1515, 'XVIe'], [1789, 'XVIIIe'], [800, 'IXe'], [1610, 'XVIIe'], [2026, 'XXIe'], [1914, 'XXe']]); const s = Math.floor((x[0] - 1) / 100) + 1; const rom = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII'][n] + 'e';
      return { q: `En quel siècle est l’année ${x[0]}${N}?`, bonne: `${rom(s)} siècle`, faux: [[`${rom(s - 1)} siècle`, `Astuce : on prend les centaines et on ajoute 1. ${x[0]} : ${Math.floor(x[0] / 100)} + 1 = ${s}.`], [`${rom(s + 1)} siècle`, `Astuce : on prend les centaines et on ajoute 1. ${x[0]} : ${Math.floor(x[0] / 100)} + 1 = ${s}.`]],
        dit: `En quel siècle est l’année ${x[0]} ?`, indice: 'On prend le nombre de centaines, et on ajoute 1.', regle: `${x[0]} : ${Math.floor(x[0] / 100)} centaines, plus 1 = ${s}. C’est le ${rom(s)} siècle (${s}e siècle).` }; }
  ];
  function durees() {
    const ordre = Z.shuffle(GEN_DUR.slice());
    serie(4, 8, (shell, go) => leconEcran(shell, '⏰ Les durées',
      'Attention, piège ! Le temps ne se compte pas par 10 ou par 100. 1 heure égale 60 minutes. 1 minute égale 60 secondes. 1 jour égale 24 heures. 1 siècle égale 100 ans. Pour trouver le siècle d’une année, je prends les centaines et j’ajoute 1 : 1515, c’est 15 plus 1, le 16e siècle.',
      [regle([h('b', null, `1${N}h = 60${N}min ⚠️ pas 100${N}!`), h('b', null, `1${N}min = 60${N}s`), h('b', null, `1 jour = 24${N}h`), h('b', null, '1 siècle = 100 ans')]),
       h('div', { class: 'card center col' }, h('div', { class: 'gros-emoji' }, '🕗'), h('div', null, `De ${hm(8, 40)} à ${hm(9, 0)} : 20${N}min`), h('div', { class: 'hint' }, 'Pour une heure d’arrivée, je vais d’abord jusqu’à l’heure pile.')),
       h('div', { class: 'tip' }, '💡 Le siècle de 1515 : 15 + 1 = 16 → le XVIe siècle.')], go),
    (k) => ordre[k % ordre.length]());
  }

  /* ---------- 5. LE PÉRIMÈTRE ---------- */
  const GEN_PER = [
    () => { const L = rand(5, 12), l = rand(2, L - 2); const P = 2 * (L + l);
      return { visu: figRect(L, l, 'm'), q: `Le jardin de Loulou${N}: quel est son périmètre${N}?`, bonne: M(P, 'm'),
        faux: [[M(L + l, 'm'), 'Tu as compté seulement 2 côtés. Le tour, c’est 4 côtés !'], [M(L * l, 'm') === M(P, 'm') ? M(P + 2, 'm') : M(L * l, 'm'), `${L} × ${l}, c’est l’aire (la surface), pas le tour.`]],
        indice: 'Le périmètre, c’est le tour : j’ajoute les 4 côtés.', regle: `${L} + ${l} + ${L} + ${l} = ${P}. Le périmètre est ${M(P, 'm')}.` }; },
    () => { const c = rand(5, 12); const P = 4 * c;
      return { visu: figCarre(c, 'cm'), q: `Ce carré${N}: quel est son périmètre${N}?`, bonne: M(P, 'cm'),
        faux: [[M(2 * c, 'cm'), 'Tu as compté seulement 2 côtés. Un carré a 4 côtés !'], [M(c * c, 'cm'), `${c} × ${c}, c’est l’aire (la surface), pas le tour.`]],
        indice: 'Un carré a 4 côtés pareils.', regle: `${c} + ${c} + ${c} + ${c} = 4 × ${c} = ${P}. Le périmètre est ${M(P, 'cm')}.` }; },
    () => { const a = rand(6, 12), b = rand(4, 9), c = rand(4, 9); const P = a + b + c;
      return { visu: figTri(a, b, c, 'cm'), q: `Ce triangle${N}: quel est son périmètre${N}?`, bonne: M(P, 'cm'),
        faux: [[M(a + b, 'cm'), 'Il manque un côté : un triangle a 3 côtés.'], [M(P + a, 'cm'), 'Tu as compté un côté deux fois.']],
        indice: 'J’ajoute les 3 côtés du triangle.', regle: `${a} + ${b} + ${c} = ${P}. Le périmètre est ${M(P, 'cm')}.` }; },
    () => { const L = rand(6, 15), l = rand(3, L - 2); const P = 2 * (L + l);
      return { visu: figRect(L, l, 'm', '#fed7aa'), q: `Maman veut mettre une clôture tout autour du potager. Combien de mètres de clôture${N}?`, bonne: M(P, 'm'),
        faux: [[M(L + l, 'm'), 'La clôture fait tout le tour : 4 côtés, pas 2.'], [M(L * l, 'm') === M(P, 'm') ? M(P - 2, 'm') : M(L * l, 'm'), `${L} × ${l}, c’est la surface du potager, pas la clôture.`]],
        indice: 'Une clôture tout autour, c’est le périmètre.', regle: `Le tour : ${L} + ${l} + ${L} + ${l} = ${M(P, 'm')} de clôture.` }; },
    () => { const c = Z.pick([50, 100, 200]), t = rand(2, 3); const P = 4 * c, D = t * P;
      return { visu: figCarre(c, 'm'), q: `Avec ta Kukirin, tu fais ${t} fois le tour de ce parc carré. Quelle distance parcours-tu${N}?`, bonne: M(D, 'm'),
        faux: [[M(P, 'm'), `Ça, c’est un seul tour. Tu en fais ${t} !`], [M(t * c, 'm'), 'Un tour, c’est les 4 côtés du carré.']],
        indice: `D’abord un tour (4 côtés), puis × ${t}.`, regle: `Un tour : 4 × ${c} = ${M(P, 'm')}. ${t} tours : ${t} × ${P} = ${M(D, 'm')}.` }; }
  ];
  function perimetre() {
    const ordre = [0, 1, 2, 3, 4, 0, 1, 4].map(i => GEN_PER[i]);
    serie(5, 8, (shell, go) => leconEcran(shell, '🔲 Le périmètre',
      'Le périmètre, c’est la longueur du tour d’une figure. Imagine une fourmi qui fait tout le tour : elle marche sur tous les côtés. Alors j’ajoute la longueur de tous les côtés. Pour ce rectangle : 6 plus 4 plus 6 plus 4, égale 20 mètres. Attention : ne multiplie pas les côtés, ça, c’est l’aire, la surface.',
      [h('div', { class: 'card center col' }, figRect(6, 4, 'm'), h('div', { class: 'egalite' }, `6 + 4 + 6 + 4 = 20${N}m`)),
       regle([h('span', null, '🐜 ', h('b', null, 'Périmètre'), ' = le tour : j’ajoute tous les côtés'), h('span', null, '▭ Rectangle : L + l + L + l'), h('span', null, '◻️ Carré : 4 × le côté')]),
       h('div', { class: 'tip' }, '💡 Ne multiplie pas la longueur par la largeur : ça, c’est l’aire (la surface).')], go),
    (k) => ordre[k]());
  }

  const JEUX = { 1: unite, 2: longueurs, 3: massesContenances, 4: durees, 5: perimetre };
  Z.screens.mesEtape = (n) => JEUX[n]();
})();
