# Itinerip

Site vitrine statique de plans de voyage, en ligne sur <https://itinerip.loouis.xyz/> : deux destinations, Bruxelles et Paris, fiches avec itinéraire jour par jour, recherche avec filtre de budget par personne et nombre de voyageurs, favoris « Mes envies », préparation de voyage en quatre étapes avec lien de partage, FAQ, guides, thème clair/sombre, interface français/anglais et consultation hors ligne.

> Itinerip est une maquette statique. Le site n'a pas de backend, ne traite aucun paiement et n'envoie aucun e-mail. Les plans sont gratuits ; les billets, les hôtels et les transports restent à la charge du voyageur.

## Fonctionnalités

- **Destinations** : deux villes en Europe, Bruxelles et Paris, avec pays, continent, tags et prix indicatif par personne pour trois nuits (vol non inclus). Chaque carte ouvre une fiche complète avec un itinéraire jour par jour (3 jours, 3 activités par jour).
- **Voyages complets de référence — Bruxelles et Paris** : Bruxelles est la première carte de la liste (badge « Coup de cœur », Belgique, 400 €, tags Ville, Gastro et Culture) et Paris la deuxième (France, 541 €, tags Ville, Gastro et Culture). Leur fiche complète, en français et en anglais, présente 3 hôtels (économique, milieu de gamme, luxe), 3 restaurants (petit budget, budget moyen, gastronomie), 5 activités détaillées, un itinéraire Jour 1 à Jour 3 et une section « À prévoir » en quatre cartes (santé, transport, sécurité, réservations à faire à l'avance) avec des repères pratiques et des prix indicatifs. La préparation de voyage propose ces hôtels, restaurants et activités avec leurs vrais prix pour estimer le budget.
- **Recherche, filtres et tri** : recherche par ville, pays ou continent ; filtres par continent, durée, type de voyage et envie (Ville, Gastro, Culture) ; curseur de budget maximum par personne ; nombre de voyageurs de 1 à 6 avec boutons + et − ; tri par prix ou popularité. Seules les destinations dans le budget sont affichées.
- **URL partageable** : les filtres, la recherche, le budget et la vue « Mes envies » sont synchronisés avec les paramètres de l'URL (`q`, `continent`, `duree`, `type`, `max`, `envies`).
- **Favoris « Mes envies »** : le cœur de chaque carte ajoute ou retire la destination, avec conservation dans `localStorage` après rechargement. Le bouton « Mes envies » (filtres et navigation) liste les destinations favorites, avec un message quand la liste est vide.
- **Préparation de voyage** : assistant en quatre étapes (hôtel, restaurants, activités, récapitulatif) avec étapes débloquées dans l'ordre et nombre de voyageurs. Le budget estimé se recalcule selon les dates, l'hôtel, les restaurants, les activités et les voyageurs. La confirmation permet de télécharger le plan, de copier un lien unique (`#plan=...`), de partager ou d'imprimer. Le lien encode le plan (destination, dates, hôtel, restaurants, activités, voyageurs) dans le fragment de l'URL ; l'ouvrir reconstruit le récapitulatif sans serveur.
- **FAQ et guides** : six questions/réponses en accordéon avec données structurées JSON-LD `FAQPage`, et trois guides courts dépliables.
- **Quiz « Quelle destination pour toi ? »** : bouton dans le hero, 4 questions (envie, budget, durée, saison) et destination recommandée avec accès direct à sa fiche.
- **Checklist bagages et compte à rebours** : liste d'objets générée selon les tags de la destination et la durée du séjour, cochable et sauvegardée par destination ; compte à rebours J-X basé sur la date de départ.
- **Répartition du budget** : barres CSS par poste (hôtel, restaurants, activités) avec montant total et montant par jour, mises à jour avec les choix.
- **Exports** : image PNG du récapitulatif dessinée sur un canvas, fichier calendrier `.ics` avec une étape par jour (sans librairie externe).
- **Comparateur** : 2 destinations ou plus comparées côte à côte (prix, durée, activités, catégories).
- **Tirage au sort** : destination choisie au hasard parmi les destinations qui correspondent aux filtres actifs, avec animation CSS.
- **Notes de voyage** : note personnelle enregistrée par destination dans le navigateur.
- **Filtres par envie** : chips Plage, Montagne, Ville, Gastro, Culture à côté du budget, chaque destination ayant ses tags.
- **Pages légales séparées** : `mentions-legales.html` et `confidentialite.html`, en français et en anglais, avec le même en-tête, le même pied de page, le même thème clair/sombre et le même bouton de langue. Elles détaillent l'éditeur, l'hébergeur Vercel Inc., la propriété intellectuelle, le stockage local (favoris, comparateur, bagages, date de départ et compte à rebours, notes, langue, thème, voyageurs, derniers choix), l'absence d'envoi vers un serveur, les cookies, les responsabilités, le retour/annulation et le droit belge. La page d'accueil ne garde que les liens du pied de page.
- **Nom du site** : le nom « Itinerip » est affiché en texte dans l'en-tête et le pied de page, sans image de logo ni favicon.
- **Apparence** : thème clair ou sombre mémorisé (ou préférence système au premier chargement), palette Vice City dominée par l'orange coucher de soleil #FF7A3D et le jaune chaud #FFD166 (boutons, accents, badges, liens, dégradés), sur fonds nuit indigo #1A0B2E et #2B1055 en sombre et crème en clair ; le rose néon #FF2E93 ne reste qu'en petit détail sur la barre « Activités » du budget, et le cyan #22D3C5 n'est plus utilisé, avec dégradés crépusculaires orange et jaune sur le hero et les titres, polices Fraunces et Epilogue. Les changements de couleur et de thème fondent en douceur (0,35 s), avec un fondu d'opacité pour le dégradé du hero et les titres, et sans transition si `prefers-reduced-motion` est actif. Le hero, les bandeaux, l'appel au contact et le pied de page gardent des séparations nettes.
- **Langues** : bascule français/anglais des textes statiques de l'interface (navigation, hero, sections, pied de page). Les cartes, les filtres et l'assistant restent en français.
- **Accessibilité** : structure sémantique, libellés ARIA, piège de focus dans la fenêtre de préparation, cibles tactiles adaptées et respect des préférences de mouvement réduit.
- **Hors ligne** : un service worker met en cache le squelette du site pour un affichage hors ligne.

## Démarrage local

Le projet n'a ni dépendance ni étape de build. Il suffit de servir les fichiers avec un serveur HTTP statique :

```bash
python3 -m http.server 3000
```

Ouvrir ensuite <http://localhost:3000>.

Le service worker ne s'active que sur `localhost` ou en HTTPS. Sans serveur HTTP (ouverture directe de `index.html`), le site fonctionne, mais le mode hors ligne n'est pas disponible.

## Structure du projet

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page d'accueil : en-tête, hero, destinations, assistant, sections de contenu, FAQ, guides, contact et pied de page. Contient aussi le sprite SVG des icônes. |
| `mentions-legales.html` | Page des mentions légales (FR/EN) : éditeur, hébergeur, propriété intellectuelle, stockage local, cookies, responsabilités, retour/annulation, droit belge. |
| `confidentialite.html` | Politique de confidentialité (FR/EN) : données enregistrées dans le navigateur, absence de serveur et de cookies de suivi, email via le client mail, comment vider le stockage du site. |
| `sitemap.xml` | Plan du site : accueil, mentions légales et confidentialité. |
| `styles.css` | Feuille de style complète : jetons de couleurs, mise en page responsive, thèmes clair/sombre, styles d'impression et de mouvement réduit. |
| `script.js` | Données des destinations, itinéraires et fiches complètes de Bruxelles et Paris (FR/EN), recherche, filtres, budget, voyageurs, tri, favoris « Mes envies », assistant, lien de partage `#plan=`, fiches destination, traductions et enregistrement du service worker. |
| `sw.js` | Service worker hors ligne : précache des fichiers du site et stratégie cache d'abord. |
| `og-image.jpg` | Image de partage social référencée dans les balises Open Graph et Twitter. |
| `README.md` | Présentation, fonctionnement et consignes de développement. |
| `.gitignore` | Exclut les captures de test locales, les journaux et les fichiers système ou d'éditeur. |
| `.editorconfig` | Règles de formatage communes : UTF-8, fins de ligne LF, indentation de deux espaces. |
| `.gitattributes` | Normalise les fins de ligne et déclare les images comme fichiers binaires. |

## Données locales

Tout est stocké dans le navigateur, sans serveur :

| Clé `localStorage` | Contenu |
| --- | --- |
| `itinerip_favorites` | Liste des villes favorites. |
| `itinerip_state` | Derniers choix de l'assistant : destination, dates, hôtel, restaurants, activités et voyageurs. |
| `itinerip_travelers` | Nombre de voyageurs (1 à 6). |
| `itinerip_compare` | Destinations choisies pour le comparateur. |
| `itinerip_packing` | Objets cochés dans la checklist bagages, par destination. |
| `itinerip_notes` | Notes personnelles de voyage, par destination. |
| `itinerip_state` (champ `dateIn`) | Date de départ utilisée par le compte à rebours. |
| `itinerip_lang` | Langue de l'interface (`fr` ou `en`). |
| `theme` | Thème actif (`light` ou `dark`). |

Effacer les données du site dans le navigateur remet ces préférences à zéro.

## Photos et contenus externes

- Les photos des destinations sont chargées à la demande depuis l'API Wikipédia (`fr.wikipedia.org`), avec quelques images de secours Wikimedia et un visuel de remplacement généré en SVG si aucune image n'est disponible.
- Les photos Wikipédia et Wikimedia ont des licences variables : vérifier chaque licence avant une réutilisation commerciale.
- Les polices Fraunces et Epilogue sont chargées depuis Google Fonts sous licence SIL Open Font License.
- Le formulaire de contact ouvre le client de messagerie du visiteur avec l'adresse `itinerip@loouis.xyz` ; aucun message n'est envoyé par le site.

## Mode hors ligne et mises à jour

`sw.js` précharge `/`, `/index.html`, `/styles.css`, `/script.js`, `/mentions-legales.html` et `/confidentialite.html` dans le cache `itinerip-v51`, puis sert ces fichiers en priorité depuis le cache.

Les polices Google Fonts, les photos distantes et `og-image.jpg` ne sont pas mis en cache : ils restent nécessaires en ligne ou sont remplacés par les visuels de secours.

Après une modification du site, incrémenter la constante `CACHE` dans `sw.js` (par exemple `itinerip-v52`) pour que les visiteurs reçoivent les nouveaux fichiers.

## Limites connues

- Les hôtels, restaurants et activités proposés dans l'assistant sont des exemples de démonstration ; aucune disponibilité ni aucun tarif réel n'est vérifié.
- Les prix, horaires et numéros de la section « À prévoir » sont des repères indicatifs vérifiés fin 2026 ; ils peuvent changer, il faut les confirmer auprès des sites officiels (STIB, RATP, Île-de-France Mobilités, SNCB, Eurostar, musées).
- Le quiz et le tirage au sort utilisent une formule de score simple sur les tags, le prix, la durée et la saison.
- Le fichier `.ics` crée des événements d'une journée à partir de la date d'arrivée choisie ; si aucune date n'est saisie, il part de la date du jour.
- Le bouton de réservation du hero fait défiler la page jusqu'aux destinations.
- La traduction anglaise ne couvre pas encore les cartes de destination, les filtres ni l'assistant, sauf les fiches complètes de Bruxelles et Paris (hôtels, restaurants, activités, itinéraire et section « À prévoir ») et leurs options de réservation.
- Aucun paiement, compte utilisateur ou suivi de commande n'est géré.

## Licence et crédits

Le dépôt ne contient pas encore de fichier `LICENSE`. Le code et les contenus propres à Itinerip restent la propriété de leur auteur. Les polices, photos et autres ressources tierces restent soumises à leurs licences respectives.
