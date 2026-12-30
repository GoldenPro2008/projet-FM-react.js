# PROJECT_MAP — Curator

## [PROJECT_OVERVIEW]
- **Nom** : Curator — « Crée ta propre exposition ».
- **Sous-titre / axe contenu** : Arts décoratifs & patrimoine (sélection filtrée, contenu propre).
- **But** : explorer une sélection « arts décoratifs & patrimoine » de la collection de l'Art Institute of Chicago (AIC), constituer des expositions personnelles (titre + texte de présentation) et les présenter en mode visite plein écran.
- **Public / cadre** : projet de fin de module Front-End (ReactJS), individuel. Évaluation sur : respect des consignes, UI/UX, utilisation de React, gestion des données API, qualité du code, créativité. Utilisateur musulman : le contenu affiché doit rester propre (pas de nudité / images indécentes).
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
- `/exhibitions/new` — **Créer une exposition** : formulaire (titre + texte de présentation + image de couverture optionnelle : lien `http(s)://` ou fichier JPEG/PNG/WebP ≤ 3 Mo compressé) avec validation.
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
- **Modèle exposition (local)** : `{ id, title, intro, coverImage, artworkIds: [], artworksSnapshot: [], createdAt }` (`coverImage` : URL `http(s)://` ou data URL JPEG, `null` si absente ; `coverImage` optionnel, les anciennes expositions sans ce champ restent compatibles).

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
- **H9 (contenu propre, priorité utilisateur)** : axe « Arts décoratifs & patrimoine ». Whitelist stricte de 20 types d'œuvres (vérifiée via API, sans Religious/Ritual Object, Funerary Object ni Mask) appliquée par défaut ET sur toute recherche/filtre ; le type choisi par l'utilisateur doit appartenir à la whitelist. Filtre client `isSafeArtwork` (mots-clés sensibles dans `title/subject_titles/classification_titles/style_titles/term_titles`) + blocage d'affichage image/message « Œuvre non disponible » si signalée. **Limite assumée** : l'IA ne voit pas les images ; le filtrage repose sur les métadonnées texte uniquement, donc le risque zéro ne peut pas être garanti.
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
- **Dernier milestone** : modification chirurgicale « image de couverture optionnelle d'exposition » terminée (30/12/2026), après M9 réduit + README.md. **STOP** : attendre « كمل » pour toute suite.
- **Prochain milestone** : aucun sans ordre explicite (M8 Visite, Bonus M11–M14, M10 tests restent exclus en mode urgence ; non fait : tests Vitest, vérif navigateur/responsive réel).
- **Mode urgence / périmètre** : livraison 30/12 matin ; pas de Bonus, pas de Visite, pas de Polish supplémentaire ; M7 simplifié = création (formulaire validé) + liste + suppression + ajout/retrait d'œuvre depuis la fiche détail, **sans réordonnancement ni édition**. Interface en français avec accents conservés (é è à ç ô).
- **M5 (réel, code)** : `src/pages/ArtworkDetailPage.jsx` — route `/artworks/:id`, `getArtwork(id)`, image IIIF 843 via proxy `/iiif` + `ImageWithFallback` + `alt` (`thumbnail.alt_text` / titre), cartel complet (artiste, date, type, matériaux, dimensions, origine, badge domaine public), `stripHtml(description)` en texte brut (jamais `dangerouslySetInnerHTML`), bouton favori, sélecteur d'ajout à une exposition ; sécurité `isAllowedArtwork` (whitelist + `isSafeArtwork`) avant tout affichage, sinon « Œuvre non disponible » ; loading/error/retry.
- **M6 (réel, code)** : `src/context/FavoritesContext.jsx` (Provider monté dans `src/main.jsx`, `useLocalStorage('curator_favorites', [])`, `isFavorite`, `toggleFavorite`) ; `src/components/artwork/ArtworkCard.jsx` bouton étoile + `isAllowedArtwork` ; `src/pages/FavoritesPage.jsx` hydratation via `getArtworksByIds` + `filterSafeArtworks`, loading/error/empty, retrait par étoile.
- **M7 simplifié (réel, code)** :
  - `src/utils/exhibitions.js` : clé `curator_exhibitions`, modèle `{ id, title, intro, coverImage, artworkIds, artworksSnapshot, createdAt }` (`coverImage` ajouté ensuite, rétrocompatible), `makeArtworkSnapshot`, `createExhibition`, `addArtworkToExhibition` (sans doublon), `removeArtworkFromExhibition`, `validateExhibitionForm` (titre 3–80 car., présentation 10–500 car.).
  - `src/pages/ExhibitionsPage.jsx` : liste + miniatures snapshot + suppression (confirm).
  - `src/pages/ExhibitionFormPage.jsx` : formulaire contrôlé création + validation + `useNavigate` ; `/exhibitions/:id/edit` redirige vers le détail (pas d'édition).
  - `src/pages/ExhibitionDetailPage.jsx` : titre/intro, œuvres (fiche + retrait), suppression expo ; pas de réordonnancement, pas de bouton visite.
  - `src/styles/index.css` : styles détail, favoris, expositions, messages de validation.
- **Correction H9 / accents** : `src/utils/safety.js` ajoute `isAllowedArtwork()` (whitelist `SAFE_ARTWORK_TYPE_IDS` + `isSafeArtwork`) et `filterSafeArtworks` l'utilise ; appliqué partout (Explorer, détail, favoris, snapshots). `src/pages/HomePage.jsx` réécrit avec accents FR d'origine + total/pagination masqués en recherche texte (total API non fiable avec `q`).
- **Builds réels (chaque milestone)** :
  - M4 : `npm run build` OK — vite v6.4.6, 129 modules, 8.21s.
  - M5 : `npm run build` OK — 131 modules, 7.26s.
  - M6 : `npm run build` OK — 131 modules, 7.20s.
  - M7 : `npm run build` OK — 131 modules, 7.20s (`dist/assets/index-Bc9Vm1mU.css`, `dist/assets/index-l5XtuSIh.js`).
- **Pièges API à ne pas casser** : 60 req/min (debounce 500 ms) ; `limit`<=100 ; toujours `fields` ; IIIF proxy `/iiif` (`getProxiedIiifUrl`) + fallback `onError` ; `is_public_domain` ON ; whitelist 20 types + `isSafeArtwork` ; `description` HTML → texte brut ; `/artworks/search?q=` total non fiable → ne pas afficher le total en recherche texte ; `/artworks` + `terms[]` ignore le filtre ; jamais `terms[field][0..N]` (403 WAF) ; pas de header `AIC-User-Agent`.
- **Limite contenu (honnêteté)** : H9 réduit fortement le risque (whitelist + métadonnées texte) mais ne garantit pas 0 % (l'agent ne voit pas les images).
- **Non vérifié** : rendu visuel navigateur/responsive/console, persistance refresh navigateur, proxy images en production Vercel, comportement réel de `q` côté résultats. Aucune suite de tests exécutée (aucune configurée).
- **M9 réduit (réel, code)** :
  - `src/pages/NotFoundPage.jsx` : page 404 claire (`404` + « Page introuvable » + bouton « Retour à l'accueil », `aria-labelledby`).
  - `src/styles/index.css` : styles 404 + `@media (max-width: 575.98px)` pour Explorer (champs pleine largeur, `min-width: 0`, police 1rem anti-zoom iOS, grille 2 colonnes, pagination souple), détail (image ≤ 70vh, select pleine largeur, `overflow-wrap: anywhere`) et expositions (grille 2 colonnes, boutons non compressés) ; `min-width: 0` / `overflow-wrap: anywhere` globaux sur les cartes.
  - `src/pages/ArtworkDetailPage.jsx` : `<label htmlFor="exhibition-select">` visible à la place du seul `aria-label`.
  - `src/pages/ExhibitionFormPage.jsx` : `aria-invalid` + `aria-describedby` reliés aux messages d'erreur.
  - Images : `alt` déjà présents via `ImageWithFallback` (`thumbnail.alt_text` / titre) et `aria-label` sur les fallbacks ; tous les champs de formulaire ont un `label` associé.
- **README.md (réel)** : en français, accents conservés — description Curator, API AIC (depuis public-apis), fonctionnalités réelles, tableau concepts du cours → fichiers, `npm install` / `npm run dev` / `npm run build`, lien Vercel placeholder, limites connues (tri sur la page courante, aucune modification d'exposition, filtre de contenu par métadonnées, total masqué en recherche texte, persistance locale).
- **Build réel M9 + README** : `npm run build` OK — vite v6.4.6, 131 modules, 3.69s (`dist/assets/index--3makaeo.css`, `dist/assets/index-Dupud8AX.js`).
- **Couverture d'exposition optionnelle (modification chirurgicale, 30/12/2026 — réel, code)** :
  - **Périmètre respecté** : uniquement `src/utils/exhibitions.js`, `src/pages/ExhibitionFormPage.jsx`, `src/pages/ExhibitionsPage.jsx`, `src/pages/ExhibitionDetailPage.jsx`, `src/styles/index.css` (classes couverture) et ce fichier `PROJECT_MAP.md`. Non touchés : Explorer (`HomePage`), Favoris (`FavoritesPage`, `FavoritesContext`), `ArtworkDetailPage`, `useLocalStorage.js`, whitelist (`safety.js`), proxy (`image.js`, `api`, `vercel.json`), `package.json` (aucune nouvelle dépendance). Aucun `dangerouslySetInnerHTML`, aucun `Set-Content` PowerShell, accents FR conservés, aucun hook hors liste autorisée (`useState` / `useEffect` uniquement).
  - **Modèle & utilitaires (`src/utils/exhibitions.js`)** : `createExhibition(title, intro, coverImage = '')` ajoute `coverImage` (URL `http(s)` ou data URL JPEG, `null` sinon) ; les anciennes expositions sans `coverImage` fonctionnent (rendu conditionnel `{expo.coverImage && ...}` et spread `...exhibition` préservés). Constantes `MAX_COVER_FILE_SIZE` (3 × 1024 × 1024 octets), `ALLOWED_COVER_TYPES` (`image/jpeg`, `image/png`, `image/webp`), `STORAGE_QUOTA_MESSAGE`. `saveExhibitions(exhibitions)` enveloppe `localStorage.setItem` dans `try/catch` et renvoie `true`/`false`. `validateExhibitionForm({ title, intro, coverUrl = '', coverFile = null })` valide : un seul choix (lien OU fichier), lien commençant strictement par `https://` ou `http://` + `new URL` valide (rejette `javascript:`, `data:`, `ftp:`, etc.), fichier JPEG/PNG/WebP ≤ 3 Mo **avant** compression ; messages d'erreur en français (`errors.coverUrl`, `errors.coverFile`).
  - **Compression sans backend (`ExhibitionFormPage`)** : `compressCoverImage(file)` utilise `FileReader.readAsDataURL` → `Image` → `<canvas>` (largeur max 800 px, hauteur proportionnelle, fond blanc pour transparence, `toDataURL('image/jpeg', 0.7)`). Résultat stocké dans `coverDataUrl` puis passé à `coverImage` à la création. Choisir un lien efface le fichier (réinitialisation de l'input file via `key={fileInputKey}`, sans `useRef`) et inversement ; bouton « Retirer l'image de couverture » pour revenir à sans couverture. Bouton submit désactivé pendant la compression. Aperçu avant enregistrement (`alt`, `referrerPolicy="no-referrer"`, `onError` → `style.display = 'none'`, `key={previewSrc}`).
  - **Affichage** : couverture affichée dans la carte de `ExhibitionsPage` (`.exhibition-cover`) et dans `ExhibitionDetailPage` (`.exhibition-detail-cover`) avec `alt`, `referrerPolicy="no-referrer"` et `onError` qui masque l'image.
  - **Quota localStorage** : `saveExhibitions` est appelé avant `setExhibitions` et avant `navigate` à la création (corrige au passage la perte d'écriture due au batching `setExhibitions` + `navigate` qui démontait le formulaire avant son `useEffect` de persistance) ainsi qu'à la suppression / au retrait d'œuvre dans les pages expositions ; en cas d'échec (quota plein), message FR clair affiché (`role="alert"`, `STORAGE_QUOTA_MESSAGE`), pas de navigation et pas de crash. `useLocalStorage` (partagé favoris/thème) n'a pas été modifié.
  - **Vérifs réelles** : `npm run build` OK — vite v6.4.6, 131 modules transformés, built in 4.35s (`dist/assets/index-2sCzmvNe.css` 241.18 kB gzip 33.14 kB, `dist/assets/index-CDbZ3u8P.js` 444.23 kB gzip 142.37 kB). `npx eslint` sur les 4 fichiers JS/JSX modifiés OK (0 erreur, 0 avertissement).
  - **Non vérifié** : rendu visuel navigateur, compression réelle d'un fichier choisi, dépassement réel du quota `localStorage` en navigateur, chargement réel d'URL externes (aucun test navigateur ni Vitest exécuté).

## [ORPHANS & PENDING]
- M4–M7 + M9 réduit + README terminés (build OK). Non fait volontairement en mode urgence : M8 Visite, Bonus M11–M14, M10 tests.
- M4 : brancher recherche texte avec stratégie fiable (ne pas utiliser `/artworks/search?q=` sans valider le total) + filtres UI (type limité à whitelist) + tri client + pagination.
- Ajouter 3 tests `isSafeArtwork` (Vitest) en M10 (Vitest absent pour l'instant).
- Tester sur Vercel déployé que le rewrite `/iiif/:path*` → `/api/iiif` sert bien les images.
- Confirmer les versions exactes des dépendances au moment du scaffold M1.
