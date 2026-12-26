/* SUIVANT — acte III : les choses. Douze tickets, puis le relief. */
(function (g) {
  'use strict';
  const SV = g.SV, AN = 525600;
  const A3 = SV.A3 = {};
  const n = A3.n = 8;
  A3.GUICHETS = 23114806;                                   // minutes de temps mort par seconde, tout inoccupé

  /* D : délai d'une attente (années) ; but : cascades pondérées à atteindre */
  A3.STRATES = [
    { id: 'eau', nom: 'L’eau', ap: 'appelée', D: 9 / 365, but: 7000 },
    { id: 'vivant', nom: 'Le vivant', ap: 'appelé', D: 40, but: 22000 },
    { id: 'roche', nom: 'La roche', ap: 'appelée', D: 5e7, but: 60000 },
    { id: 'noyaux', nom: 'Les noyaux', ap: 'appelés', D: 6.4e9, but: 40000 }
  ];
  A3.neuf = () => ({
    phase: 'rouleau', t: 0, n: 0, pret: 0, s: 0, g: new Array(n * n).fill(0), pr: 0, x: 0, xOn: 0, r: 2.2, rM: 1, R: 5,
    dep: 1, auto: 0, seuil: 6, seuilOn: 0, ta: 0, acc: 0, best: 0, appels: 0, vT: 0, vP: 0, tr: 0, fin: 0, h: 0
  });
  A3.commencer = function (st) {
    st.acte = 3; st.a3 = A3.neuf(); st.scene = 'vide'; st.inv = null; st.a2 = null; st.modal = null;
    st.E = 0; st.T = Math.min(st.T, 1e9 * AN);
    SV.emit('acte', 3);
  };
  A3.MUR = n * n - 1;                                       // la case du coin ne reçoit rien
  A3.rate = st => { const a = st.a3; return a.r * a.rM * (a.xOn ? 0.45 + 1.55 * Math.sqrt(a.x) : 1); };
  A3.idle = st => { const a = st.a3; return a.phase === 'rouleau' ? 1 : a.xOn ? 1 - 0.8 * a.x : 0.6; };

  function voisins(id, i) {
    const x = i % n, y = (i / n) | 0, o = [];
    const v = (a, b) => (a < 0 || b < 0 || a >= n || b >= n) ? -1 : b * n + a;
    if (id === 'eau') { o.push(v(x - 1, y + 1), v(x, y + 1), v(x + 1, y + 1), Math.random() < 0.5 ? v(x - 1, y) : v(x + 1, y)); }
    else if (id === 'vivant') {
      const d = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
      for (let k = 0; k < 4; k++) { const j = k + Math.floor(Math.random() * (8 - k)); const t = d[k]; d[k] = d[j]; d[j] = t; o.push(v(x + d[k][0], y + d[k][1])); }
    } else if (id === 'noyaux') { for (let k = 0; k < 3; k++) o.push(Math.floor(Math.random() * n * n)); o.push(-1); }
    else o.push(v(x + 1, y), v(x - 1, y), v(x, y + 1), v(x, y - 1));
    return o;
  }
  /* Cascade depuis une ou plusieurs cases. Renvoie la taille et les vagues, pour le dessin. */
  A3.cascade = function (a, dep) {
    const G = a.g, id = A3.STRATES[a.s].id; let vague = dep.filter(i => G[i] >= 4), s = 0; const V = [];
    while (vague.length && s < 600) {
      const w = [], suiv = new Set();
      for (const i of vague) {
        if (G[i] < 4) continue;
        G[i] -= 4; s++; w.push(i);
        for (const j of voisins(id, i)) if (j >= 0 && j !== A3.MUR) { G[j]++; if (G[j] >= 4) suiv.add(j); }
        if (G[i] >= 4) suiv.add(i);
      }
      if (w.length) V.push(w);
      vague = [...suiv];
    }
    return { s, V };
  };
  A3.rouges = a => { let c = 0; for (let i = 0; i < n * n; i++) if (a.g[i] >= 4) c++; return c; };
  const tirer = function (st, s, V, appel) {
    const a = st.a3, S = A3.STRATES[a.s], p = appel ? Math.pow(s, 1.6) : s;
    a.pr += p; a.tr += p; const T = p * S.D * 1e9 * AN;
    SV.gagner(st, T, 0); st.recus += s * 1e9;
    a.cumT = (a.cumT || 0) + T;
    if (appel) {
      a.appels++;
      if (s > a.best) { a.best = s; if (s >= 60) SV.direUneFois(st, 'casc' + a.s, 'Un appel, ' + SV.ent(s) + ' ruptures. ' + SV.TXT.CASC[a.s], 'fort'); }
    } else SV.direUneFois(st, 'rupt', 'Une case a cédé seule. Le gain est moindre. Elle n’avait pas été appelée.');
    SV.emit('cascade', { s, V, appel });
  };
  /* Appeler une case (ou, sans précision, la plus chargée). */
  A3.appeler = function (st, i) {
    const a = st.a3; if (a.phase !== 'relief' || a.fin) return 0;
    if (i === undefined || i < 0) { let m = 3; i = -1; for (let k = 0; k < n * n; k++) { const v = a.g[k] + Math.random() * 0.5; if (a.g[k] >= 4 && v > m) { m = v; i = k; } } }
    if (i < 0 || i === A3.MUR || a.g[i] < 4) return 0;
    st.appels++;
    const dep = [i];
    if (a.dep > 1) for (let k = 0; k < n * n && dep.length < a.dep; k++) { const j = (i + 11 * (k + 1)) % (n * n); if (j !== A3.MUR && a.g[j] >= 4 && !dep.includes(j)) dep.push(j); }
    const c = A3.cascade(a, dep); tirer(st, c.s, c.V, true);
    return c.s;
  };
  A3.appuyer = function (st) {
    const a = st.a3;
    if (a.phase === 'relief') return A3.appeler(st);
    if (a.phase !== 'rouleau' || a.pret < 1 || a.n >= 12) return 0;
    a.n++; a.pret = 0; a.h = 0; st.appels++;
    SV.dire(st, 'C-' + String(a.n).padStart(3, '0') + '. ' + SV.TXT.C[a.n - 1][0]);
    if (SV.TXT.C[a.n - 1][1]) SV.plusTard(st, 1.8, SV.TXT.C[a.n - 1][1]);
    if (a.n === 12) { SV.plusTard(st, 4, 'Définition retenue : attendre, c’est avoir encore quelque chose à devenir.', 'fort'); }
    return 1;
  };

  SV.PAS[3] = function (st, dt) {
    const a = st.a3; const t0 = a.t; a.t += dt; const x = s => t0 < s && a.t >= s;
    SV.gagner(st, 0, a.phase === 'rouleau' && a.t < 22 ? 0 : A3.GUICHETS * A3.idle(st) * dt);
    if (a.phase === 'rouleau') {
      if (x(6)) SV.dire(st, 'Vingt-trois millions de guichets ouverts. Aucun usager.');
      if (x(14)) SV.dire(st, 'Temps mort : 100 %.');
      if (x(26)) { SV.dire(st, 'Un robinet goutte au deuxième étage. Entre deux gouttes, l’eau attend.', 'fort'); a.pret = 1; SV.emit('pret', 1); }
      if (a.t > 26 && a.pret < 1 && a.n < 12) { a.h += dt; if (a.h > 2.6) { a.pret = 1; SV.emit('pret', 1); } }
      return;
    }
    if (a.fin) {
      const f0 = a.fin; a.fin += dt; const y = s => f0 < s && a.fin >= s;
      if (y(3)) SV.dire(st, 'Altitude maximale : 0 m.');
      if (y(7)) SV.dire(st, 'La Terre n’attend plus rien. Attente : 0 min.', 'fort');
      if (y(12)) SV.dire(st, 'Personne n’attend.');
      if (y(20)) { SV.dire(st, 'Le jour se lève. La lumière a mis 8 min 19 s à venir.'); st.scene = 'aube'; SV.emit('scene', 'aube'); }
      if (y(27)) SV.dire(st, 'Ce délai n’avait pas été déclaré.');
      if (y(34)) SV.A4.commencer(st);
      return;
    }
    /* Apports */
    a.acc += A3.rate(st) * dt;
    while (a.acc >= 1) {
      a.acc--;
      const i = Math.floor(Math.random() * n * n); if (i === A3.MUR) continue;
      a.g[i]++; SV.emit('grain', i);
      if (a.g[i] >= a.R) { const c = A3.cascade(a, [i]); tirer(st, c.s, c.V, false); }
    }
    if (a.auto) {
      a.ta += dt;
      if (a.ta > 0.8 && A3.rouges(a) >= a.seuil) { a.ta = 0; A3.appeler(st); st.appels--; }
    }
    a.vT = SV.lerp(a.vT, (a.cumT || 0) / dt, Math.min(1, dt / 12)); a.cumT = 0;
    const S = A3.STRATES[a.s];
    [0.25, 0.5, 0.75].forEach((q, k) => { if (a.pr >= S.but * q) SV.direUneFois(st, 'mi' + a.s + k, SV.TXT.MI[a.s][k]); });
    if (a.pr >= S.but) {
      SV.dire(st, SV.TXT.CLOS[a.s], 'fort'); SV.emit('strate', a.s);
      if (a.s < 3) { a.s++; a.pr = 0; a.best = 0; a.g.fill(0); SV.plusTard(st, 7, SV.TXT.OUV[a.s]); }
      else { a.fin = 0.01; a.g.fill(0); a.pr = S.but; SV.emit('zero', 4); }
    }
  };
  SV.DEBITS[3] = st => ({ T: st.a3.vT * st.gT, E: st.a3.phase === 'rouleau' && st.a3.t < 22 ? 0 : A3.GUICHETS * A3.idle(st) * st.gE });
  SV.ABS[3] = function (st, eq) {
    const a = st.a3; if (a.fin) return { T: 0, E: 0 };
    const e0 = st.E, t0 = st.T; SV.gagner(st, 0, A3.GUICHETS * A3.idle(st) * eq * 0.5);
    if (a.phase === 'relief') { const p = A3.rate(st) * eq * 1.2, S = A3.STRATES[a.s]; a.pr = Math.min(Math.max(a.pr, S.but * 0.9), a.pr + p); SV.gagner(st, p * S.D * 1e9 * AN, 0); }
    return { T: st.T - t0, E: st.E - e0 };
  };

  const G = A3.GUICHETS, U = (s, k) => k * A3.STRATES[s].D * 1e9 * AN;
  const N = (id, nm, d, T, E, si, fx) => SV.note({ id, acte: 3, n: nm, d, T, E: E * G, si: st => !st.a3.fin && si(st), fx });
  const re = (st, s) => st.a3.phase === 'relief' && st.a3.s >= s;
  N('carte', 'Carte des attentes', 'Vue du dessus, l’attente a un relief.', 0, 40, st => st.a3.phase === 'rouleau' && st.a3.n >= 12, st => { st.a3.phase = 'relief'; st.scene = 'relief'; SV.emit('scene', 'relief'); SV.dire(st, SV.TXT.OUV[0]); SV.plusTard(st, 4, 'Une case chargée peut être appelée. Elle entraîne ses voisines.'); });
  N('affecter', 'Affecter les guichets', 'Un guichet ouvert sans usager attend. On lui confie la pluie.', 0, 45, st => re(st, 0), st => { st.a3.xOn = 1; st.a3.x = 0.3; });
  N('aval', 'Appel en aval', 'On appelle la goutte. La rivière se croit concernée.', 0, 70, st => re(st, 0) && SV.a(st, 'affecter'), st => { st.a3.dep = Math.max(st.a3.dep, 2); });
  N('ret6', 'Retenue 6', 'Ce qui est retenu tombe mieux.', 0, 95, st => re(st, 0) && SV.a(st, 'aval'), st => { st.a3.R = Math.max(st.a3.R, 6); });
  N('germ', 'Germination immédiate', 'Les graines sont informées qu’il ne pleuvra plus. Elles se décident.', U(1, 1500), 60, st => re(st, 1), st => { st.a3.rM *= 1.5; });
  N('automne', 'Automne permanent', 'Les feuilles attendaient octobre.', U(1, 7000), 110, st => re(st, 1) && SV.a(st, 'germ'), st => { st.a3.dep = Math.max(st.a3.dep, 3); });
  N('seuil', 'Appel automatique', 'Le système appelle seul, au-delà d’un certain nombre de cases chargées. Ce nombre est le vôtre.', 0, 100, st => re(st, 1) && SV.a(st, 'ret6'), st => { st.a3.auto = 1; });
  N('erosion', 'Érosion par lots', 'Les Alpes, puis le reste.', U(2, 6000), 100, st => re(st, 2), st => { st.a3.rM *= 1.6; });
  N('ret7', 'Retenue 7', 'La montagne est priée de patienter une dernière fois.', U(2, 20000), 110, st => re(st, 2) && SV.a(st, 'erosion'), st => { st.a3.R = Math.max(st.a3.R, 7); });
  N('failles', 'Failles prioritaires', 'La faille de San Andreas était en liste d’attente.', U(2, 32000), 90, st => re(st, 2) && SV.a(st, 'erosion'), st => { st.a3.dep = Math.max(st.a3.dep, 5); });
  N('noyau', 'Convocation des noyaux', 'Un atome n’a pas d’habitudes. On frappe à la porte.', U(3, 5000), 90, st => re(st, 3), st => { st.a3.rM *= 1.6; });
  N('ret8', 'Retenue 9', 'Au-delà, personne ne garantit rien.', U(3, 16000), 90, st => re(st, 3) && SV.a(st, 'noyau'), st => { st.a3.R = Math.max(st.a3.R, 9); });

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
