/* SUIVANT — outils communs : aléa, bornes, écriture des nombres et des durées. */
(function (g) {
  'use strict';
  const SV = g.SV = g.SV || {};
  SV.EDITION = '2.0';                // version du jeu, écrite par test/edition.js (à ne pas confondre avec SV.VERSION, le format des parties)

  SV.clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  SV.lerp = (a, b, t) => a + (b - a) * t;
  SV.pick = a => a[Math.floor(Math.random() * a.length)];

  /* Aléa reproductible pour le décor et les essais. */
  SV.rng = function (s) {
    s = s >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const NB = '\u202f';           // espace fine insécable
  const EXP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  SV.exp = n => '10' + String(n).split('').map(c => EXP[c]).join('');

  /* Entier groupé à la française : 8 104 332 018 */
  SV.ent = function (x) {
    x = Math.round(x);
    const neg = x < 0; x = Math.abs(x);
    if (x < 1e15) return (neg ? '−' : '') + String(x).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    return (neg ? '−' : '') + SV.sci(x);
  };
  SV.sci = function (x) {
    if (!isFinite(x)) return '∞';
    let e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    if (+m.toFixed(1) >= 10) { m /= 10; e++; }
    return m.toFixed(1).replace('.', ',') + NB + '×' + NB + SV.exp(e);
  };
  /* Nombre décimal court : 3 chiffres utiles au plus. */
  SV.dec = function (x, n) {
    const a = Math.abs(x);
    if (n === undefined) n = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 2;
    if (a >= 1000) return SV.ent(x);
    return (x < 0 ? '−' : '') + a.toFixed(n).replace('.', ',');
  };
  /* Quantité : 12 400 · 3,2 millions · 8,1 milliards */
  SV.qte = function (x) {
    const a = Math.abs(x);
    if (a < 1e6) return SV.ent(x);
    if (a < 9.995e8) return SV.dec(x / 1e6) + NB + 'M';
    if (a < 9.995e11) return SV.dec(x / 1e9) + NB + 'Md';
    return SV.sci(x);
  };

  const H = 60, J = 1440, AN = 525600;
  SV.MIN = { H, J, AN };
  /* Durée, en minutes à l'entrée. c : 1 = une seule unité, 2 = deux unités ; dans les deux cas, M et Md. */
  SV.dur = function (m, c) {
    if (!isFinite(m)) return '∞';
    const s = m < 0 ? '−\u202f' : ''; m = Math.abs(m);
    if (m === 0) return '0' + NB + 'min';
    if (m < 0.9917) return s + (m < 0.0167 ? '0' + NB + 'min' : Math.max(1, Math.round(m * 60)) + NB + 's');
    if (m < 59.5) return s + (c === 1 && m < 9.95 && m % 1 > 0.04 ? SV.dec(m, 1) : Math.round(m)) + NB + 'min';
    const deux = (a, ua, b, ub) => s + SV.ent(a) + NB + ua + (b && c !== 1 ? NB + b + NB + ub : '');
    if (m < 23.99 * H) { m = Math.round(m); if (c === 1) return deux(Math.round(m / H), 'h'); return deux(Math.floor(m / H), 'h', m % H, 'min'); }
    if (m < 59.9 * J) { if (c === 1) return deux(Math.round(m / J), 'j'); const h = Math.round(m / H); const j = Math.floor(h / 24); return j >= 10 ? deux(Math.round(m / J), 'j') : deux(j, 'j', h % 24, 'h'); }
    if (m < 2 * AN) { return s + SV.ent(m / (AN / 12)) + NB + 'mois'; }
    const y = m / AN;
    if (y < 10) { if (c === 1) return deux(Math.round(y), 'ans'); const mo = Math.round(y * 12); return deux(Math.floor(mo / 12), 'ans', mo % 12, 'mois'); }
    if (y < 999500) return s + SV.ent(y) + NB + 'ans';
    if (y < 9.995e8) return s + SV.dec(y / 1e6) + NB + (c ? 'M' + NB + 'ans' : (y < 1.995e6 ? 'million' : 'millions') + ' d’années');
    if (y < 9.995e11) return s + SV.dec(y / 1e9) + NB + (c ? 'Md' + NB + 'ans' : (y < 1.995e9 ? 'milliard' : 'milliards') + ' d’années');
    return s + SV.sci(y) + NB + 'ans';
  };
  /* Durée réelle du joueur, en secondes. */
  SV.durS = function (s) {
    s = Math.max(0, Math.round(s)); if (!(s < 8.64e6)) return 'plus de 100' + NB + 'j';
    if (s < 60) return s + NB + 's';
    if (s < 3600) return Math.floor(s / 60) + NB + 'min' + (s < 600 && s % 60 ? NB + (s % 60) + NB + 's' : '');
    if (s < 86400) return Math.floor(s / 3600) + NB + 'h' + (Math.floor(s % 3600 / 60) ? NB + Math.floor(s % 3600 / 60) + NB + 'min' : '');
    const j = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600);
    return j + NB + 'j' + (h ? NB + h + NB + 'h' : '');
  };
  SV.pct = x => Math.round(x * 100) + NB + '%';
  SV.fois = x => '×' + NB + SV.dec(x, 2).replace(/,?0+$/, '');
  if (typeof module !== 'undefined') module.exports = SV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
