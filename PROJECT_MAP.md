# PROJECT_MAP — Curator

## [PROJECT_OVERVIEW]
- **Nom** : Curator — « Crée ta propre exposition ».
- **But** : explorer la collection de l'Art Institute of Chicago (AIC), constituer des expositions personnelles (titre + texte de présentation) et les présenter en mode visite plein écran.
- **Public / cadre** : projet de fin de module Front-End (ReactJS), individuel. Évaluation sur : respect des consignes, UI/UX, utilisation de React, gestion des données API, qualité du code, créativité.
- **Livraison** : 30/12/2026.
- **Langue** : interface en français. Le contenu provenant de l'API reste en anglais.
- **Périmètre** : front-end uniquement (pas de backend). Données utilisateur persistées en `localStorage`.

## [TECH_STACK]
> Versions cibles à figer au M1 (vérité terrain = `package.json` après scaffold). Aucune dépendance installée à ce stade.

| Élément | Choix | Version cible |
|---|---|---|
| Build | Vite (template `react`) | 6.x (dernier stable au scaffold) |
| UI | React + React DOM | 19.x |
| Routing | react-router-dom | 7.x |
| HTTP | Axios | 1.x (>= 1.7) |
| UI CSS | Bootstrap | 5.3.x |
| Styles | CSS personnalisé (variables, thème) | — |
| Tests (M10) | Vitest + @testing-library/react + jsdom | 3.x |
| Lint | ESLint (config Vite) | 9.x |
| Déploiement | Vercel (import GitHub) | — |

- Pas de state manager externe, pas de bibliothèque UI lourde, pas de bibliothèque dépréciée.
- Hooks autorisés en plus du module : `useContext` (thème, favoris) et un hook personnalisé `useLocalStorage`. Tout autre ajout : demander d'abord.

## [SYSTEM_FLOW]
Routes (hypothèse H1, validée par défaut) :
- `/` — **Explorer** : grille d'œuvres, recherche (debounce), filtres (type, période, domaine public activé par défaut), tri, pagination.
- `/artworks/:id` — **Détail d'une œuvre** : image IIIF, cartel, description (texte brut), favori, ajout à une exposition.
- `/favorites` — **Favoris** : œuvres sauvegardées (localStorage), hydratées via l'API.
- `/exhibitions` — **Mes expositions** : liste, création, suppression.
- `/exhibitions/new` — **Créer une exposition** : formulaire (titre + texte de présentation) avec validation.
- `/exhibitions/:id` — **Détail/édition d'une exposition** : modifier infos, ajouter/retirer des œuvres, réordonner.
- `/exhibitions/:id/visit` — **Mode Visite** (signature) : plein écran, navigation clavier, cartel par œuvre.
- `*` — **404** : message clair + lien vers l'accueil.

États UI par page (systématiques) :
- **Loading** : skeleton / indicateur de chargement.
- **Error** : message explicite + action « Réessayer ».
- **Empty** : message + action utile (réinitialiser filtres / créer une expo / explorer).

Flux principal :
1. L'utilisateur explore la collection (recherche + filtres + pagination).
2. Il ouvre une fiche œuvre, l'ajoute en favori ou à une exposition.
3. Il crée une exposition (formulaire validé) puis y organise des œuvres (ajout, retrait, réordonnancement).
4. Il lance le Mode Visite : défilement plein écran au clavier (←/→, Échap) avec cartel.

