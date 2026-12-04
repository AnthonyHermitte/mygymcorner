/* =====================================================================
   i18n.js — Langue et devise du site
   - Le site est écrit en français. Les traductions sont dans assets/i18n/<langue>.js
     (une ligne = une phrase française -> sa traduction).
   - Langues : fr (par défaut), en, es, pt, nl.  Devises : EUR (par défaut), USD.
   - Choix du visiteur mémorisé dans le navigateur ; ?lang=en ou ?cur=USD dans l'adresse
     force un choix (pratique pour partager un lien).
   - Premier passage : la langue du navigateur est utilisée si elle fait partie de la liste.
   Chargé de façon synchrone dans le <head>, puis GC.i18n.run() en bas de page.
   ===================================================================== */
window.GC = window.GC || {};
(function (GC) {
  var LANGS = {
    fr: { name: 'Français', locale: 'fr-FR' },
    en: { name: 'English', locale: 'en-US' },
    es: { name: 'Español', locale: 'es-ES' },
    pt: { name: 'Português', locale: 'pt-PT' },
    nl: { name: 'Nederlands', locale: 'nl-NL' }
  };
  var CURRENCIES = { EUR: '€', USD: '$' };
  var ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
  var META = ['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description', 'og:image:alt'];

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var params = new URLSearchParams(location.search);

  // ----- Langue -----
  var lang = (params.get('lang') || '').toLowerCase();
  if (LANGS[lang]) store('gc_lang', lang);
  else lang = store('gc_lang');
  if (!LANGS[lang]) {
    lang = 'fr';
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    var code = nav.slice(0, 2).toLowerCase();
    if (LANGS[code]) lang = code;
  }
  // ----- Devise -----
  var cur = (params.get('cur') || '').toUpperCase();
  if (CURRENCIES[cur]) store('gc_cur', cur);
  else cur = store('gc_cur');
  if (!CURRENCIES[cur]) cur = 'EUR';

  GC.lang = lang;
  GC.currency = cur;
  GC.locale = LANGS[lang].locale;
  document.documentElement.lang = lang;

  // Dictionnaire de la langue choisie (chargé tout de suite, avant la page)
  var DICT = {};
  window.GC_I18N = function (d) { DICT = d || {}; };
  if (lang !== 'fr') {
    document.documentElement.classList.add('i18n-wait');
    // même dossier que ce script (fonctionne aussi pour la page 404, servie à n'importe quelle adresse)
    var me = document.currentScript && document.currentScript.src;
    var base = me ? me.replace(/js\/i18n\.js.*$/, 'i18n/') : 'assets/i18n/';
    document.write('<script src="' + base + lang + '.js?v=20261204c"><\/script>');
    setTimeout(function () { document.documentElement.classList.remove('i18n-wait'); }, 2500); // sécurité
  }

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  /* Traduit une phrase française (renvoie le français si aucune traduction) */
  GC.t = function (fr) {
    if (lang === 'fr' || !fr) return fr;
    var k = norm(fr);
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : fr;
  };

  /* Prix : le site est en euros. En dollars, on prend le prix "priceUSD" de la variante
     s'il est renseigné dans config.js, sinon on convertit avec le taux de config.js. */
  GC.money = function (eur) {
    var cfg = window.GC_CONFIG || {};
    var value = Number(eur);
    if (cur === 'USD') {
      var fixed = null;
      var v = cfg.variants || {};
      Object.keys(v).forEach(function (id) { if (v[id].price === value && v[id].priceUSD > 0) fixed = v[id].priceUSD; });
      var rate = (cfg.currencies && cfg.currencies.USD && cfg.currencies.USD.rate) || 1;
      value = fixed !== null ? fixed : Math.round(value * rate * 100) / 100;
    }
    return new Intl.NumberFormat(GC.locale, { style: 'currency', currency: cur }).format(value);
  };
  GC.formatPrice = GC.money;

  // ----- Traduction du document -----
  // Renvoie la traduction, ou null si rien à changer (texte inconnu ou identique)
  function lookup(s) {
    var k = norm(s);
    if (!k || !Object.prototype.hasOwnProperty.call(DICT, k)) return null;
    return norm(DICT[k]) === k ? null : DICT[k];
  }
  function translateText(node) {
    var raw = node.nodeValue, t = lookup(raw);
    if (t === null) return;
    var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + t + trail;
  }
  function translateAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute && el.getAttribute(ATTRS[i]);
      var t = a && lookup(a);
      if (t !== null && t !== undefined && t !== a) el.setAttribute(ATTRS[i], t);
    }
  }
  function skip(el) { return el && el.closest && el.closest('script, style, [data-i18n-skip]'); }
  function walk(root) {
    if (root.nodeType === 3) { if (!skip(root.parentNode)) translateText(root); return; }
    if (root.nodeType !== 1 || skip(root)) return;
    translateAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && /^(SCRIPT|STYLE)$/.test(n.tagName)) return NodeFilter.FILTER_REJECT;
        if (n.nodeType === 1 && n.hasAttribute('data-i18n-skip')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) translateText(n); else translateAttrs(n); }
  }

  // ----- Sélecteur langue / devise (dans le header) -----
  function buildSwitcher(host) {
    var id = 'langcur-' + Math.random().toString(36).slice(2, 7);
    host.setAttribute('data-i18n-skip', '');
    host.innerHTML =
      '<button class="langcur__btn" type="button" aria-expanded="false" aria-controls="' + id + '" aria-label="' +
        GC.t('Langue et devise') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/></svg>' +
        '<span>' + lang.toUpperCase() + ' · ' + CURRENCIES[cur] + '</span></button>' +
      '<div class="langcur__panel" id="' + id + '" hidden>' +
        '<p class="langcur__title">' + GC.t('Langue') + '</p><ul>' +
        Object.keys(LANGS).map(function (k) {
          return '<li><button type="button" lang="' + k + '" data-set-lang="' + k + '"' + (k === lang ? ' aria-current="true"' : '') + '>' + LANGS[k].name + '</button></li>';
        }).join('') + '</ul>' +
        '<p class="langcur__title">' + GC.t('Devise') + '</p><ul class="langcur__cur">' +
        Object.keys(CURRENCIES).map(function (k) {
          return '<li><button type="button" data-set-cur="' + k + '"' + (k === cur ? ' aria-current="true"' : '') + '>' + k + ' ' + CURRENCIES[k] + '</button></li>';
        }).join('') + '</ul></div>';
    var btn = host.querySelector('.langcur__btn'), panel = host.querySelector('.langcur__panel');
    function toggle(open) {
      panel.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      host.classList.toggle('is-open', open);
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(panel.hidden); });
    document.addEventListener('click', function (e) { if (!host.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { toggle(false); btn.focus(); } });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var l = b.getAttribute('data-set-lang'), c = b.getAttribute('data-set-cur');
      if (l) store('gc_lang', l);
      if (c) store('gc_cur', c);
      // on recharge la page sans les paramètres ?lang / ?cur
      var u = new URL(location.href); u.searchParams.delete('lang'); u.searchParams.delete('cur');
      location.replace(u.toString());
    });
  }

  GC.i18n = {
    langs: LANGS,
    run: function () {
      if (lang !== 'fr') {
        document.title = GC.t(document.title);
        document.querySelectorAll('meta').forEach(function (m) {
          var key = m.getAttribute('name') || m.getAttribute('property');
          if (META.indexOf(key) > -1 && m.content) m.content = GC.t(m.content);
        });
        walk(document.body);
        // Les textes ajoutés ensuite par le JavaScript sont traduits au passage
        new MutationObserver(function (list) {
          list.forEach(function (m) {
            if (m.type === 'attributes') { if (!skip(m.target)) translateAttrs(m.target); }
            else if (m.type === 'characterData') { if (!skip(m.target.parentNode)) translateText(m.target); }
            else m.addedNodes.forEach(walk);
          });
        }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      }
      // Pages légales traduites : on rappelle que seule la version française fait foi
      var legal = lang !== 'fr' && document.querySelector('.legal__body');
      if (legal) {
        var note = document.createElement('p');
        note.className = 'legal__lang-note';
        note.textContent = GC.t('Traduction fournie à titre informatif. Seule la version française fait foi.');
        legal.insertBefore(note, legal.firstChild);
      }
      document.querySelectorAll('[data-langcur]').forEach(buildSwitcher);
      document.documentElement.classList.remove('i18n-wait');
    }
  };
})(window.GC);
