/* SUIVANT — installation sur l'écran d'accueil : jeu hors ligne, et passage d'une version à la suivante.
   Une nouvelle version se télécharge pendant qu'on joue, et s'installe à l'ouverture d'après. Les parties n'y sont pas : elles restent dans le navigateur. */
(function (g) {
  'use strict';
  const SV = g.SV, N = g.navigator, E = SV.Edition = { prete: false }, D = document;
  let seule = false; try { seule = g.top === g.self; } catch (e) { }
  try { if (N.storage && N.storage.persist) N.storage.persist().catch(() => { }); } catch (e) { }
  if (!seule || !('serviceWorker' in N) || !(/\.github\.io$/.test(location.hostname) || /[?&]sw\b/.test(location.search))) return;
  let reg = null, part = false; const debut = performance.now();
  const attend = () => reg && reg.waiting && N.serviceWorker.controller ? reg.waiting : null;
  /* Si le navigateur refuse le passage, ne pas recharger en boucle. */
  const recent = () => { try { const t = +sessionStorage.getItem('suivant.passe') || 0; return Date.now() - t < 60000; } catch (e) { return false; } };
  E.passer = function (seul) {
    const w = attend(); if (!w || part || seul && recent() || !SV.poser()) return false; part = true; try { sessionStorage.setItem('suivant.passe', String(Date.now())); } catch (e) { }
    w.postMessage('passer'); setTimeout(() => location.reload(), 4000); return true;
  };
  N.serviceWorker.addEventListener('controllerchange', () => { if (part) location.reload(); });
  const voir = () => { E.prete = !!attend(); };
  const suivre = w => { if (w) w.addEventListener('statechange', voir); };
  N.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    reg = r; voir(); if (E.prete && performance.now() - debut < 5000) { if (E.passer(true)) return; }      // téléchargée la fois d'avant
    suivre(r.installing); r.addEventListener('updatefound', () => suivre(r.installing));
  }).catch(() => { });
  D.addEventListener('visibilitychange', () => { if (D.hidden || !reg) return; if (attend() && !SV.regarde() && E.passer(true)) return; reg.update().then(voir).catch(() => { }); });
})(globalThis);