## [ARCHITECTURE]
Structure cible (simple, lisible, niveau stagiaire) :
```text
PFM-react/
  AGENTS.md
  ENONCE.md
  PROJECT_MAP.md
  vercel.json                 # M1 : rewrite SPA -> /index.html
  .gitignore                  # M1 : node_modules, dist, .vercel, .env*
  index.html
  package.json
  vite.config.js
  src/
    main.jsx                  # bootstrap React + Router + Providers
    App.jsx                   # déclaration des routes
    api/
      aic.js                  # instance Axios + fonctions (searchArtworks, getArtwork, getArtworksByIds, getArtworkTypes)
    components/
      layout/                 # Navbar.jsx, Footer.jsx, Layout.jsx
      artwork/                # ArtworkCard.jsx, ArtworkGrid.jsx, ArtworkFilters.jsx, Pagination.jsx
      exhibition/             # ExhibitionForm.jsx, ExhibitionCard.jsx, ExhibitionArtworkList.jsx
      common/                 # LoaderSkeleton.jsx, ErrorMessage.jsx, EmptyState.jsx, ImageWithFallback.jsx
    pages/
      HomePage.jsx            # Explorer
      ArtworkDetailPage.jsx
      FavoritesPage.jsx
      ExhibitionsPage.jsx
      ExhibitionFormPage.jsx  # création / édition
      ExhibitionDetailPage.jsx
      VisitModePage.jsx
      NotFoundPage.jsx
    context/
      ThemeContext.jsx        # dark mode
      FavoritesContext.jsx    # favoris partagés
    hooks/
      useLocalStorage.js      # hook personnalisé (persistance)
      useDebounce.js          # debounce de la recherche (petit hook utilitaire)
    utils/
      image.js                # buildIiifUrl(imageId, width)
      format.js               # stripHtml, helpers d'affichage
      constants.js            # API_BASE, champs (fields), taille de page
    styles/
      index.css               # variables de thème, overrides, styles visite
  public/
```

- **Données serveur** : API AIC (lecture seule, GET).
- **Données utilisateur** : `localStorage` (thème, favoris, expositions).
- **Modèle exposition (local)** : `{ id, title, intro, artworkIds: [], artworksSnapshot: [], createdAt }` (IDs + mini-snapshot titre/image pour affichage basique hors-ligne).

## [FEATURES]
### Noyau (obligatoire, M1–M7)
- **Explorer** : grille d'œuvres, recherche par mot-clé (debounce), filtres (type d'œuvre, période, domaine public), tri, pagination.
- **Détail œuvre** : fiche complète (image, cartel, description en texte brut), lien retour.
- **Favoris** : ajouter/retirer, page dédiée, persistance localStorage.
- **Expositions** : créer / modifier / supprimer (formulaire + validation), ajouter une œuvre à une expo, retirer une œuvre, réordonner les œuvres.

### Signature (M8)
- **Mode Visite** : affichage plein écran, navigation clavier (←/→, Échap), cartel par œuvre, compteur.

### Transversal
- Dark mode (persisté).
- Skeleton / blur-up (lqip) pour le chargement des images.
- Texte alternatif depuis `thumbnail.alt_text` (fallback : titre).
- Page 404.
- Responsive (mobile / desktop).
- États Loading / Error / Empty sur chaque page concernée.

### Bonus (après checkpoint M10 uniquement)
- **Lien de partage d'une exposition** : lien encodant l'exposition dans l'URL (hash) pour être ouvrable sur un autre navigateur/appareil sans backend (décision H7).
- **Œuvre du jour** : sélection déterministe par date, mise en cache locale.
- **Recherche par couleur** : filtre côté client sur `color.h` (teinte) parmi les résultats chargés (décision H8, best-effort ; voir limites API).

### Hors périmètre (non prévu)
- Authentification, backend, base de données distante.
- Écriture/modification côté API AIC.
- Fonctionnalités absentes de cette carte.

## [CONCEPTS CHECKLIST]
Correspondance concepts du module → implémentation prévue :

