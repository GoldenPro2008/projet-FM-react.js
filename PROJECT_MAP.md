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
- **H9 (contenu propre, priorité utilisateur)** : axe « Arts décoratifs & patrimoine ». Whitelist stricte de types d'œuvres (vérifiée via API) appliquée par défaut ET sur toute recherche/filtre ; le type choisi par l'utilisateur doit appartenir à la whitelist. Filtre client `isSafeArtwork` (mots-clés sensibles dans `title/subject_titles/classification_titles/style_titles/term_titles`) + blocage d'affichage image/message « Œuvre non disponible » si signalée. **Limite assumée** : l'IA ne voit pas les images ; le filtrage repose sur les métadonnées texte uniquement, donc le risque zéro ne peut pas être garanti.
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
- **Dernier milestone** : M3 terminé + correctif images IIIF + changement contenu H9 « Arts décoratifs & patrimoine / contenu propre » (Session 2A, 29-30/12/2026). M4 **non démarré**.
- **Prochain milestone** : M4 — Recherche, filtres, tri, pagination (Explorer). S'arrêter et attendre « كمل » après M4.
- **Décisions actées** : H1–H9 + presets de période + `useDebounce` utilitaire (voir [DECISIONS & HYPOTHÈSES]). Planning réel ajusté : livraison 30/12 matin ; pas de Bonus M11–M14 ; M9 réduit (responsive + 404 + labels/alt) ; M10 = build + 3 tests utils simples.
- **Vérification API réelle (GET, 30/12/2026)** :
  - `/artwork-types?limit=100&fields=id,title,aat_id` : 44 types récupérés (IDs numériques).
  - `/departments?limit=100&fields=id,title` : 15 départements.
  - Comptages `is_public_domain=true` (vérifiés) : Textile 5897, Ceramics 2902, Glass 1791, Metalwork 1311, Furniture 379, Furnishings 72, Architectural Drawing 222, Architectural fragment 253, Armor 342, Arms 502, Coin 1243, Book 537, Vessel 1773, Basketry 22, Coverings and Hangings 50, Costume and Accessories 1761, Miniature room 61, Medals 428, Religious/Ritual Object 635, Funerary Object 79, Mask 9, Equipment 4, Materials 1. **Total whitelist = 20274** (`query[bool][must][1][terms][artwork_type_id][]=...` vérifié).
  - Exemples hors whitelist (pour info) : Painting 2030, Print 25351, Photograph 4224, Sculpture 1410, Drawing and Watercolor 8348 — exclus volontairement (risque nudité/personnages).
  - « Œuvres islamiques » (recherche `q=islamic/calligraphy/ottoman/persian/arabic manuscript/mughal`) : l'endpoint `/artworks/search?q=` renvoie un `pagination.total` trompeur (même valeur que toute la collection, y compris pour un terme absurde) **mais** les premiers résultats sont pertinents (ex. islamic → Bracelet/Book/Ceramics/Tile Iran+Arts of Asia ; calligraphy → Qur'an pages, bowl calligraphique Iran/Egypt/North Africa). Conclusion : contenu islamique/patrimonial présent en quantité exploitable, mais le comptage exact par `q` n'est pas fiable.
- **Changement H9 implémenté** :
  - `src/utils/constants.js` : ajout `artwork_type_id`, `subject_titles`, `classification_titles`, `style_titles`, `term_titles` dans `ARTWORK_FIELDS` ; ajout `SAFE_ARTWORK_TYPE_IDS` (23 types) + `SAFE_ARTWORK_TYPES` (libellés FR).
  - `src/api/aic.js` : applique la whitelist par défaut (`terms artwork_type_id`) ; n'accepte un `artwork_type_id` que s'il est dans la whitelist ; utilise `/artworks` (les totaux `q` de `/search` sont non fiables — constaté). `q` conservé en paramètre mais non envoyé (à brancher proprement en M4).
  - `src/utils/safety.js` : `isSafeArtwork()` + `filterSafeArtworks()` (mots-clés sensibles : nude/naked/bather/venus/odalisque/eros/torso/aphrodite/erotic/harem/etc.). Filtrage sur métadonnées texte uniquement.
  - `src/pages/HomePage.jsx` : sous-titre « Arts décoratifs & patrimoine », filtre `filterSafeArtworks`, message sélection filtrée.
  - `src/components/artwork/ArtworkCard.jsx` : n'affiche pas l'image et montre « Œuvre non disponible » si `!isSafeArtwork`.
  - `index.html`, `Navbar.jsx`, `Footer.jsx`, `index.css` : branding sous-titre « Arts décoratifs & patrimoine ».
  - Tests `isSafeArtwork` : **non ajoutés** (Vitest non installé dans le projet) — à faire en M10 avec les 3 tests utils.
