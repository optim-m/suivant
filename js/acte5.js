/* SUIVANT — acte V : la fermeture, les fins, l'exercice suivant. */
(function (g) {
  'use strict';
  const SV = g.SV;
  const A5 = SV.A5 = {};
  A5.neuf = () => ({ phase: 'noir', t: 0, ferme: {}, chaises: 0, fin: null, art: -1, dial: null, aff: '', lever: 0, gestes: 0 });

  /* Qui est assis au fond ? 'la' : A-037 ; 'close' : chaise vide ; 'livre' : un livre. */
  A5.fond = st => st.drap.fond || 'la';
  A5.commencer = function (st) {
    st.acte = 5; st.a5 = A5.neuf(); st.scene = 'noir'; st.a4 = null; st.modal = null; st.file = [];
    SV.emit('acte', 5);
  };
  const seul = st => A5.fond(st) !== 'la';

  SV.PAS[5] = function (st, dt) {
    const a = st.a5, t0 = a.t; a.t += dt; const x = s => t0 < s && a.t >= s;
    switch (a.phase) {
      case 'noir': if (x(16)) { a.phase = 'ligne'; a.t = 0; SV.emit('note5', 1); } break;
      case 'retablie':
        if (x(5)) { st.scene = 'finale'; SV.emit('scene', 'finale'); }
        if (x(8)) SV.dire(st, seul(st) ? 'Il n’y a personne dans la salle. Il y a vous.' : 'A-037 : absente. Dossier laissé ouvert.');
        if (x(12)) SV.dire(st, seul(st) ? 'Vous n’avez pas de ticket. Vous attendez quand même.' : 'Elle n’a jamais été rappelée.', 'fort');
        if (x(17)) SV.dire(st, 'D’autres choses attendent encore. Vous pouvez les fermer.');
        if (x(18)) { a.phase = 'fermer'; a.t = 0; }
        break;
      case 'finA': finA(st, x); break;
      case 'finB': finB(st, x, dt); break;
      case 'porte': if (x(9)) terminer(st, 'B'); break;
    }
  };
  A5.retablir = function (st) {
    const a = st.a5; if (a.phase !== 'ligne') return;
    a.phase = 'retablie'; a.t = 0; SV.emit('retablie', 1);
  };
  /* Fermetures. Chacune retire vraiment la chose de l'écran. */
  A5.aFermer = st => SV.TXT.FERM.filter(f => !st.a5.ferme[f.id]);
  A5.fermer = function (st, id) {
    const a = st.a5; if (a.phase !== 'fermer' || a.ferme[id]) return;
    a.ferme[id] = 1;
    const f = SV.TXT.FERM.find(z => z.id === id);
    if (id === 'temps') {
      const r = st.articles[8];
      SV.dire(st, r === 'A' ? 'Temps gagné : rendu. Bénéficiaire : ' + (seul(st) ? 'le premier qui entre.' : 'A-037. Elle demande ce qu’elle doit en faire.') : 'Temps gagné : ' + SV.dur(st.Ttot) + '. Bénéficiaire : aucun. La colonne est fermée.');
      st.T = 0;
    } else SV.dire(st, f.r);
    SV.emit('ferme5', id);
    if (!A5.aFermer(st).length) { a.phase = 'chaises'; a.t = 0; SV.plusTard(st, 2, 'Il reste du temps mort. On peut encore acheter quelque chose.'); }
  };
  A5.chaise = function (st) {
    const a = st.a5; if (a.phase !== 'chaises' || a.chaises >= 2) return;
    a.chaises++;
    if (a.chaises === 1) {
      st.E /= 2;
      const f = A5.fond(st);
      SV.dire(st, f === 'la' ? 'Une chaise. A-037 s’assied.' : f === 'livre' ? 'Une chaise. Le livre est posé dessus.' : 'Une chaise. Elle reste vide.');
    } else { st.E = 0; SV.dire(st, 'Une deuxième chaise.'); a.phase = 'choix'; a.t = 0; }
    SV.emit('chaise', a.chaises);
  };
  A5.suivant = function (st) {
    const a = st.a5; if (a.phase !== 'choix' || seul(st)) return;
    a.phase = 'finA'; a.t = 0; st.appels++; SV.dire(st, 'A-037.', 'fort'); SV.emit('finA', 0);
  };
  A5.ticket = function (st) {
    const a = st.a5; if (a.phase !== 'choix') return;
    a.phase = 'finB'; a.t = 0; st.appels++; SV.dire(st, 'A-038.', 'fort');
    SV.dire(st, seul(st) ? 'Devant vous : personne.' : 'Devant vous : 1 personne.'); SV.emit('finB', 0);
  };
  function finA(st, x) {
    const a = st.a5;
    if (x(2.4)) SV.emit('finA', 1);                      // elle se lève
    if (x(6)) SV.dire(st, 'Motif : attend quelqu’un. Ce motif n’est pas prévu au formulaire.');
    if (x(11)) { SV.dire(st, 'Dossier clos.', 'fort'); SV.emit('finA', 2); }
    if (x(15)) { SV.dire(st, 'Attente mesurée : 0 min.'); SV.dire(st, 'Attente réelle : 0 min.'); }
    if (x(18)) SV.dire(st, 'Objectif atteint.');
    if (x(21)) { a.esp = 1; SV.emit('finA', 3); }         // « Espérance du temps d'attente : 0. »
    if (x(26)) { a.esp = 2; SV.emit('finA', 4); }         // « Espérance : 0. »
    if (x(32)) { a.phase = 'videA'; a.t = 0; a.n = 0; SV.emit('finA', 5); }
  }
  A5.videA = function (st) {                              // le bouton répond encore, sans son
    const a = st.a5; if (a.phase !== 'videA') return; a.n++;
    if (a.n >= 3) terminer(st, 'A');
  };
  const T1 = 16, T2 = 5.2, T3 = 46, T4 = 8;
  A5.SCRIPTB = { dial: T1, pas: T2, art: T3, pasArt: T4 };
  function finB(st, x, dt) {
    const a = st.a5, S = seul(st);
    if (x(6)) SV.emit('finB', 1);                         // vous vous asseyez
    if (!S) for (let k = 0; k < 4; k++) if (x(T1 + k * T2)) { a.dial = SV.TXT.DIAL[k]; SV.emit('dial', a.dial); }
    if (S) {
      if (x(T1)) { a.dial = [A5.fond(st) === 'livre' ? 'Le livre est ouvert à la dernière page.' : 'La chaise d’à côté est vide.', 2]; SV.emit('dial', a.dial); }
      if (x(T1 + 12)) { a.dial = [A5.fond(st) === 'livre' ? '« — Suivant ? — Non. Restons encore un peu. »' : 'Vous l’aviez appelée.', 2]; SV.emit('dial', a.dial); }
    }
    if (x(T3 - 3)) { a.dial = null; SV.emit('dial', null); SV.dire(st, 'Le règlement s’applique.', 'fort'); }
    for (let k = 0; k < 9; k++) if (x(T3 + k * T4)) { a.art = k; SV.emit('art', k); }
    const f = T3 + 9 * T4;
    if (x(f)) { a.art = -1; SV.emit('art', -1); }
    if (!S) {
      if (x(f + 5)) { a.dial = SV.TXT.DIAL2[0]; SV.emit('dial', a.dial); }
      if (x(f + 11)) { a.dial = SV.TXT.DIAL2[1]; SV.emit('dial', a.dial); }
      if (x(f + 17)) { a.dial = null; SV.emit('dial', null); }
    }
    if (x(f + 30)) { a.aff = S ? 'A-038' : 'A-037 · A-038'; SV.emit('aff', a.aff); }
    if (x(f + 34)) { a.dial = ['Suivant.', 3]; SV.emit('dial', a.dial); }
    if (x(f + 38)) { a.lever = 1; SV.emit('lever', 1); }
  }
  A5.seLever = function (st) {
    const a = st.a5; if (a.phase !== 'finB' || !a.lever) return;
    a.phase = 'porte'; a.t = 0; a.lever = 0; a.dial = null; SV.emit('porteB', 1);
  };
  /* Pendant la dernière attente, toucher la salle ne produit presque rien. */
  A5.geste = function (st) {
    const a = st.a5; if (a.phase !== 'finB' || a.lever || (a.tg && a.t - a.tg < 5)) return null;
    a.tg = a.t; const L = SV.TXT.GESTES.filter(z => !seul(st) || !z.includes('A-037')); const l = L[a.gestes % L.length]; a.gestes++; return l;
  };

  function terminer(st, f) {
    st.fini = f; st.finLe = Date.now(); st.fins[f] = (st.fins[f] || 0) + 1; st.modal = null;
    SV.emit('fini', f);
  }
  SV.terminer = terminer;

  /* Fin de la première salle : « Désinstaller le système ». */
  SV.zero1 = function (st, choix) {
    if (!st.modal || st.modal.type !== 'zero1') return;
    st.modal = null;
    if (choix === 'elargir') { SV.A2.commencer(st); return; }
    SV.dire(st, 'Le système est éteint. Les guichets restent.');
    st.scene = 'eteint'; terminer(st, '0');
  };

  /* Fin C, à partir du deuxième exercice : rendre le temps gagné. */
  SV.note({
    id: 'rendre', acte: 2, libre: 1, n: 'Rendre le temps gagné', d: 'On demande aux usagers ce qu’ils en feront. Ils ne savent pas encore. Coût : tout.',
    T: 0, E: 0, si: st => st.exercice > 1 && st.a2.phase === 'reseau' && st.a2.lv >= 1,
    ok: st => st.articles.filter(z => z === 'A').length >= 5, non: 'Votre règlement ne le prévoit pas.',
    fx: st => { st.T = 0; st.E = 0; st.acte = 6; st.a2 = null; st.a6 = { t: 0 }; st.file = []; st.scene = 'rendue'; SV.emit('acte', 6); }
  });
  SV.PAS[6] = function (st, dt) {
    const a = st.a6, t0 = a.t; a.t += dt; const x = s => t0 < s && a.t >= s, f = A5.fond(st);
    if (x(2)) SV.dire(st, 'Les services se détachent, un par un. Ils ne savent pas comment faire. Ils feront.');
    if (x(9)) SV.dire(st, 'M. Ferrand a récupéré son dossier. Il l’a posé dans l’entrée.');
    if (x(16)) SV.dire(st, 'La salle rouvre. Douze chaises. Un ficus.');
    if (x(23)) SV.dire(st, 'Attente : 9 min. Un usager se plaint. Sa réclamation est enregistrée.', 'fort');
    if (x(32)) { SV.dire(st, '17 h. La lumière baisse.'); SV.emit('soir', 1); }
    if (x(39)) { SV.dire(st, 'Une jeune femme entre. Elle ne prend pas de ticket.'); SV.emit('entre', 1); }
    if (x(46)) SV.dire(st, 'Elle s’arrête devant la dernière chaise.');
    if (x(53)) { SV.dire(st, f === 'la' ? 'A-037 se lève.' : f === 'livre' ? 'Elle prend le livre. Elle lit la dernière page.' : 'La chaise est vide. Le registre indique : dossier clos.', 'fort'); SV.emit('rejoint', f); }
    if (x(63)) SV.dire(st, 'Mme Lebrun ferme.');
    if (x(70)) terminer(st, 'C');
  };
  SV.DEBITS[5] = SV.DEBITS[6] = () => ({ T: 0, E: 0 });
  SV.ABS[5] = SV.ABS[6] = () => ({ T: 0, E: 0 });

  /* Exercice suivant */
  SV.suivante = function (st) {
    const f = st.fini, h = {
      exercice: st.exercice + 1, fins: Object.assign({}, st.fins),
      articles: st.articles.map((z, i) => z || (st.herite && st.herite[i]) || null),
      gT: st.gT * (f === 'A' ? 1.15 : 1), gE: st.gE * (f === 'B' || f === 'C' ? 1.15 : 1)
    };
    const n = SV.neuf(h); n.drap.fond = f === 'A' ? 'close' : f === 'B' ? 'livre' : f === '0' ? A5.fond(st) : 'la';
    n.reg = st.reg; n.a1 = SV.A1.neuf(); n.herite = h.articles; n.articles = [null, null, null, null, null, null, null, null, null];
    return n;
  };
  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
