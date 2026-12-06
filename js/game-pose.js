/* =========================================================
   MULTIPLICATION POSÉE, pas à pas (utilisée par les devoirs : Z.mulPosee)
   ---------------------------------------------------------
   Programme de CM1 : multiplication posée d'entiers.
   Pour chaque chiffre du multiplicateur (unités, puis dizaines…) :
     • « 8 × 6 = ? » (+ la retenue), j'écris l'unité, je retiens la dizaine ;
     • pour les dizaines, je décale : j'écris d'abord un 0 aux unités ;
   puis j'additionne les lignes, colonne par colonne, avec les retenues.
   ========================================================= */
(function () {
  const h = Z.h;
  const fmt = (n) => Number(n).toLocaleString('fr-FR');
  const RANG = ['unités', 'dizaines', 'centaines', 'milliers'];

  function choix(values, bonne, onOk, aide) {
    const grid = h('div', { class: 'choices' });
    let essais = 0;
    values.forEach(v => {
      const b = h('button', { class: 'choice', onclick: () => {
        if (grid.dataset.done || b.classList.contains('bad')) return;
        essais++;
        if (v === bonne) { grid.dataset.done = '1'; b.classList.add('good'); Z.sfx.good(); onOk(essais); return; }
        b.classList.add('bad'); Z.sfx.bad();
        if (essais >= 2) [...grid.children].forEach(x => { if (x._v === bonne) x.classList.add('hint-good'); });
        aide(v, essais);
      } }, String(v));
      b._v = v; grid.appendChild(b);
    });
    if (values.length === 3) grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    return grid;
  }
  const autour = (bonne, ecarts) => {
    const s = new Set([bonne]);
    for (const e of Z.shuffle(ecarts)) { const v = bonne + e; if (v >= 0) s.add(v); if (s.size >= 3) break; }
    return Z.shuffle([...s]);
  };

  Z.mulPosee = function (shell, a, b, onFini, o = {}) {
    const A = String(a), B = String(b), res = a * b;
    const parts = B.split('').reverse().map((c, j) => Number(c) * a * Math.pow(10, j));
    const plusieurs = parts.length > 1;
    const W = Math.max(String(res).length, A.length, B.length + 1, ...parts.map(p => String(p).length)) + 1;
    const S = { ret: {}, P: parts.map(() => ''), R: '', hlA: -1, hlB: -1, hlC: -1 };
    let err = 0;

    /* les étapes */
    const steps = [];
    B.split('').reverse().forEach((c, j) => {
      const m = Number(c);
      if (j > 0) steps.push({ k: 'decale', j });
      let ret = 0;
      A.split('').reverse().forEach((x, i) => {
        x = Number(x);
        const v = x * m + ret, last = i === A.length - 1;
        steps.push({ k: 'mul', j, i, m, x, ret, v, last });
        ret = last ? 0 : Math.floor(v / 10);
      });
    });
    if (plusieurs) {
      let ret = 0;
      const L = Math.max(...parts.map(p => String(p).length));
      for (let c = 0; c < L; c++) {
        const ds = parts.filter(p => p >= Math.pow(10, c) || c === 0).map(p => Math.floor(p / Math.pow(10, c)) % 10);
        const v = ds.reduce((x, y) => x + y, 0) + ret;
        steps.push({ k: 'add', c, ds, ret, v, last: c === L - 1 });
        ret = Math.floor(v / 10);
      }
    }

    /* le dessin */
    const vue = h('div', { class: 'card center' });
    const zone = h('div', { class: 'col' });
    const ligne = (str, extra = {}) => {
      const cells = Array.from({ length: W }, () => ({ t: '' }));
      String(str).split('').reverse().forEach((ch, p) => { cells[W - 1 - p] = { t: ch, pos: p }; });
      return cells;
    };
    const draw = () => {
      const rows = [];
      const r0 = Array.from({ length: W }, (_, k) => { const p = W - 1 - k; return { t: S.ret[p] != null ? String(S.ret[p]) : '', ret: true }; });
      rows.push({ cells: r0, cls: 'ret-row' });
      rows.push({ cells: ligne(A).map(c => Object.assign(c, { hl: c.pos === S.hlA })) });
      const rb = ligne(B).map(c => Object.assign(c, { hl: c.pos === S.hlB, ul: true }));
      rb[W - 1 - B.length] = { t: '×', ul: true }; rb.forEach(c => { c.ul = true; });
      rows.push({ cells: rb });
      S.P.forEach((p, j) => {
        const r = ligne(p).map(c => Object.assign(c, { hl: S.hlC >= 0 && c.pos === S.hlC }));
        if (plusieurs && j === parts.length - 1) { r[0] = { t: '+' }; r.forEach(c => { c.ul = true; }); }
        rows.push({ cells: r });
      });
      if (plusieurs) rows.push({ cells: ligne(S.R).map(c => Object.assign(c, { hl: S.hlC >= 0 && c.pos === S.hlC })), cls: 'res' });
      vue.innerHTML = '';
      vue.append(h('div', { class: 'operation' }, rows.map(R => h('div', { class: 'pot-row ' + (R.cls || '') },
        R.cells.map(c => h('span', { class: 'cell' + (c.ul ? ' ul' : '') + (c.hl ? ' hl' : '') + (c.ret ? ' ret' : '') }, c.t))))));
    };

    let si = 0;
    const consigne = (txt, dit) => zone.append(h('div', { class: 'consigne-div' }, h('b', null, txt), ' ', Z.ear(dit || txt)));
    const next = () => {
      zone.innerHTML = '';
      if (si >= steps.length) return finale();
      const s = steps[si];
      if (s.k === 'decale') {
        S.ret = {}; S.hlA = S.hlB = -1; draw();
        const t = `Maintenant, je multiplie par le chiffre des ${RANG[s.j]} : ${B[B.length - 1 - s.j]}. Il vaut ${B[B.length - 1 - s.j]} ${RANG[s.j]}, alors je décale : j'écris d'abord un 0 aux unités.`;
        zone.append(h('div', { class: 'tip' }, '👉 ', t, ' ', Z.ear(t)),
          h('button', { class: 'btn green wide', onclick: () => { Z.sfx.tap(); S.P[s.j] = '0'.repeat(s.j) + S.P[s.j]; si++; draw(); next(); } }, `✏️ J’écris le 0`));
        Z.speak(t);
        return;
      }
      if (s.k === 'mul') {
        if (s.i === 0) S.ret = {};
        S.hlA = s.i; S.hlB = s.j; S.hlC = -1; draw();
        const q = s.ret ? `${s.m} × ${s.x} + ${s.ret} = ?` : `${s.m} × ${s.x} = ?`;
        const dit = s.ret ? `${s.m} fois ${s.x}, plus la retenue ${s.ret} ?` : `${s.m} fois ${s.x} ?`;
        consigne(q, dit);
        if (s.ret) zone.append(h('div', { class: 'hint center' }, `${s.m} × ${s.x} = ${s.m * s.x}, puis j’ajoute la retenue ${s.ret}.`));
        zone.append(choix(autour(s.v, [1, -1, 10, -10, s.m, -s.m]), s.v, (e) => {
          if (e > 1) err++;
          let t;
          if (s.last) { S.P[s.j] = String(s.v) + S.P[s.j]; t = `${s.v}. C'est le dernier chiffre : j'écris ${s.v}.`; }
          else {
            S.P[s.j] = String(s.v % 10) + S.P[s.j];
            const r = Math.floor(s.v / 10);
            if (r) S.ret[s.i + s.j + 1] = r;
            t = r ? `${s.v}. J'écris ${s.v % 10}, et je retiens ${r}.` : `${s.v}. J'écris ${s.v}.`;
          }
          si++; draw();
          Z.speak(t).then(() => setTimeout(next, 300));
        }, () => { err++; const t = `${s.m} fois ${s.x} égale ${s.m * s.x}.` + (s.ret ? ` Plus la retenue ${s.ret}.` : ''); Z.speak(t); }));
        Z.speak(dit);
        return;
      }
      /* addition des lignes */
      if (s.c === 0) { S.ret = {}; S.hlA = S.hlB = -1; }
      S.hlC = s.c; draw();
      const parts2 = s.ds.concat(s.ret ? [s.ret] : []);
      const q = `${parts2.join(' + ')} = ?`;
      const dit = (s.c === 0 ? `Maintenant, j'additionne les lignes. Colonne des ${RANG[0]} : ` : `Colonne des ${RANG[s.c] || 'dizaines de mille'} : `) + parts2.join(' plus ') + ' ?';
      consigne((s.c === 0 ? '➕ J’additionne : ' : '') + q, dit);
      zone.append(choix(autour(s.v, [1, -1, 2, 10]), s.v, (e) => {
        if (e > 1) err++;
        let t;
        if (s.last) { S.R = String(s.v) + S.R; t = `${s.v}. J'écris ${s.v}.`; }
        else {
          S.R = String(s.v % 10) + S.R;
          const r = Math.floor(s.v / 10);
          if (r) S.ret[s.c + 1] = r;
          t = r ? `${s.v}. J'écris ${s.v % 10}, et je retiens ${r}.` : `${s.v}. J'écris ${s.v}.`;
        }
        si++; draw();
        Z.speak(t).then(() => setTimeout(next, 300));
      }, () => { err++; Z.speak(`Compte bien : ${parts2.join(' plus ')}.`); }));
      Z.speak(dit);
    };
    const finale = () => {
      S.hlA = S.hlB = S.hlC = -1; S.ret = {}; draw();
      const t = `${a} fois ${b} égale ${res}. Bravo !`;
      Z.sfx.win(); Z.confetti(60);
      zone.append(h('div', { class: 'card center col' }, h('div', { class: 'egalite' }, `${fmt(a)} × ${fmt(b)} = ${fmt(res)}`), Z.ear(t)),
        h('button', { class: 'btn orange wide', onclick: () => { Z.sfx.tap(); onFini(err); } }, o.label || 'J’ai fini ! 🏁'));
      Z.speak(t);
    };

    shell.clear(); shell.setSteps(0, 0);
    shell.root.append(h('h2', null, `${a} × ${b}`), vue, zone);
    next();
  };
})();
