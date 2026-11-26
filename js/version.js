/* Verzija programa (prikazana v glavi). Brez DOM – deluje v brskalniku (window.KSVersion) in v Node.
   Ob vsaki izdaji povečaj VERSION (semver: popravek → 1.0.1, nova možnost → 1.1.0) in nastavi DATE. */
(function (root) {
  'use strict';

  const VERSION = '1.0.0';
  const DATE = '2026-11-26';

  const api = { VERSION, DATE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KSVersion = api;
})(this);
