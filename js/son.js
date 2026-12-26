/* SUIVANT — tout le son est synthétisé : sonnette, tampon, murmure de salle, musique d'attente. */
(function (g) {
  'use strict';
  const SV = g.SV, S = SV.Son = { actif: true, musique: true, sil: false };
  let dernier = -1, att = null, murV = -1;
  let ac = null, sortie = null, murG = null, murF = null, musBus = null, bruit = null, seqT = 0, seqOn = false, veil = null;

  /* Mode Silencieux. 'playback' passe outre l'interrupteur et met en pause la musique des autres apps ; 'ambient' le respecte.
     Le réglage n'est écouté que pour la page elle-même, pas pour une page dans une autre. */
  try { S.silencieux = !!g.navigator.audioSession && g.top === g.self; } catch (e) { S.silencieux = false; }
  S.session = function () { if (S.silencieux) try { const t = S.actif && S.sil ? 'playback' : 'ambient', a = g.navigator.audioSession; if (a.type !== t) a.type = t; } catch (e) { } };
  /* Un contexte déjà ouvert garde l'ancienne règle : on le ferme et on en ouvre un neuf, à la même note. */
  S.malgre = function (oui) {
    if (S.sil === !!oui) return; S.sil = !!oui; if (!ac) { S.session(); return; }
    pos = S.pos(); try { ac.close().catch(() => { }); } catch (e) { }
    ac = sortie = murG = murF = musBus = bruit = null; S._pre = S._nap = null; napV = 0.5; seqT = 0; hist = []; dernier = tv = -1; S.session(); S.reveiller();
  };
  S.reveiller = function () {
    if (!S.actif) return;
    try {
      if (!ac) {
        const A = g.AudioContext || g.webkitAudioContext; if (!A) return; S.session();
        ac = new A(); sortie = ac.createGain(); sortie.gain.value = 0.9; sortie.connect(ac.destination);
        const n = ac.sampleRate * 11; bruit = ac.createBuffer(1, n, ac.sampleRate); const d = bruit.getChannelData(0); let b = 0;
        for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = b * 3.5; }
        const nk = ac.sampleRate >> 1; for (let i = 0; i < nk; i++) { const x = i / nk; d[i] = d[i] * Math.sqrt(x) + d[n - nk + i] * Math.sqrt(1 - x); }      // raccord de la boucle
        /* murmure */
        const src = ac.createBufferSource(); src.buffer = bruit; src.loop = true; src.loopEnd = 10.5; murF = ac.createBiquadFilter(); murF.type = 'bandpass'; murF.frequency.value = 520; murF.Q.value = 0.8;
        murG = ac.createGain(); murG.gain.value = 0; src.connect(murF); murF.connect(murG); murG.connect(sortie); src.start();
        const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.37; lg.gain.value = 140; lfo.connect(lg); lg.connect(murF.frequency); lfo.start();
        /* musique : un haut-parleur de téléphone */
        const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), ws = ac.createWaveShaper(), cu = new Float32Array(257);
        hp.type = 'highpass'; hp.frequency.value = 420; lp.type = 'lowpass'; lp.frequency.value = 2600; for (let i = 0; i < 257; i++) cu[i] = Math.tanh((i / 128 - 1) * 2.4); ws.curve = cu;
        musBus = ac.createGain(); musBus.gain.value = 0; const pre = ac.createGain(); pre.gain.value = 1; S._pre = pre; pre.connect(ws); ws.connect(hp); hp.connect(lp); lp.connect(musBus); musBus.connect(sortie);
        S._nap = ac.createGain(); S._nap.gain.value = 0.5; S._nap.connect(sortie);
        const m0 = mode, v0 = vide; mode = null; murV = -1; S.jouer(m0, null, v0);        // ce qui a été demandé avant le premier toucher
      }
      if (ac.state !== 'running' && ac.resume) ac.resume().then(() => { const q = att; att = null; if (q && Date.now() - q[1] < 600) S.sonnette(q[0]); }).catch(() => { });
    } catch (e) { ac = null; }
  };
  S.dormir = () => { try { if (ac && ac.state !== 'suspended' && ac.state !== 'closed') ac.suspend().catch(() => { }); } catch (e) { } };
  S.regler = function (son) { S.actif = son; S.session(); if (!son) { S.dormir(); } else S.reveiller(); };
  const ok = () => S.actif && ac && ac.state === 'running';

  function note(f, t, d, v, type, dest, att) {
    const o = ac.createOscillator(), a = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f;
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + (att || 0.008)); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a); a.connect(dest || sortie); o.start(t); o.stop(t + d + 0.05); return o;
  }
  /* Note tenue : la musique d'attente chante au lieu de goutter. */
  function tenue(f, t, d, v, type, dest) {
    const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f;
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(v, t + 0.012); a.gain.exponentialRampToValueAtTime(v * 0.45, t + Math.max(0.03, d - 0.05)); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a); a.connect(dest); o.start(t); o.stop(t + d + 0.02);
  }
  function souffle(t, d, v, f, q, type) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = bruit; s.loop = true; b.type = type || 'bandpass'; b.frequency.value = f; b.Q.value = q || 1;
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(a); a.connect(sortie); s.start(t, Math.random()); s.stop(t + d + 0.02);
  }
  /* rep : le bouton est tenu, les numéros s'enchaînent ; une note sur deux suffit. */
  S.sonnette = function (fort, rep) {
    if (!ok()) { if (S.actif) att = [fort, Date.now()]; return; } const t = ac.currentTime; if (t - dernier < 0.09) return; dernier = t; const v = fort ? 0.16 : 0.075;
    if (rep) { note(rep % 2 ? 880 : 660, t, 0.16, 0.035); return; }
    note(880, t, 0.5, v); note(1760, t, 0.18, v * 0.25); note(660, t + 0.13, 0.7, v); note(1320, t + 0.13, 0.22, v * 0.22);
  };
  S.tampon = function () { if (!ok()) return; const t = ac.currentTime; const o = note(120, t, 0.12, 0.5, 'sine', null, 0.002); o.frequency.exponentialRampToValueAtTime(52, t + 0.09); souffle(t, 0.05, 0.5, 900, 0.7); souffle(t + 0.01, 0.1, 0.18, 260, 0.8); };
  S.clic = function () { if (!ok()) return; const t = ac.currentTime; souffle(t, 0.03, 1.1, 2300, 1.2); };
  S.frappe = function () { if (!ok()) return; const t = ac.currentTime; [0, 0.19, 0.38].forEach(d => { const o = note(150, t + d, 0.11, 0.55, 'sine', null, 0.002); o.frequency.exponentialRampToValueAtTime(80, t + d + 0.08); souffle(t + d, 0.05, 0.3, 420, 1); }); };
  S.porte = function (ouvre) { if (!ok()) return; const t = ac.currentTime; souffle(t, ouvre ? 0.45 : 0.2, 0.7, ouvre ? 520 : 380, 1.2); };
  S.goutte = function () { if (!ok()) return; const t = ac.currentTime, o = note(1500, t, 0.09, 0.12, 'sine', null, 0.002); o.frequency.exponentialRampToValueAtTime(620, t + 0.06); };
  const GAM = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 29, 31, 34, 36]; let rang = 0, tv = 0;
  S.vague = function (n) { if (!ok()) return; const t = ac.currentTime; if (t - tv > 0.3) rang = 0; tv = t; const f = 294 * Math.pow(2, GAM[Math.min(GAM.length - 1, rang)] / 12); rang++; note(f, t, 0.32, Math.min(0.13, 0.04 + 0.012 * n), 'triangle'); };
  S.palier = function () { if (!ok()) return; const t = ac.currentTime;[392, 494, 587, 784].forEach((f, i) => note(f, t + i * 0.09, 1.1, 0.07, 'triangle')); };
  S.zero = function () { if (!ok()) return; const t = ac.currentTime; note(220, t, 3.4, 0.12, 'sine', null, 0.4); note(330, t + 0.2, 3.2, 0.06, 'sine', null, 0.5); };
  S.appel = function () { if (!ok()) return; const t = ac.currentTime, o = note(660, t, 5, 0.08, 'sine', null, 0.02); o.frequency.exponentialRampToValueAtTime(110, t + 5); };
  S.grave = function (v) { if (!ok()) return; const t = ac.currentTime, o = note(74, t, 4.5, v || 0.3, 'sine', null, 0.25); o.frequency.exponentialRampToValueAtTime(37, t + 4.4); [[296, 0.5], [444, 0.3]].forEach(([f, k], i) => note(f, t + i * 0.05, 3.2, (v || 0.3) * k, 'triangle', null, 0.2)); };   // harmoniques : le haut-parleur d'un téléphone ne descend pas à 74 Hz
  S.papier = function () { if (!ok()) return; const t = ac.currentTime; for (let i = 0; i < 7; i++) souffle(t + i * 0.075, 0.05, 0.2, 3000 - i * 90, 1.4); };

  /* Murmure de salle : v de 0 à 1 */
  S.murmure = function (v) { if (!ac || !murG) return; v = Math.round(v * 40) / 40; if (v === murV) return; murV = v; murG.gain.setTargetAtTime(v * 0.42, ac.currentTime, v === 0 ? 0.02 : 0.8); };

  /* Le Printemps (Vivaldi, 1725), hauteur en demi-tons depuis mi4, durée en croches. */
  const A = [[0, 1], [4, 1], [4, 1], [4, 1], [2, .5], [0, .5], [7, 3], [7, .5], [5, .5], [4, 1], [4, 1], [4, 1], [2, .5], [0, .5], [7, 3], [7, .5], [5, .5], [4, 1], [5, .5], [7, .5], [5, 1], [4, 1], [2, 2], [null, 1]];
  const B = [[0, 1], [7, 1], [5, .5], [4, .5], [5, 1], [7, 1], [9, 1], [7, 2], [0, 1], [7, 1], [5, .5], [4, .5], [5, 1], [7, 1], [9, 1], [7, 2], [0, 1], [9, 1], [7, 1], [5, 1], [4, 1], [2, .5], [0, .5], [2, 2], [0, 1], [0, 3], [null, 4]];
  const M = S.M = A.concat(A.map(n => [n[0], n[1], 0.45]), B);
  /* mode : null | 'attente' | 'service' | 'lent' | 'reprise' ; pos : reprise après coupure */
  let mode = null, pos = 0, vide = 0, fin = null, tours = 0, hist = [];
  /* la note réellement entendue, et non la prochaine à programmer */
  S.pos = () => { const t = ac ? ac.currentTime : 0, q = hist.find(x => x[0] >= t); return q ? q[1] : pos; };
  S.jouer = function (m, p, v) { vide = v || 0; if (m === mode) return; mode = m; tours = 0; hist = []; if (p !== undefined && p !== null) pos = p % M.length; seqT = 0; if (ac && musBus) { musBus.gain.cancelScheduledValues(ac.currentTime); musBus.gain.setTargetAtTime(m ? (m === 'reprise' ? 0.11 : 0.05) : 0, ac.currentTime, m ? 0.4 : 0.004); } };
  S.couper = function () { mode = null; fin = null; if (ac && musBus) { musBus.gain.cancelScheduledValues(ac.currentTime); musBus.gain.setValueAtTime(0, ac.currentTime); } murV = -1; if (murG) { murG.gain.cancelScheduledValues(ac.currentTime); murG.gain.setValueAtTime(0, ac.currentTime); murV = 0; } nappe(0); return pos; };
  /* la nappe de l'acte IV a de longues notes : elle se coupe par son propre volume */
  let napV = 0.5; const nappe = v => { if (S._nap && v !== napV) { napV = v; S._nap.gain.setTargetAtTime(v, ac.currentTime, 0.1); } };
  S.surFin = f => { fin = f; };
  S.battre = function () {                              // appelé plusieurs fois par seconde
    if (!mode) { seqT = 0; return; } if (!ok()) return;      // contexte endormi : son temps se fige, la suite reste juste
    const t = ac.currentTime, lent = mode === 'lent'; if (lent) nappe(S.musique ? 0.5 : 0); if (!S.musique && mode !== 'reprise') { seqT = 0; return; }
    if (seqT < t - 0.5) seqT = t + 0.06;
    const croche = lent ? 5.2 : mode === 'service' ? 0.303 : 0.275, ton = lent ? 329.6 : 659.3 * (mode === 'service' ? 0.944 : 1);
    let garde = 0;
    while (seqT < t + (lent ? 1 : 0.5) && garde++ < 40) {
      const n = M[pos], d = n[1] * croche;
      if (n[0] !== null && !(vide > 0 && ((pos * 7919) % 100) / 100 < vide)) {
        const f = ton * Math.pow(2, n[0] / 12), v = n[2] || 1;
        if (lent) { note(f, seqT, d * 1.7 + 2, 0.09 * v, 'triangle', S._nap, d * 0.5); note(f / 2, seqT, d * 1.7 + 2, 0.06 * v, 'triangle', S._nap, d * 0.6); }
        else { tenue(f, seqT, d * 0.94, 0.5 * v, 'triangle', S._pre); tenue(f * 1.004, seqT, d * 0.9, 0.18 * v, 'square', S._pre); if (n[1] >= 1) note(ton / 2, seqT, 0.16, 0.24 * v, 'triangle', S._pre, 0.006); }
      }
      hist.push([seqT, pos]); if (hist.length > 12) hist.shift();
      seqT += d; pos++;
      if (pos >= M.length) {
        pos = 0; tours++;
        if (mode === 'reprise' && fin) { const f = fin; fin = null; mode = null; f(); return; }
        if ((mode === 'attente' || mode === 'service') && !S.continu) { seqT += Math.min(16, 4 * tours); if (tours === 3) musBus.gain.setTargetAtTime(0.032, t, 4); }      // elle respire, puis s'efface un peu
      }
    }
  };
})(globalThis);
