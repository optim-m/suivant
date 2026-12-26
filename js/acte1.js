/* SUIVANT — acte I : l'accueil. Une file fluide, un pouce, des guichets.
   1 seconde réelle = 1 minute de mairie. */
(function (g) {
  'use strict';
  const SV = g.SV, C = SV.clamp;
  const A1 = SV.A1 = {};

  A1.JOUR = 480;                 // secondes d'ouverture par jour
  A1.PALIERS = [
    { nom: 'Commune', lam: 1.6, ref: 47, pop: 8412, salles: 1 },
    { nom: 'Communauté de communes', lam: 4.6, ref: 34, pop: 52600, salles: 6 },
    { nom: 'Département', lam: 16, ref: 24, pop: 612000, salles: 24 },
    { nom: 'Région', lam: 60, ref: 16, pop: 5.9e6, salles: 96 },
    { nom: 'France', lam: 230, ref: 10, pop: 68.4e6, salles: 384 }
  ];
  const S0 = 6, PMAX = 6;

  A1.neuf = () => ({
    phase: 'rouleau', n: 0, t: 0, tj: 0, jour: 1, nuit: 0,
    L: 37, c: 0, p: 0, k: 0, kMax: 0, q: 0, qMax: 0,
    sM: 1, gM: 1, lM: 1, d: 1, P: 30, V: 1, gain: 1, tm: 1, miss: 0.13,
    press: 1, pouce: 0, W: 52, Wr: 52, Wm: 52, rho: 0, thr: 0,
    R: 0, O: 0, label: 0, sanction: 0, ctrl: null, porte: false, dehors: 0, ctrlFaits: 0,
    conv: 0, rampe: 1, tpal: 0, jr: 0, ja: 0, tb: 0, prochainB: 2, prochainIdle: 45,
    cas: 0, tcas: 0, ren: 0, dTk: 0
  });

  A1.pal = st => A1.PALIERS[st.a1.p];
  A1.S = st => S0 * st.a1.sM * Math.pow(0.97, st.a1.k);
  A1.lam = function (st) {
    const a = st.a1;
    const prec = a.p > 0 ? A1.PALIERS[a.p - 1].lam : A1.pal(st).lam;
    return SV.lerp(prec, A1.pal(st).lam, a.rampe) * a.lM / (1 - Math.min(0.85, a.miss * a.k));
  };
  A1.dT = st => { const a = st.a1; return a.ctrl && a.ctrl.on ? 1 : a.d * (1 - 0.13 * a.q); };
  /* Effectif de référence du palier : sert de base au coût d'un guichet. */
  A1.cref = st => A1.pal(st).lam * st.a1.lM * S0 * st.a1.sM;
  A1.lot = st => Math.max(1, Math.round(0.05 * A1.cref(st)));
  A1.coutG = function (st, n) {
    const a = st.a1, cr = A1.cref(st), b = (a.p ? 600 : 480) * A1.pal(st).ref / 47;
    if (a.c === 0 && n === 1) return 300;
    const r = Math.pow(1.65, 1 / cr); return b * Math.pow(1.65, a.c / cr) * (Math.pow(r, n) - 1) / (r - 1);      // somme exacte des n prix
  };

  /* Pression du bouton. Renvoie le nombre d'usagers appelés. */
  A1.appuyer = function (st, tenu) {
    const a = st.a1;
    if (st.modal) return 0;
    if (a.phase === 'rouleau') return rouleau(st);
    if (a.phase !== 'ouvert' || a.nuit > 0) return 0;
    if (a.L < 0.5) return 0;
    st.appels++;
    let n = Math.min(a.L, a.press * (1 + 0.004 * a.c) * (tenu ? 0.6 : 1));
    a.L -= n; a.pouce += n;
    const gn = n * gainPar(st);
    SV.gagner(st, gn, 0);
    recu(st, n);
    return n;
  };
  const gainPar = function (st) {
    const a = st.a1, ref = A1.pal(st).ref;
    return Math.max(0.2 * ref, ref - a.Wm) * a.gain * (1 + 0.04 * a.label) * (a.sanction > 0 ? 0.8 : 1);
  };
  const recu = (st, n) => { const a = st.a1; st.recus += n; a.jr += n; a.ja += n * a.W; a.tb += n; };

  function rouleau(st) {
    const a = st.a1;
    if (a.n >= 37) return 0;
    a.n++; st.appels++;
    const n = a.n, num = 'A-' + String(n).padStart(3, '0');
    if (n === 37) {
      a.phase = 'absente'; a.tAbs = 0; a.L = 0;
      SV.emit('sonnette', 1);
      return 1;
    }
    a.L = 37 - n; st.recus++;
    const att = Math.max(4, 53 - 1.3 * n + Math.min(0.35 * a.t, 0.8 * n));      // le nombre affiché part de 52 et descend ; lire les répliques ne coûte pas la partie
    SV.dire(st, num + '. ' + SV.TXT.A[n - 1]);
    a.W = a.Wm = Math.min(52, Math.max(3, att));
    if (att < 46.5) {
      const gn = Math.round(47 - att);
      if (!st.drap.ref) {
        st.drap.ref = 1;
        SV.dire(st, num + ' a attendu ' + SV.dur(att) + '. La référence est de 47 min. Gain : ' + SV.dur(gn) + '.', 'fort');
      }
      SV.gagner(st, gn, 0);
    }
    return 1;
  }

  SV.PAS[1] = function (st, dt) {
    const a = st.a1;
    if (st.modal) return;
    a.t += dt;
    if (a.phase === 'rouleau') { a.W = a.Wm = Math.min(75, a.Wm + dt * (a.n ? 0.12 : 0.35)); return; }
    if (a.phase === 'absente') {
      const t0 = a.tAbs; a.tAbs += dt;
      const x = s => t0 < s && a.tAbs >= s;
      const f = st.drap.fond || 'la';
      if (x(2)) SV.dire(st, f === 'close' ? 'A-037 : dossier clos lors d’un exercice précédent.' : 'A-037 ne se présente pas.');
      if (x(3.4)) SV.dire(st, f === 'close' ? 'La chaise du fond est libre.' : f === 'livre' ? 'Un livre est posé sur la chaise du fond.' : 'A-037 : absente. Dossier laissé ouvert.');
      if (x(5)) SV.dire(st, 'Fin du rouleau A. Début du rouleau B.');
      if (x(6.2)) { a.W = a.Wm = 0; SV.dire(st, 'Personne n’attend.', 'fort'); SV.emit('zero', 0); }
      if (x(8.6)) { a.phase = 'ouvert'; a.L = 2; st.scene = 'salle'; SV.emit('porte', 1); }
      return;
    }
    if (a.phase === 'fin') { finAnim(st, dt); return; }

    /* Fermeture de 17 h */
    if (a.nuit > 0) {
      a.nuit -= dt;
      if (a.nuit <= 0) { a.nuit = 0; a.tj = 0; a.jour++; a.jr = a.ja = 0; SV.dire(st, 'Jour ' + a.jour + '. Ouverture.'); SV.emit('jour', 1); }
      return;
    }
    a.tj += dt; a.tpal += dt;
    if (a.tj >= A1.JOUR && SV.a(st, 'continue')) { a.tj -= A1.JOUR; a.jour++; a.jr = a.ja = 0; }
    if (a.tj >= A1.JOUR && !SV.a(st, 'continue')) {
      if (!a.ctrl) {
        const m = a.jr > 0 ? a.ja / a.jr : 0;
        SV.dire(st, '17 h. Fermeture. Les usagers non reçus sont invités à revenir. Leur attente reprend à zéro.');
        SV.dire(st, 'Jour ' + a.jour + '. Reçus : ' + SV.ent(a.jr) + '. Attente moyenne : ' + SV.dur(m * a.d) + '.', 'fort');
        a.nuit = 4.2; a.L = 0; a.dehors = 0; SV.emit('nuit', 1);
        return;
      }
    }
    if (a.rampe < 1) a.rampe = Math.min(1, a.rampe + dt / 40);

    /* Flux */
    const S = A1.S(st), lam = A1.lam(st) * (a.ctrl ? A1.FOULE : 1), mu = a.c / S;      // du monde arrive avec le contrôleur
    const entree = a.porte ? 0 : lam * dt;
    if (a.porte) { a.dehors += lam * dt; a.R += dt * 0.004; }
    const debP = a.pouce; a.pouce = 0;
    a.dTk = SV.lerp(a.dTk, debP / dt, Math.min(1, dt / 3));      // débit lissé du pouce
    const vc = a.V * a.c / a.gM;
    const L0 = a.L + entree;
    let out = a.c > 0 ? mu * L0 / (L0 + Math.max(vc, 1e-9)) * dt : 0;
    let ren = L0 / a.P * dt;
    if (out + ren > L0) { const z = L0 / (out + ren); out *= z; ren *= z; }
    a.L = Math.max(0, L0 - out - ren);
    a.ren += ren;
    const debit = out / dt + a.dTk;
    a.thr = SV.lerp(a.thr, debit, Math.min(1, dt / 1.5));
    const W = debit > 1e-6 ? Math.min(a.P * 3, a.L / debit) : (a.L > 0.5 ? a.P * 3 : 0);
    a.W = SV.lerp(a.W, Math.min(W, a.W + 2), Math.min(1, dt / 2));      // une attente ne peut pas monter de plus d'une minute par minute
    a.Wr = a.W + 0.1 * a.O / Math.max(a.thr, lam);
    a.Wm = a.ctrl && a.ctrl.on ? a.Wr : a.W * A1.dT(st);
    a.rho = a.c > 0 ? C(out / dt / mu, 0, 1) : 1;
    if (out > 0) { SV.gagner(st, out * gainPar(st), 0); recu(st, out); }
    const idle = a.c * (1 - a.rho);
    if (a.c > 0) {
      if (idle > 0.15 && st.joue > 20) {
        if (SV.direUneFois(st, 'mort', 'Entre deux usagers, Mme Lebrun n’a personne à recevoir. Elle classe.')) SV.dire(st, 'Le temps mort est relevé séparément.', 'fort');
      }
      if (st.drap.d_mort) SV.gagner(st, 0, idle * a.tm * dt);
    }
    if (a.q > 0) a.O += a.thr * 0.012 * a.q * dt;
    if (a.sanction > 0) a.sanction -= dt;

    /* Convention : l'attente mesurée doit tenir sous la moitié de la référence */
    const ref = A1.pal(st).ref;
    if (a.Wm <= ref / 2 && a.rampe >= 1) a.conv = Math.min(30, a.conv + dt); else a.conv = Math.max(0, a.conv - dt * 0.5);

    controle(st, dt, lam);
    lignes(st, dt, idle);
    if (!a.ctrl) cas(st);
  };

  /* Réclamations et contrôle */
  function controle(st, dt, lam) {
    const a = st.a1;
    if (!SV.a(st, 'ticket')) return;
    if (!a.ctrl) {
      const ref = A1.pal(st).ref, ecart = 1 - A1.dT(st);
      a.R += dt * (1 + 0.2 * a.k + 2.2 * ecart + 1.5 * C((a.Wr - ref) / ref, 0, 2)) * (a.rR || 1) / 860;
      if (a.R >= 1) {
        a.R = 1; a.ctrl = { t: -22, on: false, s: 0, n: 0 };
        SV.dire(st, 'Un contrôleur est annoncé. Il compte à partir de la porte. Le bruit a couru : il y a du monde.', 'alerte');
        SV.emit('controle', 0);
      }
      return;
    }
    const k = a.ctrl, t0 = k.t; k.t += dt;
    if (t0 < 0 && k.t >= 0) {
      k.on = true;
      SV.dire(st, 'On frappe.', 'alerte'); SV.emit('frappe', 1);
      SV.direUneFois(st, 'porte', 'Dehors, on n’attend pas. On est dehors.');
    }
    if (k.on) { k.s += a.Wr * dt; k.n += dt; }
    if (k.t >= 45) {
      const m = k.s / k.n, ref = A1.pal(st).ref;
      a.ctrl = null; a.R = 0; a.ctrlFaits++; a.porte = false;
      SV.emit('controle', 2);
      if (m <= ref) {
        const lab = a.label < 6; if (lab) a.label++;
        SV.dire(st, 'Contrôle satisfaisant : ' + SV.dur(m) + (m >= 0.9917 && m < 1.5 ? ' constatée pour ' : ' constatées pour ') + ref + ' admises. ' + (lab ? 'Label accueil : gains + 4 %.' : ''), 'fort'); SV.plusTard(st, 5, SV.TXT.CTRL_OUI[(a.ctrlFaits - 1) % SV.TXT.CTRL_OUI.length]);
      } else {
        a.sanction = 90;
        SV.dire(st, 'Contrôle défavorable : ' + SV.dur(Math.max(m, ref + 1)) + ' constatées pour ' + ref + ' admises. Gains − 20 % pendant 90 s.', 'alerte'); SV.plusTard(st, 5, SV.TXT.CTRL_NON[(a.ctrlFaits - 1) % SV.TXT.CTRL_NON.length]);
      }
      if (a.dehors > 0) { a.L += a.dehors; a.dehors = 0; }
    }
  }
  A1.tenirPorte = function (st, oui) {
    const a = st.a1;
    if (!oui) { if (a.porte) { a.porte = false; a.L += a.dehors; a.dehors = 0; SV.emit('porte', 1); } return; }
    if (a.ctrl && a.phase === 'ouvert' && !a.nuit) { if (!a.porte) SV.emit('porte', 0); a.porte = true; }
  };

  /* Lignes d'ambiance. MINC : nombre de guichets à partir duquel l'agent cité existe. */
  const MINC = [1, 2, 2, 4, 1, 1, 3, 2, 4, 1, 1, 4];
  function lignes(st, dt, idle) {
    const a = st.a1;
    a.prochainB -= dt;
    if (a.prochainB <= 0) {
      a.prochainB = a.p > 2 ? 45 + Math.random() * 30 : (st.drap.iB || 0) < 12 ? 6 + Math.random() * 4 : 26 + Math.random() * 14;
      const T = a.p < 3 ? SV.TXT.B : SV.TXT.B2;
      const cle = a.p < 3 ? 'iB' : 'iB2';
      st.drap[cle] = st.drap[cle] || 0;
      if (st.drap[cle] < T.length && a.thr > 0.05) {
        SV.dire(st, numero(st) + T[st.drap[cle]]); st.drap[cle]++;
      }
    }
    if (idle > 0.3 * a.c && a.c > 0 && st.drap.d_mort) {
      a.prochainIdle -= dt;
      if (a.prochainIdle <= 0) {
        a.prochainIdle = 50 + Math.random() * 40;
        st.drap.iI = st.drap.iI || 0;
        if (st.drap.iI < SV.TXT.IDLE.length && a.c >= (MINC[st.drap.iI] || 1)) { SV.dire(st, SV.TXT.IDLE[st.drap.iI]); st.drap.iI++; }
      }
    }
  }
  const LET = 'BCDEFGHJKLMNPQRSTUVWXYZ';
  function numero(st) {
    const n = Math.floor(st.a1.tb), r = Math.floor(n / 1000);
    return LET[r % LET.length] + '-' + String(n % 1000).padStart(3, '0') + '. ';
  }

  /* Cas particuliers : chaque réponse devient un article du règlement. */
  A1.FOULE = 3;                                                          // arrivées pendant un contrôle
  A1.TCAS = [300, 700, 1080, 1500, 1920, 2400, 2880];
  function cas(st) {
    const a = st.a1;
    if (a.cas >= 7 || a.phase !== 'ouvert') return;
    if (a.cas === 0 && a.kMax === 0 && a.t < 720) return;              // le premier parle des pièces : on attend qu'elles existent
    if (a.cas && a.t - (a.tcas || 0) < (a.p > 3 && !SV.visibles(st).some(n => !n.ok || n.ok(st)) ? 25 : 90)) return;      // jamais deux cartes à la suite ; plus serré quand il ne reste rien d'autre à acheter
    if ((a.t >= A1.TCAS[a.cas] || a.p > 3) && a.tj > 15 && a.tj < A1.JOUR - 20 && a.rampe >= 1) { a.tcas = a.t; SV.poserCas(st, a.cas); a.cas++; }
  }
  SV.poserCas = function (st, i) { st.modal = { type: 'cas', i }; SV.emit('cas', i); };
  SV.repondreCas = function (st, r) {
    if (!st.modal || st.modal.type !== 'cas') return;
    const i = st.modal.i, c = SV.TXT.CAS[i];
    st.modal = null;
    st.articles[i] = r;
    const f = r === 'A' ? c.fa : c.fb;
    if (f) { f(st); if (st.herite && st.herite[i] === r) f(st); }      // confirmé : l'effet compte double
    SV.dire(st, 'Article ' + (i + 1) + '. ' + (r === 'A' ? c.ra : c.rb), 'fort');
    SV.emit('article', i);
  };

  /* Embauche */
  A1.embaucher = function (st, n) {
    const a = st.a1;
    if (a.phase !== 'ouvert') return false;
    const c = A1.coutG(st, n);
    if (st.T < c) return false;
    st.T -= c; const c0 = a.c; a.c += n;
    const N = SV.TXT.AGENTS;
    for (let i = c0; i < Math.min(a.c, N.length); i++) SV.dire(st, N[i]);
    SV.emit('embauche', n);
    return true;
  };
  A1.maxG = function (st) {
    let lo = 0, hi = 1; while (A1.coutG(st, hi) <= st.T && hi < 1e6) { lo = hi; hi *= 2; }
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A1.coutG(st, m) <= st.T) lo = m; else hi = m; }
    return lo;
  };
  A1.classer = function (st) {
    const a = st.a1, n = a.O; if (n < 1 || !SV.a(st, 'sanssuite')) return 0;
    a.O = 0; a.R = Math.min(0.97, a.R + 0.16);
    SV.gagner(st, n * A1.pal(st).ref * 1.5, 0);
    st.drap.ss = (st.drap.ss || 0) + n;
    SV.dire(st, SV.ent(n) + (n >= 2 ? ' dossiers classés' : ' dossier classé') + ' sans suite. Attente retenue : 0 min.', 'fort');
    SV.emit('classer', n);
    return n;
  };

  /* Débits lissés, pour les délais affichés */
  SV.DEBITS[1] = function (st) {
    const a = st.a1;
    if (a.phase === 'rouleau') return { T: 30, E: 0 };
    return { T: a.thr * gainPar(st) * st.gT, E: st.drap.d_mort ? a.c * (1 - a.rho) * a.tm * st.gE : 0 };
  };
  /* Absence : quelques minutes d'activité au plus, sans événement. */
  SV.ABS = SV.ABS || {};
  SV.ABS[1] = function (st, eq) {
    const a = st.a1; if (a.phase !== 'ouvert' || a.c <= 0) return { T: 0, E: 0 };
    const S = A1.S(st), lam = Math.min(A1.lam(st), 0.94 * a.c / S), rho = lam * S / a.c;
    const W = a.V * S / (a.gM * (1 - rho)), ref = A1.pal(st).ref;
    const T = lam * Math.max(0.2 * ref, ref - W * A1.dT(st)) * a.gain * eq, E = a.c * (1 - rho) * a.tm * eq;
    const t0 = st.T, e0 = st.E;
    SV.gagner(st, T, st.drap.d_mort ? E : 0);
    st.recus += lam * eq; a.L = Math.min(a.L, lam * W); a.W = W; a.porte = false;
    return { T: st.T - t0, E: st.E - e0 };
  };

  /* Notes de service de l'acte I. T et E en minutes. */
  /* Coûts (temps gagné, temps mort), réglés par test/cal1.js */
  A1.COUT = {
    chaises: [3900, 0],
    horaires: [4500, 0],
    tampon: [5300, 160],
    musique: [5500, 260],
    pieces: [5600, 460],
    ficus: [5700, 970],
    conv1: [0, 1800],
    groupe: [11000, 2500],
    unique: [16000, 3200],
    ticket: [22000, 4000],
    prerempli: [30000, 5900],
    conv2: [0, 8900],
    listeb: [44000, 13000],
    priorite: [63000, 17000],
    aboutis: [82000, 20000],
    debout: [0, 23000],
    onze: [86000, 28000],
    continue: [94000, 34000],
    conv3: [0, 46000],
    scripts: [130000, 64000],
    sanssuite: [260000, 88000],
    tableau: [0, 100000],
    polyvalent: [460000, 120000],
    bornes: [750000, 120000],
    rdv: [840000, 140000],
    sas: [920000, 160000],
    conv4: [0, 210000],
    type: [1100000, 270000],
    listec: [1500000, 320000],
    estimee: [0, 340000],
    mediane: [2200000, 340000],
    attestation: [3000000, 360000],
    mot: [0, 400000],
    lots: [3900000, 470000],
    demat: [5600000, 550000]
  };
  const N = (id, n, d, si, fx, o) => SV.note(Object.assign({ id, acte: 1, n, d, T: A1.COUT[id][0], E: A1.COUT[id][1], si, fx }, o || {}));
  const ouv = st => st.a1.phase === 'ouvert', p = (st, x) => ouv(st) && st.a1.p >= x, a = SV.a;

  N('chaises', 'Chaises (12)', 'Assis, les usagers attendent mieux. Ils attendent aussi plus longtemps.', st => ouv(st) && st.a1.c >= 1, st => { st.a1.P *= 1.2; st.a1.gain *= 1.25; });
  N('horaires', 'Ouverture le samedi', 'Le guichet n’est plus fermé le samedi. La file non plus.', st => ouv(st) && a(st, 'chaises') && st.a1.c >= 3, st => { st.a1.lM *= 1.3; });
  N('tampon', 'Tampon encreur', 'L’encre remplace la signature. La signature remplaçait la lecture.', st => ouv(st) && st.drap.d_mort, st => { st.a1.sM *= 0.85; });
  N('musique', 'Musique d’attente', 'Le Printemps. Vingt-deux secondes du Printemps.', st => ouv(st) && a(st, 'chaises'), st => { st.a1.P *= 1.1; st.a1.gain *= 1.15; SV.emit('musique', 1); });
  N('pieces', 'Pièces exigées', 'Chaque pièce manque à un usager sur huit. Il revient. C’est un nouvel usager.', st => ouv(st) && a(st, 'chaises') && st.drap.d_mort, st => { st.a1.kMax = 3; });
  N('ficus', 'Ficus', 'Les usagers le regardent.', st => ouv(st) && a(st, 'chaises'), st => { st.a1.P *= 1.1; st.a1.gain *= 1.15; SV.plusTard(st, 40, 'Mme Lebrun arrose le ficus. La terre reste sèche.'); });
  N('conv1', 'Convention d’objectifs', 'L’Autorité vous félicite. Votre résultat devient votre point de départ.', st => ouv(st) && st.a1.p === 0 && a(st, 'pieces'), st => signer(st), { ok: st => st.a1.conv >= 30, conv: 1 });

  N('groupe', 'Appel groupé', 'Trois numéros à la fois. Un seul est reçu en premier.', st => p(st, 1), st => { st.a1.press *= 3; SV.dire(st, 'Le bouton peut rester enfoncé. Les numéros s’enchaînent.', 'fort'); });
  N('unique', 'File unique', 'Une seule file. Chacun peut constater qu’elle avance.', st => p(st, 1), st => { st.a1.gM *= 2; });
  N('ticket', 'Attente comptée au ticket', 'L’attente commençait à la porte. Elle commence au ticket. Il y a une file pour le ticket.', st => p(st, 1) && a(st, 'unique'), st => { st.a1.d *= 0.8; SV.plusTard(st, 60, 'Mme Da Costa demande à quoi sert la ligne « réelle ».'); });
  N('prerempli', 'Formulaire prérempli', 'Les réponses les plus fréquentes sont déjà cochées.', st => p(st, 1) && a(st, 'unique'), st => { st.a1.sM *= 0.8; });
  N('conv2', 'Convention d’objectifs', 'Douze communes ont fait mieux. Elles ont été rattachées à la vôtre.', st => p(st, 1) && st.a1.p === 1 && a(st, 'ticket'), st => signer(st), { ok: st => st.a1.conv >= 30, conv: 1 });

  N('listeb', 'Pièces exigées, liste B', 'La liste B justifie les pièces de la liste A.', st => p(st, 2), st => { st.a1.kMax = 5; });
  N('priorite', 'Priorité aux dossiers simples', 'Les dossiers courts d’abord. La moyenne baisse. Les autres la regardent baisser.', st => p(st, 2), st => { st.a1.qMax = 3; });
  N('aboutis', 'Seuls les dossiers aboutis comptent', 'Un usager qui renonce n’a pas attendu. Il est parti.', st => p(st, 2) && a(st, 'listeb'), st => { st.a1.d *= 0.8; });
  N('debout', 'Retirer les chaises', 'Assis, ils patientent. Debout, ils renoncent. Ceux qui renoncent ne comptent pas.', st => p(st, 2) && a(st, 'aboutis') && a(st, 'chaises'), st => { st.a1.P *= 0.4; st.a1.d *= 0.9; });
  N('onze', 'Guichet unique départemental', 'Il y en a onze.', st => p(st, 2) && a(st, 'priorite'), st => { st.a1.gM *= 2; });
  N('continue', 'Ouverture continue', 'Il n’y a plus de nuit. Personne ne l’a réclamée.', st => p(st, 2) && a(st, 'onze'), st => { st.a1.lM *= 1.35; });
  N('conv3', 'Convention d’objectifs', 'La région entière vous est confiée. Elle n’a pas été consultée.', st => p(st, 2) && st.a1.p === 2 && a(st, 'aboutis'), st => signer(st), { ok: st => st.a1.conv >= 30, conv: 1 });

  N('scripts', 'Scripts d’accueil', '« Je comprends » est dit en 0,8 seconde.', st => p(st, 3), st => { st.a1.sM *= 0.8; });
  N('sanssuite', 'Classement sans suite', 'Les dossiers oubliés sont ouverts, puis refermés. Ils ont été traités.', st => p(st, 3) && a(st, 'priorite') && st.a1.O > 50, st => { });
  N('tableau', 'Simplification du tableau de bord', 'Deux chiffres pour une même attente, c’est un de trop. Une ligne est retirée.', st => p(st, 3) && a(st, 'ticket'), st => { st.a1.d *= 0.85; }, { ok: st => st.exercice < 2, non: 'Déjà essayé.' });
  N('polyvalent', 'Agent polyvalent', 'Mme Lebrun est affectée aux guichets 1 à 14.', st => p(st, 3) && a(st, 'scripts'), st => { st.a1.gM *= 2; });
  N('bornes', 'Bornes', 'L’usager fait le travail de l’agent. L’agent aide l’usager.', st => p(st, 3) && a(st, 'scripts'), st => { st.a1.sM *= 0.7; });
  N('rdv', 'Sur rendez-vous', 'L’usager choisit son créneau. Il en reste un, un mardi.', st => p(st, 3) && (a(st, 'tableau') || st.exercice > 1), st => { st.a1.V *= 0.75; });
  N('sas', 'Sas d’entrée', 'Une salle avant la salle. On n’y attend pas : on y patiente.', st => p(st, 3) && st.a1.ctrlFaits >= 2, st => { st.a1.d *= 0.8; st.a1.rR = (st.a1.rR || 1) * 0.6; });
  N('conv4', 'Convention d’objectifs', 'Le pays vous est rattaché. La signature a pris une journée. Elle n’a pas été comptée.', st => p(st, 3) && st.a1.p === 3 && a(st, 'bornes'), st => signer(st), { ok: st => st.a1.conv >= 30, conv: 1 });

  N('type', 'Réponse type', 'Elle convient à 61 % des demandes. Elle est envoyée aux autres aussi.', st => p(st, 4), st => { st.a1.sM *= 0.75; });
  N('listec', 'Pièces exigées, liste C', 'La liste C n’est pas communiquée.', st => p(st, 4), st => { st.a1.kMax = 6; });
  N('estimee', 'Votre attente estimée', 'Les durées affichées à côté de ces notes sont divisées par deux. L’attente, non.', st => p(st, 4), st => { });
  N('mediane', 'Médiane', 'La moyenne était tirée vers le haut par ceux qui attendaient.', st => p(st, 4) && a(st, 'type'), st => { st.a1.d *= 0.75; });
  N('attestation', 'Attestation d’attestation', 'Elle atteste que l’attestation a été demandée.', st => p(st, 4) && a(st, 'listec'), st => { st.a1.lM *= 1.3; });
  N('lots', 'Traitement par lots', 'Quarante dossiers, une décision.', st => p(st, 4) && a(st, 'mediane'), st => { st.a1.sM *= 0.7; });
  N('mot', 'Révision du vocabulaire', 'Le mot « attente » est retiré des murs. On dira « accueil ». Rien d’autre ne change.', st => p(st, 4) && a(st, 'mediane'), st => { st.a1.d *= 0.9; });
  N('demat', 'Dématérialisation', 'La salle ferme. Les usagers attendent chez eux.', st => p(st, 4) && a(st, 'lots'), st => { fermerSalle(st); }, { ok: st => st.a1.cas > 6, non: 'Il faut sept articles au règlement. Un cas particulier est attendu.' });

  function signer(st) {
    const a = st.a1;
    const g0 = a.gM, k0 = a.k;
    a.p++; a.rampe = 0; a.conv = 0; a.tpal = 0; a.k = 0; a.gM = Math.max(1, a.gM / 1.4); a.sM *= 1.2;
    const besoin = A1.PALIERS[a.p].lam * a.lM * S0 * a.sM;
    a.c += Math.round(0.72 * besoin);
    const P = A1.PALIERS[a.p];
    SV.dire(st, 'L’attente de référence passe de ' + A1.PALIERS[a.p - 1].ref + ' à ' + P.ref + ' min.', 'fort');
    SV.plusTard(st, 5, SV.TXT.CONV[a.p - 1]);
    if (g0 > 1) SV.plusTard(st, 10, 'Les files rattachées arrivent séparées. La durée par dossier remonte.');
    if (k0) SV.plusTard(st, 14, 'Les pièces exigées ont été remises à 0. Les nouvelles mairies n’avaient pas encore la liste.');
    SV.emit('palier', a.p);
  }

  /* Premier zéro : la salle se vide. */
  function fermerSalle(st) {
    const a = st.a1; a.phase = 'fin'; a.tf = 0; a.ctrl = null; a.porte = false; st.modal = null;
    SV.emit('fermeture', 1);
  }
  function finAnim(st, dt) {
    const a = st.a1, t0 = a.tf; a.tf += dt;
    const x = s => t0 < s && a.tf >= s;
    a.L *= Math.pow(0.35, dt); a.W *= Math.pow(0.4, dt); a.Wm = a.W * a.d; if (a.Wm < 0.4) a.Wm = 0;
    if (x(0.5)) SV.dire(st, 'Les usagers attendent désormais chez eux.');
    if (x(4)) SV.dire(st, 'En salle, l’attente est de 0 min. Objectif atteint.', 'fort');
    if (x(5)) SV.emit('zero', 1);
    if (x(8)) SV.dire(st, 'Personne n’attend.');
    if (x(11)) { st.modal = { type: 'zero1' }; SV.emit('modal', 'zero1'); }
  }

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
