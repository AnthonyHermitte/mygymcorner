/* =====================================================================
   lenis.js — Smooth scroll avec inertie (Lenis), synchronisé avec GSAP
   Désactivé si l'utilisateur préfère réduire les animations.
   ===================================================================== */
window.GC = window.GC || {};

(function (GC) {
  // L'utilisateur a-t-il demandé de réduire les animations dans son système ?
  GC.reduce = !!window.GC_REDUCE || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  GC.lenis = null;

  GC.initLenis = function () {
    if (GC.reduce || typeof window.Lenis === 'undefined') return null;

    var lenis = new window.Lenis({
      lerp: 0.09,            // inertie : plus petit = plus "glissant"
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2
    });

    // Lenis prévient ScrollTrigger à chaque défilement…
    if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    // …et c'est le "ticker" de GSAP qui fait avancer Lenis (une seule boucle d'animation)
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    GC.lenis = lenis;
    return lenis;
  };

  // Défilement vers une cible (élément ou sélecteur), avec ou sans Lenis
  GC.scrollTo = function (target, offset) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    offset = offset || 0;
    if (GC.lenis) {
      GC.lenis.scrollTo(el, { offset: offset, duration: 1.4, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    } else {
      var y = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: GC.reduce ? 'auto' : 'smooth' });
    }
  };
})(window.GC);
