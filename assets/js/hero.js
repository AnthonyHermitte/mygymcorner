/* =====================================================================
   hero.js — Bannière de l'accueil
   - Découpe le titre en mots pour une apparition mot par mot (flou → net)
   - Lance l'apparition à la fin du preloader
   - Charge la vidéo de fond (portrait / paysage), la met en pause hors écran
   - Au scroll : le texte s'efface doucement
   Mouvement réduit : tout est affiché directement, sans animation.
   ===================================================================== */
(function () {
  var hero = document.querySelector('[data-hero-mv]');
  if (!hero) return;

  // ----- Titre : un <span class="w"> par mot (les <br> et le style "accent" sont conservés) -----
  var title = hero.querySelector('[data-mv-title]');
  var i = 0;
  (function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span');
          w.className = 'w';
          w.style.setProperty('--i', i++);
          w.textContent = part;
          frag.appendChild(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        split(child);
      }
    });
  })(title);

  // ----- Apparition -----
  var started = false;
  function start() { if (started) return; started = true; hero.classList.add('is-in'); }
  if (window.GC_INTRO_AT || window.GC_REDUCE) start();
  document.addEventListener('gc:intro', start);
  setTimeout(start, 3500);   // sécurité

  // ----- Vidéo de fond : version portrait sur téléphone, paysage sinon -----
  var video = hero.querySelector('.hero-mv__video');
  if (video) {
    var portrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
    var saveData = navigator.connection && navigator.connection.saveData;
    video.poster = video.getAttribute(portrait ? 'data-poster-mobile' : 'data-poster-desktop');
    // Mouvement réduit ou économie de données : on garde l'image fixe
    if (!window.GC_REDUCE && !saveData) {
      video.src = video.getAttribute(portrait ? 'data-src-mobile' : 'data-src-desktop');
      video.preload = 'auto';
      var play = function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); };
      play();
      // pause quand la bannière n'est plus à l'écran (économise batterie et processeur)
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) play(); else video.pause(); });
        }).observe(hero);
      }
    }
  }

  if (window.GC_REDUCE) return;

  // ----- Grille terracotta qui s'éclaire autour de la souris (ordinateur) -----
  var grid = hero.querySelector('.hero-mv__grid');
  if (grid && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      grid.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      grid.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      hero.classList.add('is-hover');
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { hero.classList.remove('is-hover'); });
  }

  // ----- Scroll : léger parallax du bandeau, le texte s'efface -----
  var product = hero.querySelector('.hero-mv__strip');
  var content = hero.querySelector('[data-hero-mv-content]');
  var ticking = false;
  function update() {
    ticking = false;
    var h = hero.offsetHeight;
    var y = Math.min(Math.max(window.scrollY, 0), h);
    var k = y / h;
    if (product) product.style.transform = 'translate3d(0,' + (-y * 0.18).toFixed(1) + 'px,0)';
    if (content) {
      content.style.opacity = (1 - Math.min(1, k * 1.6)).toFixed(3);
      content.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)';
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  update();
})();
