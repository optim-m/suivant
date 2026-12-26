/* SUIVANT — acte II, seconde partie : l'inventaire des attentes humaines.
   Satisfaire rapporte du temps et crée de nouvelles attentes. Dissuader ferme la ligne. */
(function (g) {
  'use strict';
  const SV = g.SV, AN = 525600, POP = 8.104332018;       // milliards
  const INV = SV.INV = {};

  /* N en milliards de personnes, D en années, w : résistance à la dissuasion.
     fin : ce que répond le système ; ef : ce que la fermeture change. */
  INV.L = [
    { id: 'bus', n: 'Le bus', N: 1.4, D: 9 / AN, w: 0.7, fin: 'Il n’y a plus de bus.', eff: 'Capacité + 30 %', fx: v => { v.kM *= 1.3; } },
    { id: 'weekend', n: 'Le week-end', N: 5.2, D: 3.5 / 365, w: 0.8, fin: 'Les jours sont identiques.', eff: 'Capacité + 40 %', fx: v => { v.kM *= 1.4; } },
    { id: 'colis', n: 'Un colis', N: 2.1, D: 3 / 365, w: 0.8, fin: 'Rien n’est en route.', eff: 'Coûts − 12 %', fx: v => { v.cM *= 0.88; } },
    { id: 'rappel', n: 'Un rappel', N: 3.8, D: 11 / 365, w: 0.9, fin: 'La ligne est coupée. Elle ne sonnera pas.', eff: 'Temps mort + 50 %', fx: v => { v.eM *= 1.5; } },
    { id: 'appel', n: 'Que l’enfant appelle', N: 1.9, D: 18 / 365, w: 0.9, fin: 'L’enfant a été informé que tout va bien.', eff: 'Temps mort + 40 %', fx: v => { v.eM *= 1.4; } },
    { id: 'passe', n: 'Que ça passe', N: 4.4, D: 0.42, w: 1, fin: 'Le dossier indique que c’est passé.', eff: 'Reports : 45 % au lieu de 60', fx: v => { v.rep = 0.45; } },
    { id: 'nouvelles', n: 'Des nouvelles de quelqu’un', N: 6.1, D: 1.6, w: 1.1, fin: 'Quelqu’un a été clos.', eff: 'Nouvelles attentes − 12 %', fx: v => { v.bM *= 0.88; } },
    { id: 'enfant', n: 'Un enfant', N: 0.6, D: 2.83, w: 1.2, fin: 'Le prénom reste au dossier.', eff: 'Nouvelles attentes − 20 %', fx: v => { v.bM *= 0.8; } },
    { id: 'rencontre', n: 'Une rencontre', N: 2.9, D: 6.2, w: 1.2, fin: 'Une personne est affectée. Elle a été prévenue.', eff: 'Nouvelles attentes − 15 %', fx: v => { v.bM *= 0.85; } },
    { id: 'logement', n: 'Un logement', N: 1.1, D: 8.33, w: 1.1, fin: 'Le lieu actuel est requalifié en logement.', eff: 'Capacité + 50 %', fx: v => { v.kM *= 1.5; } },
    { id: 'excuses', n: 'Des excuses', N: 5.7, D: 14, w: 1.4, fin: 'Présentées par courrier type.', eff: 'Coûts − 15 %', fx: v => { v.cM *= 0.85; } },
    { id: 'moment', n: 'Le bon moment', N: 7.9, D: 22, w: 1.6, fin: 'Il est passé.', eff: 'Temps mort × 2', fx: v => { v.eM *= 2; } }
  ];
  INV.Q = 100;
  INV.neuf = () => ({
    t: 0, N: INV.L.map(l => l.N), o: INV.L.map(() => 1), sel: -1, nf: 0,
    kn: 0, kM: 1, eM: 1, cM: 1, bM: 1, rep: 0.6, sat: 0, cree: 0, vT: 0, vE: 0, fin: 0, tf: 0
  });
  INV.ouvrir = function (st) {
    const s = st.a2; s.phase = 'inventaire'; st.inv = INV.neuf(); st.scene = 'liste'; s.f = null;
    SV.dire(st, 'Un usager attend en moyenne 5,3 choses à la fois.', 'fort');
    SV.dire(st, 'Attente moyenne : 6 ans 10 mois. Elle n’avait pas été déclarée.');
    SV.emit('scene', 'liste');
  };
  INV.K = v => 0.05 * Math.pow(1.5, v.kn) * v.kM;
  INV.ouvertes = v => v.o.reduce((a, b) => a + b, 0);
  INV.b = v => 1.6 * Math.sqrt(INV.ouvertes(v) / 12) * v.bM;
  INV.S = v => v.N.reduce((a, b) => a + b, 0);
  /* Attente moyenne par usager, en minutes */
  INV.W = v => { let a = 0, b = 0; for (let i = 0; i < 12; i++) if (v.o[i]) { a += v.N[i] * INV.L[i].D; b += v.N[i]; } return b > 0 ? a / b * AN : 0; };
  INV.coutD = function (st, i) {
    const v = st.inv, rab = v.rab || 0, k = v.cM * INV.L[i].w * Math.pow(0.9, rab * (1 + rab / 20));
    let D = 0; for (let j = 0; j < 12; j++) if (v.o[j]) D = Math.max(D, INV.L[j].D);      // le prix suit la plus longue attente encore ouverte
    return { T: v.nf < 8 ? Math.min(1, D / 14) * INV.CT * AN * Math.pow(INV.GT, v.nf) * k : 0, E: INV.CE * Math.pow(INV.GE, v.nf) * k * INV.UE };
  };
  INV.CT = 8.5e9; INV.GT = 1.42; INV.CE = 170; INV.GE = 1.44;
  INV.UE = 1e7;                        // temps mort : unité de l'inventaire
  INV.coutK = st => 6e9 * AN * Math.pow(3.1, st.inv.kn);

  INV.pas = function (st, dt) {
    const v = st.inv; v.t += dt;
    if (v.fin) { SV.FIN2.pas(st, dt); return; }
    const K = INV.K(v), S = INV.S(v), no = INV.ouvertes(v), sat = Math.max(0.03, 1 - S / INV.Q);
    let T = 0, E = 0;
    if (S < 30) for (let i = 0; i < 12; i++) if (v.o[i]) v.N[i] += 0.05 * dt / 12;      // il en naît toujours un peu
    if (v.sel >= 0 && v.o[v.sel]) {
      const f = Math.min(K * dt, v.N[v.sel]);
      T = f * 1e9 * INV.L[v.sel].D * AN * sat; v.N[v.sel] -= f; v.sat += f; st.recus += f * 1e9;
      const cr = Math.min(INV.b(v) * f, Math.max(0, INV.Q - S)); v.cree += cr;
      for (let i = 0; i < 12; i++) if (v.o[i]) v.N[i] += cr / no;
      E = K * 0.1 * 60 * v.eM * dt * INV.UE;
      if (v.sat > 0.4) SV.direUneFois(st, 'inv1', 'Un usager logé attend des meubles.');
      if (v.sat > 2) SV.direUneFois(st, 'inv2', 'Chaque attente satisfaite en ouvre ' + SV.dec(INV.b(v), 1) + '. Ce chiffre n’avait jamais été relevé.', 'fort');
      if (S > 70) SV.direUneFois(st, 'inv3', 'Les usagers satisfaits attendent davantage. Le rendement baisse.', 'alerte');
      if (S > 95) SV.direUneFois(st, 'inv4', 'Tout le monde attend tout. Le système ne distingue plus les demandes.', 'alerte');
    } else E = K * 60 * v.eM * dt * INV.UE;
    /* Délai raisonnable : une fermeture finit toujours par devenir possible. */
    v.sec = (v.sec || 0) + dt;
    if (v.sec > 170) {
      v.sec -= 12; const n0 = v.rab || 0, c = Math.min(...v.o.map((o, i) => o ? INV.coutD(st, i).T : Infinity)), peu = st.T < c && v.vT * 300 < c;      // peu : le temps gagné ne suivra pas
      v.rab = n0 + (peu ? 3 : 1); if (n0 % 12 === 0) SV.dire(st, 'Le délai raisonnable est dépassé. Dissuader coûte un dixième de moins.');
      if (peu && v.nf < 8 && n0 === 0) SV.dire(st, 'Le temps gagné vient des attentes satisfaites. Les plus longues en donnent le plus.', 'fort');
    }
    v.vT = SV.lerp(v.vT, T / dt, Math.min(1, dt)); v.vE = SV.lerp(v.vE, E / dt, Math.min(1, dt));
    SV.gagner(st, T, E);
    if (!st.drap.cas9 && v.nf >= 3 && v.t > 200) { st.drap.cas9 = 1; SV.poserCas(st, 8); }
    if (v.nf >= 12) { v.fin = 1; v.tf = 0; SV.emit('fin2', 1); }
  };
  INV.debits = st => ({ T: st.inv.sel < 0 ? 0 : st.inv.vT * st.gT, E: st.inv.vE * st.gE });
  INV.choisir = function (st, i) { const v = st.inv; if (v.fin || (i >= 0 && !v.o[i])) return; v.sel = v.sel === i ? -1 : i; SV.emit('choix', i); };
  INV.dissuader = function (st, i) {
    const v = st.inv; if (v.fin || !v.o[i] || st.modal) return false;
    const c = INV.coutD(st, i); if (st.T < c.T || st.E < c.E) return false;
    st.T -= c.T; st.E -= c.E;
    v.o[i] = 0; v.nf++; v.sec = 0; v.rab = 0; if (v.sel === i) v.sel = -1;
    const r = v.N[i] * v.rep, no = INV.ouvertes(v); v.N[i] = 0;
    if (no) for (let k = 0; k < 12; k++) if (v.o[k]) v.N[k] += r / no;
    INV.L[i].fx(v);
    st.drap['f_' + INV.L[i].id] = 1;
    SV.dire(st, INV.L[i].n + '. ' + INV.L[i].fin, 'fort');
    if (v.nf === 1) SV.dire(st, 'Six personnes sur dix se sont reportées sur les autres attentes.');
    if (v.nf === 5) SV.dire(st, 'Des usagers ont cessé d’attendre sans avoir été reçus. C’est plus rapide.');
    if (v.nf === 9) SV.dire(st, 'Les rues sont calmes. Personne ne va nulle part.');
    if (v.nf === 11) SV.dire(st, 'Il n’y a plus de nouvelles demandes.');
    SV.emit('dissuade', i);
    return true;
  };
  INV.absent = function (st, eq) {
    const v = st.inv; if (v.fin) return { T: 0, E: 0 };
    const E0 = st.E; SV.gagner(st, 0, INV.K(v) * 60 * v.eM * eq * 0.5 * INV.UE);
    return { T: 0, E: st.E - E0 };
  };
  const inv = st => st.a2.phase === 'inventaire' && !st.inv.fin;
  SV.note({ id: 'bonheur', acte: 2, rep: 1, n: 'Bonheur livré', d: 'Le contenu du colis est ce que vous vouliez. C’est écrit dessus. Capacité × 1,5.', T: INV.coutK, E: 0, si: st => inv(st) && st.inv.kn < 12, fx: st => { st.inv.kn++; } });
  SV.note({ id: 'lassitude', acte: 2, n: 'Lassitude', d: 'Le désir est traité comme une erreur de saisie.', T: 0, E: 1500 * INV.UE, si: st => inv(st) && st.inv.nf >= 6, fx: st => { st.inv.bM *= 0.8; } });

  /* « Suivant : tous. » La première salle revient, avec le premier bouton. */
  const FIN2 = SV.FIN2 = {};
  FIN2.pas = function (st, dt) {
    const v = st.inv, t0 = v.tf; v.tf += dt; const x = s => t0 < s && v.tf >= s;
    if (v.fin === 1) {
      if (x(3)) SV.dire(st, 'Il reste une attente. Elle est commune à tous les usagers.');
      if (x(7)) { v.fin = 2; st.scene = 'tous'; SV.emit('scene', 'tous'); }
    } else if (v.fin === 3) {
      if (x(4)) SV.dire(st, '8 104 332 017 dossiers clos sur 8 104 332 018.'.replace(/ (?=\d{3})/g, '\u202f'));
      if (x(8)) SV.dire(st, 'Écart : 1. Négligeable.');
      if (x(12)) SV.dire(st, 'Attente : 0 min. Objectif atteint.', 'fort');
      if (x(17)) SV.dire(st, 'Personne n’attend.');
      if (x(26)) SV.A3.commencer(st);
    }
  };
  FIN2.appuyer = function (st) {
    const v = st.inv; if (v.fin !== 2) return false;
    v.fin = 3; v.tf = 0; st.appels++; st.recus += 8104332017; st.dates.tous = Date.now(); st.notes.tous = Math.round(st.joue);
    SV.emit('tous', 1); return true;
  };

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
