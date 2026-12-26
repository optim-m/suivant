/* SUIVANT — les doigts. Chaque toucher est suivi seul, du contact au lever : l'événement « click » se perd quand deux doigts
   se chevauchent ou quand le doigt glisse. Vibration par vrai appui, ni loupe ni sélection. */
(function (g) {
  'use strict';
  const SV = g.SV, D = SV.Doigts = {}, doc = document;
  const TACT = 'ontouchstart' in g;                                                             // au doigt, on compte les touchers ; à la souris, les clics
  const INTER = 'switch' in HTMLInputElement.prototype || !!g.__inter;                            // interrupteur natif : Safari 17.4 et après
  const t_ = () => performance.now();

  /* ---------- le voile ----------
     Un voile transparent couvre chaque bouton. Le texte peut changer sous le doigt, le voile reste : le lever du doigt n'est jamais perdu.
     Il porte l'interrupteur natif, seule source de vibration sur iPhone, et seulement sous un vrai appui.
     direct : l'interrupteur est sous le doigt (boutons fixes). Sinon il est derrière une étiquette, pour que la page défile encore. */
  const DIRECT = '#suivant,#porte,#menu,#panneau .pt,.pas button,.lots button,.rep,#ffermer,#fin button,#pret button,#rep0';
  let vibre = true;
  function voile(b, direct) {
    let v = b._voile; if (v) { if (v.parentNode !== b) b.appendChild(v); return v; }
    v = b._voile = doc.createElement(direct ? 'span' : 'label'); v.className = 'voile' + (direct ? ' direct' : ''); v.setAttribute('aria-hidden', 'true');
    if (INTER) {
      const i = v._i = doc.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; i.disabled = !vibre;
      if (!direct) {                                                                             // l'étiquette a déjà donné son clic ; un lecteur d'écran, lui, ne donne que celui de l'interrupteur
        let deja = false; v.addEventListener('click', e => { if (e.target === v) { deja = true; setTimeout(() => { deja = false; }); } });
        i.addEventListener('click', e => { if (deja) e.stopPropagation(); });
      }
      v.appendChild(i);
    }
    b.appendChild(v); return v;
  }
  D.voile = voile;
  D.vibration = function (oui) { vibre = !!oui; doc.body.classList.toggle('sans-vib', !vibre); for (const i of doc.querySelectorAll('.voile input')) i.disabled = !vibre; };
  const couvrir = n => { if (n.nodeType !== 1) return; const L = n.tagName === 'BUTTON' ? [n] : n.querySelectorAll('button'); for (const b of L) voile(b, b.matches(DIRECT)); };
  /* Le bouton touché, même si le doigt est sur son voile. */
  D.bouton = e => { const c = e.target && e.target.closest ? e.target.closest('button,textarea,input,.fond') : null; return c && c.closest('.voile') ? c.closest('button') : c; };

  /* ---------- suivre un doigt ---------- */
  const actifs = new Set();
  function suivre(t, bouge, fin) {
    const c = t.target, id = t.identifier, o = { passive: true }, q = e => { for (const z of e.changedTouches) if (z.identifier === id) return z; return null; };
    const p = { fin: (z, annule) => { if (!actifs.delete(p)) return; for (const n of ['touchmove', 'touchend', 'touchcancel']) c.removeEventListener(n, n === 'touchmove' ? m : f); fin(z, annule); }, id };
    const m = e => { const z = q(e); if (z && bouge) bouge(z); }, f = e => { const z = q(e); if (z) p.fin(z, e.type === 'touchcancel'); };
    c.addEventListener('touchmove', m, o); c.addEventListener('touchend', f, o); c.addEventListener('touchcancel', f, o); actifs.add(p); return p;
  }
  /* Un doigt dont le système n'a jamais annoncé le lever (appel, bascule vers une autre app) est lâché. */
  D.lacher = () => { for (const p of [...actifs]) p.fin(null, true); };
  doc.addEventListener('touchstart', e => { if (actifs.size) { const S = new Set([...e.touches].map(t => t.identifier)); for (const p of [...actifs]) if (!S.has(p.id)) p.fin(null, true); } }, { capture: true, passive: true });
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) D.lacher(); }); g.addEventListener('blur', D.lacher);

  /* ---------- bouton tenu ----------
     contact(n) à chaque doigt posé, leve(reste) à chaque doigt levé. */
  D.tenir = function (b, contact, leve) {
    let n = 0, dernier = -1e9, souris = false; b._doigts = 1;
    b.addEventListener('touchstart', e => { for (const t of e.changedTouches) { if (!b.contains(t.target)) continue; n++; dernier = t_(); suivre(t, null, () => { n = Math.max(0, n - 1); dernier = t_(); leve(n); }); contact(n); } }, { passive: true });
    b.addEventListener('pointerdown', e => { if (e.button || TACT && e.pointerType === 'touch') return; e.preventDefault(); if (souris) return; souris = true; try { b.setPointerCapture(e.pointerId); } catch (x) { } contact(1); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, e => { if (!souris || TACT && e.pointerType === 'touch') return; souris = false; dernier = t_(); leve(0); });
    /* clavier et lecteur d'écran : un clic que ni doigt ni souris n'a produit */
    b.addEventListener('click', () => { if (t_() - dernier < 800) return; contact(1); leve(0); });
    b.addEventListener('contextmenu', e => e.preventDefault());
  };

  /* ---------- bouton répété ----------
     fn(suite) à chaque toucher bref, doigt par doigt, au lever : défiler n'achète rien. Avec rep, garder le doigt posé continue ; fn rend false pour arrêter. */
  const suivis = new Set(); let defile = -1e9, avant = null, ici = null;
  /* Où, quand et sur quoi le doigt s'est posé, cette fois et la fois d'avant. */
  doc.addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (!t) return; avant = ici; ici = { x: t.clientX, y: t.clientY, t: t_(), b: D.bouton(e) }; }, { capture: true, passive: true });
  /* Le doigt tape au même endroit, mais un autre bouton vient de s'y glisser : ce toucher visait le précédent. */
  const glissee = b => {
    if (!(avant && ici && avant.b !== b && ici.t - avant.t < 700 && ici.t - (b._bT || -1e9) < 400)) return false;
    const r = b.getBoundingClientRect(); return avant.x >= r.left - 8 && avant.x <= r.right + 8 && avant.y >= r.top - 8 && avant.y <= r.bottom + 8;
  };
  doc.addEventListener('scroll', e => { if (e.target.id === 'panneau' || e.target.id === 'fcorps') defile = t_(); }, { capture: true, passive: true });
  const eclat = b => { b.classList.remove('pris'); void b.offsetWidth; b.classList.add('pris'); };
  D.toucher = function (b, fn, rep) {
    let dernier = -1e9, poses = 0; b._doigts = 1; suivis.add(b);
    const agir = suite => { const r = fn(suite); if (b.isConnected && r !== false) eclat(b); return r; };
    b.addEventListener('touchstart', e => {
      for (const t of e.changedTouches) {
        if (!b.contains(t.target)) continue;
        const a = t_(), pan = b.closest('#panneau,#fcorps'), s0 = pan ? pan.scrollTop : 0, x0 = t.clientX, y0 = t.clientY; let n = 0, tm = 0, glisse = false;
        const mort = glissee(b) || pan && a - defile < 90;                                        // le doigt qui arrête un défilement n'achète rien
        const parti = z => { const r = b.getBoundingClientRect(); return !b.isConnected || pan && Math.abs(pan.scrollTop - s0) > 3 || pan && pan.scrollHeight > pan.clientHeight + 2 && Math.abs(z.clientY - y0) > 12 || z.clientX < r.left - 14 || z.clientX > r.right + 14 || z.clientY < r.top - 14 || z.clientY > r.bottom + 14; };
        const tic = () => { if (glisse || !b.isConnected || pan && Math.abs(pan.scrollTop - s0) > 3) return; n++; if (agir(n > 1) !== false) tm = setTimeout(tic, Math.max(70, 170 - n * 8)); };
        poses++; if (!mort) { b.classList.add('appuye'); if (rep) tm = setTimeout(tic, 420); }
        /* L'interrupteur natif garde le geste pour lui : le panneau suit le doigt à la main, sauf si le système le fait déjà défiler. */
        let tire = pan && vibre && b._voile && b._voile._i && b._voile.classList.contains('direct'), mien = s0;
        const tirer = z => { if (!tire || !glisse && Math.abs(z.clientY - y0) <= 12) return; if (Math.abs(pan.scrollTop - mien) > 2) { tire = false; return; } pan.scrollTop = s0 + y0 - z.clientY; mien = pan.scrollTop; };
        suivre(t, z => { tirer(z); if (!glisse && (parti(z) || Math.hypot(z.clientX - x0, z.clientY - y0) > 26)) { glisse = parti(z); clearTimeout(tm); } }, (z, annule) => {
          clearTimeout(tm); dernier = t_(); if (!--poses) b.classList.remove('appuye'); if (annule || mort || n || glisse || !z || parti(z)) return; agir(false);
        });
      }
    }, { passive: true });
    b.addEventListener('click', () => { if (t_() - dernier > 800) agir(false); });
    b.addEventListener('contextmenu', e => e.preventDefault());
  };
  /* Après chaque mise à jour du panneau : quels boutons ont bougé ? */
  D.releve = function (pan) {
    const a = t_(), p = pan.getBoundingClientRect(), s = pan.scrollTop;
    for (const b of suivis) {
      if (!b.isConnected) { suivis.delete(b); continue; } if (!pan.contains(b)) continue;
      const r = b.getBoundingClientRect(), y = r.top - p.top + s, x = r.left; if (!r.width) { b._x = undefined; continue; }
      if (b._x === undefined || Math.abs(y - b._y) > 8 || Math.abs(x - b._x) > 8 && Math.abs(r.right - b._d) > 8) b._bT = a; b._x = x; b._y = y; b._d = r.right;
    }
  };

  /* ---------- ni loupe, ni sélection, ni barre d'édition ----------
     « user-select: none » ne suffit pas : un double toucher tenu ouvre la loupe. Le système ne garde que ce qui lui sert ici : défiler, cliquer, faire vibrer. */
  let tapT = -1e9, tapX = 0, tapY = 0, tapB = null; const poses = new Map(), champ = c => !!(c && c.closest && c.closest('textarea.ouvert,input[type=range]'));
  const elem = e => e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
  doc.addEventListener('touchstart', e => {
    const t = e.changedTouches[0], c = elem(e), a = t_(), n = e.touches.length; if (n === e.changedTouches.length) poses.clear(); if (!t || !c) return;
    if (n > 2 && e.cancelable) e.preventDefault(); if (c.closest('textarea.ouvert')) return;
    const b = c.closest('button,.fond'), clic = b && !b._doigts ? b : null, v = c.closest('.voile'), direct = v && v.classList.contains('direct') && vibre && INTER, d = { x: t.clientX, y: t.clientY, t: a, b: null, c: b }; poses.set(t.identifier, d);
    const encore = a - tapT < 500 && Math.hypot(t.clientX - tapX, t.clientY - tapY) < 44, vide = !c.closest('button,.fond,#panneau,#fcorps,#carte,#fin');      // vide : rien à défiler ni à cliquer
    if (e.cancelable && (n > 2 || !direct && (encore || vide || n > 1 && (clic || !c.closest('#panneau,#fcorps'))))) { e.preventDefault(); d.b = encore && b && tapB && b !== tapB && b.parentNode !== tapB.parentNode ? null : clic; }      // le deuxième doigt peut encore faire défiler ; le second toucher d'une rafale ne vaut pas pour ce qui vient de s'ouvrir dessous
  }, { capture: true, passive: false });
  doc.addEventListener('touchend', e => {
    const t = e.changedTouches[0], d = t && poses.get(t.identifier), a = t_(); if (!d) return; poses.delete(t.identifier);
    if (Math.hypot(t.clientX - d.x, t.clientY - d.y) > 12) { tapT = -1e9; return; }
    tapT = a - d.t > 450 ? -1e9 : a; tapX = t.clientX; tapY = t.clientY; tapB = d.c; if (d.b && d.b.getClientRects().length) d.b.click();      // le système ne donnera pas ce clic : on le donne, si le bouton est toujours affiché
  }, { capture: true, passive: true });
  /* La barre « Annuler, Couper, Copier, Coller » d'iOS sort sous trois doigts dès que la page a une saisie à annuler. Rien n'est donc saisi par le système :
     le texte collé est posé par le jeu, ce qui ne laisse pas d'étape à annuler. */
  const ecrire = (c, s) => { c.value = s || ''; c.dispatchEvent(new Event('colle')); };
  const saisie = e => e.target && e.target.tagName === 'TEXTAREA' && !e.target.readOnly ? e.target : null;
  doc.addEventListener('paste', e => { const c = saisie(e); e.preventDefault(); if (c && e.clipboardData) ecrire(c, e.clipboardData.getData('text/plain')); }, true);
  doc.addEventListener('beforeinput', e => { const c = saisie(e); e.preventDefault(); if (c && /Paste|Drop|Replacement/.test(e.inputType)) ecrire(c, e.data || e.dataTransfer && e.dataTransfer.getData('text/plain')); }, true);
  for (const n of ['cut', 'drop', 'dragstart']) doc.addEventListener(n, e => e.preventDefault(), true);
  doc.addEventListener('selectstart', e => { if (!champ(elem(e))) e.preventDefault(); });
  doc.addEventListener('contextmenu', e => { if (!champ(elem(e))) e.preventDefault(); });
  doc.addEventListener('gesturestart', e => e.preventDefault()); doc.addEventListener('dblclick', e => { if (!champ(elem(e))) e.preventDefault(); }, { passive: false });

  /* ---------- renoncer ----------
     L'interrupteur natif donne son clic même si le doigt est parti ailleurs ou si le système a repris le geste : ce clic-là est retiré. */
  const depart = new Map(); let rate = null, rateT = -1e9;
  doc.addEventListener('touchstart', e => { if (e.touches.length === e.changedTouches.length) depart.clear(); for (const t of e.changedTouches) depart.set(t.identifier, { x: t.clientX, y: t.clientY }); }, { capture: true, passive: true });
  for (const n of ['touchend', 'touchcancel']) doc.addEventListener(n, e => {
    const b = D.bouton(e); if (!b) return; const r = b.getBoundingClientRect();
    for (const t of e.changedTouches) {
      const d = depart.get(t.identifier), x = t.clientX, y = t.clientY; depart.delete(t.identifier);
      if (n === 'touchcancel' || d && Math.hypot(x - d.x, y - d.y) > 26 || x < r.left - 14 || x > r.right + 14 || y < r.top - 14 || y > r.bottom + 14) { rate = b; rateT = t_(); }
    }
  }, { capture: true, passive: true });
  doc.addEventListener('click', e => { if (t_() - rateT < 60 && D.bouton(e) === rate) { e.stopPropagation(); e.preventDefault(); } }, true);

  D.init = function () { couvrir(doc.body); new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) couvrir(n); }).observe(doc.body, { childList: true, subtree: true }); };
})(globalThis);