| Concept | Où il sera utilisé |
|---|---|
| Components | Découpage `layout/`, `artwork/`, `exhibition/`, `common/`, `pages/`. |
| Props & State | Props des cartes/listes (`ArtworkCard`, `ArtworkGrid`) ; state des filtres, pagination, formulaires, index de visite. |
| `useState` / `useEffect` | Fetch API, debounce recherche, chargement, écoute clavier en Mode Visite. |
| `useParams` | Lecture de l'id dans `/artworks/:id`, `/exhibitions/:id`, `/exhibitions/:id/visit`. |
| `useNavigate` | Redirection après soumission de formulaire, sortie du Mode Visite, retour depuis 404. |
| `useContext` | `ThemeContext` (dark mode), `FavoritesContext` (favoris partagés). |
| Hook personnalisé | `useLocalStorage` (thème, favoris, expositions). `useDebounce` (recherche) — petit hook utilitaire justifié. |
| Formulaires | Création/édition d'exposition (champs contrôlés + validation + messages d'erreur). |
| Routing (React Router) | `BrowserRouter`, `Routes`, `Route`, `NavLink`, route `*` (404), routes paramétrées. |
| Axios | Instance `api/aic.js` + `searchArtworks`, `getArtwork`, `getArtworksByIds`, `getArtworkTypes`. |
| Événements | `onChange`, `onSubmit`, `onClick`, `onKeyDown` (visite). |
| Rendu conditionnel | Loading / Error / Empty, fallback image (`onError`), badge domaine public. |
| Rendu de listes | Grille d'œuvres, liste de favoris, liste d'expositions, œuvres d'une exposition. |
| Styling | Bootstrap (grille/utilitaires) + CSS personnalisé (variables thème, cartes, mode visite). |

## [API NOTES]
Source : Art Institute of Chicago — `https://api.artic.edu/api/v1` (sans clé). Vérifications réelles effectuées le 2026-12-26 (requêtes GET PowerShell).

### Règles (AGENTS / doc)
- **60 requêtes/minute par IP** : debounce sur la recherche, cache mémoire simple, ne pas appeler l'API en boucle.
- **`limit` max 100** et **max 10 000 résultats** en recherche.
- **Toujours** utiliser le paramètre `fields`.
- **Images** : non stockées dans l'API. Construire l'URL IIIF depuis `image_id` : `{config.iiif_url}/{image_id}/full/843,/0/default.jpg` (`config.iiif_url` = `https://www.artic.edu/iiif/2`).
- **`is_public_domain` actif par défaut** (site public sur Vercel).
- **Image manquante** possible : prévoir un fallback (`onError`).
- **`description` contient du HTML** : afficher en texte brut (strip HTML), **jamais** `dangerouslySetInnerHTML`.
- **Footer obligatoire** : « Données : Art Institute of Chicago (CC0, description CC-BY) ».

### Résultats de vérification (réels)
- `GET /artworks/search?q=monet&fields=...&limit=3&page=1` → OK (`total=133668`, pagination OK, `config.iiif_url` présent).
- `GET /artworks?fields=...` (listing) → OK. `description` peut être HTML (`<p>...</p>`) ou `null`. `thumbnail` fournit `lqip` (base64), `alt_text`, `width`, `height`. `image_id` présent.
- Filtre domaine public : `query[term][is_public_domain]=true` → OK.
- Filtre type : `query[term][artwork_type_id]=1` (Painting) → OK.
- Filtres combinés : `query[bool][must][][term][is_public_domain]=true&query[bool][must][][term][artwork_type_id]=1` → OK.
- Période : `query[bool][must][][range][date_start][gte]=1800&query[bool][must][][range][date_end][lte]=1900` → OK. La forme `query[range]...` sans `bool/must` renvoie **400** (à éviter).
- IDs multiples : `GET /artworks?ids=16568,16571,64818&fields=...` → OK (3 œuvres retournées ; ordre non garanti → à réaligner côté client).
- Tri : `sort=date_start&order_by=desc` sur `/search` renvoie des valeurs incohérentes pour notre besoin ; sur `/artworks` le tri demandé est ignoré. **Décision** : tri côté client sur la page courante (titre A→Z, date ↑/↓).
- Couleur : le champ `color` (`h`, `s`, `l`, `percentage`, `population`) est présent. **Aucun paramètre de requête par couleur** (une recherche `q=red` = recherche texte). Le bonus « recherche par couleur » sera un filtrage côté client (best-effort), avec limite assumée.
- Référentiels : `/artwork-types` (IDs numériques, ex. Painting=1) et `/departments` (IDs string, ex. `PC-4`) → OK.
- IIIF : construction d'URL validée (base confirmée). Le fetch CLI de l'image a été bloqué par un challenge Cloudflare (hors navigateur) — **non vérifié en navigateur** ici ; à confirmer en M3 dans un `<img>`.
- CORS / `AIC-User-Agent` : **non vérifié en navigateur** ici. Recommandation : ne PAS envoyer de header `AIC-User-Agent` depuis le navigateur (risque de preflight inutile) ; ne l'ajouter qu'en cas de besoin réel prouvé.

