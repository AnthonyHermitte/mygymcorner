/* =====================================================================
   animations.js — Animations au scroll (GSAP + ScrollTrigger + SplitText)
   - Sobre : durées 0,6 → 0,9 s, power2.out / power3.out, petits décalages
   - N'anime que transform, opacity et clip-path
   - Chaque bloc vérifie que sa section existe sur la page (multi-pages)
   - Mouvement réduit : rien de tout ça ne tourne (le CSS affiche tout)
   ===================================================================== */
window.GC = window.GC || {};

(function (GC) {
  var EASE = 'power3.out';
  var DESKTOP = '(min-width: 901px)';
  var MOBILE = '(max-width: 900px)';

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  GC.anim = {};

  /* ---------- Intro du hero (après le preloader) ---------- */
  GC.anim.heroIntro = function () {
    var hero = $('.hero');
    if (GC.reduce || typeof gsap === 'undefined' || !hero) return;
    var img = hero.querySelector('.hero__media img');
    var lines = hero.querySelectorAll('.hero__title .line > span');
    var fades = hero.querySelectorAll('[data-hero-fade]');
    var tl = gsap.timeline({ defaults: { ease: EASE } });
    if (img) tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.4, ease: 'power2.out' }, 0);
    if (lines.length) tl.fromTo(lines, { yPercent: 110, y: 0 }, { yPercent: 0, duration: 0.9, stagger: 0.08 }, 0.1);
    if (fades.length) tl.fromTo(fades, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06 }, 0.45);
    return tl;
  };

  GC.anim.init = function () {
    if (typeof gsap === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    gsap.defaults({ ease: EASE, duration: 0.8 });

    progressBar();
    autoplayVideos();
    if (GC.reduce) return;

    marquee();
    splitHeadings();
    fades();
    imageReveals();
    problem();
    sequence();
    checks();
    countUps();
    trustBar();

    heroParallax();   // identique sur mobile et desktop : créé une seule fois

    var mm = gsap.matchMedia();
    mm.add(DESKTOP, function () {
      solutionDesktop();
      galleryHorizontal();
    });
  };

  /* ---------- Bande de confiance : le trait terracotta se dessine et les
     engagements apparaissent un par un, au rythme du scroll ---------- */
  function trustBar() {
    var bar = $('[data-trust]');
    if (!bar) return;
    var tl = gsap.timeline({
      scrollTrigger: { trigger: bar, start: 'top 98%', end: 'top 45%', scrub: 0.6 }
    });
    tl.to(bar.querySelector('.trust__line'), { scaleX: 1, ease: 'none', duration: 1 }, 0)
      .to(bar.querySelectorAll('.trust__item'), { opacity: 1, y: 0, ease: 'power2.out', duration: 0.5, stagger: 0.16 }, 0.1);
  }

  /* ---------- Barre de progression du scroll ---------- */
  function progressBar() {
    var bar = $('.progress');
    if (!bar) return;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (self) { gsap.set(bar, { scaleX: self.progress }); } });
  }

  /* ---------- Parallax discret du hero (seul parallax du site) ---------- */
  function heroParallax() {
    var pic = $('.hero__media picture');
    if (!pic) return;
    gsap.to(pic, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- Marquee : vitesse constante et lente ---------- */
  function marquee() {
    var track = $('.marquee__track');
    if (!track) return;
    var group = track.querySelector('.marquee__group');
    var needed = Math.ceil((window.innerWidth * 1.3) / Math.max(1, group.offsetWidth));
    for (var i = 1; i < needed; i++) track.appendChild(group.cloneNode(true));
    track.innerHTML = track.innerHTML + track.innerHTML;
    gsap.to(track, { xPercent: -50, ease: 'none', duration: 45, repeat: -1 });
  }

  /* ---------- Titres : lignes qui montent, une seule fois ---------- */
  function splitHeadings() {
    $$('[data-split]').forEach(function (el) {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, {
            yPercent: 105, duration: 0.8, stagger: 0.06, ease: EASE,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
          });
        }
      });
    });
  }

  /* ---------- Paragraphes : fade-up ---------- */
  function fades() {
    var items = $$('[data-fade]');
    if (!items.length) return;
    gsap.set(items, { opacity: 0, y: 24 });
    ScrollTrigger.batch(items, {
      start: 'top 92%', once: true,
      onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power2.out', overwrite: true }); }
    });
  }

  /* ---------- Images : clip-path + léger zoom interne ---------- */
  function imageReveals() {
    $$('[data-reveal-img]').forEach(function (el) {
      var img = el.querySelector('img');
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut' });
      if (img) tl.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.1, ease: 'power2.out' }, 0);
    });
  }

  /* ---------- Le problème : la phrase s'allume mot par mot ---------- */
  function problem() {
    var text = $('[data-words]');
    var section = $('.problem');
    if (!text || !section) return;
    var split = SplitText.create(text, { type: 'words', wordsClass: 'word' });
    var foot = $('[data-problem-foot]');
    if (foot) gsap.set(foot, { opacity: 0, y: 24 });

    var mm = gsap.matchMedia();
    mm.add(DESKTOP, function () {
      var tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      tl.to(split.words, { opacity: 1, stagger: 0.1, ease: 'none', duration: 0.4 });
      if (foot) tl.to(foot, { opacity: 1, y: 0, duration: 0.6 }, '+=0.1');
      tl.to({}, { duration: 0.4 });
    });
    mm.add(MOBILE, function () {
      gsap.to(split.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: text, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 } });
      if (foot) gsap.to(foot, { opacity: 1, y: 0, duration: 0.7, scrollTrigger: { trigger: foot, start: 'top 92%', once: true } });
    });
  }

  /* ---------- Séquence d'images pilotée par le scroll (canvas) — inchangée ---------- */
  function sequence() {
    var section = $('[data-seq]');
    if (!section) return;
    var canvas = section.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var count = parseInt(section.getAttribute('data-frames'), 10);
    var path = section.getAttribute('data-path');
    var frames = new Array(count);
    var state = { frame: 0 };
    var loaded = false;

    function src(i) { return path + String(i + 1).padStart(3, '0') + '.webp'; }

    // Dessine l'image en mode "cover" dans le canvas
    function draw() {
      var i = Math.round(state.frame);
      var img = frames[i];
      if (!img || !img.complete || !img.naturalWidth) {
        for (var d = 1; d < count; d++) {
          var a = frames[i - d], b = frames[i + d];
          if (a && a.complete && a.naturalWidth) { img = a; break; }
          if (b && b.complete && b.naturalWidth) { img = b; break; }
        }
      }
      if (!img || !img.naturalWidth) return;
      var cw = canvas.width, ch = canvas.height;
      var s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      var w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      draw();
    }

    function load() {
      if (loaded) return; loaded = true;
      for (var i = 0; i < count; i++) {
        var img = new Image();
        img.decoding = 'async';
        img.onload = (function (k) { return function () { if (Math.abs(k - state.frame) < 4) draw(); }; })(i);
        img.src = src(i);
        frames[i] = img;
      }
    }

    // On ne charge les images que quand la section approche
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { load(); io.disconnect(); }
    }, { rootMargin: '1200px 0px' });
    io.observe(section);

    window.addEventListener('resize', resize);
    resize();

    var steps = section.querySelectorAll('.seq__step');
    var num = section.querySelector('[data-seq-num]');
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5,
        onUpdate: function (self) {
          var idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
          if (num) num.textContent = '0' + (idx + 1);
        }
      }
    });
    tl.to(state, { frame: count - 1, ease: 'none', duration: 3, onUpdate: draw }, 0);
    steps.forEach(function (step, i) {
      tl.fromTo(step, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power3.out' }, i + 0.05);
      if (i < steps.length - 1) tl.to(step, { opacity: 0, y: -40, duration: 0.25, ease: 'power3.in' }, i + 0.75);
    });
  }

  /* ---------- La solution (desktop) : image collante + transitions clip-path ---------- */
  function solutionDesktop() {
    var imgs = $$('.solution__img');
    var blocks = $$('.sol-block');
    var num = $('[data-sol-num]');
    var bar = $('.solution__counter .bar i');
    if (!imgs.length || !blocks.length) return;

    function setIndex(i) {
      if (num) num.textContent = '0' + (i + 1);
      if (bar) bar.style.transform = 'scaleX(' + ((i + 1) / imgs.length) + ')';
    }

    blocks.forEach(function (block, i) {
      ScrollTrigger.create({
        trigger: block, start: 'top 55%', end: 'bottom 55%',
        onToggle: function (self) { if (self.isActive) setIndex(i); }
      });
      if (i === 0 || !imgs[i]) return;
      var wrap = imgs[i], img = wrap.querySelector('img');
      gsap.timeline({ scrollTrigger: { trigger: block, start: 'top 60%', toggleActions: 'play none none reverse' } })
        .fromTo(wrap, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut' })
        .fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1, ease: 'power2.out' }, 0);
    });
  }

  /* ---------- Galerie horizontale épinglée (desktop, page Présentation) ---------- */
  function galleryHorizontal() {
    var section = $('.gallery');
    var track = section && section.querySelector('.gallery__track');
    var pin = section && section.querySelector('.gallery__pin');
    if (!track || !pin) return;
    function distance() { return Math.max(0, track.scrollWidth - window.innerWidth); }
    gsap.to(track, {
      x: function () { return -distance(); }, ease: 'none',
      scrollTrigger: {
        trigger: section, pin: pin, start: 'top top',
        end: function () { return '+=' + distance(); }, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1
      }
    });
  }

  /* ---------- Comparatif : les ✓ se dessinent ---------- */
  function checks() {
    var paths = $$('.check path');
    if (!paths.length) return;
    ScrollTrigger.batch(paths, {
      start: 'top 90%', once: true,
      onEnter: function (batch) { gsap.to(batch, { strokeDashoffset: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' }); }
    });
  }

  /* ---------- Chiffres : count-up ---------- */
  function countUps() {
    $$('[data-count-to]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count-to'));
      var obj = { v: 0 };
      el.textContent = '0';
      gsap.to(obj, {
        v: target, duration: 1.2, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: function () { el.textContent = Math.round(obj.v); }
      });
    });
  }

  /* ---------- Vidéos : lecture seulement quand elles sont visibles ---------- */
  function autoplayVideos() {
    $$('video[data-autoplay]').forEach(function (v) {
      if (GC.reduce) { v.controls = true; return; }   // mouvement réduit : l'utilisateur lance lui-même
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: 0.25 });
      io.observe(v);
    });
  }
})(window.GC);
