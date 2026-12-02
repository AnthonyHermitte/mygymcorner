/* =====================================================================
   checkout.js — Section ACHAT
   Tout est généré à partir de config.js : couleurs, tailles, prix,
   photos, liens Stripe / PayPal. Rien à modifier ici pour changer un prix.
   ===================================================================== */
window.GC = window.GC || {};

(function (GC) {
  var CFG = window.GC_CONFIG;

  // Format des prix : défini dans i18n.js (langue + devise choisies). Repli : euros à la française.
  if (!GC.formatPrice) GC.formatPrice = function (n) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
  };
  var t = GC.t || function (s) { return s; };

  /* Tailles disponibles pour chaque photo de la galerie (générées par tools/build_assets.py).
     [largeurs disponibles], largeur, hauteur, cover = photo plein cadre (fond sombre) */
  var IMAGES = {
    'noir-avant':   { w: [500, 900], W: 900, H: 1200 },
    'noir-arriere': { w: [500, 900], W: 900, H: 1350 },
    'noir-poche':   { w: [600, 1100], W: 1100, H: 825, cover: true },
    'noir-40x100':  { w: [500, 900], W: 900, H: 1350 },
    'noir-50x135':  { w: [500, 900], W: 900, H: 1350 },
    'gris-avant':   { w: [500, 900], W: 900, H: 1200 },
    'gris-arriere': { w: [500, 900], W: 900, H: 1350 },
    'gris-poche':   { w: [600, 1100], W: 1100, H: 825, cover: true },
    'gris-40x100':  { w: [500, 900], W: 900, H: 1200 },
    'gris-50x135':  { w: [500, 900], W: 900, H: 1200 },
    'gris-detail':  { w: [600, 1000], W: 1000, H: 1334, cover: true }
  };
  var ALT = {
    'avant': 'vue de face', 'arriere': 'vue de dos avec la poche zippée', 'poche': 'détail de la poche et du monogramme GC, finition soignée',
    '40x100': 'dimensions 40 × 100 cm', '50x135': 'dimensions 50 × 135 cm', 'detail': 'détail de la microfibre et du logo GYMCORNER finition premium'
  };

  function srcset(name, ext) {
    var meta = IMAGES[name];
    return meta.w.map(function (w) { return 'assets/img/' + name + '-' + w + '.' + ext + ' ' + w + 'w'; }).join(', ');
  }
  function picture(name, alt, sizes, eager) {
    var meta = IMAGES[name];
    if (!meta) { console.warn('[GYMCORNER] Image inconnue dans config.gallery :', name); return ''; }
    return '<picture>' +
      '<source type="image/avif" srcset="' + srcset(name, 'avif') + '" sizes="' + sizes + '">' +
      '<source type="image/webp" srcset="' + srcset(name, 'webp') + '" sizes="' + sizes + '">' +
      '<img src="assets/img/' + name + '-' + meta.w[0] + '.jpg" srcset="' + srcset(name, 'jpg') + '" sizes="' + sizes + '" width="' + meta.W + '" height="' + meta.H + '" alt="' + alt + '" ' + (eager ? '' : 'loading="lazy" ') + 'decoding="async">' +
      '</picture>';
  }
  function sizeKey(size) { return size.replace(/\s*cm/i, '').replace('×', 'x').replace(/\s/g, ''); }   // "40×100 cm" → "40x100"
  function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-'); }
  function isPlaceholder(link) { return !link || /REMPLACER/i.test(link); }

  GC.initCheckout = function () {
    if (!CFG || !CFG.variants) { console.warn('[GYMCORNER] config.js manquant'); return; }
    var root = document.getElementById('acheter');
    if (!root) return;

    // ----- Liste des couleurs et tailles, dans l'ordre de config.js -----
    var ids = Object.keys(CFG.variants);
    var colors = [], sizes = [];
    ids.forEach(function (id) {
      var v = CFG.variants[id];
      if (colors.indexOf(v.color) < 0) colors.push(v.color);
      if (sizes.indexOf(v.size) < 0) sizes.push(v.size);
    });
    var def = CFG.variants[CFG.defaultVariant] || CFG.variants[ids[0]];
    var state = { color: def.color, size: def.size };

    function currentId() {
      for (var i = 0; i < ids.length; i++) {
        var v = CFG.variants[ids[i]];
        if (v.color === state.color && v.size === state.size) return ids[i];
      }
      return null;
    }

    // ----- Éléments du DOM -----
    var $colors = root.querySelector('[data-buy-colors]');
    var $sizes = root.querySelector('[data-buy-sizes]');
    var $price = root.querySelector('[data-buy-price]');
    var $colorLabel = root.querySelector('[data-buy-color-label]');
    var $sizeLabel = root.querySelector('[data-buy-size-label]');
    var $pay = root.querySelector('[data-pay]');
    var $payLabel = root.querySelector('[data-pay-label]');
    var $paypal = root.querySelector('[data-paypal]');
    var $payNote = root.querySelector('[data-pay-note]');
    var $slides = root.querySelector('[data-buy-slides]');
    var $thumbs = root.querySelector('[data-buy-thumbs]');
    var $dots = root.querySelector('[data-buy-dots]');
    var $fade = root.querySelector('.buy__fade');
    var $buybarPrice = document.querySelector('[data-buybar-price]');
    var $buybarImg = document.querySelector('[data-buybar-img]');

    // ----- Pastilles couleur -----
    $colors.innerHTML = colors.map(function (c) {
      var hex = (CFG.colors && CFG.colors[c]) || '#888';
      return '<label class="swatch" title="' + t(c) + '">' +
        '<input type="radio" name="color" value="' + c + '"' + (c === state.color ? ' checked' : '') + ' aria-label="' + t('Couleur') + ' ' + t(c) + '">' +
        '<span class="swatch__dot" style="--c:' + hex + '"></span><span class="swatch__ring"></span></label>';
    }).join('');

    // ----- Boutons taille (avec le prix de chaque taille) -----
    function renderSizes() {
      $sizes.innerHTML = sizes.map(function (s) {
        var id = null;
        ids.forEach(function (k) { if (CFG.variants[k].color === state.color && CFG.variants[k].size === s) id = k; });
        var price = id ? GC.formatPrice(CFG.variants[id].price) : '—';
        return '<label class="size"><input type="radio" name="size" value="' + s + '"' + (s === state.size ? ' checked' : '') + '>' +
          '<span><b>' + s + '</b><small>' + price + '</small></span></label>';
      }).join('');
    }
    renderSizes();

    // ----- Galerie -----
    var activeIndex = 0;
    function galleryNames() {
      var list = (CFG.gallery && CFG.gallery[state.color]) || [];
      return list.map(function (n) { return n.replace('{size}', sizeKey(state.size)); });
    }
    function renderGallery() {
      var names = galleryNames();
      $slides.innerHTML = names.map(function (n, i) {
        var part = n.split('-').slice(1).join('-');
        var alt = t('Serviette GYMCORNER') + ' ' + t(state.color).toLowerCase() + ' — ' + t(ALT[part] || 'photo produit');
        var cover = IMAGES[n] && IMAGES[n].cover ? ' is-cover' : '';
        return '<div class="buy__slide' + cover + '" role="group" aria-roledescription="photo" aria-label="' + (i + 1) + ' / ' + names.length + '">' +
          picture(n, alt, '(min-width: 1100px) 55vw, 100vw', i === 0) + '</div>';
      }).join('');
      $thumbs.innerHTML = names.map(function (n, i) {
        var meta = IMAGES[n];
        if (!meta) return '';
        return '<button type="button" aria-label="' + t('Voir la photo') + ' ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '>' +
          '<img src="assets/img/' + n + '-' + meta.w[0] + '.webp" width="' + meta.W + '" height="' + meta.H + '" alt="" loading="lazy"></button>';
      }).join('');
      $dots.innerHTML = names.map(function (_, i) { return '<span' + (i === 0 ? ' class="is-active"' : '') + '></span>'; }).join('');
      $slides.scrollLeft = 0;
      activeIndex = 0;
      if ($buybarImg && names[0] && IMAGES[names[0]]) $buybarImg.src = 'assets/img/' + names[0] + '-' + IMAGES[names[0]].w[0] + '.webp';
    }
    function goTo(i) {
      var n = $slides.children.length;
      i = (i + n) % n;
      $slides.scrollTo({ left: i * $slides.clientWidth, behavior: GC.reduce ? 'auto' : 'smooth' });
    }
    function setActive(i) {
      if (i === activeIndex) return;
      activeIndex = i;
      Array.prototype.forEach.call($thumbs.children, function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      Array.prototype.forEach.call($dots.children, function (d, k) { d.classList.toggle('is-active', k === i); });
    }
    $slides.addEventListener('scroll', function () {
      setActive(Math.round($slides.scrollLeft / Math.max(1, $slides.clientWidth)));
    }, { passive: true });
    $thumbs.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      goTo(Array.prototype.indexOf.call($thumbs.children, b));
    });
    root.querySelector('[data-buy-prev]').addEventListener('click', function () { goTo(activeIndex - 1); });
    root.querySelector('[data-buy-next]').addEventListener('click', function () { goTo(activeIndex + 1); });
    $slides.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(activeIndex + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(activeIndex - 1); }
    });
    // Zoom au survol : le point zoomé suit la souris
    $slides.addEventListener('pointermove', function (e) {
      var slide = e.target.closest('.buy__slide'); if (!slide) return;
      var r = slide.getBoundingClientRect();
      slide.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
      slide.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
    });

    // Fondu entre deux galeries (changement de couleur / taille)
    function swapGallery() {
      if (GC.reduce || typeof gsap === 'undefined') { renderGallery(); return; }
      gsap.timeline()
        .to($fade, { opacity: 1, duration: 0.28, ease: 'power2.in' })
        .add(renderGallery)
        .to($fade, { opacity: 0, duration: 0.6, ease: 'power3.out' });
    }

    // ----- Prix + boutons de paiement -----
    var lastPrice = null;
    function update(animate) {
      var id = currentId();
      var v = id && CFG.variants[id];
      $colorLabel.textContent = t(state.color);
      $sizeLabel.textContent = state.size;
      if (!v) return;

      var txt = GC.formatPrice(v.price);
      if ($buybarPrice) $buybarPrice.textContent = txt + ' · ' + t(v.color) + ' ' + v.size;
      if (animate && lastPrice !== null && lastPrice !== txt && !GC.reduce && typeof gsap !== 'undefined') {
        // Le prix "roule" : l'ancien monte, le nouveau arrive par le bas
        gsap.timeline()
          .to($price, { yPercent: -100, opacity: 0, duration: 0.25, ease: 'power2.in' })
          .add(function () { $price.textContent = txt; })
          .fromTo($price, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
      } else {
        $price.textContent = txt;
      }
      lastPrice = txt;

      // Stripe : en dollars, on utilise le lien "stripeLinkUSD" s'il existe ; sinon le lien en euros
      var usd = GC.currency === 'USD';
      var link = usd && !isPlaceholder(v.stripeLinkUSD) ? v.stripeLinkUSD : v.stripeLink;
      var chargedInEur = link === v.stripeLink;
      if ($payNote) {
        $payNote.hidden = !(usd && chargedInEur);
        $payNote.textContent = usd && chargedInEur
          ? t('Prix en dollars donné à titre indicatif. Le paiement est encaissé en euros :') + ' ' +
            new Intl.NumberFormat(GC.locale || 'fr-FR', { style: 'currency', currency: 'EUR' }).format(v.price) + '.'
          : '';
      }
      if (isPlaceholder(link)) {
        $pay.setAttribute('aria-disabled', 'true');
        $pay.removeAttribute('href');
        $pay.setAttribute('role', 'link');
        $payLabel.textContent = t('Paiement bientôt disponible');
      } else {
        var sep = link.indexOf('?') > -1 ? '&' : '?';
        $pay.href = link + sep + 'client_reference_id=' + encodeURIComponent(id) + '&locale=' + (GC.lang || 'fr');
        $pay.removeAttribute('aria-disabled');
        $pay.removeAttribute('role');
        $payLabel.textContent = t('Payer') + ' — ' + txt;
      }
      // PayPal (optionnel)
      if (v.paypalLink && !isPlaceholder(v.paypalLink)) {
        $paypal.hidden = false;
        $paypal.href = v.paypalLink;
      } else {
        $paypal.hidden = true;
        $paypal.removeAttribute('href');
      }
    }
    // Clic sur un bouton désactivé : on ne fait rien (pas d'alerte)
    $pay.addEventListener('click', function (e) {
      if ($pay.getAttribute('aria-disabled') === 'true') e.preventDefault();
    });

    // ----- Écoute des choix -----
    $colors.addEventListener('change', function (e) {
      state.color = e.target.value;
      if (typeof gsap !== 'undefined' && !GC.reduce) {
        var dot = e.target.parentNode.querySelector('.swatch__dot');
        gsap.fromTo(dot, { scale: 0.7 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.4)', clearProps: 'transform' });
      }
      renderSizes();
      swapGallery();
      update(true);
    });
    $sizes.addEventListener('change', function (e) {
      state.size = e.target.value;
      swapGallery();
      update(true);
    });

    renderGallery();
    update(false);

    // Petit utilitaire pour les tests : GC.checkout.select('Gris', '50×135 cm')
    GC.checkout = {
      select: function (color, size) {
        var c = $colors.querySelector('input[value="' + color + '"]');
        if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }
        var s = $sizes.querySelector('input[value="' + size + '"]');
        if (s && !s.checked) { s.checked = true; s.dispatchEvent(new Event('change', { bubbles: true })); }
        return { id: currentId(), href: $pay.getAttribute('href'), label: $payLabel.textContent, price: lastPrice };
      },
      slug: slug
    };
  };
})(window.GC);
