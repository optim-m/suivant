/* SUIVANT — dessin : la salle, la façade, le réseau, le relief, le ciel, la dernière salle. */
(function (g) {
  'use strict';
  const SV = g.SV, C = SV.clamp, SC = SV.Scene = {};
  const JAUNE = '#f5b400';                            // réservé à A-037, dans tout le jeu
  SC.JAUNE = JAUNE;
  let cv, cx, W = 390, H = 180, dpr = 1, T = 0;
  const hasard = SV.rng(37);

  SC.init = function (c) { cv = c; cx = c.getContext('2d'); };
  SC.mesurer = function () {
    if (!cv) return;
    const r = cv.parentElement.getBoundingClientRect();
    const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
    const d = Math.min(3, g.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr && cv.width === Math.round(w * d)) return;
    W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; tuile = null; gens.forEach(p => { p.vu = 0; });
  };
  SC.dim = () => ({ W, H });

  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  const F = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  /* ------------------------------------------------ personnages */
  const MANTEAUX = ['#2f4a63', '#8a4b3c', '#5d6b57', '#6b5a7a', '#39434a', '#a0705a', '#4d7a78', '#7d3f4d', '#8d97a0', '#54452f'];
  const PEAUX = ['#e9c6a6', '#c99a74', '#8d5f42', '#f0d3b8', '#6d472f'], CHEV = ['#2a211b', '#5a3a22', '#8f8f8c', '#c7b9a2', '#1c1c1f', '#7a4a2c'];
  function perso(c, x, y, k, p, pose, ph) {
    /* x,y : pieds ; k : échelle ; pose : 'debout' | 'marche' | 'assis' */
    const h = k * (p.t || 1), assis = pose === 'assis';
    c.save(); c.translate(x, y); if (p.g) c.scale(-1, 1);
    const L = assis ? 7 * h : 9 * h;
    c.strokeStyle = p.pant; c.lineWidth = 2.6 * h; c.lineCap = 'round';
    if (assis) { c.beginPath(); c.moveTo(-1 * h, -8 * h); c.lineTo(4.5 * h, -8 * h); c.lineTo(4.5 * h, -0.5 * h); c.stroke(); }
    else {
      const a = pose === 'marche' ? Math.sin(ph * 9) * 3 * h : 1.6 * h;
      c.beginPath(); c.moveTo(0, -L); c.lineTo(a, -0.5 * h); c.moveTo(0, -L); c.lineTo(-a, -0.5 * h); c.stroke();
    }
    const by = assis ? -8 * h : -L;
    c.fillStyle = p.col; rr(c, -4 * h, by - 11 * h, 8 * h, 12.5 * h, 3.4 * h); c.fill();
    c.fillStyle = 'rgba(0,0,0,.13)'; rr(c, -4 * h, by - 11 * h, 3 * h, 12.5 * h, 3 * h); c.fill();
    c.fillStyle = p.peau; c.beginPath(); c.arc(0.6 * h, by - 14.6 * h, 3.6 * h, 0, 7); c.fill();
    c.fillStyle = p.chev; c.beginPath(); c.arc(0, by - 15.6 * h, 3.8 * h, 2.6, 6.2); c.fill();
    if (p.long) { rr(c, -4 * h, by - 16.2 * h, 3 * h, 8 * h, 1.5 * h); c.fill(); }
    if (p.chap) { c.fillStyle = '#22282c'; c.fillRect(-5.6 * h, by - 18 * h, 11.6 * h, 1.6 * h); rr(c, -3.6 * h, by - 22 * h, 7.4 * h, 5 * h, 1.4 * h); c.fill(); }
    if (p.livre) { c.fillStyle = '#fffdf4'; c.save(); c.translate(6.2 * h, by - 5.4 * h); c.rotate(-0.25); c.fillRect(-2.6 * h, -1.8 * h, 5.6 * h, 3.6 * h); c.fillStyle = '#9a8f77'; c.fillRect(0, -1.8 * h, 0.6 * h, 3.6 * h); c.restore(); }
    c.restore();
  }
  const A037 = { col: JAUNE, pant: '#33404a', peau: '#e9c6a6', chev: '#3a2519', long: 1, livre: 1, t: 1, g: 1 };
  const VOUS = { col: '#3f7d68', pant: '#24302b', peau: '#d9e4de', chev: '#24302b', t: 1.02, g: 1 };
  const ELLE = { col: '#7d3f4d', pant: '#33404a', peau: '#c99a74', chev: '#1c1c1f', long: 1, t: 1.02, g: 1 };
  let graine = 1;
  function nouveau() {
    const r = Math.random; graine++;
    return { col: MANTEAUX[(r() * MANTEAUX.length) | 0], pant: r() < 0.5 ? '#2c333a' : '#4a4038', peau: PEAUX[(r() * PEAUX.length) | 0], chev: CHEV[(r() * CHEV.length) | 0], long: r() < 0.4, t: 0.86 + r() * 0.24, g: 1 };
  }

  /* ------------------------------------------------ la salle (palier 0) */
  let gens = [], ficusPousse = 0, dernierNum = 'A-000', flash = 0, porteO = 0, estrade = 0;
  SC.numero = n => { if (n !== dernierNum) { dernierNum = n; flash = 1; } };
  SC.vider = () => { gens = []; };
  const sol = () => H - 14;
  const xChaise = i => W * 0.36 + (i % 6) * Math.min(26, W * 0.062) + (i >= 6 ? 9 : 0);
  const yChaise = i => i >= 6 ? sol() + 6 : sol() - 12;
  const X037 = () => W * 0.36 + 6 * Math.min(26, W * 0.062) + 16;

  function fondSalle(c, o) {
    const s = sol(), mur = H * 0.62;
    F(c, o.m1 || '#dde7da', 0, 0, W, mur); F(c, o.m2 || '#8db59c', 0, mur * 0.7, W, mur * 0.3 + 2); F(c, o.m3 || '#5f8d74', 0, mur * 0.7 - 3, W, 3);
    F(c, o.sol || '#cfc8b4', 0, mur, W, H - mur);
    c.strokeStyle = 'rgba(80,70,40,.13)'; c.lineWidth = 1; c.beginPath();
    for (let i = -6; i <= 6; i++) { c.moveTo(W / 2 + i * W * 0.1, mur); c.lineTo(W / 2 + i * W * 0.24, H); }
    c.moveTo(0, mur + (H - mur) * 0.4); c.lineTo(W, mur + (H - mur) * 0.4); c.stroke();
    F(c, 'rgba(0,0,0,.12)', 0, mur, W, 2);
    /* guichet */
    const gx = W * 0.045, gw = W * 0.2, gy = H * 0.2;
    F(c, '#f4f6ef', gx - 4, gy - 4, gw + 8, mur - gy + 4); F(c, '#355f50', gx, gy, gw, mur - gy);
    F(c, '#b9d6cd', gx + 4, gy + 4, gw - 8, mur * 0.7 - gy + 4);
    if (o.agent) {
      const ax = gx + gw * 0.5, ay = mur * 0.7 + 4, k = H / 190;
      c.fillStyle = '#7b8f86'; rr(c, ax - 10 * k, ay - 20 * k, 20 * k, 22 * k, 6 * k); c.fill();
      c.fillStyle = '#ecccae'; c.beginPath(); c.arc(ax, ay - 25 * k, 6 * k, 0, 7); c.fill();
      c.fillStyle = '#a9a49a'; c.beginPath(); c.arc(ax, ay - 27 * k, 6.4 * k, 3, 6.4); c.fill(); c.beginPath(); c.arc(ax, ay - 34 * k, 3 * k, 0, 7); c.fill();
    }
    F(c, 'rgba(255,255,255,.35)', gx + 7, gy + 6, 4, mur * 0.7 - gy); F(c, '#2a4a3f', gx - 6, mur * 0.72, gw + 12, 6); F(c, '#4a7a68', gx - 2, mur * 0.72 + 6, gw + 4, mur - mur * 0.72 + 8);
    /* afficheur */
    const tn = String(o.num === undefined ? dernierNum : o.num), lg = tn.length > 8, dx = gx + gw + (lg ? 8 : 14), dw = lg ? Math.min(Math.max(112, W * 0.6 - 18 - dx), W * 0.6 - 15 - dx) : Math.max(70, W * 0.2);
    F(c, '#1b201e', dx, gy - 6, dw, 25); c.fillStyle = flash > 0 && (T * 6 | 0) % 2 ? '#ffb3a8' : '#ff4a38'; c.font = '700 ' + (lg ? Math.min(13, (dw - 6) / tn.length / 0.6) : 16) + 'px "B612 Mono",ui-monospace,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(tn, dx + dw / 2, gy + 7.5);
    /* horloge */
    const hx = W * 0.6, hy = gy + 8; c.fillStyle = '#fbfaf5'; c.beginPath(); c.arc(hx, hy, 12, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = '#2b3a34'; c.stroke();
    if (!o.sansAiguilles) { const m = o.heure || 0; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.sin(m / 30 * Math.PI) * 9, hy - Math.cos(m / 30 * Math.PI) * 9); c.moveTo(hx, hy); c.lineTo(hx + Math.sin(m / 360 * Math.PI) * 6, hy - Math.cos(m / 360 * Math.PI) * 6); c.stroke(); }
    /* affiche */
    F(c, '#f6f4ea', W * 0.68, gy - 2, 22, 30); F(c, '#a9b7ad', W * 0.68 + 4, gy + 4, 14, 2); F(c, '#a9b7ad', W * 0.68 + 4, gy + 9, 14, 2); F(c, '#a9b7ad', W * 0.68 + 4, gy + 14, 9, 2);
    /* porte */
    const px = W * 0.86, pw = W * 0.115, py = H * 0.16;
    F(c, '#f4f6ef', px - 5, py - 5, pw + 10, mur - py + 5); F(c, o.dehors || '#cfe4ea', px, py, pw, mur - py);
    if (o.foule) for (let i = 0; i < Math.min(9, o.foule); i++) { const p = FOULE[i]; c.globalAlpha = 0.85; perso(c, px + 6 + (i * 13) % (pw - 10), mur + 1 - (i % 3), H / 190 * 0.78, p, 'debout', 0); c.globalAlpha = 1; }
    const o1 = pw * (1 - C(porteO, 0, 1) * 0.82);
    F(c, 'rgba(53,95,80,.94)', px, py, o1, mur - py); F(c, '#bcd8d2', px + o1 * 0.18, py + 7, o1 * 0.64, (mur - py) * 0.45); F(c, '#e6d9a8', px + o1 - 5, py + (mur - py) * 0.6, 3, 9);
  }
  const FOULE = Array.from({ length: 9 }, () => { const r = hasard; return { col: MANTEAUX[(r() * 10) | 0], pant: '#2c333a', peau: PEAUX[(r() * 5) | 0], chev: CHEV[(r() * 6) | 0], long: r() < 0.4, t: 0.9 + r() * 0.2, g: 1 }; });
  function chaise(c, x, y, k, col) { c.strokeStyle = col || '#46564e'; c.lineWidth = 1.8 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 5 * k, y - 18 * k); c.lineTo(x + 5 * k, y); c.moveTo(x + 5 * k, y - 8 * k); c.lineTo(x - 5 * k, y - 8 * k); c.lineTo(x - 5 * k, y); c.stroke(); c.fillStyle = col || '#5c7469'; rr(c, x - 6 * k, y - 9.5 * k, 12 * k, 2.8 * k, 1); c.fill(); rr(c, x + 3.6 * k, y - 19 * k, 2.8 * k, 9 * k, 1); c.fill(); }
  function ficus(c, x, y, k) {
    c.fillStyle = '#8a4b3c'; c.beginPath(); c.moveTo(x - 7 * k, y - 12 * k); c.lineTo(x + 7 * k, y - 12 * k); c.lineTo(x + 5 * k, y); c.lineTo(x - 5 * k, y); c.fill(); c.fillStyle = '#a45f4b'; c.fillRect(x - 8 * k, y - 14 * k, 16 * k, 3.4 * k);
    c.strokeStyle = '#5a4630'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(x, y - 13 * k); c.quadraticCurveTo(x + 2 * k, y - 26 * k, x - 1 * k, y - 38 * k); c.stroke();
    const f = [[-7, -24, 0.6], [7, -28, -0.7], [-8, -33, 0.3], [8, -37, -0.4], [-4, -43, 1], [4, -45, -1.1], [0, -31, 0], [-10, -40, 0.4], [10, -45, -0.6]];
    for (let i = 0; i < f.length; i++) { c.save(); c.translate(x + f[i][0] * k, y + f[i][1] * k); c.rotate(f[i][2] + Math.sin(T * 0.6 + i) * 0.03); c.fillStyle = i % 2 ? '#3f8a5c' : '#2f6e4a'; c.beginPath(); c.ellipse(0, 0, 7.4 * k, 3.9 * k, 0.4, 0, 7); c.fill(); c.restore(); }
  }

  let assises = 11;                                   // 6 au départ, 11 après l'achat des chaises ; la dernière est à part
  function placer(i, chaises) {
    /* place i dans la salle : chaises d'abord, puis une file debout */
    const n = chaises ? assises : 0;
    if (i < n) return { x: xChaise(i), y: yChaise(i), pose: 'assis' };
    const j = i - n, col = j % 9, r = (j / 9) | 0;
    return { x: W * 0.28 + col * W * 0.058 + (r % 2) * 9 + (chaises ? 0 : 6), y: sol() + (chaises ? 1 : -6) + (r % 4) * 4 - (chaises ? 22 * (r === 0 ? 1 : 0) : 0), pose: 'debout' };
  }
  function salle(st, dt) {
    const a = st.a1, k = H / 190;
    const rouleau = a.phase === 'rouleau' || a.phase === 'absente';
    const chaises = !SV.a(st, 'debout'); assises = SV.a(st, 'chaises') ? 11 : 6;
    const but = rouleau ? 36 - Math.min(36, a.n) : a.phase === 'fin' ? 0 : Math.min(46, Math.round(a.L < 1 ? Math.ceil(a.L - 0.3) : a.L));
    const ici = gens.filter(p => p.et !== 'part');
    let n = ici.length;
    while (n < but && gens.length < 90) { const p = nouveau(); p.x = rouleau ? 0 : W * 0.92; p.y = H * 0.63; p.et = 'entre'; if (rouleau || !p) { const q = placer(n, chaises); p.x = q.x; p.y = q.y; } gens.push(p); ici.push(p); n++; if (!rouleau) porteO = 1; }
    while (n > but) { const p = ici.shift(); p.et = 'part'; p.et2 = a.nuit > 0 || a.phase === 'fin' ? 1 : 0; p.ph = 0; n--; }
    ici.forEach((p, i) => { p.pl = placer(i, chaises); });
    if (flash > 0) flash -= dt; porteO = Math.max(0, porteO - dt * 1.4);
    const heure = rouleau ? 480 : 480 + (a.tj / 480) * 540;
    fondSalle(cx, { agent: a.c > 0 && !a.nuit, heure, num: rouleau || a.p === 0 ? undefined : dernierNum, foule: a.dehors > 0 ? 2 + a.dehors / Math.max(1, SV.A1.lam(st)) / 3 : (a.ctrl ? 1 : 0) });
    const X = X037(), Y = sol() - 12;
    if (SV.a(st, 'ficus')) ficus(cx, W * 0.30, sol() - 16, k);
    if (chaises) { for (let i = 0; i < 6; i++) chaise(cx, xChaise(i), yChaise(i), k); chaise(cx, X, Y, k); }
    dessinerAuFond(st, X, Y, k, chaises);
    const D = [];
    for (let i = gens.length - 1; i >= 0; i--) {
      const p = gens[i];
      if (p.et === 'part') {
        p.ph += dt; const tx = p.et2 || p.ph > 1.1 ? W * 1.04 : W * 0.2, ty = p.et2 ? H * 0.64 : sol() + 3, v = (p.et2 ? 170 : 210) * dt;
        const d = Math.hypot(tx - p.x, ty - p.y); p.g = tx < p.x;
        if (d < v || p.ph > 4) { gens.splice(i, 1); continue; } p.x += (tx - p.x) / d * v; p.y += (ty - p.y) / d * v; p.pose = 'marche'; D.push(p); continue;
      }
      const q = p.pl, d = Math.hypot(q.x - p.x, q.y - p.y), v = 150 * dt;
      if (d > 2) { p.ph = (p.ph || 0) + dt; p.g = q.x < p.x; if (d <= v) { p.x = q.x; p.y = q.y; } else { p.x += (q.x - p.x) / d * v; p.y += (q.y - p.y) / d * v; } p.pose = 'marche'; } else { p.pose = q.pose; p.g = 1; }
      D.push(p);
    }
    D.sort((u, v) => u.y - v.y);
    let rang2 = false;
    for (const p of D) {
      if (chaises && !rang2 && p.y > sol() + 2) { rang2 = true; for (let i = 6; i < assises; i++) chaise(cx, xChaise(i), yChaise(i), k); }
      perso(cx, p.x, p.y, k, p, p.pose, p.ph || 0);
    }
    if (chaises && !rang2) for (let i = 6; i < assises; i++) chaise(cx, xChaise(i), yChaise(i), k);
    if (a.ctrl && a.ctrl.on) perso(cx, W * 0.8, sol() - 4, k * 1.05, { col: '#30363b', pant: '#22282c', peau: PEAUX[0], chev: '#555', chap: 1, t: 1.05, g: 1 }, 'debout', 0);
    if (a.nuit > 0) { const o = C(Math.min(4.2 - a.nuit, a.nuit) * 1.6, 0, 1); cx.fillStyle = 'rgba(6,12,14,' + (0.93 * o) + ')'; cx.fillRect(0, 0, W, H); if ((st.drap.fond || 'la') !== 'close') { cx.globalAlpha = o * 0.8; cx.fillStyle = JAUNE; cx.beginPath(); cx.arc(X, Y - 15 * k, 2.4, 0, 7); cx.fill(); cx.globalAlpha = 1; } }
    zone037 = { x: X, y: Y - 14 * k, r: 26 };
  }
  function dessinerAuFond(st, X, Y, k, chaises) {
    const f = st.drap.fond || 'la';
    if (f === 'la') perso(cx, X, Y, k, A037, chaises ? 'assis' : 'debout', 0);
    else if (f === 'livre' && chaises) { cx.fillStyle = JAUNE; cx.save(); cx.translate(X - 1, Y - 11 * k); cx.rotate(-0.1); cx.fillRect(-5 * k, -2 * k, 9 * k, 3 * k); cx.fillStyle = '#fffdf4'; cx.fillRect(-4.4 * k, -1.2 * k, 7.8 * k, 1.2 * k); cx.restore(); }
  }
  let zone037 = null; SC.zone037 = () => zone037;

  /* ------------------------------------------------ la façade (paliers 1 à 4) */
  let tuile = null, zoom = null;
  const GRILLES = [[1, 1], [3, 2], [6, 4], [12, 8], [24, 16]];
  SC.palier = p => { zoom = { p, t: 0 }; };
  function facade(st, dt, p, alpha) {
    const a = st.a1, [nx, ny] = GRILLES[p], tw = W / nx, th = H / ny, c = cx;
    const charge = C(a.rho, 0, 1), dens = C(a.L / (a.c * 3 + 1), 0, 1.6), deb = SV.a(st, 'debout'), fic = SV.a(st, 'ficus');
    if (!tuile || tuile.p !== p || tuile.deb !== deb || tuile.fic !== fic || tuile.W !== W || tuile.H !== H) {
      tuile = { p, deb, fic, W, H, S: [] }; const r = SV.rng(100 + p);
      for (let i = 0; i < nx * ny; i++) tuile.S.push({ q: r(), c: Array.from({ length: 12 }, () => [r(), r(), MANTEAUX[(r() * 10) | 0]]), n: 0 });
    }
    F(c, '#40685a', 0, 0, W, H);
    const m = p < 3 ? 2 : p === 3 ? 1 : 0.5;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const s = tuile.S[j * nx + i], x = i * tw + m, y = j * th + m, w = tw - 2 * m, h = th - 2 * m;
      const vise = C(dens * (0.45 + s.q), 0, 1.3); s.n += (vise - s.n) * Math.min(1, dt * 1.5);
      const chaud = C(charge * (0.75 + 0.5 * s.q) - 0.55, 0, 0.45) / 0.45;
      const nuit = a.nuit > 0;
      if (nuit) { F(c, '#0d1a18', x, y, w, h); if (i === nx - 1 && j === ny - 1) pt037(st, x, y, w, h, p); continue; }
      F(c, mel('#dde7da', '#e8c9b4', chaud), x, y, w, h * 0.6); F(c, mel('#8db59c', '#c98d72', chaud), x, y + h * 0.42, w, h * 0.2); F(c, '#cfc8b4', x, y + h * 0.62, w, h * 0.38);
      F(c, '#355f50', x + w * 0.06, y + h * 0.22, w * 0.17, h * 0.5); if (p < 3) F(c, '#bcd8d2', x + w * 0.09, y + h * 0.27, w * 0.11, h * 0.18);
      if (fic && p < 3) { c.fillStyle = '#2f6e4a'; c.beginPath(); c.arc(x + w * 0.3, y + h * 0.52, h * 0.1, 0, 7); c.fill(); F(c, '#8a4b3c', x + w * 0.28, y + h * 0.6, w * 0.04, h * 0.1); }
      const nb = Math.min(12, Math.round(s.n * (p < 3 ? 12 : p === 3 ? 7 : 4)));
      for (let q = 0; q < nb; q++) {
        const z = s.c[q], px = x + w * (0.34 + 0.6 * z[0]), py = y + h * (0.68 + 0.24 * z[1]);
        if (p < 3) { c.fillStyle = z[2]; const u = h * (deb ? 0.2 : 0.15); c.fillRect(px - h * 0.035, py - u, h * 0.075, u); c.fillStyle = PEAUX[q % 5]; c.beginPath(); c.arc(px, py - u - h * 0.03, h * 0.045, 0, 7); c.fill(); }
        else { c.fillStyle = z[2]; const u = p === 3 ? 2 : 1.4; c.fillRect(px, py - u, u, u * 1.5); }
      }
      if (i === nx - 1 && j === ny - 1) pt037(st, x, y, w, h, p);
    }
  }
  function pt037(st, x, y, w, h, p) {
    const f = st.drap.fond || 'la'; const X = x + w * 0.9, Y = y + h * 0.86;
    if (f === 'close') return;
    if (p < 3 && f === 'la') { cx.fillStyle = JAUNE; const u = h * 0.2; cx.fillRect(X - h * 0.045, Y - u, h * 0.09, u); cx.fillStyle = '#3a2519'; cx.beginPath(); cx.arc(X, Y - u - h * 0.03, h * 0.05, 0, 7); cx.fill(); }
    else { const u = Math.max(1.6, h * 0.1); cx.fillStyle = JAUNE; cx.fillRect(X - u / 2, Y - u, u, u); }
    zone037 = { x: X, y: Y - h * 0.1, r: 22 };
  }
  const hexa = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function mel(a, b, t) { const p = hexa(a), q = hexa(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',') + ')'; }
  SC.mel = mel;

  function acte1(st, dt) {
    const a = st.a1;
    if (a.phase === 'fin' && a.tf > 4) {              // la salle se replie en un trait
      const u = C((a.tf - 4) / 4, 0, 1), e = u * u * (3 - 2 * u); fond('#e9ede4');
      cx.save(); cx.translate(0, H / 2); cx.scale(1, Math.max(0.004, 1 - e)); cx.translate(0, -H / 2); if (e < 0.995) facade(st, dt, a.p); cx.restore();
      if (e > 0.9) { F(cx, '#17352b', 0, H / 2 - 1, W, 2); if ((st.drap.fond || 'la') !== 'close') { F(cx, JAUNE, W - 24, H / 2 - 3, 4, 4); zone037 = { x: W - 22, y: H / 2, r: 22 }; } }
      return;
    }
    if (zoom) {
      zoom.t += dt; const u = C(zoom.t / 1.8, 0, 1), e = u * u * (3 - 2 * u), [nx, ny] = GRILLES[zoom.p], [ax, ay] = GRILLES[zoom.p - 1];
      const k = SV.lerp(nx / ax, 1, e), ky = SV.lerp(ny / ay, 1, e);
      cx.save(); cx.translate(W, H); cx.scale(k, ky); cx.translate(-W, -H); facade(st, dt, zoom.p); cx.restore();
      if (u >= 1) zoom = null; return;
    }
    if (a.p === 0 || a.ctrl) salle(st, dt); else facade(st, dt, a.p);      // le contrôleur visite toujours la première salle
  }
  const fond = c => F(cx, c, 0, 0, W, H);

  /* ------------------------------------------------ le réseau */
  const grains = [];
  SC.noeuds = [];                                     // rectangles fournis par l'interface
  let trait = null; SC.trait = t => { trait = t; };
  function reseau(st, dt) {
    const s = st.a2, f = s.f; cx.clearRect(0, 0, W, H);
    cx.strokeStyle = 'rgba(255,255,255,.055)'; cx.lineWidth = 1; cx.beginPath(); for (let x = 13; x < W; x += 26) { cx.moveTo(x, 0); cx.lineTo(x, H); } for (let y = 13; y < H; y += 26) { cx.moveTo(0, y); cx.lineTo(W, y); } cx.stroke();
    const N = SC.noeuds; if (!f || !N.length) return;
    for (let i = 0; i < s.ns; i++) {
      const j = s.r[i]; if (j === null || j >= s.ns || !N[i] || !N[j]) continue;
      const A = N[i], B = N[j], P = courbe(A, B, i, j);
      cx.strokeStyle = 'rgba(159,212,255,.75)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(P.a.x, P.a.y); cx.quadraticCurveTo(P.m.x, P.m.y, P.b.x, P.b.y); cx.stroke();
      const an = Math.atan2(P.b.y - P.m.y, P.b.x - P.m.x); cx.fillStyle = '#9fd4ff'; cx.save(); cx.translate(P.b.x, P.b.y); cx.rotate(an); cx.beginPath(); cx.moveTo(2, 0); cx.lineTo(-9, 5); cx.lineTo(-9, -5); cx.fill(); cx.restore();
      if (Math.random() < dt * (2 + 5 * Math.min(1, f.X[i] / f.mu[i])) && grains.length < 160) grains.push({ i, j, p: 0, v: 0.45 + Math.random() * 0.25, d: Math.random() * 4 - 2 });
    }
    for (let q = grains.length - 1; q >= 0; q--) {
      const z = grains[q]; z.p += z.v * dt; if (z.p >= 1 || s.r[z.i] !== z.j || z.i >= s.ns || !N[z.i] || !N[z.j]) { grains.splice(q, 1); continue; }
      const P = courbe(N[z.i], N[z.j], z.i, z.j), u = z.p, x = (1 - u) * (1 - u) * P.a.x + 2 * u * (1 - u) * P.m.x + u * u * P.b.x, y = (1 - u) * (1 - u) * P.a.y + 2 * u * (1 - u) * P.m.y + u * u * P.b.y;
      cx.fillStyle = '#fff'; cx.fillRect(x - 1.5 + z.d, y - 1.5 + z.d, 3, 3);
    }
    if (trait) { cx.strokeStyle = '#fff'; cx.setLineDash([6, 5]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(trait.x0, trait.y0); cx.lineTo(trait.x, trait.y); cx.stroke(); cx.setLineDash([]); }
    if ((st.drap.fond || 'la') !== 'close') { F(cx, JAUNE, W - 12, H - 12, 4, 4); zone037 = { x: W - 10, y: H - 10, r: 18 }; } else zone037 = null;
  }
  /* Tous les renvois passent par le couloir central : un circuit doit se lire d'un coup d'œil. */
  function courbe(A, B, i, j) {
    const g = A.x < W / 2, h = B.x < W / 2, s = j > i ? 1 : -1, a = { x: g ? A.x + A.w + 2 : A.x - 2, y: A.y + A.h * (0.5 + 0.2 * s) }, b = { x: h ? B.x + B.w + 3 : B.x - 3, y: B.y + B.h * (0.5 - 0.2 * s) };
    return { a, b, m: { x: g === h ? a.x + (g ? 1 : -1) * (s > 0 ? 46 : 30) : (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  }

  /* ------------------------------------------------ le relief */
  const PAL = {
    eau: { f: '#c9d9df', b: ['#2b6c8f', '#4b95b5', '#7bbad0', '#a8d6e2'], h: '#f4fbfd', c: '#1d4d69' },
    vivant: { f: '#dfe3cf', b: ['#4d6b3a', '#6d8c46', '#93ab57', '#bcc573'], h: '#e58ba8', c: '#33492a' },
    roche: { f: '#ddd2c6', b: ['#6b5548', '#8a6f5c', '#a88b74', '#c5ab93'], h: '#e2542d', c: '#443329' },
    noyaux: { f: '#cfcbdc', b: ['#3b3558', '#544d7a', '#746c9d', '#9a93bd'], h: '#c9f4ff', c: '#262140' }
  };
  const vues = { h: new Float32Array(64), ec: new Float32Array(64), q: [], tq: 0 };
  let gout = [], secousse = 0;
  SC.cascade = function (d) { if (vues.q.length < 60) for (const v of d.V) vues.q.push(v); if (d.s > 20) secousse = Math.min(5, d.s / 25); };
  SC.grain = i => { if (gout.length < 50) gout.push({ i, t: 0 }); };
  SC.geo = () => { const n = 8, c = Math.min((W - 20) / n, (H - 34) / n); return { c, x: (W - c * n) / 2, y: (H - c * n) / 2 + 12, n }; };
  /* Une case est plus petite qu'un doigt, et son dessin dépasse d'autant plus qu'elle est chargée : on prend la case chargée la plus proche du toucher. */
  SC.caseA = function (x, y, grille) {
    const G = SC.geo(), i = Math.floor((x - G.x) / G.c), j = Math.floor((y - G.y + 8) / G.c), k = i < 0 || j < 0 || i >= 8 || j >= 8 ? -1 : j * 8 + i; if (!grille || k === SV.A3.MUR) return k;
    let b = k, m = 24; for (let q = 0; q < 63; q++) if (grille[q] >= 4) { const d = Math.hypot(x - G.x - (q % 8 + 0.5) * G.c, y - G.y - ((q >> 3) + 0.5) * G.c + 1.6 + 3.6 * grille[q]); if (d < m) { m = d; b = q; } } return b;
  };
  function relief(st, dt) {
    const a = st.a3, S = SV.A3.STRATES[a.s], P = PAL[S.id], pr = C(a.pr / S.but, 0, 1), G = SC.geo();
    fond(P.f); vues.tq += dt;
    while (vues.q.length && vues.tq > 0.045) { vues.tq -= vues.q.length > 20 ? 0.02 : 0.045; const v = vues.q.shift(); for (const i of v) vues.ec[i] = 1; SV.emit('vague', v.length); }
    if (!vues.q.length) vues.tq = 0;
    secousse = Math.max(0, secousse - dt * 9); const sx = (Math.random() - 0.5) * secousse, sy = (Math.random() - 0.5) * secousse;
    const plat = a.fin ? C(1 - a.fin / 3, 0, 1) : 1, gris = '#9aa7ab';
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const k = j * 8 + i, h = a.g[k], x = G.x + i * G.c + sx, y = G.y + j * G.c + sy;
      vues.h[k] += (h - vues.h[k]) * Math.min(1, dt * 12); vues.ec[k] = Math.max(0, vues.ec[k] - dt * 3.2);
      const v = vues.h[k] * plat, u = 1.6 + v * 3.6 * plat, mur = k === SV.A3.MUR;
      const col = mur ? '#e6e3da' : mel(h >= 4 ? P.h : P.b[C(Math.round(v), 0, 3)], gris, a.fin ? 1 - plat : 0.55 * pr * pr);
      F(cx, P.c, x + 1, y + G.c - 2 - u, G.c - 2, u + 1); cx.fillStyle = col; cx.fillRect(x + 1, y + 1 - u, G.c - 2, G.c - 3);
      if (h >= 4 && !mur && !a.fin) { cx.strokeStyle = 'rgba(0,0,0,.35)'; cx.lineWidth = 1.5; cx.strokeRect(x + 4, y + 4 - u, G.c - 8, G.c - 9); if (h > a.R - 2) { cx.fillStyle = 'rgba(0,0,0,' + (0.25 + 0.2 * Math.sin(T * 9)) + ')'; cx.fillRect(x + G.c / 2 - 3, y + G.c / 2 - 4 - u, 6, 6); } }
      if (vues.ec[k] > 0) { cx.fillStyle = 'rgba(255,255,255,' + vues.ec[k] * 0.85 + ')'; cx.fillRect(x + 1, y + 1 - u, G.c - 2, G.c - 3); }
      if (mur && (st.drap.fond || 'la') !== 'close') { F(cx, JAUNE, x + G.c / 2 - 2, y + G.c / 2 - 4, 4, 4); zone037 = { x: x + G.c / 2, y: y + G.c / 2, r: G.c / 2 }; }
    }
    for (let q = gout.length - 1; q >= 0; q--) { const z = gout[q]; z.t += dt * 3.4; if (z.t >= 1) { gout.splice(q, 1); continue; } const x = G.x + (z.i % 8 + 0.5) * G.c, y = G.y + ((z.i / 8 | 0) + 0.5) * G.c; cx.globalAlpha = z.t; F(cx, P.c, x - 1.5, y - 26 * (1 - z.t) - 6, 3, 5); cx.globalAlpha = 1; }
  }
  /* la salle vide, après « tous » */
  function vide(st, dt) {
    const k = H / 190; porteO = 0; fondSalle(cx, { heure: 1000, num: '', m1: '#cfd6d6', m2: '#93a7a5', m3: '#6f8683', sol: '#b9b9b3', dehors: '#dfe6e8' });
    for (let i = 0; i < 6; i++) if (!SV.a(st, 'debout')) chaise(cx, xChaise(i), yChaise(i), k, '#7b8a88');
    if (!SV.a(st, 'debout')) chaise(cx, X037(), sol() - 12, k, '#7b8a88');
    if (SV.a(st, 'ficus')) ficus(cx, W * 0.30, sol() - 16, k);
    dessinerAuFond(st, X037(), sol() - 12, k, !SV.a(st, 'debout'));
    zone037 = { x: X037(), y: sol() - 26 * k, r: 26 };
    if (st.a3 && st.a3.t > 26) { const u = (T % 2.6) / 2.6, x = W * 0.3 - 20; if (u < 0.35) F(cx, '#4b95b5', x, 10 + u * u * 8 * (H - 40), 2, 6); }
    cx.fillStyle = 'rgba(30,45,60,.16)'; cx.fillRect(0, 0, W, H);
  }

  /* ------------------------------------------------ le ciel */
  let etoiles = null, onde = -1, eclair = 0, evT = 0, evK = -1;
  SC.appel = () => { onde = 0; }; SC.eteindre = () => { eclair = 1; onde = -1; }; SC.evenement = k => { evK = k; evT = 0; };
  function ciel(st, dt) {
    const a = st.a4, c = cx; fond('#05070d');
    if (!etoiles || etoiles.W !== W) { const r = SV.rng(1977); etoiles = { W, S: Array.from({ length: 230 }, () => ({ x: r(), y: r(), m: 0.3 + r() * 1.2, z: r(), c: ['#ffffff', '#cfe0ff', '#ffe3cf', '#dfe8ff'][(r() * 4) | 0] })) }; }
    const e = a.phase === 'agenda' ? a.e : a.phase === 'fin' ? 100 : 10, mort = C((e - 11) / 3.2, 0, 1), clos = a.clos;
    for (const s of etoiles.S) {
      const loin = s.z, vie = (a.phase === 'appels' || a.phase === 'reste') ? (loin < clos * 0.075 ? 0 : 1) : (loin < 0.45 ? 0 : loin > 0.72 && e > 11.2 ? 0 : 1 - C((mort - loin * 0.6) * 4, 0, 1));
      if (vie <= 0) continue; c.globalAlpha = vie * (0.55 + 0.45 * Math.sin(T * (0.5 + loin) + loin * 40)); c.fillStyle = s.c; c.fillRect(s.x * W, s.y * H, s.m, s.m);
    }
    c.globalAlpha = 1;
    const cxx = W / 2, cy = H * 0.52;
    if (a.phase === 'appels') {
      const i = a.i, L = SV.TXT.D; for (let q = 1; q <= 4; q++) { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; c.beginPath(); c.arc(cxx, H * 1.02, q * H * 0.24, Math.PI, 2 * Math.PI); c.stroke(); }
      if (i < L.length && a.ts <= 0) {
        const X = cxx + Math.sin(i * 1.9) * W * 0.16, Y = H * 0.24, R = [26, 7, 17, 5, 15, 12][i];
        const gr = c.createRadialGradient(X, Y, 0, X, Y, R * 2.4), col = ['255,214,150', '255,150,120', '255,120,80', '220,220,255', '230,235,255', '200,215,255'][i]; gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(0.36, 'rgba(' + col + ',.85)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = gr;
        if (i >= 4) { c.save(); c.translate(X, Y); c.rotate(0.5); c.scale(1, 0.36); c.beginPath(); c.arc(0, 0, R * 2.4, 0, 7); c.fill(); c.restore(); } else { c.beginPath(); c.arc(X, Y, R * 2.4, 0, 7); c.fill(); }
        if (a.env) { const p = Math.max(a.p, a.i === 0 ? a.reel / 499 : 0), yy = SV.lerp(H * 1.02, Y + R, p); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cxx, H * 1.02 + (Y + R - H * 1.02) * p * 0.0, Math.max(1, H * 1.02 - yy), Math.PI * 1.32, Math.PI * 1.68); c.stroke(); }
      }
      if (eclair > 0) { eclair -= dt * 0.8; c.fillStyle = 'rgba(255,255,255,' + C(eclair, 0, 1) * 0.5 + ')'; c.fillRect(0, 0, W, H); }
    } else if (a.phase === 'agenda') {
      const R = SV.TXT.RDV, y0 = H * 0.86, k = SV.clamp(26 / Math.max(0.5, a.ve + 0.7), 7, 34);
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y0); c.lineTo(W, y0);
      for (let q = Math.floor(a.e - W / k); q < a.e + W / k; q++) { const x = cxx + (q - a.e) * k; if (q < 10 || q > 100) continue; c.moveTo(x, y0); c.lineTo(x, y0 - (q % 10 === 0 ? 11 : 5)); } c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '13px B612, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      for (let q = 10; q <= 100; q += 10) { const x = cxx + (q - a.e) * k; if (x > -20 && x < W + 20) { c.fillText('10', x - 4, y0 + 17); c.save(); c.font = '10px B612, sans-serif'; c.textAlign = 'left'; c.fillText(String(q), x + 4, y0 + 12); c.restore(); } }
      for (let q = 0; q <= R.length; q++) { const E = q < R.length ? R[q].e : 100, x = cxx + (E - a.e) * k, f = q < R.length ? SV.A4.fen(E) * k : 3; if (x < -30 || x > W + 30) continue; const fait = q < a.k; c.fillStyle = fait ? (a.rate[q] ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.12)') : 'rgba(255,255,255,.92)'; c.fillRect(x - f, y0 - 3, f * 2, 6); }
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(cxx, y0 - 20); c.lineTo(cxx, y0 + 5); c.stroke();
      if (a.tev > 0) { evT += dt; vision(a.ev, evT); } else evT = 0;
    }
    if (a.phase !== 'fin' || a.t < 30) {
      if ((st.drap.fond || 'la') !== 'close') { F(c, JAUNE, W - 30, H * 0.7, 2.4, 2.4); zone037 = { x: W - 29, y: H * 0.7, r: 22 }; } else zone037 = null;
    }
  }
  function vision(k, t) {
    const c = cx, X = W / 2, Y = H * 0.4, u = C(t / 5, 0, 1), o = C(t * 2, 0, 1) * C((6.4 - t) * 1.5, 0, 1); c.save(); c.globalAlpha = o;
    const disque = (x, y, r, col) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(0.5, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    if (k === 0) { c.translate(X + u * W * 0.5, Y); c.rotate(0.4); c.scale(1, 0.35); disque(0, 0, 26 * (1 - u * 0.7), 'rgba(255,170,150,.9)'); }
    else if (k === 1) disque(X, Y, 4 + 20 * u, 'rgba(255,190,150,1)');
    else if (k === 2) disque(X, Y, 22 * (1 - u) + 1.5, 'rgba(255,' + Math.round(150 - 90 * u) + ',' + Math.round(110 - 90 * u) + ',1)');
    else if (k === 3) { c.strokeStyle = 'rgba(255,255,255,.35)'; for (let q = 1; q < 5; q++) { c.beginPath(); c.arc(X, Y, q * 17, 0, 7); c.stroke(); const an = q * 1.7 + t * (0.8 / q), d = q * 17 + Math.pow(u, 2) * 160; c.fillStyle = '#dfe8ff'; c.beginPath(); c.arc(X + Math.cos(an) * d, Y + Math.sin(an) * d, 2.6, 0, 7); c.fill(); } }
    else if (k === 4) { for (let q = 0; q < 60; q++) { const an = q * 2.4, d = q * 0.9 + u * q * q * 0.12; c.fillStyle = 'rgba(200,210,235,.8)'; c.fillRect(X + Math.cos(an + t * 0.1) * d, Y + Math.sin(an + t * 0.1) * d * 0.5, 1.8, 1.8); } }
    else if (k === 6) { disque(X, Y, 9 * (1 - u), 'rgba(255,255,255,1)'); c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.beginPath(); c.arc(X, Y, u * 90, 0, 7); c.stroke(); }
    else if (k === 7) { c.fillStyle = '#6d7480'; const r = 26; c.beginPath(); for (let q = 0; q <= 40; q++) { const an = q / 40 * 6.283, b = r + (1 - u) * (Math.sin(an * 3 + 1) * 8 + Math.sin(an * 7) * 4); c.lineTo(X + Math.cos(an) * b, Y + Math.sin(an) * b); } c.fill(); }
    else if (k === 8 || k === 9) { const r = (k === 9 ? 38 : 20) * (1 - u); disque(X, Y, r * 1.5 + 60 * Math.pow(u, 6), 'rgba(255,255,255,' + (0.15 + 0.85 * Math.pow(u, 5)) + ')'); c.fillStyle = '#000'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); }
    c.restore();
  }

  /* ------------------------------------------------ la dernière salle */
  let fa = 0, fb = null;                              // avancement des sorties
  SC.finA = n => { fa = n; if (n === 1) fb = { x: 0, t: 0 }; };
  SC.finB = n => { fb = { n, t: 0 }; }; SC.razFin = () => { fa = 0; fb = null; blanc = 0; };
  let blanc = 0; SC.blanc = () => blanc;
  function finale(st, dt) {
    const a = st.a5, k = H / 190, c = cx, S = SV.A5.fond(st), F5 = a.ferme;
    const lum = a.phase === 'retablie' ? C((a.t - 5) / 2, 0, 1) * (Math.random() < 0.03 ? 0.6 : 1) : st.fini === 'A' ? 0 : 1;
    if (a.phase === 'noir' || a.phase === 'ligne') { fond('#000'); return; }
    porteO = a.phase === 'porte' ? C(a.t / 3, 0, 1) : 0;
    fondSalle(c, { m1: '#4d5a50', m2: '#33493f', m3: '#263a32', sol: '#3b382f', heure: 600, sansAiguilles: F5.horloge, num: F5.panneau ? a.aff : '', dehors: '#ffffff' });
    const X = X037(), Y = sol() - 12, X2 = X + 24 * k;
    ficus(c, W * 0.30, sol() - 16, k);
    if (a.chaises > 0) chaise(c, X, Y, k, '#8a9a90'); if (a.chaises > 1) chaise(c, X2, Y, k, '#8a9a90');
    if (S === 'la') {
      let x = X, y = Y, pose = a.chaises ? 'assis' : 'debout';
      if (a.phase === 'finA' && a.t > 2.4) { const u = C((a.t - 2.4) / 7, 0, 1); x = SV.lerp(X, W * 0.2, u); pose = u < 1 ? 'marche' : 'debout'; if (a.t > 11) x = -99; }
      if (a.phase === 'videA') x = -99;
      if (a.phase === 'porte') { const u = C((a.t - 1) / 5, 0, 1); x = SV.lerp(X, W * 0.91, u); y = SV.lerp(Y, H * 0.63, u); pose = u > 0 && u < 1 ? 'marche' : 'debout'; }
      if (x > -50 && !st.fini) perso(c, x, y, k, Object.assign({}, A037, { g: a.phase === 'porte' ? 0 : 1, livre: a.phase === 'porte' ? 0 : 1 }), pose, a.t);
    } else if (S === 'livre' && a.chaises > 0) { c.fillStyle = JAUNE; c.fillRect(X - 6 * k, Y - 13 * k, 9 * k, 3 * k); }
    if (a.phase === 'finB' && a.t > 3) {
      const u = C((a.t - 3) / 4, 0, 1), xs = W * 0.9; perso(c, SV.lerp(xs, X2, u), SV.lerp(H * 0.64, Y, u), k, VOUS, u < 1 ? 'marche' : 'assis', a.t);
    } else if (a.phase === 'porte') { const u = C((a.t - 1.6) / 5, 0, 1); perso(c, SV.lerp(X2, W * 0.92, u), SV.lerp(Y, H * 0.63, u), k, Object.assign({}, VOUS, { g: 0 }), u > 0 && u < 1 ? 'marche' : 'debout', a.t); }
    /* ampoule */
    const ax = W * 0.6, ay = H * 0.1; const q = c.createRadialGradient(ax, ay, 4, ax, ay + 40, H * 1.25); q.addColorStop(0, 'rgba(255,232,190,' + 0.42 * lum + ')'); q.addColorStop(0.5, 'rgba(0,0,0,' + (0.32 + 0.6 * (1 - lum)) + ')'); q.addColorStop(1, 'rgba(0,0,0,.94)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.moveTo(ax, 0); c.lineTo(ax, ay - 5); c.stroke(); c.fillStyle = lum > 0.3 ? '#fff3d6' : '#3a3a35'; c.beginPath(); c.arc(ax, ay, 4.5, 0, 7); c.fill();
    if (a.phase === 'porte') { blanc = C((a.t - 4.5) / 4, 0, 1); const px = W * 0.918, py = H * 0.4, z = c.createRadialGradient(px, py, 2, px, py, 30 + 600 * Math.pow(blanc, 2) + 60 * C(a.t / 3, 0, 1)); z.addColorStop(0, 'rgba(255,255,255,' + C(a.t / 2, 0, 1) + ')'); z.addColorStop(1, 'rgba(255,255,255,' + blanc + ')'); c.fillStyle = z; c.fillRect(0, 0, W, H); }
    if (st.fini === 'A') { fond('#000'); }
    zone037 = S === 'la' && a.phase !== 'finA' ? { x: X, y: Y - 14 * k, r: 26 } : null;
  }

  /* la salle rendue (fin C) et la salle éteinte (première fin) */
  let el = null; SC.entre = () => { el = { t: 0 }; }; SC.rejoint = () => { if (el) el.r = 0.001; };
  function rendue(st, dt) {
    const k = H / 190, t = st.a6 ? st.a6.t : 99; if (t < 39) el = null; else if (!el) el = { t: t - 39, r: t > 53 ? t - 53 : 0 };      // l'image se déduit du temps : elle survit à un rechargement
    const ouverte = t > 14, soir = C((t - 32) / 8, 0, 1); const f = SV.A5.fond(st);
    fondSalle(cx, { agent: ouverte && t < 63, heure: 480 + Math.min(540, Math.max(0, t - 16) * 34), num: ouverte ? 'A-0' + String(10 + Math.min(26, (t / 2) | 0)) : '', foule: 0 });
    ficus(cx, W * 0.30, sol() - 16, k); const X = X037(), Y = sol() - 12;
    for (let i = 0; i < 6; i++) chaise(cx, xChaise(i), yChaise(i), k); chaise(cx, X, Y, k); for (let i = 6; i < 11; i++) chaise(cx, xChaise(i), yChaise(i), k);
    if (ouverte && t < 34) for (let i = 0; i < 5; i++) perso(cx, xChaise(i), yChaise(i), k, FOULE[i], 'assis', 0);
    let part = 0; if (el) { el.t += dt; if (el.r) el.r += dt; part = el.r ? C((el.r - 2) / 5, 0, 1) : 0; const u = C(el.t / 6, 0, 1), x = part ? SV.lerp(X + 20, W * 1.05, part) : SV.lerp(W * 0.95, X + 20, u); perso(cx, x, part ? SV.lerp(Y + 6, H * 0.64, part) : SV.lerp(H * 0.64, Y + 6, u), k, Object.assign({}, ELLE, { g: part ? 0 : 1, livre: f === 'livre' && el.r ? 1 : 0 }), (u < 1 || (part > 0 && part < 1)) ? 'marche' : 'debout', el.t); }
    if (f === 'la') perso(cx, part ? SV.lerp(X, W * 1.0, part) : X, part ? SV.lerp(Y, H * 0.64, part) : Y, k, Object.assign({}, A037, { g: part ? 0 : 1 }), el && el.r ? (part > 0 ? 'marche' : 'debout') : 'assis', t); else if (f === 'livre' && !(el && el.r)) dessinerAuFond(st, X, Y, k, true);
    if (part > 0) porteO = 1;
    cx.fillStyle = 'rgba(255,150,70,' + 0.24 * soir * (t > 60 ? C((66 - t) / 6, 0, 1) : 1) + ')'; cx.fillRect(0, 0, W, H); if (t > 62) { cx.fillStyle = 'rgba(5,10,12,' + 0.86 * C((t - 62) / 5, 0, 1) + ')'; cx.fillRect(0, 0, W, H); }
    zone037 = f === 'la' && !el ? { x: X, y: Y - 14 * k, r: 26 } : null;
  }
  function eteint(st, dt) {
    const k = H / 190; fondSalle(cx, { agent: 1, heure: 480 + (T * 4) % 540, num: '', foule: 0 }); if (SV.a(st, 'ficus') || 1) ficus(cx, W * 0.30, sol() - 16, k);
    for (let i = 0; i < 6; i++) { chaise(cx, xChaise(i), yChaise(i), k); if (i !== 2 && i < 5) perso(cx, xChaise(i), yChaise(i), k, FOULE[i], 'assis', 0); } chaise(cx, X037(), sol() - 12, k); dessinerAuFond(st, X037(), sol() - 12, k, true);
  }
  function tous(st, dt) {
    const k = H / 190, fait = st.inv && st.inv.fin === 3;
    fondSalle(cx, { heure: 480, num: fait ? '' : 'TOUS', agent: 0 }); const ch = !SV.a(st, 'debout'); if (SV.a(st, 'ficus')) ficus(cx, W * 0.30, sol() - 16, k); if (ch) { for (let i = 0; i < 6; i++) chaise(cx, xChaise(i), yChaise(i), k); chaise(cx, X037(), sol() - 12, k); }
    dessinerAuFond(st, X037(), sol() - 12, k, ch); if (ch) for (let i = 6; i < 11; i++) chaise(cx, xChaise(i), yChaise(i), k);
    zone037 = { x: X037(), y: sol() - 26, r: 26 };
  }
  function aube(st, dt) {
    const u = C((st.a3 ? st.a3.fin - 20 : 14) / 13, 0, 1), q = cx.createLinearGradient(0, 0, 0, H); q.addColorStop(0, mel('#8d9aa0', '#fff6ea', u)); q.addColorStop(0.7, mel('#98a5a9', '#ffd9c2', u)); q.addColorStop(1, '#9aa7ab'); cx.fillStyle = q; cx.fillRect(0, 0, W, H); F(cx, '#8b989c', 0, H * 0.78, W, H * 0.22); if ((st.drap.fond || 'la') !== 'close') { F(cx, JAUNE, W - 30, H * 0.78 - 4, 3, 4); zone037 = { x: W - 28, y: H * 0.77, r: 22 }; }
  }

  SC.dessiner = function (st, dt) {
    if (!cx) return; T += dt; SC.mesurer(); cx.setTransform(dpr, 0, 0, dpr, 0, 0); zone037 = null;
    const s = st.scene;
    if (st.acte === 1 && st.a1) acte1(st, dt);
    if (s === 'eteint') eteint(st, dt); else if (s === 'graphe' && st.a2) reseau(st, dt); else if (s === 'tous') tous(st, dt); else if (s === 'vide') vide(st, dt); else if (s === 'relief' && st.a3) relief(st, dt); else if (s === 'aube') aube(st, dt); else if (s === 'ciel' && st.a4) ciel(st, dt); else if (s === 'finale' && st.a5) finale(st, dt); else if (s === 'noir') fond('#000'); else if (s === 'rendue') rendue(st, dt); else if (s === 'liste') cx.clearRect(0, 0, W, H);
  };
})(globalThis);
