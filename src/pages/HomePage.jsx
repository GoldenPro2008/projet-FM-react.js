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
// Securite contenu (H9) : la whitelist type + isSafeArtwork sont appliques sur tous les resultats.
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

  // Debounce de la recherche (regle : 60 req/min, ne pas appeler l'API a chaque frappe)
  const debouncedSearch = useDebounce(searchInput, 500);
  const trimmedSearch = debouncedSearch.trim();
  const isTextSearch = trimmedSearch.length > 0;

  // Quand un filtre change, on revient a la page 1
  useEffect(() => {
    setPage(1);
  }, [trimmedSearch, selectedType]);

  // Chargement des oeuvres a chaque changement de filtre/recherche/page
  useEffect(() => {
    let isCancelled = false;

    async function loadArtworks() {
      setIsLoading(true);
      setError('');

      try {
        // Appel API : domaine public + whitelist "arts decoratifs & patrimoine" (dans l'API)
        const response = await searchArtworks({
          q: trimmedSearch,
          page,
          limit: PAGE_LIMIT,
          isPublicDomain: true,
          artworkTypeId: selectedType,
        });

        if (isCancelled) return;

        // Filtre de securite cote client (metadonnees texte) : exclut les contenus sensibles
        const safeArtworks = filterSafeArtworks(response?.data || []);
        setArtworks(safeArtworks);

        const pagination = response?.pagination || {};
        setTotal(pagination.total || 0);
        setTotalPages(pagination.total_pages || 1);
      } catch (err) {
        if (isCancelled) return;
        // Log technique pour diagnostic (console uniquement)
        console.error('[Explorer] Erreur lors du chargement des oeuvres:', err);

        // Distinction reseau / traitement pour aider au diagnostic
        const isNetworkError =
          !err?.response &&
          (err?.name === 'AxiosError' ||
            err?.name === 'TypeError' ||
            err?.message === 'Network Error' ||
            err?.code === 'ERR_NETWORK');

        if (isNetworkError) {
          setError("Impossible de charger les oeuvres. Verifiez votre connexion puis reessayez.");
        } else if (err?.response) {
          const status = err.response.status;
          setError(
            `Impossible de charger les oeuvres (erreur serveur ${status}). Reessayez dans un instant.`
          );
        } else {
          setError(
            "Les oeuvres ont ete recues, mais un probleme est survenu lors de leur affichage. Reessayez."
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadArtworks();

    // Nettoyage si le composant est demonte ou si une nouvelle requete demarre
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

  // Tri cote client sur la page courante (l'API n'est pas fiable pour ce besoin)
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
    return 0; // relevance : garder l'ordre de l'API
  });

  const hasActiveFilters = isTextSearch || selectedType !== '';

  return (
    <section>
      <h1 className="page-title">Explorer la collection</h1>
      <p className="page-subtitle">
        Arts decoratifs &amp; patrimoine - decouvrez une selection d&apos;objets, textiles,
        ceramiques et pieces historiques de l&apos;Art Institute of Chicago.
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
              Type d&apos;oeuvre
            </label>
            <select
              id="type-select"
              className="form-select"
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
            >
              <option value="">Tous les types (selection)</option>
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
              <option value="date-desc">Date (recent)</option>
              <option value="date-asc">Date (ancien)</option>
            </select>
          </div>

          <div className="col-12 col-md-2">
            {hasActiveFilters && (
              <button type="button" className="btn btn-outline-secondary w-100" onClick={handleResetFilters}>
                Reinitialiser
              </button>
            )}
          </div>
        </div>

        <p className="filter-note mt-3 mb-0">
          Recherche avec delai (debounce). Types limites a une selection &quot;arts decoratifs &amp; patrimoine&quot;.
        </p>
      </div>

      {/* Etat de chargement */}
      {isLoading && <LoaderSkeleton count={PAGE_LIMIT} />}

      {/* Etat d'erreur */}
      {!isLoading && error && (
        <ErrorMessage message={error} onRetry={handleRetry} />
      )}

      {/* Etat vide */}
      {!isLoading && !error && displayedArtworks.length === 0 && (
        <EmptyState
          message={
            hasActiveFilters
              ? "Aucune oeuvre ne correspond a votre recherche. Essayez d'autres mots ou reinitialisez les filtres."
              : "Aucune oeuvre a afficher pour le moment."
          }
        />
      )}

      {/* Grille d'oeuvres */}
      {!isLoading && !error && displayedArtworks.length > 0 && (
        <>
          <p className="meta-info">
            {/* Le total n'est pas affiche lors d'une recherche texte (total API non fiable avec q) */}
            {isTextSearch
              ? `Resultats pour "${trimmedSearch}" (page ${page} sur ${totalPages}) - tri sur la page courante.`
              : `${total.toLocaleString('fr-FR')} oeuvres dans la selection (domaine public, contenu filtre).`}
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
              Precedent
            </button>
            <span className="pagination-info">
              Page {page} / {totalPages}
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