## [DECISIONS & HYPOTHÈSES]
- **H1 (routes)** : structure de routes ci-dessus. Validée par défaut.
- **H2 (persistance)** : favoris + expositions en `localStorage` via `useLocalStorage`. Modèle expo : `{ id, title, intro, artworkIds, artworksSnapshot, createdAt }`.
- **H3 (domaine public)** : filtre activé par défaut.
- **H4 (filtres noyau)** : type d'œuvre, période, domaine public (+ recherche, tri, pagination). Pas de filtre département (non demandé).
- **H5 (tri)** : tri côté client sur la page courante (l'API n'est pas fiable pour ce besoin).
- **H6 (Mode Visite)** : plein écran applicatif (section plein viewport) + navigation clavier ; pas l'API Fullscreen navigateur.
- **H7 (partage expo, bonus)** : lien de partage par URL encodée (hash) — fonctionne sans backend. Décision par défaut (recommandation).
- **H8 (couleur, bonus)** : filtre couleur côté client sur `color.h` (best-effort). Décision par défaut (recommandation) ; limite API documentée.
- **Période** : presets simples (ex. Avant 1800 / 1800–1900 / 1900–1950 / 1950+) plutôt que saisie libre de dates (recommandation, plus robuste).
- **useDebounce** : petit hook utilitaire accepté (lisibilité) ; alternative = `setTimeout` dans `useEffect`.

## [MILESTONES]
> Un milestone à la fois : EXECUTE → VERIFY (`npm run build` + tests) → FIX → UPDATE PROJECT_MAP.md → STOP, attendre « كمل ».

### Session 2A (26/12)
- **M1 — Setup & squelette déployable** : scaffold Vite React, routes + Layout + pages vides, Navbar/Footer, `vercel.json` (rewrite), `.gitignore`, footer licence AIC, déploiement Vercel. *Vérif : `npm run build` OK ; navigation sans 404 au refresh sur Vercel.*
- **M2 — Design system & Dark mode** : variables CSS (palette/typo), `ThemeContext` + `useLocalStorage`, toggle, styles de base. *Vérif : bascule + persistance ; contraste lisible ; build OK.*
- **M3 — Couche API & grille Explorer** : `api/aic.js` (Axios, fields), `buildIiifUrl`, grille + cartes, fetch (is_public_domain=true), skeleton/error/empty, fallback image. *Vérif : images IIIF 843 affichées ; fallback OK ; retry sur erreur ; build OK.*
- **M4 — Recherche, filtres, tri, pagination** : recherche debounce, filtre type (référentiel API), période (presets→range), toggle domaine public (ON), tri client, pagination. *Vérif : recherche « monet » ; filtres combinés ; pagination conserve les filtres ; pas d'appel à chaque frappe.*

