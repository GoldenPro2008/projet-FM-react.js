import { useEffect, useState } from 'react';
import { searchArtworks } from '../api/aic.js';
import { PAGE_LIMIT, SAFE_ARTWORK_TYPES } from '../utils/constants.js';
import { filterSafeArtworks } from '../utils/safety.js';
import { useDebounce } from '../hooks/useDebounce.js';
import ArtworkGrid from '../components/artwork/ArtworkGrid.jsx';
import LoaderSkeleton from '../components/common/LoaderSkeleton.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

// Page Explorer (M4) : recherche (debounce), filtre type (whitelist), tri client, pagination.
// Sécurité contenu (H9) : la whitelist type + isSafeArtwork sont appliqués sur tous les résultats.
function HomePage() {
  const [artworks, setArtworks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  // Filtres / recherche / pagination
  const [searchInput, setSearchInput] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [sortBy, setSortBy] = useState('relevance'); // relevance | title | date-desc | date-asc
  const [page, setPage] = useState(1);

  // Debounce de la recherche (règle : 60 req/min, ne pas appeler l'API à chaque frappe)
  const debouncedSearch = useDebounce(searchInput, 500);
  const trimmedSearch = debouncedSearch.trim();
  const isTextSearch = trimmedSearch.length > 0;

  // Quand un filtre change, on revient à la page 1
  useEffect(() => {
    setPage(1);
  }, [trimmedSearch, selectedType]);

  // Chargement des œuvres à chaque changement de filtre/recherche/page
  useEffect(() => {
    let isCancelled = false;

    async function loadArtworks() {
      setIsLoading(true);
      setError('');

      try {
        // Appel API : domaine public + whitelist « arts décoratifs & patrimoine » (dans l'API)
        const response = await searchArtworks({
          q: trimmedSearch,
          page,
          limit: PAGE_LIMIT,
          isPublicDomain: true,
          artworkTypeId: selectedType,
        });

        if (isCancelled) return;

        // Filtre de sécurité côté client (métadonnées texte) : exclut les contenus sensibles
        const safeArtworks = filterSafeArtworks(response?.data || []);
        setArtworks(safeArtworks);

        const pagination = response?.pagination || {};
        setTotal(pagination.total || 0);
        setTotalPages(pagination.total_pages || 1);
      } catch (err) {
        if (isCancelled) return;
        // Log technique pour diagnostic (console uniquement)
        console.error('[Explorer] Erreur lors du chargement des œuvres :', err);

        // Distinction réseau / traitement pour aider au diagnostic
        const isNetworkError =
          !err?.response &&
          (err?.name === 'AxiosError' ||
            err?.name === 'TypeError' ||
            err?.message === 'Network Error' ||
            err?.code === 'ERR_NETWORK');

        if (isNetworkError) {
          setError('Impossible de charger les œuvres. Vérifiez votre connexion puis réessayez.');
        } else if (err?.response) {
          const status = err.response.status;
          setError(
            `Impossible de charger les œuvres (erreur serveur ${status}). Réessayez dans un instant.`
          );
        } else {
          setError(
            'Les œuvres ont été reçues, mais un problème est survenu lors de leur affichage. Réessayez.'
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadArtworks();

    // Nettoyage si le composant est démonté ou si une nouvelle requête démarre
    return () => {
      isCancelled = true;
    };
  }, [trimmedSearch, selectedType, page, reloadKey]);

  function handleRetry() {
    setReloadKey((current) => current + 1);
  }

  function handleResetFilters() {
    setSearchInput('');
    setSelectedType('');
    setSortBy('relevance');
    setPage(1);
  }

  // Tri côté client sur la page courante (l'API n'est pas fiable pour ce besoin)
  const displayedArtworks = [...artworks].sort((a, b) => {
    if (sortBy === 'title') {
      return (a.title || '').localeCompare(b.title || '', 'fr');
    }
    if (sortBy === 'date-desc') {
      return (Number(b.date_start) || 0) - (Number(a.date_start) || 0);
    }
    if (sortBy === 'date-asc') {
      return (Number(a.date_start) || 0) - (Number(b.date_start) || 0);
    }
    return 0; // pertinence : garder l'ordre de l'API
  });

  const hasActiveFilters = isTextSearch || selectedType !== '';

  return (
    <section>
      <h1 className="page-title">Explorer la collection</h1>
      <p className="page-subtitle">
        Arts décoratifs &amp; patrimoine — découvrez une sélection d&apos;objets, textiles,
        céramiques et pièces historiques de l&apos;Art Institute of Chicago.
      </p>

      {/* Barre de recherche et filtres (M4) */}
      <div className="filters-bar content-card mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-5">
            <label htmlFor="search-input" className="form-label filter-label">
              Recherche
            </label>
            <input
              id="search-input"
              type="search"
              className="form-control"
              placeholder="Ex. textile, vase, calligraphy..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <div className="col-12 col-sm-6 col-md-3">
            <label htmlFor="type-select" className="form-label filter-label">
              Type d&apos;œuvre
            </label>
            <select
              id="type-select"
              className="form-select"
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
            >
              <option value="">Tous les types (sélection)</option>
              {SAFE_ARTWORK_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-sm-6 col-md-2">
            <label htmlFor="sort-select" className="form-label filter-label">
              Trier par
            </label>
            <select
              id="sort-select"
              className="form-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="relevance">Pertinence</option>
              <option value="title">Titre (A-Z)</option>
              <option value="date-desc">Date (récent)</option>
              <option value="date-asc">Date (ancien)</option>
            </select>
          </div>

          <div className="col-12 col-md-2">
            {hasActiveFilters && (
              <button type="button" className="btn btn-outline-secondary w-100" onClick={handleResetFilters}>
                Réinitialiser
              </button>
            )}
          </div>
        </div>

        <p className="filter-note mt-3 mb-0">
          Recherche avec délai (debounce). Types limités à une sélection « arts décoratifs &amp; patrimoine ».
        </p>
      </div>

      {/* État de chargement */}
      {isLoading && <LoaderSkeleton count={PAGE_LIMIT} />}

      {/* État d'erreur */}
      {!isLoading && error && (
        <ErrorMessage message={error} onRetry={handleRetry} />
      )}

      {/* État vide */}
      {!isLoading && !error && displayedArtworks.length === 0 && (
        <EmptyState
          message={
            hasActiveFilters
              ? "Aucune œuvre ne correspond à votre recherche. Essayez d'autres mots ou réinitialisez les filtres."
              : 'Aucune œuvre à afficher pour le moment.'
          }
        />
      )}

      {/* Grille d'œuvres */}
      {!isLoading && !error && displayedArtworks.length > 0 && (
        <>
          <p className="meta-info">
            {/* Le total n'est pas affiché lors d'une recherche texte (total API non fiable avec q) */}
            {isTextSearch
              ? `Résultats pour « ${trimmedSearch} » — page ${page} (tri sur la page courante).`
              : `${total.toLocaleString('fr-FR')} œuvres dans la sélection (domaine public, contenu filtré).`}
          </p>
          <ArtworkGrid artworks={displayedArtworks} />

          {/* Pagination */}
          <div className="pagination-bar">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || isLoading}
            >
              Précédent
            </button>
            <span className="pagination-info">
              {isTextSearch ? `Page ${page}` : `Page ${page} / ${totalPages}`}
            </span>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page >= totalPages || isLoading}
            >
              Suivant
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default HomePage;
