/* =====================================================================
   GYMCORNER — FICHIER DE CONFIGURATION
   ---------------------------------------------------------------------
   C'est LE fichier à modifier pour changer : prix, liens de paiement,
   e-mail, réseaux sociaux, livraison, textes courts.
   Vous n'avez jamais besoin de toucher au HTML pour ça.

   Règles :
   - Les prix s'écrivent avec un POINT : 22.90 (pas 22,90)
   - Gardez les guillemets "..." autour des textes
   - Gardez la virgule à la fin de chaque ligne (sauf la dernière d'un bloc)
   ===================================================================== */

window.GC_CONFIG = {
  brand: "GYMCORNER",
  domain: "https://www.mygymcorner.com",

  // E-mail de contact (repris du site actuel — vérifiez qu'il est toujours bon)
  email: "contact.gymcorner@gmail.com",

  currency: "EUR",

  /* DOLLARS (le visiteur peut choisir € ou $ en haut du site)
     - Par défaut, le prix en dollars = prix en euros × "rate" (taux EUR → USD).
       ⚠️ Mettez ce taux à jour de temps en temps (ex. sur xe.com).
     - Pour fixer vous-même un prix en dollars, ajoutez  priceUSD: 26.90  à une variante.
     - Pour encaisser vraiment en dollars, créez un lien Stripe en USD et ajoutez
       stripeLinkUSD: "https://buy.stripe.com/..."  à la variante. Sans ce lien,
       le paiement reste en euros et un message le dit au client. */
  currencies: {
    USD: { rate: 1.16 }   // ← taux approximatif, à vérifier
  },

  // Variante sélectionnée à l'ouverture de la page
  defaultVariant: "noir-40x100",

  /* -------------------------------------------------------------------
     VARIANTES
     - stripeLink : le lien "Payment Link" créé dans Stripe pour CETTE variante.
       Tant qu'il contient le mot REMPLACER, le bouton affiche
       "Paiement bientôt disponible" (désactivé).
     - paypalLink : optionnel. Lien d'un bouton PayPal hébergé.
       Laissez "" (vide) pour masquer le bouton PayPal.
       (PayPal peut aussi s'activer directement dans Stripe, voir le README.)
     - sku : référence fournisseur CJ, pour vous y retrouver.
     ------------------------------------------------------------------- */
  variants: {
    "noir-40x100": { color: "Noir", size: "40×100 cm", price: 22.90, sku: "CJMJ307234101AZ", stripeLink: "https://buy.stripe.com/5kQdR3a0I69l6JAggt9oc00", paypalLink: "" },
    "noir-50x135": { color: "Noir", size: "50×135 cm", price: 25.90, sku: "CJMJ307234102BY", stripeLink: "https://buy.stripe.com/28EcMZgp6eFRaZQ5BP9oc01", paypalLink: "" },
    "gris-40x100": { color: "Gris", size: "40×100 cm", price: 22.90, sku: "CJMJ307234103CX", stripeLink: "https://buy.stripe.com/cNicMZ1uc55h4Bs4xL9oc02", paypalLink: "" },
    "gris-50x135": { color: "Gris", size: "50×135 cm", price: 25.90, sku: "CJMJ307234104DW", stripeLink: "https://buy.stripe.com/3cIeV7dcU55hec23tH9oc03", paypalLink: "" }
  },

  // Pastilles de couleur (code hex affiché dans le sélecteur)
  colors: {
    "Noir": "#111113",
    "Gris": "#5c5d61"
  },

  /* Photos de la galerie d'achat, par couleur.
     Ce sont des noms d'images du dossier assets/img (sans taille ni extension).
     "{size}" est remplacé automatiquement par 40x100 ou 50x135 selon la taille choisie. */
  gallery: {
    "Noir": ["noir-avant", "noir-arriere", "noir-poche", "noir-{size}"],
    "Gris": ["gris-avant", "gris-arriere", "gris-poche", "gris-{size}", "gris-detail"]
  },

  shipping: {
    countries: ["France", "Belgique", "Luxembourg"],
    delay: "10 à 12 jours ouvrés",       // ← délai estimé
    price: "0 €"                         // ex. "0 €" ou "4,90 €"
  },

  // Droit de rétractation légal (ne pas descendre sous 14 jours)
  returnsDays: 14,

  /* Avis clients : laissez enabled: false tant que vous n'avez pas de VRAIS avis.
     Format d'un avis : { name: "Prénom N.", rating: 5, text: "…", date: "2026-11-01" }
     ⚠️ Les faux avis sont illégaux en France. */
  reviews: { enabled: false, items: [] },

  // Réseaux sociaux : collez l'URL complète. Vide = icône masquée.
  socials: {
    instagram: "https://www.instagram.com/mygymcorner/",
    tiktok: "https://www.tiktok.com/@mygymcorner",
    youtube: "https://www.youtube.com/@mygymcorner",
    facebook: "",
    x: "https://x.com/mygymcorner"
  }
};
