/* SUIVANT — interface. Lit l'état, n'y écrit qu'en passant par les actions du moteur. */
(function (g) {
  'use strict';
  const SV = g.SV, UI = SV.UI = {}, $ = i => document.getElementById(i), NB = '\u202f';
  const D = SV.Doigts, A1 = SV.A1, A2 = SV.A2, INV = SV.INV, A3 = SV.A3, A4 = SV.A4, A5 = SV.A5, C = SV.clamp;
  let st = null, E = {}, avant = 0, coup = 0;                 // instants des deux derniers touchers : une réponse demande un geste isolé
  UI.lier = s => { st = s; SV.Doigts.vibration(s.reg.vib); };

  /* ---------- petits outils ---------- */
  /* La police n'a pas tous les exposants : on les écrit en <sup>. */
  const EX = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 }, REX = /[⁰¹²³⁴-⁹⁻]+/;
  const typo = s => String(s).replace(/ ([:»%])/g, '\u00a0$1').replace(/ ([;?!])/g, NB + '$1').replace(/« /g, '«\u00a0').replace(/([−+×]) (?=\d)/g, '$1' + NB).replace(/(\d) (min|h|s|j|ans|mois|jours|m|kg|K|usagers|articles|arrivées?|admises|services|secondes?|galaxies|milliards|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)(?![\wéèà])/g, '$1\u00a0$2').replace(/(\d) (?=\d)/g, '$1' + NB).replace(/(^|[ \u00a0(])(de|[àÀ]|sur|par|le|en) (?=\d)/g, '$1$2\u00a0').replace(/(\d) (à|sur) ?(?=[\u00a0\d])/g, '$1\u00a0$2').replace(/: (?!\d+\u00a0sur)(?=\d)/g, ':\u00a0').replace(/([a-zà-ÿ]) (?=[−+×][\u202f\d])/g, '$1\u00a0').replace(/([Tt]emps) (?=mort|gagné)/g, '$1\u00a0').replace(/([.?!] )(Il|Elle|On|Un|Une|Le|La|Les|Ce|Des) /g, '$1$2\u00a0').replace(/\b(M\.|Mme|An|Article) /g, '$1\u00a0');
  /* Le texte d'un bouton vit dans son propre élément : le récrire ne retire pas ce que le doigt touche. */
  const dans = b => { if (b.tagName !== 'BUTTON') return b; if (!b._ct) { const c = b._ct = document.createElement('span'); c.className = 'ct'; for (const n of [...b.childNodes]) if (n !== b._voile) c.append(n); b.prepend(c); } return b._ct; };
  const html = (b, h) => { if (b._h !== h) { b._h = h; dans(b).innerHTML = sup(h); } };
  const pose = (e, s) => { e = dans(e); s = typo(s); if (!REX.test(s)) { e.textContent = s; return; } e.textContent = ''; let r = s, m; while ((m = REX.exec(r))) { e.append(r.slice(0, m.index)); const p = document.createElement('sup'); pose(p, m[0].split('').map(c => EX[c]).join('')); e.append(p); r = r.slice(m.index + m[0].length); } e.append(r); };
  const sup = h => typo(h).replace(/[⁰¹²³⁴-⁹⁻]+/g, m => '<sup>' + m.split('').map(c => EX[c]).join('') + '</sup>');
  const txt = (e, s) => { if (e && e._t !== s) { e._t = s; pose(e, s); } };
  const cls = (e, c, v) => { if (e && e['_c' + c] !== v) { e['_c' + c] = v; e.classList.toggle(c, v); } };
  const vis = (e, v) => { if (e && e._v !== v) { e._v = v; e.hidden = !v; } };
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; if (t === 'button') e.type = 'button'; return e; };
  const vib = () => { if (!st.reg.vib) return; try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { } };      // Android ; sur iPhone, la vibration vient du voile (doigts.js)
  let motT = 0; const mot = (s, d) => { pose(E.mot, s); E.mot.hidden = false; motT = d || 2.2; }; UI.mot = mot;
  const MAIN = 'Maintenir pour tamponner', MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const jj = d => d.getDate() === 1 ? '1er' : d.getDate(), pl = (x, s) => s + (Math.abs(x) < 2 ? '' : 's');

  /* Maintien : le tampon tombe après 0,36 s. */
  function maintien(e, peut, fait, non) {
    let t = 0, x0 = 0, y0 = 0; e._doigts = 1;
    const fin = () => { if (t) { clearTimeout(t); t = 0; } e.classList.remove('tenu'); };
    e.addEventListener('pointerdown', v => { e._fait = 0; if (v.button) return; if (!peut()) { return; } x0 = v.clientX; y0 = v.clientY; e.classList.add('tenu'); SV.Son.clic(); clearTimeout(t); t = setTimeout(() => { t = 0; e.classList.remove('tenu'); if (peut()) { motT = 0; E.mot.hidden = true; fait(); e._fait = 1; } }, 370); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, fin);
    e.addEventListener('pointermove', v => { if (t && Math.hypot(v.clientX - x0, v.clientY - y0) > 14) fin(); });      // le doigt s'en va : il renonce
    e.addEventListener('click', v => { if (e._fait) { e._fait = 0; return; } if (v.detail === 0 || v.target.tagName === 'INPUT') {      // clavier, lecteur d'écran
      if (peut()) fait(); return; } if (peut()) mot(MAIN); else if (non && !st.modal) non(); });
    e.addEventListener('contextmenu', v => v.preventDefault());
  }
  /* Ce qui manque pour payer. */
  const manque = (T, Ec) => mot('Il manque ' + (T > st.T ? SV.dur(T - st.T, 2) + ' de temps gagné' : SV.dur(Ec - st.E, 2) + ' de temps mort'), 2.6);

  /* ---------- journal ---------- */
  function ligne(l) {
    const p = el('p', (l.c || '') + (l.x.length > 105 ? ' longue' : '') + ' neuf'); pose(p, l.x); E.log.prepend(p);      // la plus récente d'abord ; celles qui ne tiennent pas entières passent dans une colonne cachée (style.css)
    while (E.log.children.length > 7) E.log.lastChild.remove();
  }
  /* Les lignes tombées ensemble passent l'une après l'autre : la première chassait la seconde avant d'être lue. */
  let fileL = [], tL = 0; const recevoir = l => { if (st.scene === 'rouleau') ligne(l); else fileL.push(l); };
  UI.journal = function () { fileL = []; E.log.textContent = ''; st.journal.slice(-6).forEach(ligne); };

  /* ---------- tête ---------- */
  const heure = t => { const m = 480 + Math.floor(t / A1.JOUR * 540); return Math.floor(m / 60) + NB + 'h' + NB + String(m % 60).padStart(2, '0'); };
  const parS = m => '+' + SV.dur(m, 1) + '/s';
  function tete() {
    const s = st, c = { l: 'Attente', r: '', v: '', s: '', f: null, T: false, E: false, long: false };
    if (s.acte === 1) {
      const a = s.a1, voc = SV.a(s, 'mot');
      if (a.phase === 'rouleau' || a.phase === 'absente') { c.v = SV.dur(a.phase === 'absente' && a.tAbs < 6 ? Math.max(1, a.W) : a.W); c.r = a.n ? a.n + ' sur 37' : ''; c.T = !!s.drap.ref; }
      else {
        const nuit = a.nuit > 0, deux = SV.a(s, 'ticket') && !SV.a(s, 'tableau');
        c.l = voc ? 'Accueil' : deux ? 'Attente mesurée' : 'Attente'; c.v = nuit ? '—' : SV.dur(a.Wm);
        c.r = SV.a(s, 'continue') ? 'Jour ' + a.jour + ', ouvert' : 'Jour ' + a.jour + (nuit ? ', fermé' : ', ' + heure(a.tj));
        c.s = (deux ? 'réelle <b>' + (nuit ? '—' : SV.dur(a.Wr)) + '</b><br>' : '') + 'référence ' + A1.pal(s).ref + NB + 'min';
        c.T = true; c.E = !!s.drap.d_mort;
        if (SV.a(s, 'unique')) c.f = [['Durée', SV.dec(A1.S(s) / a.gM) + NB + 'min', 'D'], ['×', 'Variabilité', SV.dec(a.V), 'V'], ['÷', 'Marge', SV.dec(1 - a.rho), 'M']];
      }
    } else if (s.acte === 2 && s.a2.phase === 'reseau') {
      const a = s.a2; c.l = 'Attente moyenne'; c.v = SV.dur(a.W * 1440); c.s = A2.EXT[a.lv].nom + '<br>' + SV.qte(A2.EXT[a.lv].pop) + ' hab.'; c.T = c.E = true;
      c.f = [['Variabilité', SV.dec(a.V), 'V2']].concat(a.aMax ? [['', 'Erreurs', a.f ? SV.pct(a.f.eps) : '0' + NB + '%', 'ER']] : [], SV.a(s, 'renvoi') ? [['', 'Non-recours', SV.pct(a.NR), 'NR']] : []);
    } else if (s.acte === 2) {
      const v = s.inv; if (v.fin >= 2) { const f = v.fin === 3 && v.tf > 11; c.l = f ? 'Attente' : 'Usagers'; c.v = f ? '0' + NB + 'min' : v.fin === 2 ? SV.ent(8104332018) : '1'; }
      else { c.l = 'Attente moyenne par usager'; const w = INV.W(v), n = INV.S(v) / 8.104; c.v = SV.dur(w); c.s = 'Un usager attend<br><b>' + SV.dec(n, 1) + '</b> ' + pl(n, 'chose') + ' à la fois'; c.T = c.E = true; if (!s.drap.f_weekend) c.r = 'Jour ' + (2814 + Math.floor(v.t / 60)); }
    } else if (s.acte === 3) {
      const a = s.a3;
      if (a.phase === 'rouleau') { c.v = '0' + NB + 'min'; c.E = a.t > 14; c.r = a.n ? 'Rouleau C' : ''; }
      else { const S = A3.STRATES[a.s]; c.l = a.fin ? 'Attente' : S.nom + ', ' + S.ap + ' à'; c.v = a.fin ? '0' + NB + 'min' : Math.floor(C(a.pr / S.but, 0, 1) * 100) + NB + '%'; c.s = a.fin ? '' : 'par attente<br><b>' + SV.dur(S.D * 525600, 2) + '</b>'; c.T = c.E = !a.fin; }
    } else if (s.acte === 4) {
      const a = s.a4;
      if (a.phase === 'appels') {
        const d = SV.TXT.D[a.i]; c.l = a.env ? 'Arrivée de l’appel dans' : 'Distance'; c.long = true;
        c.v = a.env ? SV.dur(Math.max(0, d.d - Math.max(A4.ecoule(a), a.reel / 31557600)) * 525600) : d && a.ts <= 0 ? SV.dur(d.d * 525600, 2) + ' de lumière' : a.ts > 0 ? '…' : 'Au-delà';
        if (a.env && a.i === 0 && a.p < 0.35) { const q = Math.max(0, 499 - Math.max(a.reel, A4.ecoule(a) * 31557600)); c.v = Math.floor(q / 60) + NB + 'min ' + String(Math.floor(q % 60)).padStart(2, '0') + NB + 's'; }
        c.r = a.Y > 1 ? 'An ' + SV.ent(a.Y) : '';
      } else if (a.phase === 'reste') { c.l = 'Distance'; c.v = 'Au-delà'; c.long = true; }
      else { c.l = 'Âge de l’univers'; c.v = a.phase === 'fin' ? SV.exp(100) + ' ans' : '10'; c.exp = a.phase === 'agenda' ? a.e : 0; c.r = 'Rendez-vous : ' + a.ok; }
    } else if (s.acte === 5) {
      const a = s.a5; if (a.phase === 'noir' || a.phase === 'ligne' || a.ferme.panneau || a.phase === 'retablie' && a.t < 0.8) c.l = '';
      else { c.l = 'Attente mesurée : 0' + NB + 'min'; c.v = SV.exp(100) + ' ans'; c.s = 'Attente réelle. Usagers : <b>1</b>. Ticket : <b>' + (A5.fond(s) === 'la' ? 'A-037' : 'aucun') + '</b>'; c.long = true; c.r = ''; }
    } else if (s.acte === 6) { c.v = s.a6.t > 22 ? '9' + NB + 'min' : '—'; }
    if (s.fini) { c.T = c.E = false; }
    if (s.fini === '0') { c.l = 'Attente'; c.v = '9' + NB + 'min'; c.r = c.s = ''; c.f = null; }
    return c;
  }
  function majTete() {
    const c = tete();
    txt(E.hl, c.l); txt(E.hr, c.r); vis(E.hv, !!c.v);
    if (c.exp) { const e = c.exp, s = '10<sup>' + SV.dec(e, 1) + '</sup> ans'; if (E.hv._h !== s) { E.hv._h = s; E.hv._t = null; dans(E.hv).innerHTML = s; } } else { E.hv._h = null; txt(E.hv, c.v); }
    cls(E.hv, 'long', !!c.long || c.v.length > 15);
    if (E.hs._h !== c.s) { E.hs._h = c.s; E.hs.innerHTML = sup(c.s); }
    vis(E.hf, !!c.f);
    if (c.f) {
      const k = c.f.map(x => x[x.length - 1]).join();
      if (E.hf._k !== k) { E.hf._k = k; E.hf.textContent = ''; E.hf._b = c.f.map(x => { const [op, n, , i] = x.length === 4 ? x : ['', x[0], x[1], x[2]]; if (op) E.hf.append(op); const b = el('button', '', n + ' <b></b>'); b.dataset.info = i; E.hf.appendChild(b); return b.lastChild; }); }
      c.f.forEach((x, i) => txt(E.hf._b[i], x[x.length - 2]));
    }
    if (st.acte === 1 && st.a1.phase !== 'fin') SV.Scene.numero(num());
    const d = SV.debits(st);
    vis(E.cpt, c.T || c.E); vis(E.cT, c.T); vis(E.cE, c.E);
    if (c.T) { txt(E.cTb, SV.dur(st.T, 2)); txt(E.cTe, st.acte === 1 && (st.a1.phase !== 'ouvert' || st.a1.nuit > 0) ? '' : parS(d.T)); }
    if (c.E) { txt(E.cEb, SV.dur(st.E, 2)); txt(E.cEe, st.acte === 1 && st.a1.nuit > 0 ? '' : parS(d.E)); }
    vis(E.menu, st.recus > 0 || st.acte > 1 || st.exercice > 1); vis(E.rep0, st.acte === 1 && st.exercice === 1 && st.a1.phase === 'rouleau' && !st.a1.n);
  }

  /* ---------- notes de service ---------- */
  const notes = new Map();
  function coutHtml(n) {
    const c = SV.cout(st, n), h = [];
    if (c.T) h.push('<span class="' + (st.T < c.T ? 'manque' : '') + '">' + SV.dur(c.T, 2) + ' de temps gagné</span>');
    if (c.E) h.push('<span class="' + (st.E < c.E ? 'manque' : '') + '">' + SV.dur(c.E, 2) + ' de temps mort</span>');
    if (n.conv && st.acte === 1) { const r = A1.pal(st).ref / 2, a = st.a1; const ok = n.ok(st), sous = a.Wm <= r; h.push('<span class="' + (ok || sous ? '' : 'manque') + '">Attente mesurée : ' + (a.nuit > 0 ? '—' : !sous && Math.round(a.Wm) <= r ? SV.dec(Math.ceil(a.Wm * 10) / 10, 1) + NB + 'min' : SV.dur(a.Wm)) + ', il faut ' + String(r).replace('.', ',') + NB + 'min ou moins</span><span class="' + (ok ? '' : 'manque') + '">' + (ok ? 'Tenue 30' + NB + 's sur 30' : 'Tenue ' + Math.floor(a.conv) + NB + 's sur 30') + '</span>'); }
    if (n.ok && !n.ok(st) && n.non) h.push('<span class="manque">' + n.non + '</span>');
    else if (!SV.peut(st, n) && !(n.ok && !n.ok(st) && st.T >= c.T && st.E >= c.E)) {
      let d = SV.delai(st, n); if (d < 2592000) { if (SV.a(st, 'estimee')) d /= 2; h.push('<span class="est">attente estimée : ' + SV.durS(Math.max(1, d)) + '</span>'); }
    }
    return h.join('');
  }
  function majNotes(par) {
    const L = SV.visibles(st).filter(n => !(st.acte === 1 && st.a1.phase !== 'ouvert')); const vus = new Set();
    for (const n of L) {
      vus.add(n.id); let e = notes.get(n.id);
      if (!e) {
        e = el('button', 'note entre' + (n.conv ? ' conv' : ''), '<i></i><h3></h3><p></p><div class="px"></div>'); pose(e.children[1], n.n); pose(e.children[2], n.d + (SV.TXT.EFF[n.id] ? ' ' + SV.TXT.EFF[n.id] + '.' : '')); e.dataset.note = n.id;
        maintien(e, () => SV.NOTE[n.id] && (!SV.a(st, n.id) || n.rep) && SV.peut(st, n) && !st.modal, () => { if (SV.acheter(st, n.id)) tamponner(e, n); }, () => { const c = SV.cout(st, n); if (c.T > st.T || c.E > st.E) manque(c.T, c.E); else if (n.conv && st.acte === 1) mot('La mesure doit encore tenir ' + Math.ceil(30 - st.a1.conv) + NB + 's'); });
        notes.set(n.id, e); par.appendChild(e);
      }
      if (e.parentElement !== par) par.appendChild(e);
      cls(e, 'pret', SV.peut(st, n)); avance(e, n); const h = coutHtml(n); if (e._h !== h) { e._h = h; e.children[3].innerHTML = sup(h); }
    }
    for (const [id, e] of notes) if (!vus.has(id)) { notes.delete(id); if (!e.classList.contains('vu')) e.remove(); }
  }
  /* Un trait au bas de la note : la part du prix déjà réunie. */
  function avance(e, n) { const c = SV.cout(st, n), x = Math.min(1, c.T ? st.T / c.T : 1, c.E ? st.E / c.E : 1, n.conv && st.acte === 1 ? st.a1.conv / 30 : 1), p = Math.floor(x * 50) * 2; if (e._av !== p) { e._av = p; e.style.setProperty('--av', p + '%'); } }
  const jourRéel = () => { const d = new Date(); return jj(d) + ' ' + ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][d.getMonth()] + ' ' + d.getFullYear(); };
  function tamponner(e, n) {
    SV.Son.tampon(); vib();
    E.app.classList.remove('secoue'); void E.app.offsetWidth; E.app.classList.add('secoue');
    if (n && n.rep) { const s = el('span', 'tampon', 'Vu'); e.appendChild(s); setTimeout(() => s.remove(), 420); return; }
    const s = el('span', 'tampon', 'Accordé<small>' + jourRéel() + '</small>'); e.appendChild(s); e.classList.add('vu'); notes.delete(n.id); setTimeout(() => e.remove(), 760);
  }

  /* ---------- panneau ---------- */
  const blocs = {};
  function bloc(id, quand, faire, maj) {
    let b = blocs[id];
    if (!quand) { if (b) { b.remove(); delete blocs[id]; } return; }
    if (!b) { b = blocs[id] = faire(); b._id = id; E.pan.appendChild(b); }
    if (maj) maj(b); return b;
  }
  UI.vider = function () { for (const k in blocs) { blocs[k].remove(); delete blocs[k]; } notes.clear(); E.pan.textContent = ''; E.sur.textContent = ''; E.basx.textContent = ''; nds = []; invs = []; porte = null; bnd = null; sel = -1; };
  const ordre = ids => { let i = 0; for (const id of ids) { const b = blocs[id]; if (b) { if (E.pan.children[i] !== b) E.pan.insertBefore(b, E.pan.children[i] || null); i++; } } };

  function levier(titre, sous, get, set) {
    const b = el('div', 'ligne', '<div><h3></h3><p></p></div><div class="pas"><button aria-label="Moins">−</button><output></output><button aria-label="Plus">+</button></div>');
    const o = b.querySelector('output'), [m, p] = b.querySelectorAll('.pas button'); txt(b.querySelector('h3'), titre);
    const pas = (b, d) => D.toucher(b, () => { const [v, x, n] = get(); if (d < 0 ? v <= (n || 0) : v >= x) return false; set(v + d); SV.Son.clic(); vib(); maj1(); }, true); pas(m, -1); pas(p, 1);
    const maj1 = () => { const [v, x, n] = get(); txt(o, String(v)); cls(m, 'bout', v <= (n || 0)); cls(p, 'bout', v >= x); txt(b.querySelector('p'), sous()); }; b.maj = maj1; return b;
  }
  function panneau1() {
    const a = st.a1, ouv = a.phase === 'ouvert'; taille(a.phase === 'rouleau' || a.phase === 'absente' ? '' : a.p > 0 || a.kMax > 0 ? 'petite' : '');
    bloc('equipe', ouv && (a.c > 0 || st.T > 150 || a.t > 34), () => {
      const b = el('div', 'bloc', '<div class="ligne"><div><h3></h3><p></p></div><button class="pt" id="g1"></button></div><div class="lots" role="group" aria-label="Guichets par achat" hidden></div>');
      D.toucher(b.querySelector('#g1'), suite => { if (st.modal) return false; const n = lotG(); if (A1.embaucher(st, n)) { SV.Son.clic(); vib(); UI.maj(true); return true; } if (!suite) manque(A1.coutG(st, n)); return false; }, true);
      for (const l of LOTS) { const c = el('button', '', l === 'max' ? 'Max' : '×' + NB + l); c._l = l; D.toucher(c, () => { st.reg.lot = l; SV.Son.clic(); vib(); UI.maj(true); }); b.lastChild.append(c); }
      return b;
    }, b => {
      const n = lotG(), c = A1.coutG(st, n); txt(b.querySelector('h3'), a.c < 2 ? (a.c ? '1 guichet' : 'Aucun guichet') : SV.ent(a.c) + ' guichets');
      const cap = a.c / A1.S(st), lam = A1.lam(st) * (a.ctrl ? A1.FOULE : 1);
      txt(b.querySelector('p'), a.c ? (a.c < 2 ? 'Reçoit ' : 'Reçoivent ') + SV.dec(cap) + ' ' + pl(cap, 'usager') + '/s pour ' + SV.dec(lam) + ' ' + pl(lam, 'arrivée') + (cap < lam ? '. La file s’allonge.' : cap > 2 * lam ? '. Ils ont du temps.' : '') : 'Un agent reçoit seul, sans le bouton');
      const g1 = b.querySelector('#g1'); html(g1, (n > 1 ? '+ ' + SV.ent(n) : 'Ouvrir') + '<small>' + SV.dur(c, 2) + '</small>'); cls(g1, 'non', st.T < c);
      vis(b.lastChild, parLots()); for (const x of b.lastChild.children) { const oui = x._l === (st.reg.lot || 1); cls(x, 'sel', oui); if (x._oui !== oui) { x._oui = oui; x.setAttribute('aria-pressed', oui); } }
    });
    bloc('leviers', ouv && (a.kMax > 0 || a.qMax > 0), () => {
      const b = el('div', 'bloc');
      b.l1 = levier('Pièces exigées', () => (a_().k ? 'Arrivées ' + SV.fois(1 / (1 - Math.min(0.85, a_().miss * a_().k))) : 'Aucune pièce. L’usager\u00a0est\u00a0cru.') + (SV.a(st, 'ticket') ? (a_().k ? '. ' : ' ') + 'Réclamations : ' + Math.round(C(a_().R, 0, 1) * 100) + ' sur 100' + (a_().ctrlFaits ? ' avant contrôle' : '') + (a_().k ? ', + ' + Math.round(20 * a_().k / (1 + 2.2 * (1 - a_().d * (1 - 0.13 * a_().q)) + 1.5 * C((a_().Wr - A1.pal(st).ref) / A1.pal(st).ref, 0, 2))) + ' % plus vite' : '') : ''), () => [a_().k, a_().kMax], v => { a_().k = C(v, 0, a_().kMax); }); b.appendChild(b.l1); return b;
    }, b => {
      vis(b.l1, a.kMax > 0); b.l1.maj();
      if (a.qMax > 0 && !b.l2) {
        b.l2 = levier('Dossiers simples d’abord', () => a_().q ? 'Attente mesurée − ' + 13 * a_().q + NB + '%. Oubliés : ' + SV.ent(a_().O) : 'Chacun son tour' + (a_().O > 1 ? '. Oubliés : ' + SV.ent(a_().O) : ''), () => [a_().q, a_().qMax], v => { a_().q = C(v, 0, a_().qMax); }); b.appendChild(b.l2);
        b.l3 = el('div', 'ligne', '<div><h3>Dossiers oubliés</h3><p></p></div><button class="pt clair">Classer<small>sans suite</small></button>'); D.toucher(b.l3.querySelector('button'), () => { if (!A1.classer(st)) return false; SV.Son.tampon(); vib(); UI.maj(true); }); b.appendChild(b.l3);
      }
      if (b.l2) { b.l2.maj(); vis(b.l3, SV.a(st, 'sanssuite') && a.O >= 1); txt(b.l3.querySelector('p'), SV.ent(a.O) + ', soit ' + SV.dur(a.O * A1.pal(st).ref * 1.5 * st.gT, 1) + ' à gagner'); }
    });
    bloc('notes', ouv, () => { const d = el('div'); d.style.cssText = 'display:flex;flex-direction:column;gap:9px'; return d; }, b => majNotes(b));
    ordre(['equipe', 'leviers', 'notes']);
    majPorte();
  }
  const a_ = () => st.a1 || A1.neuf();
  /* Achat par lots : proposé quand un par un devient long. */
  const LOTS = [1, 10, 100, 'max'], parLots = () => a_().c >= 8 || a_().p > 0;
  const lotG = () => { const l = parLots() ? st.reg.lot || 1 : 1; return l === 'max' ? Math.max(1, A1.maxG(st)) : l; };
  let tl = ''; function taille(t) { if (t === tl) return; tl = t; document.body.dataset.taille = t; SV.Scene.mesurer(); setTimeout(SV.Scene.mesurer, 420); }
  let porte = null;
  function majPorte() {
    const a = st.a1, v = !!(a && a.ctrl);
    if (v && !porte) {
      porte = el('button'); porte.id = 'porte'; const f = o => { A1.tenirPorte(st, o); cls(porte, 'tenue', !!(st.a1 && st.a1.porte)); SV.Son.porte(!o); };
      D.tenir(porte, n => { if (n === 1) { f(true); vib(); } }, n => { if (!n && st.a1 && st.a1.porte) f(false); });
      porte.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) f(true); }); porte.addEventListener('keyup', () => f(false)); E.basx.appendChild(porte);
    } else if (!v && porte) { porte.remove(); porte = null; }
    if (porte) { const k = a.ctrl; txt(porte, k.on ? (a.porte ? 'Porte tenue. ' + SV.ent(a.dehors) + ' ' + pl(a.dehors, 'usager') + ' dehors' : 'Contrôle, encore ' + Math.ceil(45 - k.t) + NB + 's. Tenir la porte') : 'Contrôle dans ' + Math.ceil(-k.t) + NB + 's. Tenir la porte'); cls(porte, 'tenue', a.porte); }
  }

  /* ---------- acte II : réseau ---------- */
  let nds = [], sel = -1, viser = false, bnd = null;
  function poserNoeuds() {
    const D = SV.Scene.dim(), ns = st.a2.ns, ly = Math.ceil(ns / 2), w = Math.min(158, (D.W - 24 - 34) / 2), h = Math.min(62, (D.H - 18 - (ly - 1) * 12) / ly);
    if (nds.length === ns && nds._W === D.W && nds._H === D.H) return;
    E.sur.textContent = ''; nds = []; nds._W = D.W; nds._H = D.H; SV.Scene.noeuds = [];
    for (let i = 0; i < ns; i++) {
      const cdr = i % 2, l = i >> 1, y0 = (D.H - (ly * h + (ly - 1) * 12)) / 2, x = cdr ? D.W - 12 - w : 12, y = y0 + l * (h + 12) + (ly < 3 ? (cdr ? 1 : -1) * C((D.H - ly * h - (ly - 1) * 12) / 2 - 4, 0, 14) : 0);
      const b = el('button', 'nd' + (h < 42 ? ' mince' : ''), '<b></b><span></span><i></i>'); b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; txt(b.children[0], A2.SERV[i].nom); b.dataset.i = i; E.sur.appendChild(b); nds.push(b); SV.Scene.noeuds.push({ x, y, w, h }); geste(b, i);
    }
  }
  function sous(x, y) { const r = E.scene.getBoundingClientRect(); x -= r.left; y -= r.top; return SV.Scene.noeuds.findIndex(n => x >= n.x - 6 && x <= n.x + n.w + 6 && y >= n.y - 6 && y <= n.y + n.h + 6); }
  /* Poser ou retirer un renvoi, et dire aussitôt ce qu'il change. */
  function renvoi(i, j) {
    const v = A2.calc(s_(), 80).T; A2.renvoyer(st, i, j); const f = A2.calc(s_(), 80), d = v > 0 ? Math.round((f.T / v - 1) * 100) : 0;
    mot('Temps gagné par seconde : ' + (d < 0 ? '− ' : '+ ') + SV.ent(Math.abs(d)) + ' %', 4);
    if (d < 0 && s_().r[i] === j && f.rho[j] > 0.9) SV.direUneFois(st, 'fleche', 'Le service d’arrivée est saturé. Il faudrait le renforcer.');
  }
  let tR = 0, kR = '', gR = 0;
  function gainRenfort(s, i) {                          // effet d'un renfort sur le temps gagné, recalculé au plus une fois par seconde
    const k = [i, s.n, s.r, s.a, s.lv].join(), t = performance.now(); if (k === kR && t - tR < 1000) return gR; kR = k; tR = t;
    const n = s.n.slice(); n[i]++; const v = A2.calc(s, 60).T; return gR = v > 0 ? A2.calc(Object.assign({}, s, { n }), 60).T / v - 1 : 0;
  }
  function geste(b, i) {
    let p = null;
    b.addEventListener('pointerdown', e => { p = { x: e.clientX, y: e.clientY, d: false }; try { b.setPointerCapture(e.pointerId); } catch (x) { } });
    b.addEventListener('pointermove', e => {
      if (!p) return; if (!p.d && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12 && SV.a(st, 'renvoi')) p.d = true;
      if (p.d) { const r = E.scene.getBoundingClientRect(), n = SV.Scene.noeuds[i]; SV.Scene.trait({ x0: n.x + n.w / 2, y0: n.y + n.h / 2, x: e.clientX - r.left, y: e.clientY - r.top }); const j = sous(e.clientX, e.clientY); nds.forEach((z, k) => cls(z, 'cible', k === j && k !== i)); }
    });
    const fin = e => {
      if (!p) return; const q = p; p = null; SV.Scene.trait(null); nds.forEach(z => cls(z, 'cible', false));
      if (e.type === 'pointercancel') return;
      if (q.d) { const j = sous(e.clientX, e.clientY); if (j >= 0 && j !== i) { renvoi(i, j); SV.Son.clic(); vib(); sel = i; } }
      else if (viser && sel >= 0 && sel !== i) { renvoi(sel, i); viser = false; SV.Son.clic(); vib(); }
      else { sel = sel === i && !viser ? -1 : i; viser = false; SV.Son.clic(); }
      UI.maj(true);
    };
    b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (viser && sel >= 0 && sel !== i) { renvoi(sel, i); viser = false; } else sel = i; UI.maj(true); } });
  }
  function panneau2() {
    const s = st.a2, f = s.f; taille('n' + s.ns); poserNoeuds();
    if (f) nds.forEach((b, i) => {
      const W = s.d * f.W[i] - s.a; txt(b.children[1], (W < 0 ? '− ' : '') + SV.dur(Math.abs(W) * 1440, 1) + (b.classList.contains('mince') ? '' : f.over[i] > 1.02 ? ' saturé' : '')); const r = f.rho[i]; const bar = b.children[2]; const w = Math.round(r * 100) + '%'; if (bar._w !== w) { bar._w = w; bar.style.width = w; } cls(bar, 'plein', r > 0.9); cls(b, 'sel', i === sel); cls(b, 'cible', viser && i !== sel);
    });
    bloc('service', true, () => {
      const b = el('div', 'bloc', '<div class="ligne"><div><h3></h3><p></p></div><button class="pt" id="rf"></button><button class="pt clair" id="rv"></button></div>');
      D.toucher(b.querySelector('#rf'), suite => { if (sel < 0 || st.modal) return false; if (A2.renforcer(st, sel)) { SV.Son.clic(); vib(); UI.maj(true); return true; } if (!suite) manque(A2.cout(st, sel)); return false; }, true);
      D.toucher(b.querySelector('#rv'), () => { if (sel < 0) return false; if (s_().r[sel] !== null) { renvoi(sel, s_().r[sel]); viser = false; } else viser = !viser; SV.Son.clic(); vib(); UI.maj(true); }); return b;
    }, b => {
      const rf = b.querySelector('#rf'), rv = b.querySelector('#rv'), ok = sel >= 0 && sel < s.ns;
      vis(rf, ok); vis(rv, ok && SV.a(st, 'renvoi'));
      if (!ok) { txt(b.querySelector('h3'), 'Toucher un service'); txt(b.querySelector('p'), SV.a(st, 'renvoi') ? 'Ou glisser d’un service à l’autre pour y renvoyer ses dossiers.' : 'Pour en voir la charge, ou le renforcer.'); return; }
      const S = A2.SERV[sel], e = A2.EXT[s.lv], c = A2.cout(st, sel); txt(b.querySelector('h3'), viser ? 'Renvoyer vers quel service ?' : S.nom);
      txt(b.querySelector('p'), f ? 'Charge ' + SV.pct(Math.min(9.99, f.lam[sel] / f.mu[sel])) + ', référence ' + SV.dur(S.ref * e.rm * 1440, 1) + (s.r[sel] !== null ? '. Renvoie 60 % vers ' + A2.SERV[s.r[sel]].nom : '') + '. Renforcé : + ' + SV.dec(Math.max(0, gainRenfort(s, sel) * 100), 0) + ' % de temps gagné.' : '');
      html(rf, 'Renforcer<small>' + SV.dur(c, 2) + '</small>'); cls(rf, 'non', st.T < c); txt(rv, s.r[sel] !== null ? 'Retirer' : viser ? 'Annuler' : 'Renvoyer');
    });
    bloc('antic', s.aMax > 0, () => { const b = el('div', 'bloc', '<h3></h3><p></p><input type="range" id="antic" min="0" step="1" aria-label="Anticipation, en jours"><div class="bouts"><span>À la demande</span><span></span></div>'); const i = b.children[2]; i.oninput = e => { s_().a = +e.target.value; s_().f = null; maja(b); }; i.onpointerdown = () => { b._pris = 1; }; i.onpointerup = i.onpointercancel = () => { b._pris = 0; }; return b; }, maja);
    function maja(b) { const i = b.children[2]; txt(b.lastChild.lastChild, s_().aMax + ' jours avant'); if (i.max !== String(s_().aMax)) i.max = s_().aMax; if (!b._pris && +i.value !== s_().a) i.value = s_().a; txt(b.children[0], s_().a ? 'Décider ' + s_().a + (s_().a > 1 ? ' jours' : ' jour') + ' avant la demande' : 'Décider à la demande'); txt(b.children[1], 'Décisions erronées : ' + SV.pct(1 - Math.exp(-s_().a * s_().V / 20)) + (s_().ns > 5 ? '. Les recours vont à la Justice.' : '. Elles ne sont pas comptées comme des attentes.')); }
    bloc('notes', true, () => { const d = el('div'); d.style.cssText = 'display:flex;flex-direction:column;gap:9px'; return d; }, b => majNotes(b));
    /* Ce que fait l'automate, et pourquoi il attend. */
    bloc('auto2', !!s.auto, () => el('div', 'bloc', '<h3>Crédits reconductibles</h3><p></p>'), b => {
      const [i, c] = A2.vise(st); txt(b.children[1], 'Renforcent seuls les services chargés à plus de 78 %. ' + (i < 0 ? 'Aucun ne l’est.' : c < st.T * 0.25 ? 'En cours : ' + A2.SERV[i].nom + '.' : 'Prochain : ' + A2.SERV[i].nom + ', dès que son prix, ' + SV.dur(c, 2) + ', tient dans un quart du temps gagné.'));
    });
    ordre(['service', 'antic', 'notes', 'auto2']);
  }
  const s_ = () => st.a2 || A2.neuf();

  /* ---------- acte II : inventaire ---------- */
  let invs = [];
  function panneauInv() {
    const v = st.inv; if (v.fin) { for (const k in blocs) if (v.fin >= 2 || k !== 'liste') { blocs[k].remove(); delete blocs[k]; } if (v.fin === 2) bloc('tous', true, () => el('div', 'aff', 'Usager : <b>tous</b>.<br>Motif : la fin.<br>Attente estimée : 41' + NB + 'ans 3' + NB + 'mois.')); else bloc('tous', false); if (v.fin >= 2) return; }
    bloc('repos', !v.fin, () => { const b = el('button', 'bloc', '<h3></h3><p></p>'); b.onclick = () => { INV.choisir(st, -1); st.inv.sel = -1; UI.maj(true); }; return b; }, b => {
      const S = INV.S(v), n = v.sel; txt(b.children[0], n < 0 ? 'Aucune attente en cours de satisfaction' : 'On satisfait : ' + INV.L[n].n.toLowerCase());
      txt(b.children[1], n < 0 ? 'Toucher une attente pour la satisfaire. Sinon, la capacité est inoccupée et le temps mort s’accumule.' : 'Chaque attente satisfaite en crée ' + SV.dec(INV.b(v), 2) + '. Rendement : ' + SV.pct(Math.max(0.03, 1 - S / INV.Q)) + '. Toucher ici pour arrêter.');
    });
    bloc('notes', !v.fin, () => { const d = el('div'); d.style.cssText = 'display:flex;flex-direction:column;gap:9px'; return d; }, b => majNotes(b));
    bloc('liste', true, () => {
      const d = el('div'); invs = INV.L.map((l, i) => {
        if (!v.o[i]) return null; const r = el('div', 'inv', '<button class="q"><b></b><span></span><em><i></i></em></button><button class="dis"><i></i>Dissuader<small></small></button>'); txt(r.querySelector('b'), l.n); D.toucher(r.children[0], () => { INV.choisir(st, i); SV.Son.clic(); vib(); UI.maj(true); });
        maintien(r.children[1], () => { const c = INV.coutD(st, i); return st.inv && !st.modal && st.T >= c.T && st.E >= c.E; }, () => { if (INV.dissuader(st, i)) { SV.Son.tampon(); vib(); clore(i); } }, () => { const c = INV.coutD(st, i); manque(c.T, c.E); }); d.appendChild(r); return r;
      }); return d;
    }, () => invs.forEach((r, i) => {
      if (!r) return; const l = INV.L[i], c = INV.coutD(st, i); if (!v.o[i]) { clore(i); return; }
      txt(r.querySelector('.q span'), SV.dec(v.N[i], 1) + NB + 'Md de personnes, ' + SV.dur(l.D * 525600) + '. ' + l.eff + '.'); const w = Math.min(100, v.N[i] / 14 * 100).toFixed(1) + '%', b = r.querySelector('em i'); if (b._w !== w) { b._w = w; b.style.width = w; }
      cls(r, 'sel', v.sel === i); const p = st.T >= c.T && st.E >= c.E; cls(r.children[1], 'non', !p);
      const d = SV.debits(st), t = Math.max(c.T > st.T ? (d.T > 0 ? (c.T - st.T) / d.T : Infinity) : 0, c.E > st.E ? (c.E - st.E) / Math.max(1, d.E) : 0);
      txt(r.children[1].querySelector('small'), p ? 'maintenir' : st.drap.f_colis ? (c.E > st.E ? 'temps mort' : 'temps gagné') + ' : pas encore' : t < 2592000 ? 'dans ' + SV.durS(t * (SV.a(st, 'estimee') ? 0.5 : 1)) : 'coût ' + SV.dur(c.T > st.T ? c.T : c.E, 2));
    }));
    ordre(['repos', 'liste', 'notes']);
  }
  function clore(i) { const r = invs[i]; if (!r) return; invs[i] = null; const p = el('div', 'inv clos'); pose(p, INV.L[i].n + '. ' + INV.L[i].fin); r.replaceWith(p); setTimeout(() => p.remove(), 6200); document.body.classList.add('p-' + INV.L[i].id); }
  UI.pertes = function () { for (const l of INV.L) document.body.classList.toggle('p-' + l.id, st.acte === 2 && !!st.inv && st.inv.fin < 2 && !st.inv.o[INV.L.indexOf(l)]); };

  /* ---------- acte III ---------- */
  function panneau3() {
    const a = st.a3;
    bloc('affect', a.phase === 'relief' && a.xOn && !a.fin, () => { const b = el('div', 'bloc', '<h3></h3><p></p><input type="range" id="affect" min="0" max="100" step="5" aria-label="Part des guichets affectés"><div class="bouts"><span></span><span></span></div>'); b.children[2].value = Math.round(st.a3.x * 100); b.children[2].oninput = e => { if (st.a3) st.a3.x = e.target.value / 100; m(b); }; const m = b.m = q => { if (!st.a3) return; txt(q.children[0], 'Guichets affectés : ' + SV.dec(A3.rate(st), 1) + ' dépôts par seconde'); vis(q.children[1], false); const x = Math.round(st.a3.x * 100), [u, w] = q.lastChild.children; txt(u, 'Inoccupés ' + (100 - x) + ' % : temps mort'); txt(w, 'Affectés ' + x + ' % : dépôts'); }; return b; }, b => b.m(b));
    bloc('seuil', a.phase === 'relief' && a.auto && !a.fin, () => { const b = el('div', 'bloc'); b.l = levier('Appel automatique', () => { const n = A3.rouges(st.a3), s = st.a3.seuil; return (n < s ? 'Attend ' + s + pl(s, ' case') + pl(s, ' chargée') + '. Pour l’instant : ' + n : 'Appelle la case la plus chargée') + '. Record : ' + SV.ent(st.a3.best) + '.'; }, () => [st.a3.seuil, 28, 1], v => { st.a3.seuil = C(v, 1, 28); }); b.appendChild(b.l); return b; }, b => b.l.maj());
    bloc('aide3', a.phase === 'relief' && !a.fin && !a.xOn, () => el('div', 'bloc', '<p style="font-size:14px">Une attente tombe, une case se charge. À quatre, elle peut être appelée. Plus on attend, plus elle entraîne. Trop chargée, elle part seule.</p>'));
    bloc('notes', a.phase === 'relief' ? !a.fin : a.n >= 12, () => { const d = el('div'); d.style.cssText = 'display:flex;flex-direction:column;gap:9px'; return d; }, b => majNotes(b));
    ordre(['aide3', 'seuil', 'affect', 'notes']);
  }

  /* ---------- acte V ---------- */
  function panneau5() {
    const a = st.a5, seul = A5.fond(st) !== 'la';
    bloc('ligne', a.phase === 'ligne', () => {
      const d = st.dates.tableau ? new Date(st.dates.tableau) : null, q = d ? 'le ' + jj(d) + ' ' + MOIS[d.getMonth()] + ' à ' + d.getHours() + NB + 'h' + NB + String(d.getMinutes()).padStart(2, '0') : '';
      const b = el('button', 'note entre pret', '<i></i><h3>Rétablir la ligne supprimée</h3><p></p><div class="px"><span>Il y a de la place</span></div>'); pose(b.children[2], d ? 'La ligne « Attente réelle » a été retirée ' + q + ', par vous, pour gagner de la place.' : 'La ligne « Attente réelle » n’avait pas été reportée au changement de périmètre.');
      maintien(b, () => st.a5 && st.a5.phase === 'ligne', () => { A5.retablir(st); SV.Son.tampon(); vib(); b.classList.add('vu'); setTimeout(() => b.remove(), 700); delete blocs.ligne; }); return b;
    });
    bloc('fermer', a.phase === 'fermer', () => { const d = el('div'); d.style.cssText = 'display:flex;flex-direction:column;gap:8px'; return d; }, d => {
      const L = A5.aFermer(st).slice(0, 3), k = L.map(f => f.id).join(); if (d._k === k) return; d._k = k; d.textContent = '';
      for (const f of L) { const b = el('button', 'note pret', '<i></i><h3></h3><p></p>'); pose(b.children[1], f.n); b.children[2]._t = ''; txt(b.children[2], f.id === 'temps' ? SV.dur(st.Ttot) + '. ' + f.d : f.id === 'reglement' ? (n => n ? ['', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf'][n] + (n > 1 ? ' articles. Vous les avez écrits.' : ' article. Vous l’avez écrit.') : 'Aucun article. Il s’applique quand même.')(st.articles.filter((z, i) => z || (st.herite && st.herite[i])).length) : f.d); maintien(b, () => st.a5 && !st.a5.ferme[f.id], () => { if (f.id === 'reglement') UI.reglement(true); A5.fermer(st, f.id); if (f.id === 'sonnette') SV.Son.sonnette(true); else SV.Son.tampon(); vib(); UI.maj(true); }); d.appendChild(b); }
    });
    bloc('chaises', a.phase === 'chaises', () => { const b = el('button', 'note entre pret', '<i></i><h3></h3><p>Debout, on renonce. Assis, on attend mieux.</p><div class="px"><span></span></div>'); maintien(b, () => st.a5 && st.a5.phase === 'chaises', () => { A5.chaise(st); SV.Son.tampon(); vib(); UI.maj(true); }); return b; }, b => { txt(b.children[1], a.chaises ? 'Remettre une deuxième chaise' : 'Remettre une chaise'); txt(b.children[3].firstChild, SV.dur(a.chaises ? st.E : st.E / 2) + ' de temps mort' + (a.chaises ? ', le reste' : '')); });
    bloc('ticket', a.phase === 'choix', () => { const b = el('button', 'pt clair', 'Prendre un ticket'); b.style.cssText = 'min-height:56px;font-size:17px;margin-top:auto;animation:par 2s'; b.onclick = () => { if (st.a5.t < 1.2) return; A5.ticket(st); SV.Son.papier(); vib(); UI.maj(true); }; return b; });
    bloc('art', a.phase === 'finB' && a.art >= 0, () => el('div', 'art', '<small></small><span></span>'), b => { if (b._k !== a.art) { b._k = a.art; const r = st.articles[a.art] || (st.herite && st.herite[a.art]), c = SV.TXT.CAS[a.art]; let z = r === 'A' ? c.za : r === 'B' ? c.zb : 'Cet article n’a pas été écrit. Il s’applique.'; if (seul) z = z.replace(' Elle est présente.', ' Il n’y a que vous.').replace(' À côté de vous : une absente.', ' Vous n’y figurez pas.').replace('A-037 dit que c’est trop.', 'Il n’y a personne pour le prendre.'); pose(b.children[0], 'Article ' + (a.art + 1)); pose(b.children[1], z); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } });
    bloc('esp', a.phase === 'finA' && a.esp || a.phase === 'videA', () => el('div', 'esp', 'Espérance<span> du temps d’attente</span>' + NB + ': 0.'), b => cls(b, 'nu', a.esp === 2));
  }
  function surFinB() {
    const a = st.a5, d = a && a.dial, k = d ? d[0] + d[1] : '';
    if (E.sur._k === k) return; E.sur._k = k; E.sur.textContent = '';
    if (d) { const p = el('div', 'dit ' + ['d', 'g', '', 'c'][d[1]]); pose(p, (d[1] < 2 ? '— ' : '') + d[0]); E.sur.appendChild(p); }
  }

  /* ---------- bouton ---------- */
  function majBouton() {
    const s = st, b = E.btn; let v = true, t = 'Suivant', pale = false, ferme = false;
    if (s.fini && !(s.fini === 'A')) v = false;
    else if (s.acte === 1) { const a = s.a1; pale = a.phase === 'absente' ? a.tAbs > 2 : a.phase === 'ouvert' && (a.L < 0.5 || a.nuit > 0); if (a.phase === 'fin') { pale = true; ferme = a.tf > 6; } }
    else if (s.acte === 2) { v = !!(s.inv && s.inv.fin >= 2); if (v && s.inv.fin === 3) { pale = true; ferme = s.inv.tf > 14; } }
    else if (s.acte === 3) { const a = s.a3; if (a.phase === 'rouleau') { pale = a.pret < 1; ferme = a.t < 9 || a.n >= 12 && a.h > 1.5; } else { pale = !a.fin && A3.rouges(a) < 1; ferme = !!a.fin; } }
    else if (s.acte === 4) { const a = s.a4; if (a.phase === 'appels') { t = a.env && (a.i || a.reel > 13) ? 'Avancer' : 'Suivant'; pale = a.env && !A4.avance(a) || a.ts > 0; } else if (a.phase === 'reste') pale = true; else if (a.phase === 'agenda') pale = a.tev > 0; else ferme = true; }
    else if (s.acte === 5) { const a = s.a5; v = a.phase === 'choix' && A5.fond(s) === 'la' || a.phase === 'finA' || a.phase === 'videA' || a.phase === 'finB' && a.lever; if (a.phase === 'finB') t = 'Se lever'; pale = a.phase === 'finA'; }
    else v = false;
    vis(b, v); txt(E.btnT, t); cls(b, 'pale', pale); cls(b, 'ferme', ferme); vis(E.bas, v || !!E.basx.firstChild);
  }
  let tenu = false, tRep = 0, nRep = 0, envoi4 = false;
  /* Sous le mot, ce que le dernier appui a donné. */
  let tB = 0; const retour = (x, rep) => { txt(E.btnS, x); const an = rep && E.btnS.getAnimations && E.btnS.getAnimations()[0]; if (an) { an.currentTime = 160; tB = 1.3; return; } E.btnS.classList.remove('vif'); void E.btnS.offsetWidth; E.btnS.classList.add('vif'); tB = 1.3; };
  function presser(rep) {
    const s = st; if (s.modal) return; let r = 0; const T0 = s.T;
    if (s.acte === 1) { r = A1.appuyer(s, rep); if (r) { SV.Scene.numero(num()); SV.Son.sonnette(s.a1.phase === 'rouleau', rep ? ++nRep : 0); if (s.drap.ref && s.T > T0) retour('+ ' + SV.dur(s.T - T0), rep); } else if (!rep && s.a1.phase === 'ouvert') retour(s.a1.nuit > 0 ? 'Fermé' : 'Personne à appeler'); }
    else if (s.acte === 2) { if (s.inv && SV.FIN2.appuyer(s)) r = 1; }
    else if (s.acte === 3) { r = A3.appuyer(s); if (r && s.a3 && s.a3.phase === 'rouleau') SV.Son.sonnette(true); if (s.a3 && s.a3.phase === 'relief' && !s.a3.fin) retour(r ? SV.ent(r) + pl(r, ' rupture') : 'Aucune case chargée'); }
    else if (s.acte === 4) { const e = s.a4; if (!rep) r = A4.appuyer(s); if (r) { SV.Son.sonnette(true); envoi4 = true; } }
    else if (s.acte === 5 && !rep) { const a = s.a5; if (a.phase === 'choix' && a.t > 1.2) { A5.suivant(s); r = 1; } else if (a.phase === 'videA') { A5.videA(s); r = 1; } else if (a.phase === 'finB') { A5.seLever(s); r = 1; } }
    if (r && !rep) vib();
    if (r) UI.maj(true);
  }
  function num() {
    const a = st.a1; if (a.phase === 'rouleau' || a.phase === 'absente') return 'A-' + String(a.n).padStart(3, '0');
    const n = Math.floor(a.tb), L = 'BCDEFGHJKLMNPQRSTUVWXYZ'; return L[Math.floor(n / 1000) % L.length] + '-' + String(n % 1000).padStart(3, '0');
  }
  function brancherBouton() {
    const b = E.btn;
    const pose = n => { if (n > 1 && tenu && st.acte === 4) return; SV.Son.reveiller(); b.classList.add('bas'); tenu = true; tRep = 0; if (st.a4) st.a4.tenu = 0; presser(false); };
    const lache = n => {
      if (n > 0) return;
      if (tenu && tRep < 0.3 && st && st.a4 && (st.a4.phase === 'agenda' && !(st.a4.tev > 0) || A4.avance(st.a4) && !(envoi4 && st.a4.i > 1))) mot('Maintenir le bouton');
      envoi4 = false; tenu = false; b.classList.remove('bas'); if (st && st.a4) st.a4.tenu = 0; };
    D.tenir(b, pose, lache);
    b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { tenu = true; tRep = 0; presser(false); } } }); b.addEventListener('keyup', () => lache(0)); g.addEventListener('blur', () => lache(0));
    UI.lacher = () => { D.lacher(); lache(0); };
  }
  function repeter(dt) {
    if (!tenu) return; tRep += dt;
    if (st.acte === 1 && SV.a(st, 'groupe')) { if (tRep > 0.45) { tRep -= 0.25; presser(true); } }
    if (st.acte === 4 && st.a4) { const a = st.a4; a.tenu = (a.phase === 'agenda' || A4.avance(a)) && tRep > 0.12 ? 1 : 0; }
  }

  /* ---------- cartes et feuilles ---------- */
  UI.carte = function () {
    const m = st.modal; if (!m) { E.carte.hidden = true; E.carte.textContent = ''; return; }
    const s = el('section'); let L = [];
    if (m.type === 'cas') {
      const c = SV.TXT.CAS[m.i], h = st.herite && st.herite[m.i];
      s.innerHTML = '<small></small><h2></h2>'; pose(s.children[0], h ? 'Article ' + (m.i + 1) + ', exercice précédent : ' + (h === 'A' ? c.ra : c.rb) : 'Cas particulier. Votre réponse deviendra un article du règlement.'); pose(s.children[1], c.q);
      L = [['A', c.a, c.ia], ['B', c.b, c.ib]].map(x => { if (h) x[2] = (h === x[0] ? 'Confirmer, effet double. ' : 'Abroger. ') + x[2]; return x; });
    } else if (m.type === 'zero1') {
      s.innerHTML = '<h2>L’objectif est atteint.</h2><p>Le système n’est plus nécessaire. L’Autorité propose deux suites.</p>';
      L = [['elargir', 'Élargir le périmètre', 'Il reste des attentes ailleurs'], ['fin', 'Désinstaller le système', 'La salle rouvrira demain, sans lui']];
    }
    L.forEach((x, i) => { const b = el('button', 'rep' + (i && m.type === 'zero1' ? ' sec' : ''), '<span></span><small></small>'); pose(b.children[0], x[1]); pose(b.children[1], x[2]); const t0 = performance.now(); b.onclick = () => { if (coup > t0 ? coup - t0 < 700 || coup - avant < 600 : performance.now() - t0 < 450) return; SV.Son.tampon(); vib(); if (m.type === 'cas') SV.repondreCas(st, x[0]); else SV.zero1(st, x[0]); UI.carte(); UI.maj(true); }; s.appendChild(b); });
    E.carte.textContent = ''; E.carte.appendChild(s); E.carte.hidden = false;
  };
  let suiteF = null;
  UI.feuille = function (h, f) { suiteF = f || null; if (typeof h === 'string') E.fc.innerHTML = sup(h); else { E.fc.textContent = ''; E.fc.appendChild(h); } E.feuille.hidden = false; E.fc.scrollTop = 0; suiteFe(); };
  const suiteFe = () => { cls(E.fc, 'suite', E.fc.scrollHeight - E.fc.clientHeight - E.fc.scrollTop > 12); cls(E.fc, 'dessus', E.fc.scrollTop > 6); };      // il reste du texte plus bas
  const fermerF = UI.fermer = () => { const c = document.activeElement; if (c && c.blur && E.fc.contains(c)) c.blur(); if (E.fc.querySelector('.ouvert')) { motT = 0; E.mot.hidden = true; } E.feuille.hidden = true; const f = suiteF; suiteF = null; if (f) f(); };
  const ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  UI.reglement = function () {
    const L = st.articles.map((r0, i) => { const r = r0 || (st.herite && st.herite[i]); return r ? '<li><small>Article ' + (i + 1) + (r0 ? '. ' : ', exercice précédent. ') + ech(SV.TXT.CAS[i].q) + '</small>' + ech(r === 'A' ? SV.TXT.CAS[i].ra : SV.TXT.CAS[i].rb) + '</li>' : ''; }).join('');
    UI.feuille('<h2>Règlement</h2>' + (L ? '<ol>' + L + '</ol>' : '<p>Aucun article. Le premier cas particulier en écrira un.</p>'));
  };
  function journalComplet() { UI.feuille('<h2>Journal</h2>' + st.journal.slice().reverse().map(l => '<p class="jr ' + (l.c === 'fort' || l.c === 'alerte' ? l.c : '') + '">' + ech(l.x) + '</p>').join('')); }
  const dl = L => '<dl>' + L.map(x => '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>').join('') + '</dl>';
  function info(k) {
    const s = st, a = s.a1;
    if (s.acte === 1 && a.phase === 'rouleau') return;
    let h = '';
    if (k === 'W') {
      if (s.acte === 1) {
        const M = ['ticket', 'aboutis', 'debout', 'tableau', 'sas', 'mediane', 'mot'].filter(i => SV.a(s, i));
        h = '<h2>Attente</h2><p>Le temps entre l’arrivée d’un usager et son appel : la file divisée par le nombre d’usagers reçus. Une seconde ici vaut une minute en mairie.</p>' + dl([['Usagers dans la file', SV.ent(a.L)], ['Reçus par seconde', SV.dec(a.thr)], ['Arrivées par seconde', SV.dec(A1.lam(s))], ['Référence de l’Autorité', A1.pal(s).ref + NB + 'min']].concat(M.length || a.q ? [['Part de l’attente retenue', SV.pct(A1.dT(s))]] : []).concat([['Un usager renonce après', SV.dur(a.P) + ' environ']]));
        if (M.length) h += '<p>Notes qui retirent une part de l’attente : ' + M.map(i => '« ' + ech(SV.NOTE[i].n) + ' »').join(', ') + '.</p>';
      } else if (s.acte === 2 && s.a2.phase === 'reseau') h = '<h2>Attente moyenne</h2><p>Attente = durée × variabilité ÷ marge, par service' + (s.a2.aMax ? ', moins les jours d’anticipation. Elle est négative quand la réponse part avant la demande' : '') + '.</p>' + dl([['Part retenue', SV.pct(s.a2.d)]].concat(s.a2.aMax ? [['Anticipation', ech(s.a2.a) + NB + 'j']] : [], [['Dossiers par seconde', s.a2.f ? SV.ent(s.a2.f.som) : '—']]));
      else if (s.acte === 2 && s.inv.fin < 2) h = '<h2>Attente moyenne</h2><p>Durée moyenne des attentes encore ouvertes, pondérée par le nombre de personnes. Une ligne fermée n’attend plus.</p>' + dl([['Lignes ouvertes', String(INV.ouvertes(s.inv))], ['Attentes en cours', SV.dec(INV.S(s.inv), 1) + NB + 'Md'], ['Attentes créées par attente satisfaite', SV.dec(INV.b(s.inv), 2)]].concat(A5.fond(s) === 'la' ? [['Écart d’arrondi', '1 usager']] : []));
      else if (s.acte === 3 && s.a3.phase === 'relief' && !s.a3.fin) h = '<h2>' + A3.STRATES[s.a3.s].nom + '</h2><p>Une cascade appelée vaut sa taille à la puissance 1,6. Une case qui cède seule ne vaut que sa taille.</p>' + dl([['Une case cède seule à', ech(s.a3.R)], ['Plus longue cascade', SV.ent(s.a3.best)], ['Attentes déposées par seconde', SV.dec(A3.rate(s), 1)]]);
    } else if (k === 'T') {
      if (s.acte === 1) { const ref = A1.pal(s).ref; h = '<h2>Temps gagné</h2><p>Chaque usager reçu rapporte la référence moins son attente mesurée. Au moins un cinquième de la référence.</p>' + dl([['Référence', ref + NB + 'min'], ['Attente mesurée', SV.dur(a.Wm)], ['Usagers reçus par seconde', SV.dec(a.thr)]].concat(a.label ? [['Label accueil', '+' + NB + 4 * a.label + NB + '%']] : [], [['Gagné depuis l’installation', SV.dur(s.Ttot)]])); }
      else h = '<h2>Temps gagné</h2><p>' + (s.acte === 2 && s.a2.phase === 'reseau' ? 'Chaque dossier traité par un service rapporte la référence de ce service moins l’attente. Un dossier reçu quatre fois compte quatre fois.' : s.acte === 2 ? 'Chaque attente satisfaite rapporte son délai, multiplié par le rendement. Le rendement baisse quand les attentes s’accumulent.' : 'Chaque attente appelée rapporte le délai qu’il lui restait.') + '</p>' + dl([['Par seconde', SV.dur(SV.debits(s).T)], ['Gagné depuis l’installation', SV.dur(s.Ttot)]]);
    } else if (k === 'E') h = '<h2>Temps mort</h2><p>' + (s.acte === 1 ? 'Le temps des agents qui n’ont personne à recevoir. Ils classent, ils arrosent, ils ont des idées. Un système plein n’a pas le temps de réfléchir.' : 'La capacité inoccupée. C’est elle qui paie les décisions.') + '</p>' + (s.acte === 1 ? dl([['Guichets', SV.ent(a.c)], ['Part inoccupée', SV.pct(1 - a.rho)], ['Par seconde', SV.dur(SV.debits(s).E)]]) : dl([['Par seconde', SV.dur(SV.debits(s).E)]]));
    else if (k === 'D') h = '<h2>Durée</h2><p>Temps passé par dossier, divisé par le nombre de files fusionnées. Une file unique vaut mieux que deux files séparées.</p>' + dl([['Temps par dossier', SV.dec(A1.S(s)) + NB + 'min'], ['Files fusionnées', '×' + NB + SV.dec(a.gM)]]);
    else if (k === 'V') h = '<h2>Variabilité</h2><p>Les usagers n’arrivent pas à intervalles réguliers et n’ont pas la même question. À 1, ils sont humains. À 0, personne n’attendrait jamais.</p>';
    else if (k === 'M') h = '<h2>Marge</h2><p>Part du temps où les agents n’ont personne. Quand elle tend vers zéro, l’attente tend vers l’infini. Un système utilisé à 100 % est un système arrêté.</p>' + dl([['Occupation', SV.pct(a.rho)], ['Marge', SV.pct(1 - a.rho)]]);
    else if (k === 'V2') h = '<h2>Variabilité</h2><p>Ce qui reste d’imprévisible chez les usagers. Elle allonge toutes les files' + (s.a2 && s.a2.aMax ? ', et elle rend les décisions anticipées fausses' : '') + '.</p>';
    else if (k === 'ER') h = '<h2>Erreurs</h2><p>Part des décisions anticipées qui ne correspondent à aucune demande. Elles ne rapportent rien' + (s.a2 && s.a2.ns > 5 ? ' et créent des recours, reçus par la Justice' : '') + '. Moins d’anticipation, ou des usagers plus prévisibles.</p>';
    else if (k === 'NR') h = '<h2>Non-recours</h2><p>Part des usagers qui ne demandent plus rien. À chaque renvoi, ' + (s.a2 ? SV.dec(6 * s.a2.nrM, 1).replace(/,0$/, '') : 6) + ' % d’entre eux renoncent. Ils n’attendent plus, mais ils ne rapportent plus.</p>';
    if (h) UI.feuille(h);
  }
  function reglages() {
    const d = el('div', '', '<h2>Réglages <small>Version ' + SV.EDITION + '</small></h2>'), R = [], tout = () => R.forEach(m => m());
    /* get rend oui, non, ou un texte. */
    const opt = (n, get, f) => {
      const b = el('button', 'opt', '<span></span><b></b>'); pose(b.children[0], n);
      const m = () => { const x = get(); pose(b.children[1], x === true ? 'oui' : x === false ? 'non' : x); cls(b, 'oui', x === true); if (typeof x === 'boolean') b.setAttribute('aria-pressed', x); }; m(); R.push(m);
      b.onclick = () => { f(); tout(); vib(); }; d.appendChild(b); return b;
    };
    opt('Son', () => !!st.reg.son, () => { st.reg.son = !st.reg.son; SV.Son.regler(st.reg.son); });
    opt('Son même en mode Silencieux', () => !SV.Son.silencieux ? 'indisponible ici' : !!st.reg.sil, () => {
      if (!SV.Son.silencieux) { mot('Demande l’icône d’écran d’accueil, ou Safari, et iOS 16.4'); return; }
      st.reg.sil = !st.reg.sil; if (st.reg.sil) st.reg.son = SV.Son.actif = true; SV.Son.malgre(st.reg.sil); SV.Son.reveiller(); SV.Son.sonnette(true); if (st.reg.sil) mot('La musique des autres apps se met en pause', 3);
    });
    if (SV.a(st, 'musique') || st.acte > 1) opt('Musique d’attente', () => st.reg.mus !== false, () => { st.reg.mus = st.reg.mus === false; SV.Son.musique = st.reg.mus !== false; });
    opt('Vibration', () => !!st.reg.vib, () => { st.reg.vib = !st.reg.vib; D.vibration(st.reg.vib); });
    const na = st.articles.filter((x, i) => x || (st.herite && st.herite[i])).length; if (na) opt('Règlement', () => na + ' ' + pl(na, 'article'), () => UI.reglement());
    opt('Sauvegarde', () => SV.Sauve.nuage ? 'synchronisée' : SV.Sauve.local ? 'sur cet appareil' : 'impossible', () => copie());
    if (SV.Edition && SV.Edition.prete) opt('Nouvelle version prête', () => 'installer', () => { if (!SV.Edition.passer() && !SV.Sauve.local) mot('La partie ne s’enregistre pas ici. Copier le code de sauvegarde, puis rouvrir le jeu', 5); });
    let conf = 0; const r = opt('Recommencer depuis le début', () => conf ? 'toucher encore' : '', () => { const t = performance.now(); if (!conf) { conf = t; setTimeout(() => { conf = 0; pose(r.children[1], ''); }, 5000); return; } if (t - conf < 900) return; fermerF(); SV.recommencer(); }); r.style.border = 0;
    const p = el('p', 'jr'); p.style.marginTop = '12px'; pose(p, 'Exercice ' + st.exercice + '. Temps de jeu : ' + SV.durS(st.joue) + '.'); d.appendChild(p); UI.feuille(d);
  }
  /* Le code de sauvegarde : le copier d'un côté, le coller de l'autre. arrivee : la partie n'a pas commencé, on ne fait que reprendre. */
  function copie(arrivee) {
    const icone = g.navigator.standalone === true || g.matchMedia && g.matchMedia('(display-mode: standalone)').matches;
    const d = el('div', '', '<h2></h2><p></p><textarea id="sv" inputmode="none" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="Code de sauvegarde"></textarea><div class="trois"><button class="pt" id="cop">Copier</button><button class="pt clair" id="col">Coller</button><button class="pt clair" id="imp">Reprendre ce code</button></div>');
    pose(d.children[0], arrivee ? 'Reprendre un dossier' : 'Sauvegarde');
    pose(d.children[1], arrivee ? 'Coller ici le code copié dans l’autre jeu : Réglages, Sauvegarde, Copier.' : (SV.Sauve.local || SV.Sauve.nuage ? 'La partie s’enregistre seule, ' + (SV.Sauve.local ? 'sur cet appareil' + (SV.Sauve.nuage ? ' et dans votre compte' : '') : 'dans votre compte') + '. ' : 'Ce navigateur ne garde rien : sans ce code, la partie sera perdue. ') + 'Ce code permet de la transporter.' + (icone ? '' : ' L’icône d’écran d’accueil a sa propre sauvegarde : installer l’icône, copier ce code ici, le coller là-bas.'));
    /* La case montre le code, sans rien laisser sélectionner. Elle ne s'ouvre que si le presse-papiers est refusé au jeu. */
    const t = d.querySelector('#sv'), cop = d.querySelector('#cop'), ouvrir = oui => { t.readOnly = !oui; t.classList.toggle('ouvert', oui); if (!oui) { t.blur(); getSelection().removeAllRanges(); t.scrollTop = 0; } }, colle = () => mot(SV.Sauve.ressemble(t.value) ? 'Collé' : 'Le presse-papiers ne contient pas de code');
    let t0v = ''; ouvrir(false); t.addEventListener('colle', () => { ouvrir(false); colle(); }); t.onblur = () => setTimeout(() => scrollTo(0, 0), 60);
    if (arrivee) cop.remove(); else SV.Sauve.code(st).then(c => { t0v = c; if (!t.value) t.value = c; });
    t.addEventListener('copy', () => setTimeout(() => { if (t.isConnected && !E.feuille.hidden) { ouvrir(false); mot('Copié'); } }));
    cop.onclick = async () => { if (!t0v) return; t.value = t0v; try { await navigator.clipboard.writeText(t0v); ouvrir(false); mot('Copié'); } catch (e) { ouvrir(true); t.focus(); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { } if (ok) ouvrir(false); mot(ok ? 'Copié' : 'Sélectionné : copier à la main'); } };
    d.querySelector('#col').onclick = async () => { try { t.value = await navigator.clipboard.readText(); ouvrir(false); colle(); } catch (e) { if (E.feuille.hidden || !t.isConnected) return; t.value = ''; ouvrir(true); t.focus(); mot('Toucher la case, puis Coller'); } };
    /* Remplacer une partie demande deux touchers, et l'ancienne est mise de côté. */
    const reprend = (b, lire) => { let vuO = null, t0 = 0; b.onclick = async () => { const n = performance.now(), o = await lire(); if (!o) { mot('Code non reconnu'); return; } if (o === 'soi') { mot('Ce dossier est déjà ouvert'); return; } if (!vuO || vuO !== o.id + o.joue) { vuO = o.id + o.joue; t0 = n; pose(b, (st.joue > 90 ? 'Remplacer' : 'Ouvrir') + ' (acte ' + o.acte + ', ' + SV.durS(o.joue) + ')'); return; } if (n - t0 < 900) return; fermerF(); SV.remplacer(o); mot('Partie reprise'); }; };
    reprend(d.querySelector('#imp'), () => t0v && t.value.trim() === t0v ? 'soi' : SV.Sauve.lire(t.value));
    for (const au of SV.Sauve.autres()) if (au && (au.id !== st.id || au.joue > st.joue)) { const b = el('button', 'opt', '<span></span><b></b>'); b.style.marginTop = '12px'; pose(b.children[0], 'Dossier mis de côté'); pose(b.children[1], 'acte ' + au.acte + ', ' + SV.durS(au.joue)); d.appendChild(b); reprend(b, () => au); }
    UI.feuille(d);
  }

  /* ---------- fins ---------- */
  UI.fin = function () {
    if (!st.fini) { E.fin.hidden = true; document.body.style.background = ''; return; }
    const f = st.fini, j = new Date(st.finLe), n = new Date(), demain = j.toDateString() !== n.toDateString(); const L = []; let c = 'o';
    const J = 'Nous sommes le ' + jj(n) + ' ' + MOIS[n.getMonth()] + '.';
    if (f === 'B') { c = 'b'; if (demain) L.push(J, 'Personne ne vous attend ici.', 'Vous êtes là quand même.'); else L.push('Vous avez attendu ' + SV.durS(st.joue) + '.'); }
    else if (f === 'A') { c = 'a'; if (demain) L.push(J, 'La salle est vide. Elle est ouverte.'); else L.push('Durée de la partie : ' + SV.durS(st.joue) + '.', 'Attente de l’opérateur : non comptabilisée.'); }
    else if (f === 'C') { c = 'c'; if (demain) L.push(J, 'La mairie ouvre à 8 h. Il y aura un peu d’attente.'); else L.push('Attente : 9 min.', 'C’est à peu près le temps de lire un chapitre.', 'Vous avez attendu ' + SV.durS(st.joue) + '.'); }
    else L.push('Le système est éteint.', 'Les usagers attendent 9 minutes. C’est à peu près le temps de lire un chapitre.', { la: 'A-037 tourne la page.', livre: 'Le livre est toujours sur la chaise du fond.', close: 'La chaise du fond est libre.' }[A5.fond(st)]);
    E.fin.className = c; E.fin.innerHTML = '<h1>Suivant</h1>'; L.forEach(x => { const p = el('p'); pose(p, x); E.fin.appendChild(p); });
    const b = el('button'); b.textContent = f === '0' ? 'Reprendre avant la désinstallation' : 'Exercice suivant'; b.onclick = () => f === '0' ? SV.reprendreZero() : SV.exerciceSuivant(); E.fin.appendChild(b);
    if (f === '0') { const q = el('button'); q.textContent = 'Exercice suivant'; q.onclick = () => SV.exerciceSuivant(); E.fin.appendChild(q); }
    E.fin.hidden = false; const co = getComputedStyle(E.fin).backgroundColor; document.querySelector('meta[name=theme-color]').content = co; document.body.style.background = co;
  };

  /* ---------- ton et mise à jour ---------- */
  const TON = { rouleau: 'mairie', salle: 'mairie', eteint: 'mairie', tous: 'mairie', rendue: 'mairie', graphe: 'reseau', liste: 'liste', vide: 'choses', relief: 'choses', aube: 'choses', ciel: 'ciel', noir: 'noir', finale: 'noir' };
  let sc = null;
  UI.scene = function () {
    if (sc === st.scene) return; sc = st.scene; UI.vider(); tl = ''; document.body.dataset.taille = ''; document.body.dataset.scene = sc; document.body.dataset.ton = TON[sc] || 'mairie'; UI.pertes(); SV.Scene.mesurer(); if (sc === 'finale' || sc === 'rouleau') SV.Scene.razFin(); if (sc === 'rouleau' || sc === 'salle') SV.Scene.vider();
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--tete').trim();
  };
  UI.oublier = () => { sc = null; };
  let tH = 0, tP = 0;
  UI.maj = function (force, dt) {
    dt = dt || 0; if (tB > 0) { tB -= dt; if (tB <= 0) txt(E.btnS, ''); } if (st.acte === 2 && st.a2.phase === 'reseau' && !st.a2.f) st.a2.f = A2.calc(st.a2, 50); UI.scene(); repeter(dt); tL -= dt; if (fileL.length && (tL <= 0 || fileL.length > 5)) { const l = fileL.shift(); ligne(l); tL = 0.5 + l.x.length / 40; } tH += dt; tP += dt;
    if (motT > 0) { motT -= dt; if (motT <= 0) E.mot.hidden = true; }
    if (force || tH > 0.1) { tH = 0; majTete(); majBouton(); if (st.a1 && st.a1.ctrl || porte) majPorte(); if (st.acte === 5) surFinB(); }
    if (force || tP > 0.25) { tP = 0; if (st.fini) { UI.vider(); return; } if (st.acte === 1) panneau1(); else if (st.acte === 2) { if (st.a2.phase === 'reseau') panneau2(); else panneauInv(); } else if (st.acte === 3) panneau3(); else if (st.acte === 5) panneau5(); suite(); D.releve(E.pan); }
  };
  /* Suite du panneau : fondu en bas, et rappel d'une note prête hors de vue. */
  let cible = null;
  function suite() {
    const der = [...E.pan.children].reverse().find(e => e.offsetHeight); cls(E.pan, 'suite', !!der && der.getBoundingClientRect().bottom - E.pan.getBoundingClientRect().bottom > 3); cls(E.pan, 'dessus', E.pan.scrollTop > 6); let n = 0; cible = null;
    if (!st.modal && st.acte < 4) { const r = E.pan.getBoundingClientRect(); for (const e of notes.values()) if (e._cpret && !(SV.NOTE[e.dataset.note] || {}).libre) { const q = e.getBoundingClientRect(); if (q.top > r.bottom - 34 || q.bottom < r.top + 24) { n++; if (!cible) cible = e; } } }
    vis(E.pret, n > 0); if (n) txt(E.pretb, n > 1 ? n + ' notes prêtes' : 'Note prête : ' + cible.children[1].textContent);
  }

  UI.init = function () {
    for (const i of ['app', 'hl', 'hr', 'hv', 'hs', 'hf', 'cpt', 'cT', 'cE', 'menu', 'scene', 'sur', 'log', 'bas', 'basx', 'carte', 'feuille', 'fin', 'mot', 'pret', 'rep0']) E[i] = $(i); E.log = $('lignes'); E.btnT = $('suivant').querySelector('b'); E.btnS = $('suivant').querySelector('small'); E.pretb = E.pret.firstChild; E.pretb.onclick = () => { if (cible) cible.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    E.pan = $('panneau'); E.btn = $('suivant'); E.fc = $('fcorps'); E.cTb = E.cT.children[1]; E.cTe = E.cT.querySelector('em'); E.cEb = E.cE.children[1]; E.cEe = E.cE.querySelector('em');
    SV.Scene.init($('cv')); brancherBouton(); D.init(); D.voile(E.scene, true);      // le relief entier se touche
    $('hud').addEventListener('click', e => { const b = e.target.closest('[data-info]'); if (b) info(b.dataset.info); });
    E.menu.onclick = reglages; E.rep0.onclick = () => copie(true); $('log').lastElementChild.onclick = () => { if (st.acte === 5 && st.a5.phase !== 'fermer') return; journalComplet(); }; $('ffermer').onclick = fermerF; E.feuille.firstChild.onclick = fermerF;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerF(); }); E.pan.addEventListener('scroll', suite, { passive: true });
    /* Curseurs : sur iPhone, seul le bouton rond répond ; on fait répondre toute la piste. */
    const glis = e => { const i = gl.i, r = i.getBoundingClientRect(), min = +i.min, max = +i.max, p = +i.step || 1, v = min + Math.round(C((e.clientX - r.left - 15) / (r.width - 30), 0, 1) * (max - min) / p) * p; if (+i.value !== v) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } };
    let gl = null;      // un doigt qui monte ou descend fait défiler ; un doigt qui part de côté, ou une tape, règle
    E.pan.addEventListener('pointerdown', e => { gl = e.target.type === 'range' && e.pointerType !== 'mouse' ? { i: e.target, v: e.target.value, x: e.clientX, y: e.clientY, ok: false } : null; });
    E.pan.addEventListener('pointermove', e => { if (!gl) return; const dx = Math.abs(e.clientX - gl.x); if (dx > 6 && dx > Math.abs(e.clientY - gl.y)) gl.ok = true; if (gl.ok) glis(e); });
    E.pan.addEventListener('pointerup', e => { if (gl && (gl.ok || Math.hypot(e.clientX - gl.x, e.clientY - gl.y) < 8)) glis(e); gl = null; });
    E.pan.addEventListener('pointercancel', () => { if (gl && !gl.ok && gl.i.value !== gl.v) { gl.i.value = gl.v; gl.i.dispatchEvent(new Event('input', { bubbles: true })); } gl = null; });
    E.pan.addEventListener('touchmove', e => { if (gl && gl.ok && e.cancelable) e.preventDefault(); }, { passive: false });      // réglage commencé : la page ne défile plus
    E.fc.addEventListener('scroll', suiteFe, { passive: true });
    E.scene.addEventListener('pointerdown', e => {
      if (e.target.closest && e.target.closest('button')) return; const r = E.scene.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, z = SV.Scene.zone037();
      if (st.scene === 'relief' && st.a3 && !st.a3.fin) { const i = SV.Scene.caseA(x, y, st.a3.g); if (i === A3.MUR) { toucher037('relief'); return; } if (i >= 0) { const n = A3.appeler(st, i); if (n) { vib(); UI.maj(true); } retour(n ? SV.ent(n) + pl(n, ' rupture') : 'Case pas assez chargée'); } return; }
      if (st.acte === 5 && st.a5) { const l = A5.geste(st); if (l) { SV.dire(st, l); return; } }
      if (z && Math.hypot(x - z.x, y - z.y) < z.r) toucher037(st.acte === 1 ? (st.a1.nuit > 0 ? 'nuit' : SV.a(st, 'debout') ? 'debout' : 'salle') : st.scene === 'graphe' ? 'graphe' : st.scene === 'ciel' ? 'ciel' : st.scene === 'aube' ? 'ciel' : 'salle');
    });
    /* Un clic ne compte que si le doigt s'est posé sur le même bouton : la page peut bouger entre les deux. */
    let pose = null; const bt = D.bouton;
    document.addEventListener('pointerdown', e => { pose = bt(e); avant = coup; coup = performance.now(); }, true);
    document.addEventListener('click', e => { if (e.isTrusted && e.detail > 0 && bt(e) !== pose) { e.stopPropagation(); e.preventDefault(); } }, true);
    g.addEventListener('resize', () => { SV.Scene.mesurer(); });
    SV.on('ligne', recevoir);
  };
  function toucher037(ou) {
    if (st.fini || (st.acte === 1 && st.a1.phase === 'rouleau' && st.a1.n < 37) || st.scene === 'tous') return; const f = st.drap.fond || 'la';
    if (f === 'close') return; if (f === 'livre') { if (!st.drap.t037 || st.joue - st.drap.t037 > 4) { st.drap.t037 = st.joue; SV.dire(st, 'La dernière page n’a pas été lue.'); } return; }
    if (st.acte === 5) return;
    if (st.drap.t037 && st.joue - st.drap.t037 < 3) return; st.drap.t037 = st.joue; const L = SV.TXT.A037[ou] || SV.TXT.A037.salle, k = 'i037' + ou, i = st.drap[k] || 0; if (i < L.length) { SV.dire(st, L[i]); st.drap[k] = i + 1; vib(); }
  }
})(globalThis);
