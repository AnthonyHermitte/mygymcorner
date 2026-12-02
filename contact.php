<?php
/* =====================================================================
   contact.php — Reçoit le formulaire de contact.html et envoie un e-mail
   Fonctionne sur l'hébergement mutualisé OVH (fonction mail() de PHP).
   ===================================================================== */

// ---------------------------------------------------------------------
// 1. RÉGLAGES — à modifier si besoin
// ---------------------------------------------------------------------

// Adresse qui REÇOIT les messages du formulaire :
const DESTINATAIRE = 'contact.gymcorner@gmail.com';

// Adresse d'EXPÉDITION : elle doit appartenir à votre domaine (sinon OVH / Gmail
// peuvent bloquer l'e-mail). Créez-la dans OVH → E-mails, ou gardez "noreply".
const EXPEDITEUR = 'noreply@mygymcorner.com';

// Délai minimum (en secondes) entre l'affichage du formulaire et l'envoi.
// Un humain met plus de 3 secondes à écrire : en dessous, c'est sûrement un robot.
const DELAI_MINIMUM = 3;

// ---------------------------------------------------------------------
// 2. TRAITEMENT — rien à modifier en dessous
// ---------------------------------------------------------------------

function retour($ok) {
    header('Location: contact.html?' . ($ok ? 'envoye=1' : 'erreur=1'), true, 303);
    exit;
}

// Uniquement les envois du formulaire (pas d'accès direct à la page)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: contact.html', true, 303);
    exit;
}

// Nettoyage : supprime les espaces en trop et les caractères de contrôle
function champ($nom, $max) {
    $v = isset($_POST[$nom]) ? (string) $_POST[$nom] : '';
    $v = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v));
    return mb_substr($v, 0, $max);
}

$nom     = champ('nom', 100);
$email   = champ('email', 150);
$sujet   = champ('sujet', 40);
$message = champ('message', 5000);
$consent = isset($_POST['consentement']) && $_POST['consentement'] === '1';
$piege   = champ('website', 200);          // champ invisible : doit rester vide
$ts      = (int) champ('ts', 20);           // heure d'affichage du formulaire

// Anti-spam : champ piège rempli → on fait comme si tout allait bien, sans rien envoyer
if ($piege !== '') { retour(true); }

// Anti-spam : envoi trop rapide (seulement si l'heure a bien été transmise)
if ($ts > 0 && (time() - $ts) < DELAI_MINIMUM) { retour(false); }

// Validation des champs
$sujetsAutorises = ['Commande', 'Question produit', 'Partenariat', 'Autre'];
if ($nom === '' || $message === '' || !$consent) { retour(false); }
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { retour(false); }
if (!in_array($sujet, $sujetsAutorises, true)) { $sujet = 'Autre'; }

// Protection contre l'injection d'en-têtes (retours à la ligne interdits)
if (preg_match('/[\r\n]/', $nom . $email)) { retour(false); }

// Construction de l'e-mail
$objet = '=?UTF-8?B?' . base64_encode('[GYMCORNER] ' . $sujet . ' — ' . $nom) . '?=';
$corps = "Nouveau message depuis le formulaire de contact de mygymcorner.com\n\n"
       . "Nom : $nom\n"
       . "E-mail : $email\n"
       . "Sujet : $sujet\n"
       . "Date : " . date('d/m/Y H:i') . "\n\n"
       . "Message :\n" . $message . "\n";

$entetes = 'From: GYMCORNER <' . EXPEDITEUR . ">\r\n"
         . 'Reply-To: ' . $email . "\r\n"
         . "MIME-Version: 1.0\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n"
         . "Content-Transfer-Encoding: 8bit\r\n";

$envoye = @mail(DESTINATAIRE, $objet, $corps, $entetes, '-f' . EXPEDITEUR);
retour($envoye);
