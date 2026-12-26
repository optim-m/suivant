/* SUIVANT — boucle, événements, démarrage. */
(function (g) {
  'use strict';
  const SV = g.SV, UI = SV.UI, S = SV.Son, SC = SV.Scene;
  let st = null, dernier = 0, tSauve = 0, tSon = 0, cache = document.hidden, accu = 0, gel = 0;
  let vuCharge = 0, joueCharge = 0, voulu = false, ailleurs = false, tVis = 0, geste = 0, conflit = false, tAutre = 0;      // voulu : partie recommencée, reprise ou reconduite par le joueur

  SV.etat = () => st;
  function installer(o, silencieux) {
    st = o; st.file = st.file || []; if (st.a4) st.a4.tenu = 0; if (st.a1) st.a1.porte = false;
    UI.lier(st); UI.oublier(); S.actif = st.reg.son; if (!S.actif) S.dormir(); S.malgre(st.reg.sil); S.musique = st.reg.mus !== false;
    UI.scene(); UI.journal(); UI.carte(); UI.fin(); ambiance(true); UI.maj(true); dernier = 0; if (longue()) veiller(); else liberer();
  }
  function nouvelle() { const n = SV.neuf(); n.a1 = SV.A1.neuf(); SV.TXT.INTRO.forEach(l => n.journal.push({ t: 0, x: l })); return n; }
  function absence(sec) {
    if (sec < 4 || !st || st.fini) return;
    const eq = 1200 * (1 - Math.exp(-sec * 0.5 / 1200));
    const r = SV.ABS[st.acte](st, eq, sec);
    if (sec > 90) {
      SV.dire(st, 'Votre absence a duré ' + SV.durS(sec) + '. Elle n’est pas comptabilisée.');
      if (r.T > 0 || r.E > 0) SV.dire(st, 'En votre absence : ' + [r.T > 0 ? SV.dur(r.T) + ' de temps gagné' : '', r.E > 0 ? SV.dur(r.E) + ' de temps mort' : ''].filter(Boolean).join(', ') + '.', 'fort');
    }
  }
  function boucle(t) {
    requestAnimationFrame(boucle); if (!st || cache || ailleurs) { dernier = 0; return; }
    let dt = dernier ? (t - dernier) / 1000 : 0.016; dernier = t; if (dt > 4) { absence(dt); dt = 0.05; } dt = Math.min(dt, 1);
    if (!st.fini) { let r = dt; while (r > 1e-6) { const p = Math.min(0.1, r); SV.pas(st, p); r -= p; if (st.fini) break; } }
    /* dessin à 30 images par seconde : la batterie compte aussi */
    accu += dt; if (accu >= 0.03) { SC.dessiner(st, Math.min(0.1, accu)); accu = 0; }
    UI.maj(false, dt); tSon += dt; if (tSon > 0.12) { tSon = 0; S.battre(); ambiance(); }
    tSauve += dt; if (tSauve > 5) { tSauve = 0; if (!st.fini) SV.Sauve.ecrire(st); if (st.joue > 150 && !SV.Sauve.local && !SV.Sauve.nuage) SV.direUneFois(st, 'sauve', 'Ce navigateur ne garde aucun dossier. Réglages, Sauvegarde : copier le texte avant de partir.', 'alerte'); }
  }
  /* Son d'ambiance, selon le lieu */
  const repris = p => p < 24 ? p : p < 48 ? p - 24 : 24;      // même note, assez tôt pour que la mélodie ne se termine qu'une fois, après la porte
  function ambiance(tout) {
    if (!st || performance.now() < gel) return; let m = null, mu = 0, vide = 0; const s = st;
    if (s.fini) { if (s.fini !== 'B') S.murmure(0); if (!(s.fini === 'B')) S.jouer(null); return; }
    if (s.acte === 1) { const a = s.a1; mu = a.phase === 'fin' ? 0.02 : a.nuit > 0 ? 0 : 0.1 + 0.5 * Math.min(1, Math.log10(1 + Math.max(0, a.phase === 'rouleau' ? 37 : a.L)) / 3.4); if (SV.a(s, 'musique') && a.phase === 'ouvert' && !a.nuit) m = 'attente'; }
    else if (s.acte === 2) { if (s.a2.phase === 'reseau') { mu = 0.05; m = 'service'; } else if (s.inv.fin < 3) { mu = s.inv.fin === 2 ? 0.28 : 0.07; vide = s.inv.nf / 15; m = s.drap.f_rappel && s.inv.fin < 2 ? 'service' : s.inv.fin === 2 ? 'attente' : 'service'; if (s.inv.fin === 2) vide = 0; } }
    else if (s.acte === 4 && s.a4.phase === 'agenda') { m = 'lent'; vide = SV.clamp((s.a4.e - 14) / 110, 0, 0.75); }
    else if (s.acte === 5) { const p = s.a5.phase; if (p === 'porte') { mu = 0.4; m = 'reprise'; } }
    else if (s.acte === 6) { mu = s.a6.t > 14 && s.a6.t < 62 ? 0.3 : 0; if (s.a6.t > 14 && s.a6.t < 62) m = 'attente'; }
    S.continu = s.acte === 2 && !!s.inv && s.inv.fin === 2; S.murmure(mu); S.jouer(m, m === 'reprise' ? repris(s.musPos || 0) : null, vide);
  }

  /* Événements du moteur */
  SV.on('sonnette', () => S.sonnette(true));
  SV.on('porte', () => S.porte(true)); SV.on('frappe', () => S.frappe());
  SV.on('palier', p => { S.palier(); if (st.acte === 1) SC.palier(p); });
  SV.on('zero', () => S.zero()); SV.on('cas', () => { UI.carte(); S.sonnette(true); }); SV.on('modal', () => UI.carte());
  SV.on('nuit', () => S.grave(0.12));
  SV.on('acte', () => { UI.carte(); SV.Sauve.ecrire(st, true); veiller(); }); SV.on('scene', () => { UI.pertes(); });
  SV.on('tous', () => { S.sonnette(true); gel = performance.now() + 760; const o = st; setTimeout(() => { o.musPos = S.pos(); S.couper(); SV.Sauve.ecrire(st, true); }, 740); document.body.classList.remove(...[...document.body.classList].filter(c => c.startsWith('p-'))); SV.Sauve.ecrire(st, true); });
  SV.on('grain', i => { SC.grain(i); if (st.a3.s === 0 && Math.random() < 0.3) S.goutte(); }); SV.on('cascade', d => SC.cascade(d)); SV.on('vague', n => S.vague(n));
  SV.on('strate', () => S.palier());
  SV.on('appel', () => { SC.appel(); S.appel(); }); SV.on('etoile', () => { SC.eteindre(); S.grave(0.35); }); SV.on('rdv', k => { SC.evenement(k); S.grave(0.22); });
  SV.on('retablie', () => { SV.Sauve.ecrire(st, true); }); SV.on('ferme5', id => { if (id === 'guichets') S.porte(false); });
  SV.on('finA', n => { SC.finA(n); if (n === 0) S.sonnette(true); if (n === 0) { SV.Sauve.ecrire(st, true); veiller(); } }); SV.on('finB', n => { SC.finB(n); if (n === 0) { SV.Sauve.ecrire(st, true); veiller(); } });
  SV.on('aff', () => S.sonnette(true)); SV.on('porteB', () => { S.reveiller(); S.porte(true); ambiance(); });
  SV.on('entre', () => { SC.entre(); S.porte(true); }); SV.on('rejoint', () => SC.rejoint());
  SV.on('fini', () => { SV.Sauve.ecrire(st, true); liberer(); setTimeout(() => { UI.fin(); UI.maj(true); }, st.fini === 'A' ? 1500 : st.fini === '0' ? 6000 : 200); if (st.fini !== 'B') S.couper(); else S.surFin(() => { S.murmure(0); }); });
  /* L'écran reste allumé pendant les scènes qui se regardent sans y toucher. */
  let verrou = null; const longue = () => st && !st.fini && (st.acte === 6 || st.acte === 5 && st.a5 && /^(finA|finB|porte)$/.test(st.a5.phase));
  async function veiller() { if (!longue() || document.hidden || (verrou && !verrou.released)) return; try { if (navigator.wakeLock) verrou = await navigator.wakeLock.request('screen'); } catch (e) { } }
  function liberer() { try { if (verrou) verrou.release().catch(() => { }); } catch (e) { } verrou = null; }

  /* Actions de haut niveau */
  SV.remplacer = o => { voulu = true; SV.Sauve.garder(st, o); if (o.modal && o.modal.type === undefined) o.modal = null; S.couper(); installer(o); SV.Sauve.ecrire(o, true); };
  SV.recommencer = () => { voulu = true; SV.Sauve.garder(st); S.couper(); const n = nouvelle(); n.reg = st.reg; installer(n); SV.Sauve.ecrire(st, true); };
  SV.exerciceSuivant = () => {
    voulu = true; S.couper(); const f = st.fini, n = SV.suivante(st), L = ['Exercice ' + n.exercice + '. Système de gestion de file d’attente, version 1.0.', 'Objectif : réduire l’attente.' + (n.herite && n.herite.some(x => x) ? ' Le règlement précédent sera relu, article par article.' : '')];
    if (f !== '0') L.push('Acquis de l’exercice précédent : ' + (f === 'A' ? 'temps gagné' : 'temps mort') + ' + 15 %.');
    L.forEach(x => n.journal.push({ t: 0, x })); installer(n); SV.Sauve.ecrire(st, true);
  };
  SV.reprendreZero = () => { const o = st; o.fini = null; o.finLe = null; o.scene = 'salle'; o.modal = { type: 'zero1' }; o.a1.phase = 'fin'; o.a1.tf = 12; installer(o); };

  /* Installe une partie lue quelque part, en comptant l'absence une seule fois. */
  function charger(o) { const sec = (Date.now() - o.vu) / 1000; vuCharge = o.vu; joueCharge = o.joue; st = o; UI.lier(st); absence(sec); installer(o); st.vu = Date.now(); UI.maj(true); }
  function relireLocal() { const o = SV.Sauve.lireLocal(); if (st && o && o.vu > st.vu + 1000) { charger(o); return true; } return false; }

  function revenir() {
    cache = false; dernier = tSauve = 0; tVis = performance.now(); if (ailleurs) return; if (conflit) UI.fermer();
    if (st && !relireLocal()) { absence((Date.now() - st.vu) / 1000); st.vu = Date.now(); UI.fin(); UI.maj(true); }      // un autre onglet a pu avancer entre-temps
    SV.Sauve.relire(distante); if (st && st.reg.son) S.reveiller(); veiller();
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { revenir(); return; } if (cache) return;
    cache = true; if (st && !ailleurs) { UI.lacher(); SV.Sauve.ecrire(st, true); } S.dormir();
  });
  document.addEventListener('pointerdown', () => { if (cache) revenir(); }, true);      // un doigt posé vaut mieux que ce que dit le navigateur
  g.addEventListener('pagehide', () => { if (st && !ailleurs && !cache) SV.Sauve.ecrire(st, true); });      // déjà caché : l'écriture a eu lieu, et un autre onglet a pu avancer depuis
  /* Deux onglets visibles : un seul joue. L'autre s'arrête dès qu'il voit une écriture qui n'est pas la sienne. */
  g.addEventListener('storage', e => {
    if (e.key !== 'suivant.partie' || !e.newValue || cache || ailleurs || !st) return;
    if (performance.now() - tVis < 3000) {      // écritures de l'onglet que l'on vient de quitter, parfois toutes d'un coup : seule la dernière compte
      clearTimeout(tAutre); tAutre = setTimeout(() => { if (cache || ailleurs) return; const o = SV.Sauve.lireLocal(); if (o && (o.id !== st.id || o.joue > st.joue)) charger(o); }, 60); return;
    }
    arreter('dans un autre onglet');
  });
  function arreter(ou) {
    ailleurs = true; UI.lacher(); S.dormir(); const d = document.createElement('div'); d.innerHTML = '<h2>Dossier ouvert ailleurs</h2><p>Cette partie avance ' + ou + '. Un seul guichet à la fois.</p><button class="pt" type="button" style="width:100%;margin:6px 0 0">Reprendre ici</button>';
    const reprendre = () => { if (!ailleurs) return; ailleurs = false; dernier = 0; geste = performance.now(); relireLocal(); SV.Sauve.relire(distante); SV.Sauve.ecrire(st, true); S.reveiller(); };
    d.querySelector('button').onclick = () => UI.fermer(); UI.feuille(d, reprendre);
  }
  /* Au doigt, c'est la fin du toucher qui autorise le son, pas son début. */
  for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(n, () => { if (st && st.reg.son && !ailleurs) S.reveiller(); }, true);

  for (const n of ['pointerup', 'touchend', 'click']) document.addEventListener(n, () => { if (longue()) veiller(); }, true);      // Safari n'accorde l'écran allumé qu'après un geste
  for (const n of ['pointerdown', 'keydown']) document.addEventListener(n, () => { if (!ailleurs) { geste = performance.now(); SV.Sauve.sale++; } }, true);

  /* Une copie a été écrite ailleurs depuis la dernière fois. Elle est prise d'office si rien d'important n'a été joué ici ; sinon, le joueur choisit. */
  function prendre(w) { if (w.id !== st.id || st.joue > w.joue) SV.Sauve.garder(st, w); S.couper(); SV.Sauve.accepter(w.vu); charger(w); SV.dire(st, 'Dossier retrouvé.'); SV.Sauve.ecrire(st, true); }
  SV.Sauve.oisif = () => Math.round(performance.now() - geste);
  function distante(w, base, oisif) {
    if (cache || ailleurs) return;                                                           // relu au retour ; d'ici là, rien n'est écrit à distance
    const meme = w.id === st.id, propre = !SV.Sauve.sale && vuCharge <= base + 60000;        // propre : rien n'a été fait ici que l'autre copie ignore
    if (oisif !== undefined && meme && w.joue < st.joue + 60) { if (SV.Sauve.oisif() > oisif) arreter('sur un autre appareil'); else SV.Sauve.accepter(w.vu); return; }
    if (meme && !propre && w.joue <= st.joue + 3) { SV.Sauve.accepter(w.vu); return; }
    if (propre || !voulu && st.joue < 90 && st.exercice === 1) { prendre(w); return; }
    let fait = false; const d = document.createElement('div'), qui = o => 'exercice ' + o.exercice + ', acte ' + o.acte + ', ' + SV.durS(o.joue);
    d.innerHTML = '<h2>Deux dossiers pour le même usager</h2><p>Cette partie a aussi été jouée ailleurs. Un seul dossier peut rester ouvert. L’autre sera mis de côté.</p>';
    [['Ouvrir l’autre', w, () => prendre(w)], ['Garder celui-ci', st, () => { if (w.id !== st.id || w.joue > st.joue) SV.Sauve.garder(w, st); SV.Sauve.accepter(w.vu); SV.Sauve.ecrire(st, true); }]].forEach(([t, o, f]) => {
      const b = document.createElement('button'); b.className = 'opt'; b.type = 'button'; b.innerHTML = '<span></span><b></b>'; b.children[0].textContent = t; b.children[1].textContent = qui(o); b.onclick = () => { if (fait) return; fait = true; UI.fermer(); f(); }; d.appendChild(b);
    });
    conflit = true; UI.feuille(d, () => { conflit = false; });
  }

  /* Ce que la mise à jour du jeu attend : une partie écrite, et plus rien écrit ensuite. Une partie qui ne s'écrit pas n'est jamais abandonnée. */
  SV.poser = () => { if (st && !ailleurs) { UI.lacher(); SV.Sauve.ecrire(st, true); if (!SV.Sauve.local) return false; } ailleurs = true; S.dormir(); return true; };
  SV.regarde = () => !!longue();      // une scène qui se regarde sans toucher l'écran : pas de mise à jour à ce moment-là
  function demarrer() {
    for (const i of ['app', 'carte', 'feuille', 'fin']) document.getElementById(i).addEventListener('click', () => { });      // Safari n'agrandit pas ce qui se clique
    UI.init(); tVis = performance.now(); requestAnimationFrame(boucle); const o = SV.Sauve.lireLocal();
    try { if (o) charger(o); else { SV.Sauve.oublier(); installer(nouvelle()); } }
    catch (e) { SV.Sauve.oublier(); try { localStorage.setItem('suivant.rebut', SV.Sauve.texte(o)); } catch (x) { } installer(nouvelle()); SV.dire(st, 'Le dossier précédent est illisible. Il a été mis de côté.', 'alerte'); }
    SV.Sauve.brancher(distante);
    try { const h = g.claude && g.claude.hot; if (h && h.snapshot) h.snapshot(() => { if (st && !ailleurs && !cache) SV.Sauve.ecrire(st, true); return { ok: 1 }; }); } catch (e) { }
  }
  demarrer();
})(globalThis);