- **Diagnostic réseau réel API (29/12)** : 403 Cloudflare avec Referer localhost/127.0.0.1/`*.vercel.app` sur API ; correctif fetch `referrerPolicy: 'no-referrer'` dans `src/api/aic.js`.
- **Diagnostic images IIIF (30/12)** : cause 403 Cloudflare (Referer localhost/vercel ou sans Referer = challenge). Correctif proxy `/iiif` (Vite proxy + `api/iiif.js` Vercel + `vercel.json` rewrite + `getProxiedIiifUrl`). Vérifié dev : 12/12 images chargées (843px), 0 fallback, 0 erreur console onglet neuf.
- **État M2 (réel)** : thème clair/sombre persisté (`curator_theme`) + variables CSS. Non vérifié : contraste perçu, persistance refresh navigateur.
- **Diagnostic erreur Explorer après H9 (30/12, réel)** :
  - URL exacte envoyée par Axios (avec 23 `terms[artwork_type_id][0..22]`, endpoint `/artworks`) → `Invoke-RestMethod` **403** (WAF/edge sur URL indexée longue), pas un 400/422. `isSafeArtwork` n'était pas en cause (il tolère déjà `null`/`undefined` via `pushValue`).
  - Tests simplifiés réels : `/artworks` + `terms[artwork_type_id][]` **ignore le filtre** (total 133674) ; `/artworks/search` + `terms[artwork_type_id][]` **200 / total 20274** (filtre respecté) ; `/artworks/search` + `terms[artwork_type_id][0..22]` **403**.
  - Correctif : `src/api/aic.js` utilise `/artworks/search` (sans `q`) avec `query[bool][must][1][terms][artwork_type_id][]=...` (forme `[]`, vérifiée 200/20274). Ajout cache mémoire + déduplication des requêtes en cours (`searchPending`) pour éviter le doublon StrictMode.
  - `src/pages/HomePage.jsx` : `console.error('[Explorer] ...', err)` + distinction réseau / erreur serveur (`status HTTP`) / erreur de traitement des données.
  - Vérifié navigateur intégré (dev) : **12 cartes, 12/12 images chargées, 0 fallback, 1 seule requête API (200), 0 erreur console**, compteur « 20 274 œuvres ».
- **État M3 (réel)** : Explorer charge sélection whitelist domaine public (total 20274). `npm run build` après H9 : **OK** (vite v6.4.6, `✓ 128 modules transformed`, `✓ built in 4.74s`).
- **Pièges API à retenir** : 60 req/min ; `limit`<=100 & max 10000 résultats ; toujours `fields` ; image IIIF depuis `image_id` (843px) + fallback `onError` ; `is_public_domain` ON ; `description` HTML → texte brut ; tri API non fiable ; `/artworks/search?q=` donne un `total` non fiable dans nos tests (ne pas s'y fier) ; `/artworks` + `terms[]` ignore le filtre (utiliser `/artworks/search`) ; ne PAS utiliser `terms[field][0..N]` (403 WAF sur URL longue) ; pas de header `AIC-User-Agent` ; Cloudflare bloque Referer localhost/127.0.0.1/`*.vercel.app` → API no-referrer, images via proxy `/iiif`.
- **Limite contenu (à communiquer honnêtement)** : le filtre H9 réduit fortement le risque (whitelist types + mots-clés métadonnées) mais **ne peut pas garantir 0% de contenu inadapté** car l'agent ne voit pas les images et les métadonnées peuvent être incomplètes.
- **Non vérifié** : rendu visuel complet navigateur (après H9) au-delà du build, proxy images en production Vercel réel, persistance dark mode au refresh, responsive.

## [ORPHANS & PENDING]
- M4 : brancher recherche texte avec stratégie fiable (ne pas utiliser `/artworks/search?q=` sans valider le total) + filtres UI (type limité à whitelist) + tri client + pagination.
- Ajouter 3 tests `isSafeArtwork` (Vitest) en M10 (Vitest absent pour l'instant).
- Tester sur Vercel déployé que le rewrite `/iiif/:path*` → `/api/iiif` sert bien les images.
- Confirmer les versions exactes des dépendances au moment du scaffold M1.
