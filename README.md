# Curator — Crée ta propre exposition

Curator est une application web front-end en React qui permet d'explorer une sélection « Arts décoratifs & patrimoine » de l'Art Institute of Chicago, de sauvegarder des œuvres en favoris et de composer ses propres expositions personnelles. L'interface est en français ; les données et les intitulés d'œuvres proviennent de l'API en anglais.

Projet de fin de module Front-End (ReactJS) — livraison 30/12/2026.

## API choisie

- **Art Institute of Chicago (AIC)** : `https://api.artic.edu/api/v1` (sans clé), sélectionnée parmi les API publiques du dépôt [public-apis](https://github.com/public-apis/public-apis).
- Endpoints utilisés : `/artworks/search`, `/artworks`, `/artworks/:id`.
- Contraintes respectées : paramètre `fields` toujours fourni, `limit` ≤ 100, debounce sur la recherche et cache mémoire pour rester sous la limite de 60 requêtes/minute, filtre `is_public_domain` activé par défaut.
- Les images ne sont pas fournies directement par l'API : leur URL est construite depuis `image_id` avec le serveur IIIF (`843` px de large), via un proxy local `/iiif` et un affichage de remplacement en cas d'image indisponible.
- Données : Art Institute of Chicago (CC0, description CC-BY).

## Fonctionnalités

- **Explorer** (`/`) : grille d'œuvres, recherche par mot-clé avec délai (debounce), filtre par type d'œuvre, tri sur la page courante, pagination, états chargement / erreur / vide.
- **Détail d'une œuvre** (`/artworks/:id`) : image IIIF, cartel complet, description affichée en texte brut, ajout/suppression des favoris, ajout à une exposition.
- **Favoris** (`/favorites`) : liste des œuvres sauvegardées, persistée dans `localStorage` et hydratée via l'API.
- **Mes expositions** (`/exhibitions`) : création d'une exposition (titre + présentation validés), liste avec miniatures, suppression.
- **Détail d'une exposition** (`/exhibitions/:id`) : titre, présentation, œuvres ajoutées et retrait d'œuvres.
- **Transversal** : mode clair/sombre persisté, page 404 claire, textes alternatifs et libellés de formulaires, mise en page responsive (téléphone et ordinateur), sélection de contenu filtrée (H9 : liste blanche de types + filtre sur les métadonnées texte).

## Concepts du module utilisés et où les trouver

| Concept | Emplacement dans le projet |
|---|---|
| Components | `src/components/` (`layout/`, `artwork/`, `common/`), `src/pages/` |
| Props & State | `ArtworkCard`, `ArtworkGrid`, `ImageWithFallback` ; états des filtres, du chargement et des formulaires |
| `useState`, `useEffect` | Appels API et gestion du chargement dans `HomePage.jsx`, `ArtworkDetailPage.jsx`, `FavoritesPage.jsx` |
| `useParams` | Lecture de l'identifiant dans `ArtworkDetailPage.jsx` et `ExhibitionDetailPage.jsx` |
| `useNavigate` | Redirection après création d'une exposition (`ExhibitionFormPage.jsx`), `/exhibitions/:id/edit` |
| `useContext` | `ThemeContext.jsx` (thème), `FavoritesContext.jsx` (favoris partagés) |
| Hook personnalisé | `useLocalStorage.js` (thème, favoris, expositions) ; `useDebounce.js` (recherche) |
| Formulaires | `ExhibitionFormPage.jsx` : champs contrôlés, validation, messages d'erreur |
| Routing | `App.jsx` : `BrowserRouter`, `Routes`, `Route`, `NavLink`, route `*` (404) |
| Axios | `src/api/aic.js` : instance Axios, `searchArtworks`, `getArtwork`, `getArtworksByIds` |
| Événements | `onChange`, `onSubmit`, `onClick`, `onError` (fallback image) |
| Rendu conditionnel | Chargement / erreur / vide, badge domaine public, message « Œuvre non disponible » |
| Rendu de listes | Grille d'œuvres, favoris, liste d'expositions, œuvres d'une exposition |
| Styling | Bootstrap 5 + `src/styles/index.css` (variables de thème, responsive, mode sombre) |

## Installation et lancement

Prérequis : Node.js et npm.

```bash
npm install
npm run dev
```

L'application est alors accessible à l'adresse locale indiquée par Vite (en général `http://localhost:5173`).

Pour générer la version de production :

```bash
npm run build
```

Le dossier `dist/` contient le site compilé ; `vercel.json` assure le rewrite SPA vers `/index.html` et le proxy des images IIIF.

## Lien de démonstration (Vercel)

- `[https://projet-fm-reactjs.vercel.app]`

## Limites connues

- **Tri sur la page courante uniquement** : le tri (titre, date) est effectué côté client sur les 12 œuvres chargées de la page affichée, et non sur toute la collection.
- **Aucune modification d'une exposition existante** : il est possible de créer, supprimer, ajouter et retirer des œuvres, mais pas de modifier le titre ou la présentation après création, ni de réordonner les œuvres. Le Mode Visite et les bonus ne sont pas implémentés.
- **Filtre de contenu basé sur les métadonnées** : la sélection « propre » repose sur une liste blanche de types d'œuvres et sur des mots-clés exclus dans les champs texte de l'API. Les images n'étant pas analysées visuellement, un risque résiduel ne peut pas être exclu.
- **Total masqué en recherche texte** : le total renvoyé par l'API avec le paramètre `q` n'est pas fiable, il n'est donc pas affiché pendant une recherche par mot-clé.
- **Persistance locale** : favoris, expositions et thème sont enregistrés dans le navigateur (`localStorage`) ; ils ne sont pas partagés entre appareils.
