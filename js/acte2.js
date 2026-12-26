/* SUIVANT — acte II, première partie : le périmètre. Un réseau de services, des renvois, l'anticipation.
   Les flux sont en dossiers par seconde, les attentes en jours. */
(function (g) {
  'use strict';
  const SV = g.SV, C = SV.clamp, J = 1440;
  const A2 = SV.A2 = {};

  /* nom, flux de base, attente de référence (jours) */
  A2.SERV = [
    { id: 'etat', nom: 'État civil', lam: 40, ref: 6, cap: 1.25 },
    { id: 'pref', nom: 'Préfecture', lam: 18, ref: 75, cap: 2.3 },
    { id: 'sante', nom: 'Santé', lam: 60, ref: 52, cap: 1.25 },
    { id: 'emploi', nom: 'Emploi', lam: 25, ref: 110, cap: 1.9 },
    { id: 'ecole', nom: 'École', lam: 12, ref: 30, cap: 1.5 },
    { id: 'justice', nom: 'Justice', lam: 6, ref: 420, cap: 2.2 },
    { id: 'logement', nom: 'Logement', lam: 4, ref: 3040, cap: 1.7 },
    { id: 'greffes', nom: 'Greffes', lam: 0.4, ref: 1130, cap: 3 }
  ];
  A2.EXT = [
    { nom: 'France', pop: 68.4e6, m: 1, rm: 1, ns: 2 },
    { nom: 'Union', pop: 449e6, m: 6, rm: 0.6, ns: 4 },
    { nom: 'Pays partenaires', pop: 1.9e9, m: 18, rm: 0.36, ns: 6 },
    { nom: 'Monde', pop: 8104332018, m: 60, rm: 0.2, ns: 8 }
  ];
  const RENV = 0.6, PERTE = 0.06;

  A2.neuf = () => ({
    phase: 'reseau', t: 0, lv: 0, ns: 2, pm: 1, n: [0, 0, 0, 0, 0, 0, 0, 0], r: [null, null, null, null, null, null, null, null],
    a: 0, aMax: 0, V: 1, d: 0.6, NR: 0, nrM: 1, fl: 0, err: 0, auto: 0, tauto: 0, tx: 0, tc: 0, rampe: 1,
    vT: 0, vE: 0, W: 90, f: 0, ferrand: 0, prochain: 12
  });

  /* État d'équilibre du réseau pour une configuration donnée. */
  A2.calc = function (s, tours) {
    const m = s.ns, ext = A2.EXT[s.lv], P = ext.m * (1 - s.NR), eps = 1 - Math.exp(-s.a * s.V / 20);
    const mu = [], X = new Array(m).fill(0), lam = new Array(m).fill(0);
    for (let i = 0; i < m; i++) mu[i] = A2.SERV[i].lam * A2.SERV[i].cap * s.pm * Math.pow(1.45, s.n[i]);
    let som = 0;
    for (let it = 0; it < (tours || 60); it++) {
      som = 0; for (let i = 0; i < m; i++) som += X[i];
      for (let i = 0; i < m; i++) lam[i] = A2.SERV[i].lam * P;
      for (let i = 0; i < m; i++) { const j = s.r[i]; if (j !== null && j < m) lam[j] += RENV * X[i] * (1 - PERTE); }
      if (m > 5) lam[5] += 0.12 * eps * som;
      for (let i = 0; i < m; i++) X[i] = 0.5 * X[i] + 0.5 * Math.min(lam[i], 0.985 * mu[i]);
    }
    let gT = 0, gE = 0, tr = 0, sw = 0; som = 0;
    const W = [], rho = [], over = [];
    for (let i = 0; i < m; i++) {
      const ref = A2.SERV[i].ref * ext.rm; rho[i] = Math.min(0.985, X[i] / mu[i]); over[i] = Math.max(1, lam[i] / mu[i]);
      W[i] = s.V * A2.SERV[i].ref / 14 / (1 - rho[i]) * over[i];
      gT += X[i] * (1 - eps) * Math.max(0.1 * ref, ref - s.d * W[i] + s.a);
      gE += 6 * mu[i] * (1 - rho[i]);
      if (s.r[i] !== null && s.r[i] < m) tr += PERTE * RENV * X[i];
      som += X[i]; sw += X[i] * (s.d * W[i] - s.a);
    }
    return { T: gT * J, E: gE, X, mu, lam, W, rho, over, eps, som, Wm: sw / som, tr: tr / som };
  };
  A2.cout = function (st, i) {
    const s = st.a2, S = A2.SERV[i], e = A2.EXT[s.lv];
    return S.lam * S.ref * 40 * J * Math.pow(1.6, s.n[i]) * s.pm * e.rm * (i === 0 ? 3 : 1);
  };
  A2.renforcer = function (st, i, muet) {
    const s = st.a2; if (s.phase !== 'reseau' || i >= s.ns) return false;
    const c = A2.cout(st, i); if (st.T < c) return false;
    st.T -= c; s.n[i]++; s.f = null; if (!muet) SV.emit('renfort', i); return true;
  };
  /* Le service que les crédits reconductibles renforceront : le moins cher de ceux qui saturent. */
  A2.vise = function (st) {
    const s = st.a2, f = s.f; let b = -1, bc = Infinity;
    if (f) for (let i = 0; i < s.ns; i++) if (f.rho[i] > 0.78 || f.over[i] > 1) { const c = A2.cout(st, i); if (c < bc) { bc = c; b = i; } }
    return [b, bc];
  };
  A2.renvoyer = function (st, i, j) {
    const s = st.a2; if (!SV.a(st, 'renvoi') || i === j || i >= s.ns || (j !== null && j >= s.ns)) return false;
    s.r[i] = s.r[i] === j ? null : j; s.f = null;
    SV.emit('renvoi', i);
    if (s.r[i] !== null) {
      SV.direUneFois(st, 'fl1', 'Un dossier en chemin n’attend nulle part.');
      /* boucle ? */
      let k = i, v = 0; while (s.r[k] !== null && s.r[k] < s.ns && v < 9) { k = s.r[k]; v++; if (k === i) break; }
      if (k === i && v > 0) {
        if (SV.direUneFois(st, 'boucle', 'Le dossier de M. Ferrand est revenu à son point de départ. Il compte une deuxième fois.', 'fort')) s.ferrand = 2;
        else if (v >= 3) SV.direUneFois(st, 'boucle3', 'Trois services se renvoient le même dossier. Chacun l’a traité dans les délais.', 'fort');
      }
    }
    return true;
  };

  SV.PAS[2] = function (st, dt) {
    const s = st.a2;
    if (st.modal) return;
    if (s.phase === 'inventaire') { SV.INV.pas(st, dt); return; }
    s.t += dt; s.tc += dt;
    if (s.rampe < 1) s.rampe = Math.min(1, s.rampe + dt / 8);
    if (!s.f || s.tc >= 1) { s.f = A2.calc(s, 50); s.tc = 0; }
    const f = s.f, k = Math.min(1, dt / 1.4);
    s.vT += (f.T - s.vT) * k; s.vE += (f.E - s.vE) * k; s.W += (f.Wm - s.W) * k;
    SV.gagner(st, s.vT * dt, s.vE * dt);
    st.recus += f.som * dt;
    const tr = f.tr * s.nrM;
    s.NR = Math.min(0.8, s.NR + (tr * (1 - s.NR) / 600 - s.NR / 2400) * dt);
    if (s.NR > 0.01) SV.direUneFois(st, 'nr', 'Un usager sur cent ne demande plus rien. Il n’attend donc plus.');
    if (s.a > 0) SV.direUneFois(st, 'ant', 'Première réponse envoyée avant la demande.', 'fort');
    if (s.a > 0 && s.W < 0) SV.direUneFois(st, 'neg', 'L’attente moyenne est négative. Le graphique n’avait pas prévu la place.', 'fort');
    if (f.eps > 0.12 && s.ns > 5) SV.direUneFois(st, 'recours', 'Des usagers contestent des décisions qu’ils n’avaient pas demandées. La Justice les reçoit.');
    if (s.auto) {
      s.tauto += dt;
      if (s.tauto > 1.5) {
        s.tauto = 0; const [b, bc] = A2.vise(st);
        if (b >= 0 && bc < st.T * 0.25) { A2.renforcer(st, b, true); s.f = A2.calc(s, 50); s.tc = 0; }
      }
    }
    /* Lignes */
    s.prochain -= dt;
    if (s.prochain <= 0) {
      s.prochain = 40 + Math.random() * 24;
      if (s.ferrand && s.r.some(x => x !== null) && Math.random() < 0.45) {
        s.ferrand += 1 + Math.floor(Math.random() * 3 + s.t / 240);
        const F = SV.TXT.FERRAND, i = st.drap.iF = (st.drap.iF || 0);
        if (i < F.length) { SV.dire(st, F[i].replace('#', SV.ent(s.ferrand))); st.drap.iF++; }
      } else {
        const L = SV.TXT.D2, i = st.drap.iD = (st.drap.iD || 0);
        if (i < L.length) { SV.dire(st, L[i]); st.drap.iD++; }
      }
    }
    if (!st.drap.cas8 && s.lv >= 1 && (s.t > 760 || s.lv >= 3 && s.rampe >= 1)) { st.drap.cas8 = 1; SV.poserCas(st, 7); }
  };
  SV.DEBITS[2] = st => st.a2.phase === 'inventaire' ? SV.INV.debits(st) : ({ T: st.a2.vT * st.gT, E: st.a2.vE * st.gE });
  SV.ABS[2] = function (st, eq) {
    const s = st.a2; if (s.phase === 'inventaire') return SV.INV.absent(st, eq);
    const f = A2.calc(s, 60), t0 = st.T, e0 = st.E;
    SV.gagner(st, f.T * eq, f.E * eq); st.recus += f.som * eq;
    return { T: st.T - t0, E: st.E - e0 };
  };

  A2.COUT = {
    renvoi: [190000000, 130000],
    hharmo: [200000000, 130000],
    transit: [360000000, 140000],
    ext1: [0, 140000],
    anticipe: [1400000000, 250000],
    nonrecours: [3600000000, 490000],
    calendrier: [4300000000, 760000],
    prenoms: [6000000000, 1200000],
    ext2: [0, 2200000],
    credits: [11000000000, 4000000],
    anticipe2: [19000000000, 6400000],
    parcours: [26000000000, 9300000],
    meteo: [32000000000, 12000000],
    tacite: [55000000000, 15000000],
    ext3: [0, 27000000],
    imprevus: [130000000000, 71000000],
    anticipe3: [220000000000, 120000000],
    vietype: [350000000000, 150000000],
    inventaire: [600000000000, 180000000]
  };
  A2.ORDRE = ['renvoi', 'hharmo', 'transit', 'ext1', 'anticipe', 'nonrecours', 'calendrier', 'prenoms', 'ext2', 'credits', 'anticipe2', 'parcours', 'meteo', 'tacite', 'ext3', 'imprevus', 'anticipe3', 'vietype', 'inventaire'];
  const cc = (id, i) => (A2.COUT[id] || [0, 0])[i];
  const N = (id, n, d, si, fx, o) => SV.note(Object.assign({ id, acte: 2, n, d, T: () => cc(id, 0), E: () => cc(id, 1), si: st => st.a2.phase === 'reseau' && si(st), fx: st => { fx(st); st.a2.f = null; } }, o || {}));
  const lv = (st, x) => st.a2.lv >= x, a = SV.a;
  N('renvoi', 'Renvoi', 'Ce service n’est pas compétent. Un autre l’est peut-être.', st => true, st => { SV.emit('aide', 'renvoi'); });
  N('hharmo', 'Harmonisation des horaires', 'Le pays se lève à 7 h 10.', st => true, st => { st.a2.V *= 0.85; });
  N('transit', 'Transit non compté', 'Entre deux services, on n’attend pas. On se déplace.', st => a(st, 'renvoi'), st => { st.a2.d *= 0.85; });
  N('ext1', 'Extension : Union', 'Une attente située ailleurs reste une attente.', st => !lv(st, 1) && a(st, 'renvoi'), st => etendre(st), { conv: 1 });
  N('anticipe', 'Décision anticipée', 'La réponse précède la demande. La demande devient une formalité.', st => lv(st, 1), st => { st.a2.aMax = 10; });
  N('nonrecours', 'Non-recours', 'Celui qui ne demande pas est réputé satisfait. On lui demande tout de même s’il renonce.', st => lv(st, 1) && a(st, 'anticipe'), st => { st.a2.nrM *= 0.5; });
  N('calendrier', 'Calendrier unique', 'Tous les anniversaires sont célébrés le 14.', st => lv(st, 1), st => { st.a2.V *= 0.8; });
  N('prenoms', 'Prénoms conseillés', 'Il y en a six.', st => a(st, 'calendrier'), st => { st.a2.V *= 0.8; });
  N('ext2', 'Extension : pays partenaires', 'Ils n’avaient pas demandé à être partenaires. La réponse a précédé la demande.', st => st.a2.lv === 1 && a(st, 'anticipe'), st => etendre(st), { conv: 1 });
  N('credits', 'Crédits reconductibles', 'Les services saturés se renforcent seuls. Personne ne s’y est opposé dans les délais.', st => lv(st, 2), st => { st.a2.auto = 1; });
  N('anticipe2', 'Anticipation à 30 jours', 'Les condoléances sont expédiées en début de mois.', st => lv(st, 2) && a(st, 'anticipe'), st => { st.a2.aMax = 30; });
  N('parcours', 'Parcours type', 'Études, emploi, logement, repos. L’ordre est indicatif et obligatoire.', st => lv(st, 2) && a(st, 'prenoms'), st => { st.a2.V *= 0.7; });
  N('meteo', 'Météo sociale', 'Les mouvements d’humeur sont annoncés la veille, puis ajustés.', st => a(st, 'parcours'), st => { st.a2.V *= 0.7; });
  N('tacite', 'Tacite reconduction', 'Tout ce qui n’est pas refusé continue. Le formulaire de refus est épuisé.', st => lv(st, 2) && a(st, 'transit'), st => { st.a2.d *= 0.7; });
  N('ext3', 'Extension : monde', 'Il reste des files que nous n’avons pas ouvertes.', st => st.a2.lv === 2 && a(st, 'anticipe2'), st => etendre(st), { conv: 1 });
  N('imprevus', 'Suppression des imprévus', 'Ils représentaient 100 % des retards.', st => lv(st, 3) && a(st, 'meteo'), st => { st.a2.V *= 0.5; });
  N('anticipe3', 'Anticipation à 90 jours', 'Les prénoms sont attribués avant la rencontre des parents.', st => lv(st, 3), st => { st.a2.aMax = 90; });
  N('vietype', 'Vie type', 'Elle dure 41 ans et 3 mois de plus que nécessaire.', st => a(st, 'imprevus'), st => { st.a2.V *= 0.3; });
  N('inventaire', 'Inventaire des attentes', 'Les usagers attendent aussi en dehors de nos services.', st => a(st, 'vietype') && a(st, 'anticipe3'), st => { SV.INV.ouvrir(st); });

  function etendre(st) {
    const s = st.a2; s.lv++; s.ns = A2.EXT[s.lv].ns; s.pm = A2.EXT[s.lv].m * 0.7; s.rampe = 0;
    SV.dire(st, 'Population servie : ' + SV.ent(A2.EXT[s.lv].pop) + '.', 'fort');
    SV.plusTard(st, 5, SV.TXT.EXT[s.lv - 1]);
    SV.emit('palier', 5 + s.lv);
  }
  A2.commencer = function (st) {
    st.acte = 2; st.a2 = A2.neuf(); st.scene = 'graphe'; st.a1 = null; st.modal = null;
    SV.dire(st, 'Périmètre élargi : l’administration. Attente de référence : 6 à 75 jours.', 'fort');
    SV.dire(st, 'Le bouton n’est plus nécessaire.');
    SV.emit('acte', 2);
  };

  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
