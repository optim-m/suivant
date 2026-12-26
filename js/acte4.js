/* SUIVANT — acte IV : les instants. D'abord des appels à la vitesse de la lumière, puis l'agenda. */
(function (g) {
  'use strict';
  const SV = g.SV, AN = 525600;
  const A4 = SV.A4 = {};
  const LG = 9;                                       // courbure de l'horloge accélérée

  A4.neuf = () => ({
    phase: 'appels', t: 0, i: 0, env: 0, p: 0, reel: 0, tenu: 0, Y: 0, Y0: 0, clos: 0, pat: 0, ts: 0,
    e: 10.1, ve: 0, k: 0, ok: 0, rate: [], tev: 0, ev: -1, fin: 0, commence: 0, dors: 10.1
  });
  A4.commencer = function (st) {
    st.acte = 4; st.a4 = A4.neuf(); st.scene = 'ciel'; st.a3 = null; st.modal = null;
    SV.dire(st, 'D-001. Le Soleil. ' + SV.TXT.D[0].m);
    SV.emit('acte', 4);
  };
  const D = () => SV.TXT.D, num = i => 'D-' + String(i + 1).padStart(3, '0');
  A4.H = i => 5.5 + 1.1 * i;                          // secondes d'appui pour une distance

  /* Temps écoulé (années) pour un avancement p de l'appel i. */
  A4.ecoule = a => D()[a.i].d * (Math.exp(LG * a.p) - 1) / (Math.exp(LG) - 1);
  A4.appuyer = function (st) {
    const a = st.a4;
    if (a.phase === 'appels' && !a.env) {
      if (a.ts > 0) return 0;
      st.appels++;
      if (a.i >= D().length) {
        a.phase = 'reste'; a.t = 0;
        SV.dire(st, num(a.i) + '. Le reste.');
        return 1;
      }
      a.env = 1; a.p = 0; a.reel = 0; a.Y0 = a.Y;
      SV.emit('appel', a.i);
      const d = D()[a.i];
      if (a.i === 0) SV.dire(st, 'Appel envoyé. Il arrivera dans 8 min 19 s.');
      else SV.dire(st, 'Appel envoyé. Il arrivera dans ' + SV.dur(d.d * AN).replace(/,(\d*?)0+(?=\D)/, (m, z) => z ? ',' + z : '') + '.');
      return 1;
    }
    return 0;
  };
  /* Peut-on avancer l'horloge ? (premier appel : après quelques secondes d'attente vraie) */
  A4.avance = a => a.phase === 'appels' && a.env && (a.i > 0 || a.reel > 13);

  SV.PAS[4] = function (st, dt) {
    const a = st.a4, t0 = a.t; a.t += dt; const x = s => t0 < s && a.t >= s;
    if (a.phase === 'appels') {
      if (a.ts > 0) { a.ts -= dt; if (a.ts <= 0) annoncer(st); return; }
      if (!a.env) return;
      a.reel += dt;
      if (a.i === 0) {
        if (a.reel >= 7 && a.reel < 499) SV.direUneFois(st, 'app7', 'Pour la première fois, c’est vous qui attendez.');
        if (a.reel >= 13 && a.reel < 499) SV.direUneFois(st, 'app13', 'L’horloge avance tant que le bouton est tenu. Elle ne demandait que cela.', 'fort');
        if (a.reel >= 499 && a.p < 0.35) {
          a.pat = 1; st.drap.patient = 1; arriver(st);
          SV.dire(st, a.abs ? 'La lumière est arrivée en votre absence. Elle n’a pas attendu.' : 'Vous avez attendu 8 min 19 s. Ce n’était pas nécessaire. C’est noté.', 'fort'); return;
        }
      }
      if (a.tenu && A4.avance(a)) a.p = Math.min(1, a.p + dt / A4.H(a.i));
      a.Y = a.Y0 + Math.max(A4.ecoule(a), a.reel / 31557600);
      if (a.p >= 1) arriver(st);
      return;
    }
    if (a.phase === 'reste') {
      if (x(2.5)) SV.dire(st, '94 % des galaxies visibles sont déjà hors d’atteinte.');
      if (x(6.5)) SV.dire(st, 'Vous avez commencé trop tard.', 'fort');
      if (x(12)) SV.dire(st, 'Elles s’éteindront sans vous. Il suffit d’attendre.');
      if (x(17)) SV.dire(st, 'Il ne reste à appeler que les instants.', 'fort');
      if (x(19)) SV.dire(st, 'Tenir le bouton : le temps passe. Le lâcher devant un rendez-vous : on y assiste.');
      if (x(20)) { a.phase = 'agenda'; a.t = 0; a.e = 10.1; SV.emit('scene', 'agenda'); }
      return;
    }
    if (a.phase === 'agenda') { agenda(st, dt); return; }
    if (a.phase === 'fin') {
      if (x(3)) SV.dire(st, 'Le dernier trou noir s’évapore. Il n’y a plus de motif.');
      if (x(8)) SV.dire(st, 'Rendez-vous honorés : ' + a.ok + ' sur ' + SV.TXT.RDV.length + '.');
      if (x(13)) SV.dire(st, 'Attente : 0 min. Objectif atteint.', 'fort');
      if (x(19)) SV.dire(st, 'Personne n’attend.');
      if (x(25)) SV.A5.commencer(st);
    }
  };
  function arriver(st) {
    const a = st.a4, d = D()[a.i]; a.env = 0; a.Y = a.Y0 + d.d; a.clos++;
    SV.gagner(st, [5e9, 4e12, 1e7, 2e21, 1e22, 1.3e25][a.i] * AN, 0);
    st.recus += [1, 1, 1, 2e11, 1e12, 1.3e14][a.i];
    SV.dire(st, d.r, 'fort'); SV.emit('etoile', a.i);
    a.i++; a.ts = 3.4;
  }
  function annoncer(st) {
    const a = st.a4; a.ts = 0;
    if (a.i < D().length) SV.dire(st, num(a.i) + '. ' + D()[a.i].n + '. ' + D()[a.i].m);
    SV.emit('pret', 1);
  }

  /* L'agenda : maintenir, le temps passe ; relâcher au bon moment, on assiste. */
  A4.fen = e => e < 20 ? 0.42 : e < 40 ? 0.9 : 1.1;
  function agenda(st, dt) {
    const a = st.a4, R = SV.TXT.RDV, but = a.k < R.length ? R[a.k].e : 100, gap = Math.max(0, but - a.e);
    if (a.tev > 0) { a.tev -= dt; a.ve = 0; if (a.tev <= 0) { a.tev = 0; a.ev = -1; SV.emit('evfin', 1); } return; }
    if (a.tenu) {
      if (!a.commence) { a.commence = 1; SV.dire(st, 'L’instant suivant.'); }
      const vm = SV.clamp(gap * 0.5, 0.55, a.k === 7 || a.k >= 9 ? 5.2 : 3.2);
      a.ve += (vm - a.ve) * Math.min(1, dt * 1.6);
    } else a.ve *= Math.pow(0.002, dt);
    if (a.ve < 0.02 && !a.tenu) a.ve = 0;
    const e0 = a.e; a.e = Math.min(100, a.e + a.ve * dt);
    if (a.k === 0 && a.e > but) {                          // au premier rendez-vous, l'horloge s'arrête d'elle-même : c'est là qu'on apprend
      a.e = but; a.ve = 0;
      if (!a.dit) { a.dit = 1; SV.dire(st, 'Un rendez-vous. Relâcher pour y assister.', 'fort'); }
    }
    const x = s => e0 < s && a.e >= s;
    if (x(44)) SV.dire(st, 'Rien.');
    if (x(50)) SV.dire(st, 'Rien non plus.');
    if (x(56)) SV.dire(st, 'On s’y fait.');
    if (x(75)) SV.dire(st, 'Attendre est devenu la seule chose qui arrive.');
    if (a.k < R.length) {
      const f = A4.fen(but);
      if (!a.tenu && a.ve < 0.05 && Math.abs(a.e - but) <= f && a.commence) {
        a.ev = a.k; a.tev = 6.5; a.k++; a.ok++; a.rate.push(1); a.ve = 0;
        SV.dire(st, 'An ' + SV.exp(Math.round(but)) + '. ' + R[a.ev].t, 'fort'); SV.plusTard(st, 2.6, R[a.ev].u);
        SV.gagner(st, Math.pow(10, but) * AN, 0); SV.emit('rdv', a.ev);
      } else if (a.e > but + f) {
        a.k++; a.rate.push(0);
        SV.dire(st, SV.TXT.MANQUE[(a.k - a.ok - 1) % SV.TXT.MANQUE.length]); SV.emit('manque', a.k - 1);
      }
    }
    if (a.e >= 100) { a.phase = 'fin'; a.t = 0; a.tenu = 0; a.ve = 0; SV.gagner(st, 1e100 * AN, 0); SV.emit('zero', 5); SV.dire(st, 'An ' + SV.exp(100) + '.', 'fort'); }
  }
  SV.DEBITS[4] = () => ({ T: 0, E: 0 });
  /* Absence : l'horloge cosmique s'arrête. Seul le premier appel court en temps réel. */
  SV.ABS[4] = function (st, eq, reel) {
    const a = st.a4; a.tenu = 0; a.ve = 0;
    if (a.phase === 'appels' && a.env && a.i === 0 && a.p < 0.35) { if (reel > 90 && a.reel < 480 && a.reel + reel >= 499) a.abs = 1; a.reel = Math.min(499, a.reel + reel); }
    return { T: 0, E: 0 };
  };

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
