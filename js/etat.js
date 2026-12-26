/* SUIVANT — état de la partie, console, notes de service, règlement. */
(function (g) {
  'use strict';
  const SV = g.SV;

  /* Petit bus d'événements : le moteur annonce, l'interface écoute. */
  const abonnes = {};
  SV.on = (t, f) => { (abonnes[t] = abonnes[t] || []).push(f); };
  SV.emit = (t, d) => { const a = abonnes[t]; if (a) for (const f of a) f(d); };

  SV.VERSION = 1;
  SV.neuf = function (heritage) {
    const h = heritage || {};
    return {
      v: SV.VERSION,
      id: Math.random().toString(36).slice(2, 10),
      exercice: h.exercice || 1,        // numéro de partie
      joue: 0,                          // secondes de jeu actif
      attendu: 0,                       // secondes où rien n'était possible
      debut: Date.now(),
      vu: Date.now(),                   // dernière sauvegarde
      acte: 1,
      scene: 'rouleau',
      T: 0, E: 0,                       // temps gagné, temps mort (minutes)
      Ttot: 0, Etot: 0,
      gT: h.gT || 1, gE: h.gE || 1,     // héritage des parties précédentes
      notes: {},                        // id -> instant d'achat (s de jeu)
      dates: {},                        // id -> date réelle
      articles: h.articles ? h.articles.slice() : [null, null, null, null, null, null, null, null, null],
      herite: h.articles ? h.articles.slice() : null,
      appels: 0,                        // pressions du bouton
      recus: 0,                         // usagers reçus en tout
      drap: {},                         // drapeaux divers
      journal: [],
      fins: h.fins || {},
      a1: null, a2: null, inv: null, a3: null, a4: null, a5: null,
      reg: { son: true, vib: true }
    };
  };

  /* Console. Au plus 80 lignes gardées. */
  SV.dire = function (st, txt, cls) {
    const l = { t: Math.round(st.joue), x: txt };
    if (cls) l.c = cls;
    st.journal.push(l);
    if (st.journal.length > 80) st.journal.splice(0, st.journal.length - 80);
    SV.emit('ligne', l);
  };
  /* Une ligne écrite une seule fois par partie. */
  SV.direUneFois = function (st, cle, txt, cls) {
    if (st.drap['d_' + cle]) return false;
    st.drap['d_' + cle] = 1; SV.dire(st, txt, cls); return true;
  };

  /* Lignes retardées (en secondes de jeu). Conservées dans l'état. */
  SV.plusTard = function (st, dt, txt, cls) {
    (st.file = st.file || []).push({ q: st.joue + dt, x: txt, c: cls });
  };
  SV.viderFile = function (st) {
    if (!st.file || !st.file.length) return;
    for (let i = 0; i < st.file.length;) {
      if (st.joue >= st.file[i].q) { const l = st.file.splice(i, 1)[0]; SV.dire(st, l.x, l.c); } else i++;
    }
  };

  /* Notes de service. Chaque acte enregistre les siennes. */
  SV.NOTES = []; SV.NOTE = {};
  SV.note = function (o) { SV.NOTES.push(o); SV.NOTE[o.id] = o; };
  SV.a = (st, id) => st.notes[id] !== undefined;
  const val = (x, st) => typeof x === 'function' ? x(st) : (x || 0);
  SV.cout = function (st, n) {
    const r = Math.pow(0.9, st.rabais && st.rabais.id === n.id ? st.rabais.n : 0);
    return { T: val(n.T, st) * r, E: val(n.E, st) * r };
  };
  SV.visibles = function (st) {
    return SV.NOTES.filter(n => n.acte === st.acte && (!SV.a(st, n.id) || n.rep) && (!n.si || n.si(st)));
  };
  SV.peut = function (st, n) {
    const c = SV.cout(st, n);
    return st.T >= c.T && st.E >= c.E && (!n.ok || n.ok(st));
  };
  /* Attente estimée du joueur, en secondes. */
  SV.delai = function (st, n) {
    const c = SV.cout(st, n), r = SV.debits(st);
    const a = c.T > st.T ? (r.T > 0 ? (c.T - st.T) / r.T : Infinity) : 0;
    const b = c.E > st.E ? (r.E > 0 ? (c.E - st.E) / r.E : Infinity) : 0;
    return Math.max(a, b);
  };
  SV.acheter = function (st, id) {
    const n = SV.NOTE[id];
    if (!n || n.acte !== st.acte || (SV.a(st, id) && !n.rep) || (n.si && !n.si(st)) || !SV.peut(st, n)) return false;
    const c = SV.cout(st, n);
    st.T -= c.T; st.E -= c.E;
    if (!n.rep) { st.notes[id] = Math.round(st.joue); st.dates[id] = Date.now(); }
    else st.notes[id] = (st.notes[id] || 0) + 1;
    if (st.rabais && st.rabais.id === id) st.rabais = null;
    n.fx(st);
    SV.emit('achat', n);
    return true;
  };

  /* « Le délai raisonnable est dépassé » : après 4 min sans achat possible,
     la note la plus proche perd un dixième de son coût par minute. Interdit tout blocage. */
  SV.delaiRaisonnable = function (st, dt) {
    const v = SV.visibles(st).filter(n => !n.libre);
    if (!v.length) { st.sec = 0; return; }
    const oui = v.some(n => SV.peut(st, n));
    if (oui) { st.sec = 0; return; }
    st.attendu += dt;
    st.sec = (st.sec || 0) + dt;
    if (st.sec > 200) {
      st.sec -= 45;
      let m = null, d = Infinity;
      for (const n of v) { if (n.ok && !n.ok(st)) continue; const x = SV.delai(st, n); if (x < d || !m) { d = x; m = n; } }
      if (!m) return;
      if (!st.rabais || st.rabais.id !== m.id) st.rabais = { id: m.id, n: 0 };
      if (st.rabais.n < 30) st.rabais.n++;
      if (st.rabais.n === 1 || st.rabais.n % 4 === 0) SV.dire(st, 'Le délai raisonnable est dépassé. « ' + m.n + ' » : coût réduit d’un dixième.');
    }
  };

  /* Débits par acte, fournis par chaque acte. */
  SV.DEBITS = {};
  SV.debits = st => (SV.DEBITS[st.acte] || (() => ({ T: 0, E: 0 })))(st);
  SV.PAS = {};
  SV.pas = function (st, dt) {
    st.joue += dt;
    SV.viderFile(st);
    const f = SV.PAS[st.acte];
    if (f) f(st, dt);
    if (!st.fini && !st.modal) SV.delaiRaisonnable(st, dt);
  };
  SV.gagner = function (st, t, e) {
    if (t) { t *= st.gT; st.T += t; st.Ttot += t; }
    if (e) { e *= st.gE; st.E += e; st.Etot += e; }
  };

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
