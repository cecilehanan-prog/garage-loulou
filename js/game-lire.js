/* =========================================================
   JEU 9 — L'ATELIER LIRE ET ÉCRIRE (avec les 3 poules : Omelette mène)
   ---------------------------------------------------------
   Bilan de Jasmin (sept.-nov.) : Lire 3/6, Écrire 0/2.
   Programme de CM1 : comprendre un texte, repérer les personnages, faire des
   inférences ; écrire un récit organisé (début, problème, fin), avec des mots
   pour enchaîner, des majuscules et des points.
   Adapté à la dyslexie : chaque phrase s'écoute, le texte reste visible,
   l'indice SURLIGNE la phrase où se trouve la réponse (on apprend à
   retourner dans le texte), et on écrit avec des boutons ou en dictant.
   5 étapes :
     1. Le détective des phrases : qui ? où ? quand ? pourquoi ?
     2. Je comprends un texte    : ce qui est écrit, et ce que je devine
     3. Je construis une phrase  : remettre les mots dans l'ordre
     4. J'enchaîne mes idées      : remettre une histoire dans l'ordre
     5. J'écris mon histoire      : début, problème, fin (fiche « rédiger un récit »)
   ========================================================= */
(function () {
  const h = Z.h;
  const N = ' ';
  const ETAPES = [
    { n: 1, ico: '🔎', t: 'Le détective des phrases', s: 'Qui ? Où ? Quand ? Pourquoi ?' },
    { n: 2, ico: '📖', t: 'Je comprends un texte', s: 'Ce qui est écrit, et ce que je devine' },
    { n: 3, ico: '🧩', t: 'Je construis une phrase', s: 'Les mots dans le bon ordre' },
    { n: 4, ico: '🔗', t: 'J’enchaîne mes idées', s: 'D’abord, ensuite, puis, enfin' },
    { n: 5, ico: '✍️', t: 'J’écris mon histoire', s: 'Un début, un problème, une fin' }
  ];
  const st = () => { if (!Z.state.lire) Z.state.lire = { done: {}, textes: [] }; return Z.state.lire; };
  Z.lireBadge = () => { const n = Object.keys(st().done).length; return n ? `⭐ ${n} / 5` : 'Nouveau !'; };
  const nbsp = (t) => t.replace(/ ([?!:;»])/g, N + '$1').replace(/« /g, '«' + N);
  const say = (t) => Z.speak(t, { natural: true });

  function fin(shell, n, erreurs, lignes) {
    const s = st(); s.done[n] = Math.max(s.done[n] || 0, erreurs <= 1 ? 3 : erreurs <= 4 ? 2 : 1); Z.save();
    Z.endScreen(shell, {
      medal: erreurs <= 1 ? '🥇' : erreurs <= 4 ? '🥈' : '🥉', kind: 'lire', eclairs: 15, xp: 20 + Math.max(0, 10 - erreurs * 2),
      title: erreurs <= 1 ? 'Champion de la lecture !' : 'Bravo, c’est réussi !',
      lines: [`${erreurs} erreur${erreurs > 1 ? 's' : ''}`].concat(lignes || []), detail: 'etape' + n,
      again: () => Z.go('lire'), againLabel: '📖 Les étapes'
    });
  }

  /* trois boutons de réponse ; aide(v, essais) quand c'est faux */
  function choix(values, bonne, onOk, aide) {
    const grid = h('div', { class: 'choices une-col' });
    let essais = 0;
    Z.shuffle(values.slice()).forEach(v => {
      const b = h('button', { class: 'choice mot', onclick: () => {
        if (grid.dataset.done || b.classList.contains('bad')) return;
        essais++;
        if (v === bonne) { grid.dataset.done = '1'; b.classList.add('good'); Z.sfx.good(); if (essais === 1) Z.pop('✓'); onOk(essais); return; }
        b.classList.add('bad'); Z.sfx.bad();
        if (essais >= 2) [...grid.children].forEach(x => { if (x._v === bonne) x.classList.add('hint-good'); });
        aide(v, essais);
      } }, nbsp(v));
      b._v = v; grid.appendChild(b);
    });
    return grid;
  }

  /* ---------- MENU ---------- */
  Z.screens.lire = function () {
    const shell = Z.shell({ title: 'Lire et écrire' });
    shell.setSteps(0, 0);
    const s = st(), next = (ETAPES.find(e => !s.done[e.n]) || ETAPES[1]).n;
    const t = `Cot cot ! Salut champion, c'est moi, Omelette, la poule grise ! Ici, c'est moi la cheffe de l'atelier lire et écrire. Coquillette cherche les indices avec toi, et Cacahuète t'aide à écrire tes histoires. Un bon lecteur, c'est un détective : il retourne dans le texte pour trouver les indices. Et un bon écrivain, c'est un mécanicien : il assemble ses phrases dans le bon ordre. Commence par l'étape ${next}.`;
    const textes = s.textes || [];
    shell.root.append(h('h2', null, '📖 Lire et écrire'), Z.loulouSays(t),
      h('div', { class: 'col' }, ETAPES.map(e => h('button', {
        class: 'btn etape-div etape-lire' + (e.n === next ? ' conseil' : ''),
        onclick: () => { Z.sfx.vroum(); Z.go('lireEtape', e.n); }
      }, h('span', { class: 'ed-ico' }, e.ico),
        h('span', { class: 'grow' }, `${e.n}. ${e.t}`, h('small', null, e.s)),
        h('span', { class: 'ed-st' }, s.done[e.n] ? '⭐'.repeat(s.done[e.n]) : e.n === next ? '👉' : '')))),
      textes.length ? h('button', { class: 'btn ghost wide', onclick: () => { Z.sfx.tap(); Z.go('lireTextes'); } }, `📚 Mes histoires (${textes.length})`) : null);
  };

  /* ---------- 1. LE DÉTECTIVE DES PHRASES ---------- */
  /* [phrase, question, bonne, [2 fausses], morceau de la phrase qui donne la réponse] */
  const PHRASES = [
    ['Ce matin, Loulou dort sur le canapé du salon.', 'Où dort Loulou ?', 'Sur le canapé', ['Dans son panier', 'Dans le jardin'], 'sur le canapé du salon'],
    ['Ce matin, Loulou dort sur le canapé du salon.', 'Quand Loulou dort-il ?', 'Ce matin', ['Ce soir', 'La nuit'], 'Ce matin'],
    ['Mercredi, Jasmin roule en trottinette jusqu’au parc avec Maman.', 'Avec qui Jasmin roule-t-il ?', 'Avec Maman', ['Avec Moezeh', 'Avec Loulou'], 'avec Maman'],
    ['Mercredi, Jasmin roule en trottinette jusqu’au parc avec Maman.', 'Où va Jasmin ?', 'Au parc', ['À l’école', 'Au garage'], 'jusqu’au parc'],
    ['Coquillette court vite vers le poulailler, car il commence à pleuvoir.', 'Pourquoi Coquillette court-elle ?', 'Parce qu’il pleut', ['Parce qu’elle a faim', 'Parce qu’elle a peur du chat'], 'car il commence à pleuvoir'],
    ['Omelette a pondu un gros œuf blanc dans la paille.', 'Qui a pondu un œuf ?', 'Omelette', ['Coquillette', 'Loulou'], 'Omelette'],
    ['Omelette a pondu un gros œuf blanc dans la paille.', 'Où est l’œuf ?', 'Dans la paille', ['Dans le panier', 'Sous l’arbre'], 'dans la paille'],
    ['Moezeh a grimpé dans l’arbre pour regarder les oiseaux.', 'Pourquoi Moezeh a-t-il grimpé dans l’arbre ?', 'Pour regarder les oiseaux', ['Pour dormir', 'Pour se cacher de Loulou'], 'pour regarder les oiseaux'],
    ['Après l’école, Maman prépare une crêpe au chocolat pour le goûter.', 'Quand Maman prépare-t-elle la crêpe ?', 'Après l’école', ['Avant l’école', 'Le dimanche'], 'Après l’école'],
    ['Après l’école, Maman prépare une crêpe au chocolat pour le goûter.', 'Qui prépare la crêpe ?', 'Maman', ['Mamie', 'Jasmin'], 'Maman'],
    ['Le pneu de la trottinette est crevé, alors Jasmin rentre à pied.', 'Pourquoi Jasmin rentre-t-il à pied ?', 'Le pneu est crevé', ['Il est fatigué', 'Il pleut'], 'Le pneu de la trottinette est crevé'],
    ['Doudou se cache sous le lit quand l’aspirateur fait du bruit.', 'Quand Doudou se cache-t-il ?', 'Quand l’aspirateur fait du bruit', ['Quand il a sommeil', 'Quand Maman l’appelle'], 'quand l’aspirateur fait du bruit'],
    ['Doudou se cache sous le lit quand l’aspirateur fait du bruit.', 'Où se cache Doudou ?', 'Sous le lit', ['Sous la table', 'Dans le placard'], 'sous le lit'],
    ['Samedi soir, toute la famille regarde un film dans le salon.', 'Quand la famille regarde-t-elle un film ?', 'Samedi soir', ['Dimanche matin', 'Mercredi'], 'Samedi soir']
  ];
  Z.LIRE_PHRASES = PHRASES;   // aussi utilisées par Omelette aux arrêts du permis trottinette
  const MOTS_Q = {
    Qui: 'Qui ? Je cherche une personne ou un animal.', 'Où': 'Où ? Je cherche un lieu, un endroit.',
    Quand: 'Quand ? Je cherche un moment : un jour, une heure.', Pourquoi: 'Pourquoi ? Je cherche une raison : souvent après « car », « parce que » ou « pour ».',
    Avec: 'Avec qui ? Je cherche une personne.'
  };
  const motQ = (q) => (q.match(/^(Qui|Où|Quand|Pourquoi|Avec)/) || [])[1];
  const surligne = (phrase, cle) => {
    const i = phrase.indexOf(cle);
    if (i < 0) return [nbsp(phrase)];
    return [nbsp(phrase.slice(0, i)), h('mark', { class: 'indice' }, nbsp(cle)), nbsp(phrase.slice(i + cle.length))];
  };
  function detective() {
    const shell = Z.shell({ title: 'Le détective des phrases' });
    const G = 8, list = Z.shuffle(PHRASES.slice()).slice(0, G);
    let k = 0, err = 0;
    const lecon = () => {
      shell.clear(); shell.setSteps(G, 0);
      const t = 'Le mot de la question te dit ce que tu cherches. Qui : une personne ou un animal. Où : un lieu. Quand : un moment. Pourquoi : une raison, souvent après car, parce que, ou pour. Lis la phrase, écoute la question, et retrouve la réponse dans la phrase.';
      shell.root.append(h('h2', null, '🔎 Le détective des phrases'), Z.loulouSays(t),
        h('div', { class: 'card rule' }, ['Qui', 'Où', 'Quand', 'Pourquoi'].map(m => h('div', null, h('b', { class: 'q-' + m.toLowerCase().replace('ù', 'u') }, m + N + '?'), ' ', MOTS_Q[m].replace(/^[^?]+\? /, '')))),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.vroum(); ask(); } }, 'J’ai compris, je joue ! ➡️'));
    };
    const ask = () => {
      if (k >= G) return fin(shell, 1, err, ['Tu es un vrai détective !']);
      shell.clear(); shell.setSteps(G, k);
      const [phrase, q, bonne, faux, cle] = list[k];
      const box = h('div', { class: 'card texte-lire' }, h('p', null, nbsp(phrase)), Z.ear(phrase, { natural: true }));
      const tip = h('div');
      const m = motQ(q);
      shell.root.append(h('h2', null, '🔎 Lis la phrase'), box,
        h('div', { class: 'card center row', style: { justifyContent: 'center' } }, h('div', { class: 'question q-lire' }, nbsp(q)), Z.ear(q, { natural: true })),
        choix([bonne].concat(faux), bonne, () => {
          box.querySelector('p').replaceChildren(...surligne(phrase, cle));
          k++; say(`Oui ! ${bonne}.`).then(() => setTimeout(ask, 900));
        }, (v, e) => {
          err++;
          box.querySelector('p').replaceChildren(...surligne(phrase, cle));
          const t = (MOTS_Q[m] || '') + ' Regarde le morceau surligné dans la phrase.';
          tip.replaceChildren(h('div', { class: 'tip' }, '💡 ' + nbsp(t)));
          say((e >= 2 ? '' : 'Pas grave. ') + t + ' ' + cle);
        }), tip);
      say(`${phrase} ... ${q}`);
    };
    lecon();
  }

  /* ---------- 2. JE COMPRENDS UN TEXTE ---------- */
  /* questions : sorte = 'écrit' (la réponse est dans le texte) | 'devine' (inférence) | 'mot' (vocabulaire) ; cle = n° de la phrase */
  const TEXTES = [
    { titre: 'La crevaison', e: '🛴', phrases: [
      'Samedi, Jasmin est parti au parc avec sa trottinette.',
      'Au milieu du chemin, il a entendu un drôle de « pschhh ».',
      'Il s’est arrêté et il a regardé sa roue avant : elle était toute plate.',
      'Heureusement, Maman avait une pompe et une rustine dans son sac.',
      'Dix minutes plus tard, Jasmin roulait de nouveau, tout content.'],
      questions: [
        { q: 'Où allait Jasmin ?', bonne: 'Au parc', faux: ['À l’école', 'Chez Mamie'], sorte: 'écrit', cle: 0 },
        { q: 'Que s’est-il passé avec la roue ?', bonne: 'Elle était crevée', faux: ['Elle était cassée en deux', 'Elle était perdue'], sorte: 'devine', cle: 2, pourquoi: 'Le texte ne dit pas « crevée », mais une roue toute plate qui fait « pschhh », c’est une crevaison.' },
        { q: 'Qui a réparé la roue ?', bonne: 'Maman, avec sa pompe et une rustine', faux: ['Un garagiste', 'Un copain'], sorte: 'devine', cle: 3, pourquoi: 'C’est Maman qui avait la pompe et la rustine dans son sac.' },
        { q: 'Comment se sent Jasmin à la fin ?', bonne: 'Content', faux: ['Triste', 'En colère'], sorte: 'écrit', cle: 4 }
      ] },
    { titre: 'Le mystère de l’œuf', e: '🥚', phrases: [
      'Chaque matin, Maman va chercher les œufs au poulailler.',
      'Mais ce matin-là, le nid était vide.',
      'Coquillette et Omelette caquetaient très fort près de la haie.',
      'Maman s’est approchée de la haie et elle a souri.',
      'Cachés sous les feuilles, il y avait trois beaux œufs.'],
      questions: [
        { q: 'Que fait Maman chaque matin ?', bonne: 'Elle va chercher les œufs', faux: ['Elle donne à manger au chat', 'Elle part au travail'], sorte: 'écrit', cle: 0 },
        { q: 'Pourquoi le nid était-il vide ?', bonne: 'Les poules avaient pondu ailleurs', faux: ['Un renard avait mangé les œufs', 'Maman avait déjà pris les œufs'], sorte: 'devine', cle: 4, pourquoi: 'Les œufs étaient cachés sous la haie : les poules avaient pondu là-bas, pas dans le nid.' },
        { q: 'Pourquoi les poules caquetaient-elles ?', bonne: 'Pour montrer où étaient leurs œufs', faux: ['Parce qu’elles avaient froid', 'Parce qu’elles voulaient dormir'], sorte: 'devine', cle: 2, pourquoi: 'Elles caquetaient près de la haie… justement là où étaient les œufs.' },
        { q: 'Combien d’œufs Maman a-t-elle trouvés ?', bonne: 'Trois', faux: ['Deux', 'Aucun'], sorte: 'écrit', cle: 4 }
      ] },
    { titre: 'Loulou et l’orage', e: '⛈️', phrases: [
      'Le ciel est devenu tout noir et le tonnerre a grondé.',
      'Loulou a couru se cacher sous le lit de Jasmin.',
      'Ses oreilles étaient couchées et ses poils étaient tout hérissés.',
      'Jasmin s’est assis par terre et il lui a parlé doucement.',
      'Quand la pluie s’est arrêtée, Loulou est sorti et il a ronronné.'],
      questions: [
        { q: 'Où Loulou s’est-il caché ?', bonne: 'Sous le lit de Jasmin', faux: ['Dans le placard', 'Sous la table'], sorte: 'écrit', cle: 1 },
        { q: 'Que ressent Loulou pendant l’orage ?', bonne: 'Il a peur', faux: ['Il est content', 'Il a faim'], sorte: 'devine', cle: 2, pourquoi: 'Il se cache, ses oreilles sont couchées et ses poils hérissés : ce sont des signes de peur.' },
        { q: 'Que veut dire « le tonnerre a grondé » ?', bonne: 'Il a fait un grand bruit', faux: ['Il s’est fâché', 'Il a fait de la lumière'], sorte: 'mot', cle: 0, pourquoi: 'Gronder, pour le tonnerre, c’est faire un grand bruit sourd.' },
        { q: 'Pourquoi Loulou ronronne-t-il à la fin ?', bonne: 'L’orage est fini, il est rassuré', faux: ['Il veut sortir dehors', 'Il a mal au ventre'], sorte: 'devine', cle: 4, pourquoi: 'La pluie s’est arrêtée et Jasmin l’a consolé : il n’a plus peur.' }
      ] },
    { titre: 'Le concours de Moezeh', e: '🏆', phrases: [
      'Moezeh voulait gagner le concours du plus grand saut.',
      'Tous les jours, il s’entraînait à sauter sur le muret du jardin.',
      'Le jour du concours, il était très nerveux et ses pattes tremblaient.',
      'Il a pris son élan, il a sauté… et il a atterri tout en haut de l’armoire !',
      'Le jury a applaudi : Moezeh avait gagné la médaille d’or.'],
      questions: [
        { q: 'Que voulait faire Moezeh ?', bonne: 'Gagner un concours de saut', faux: ['Attraper un oiseau', 'Dormir sur l’armoire'], sorte: 'écrit', cle: 0 },
        { q: 'Que veut dire « nerveux » ?', bonne: 'Inquiet, pas tranquille', faux: ['Très fort', 'Fatigué'], sorte: 'mot', cle: 2, pourquoi: 'Ses pattes tremblaient : il était inquiet avant le concours.' },
        { q: 'Pourquoi Moezeh a-t-il réussi ?', bonne: 'Il s’était entraîné tous les jours', faux: ['Il avait de la chance', 'L’armoire était petite'], sorte: 'devine', cle: 1, pourquoi: 'Le texte dit qu’il s’entraînait tous les jours : c’est pour ça qu’il a réussi.' },
        { q: 'Quelle médaille a-t-il gagnée ?', bonne: 'La médaille d’or', faux: ['La médaille d’argent', 'Aucune médaille'], sorte: 'écrit', cle: 4 }
      ] }
  ];
  const SORTES = { 'écrit': '🔎 C’est écrit dans le texte', devine: '🧠 Je devine avec des indices', mot: '📚 Le sens d’un mot' };
  function texte() {
    const shell = Z.shell({ title: 'Je comprends un texte' });
    const choisis = Z.shuffle(TEXTES.slice()).slice(0, 2);
    const G = choisis.reduce((a, t) => a + t.questions.length, 0);
    let ti = 0, qi = 0, k = 0, err = 0;
    const carte = (T, hl, petit) => h('div', { class: 'card texte-lire' + (petit ? ' petit' : '') },
      h('div', { class: 'row' }, h('b', { class: 'grow' }, `${T.e} ${T.titre}`), Z.ear(T.titre + '. ' + T.phrases.join(' '), { natural: true })),
      T.phrases.map((p, i) => h('p', { class: i === hl ? 'indice-p' : '' }, nbsp(p))));
    const lire = () => {
      const T = choisis[ti];
      shell.clear(); shell.setSteps(G, k);
      const t = ti === 0 ? 'Lis le texte, ou écoute-le. Ensuite, je te pose des questions. Le texte reste là : un bon lecteur retourne toujours dans le texte pour vérifier !' : 'Deuxième texte ! Lis-le bien.';
      shell.root.append(h('h2', null, '📖 Je lis le texte'), Z.loulouSays(t, { speak: false }), carte(T, -1),
        h('div', { class: 'card rule' }, Object.values(SORTES).map(s => h('div', null, s))),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.vroum(); Z.stopSpeak(); ask(); } }, 'J’ai lu, aux questions ! ➡️'));
      say(t + ' ' + T.titre + '. ' + T.phrases.join(' '));
    };
    const ask = () => {
      const T = choisis[ti];
      if (qi >= T.questions.length) { ti++; qi = 0; if (ti >= choisis.length) return fin(shell, 2, err, ['2 textes compris']); return lire(); }
      shell.clear(); shell.setSteps(G, k);
      const Q = T.questions[qi];
      const zone = h('div', null, carte(T, -1, true));
      const tip = h('div');
      shell.root.append(h('h2', null, `📖 Question ${qi + 1} sur ${T.questions.length}`), zone,
        h('div', { class: 'sorte-q' }, SORTES[Q.sorte]),
        h('div', { class: 'card center row', style: { justifyContent: 'center' } }, h('div', { class: 'question q-lire' }, nbsp(Q.q)), Z.ear(Q.q, { natural: true })),
        choix([Q.bonne].concat(Q.faux), Q.bonne, () => {
          const t = `Oui ! ${Q.bonne}.` + (Q.pourquoi ? ' ' + Q.pourquoi : '');
          tip.replaceChildren(h('div', { class: 'tip ok-tip' }, '✅ ' + nbsp(Q.pourquoi || Q.bonne + '.')));
          zone.replaceChildren(carte(T, Q.cle, true));
          qi++; k++;
          say(t).then(() => setTimeout(ask, 900));
        }, (v, e) => {
          err++;
          zone.replaceChildren(carte(T, Q.cle, true));
          setTimeout(() => { const p = zone.querySelector('.indice-p'); if (p) p.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 50);
          const t = Q.sorte === 'écrit' ? 'La réponse est écrite dans la phrase surlignée. Relis-la.' : Q.sorte === 'mot' ? 'Relis la phrase surlignée : elle t’aide à comprendre le mot.' : 'Ce n’est pas écrit tel quel : cherche les indices dans la phrase surlignée.';
          tip.replaceChildren(h('div', { class: 'tip' }, '💡 ' + nbsp(t)));
          say((e >= 2 ? '' : 'Pas grave. ') + t + ' ' + T.phrases[Q.cle]);
        }), tip);
      say(Q.q);
    };
    lire();
  }

  /* ---------- 3. JE CONSTRUIS UNE PHRASE ---------- */
  const A_CONSTRUIRE = [
    'Loulou | mange | ses croquettes | dans la cuisine | .',
    'Ma trottinette | roule | très vite | dans la descente | .',
    'Les poules | picorent | des graines | dans le jardin | .',
    'Ce matin | , | Maman | a réparé | mon vélo | .',
    'Moezeh | dort | sur le radiateur | .',
    'Pendant la récréation | , | je joue | au foot | avec mes copains | .',
    'Est-ce que | tu viens | au parc | avec moi | ?',
    'Doudou | a renversé | le verre d’eau | sur la table | .',
    'Demain | , | nous irons | à la piscine | .',
    'Quel | beau | saut | , | Moezeh | !'
  ];
  function construire() {
    const shell = Z.shell({ title: 'Je construis une phrase' });
    const G = 6, list = Z.shuffle(A_CONSTRUIRE.slice()).slice(0, G);
    let k = 0, err = 0;
    const lecon = () => {
      shell.clear(); shell.setSteps(G, 0);
      const t = 'Une phrase, c’est comme une trottinette : chaque pièce a sa place. Elle commence par une majuscule, et elle se termine par un point. Touche les morceaux dans le bon ordre. Astuce : le morceau avec la majuscule va au début, et le point va à la fin !';
      shell.root.append(h('h2', null, '🧩 Je construis une phrase'), Z.loulouSays(t),
        h('div', { class: 'card rule' }, h('div', null, '🔠 Une ', h('b', null, 'majuscule'), ' au début'), h('div', null, '⏺️ Un ', h('b', null, 'point'), ' à la fin ( . ou ? ou ! )'), h('div', null, '👂 Lis ta phrase à voix haute : elle doit avoir du sens')),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.vroum(); ask(); } }, 'J’ai compris, je joue ! ➡️'));
    };
    const ask = () => {
      if (k >= G) return fin(shell, 3, err, ['Tes phrases roulent !']);
      shell.clear(); shell.setSteps(G, k);
      const bons = list[k].split(' | ');
      const texte = bons.join(' ').replace(/ ([.,])/g, '$1').replace(/ ([?!])/g, N + '$1');
      let pris = [];
      const ligne = h('div', { class: 'phrase-construite' });
      const reserve = h('div', { class: 'morceaux' });
      const tip = h('div');
      let essais = 0;
      const pieces = Z.shuffle(bons.map((m, i) => ({ m, i })));
      const draw = () => {
        ligne.replaceChildren(...(pris.length ? pris.map((p, j) => h('button', { class: 'morceau pris', onclick: () => { Z.sfx.tap(); pris.splice(j, 1); draw(); } }, p.m)) : [h('span', { class: 'hint' }, 'Touche les morceaux…')]));
        reserve.replaceChildren(...pieces.filter(p => !pris.includes(p)).map(p => h('button', { class: 'morceau' + (/^[.?!,]$/.test(p.m) ? ' ponct' : ''), onclick: () => { Z.sfx.tap(); pris.push(p); draw(); if (pris.length === bons.length) verifie(); } }, p.m)));
      };
      const verifie = () => {
        const ok = pris.every((p, j) => p.m === bons[j]);
        if (ok) {
          Z.sfx.good(); if (!essais) Z.pop('✓');
          ligne.classList.add('ok');
          tip.replaceChildren(h('div', { class: 'tip ok-tip' }, '✅ ' + texte));
          k++; say('Bravo ! ' + texte).then(() => setTimeout(ask, 900));
          return;
        }
        essais++; err++; Z.sfx.bad();
        const j = pris.findIndex((p, x) => p.m !== bons[x]);
        const t = j === 0 ? `Le début n’est pas bon. Cherche le morceau qui commence par une majuscule : « ${bons[0]} ».`
          : `Le début est juste jusqu’à « ${bons[j - 1]} ». Après, il faut « ${bons[j]} ».`;
        pris = pris.slice(0, j);
        tip.replaceChildren(h('div', { class: 'tip' }, '💡 ' + nbsp(t)));
        say(t); draw();
      };
      draw();
      shell.root.append(h('h2', null, '🧩 Remets la phrase dans l’ordre'), ligne, reserve, tip,
        h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'btn ghost small-btn', onclick: () => { Z.sfx.tap(); say(texte); } }, '👂 Écouter la phrase')));
    };
    lecon();
  }

  /* ---------- 4. J'ENCHAÎNE MES IDÉES ---------- */
  const HISTOIRES = [
    { titre: 'Le gâteau', e: '🎂', etapes: ['D’abord, j’ai cassé les œufs d’Omelette dans un saladier.', 'Ensuite, j’ai ajouté la farine, le sucre et le chocolat.', 'Puis, Maman a mis le gâteau au four.', 'Enfin, nous l’avons mangé tout chaud !'] },
    { titre: 'La balade', e: '🛴', etapes: ['D’abord, j’ai mis mon casque et j’ai pris ma trottinette.', 'Ensuite, j’ai roulé jusqu’au parc avec Maman.', 'Puis, nous avons fait la course dans la grande allée.', 'Enfin, nous sommes rentrés à la maison, fatigués mais contents.'] },
    { titre: 'Le bain de Doudou', e: '🛁', etapes: ['Un jour, Doudou est tombé dans une flaque de boue.', 'Alors, Maman l’a attrapé pour lui donner un bain.', 'Mais Doudou s’est sauvé en mettant de l’eau partout !', 'Finalement, il s’est séché au soleil sur la terrasse.'] },
    { titre: 'Le réveil', e: '⏰', etapes: ['Ce matin-là, mon réveil n’a pas sonné.', 'Soudain, Loulou a sauté sur mon lit en miaulant.', 'Alors, j’ai vu l’heure et je me suis habillé très vite.', 'Finalement, je suis arrivé à l’école juste à temps.'] }
  ];
  function enchainer() {
    const shell = Z.shell({ title: 'J’enchaîne mes idées' });
    const list = Z.shuffle(HISTOIRES.slice()).slice(0, 3), G = list.length;
    let k = 0, err = 0;
    const lecon = () => {
      shell.clear(); shell.setSteps(G, 0);
      const t = 'Une histoire, ça se raconte dans l’ordre. Des petits mots t’aident : d’abord, ensuite, puis, enfin. Ou bien : un jour, soudain, alors, finalement. Touche les phrases dans le bon ordre pour remettre l’histoire en place.';
      shell.root.append(h('h2', null, '🔗 J’enchaîne mes idées'), Z.loulouSays(t),
        h('div', { class: 'card rule' },
          h('div', null, '1️⃣ ', h('b', null, 'D’abord'), ' · ', h('b', null, 'Un jour'), ' · ', h('b', null, 'Ce matin-là')),
          h('div', null, '2️⃣ ', h('b', null, 'Ensuite'), ' · ', h('b', null, 'Soudain')),
          h('div', null, '3️⃣ ', h('b', null, 'Puis'), ' · ', h('b', null, 'Alors'), ' · ', h('b', null, 'Mais')),
          h('div', null, '4️⃣ ', h('b', null, 'Enfin'), ' · ', h('b', null, 'Finalement'))),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.vroum(); ask(); } }, 'J’ai compris, je joue ! ➡️'));
    };
    const ask = () => {
      if (k >= G) return fin(shell, 4, err, [`${G} histoires remises en ordre`]);
      shell.clear(); shell.setSteps(G, k);
      const H = list[k];
      let rang = 0;
      const tip = h('div');
      const faites = h('div', { class: 'col' });
      const reste = h('div', { class: 'col' });
      Z.shuffle(H.etapes.map((p, i) => ({ p, i }))).forEach(x => {
        const b = h('button', { class: 'btn etape-histoire', onclick: () => {
          if (x.i === rang) {
            Z.sfx.good(); rang++;
            b.remove(); faites.append(h('div', { class: 'card histoire-ok' }, h('b', null, rang + '. '), nbsp(x.p)));
            tip.replaceChildren();
            if (rang === H.etapes.length) { k++; say('Bravo ! ' + H.etapes.join(' ')).then(() => setTimeout(ask, 900)); }
            else say(x.p);
            return;
          }
          err++; Z.sfx.bad(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500);
          const t = rang === 0 ? 'Cherche la phrase qui commence l’histoire : avec d’abord, un jour, ou ce matin-là.' : rang === H.etapes.length - 1 ? 'Cherche la phrase qui finit l’histoire : avec enfin ou finalement.' : 'Que se passe-t-il juste après ? Regarde les petits mots : ensuite, soudain, puis, alors, mais.';
          tip.replaceChildren(h('div', { class: 'tip' }, '💡 ' + nbsp(t))); say(t);
        } }, nbsp(x.p), ' ', Z.ear(x.p, { natural: true }));
        reste.append(b);
      });
      shell.root.append(h('h2', null, `${H.e} ${H.titre}`), h('div', { class: 'hint center' }, 'Touche les phrases dans l’ordre de l’histoire'), faites, tip, reste);
      say('Remets l’histoire dans l’ordre : ' + H.titre);
    };
    lecon();
  }

  /* ---------- 5. J'ÉCRIS MON HISTOIRE ---------- */
  const SUJETS = [
    { titre: 'La course de trottinettes', e: '🛴', parties: [
      { nom: 'Le début', q: 'Qui ? Où ? Quand ?', mot: 'Un jour, ', idees: ['je suis allé au parc avec ma Kukirin', 'Loulou et moi, nous sommes partis faire une course', 'il y avait une grande course de trottinettes dans ma ville'] },
      { nom: 'Le problème', q: 'Que se passe-t-il de surprenant ?', mot: 'Soudain, ', idees: ['ma batterie est tombée en panne', 'un chien a traversé la piste en courant', 'il s’est mis à pleuvoir très fort'] },
      { nom: 'Ce que je fais', q: 'Que fais-tu ? Que ressens-tu ?', mot: 'Alors, ', idees: ['j’ai poussé ma trottinette avec mon pied, sans abandonner', 'j’ai freiné de toutes mes forces, j’avais un peu peur', 'j’ai mis ma capuche et j’ai continué, très concentré'] },
      { nom: 'La fin', q: 'Comment ça se termine ?', mot: 'Finalement, ', idees: ['je suis arrivé deuxième et j’étais très fier', 'j’ai gagné une médaille et toute ma famille a applaudi', 'nous sommes rentrés trempés, mais nous avons bien rigolé'] }
    ] },
    { titre: 'Les poules ont disparu', e: '🐔', parties: [
      { nom: 'Le début', q: 'Qui ? Où ? Quand ?', mot: 'Ce matin-là, ', idees: ['je suis allé donner du grain à Coquillette et Omelette', 'Maman m’a demandé de chercher les œufs au poulailler', 'il faisait très froid dans le jardin'] },
      { nom: 'Le problème', q: 'Que se passe-t-il de surprenant ?', mot: 'Soudain, ', idees: ['j’ai vu que le poulailler était vide', 'j’ai remarqué que la porte du jardin était ouverte', 'j’ai entendu des « cot cot » très loin'] },
      { nom: 'Ce que je fais', q: 'Que fais-tu ? Que ressens-tu ?', mot: 'Alors, ', idees: ['j’ai suivi les plumes par terre comme un détective', 'j’ai appelé Loulou pour qu’il m’aide à chercher', 'j’ai couru partout, j’étais très inquiet'] },
      { nom: 'La fin', q: 'Comment ça se termine ?', mot: 'Finalement, ', idees: ['je les ai trouvées chez le voisin, en train de manger ses salades', 'elles étaient cachées sous la haie avec trois œufs', 'elles sont revenues toutes seules à l’heure du goûter'] }
    ] }
  ];
  function ecrire() {
    const shell = Z.shell({ title: 'J’écris mon histoire' });
    let S = null, pi = 0;
    const phrasesFaites = [];
    const choixSujet = () => {
      shell.clear(); shell.setSteps(4, 0);
      const t = 'Tu vas écrire une vraie histoire, en 4 parties : le début, le problème, ce que tu fais, et la fin. Pour chaque partie, choisis une idée, ou écris la tienne : tu peux aussi la dicter avec le micro du clavier. Choisis ton histoire !';
      shell.root.append(h('h2', null, '✍️ J’écris mon histoire'), Z.loulouSays(t),
        h('div', { class: 'card rule' }, h('div', null, '1️⃣ ', h('b', null, 'Le début'), ' : qui, où, quand'), h('div', null, '2️⃣ ', h('b', null, 'Le problème'), ' : soudain…'), h('div', null, '3️⃣ ', h('b', null, 'Ce que je fais'), ' : alors…'), h('div', null, '4️⃣ ', h('b', null, 'La fin'), ' : finalement…')),
        ...SUJETS.map(s => h('button', { class: 'btn etape-div etape-lire', onclick: () => { Z.sfx.vroum(); S = s; partie(); } }, h('span', { class: 'ed-ico' }, s.e), h('span', { class: 'grow' }, s.titre))));
    };
    const partie = () => {
      if (pi >= S.parties.length) return relire();
      const P = S.parties[pi];
      shell.clear(); shell.setSteps(4, pi);
      const ta = h('textarea', { class: 'ecrit-libre', rows: 3, placeholder: 'J’écris ou je dicte mon idée…' });
      const valider = (txt) => {
        txt = txt.trim().replace(/[.!?…]+$/, '');
        if (!txt) return;
        phrasesFaites[pi] = P.mot + txt.charAt(0).toLowerCase() + txt.slice(1) + '.';
        Z.sfx.good(); pi++; partie();
      };
      const deja = phrasesFaites.slice(0, pi);
      shell.root.append(h('h2', null, `${pi + 1}. ${P.nom}`),
        deja.length ? h('div', { class: 'card texte-lire petit' }, deja.map(p => h('p', null, nbsp(p)))) : null,
        Z.loulouSays(`${P.nom}. ${P.q} Ta phrase commence par : ${P.mot}`),
        h('div', { class: 'card col' }, h('div', { class: 'debut-phrase' }, h('b', null, P.mot.trim()), ' …'),
          P.idees.map(i => h('button', { class: 'btn idee', onclick: () => valider(i) }, nbsp(i), ' ', Z.ear(P.mot + i, { natural: true })))),
        h('div', { class: 'card col' }, h('b', null, '✏️ Ou mon idée à moi :'), ta,
          h('button', { class: 'btn green wide', onclick: () => valider(ta.value) }, 'C’est ma phrase ✅')));
    };
    const relire = () => {
      shell.clear(); shell.setSteps(4, 4);
      const txt = phrasesFaites.join(' ');
      const coches = ['Mon histoire a un début, un problème et une fin', 'J’ai mis une majuscule au début de chaque phrase', 'J’ai mis un point à la fin de chaque phrase', 'J’ai utilisé des mots pour enchaîner (un jour, soudain, alors, finalement)'];
      const etat = coches.map(() => false);
      const fini = h('button', { class: 'btn orange wide', disabled: true, onclick: () => {
        const s = st(); s.textes = (s.textes || []).concat([{ d: Z.today(), titre: S.titre, texte: txt }]).slice(-20);
        s.done[5] = 3; Z.save();
        Z.endScreen(shell, { medal: '🏅', kind: 'lire', eclairs: 25, xp: 30, title: 'Bravo, écrivain !', lines: ['Ton histoire est rangée dans « Mes histoires »', '✍️ Recopie-la dans ton cahier'], detail: 'etape5', again: () => Z.go('lire'), againLabel: '📖 Les étapes' });
      } }, 'J’ai relu et recopié mon histoire 🏁');
      shell.root.append(h('h2', null, `${S.e} ${S.titre}`), Z.loulouSays('Bravo ! Voici ton histoire. Écoute-la, relis-la, puis coche la liste. Ensuite, recopie-la dans ton cahier.', { speak: false }),
        h('div', { class: 'card texte-lire' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, S.titre), Z.ear(S.titre + '. ' + txt, { natural: true })), phrasesFaites.map(p => h('p', null, nbsp(p)))),
        h('div', { class: 'card col' }, h('b', null, '✅ Je me relis'), coches.map((c, i) => {
          const b = h('button', { class: 'coche', onclick: () => { Z.sfx.tap(); etat[i] = !etat[i]; b.classList.toggle('on', etat[i]); b.firstChild.textContent = etat[i] ? '☑️ ' : '⬜ '; fini.disabled = !etat.every(Boolean); } }, h('span', null, '⬜ '), nbsp(c));
          return b;
        })), fini);
      say('Bravo ! Voici ton histoire. ' + S.titre + '. ' + txt);
    };
    choixSujet();
  }

  /* ---------- mes histoires (pour Maman et pour relire) ---------- */
  Z.screens.lireTextes = function () {
    const shell = Z.shell({ title: 'Mes histoires' });
    shell.setSteps(0, 0);
    const list = (st().textes || []).slice().reverse();
    shell.root.append(h('h2', null, '📚 Mes histoires'),
      ...list.map(t => h('div', { class: 'card texte-lire' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, t.titre), Z.ear(t.titre + '. ' + t.texte, { natural: true })), h('small', null, t.d), h('p', null, nbsp(t.texte)))),
      h('button', { class: 'btn ghost wide', onclick: () => { Z.sfx.tap(); Z.go('lire'); } }, '↩️ Les étapes'));
  };

  const JEUX = { 1: detective, 2: texte, 3: construire, 4: enchainer, 5: ecrire };
  Z.screens.lireEtape = (n) => JEUX[n]();
})();