### Session 2B (27/12)
- **M5 — Page détail œuvre** : route paramétrée, fetch détail, cartel complet, description HTML→texte brut, image+alt+fallback, favori, ajout à une expo. *Vérif : `/artworks/16568` OK ; pas de HTML rendu ; fallback image.*
- **M6 — Favoris** : `FavoritesContext` + `useLocalStorage`, toggle carte/détail, page Favoris hydratée via `ids`, empty/error. *Vérif : ajout/retrait persistant au refresh.*
- **M7 — Expositions (CRUD + œuvres)** : modèle localStorage, liste + formulaire create/edit (validation), détail expo, ajout/retrait/réordonnancement d'œuvres. *Vérif : CRUD complet ; réordonnancement ; persistance.*

### Session 2C (27–28/12)
- **M8 — Mode Visite** : route visite, image+cartel+compteur, navigation boutons + clavier (←/→/Échap), gestion expo vide. *Vérif : clavier OK ; Échap revient au détail.*
- **M9 — Polish UI/UX + 404 + a11y** : responsive, messages FR, 404, focus/labels/alt, nettoyage console. *Vérif : parcours mobile/desktop ; 404 ; build OK.*
- **M10 — Tests + Final Review (CHECKPOINT livrable)** : tests utils (`buildIiifUrl`, `stripHtml`, logique favoris/expo) + 1 test composant ; revue manuelle. *Vérif : tests passent ; `npm run build` OK ; parcours noyau complet.*

### Session 2D — Bonus (après checkpoint, 28/12)
- **M11** : lien de partage (URL encodée). *Vérif : ouverture en session vierge.*
- **M12** : Œuvre du jour. *Vérif : stable sur la journée.*
- **M13** : recherche par couleur (client-side). *Vérif : filtre fonctionne sur résultats chargés ; limite documentée.*
- **M14** : revue finale + README.

**Règle de coupe en cas de retard** : couper Bonus → Polish → Signature. Ne jamais couper le noyau M1–M7. Gel des fonctionnalités le 29/12 midi.

## [SESSION HANDOFF]
- **Dernier milestone** : M1 terminé (Session 2A, 29/12/2026).
- **Prochain milestone** : M2 + M3 ensemble (Session 2A) — Design system & Dark mode, puis Couche API & grille Explorer. S'arrêter et attendre « كمل » après M2+M3.
- **Décisions actées** : H1–H8 + presets de période + `useDebounce` utilitaire (voir [DECISIONS & HYPOTHÈSES]). Planning réel ajusté : livraison 30/12 matin ; pas de Bonus M11–M14 ; M9 réduit (responsive + 404 + labels/alt) ; M10 = build + 3 tests utils simples.
- **État M1 (réel)** : scaffold Vite (React) créé, dépendances installées (react-router-dom, axios, bootstrap). Routes + Layout + Navbar/Footer + pages squelettes en place. `vercel.json` (rewrite SPA) et `.gitignore` (node_modules, dist, .vercel, .env*) à la racine. Favicon + titre FR. `npm run build` : **OK** (vite v6.4.6, built in 5.21s). Non vérifié : rendu visuel navigateur, responsive, console, déploiement Vercel réel.
- **Pièges API à retenir** : 60 req/min ; `limit`<=100 & max 10000 résultats ; toujours `fields` ; image IIIF depuis `image_id` (843px) + fallback `onError` ; `is_public_domain` ON par défaut ; `description` HTML → texte brut uniquement ; tri API non fiable → tri client ; pas de query couleur ; pas de header `AIC-User-Agent` côté navigateur.
- **Non vérifié (à faire en M3, navigateur)** : CORS réel navigateur, rendu `<img>` IIIF, comportement réseau réel.

## [ORPHANS & PENDING]
- Valider en M3 le rendu image IIIF dans le navigateur (test CLI bloqué par Cloudflare, non représentatif).
- Confirmer les versions exactes des dépendances au moment du scaffold M1.
- H7/H8/H-période : appliqués par défaut (recommandations) ; l'utilisateur pourra les ajuster avant le milestone concerné.
