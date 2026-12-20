# Itinerip

Site vitrine statique de plans de voyage : 42 destinations, recherche et filtres, favoris, préparation de voyage en quatre étapes, thème clair/sombre, interface français/anglais et consultation hors ligne.

> Itinerip est une maquette statique. Le site n'a pas de backend, ne traite aucun paiement et n'envoie aucun e-mail. Les plans sont gratuits ; les billets, les hôtels et les transports restent à la charge du voyageur.

## Fonctionnalités

- **Destinations** : 42 villes réparties sur plusieurs continents, avec pays, continent et prix indicatif pour trois nuits (vol non inclus).
- **Recherche, filtres et tri** : recherche par ville, pays ou continent ; filtres par continent, budget, durée et type de voyage ; tri par prix ou popularité.
- **URL partageable** : les filtres et la recherche sont synchronisés avec les paramètres de l'URL (`q`, `continent`, `budget`, `duree`, `type`).
- **Favoris** : ajout et retrait de destinations, conservés dans `localStorage`.
- **Préparation de voyage** : assistant en quatre étapes (hôtel, restaurants, activités, récapitulatif) avec étapes débloquées dans l'ordre. La confirmation permet de télécharger le plan, de copier un lien, de partager ou d'imprimer.
- **Apparence** : thème clair ou sombre mémorisé, palette Vanille, Sable Chaud, Horizon Blue, Terre Cuite Douce et Ebony Ink, polices Fraunces et Epilogue.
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
| `index.html` | Page unique : en-tête, hero, destinations, assistant, sections de contenu, contact, mentions légales et pied de page. Contient aussi le sprite SVG des icônes. |
| `styles.css` | Feuille de style complète : jetons de couleurs, mise en page responsive, thèmes clair/sombre, styles d'impression et de mouvement réduit. |
| `script.js` | Données des destinations, recherche, filtres, tri, favoris, assistant, partage/téléchargement/impression, traductions et enregistrement du service worker. |
| `sw.js` | Service worker hors ligne : précache des fichiers du site et stratégie cache d'abord. |
| `favicon.svg` | Favicon vectoriel Itinerip. |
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
| `itinerip_state` | Derniers choix de l'assistant : dates, hôtel, restaurants et activités. |
| `itinerip_lang` | Langue de l'interface (`fr` ou `en`). |
| `theme` | Thème actif (`light` ou `dark`). |

Effacer les données du site dans le navigateur remet ces préférences à zéro.

## Photos et contenus externes

- Les photos des destinations sont chargées à la demande depuis l'API Wikipédia (`fr.wikipedia.org`), avec quelques images de secours Wikimedia et un visuel de remplacement généré en SVG si aucune image n'est disponible.
- Les photos Wikipédia et Wikimedia ont des licences variables : vérifier chaque licence avant une réutilisation commerciale.
- Les polices Fraunces et Epilogue sont chargées depuis Google Fonts sous licence SIL Open Font License.
- Le formulaire de contact ouvre le client de messagerie du visiteur avec l'adresse `contact@itinerip.fr` ; aucun message n'est envoyé par le site.

## Mode hors ligne et mises à jour

`sw.js` précharge `/`, `/index.html`, `/styles.css`, `/script.js` et `/favicon.svg` dans le cache `itinerip-v35`, puis sert ces fichiers en priorité depuis le cache.

Les polices Google Fonts, les photos distantes et `og-image.jpg` ne sont pas mis en cache : ils restent nécessaires en ligne ou sont remplacés par les visuels de secours.

Après une modification du site, incrémenter la constante `CACHE` dans `sw.js` (par exemple `itinerip-v36`) pour que les visiteurs reçoivent les nouveaux fichiers.

## Limites connues

- Les hôtels, restaurants et activités proposés dans l'assistant sont des exemples de démonstration ; aucune disponibilité ni aucun tarif réel n'est vérifié.
- Le bouton de réservation du hero fait défiler la page jusqu'aux destinations.
- La traduction anglaise ne couvre pas encore les cartes de destination, les filtres ni l'assistant.
- Aucun paiement, compte utilisateur ou suivi de commande n'est géré.

## Licence et crédits

Le dépôt ne contient pas encore de fichier `LICENSE`. Le code et les contenus propres à Itinerip restent la propriété de leur auteur. Les polices, photos et autres ressources tierces restent soumises à leurs licences respectives.
