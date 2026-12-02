/* =====================================================================
   main.js — Point d'entrée, commun à toutes les pages
   1. Remplit la page avec config.js (prix, e-mail, livraison, réseaux…)
   2. Données structurées SEO (Product sur produit.html, FAQPage sur faq.html)
   3. Header, menu mobile, ancres, FAQ, barre d'achat mobile, formulaire
   4. Preloader (accueil uniquement) puis animations
   Chaque fonction vérifie que ses éléments existent : aucune erreur
   sur les pages qui ne les contiennent pas.
   ===================================================================== */
window.GC = window.GC || {};
if (!window.GC.t) window.GC.t = function (s) { return s; };   // traductions (i18n.js)

(function (GC) {
  var CFG = window.GC_CONFIG || {};
  var html = document.documentElement;
  var PAGE = document.body.getAttribute('data-page') || '';
  // Au rechargement, on repart du haut (sinon les animations démarrent au milieu)
  if ('scrollRestoration' in history && !location.hash) history.scrollRestoration = 'manual';

  function fmt(n) {
    return GC.formatPrice ? GC.formatPrice(n) : new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
  }

  /* ---------- 1. Contenu depuis config.js ---------- */
  function bindConfig() {
    var variants = CFG.variants || {};
    var prices = Object.keys(variants).map(function (k) { return variants[k].price; }).filter(function (p) { return p > 0; });
    var def = variants[CFG.defaultVariant] || variants[Object.keys(variants)[0]];
    var fromPrice = prices.length ? Math.min.apply(null, prices) : 0;
    var shipping = CFG.shipping || {};

    function setAll(key, value) {
      document.querySelectorAll('[data-gc="' + key + '"]').forEach(function (el) {
        el.textContent = value;
        el.classList.toggle('todo', /\[À COMPLÉTER\]/.test(String(value)));   // surligne ce qui reste à compléter
      });
    }
    if (def) setAll('price-default', fmt(def.price));
    setAll('price-from', fmt(fromPrice));
    setAll('shipping-delay', shipping.delay || '[À COMPLÉTER]');
    setAll('shipping-price', shipping.price || '[À COMPLÉTER]');
    setAll('shipping-countries', (shipping.countries || []).join(', '));
    setAll('returns', CFG.returnsDays || 14);
    setAll('email', CFG.email || '[À COMPLÉTER]');
    document.querySelectorAll('[data-gc="email-link"]').forEach(function (a) {
      if (CFG.email && CFG.email.indexOf('@') > 0) a.href = 'mailto:' + CFG.email;
    });

    // Réseaux sociaux : seuls ceux qui ont une URL s'affichent
    var ICONS = {
      instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
      tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
      youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8zM10 15V9l5.2 3z"/></svg>',
      facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v1.8H7.8v3.2h2.6V21h3.4v-9.3h2.7l.4-3.2z"/></svg>',
      x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>'
    };
    var NAMES = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', x: 'X (Twitter)' };
    var s = CFG.socials || {};
    var out = Object.keys(ICONS).filter(function (k) { return s[k]; }).map(function (k) {
      return '<a href="' + s[k] + '" target="_blank" rel="noopener" aria-label="GYMCORNER — ' + NAMES[k] + '">' + ICONS[k] + '</a>';
    }).join('');
    document.querySelectorAll('[data-socials]').forEach(function (box) { box.innerHTML = out; });
    document.querySelectorAll('[data-socials-empty]').forEach(function (el) { el.hidden = !!out; });
  }

  /* ---------- 2a. JSON-LD Product (page produit) ---------- */
  function productJsonLd() {
    if (PAGE !== 'produit') return;
    var v = CFG.variants || {};
    var domain = CFG.domain || 'https://www.mygymcorner.com';
    var data = {
      '@context': 'https://schema.org',
      '@type': 'ProductGroup',
      name: 'Serviette de sport GYMCORNER – Microfibre premium avec poche zippée',
      description: 'Serviette de musculation en microfibre éponge dense, avec poche zippée intégrée et rabat qui se cale sur le dossier du banc. Design minimaliste noir ou gris, logo GYMCORNER à la finition soignée. Lavable à 30 °C.',
      brand: { '@type': 'Brand', name: 'GYMCORNER' },
      productGroupID: 'towel',
      url: domain + '/produit.html',
      variesBy: ['https://schema.org/color', 'https://schema.org/size'],
      hasVariant: Object.keys(v).map(function (id) {
        var x = v[id];
        return {
          '@type': 'Product', sku: x.sku || id, name: 'Serviette GYMCORNER ' + x.color + ' ' + x.size,
          color: x.color, size: x.size, image: domain + '/assets/img/' + id.split('-')[0] + '-avant-900.jpg',
          offers: {
            '@type': 'Offer', price: Number(x.price).toFixed(2), priceCurrency: CFG.currency || 'EUR',
            availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition',
            url: domain + '/produit.html'
          }
        };
      })
    };
    addJsonLd(data);
  }

  /* ---------- 2b. JSON-LD FAQPage (page FAQ), construit depuis les questions affichées ---------- */
  function faqJsonLd() {
    if (PAGE !== 'faq') return;
    var items = Array.prototype.map.call(document.querySelectorAll('.faq__item'), function (item) {
      var q = item.querySelector('.faq__q'), a = item.querySelector('.faq__a-inner');
      return { '@type': 'Question', name: q.textContent.trim(), acceptedAnswer: { '@type': 'Answer', text: a.textContent.replace(/\s+/g, ' ').trim() } };
    });
    if (items.length) addJsonLd({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items });
  }

  function addJsonLd(data) {
    var tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.textContent = JSON.stringify(data);
    document.head.appendChild(tag);
  }

  /* ---------- Avis (désactivés par défaut) ---------- */
  function reviews() {
    var r = CFG.reviews;
    var section = document.getElementById('avis');
    if (!section || !r || !r.enabled || !r.items || !r.items.length) return;
    section.hidden = false;
    var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
    section.querySelector('[data-reviews]').innerHTML = r.items.map(function (it) {
      var n = Math.max(0, Math.min(5, it.rating || 5));
      return '<article class="review"><div class="review__stars" aria-label="' + n + ' / 5">' + '★★★★★'.slice(0, n) + '</div>' +
        '<p style="margin:14px 0">' + esc(it.text || '') + '</p><p class="muted">' + esc(it.name || '') + (it.date ? ' · ' + esc(it.date) : '') + '</p></article>';
    }).join('');
  }

  /* ---------- 3. Header : se cache en descendant, revient en remontant ---------- */
  function header() {
    var h = document.querySelector('.header');
    if (!h) return;
    var last = 0;
    var fixed = h.classList.contains('is-scrolled');   // pages intérieures : fond toujours visible
    function onScroll(y) {
      if (!fixed) h.classList.toggle('is-scrolled', y > 20);
      if (!document.body.classList.contains('menu-open')) h.classList.toggle('is-hidden', y > last && y > 240);
      last = y;
    }
    if (GC.lenis) GC.lenis.on('scroll', function (e) { onScroll(e.scroll); });
    else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
    onScroll(window.scrollY);
    h.addEventListener('focusin', function () { h.classList.remove('is-hidden'); });
  }

  /* ---------- Menu mobile ---------- */
  function mobileMenu() {
    var burger = document.querySelector('.burger');
    var menu = document.getElementById('mobile-menu');
    if (!burger || !menu) return;
    function set(open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? GC.t('Fermer le menu') : GC.t('Ouvrir le menu'));
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      if (open) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
      document.body.classList.toggle('menu-open', open);
      if (GC.lenis) { if (open) GC.lenis.stop(); else GC.lenis.start(); }
    }
    burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { set(false); burger.focus(); } });
  }

  /* ---------- Ancres internes (#acheter…) avec défilement doux ---------- */
  function anchors() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var hdr = document.querySelector('.header');
      GC.scrollTo(target, id === '#top' ? 0 : -((hdr ? hdr.offsetHeight : 0) * 0.4));
      history.replaceState(null, '', id);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      setTimeout(function () { target.focus({ preventScroll: true }); }, GC.reduce ? 0 : 900);
    });
  }

  /* ---------- FAQ : accordéon avec hauteur fluide ---------- */
  function faq() {
    document.querySelectorAll('.faq__q').forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        if (GC.reduce || typeof gsap === 'undefined') {
          panel.style.height = open ? '0px' : 'auto';
        } else {
          gsap.to(panel, {
            height: open ? 0 : 'auto', duration: 0.5, ease: 'power3.out',
            onComplete: function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }
          });
          gsap.fromTo(panel.firstElementChild, { opacity: open ? 1 : 0, y: open ? 0 : 8 }, { opacity: open ? 0 : 1, y: 0, duration: 0.4, ease: 'power2.out' });
        }
      });
    });
  }

  /* ---------- Barre d'achat sticky (mobile) : visible hors du bloc d'achat ---------- */
  function buyBar() {
    var bar = document.querySelector('.buybar');
    var buy = document.getElementById('acheter');
    if (!bar || !buy) return;
    var hero = document.querySelector('.hero');
    var footer = document.querySelector('.footer');
    var visible = { hero: !!hero, buy: true, footer: false };
    function apply() {
      var show = !visible.hero && !visible.buy && !visible.footer;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      if (show) bar.removeAttribute('inert'); else bar.setAttribute('inert', '');
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var key = en.target === hero ? 'hero' : en.target === buy ? 'buy' : 'footer';
        visible[key] = en.isIntersecting;
      });
      apply();
    }, { threshold: 0.05 });
    if (hero) io.observe(hero);
    io.observe(buy);
    if (footer) io.observe(footer);
  }

  /* ---------- Page merci : la coche se dessine ---------- */
  function thanks() {
    var check = document.querySelector('.big-check');
    if (check) requestAnimationFrame(function () { requestAnimationFrame(function () { check.classList.add('is-drawn'); }); });
  }

  /* ---------- Formulaire de contact : messages + anti-spam ---------- */
  function contactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;
    // Heure d'affichage du formulaire (contact.php refuse les envois trop rapides = robots)
    var ts = form.querySelector('[name="ts"]');
    if (ts) ts.value = Math.floor(Date.now() / 1000);
    var params = new URLSearchParams(location.search);
    var ok = document.querySelector('[data-form-ok]');
    var err = document.querySelector('[data-form-err]');
    if (params.get('envoye') === '1' && ok) { ok.hidden = false; ok.setAttribute('tabindex', '-1'); ok.focus({ preventScroll: true }); }
    if (params.get('erreur') === '1' && err) { err.hidden = false; }
  }

  /* ---------- 4. Preloader (accueil uniquement, une fois par session, ≈ 1,7 s) ---------- */
  function preloader(done) {
    var el = document.querySelector('.preloader');
    var skip = html.classList.contains('no-preloader') || typeof gsap === 'undefined';
    if (!el || skip) { if (el) el.remove(); done(); return; }

    if (GC.lenis) GC.lenis.stop();
    var count = el.querySelector('[data-count]');
    var bar = el.querySelector('.preloader__bar span');
    var logo = el.querySelector('.preloader__logo');
    var obj = { v: 0 };
    gsap.timeline({
      onComplete: function () {
        el.remove();
        try { sessionStorage.setItem('gc_loaded', '1'); } catch (e) {}
      }
    })
      .fromTo(logo, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0)
      .to(obj, { v: 100, duration: 1.0, ease: 'power1.inOut', onUpdate: function () { count.textContent = Math.round(obj.v); } }, 0.1)
      .to(bar, { scaleX: 1, duration: 1.0, ease: 'power1.inOut' }, 0.1)
      .to(el.querySelector('.preloader__inner'), { opacity: 0, y: -16, duration: 0.3, ease: 'power2.in' }, '+=0.12')
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'power3.inOut' }, '-=0.05')
      .add(function () { if (GC.lenis) GC.lenis.start(); done(); }, '-=0.4');
  }

  // Signal "l'intro peut démarrer" pour la serviette 3D (hero3d.js)
  function signalIntro() {
    window.GC_INTRO_AT = performance.now();
    document.dispatchEvent(new Event('gc:intro'));
  }

  /* ---------- Effet curseur (toutes les pages) : grille terracotta qui s'éclaire autour de la souris ---------- */
  function cursorGrid() {
    if (GC.reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var layer = document.createElement('div');
    layer.className = 'cursor-grid';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    var mx = 0, my = 0, tx = 0, ty = 0, raf = 0, first = true;
    function move() {
      raf = 0;
      mx += (tx - mx) * 0.2; my += (ty - my) * 0.2;            // suit le curseur avec un léger retard
      layer.style.setProperty('--mx', mx.toFixed(1) + 'px');
      layer.style.setProperty('--my', my.toFixed(1) + 'px');
      if (Math.abs(tx - mx) + Math.abs(ty - my) > 0.5) raf = requestAnimationFrame(move);
    }
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (first) { mx = tx; my = ty; first = false; }
      layer.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(move);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { layer.classList.remove('is-on'); });
  }

  /* ---------- Démarrage ---------- */
  function start() {
    cursorGrid();
    bindConfig();
    productJsonLd();
    faqJsonLd();
    reviews();
    if (GC.initCheckout) GC.initCheckout();

    if (typeof gsap !== 'undefined' && GC.initLenis) GC.initLenis();

    header();
    mobileMenu();
    anchors();
    faq();
    buyBar();
    thanks();
    contactForm();

    // On attend les polices (max 1,5 s) avant de découper les textes en lignes / mots
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var timeout = new Promise(function (r) { setTimeout(r, 1500); });
    Promise.race([fontsReady, timeout]).then(function () {
      if (typeof gsap !== 'undefined' && GC.anim) GC.anim.init();
      preloader(function () { signalIntro(); if (GC.anim && GC.anim.heroIntro) GC.anim.heroIntro(); });
    });

    if (window.ScrollTrigger) window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window.GC);
