/* SUIVANT — sauvegarde : dans le navigateur, et dans l'espace privé du joueur quand il existe. */
(function (g) {
  'use strict';
  const SV = g.SV, S = SV.Sauve = {}, CLE = 'suivant.partie', SEC = 'suivant.secours';
  let doc = null, enCours = false, dernierNuage = 0;
  S.nuage = false; S.local = true;

  S.valide = function (o) {
    if (!o || typeof o !== 'object' || o.v !== SV.VERSION || typeof o.acte !== 'number' || o.acte < 1 || o.acte > 6) return false;
    for (const k of ['T', 'E', 'Ttot', 'Etot', 'joue', 'vu', 'gT', 'gE']) if (typeof o[k] !== 'number' || !isFinite(o[k]) || o[k] < 0) return false;
    if (!o.fini && !{ 1: o.a1, 2: o.a2, 3: o.a3, 4: o.a4, 5: o.a5, 6: o.a6 }[o.acte]) return false;
    if (o.acte === 2 && !o.fini && o.a2.phase === 'inventaire' && !o.inv) return false;
    if (/</.test(JSON.stringify(o))) return false;                                          // aucun texte du jeu ne contient ce signe : ce serait du balisage glissé dans une sauvegarde
    return Array.isArray(o.journal) && Array.isArray(o.articles) && !!o.notes && !!o.drap && !!o.reg;
  };
  /* L'état d'une partie comporte un cache de calcul : on ne le garde pas. */
  S.texte = st => JSON.stringify(st, (k, v) => k === 'f' && v && v.X ? null : v);
  const lireCle = k => { try { const t = localStorage.getItem(k); if (!t) return null; const o = JSON.parse(t); return S.valide(o) ? o : null; } catch (e) { return null; } };
  const ecrireCle = (k, t) => { try { localStorage.setItem(k, t); return true; } catch (e) { return false; } };
  S.lireLocal = function () {
    for (const k of [CLE, SEC]) {
      const o = lireCle(k); if (o) return o;
      try { const t = localStorage.getItem(k); if (t) ecrireCle('suivant.rebut', t); } catch (e) { }      // illisible : mis de côté, jamais effacé
    }
    return null;
  };
  /* Une partie remplacée n'est pas détruite : elle attend dans « suivant.autre ». */
  S.garder = st => { if (st && (st.joue > 90 || st.exercice > 1)) ecrireCle('suivant.autre', S.texte(st)); };
  S.autre = () => lireCle('suivant.autre');

  /* base : « vu » de la dernière copie distante lue ou écrite par cet appareil.
     doc n'est posé, et donc rien n'est écrit à distance, qu'après une lecture certaine. */
  let tour = 0, ref = null, attente = null, tourLu = 0, base = 0, envoi = 0, ecoute = false, lu = 0, neuf = false, cleB = 'suivant.base'; S.sale = 0; S.oisif = () => 0;      // sale : gestes du joueur pas encore copiés à distance
  const noter = v => { base = Math.max(base, v || 0); ecrireCle(cleB, String(base)); };
  /* Dossier local perdu : la copie distante, même ancienne, redevient une nouveauté. */
  S.oublier = () => { base = envoi = 0; neuf = true; };
  /* Un autre onglet, ou cette page avant son rechargement, a pu écrire. */
  const synchro = () => { if (neuf) return; try { base = Math.max(base, +localStorage.getItem(cleB) || 0); envoi = Math.max(envoi, +localStorage.getItem(cleB + '.envoi') || 0); } catch (e) { } };
  S.ecrire = function (st, force, loin) {
    if (!loin) st.vu = Date.now(); const t = S.texte(st);
    if (!loin) { S.local = ecrireCle(CLE, t); if (S.local && tour++ % 12 === 11) ecrireCle(SEC, t); }
    if (!doc) return; if (enCours) { if (force) attente = st; return; }
    if (!force && Date.now() - dernierNuage < 30000) return;
    enCours = true; dernierNuage = Date.now(); const vu = envoi = Math.max(st.vu, base + 1), n = S.sale; ecrireCle(cleB + '.envoi', String(vu));
    doc.set({ j: t, vu, joue: st.joue, id: st.id, oisif: S.oisif() }).then(() => { S.nuage = true; S.sale -= n; noter(vu); }, () => { S.nuage = false; }).then(() => { enCours = false; if (attente) { const s = attente; attente = null; S.ecrire(s, true, 1); } });
  };
  /* La copie distante w a été vue et une décision prise : on peut de nouveau écrire. */
  S.accepter = vu => { neuf = false; noter(Math.max(vu, lu)); doc = ref; dernierNuage = 0; };
  /* Compare un instantané distant à ce que cet appareil connaît. Rend vrai si la réponse est certaine. */
  function examiner(s, rappel, direct) {
    if (s.metadata && s.metadata.fromCache) return false;            // une copie en cache peut être ancienne
    const w = s.exists ? s.data() : null; let o = null; try { o = w && JSON.parse(w.j); } catch (e) { }
    if (o && o.v > SV.VERSION) { doc = null; return true; }                                  // écrite par une version plus récente : ne pas y toucher
    if (w && w.vu > base && w.vu !== envoi && S.valide(o)) { doc = null; S.nuage = false; lu = w.vu; rappel(o, base, direct ? w.oisif || 0 : undefined); return true; }
    S.accepter(w ? w.vu : 0); S.nuage = true; return true;
  }
  S.relire = async function (rappel) {
    if (!ref) return; doc = null; const n = ++tourLu; synchro();
    for (let k = 0; n === tourLu; k++) {
      try {
        const s = await ref.get(); if (n !== tourLu) return;
        if (examiner(s, rappel)) {
          if (!ecoute && ref.onSnapshot) { ecoute = true; try { ref.onSnapshot(z => { if (doc && z.exists && !(z.metadata && z.metadata.fromCache)) { const w = z.data(); if (w.vu > base && w.vu !== envoi && w.vu > envoi) examiner(z, rappel, true); } }, () => { ecoute = false; }); } catch (e) { ecoute = false; } }
          return;
        }
      } catch (e) { S.nuage = false; }
      await new Promise(r => setTimeout(r, Math.min(60000, 4000 * Math.pow(2, k))));
    }
  };
  S.brancher = async function (rappel) {
    try {
      const c = g.claude; if (!c || !c.use) return;
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return; ref = db.doc('data/users/' + id + '/partie'); cleB += '.' + id;
    } catch (e) { return; }
    S.relire(rappel);
  };
  const B = 'SUIVANT1:';
  S.exporter = st => B + btoa(unescape(encodeURIComponent(S.texte(st))));
  S.importer = function (t) {
    try { t = String(t).replace(/\s+/g, ''); if (t.indexOf(B) !== 0) return null; const o = JSON.parse(decodeURIComponent(escape(atob(t.slice(B.length))))); return S.valide(o) ? o : null; } catch (e) { return null; }
  };
})(globalThis);
