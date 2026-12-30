import { useEffect, useState } from 'react';
import { searchArtworks } from '../api/aic.js';
import { PAGE_LIMIT } from '../utils/constants.js';
import { filterSafeArtworks } from '../utils/safety.js';
import ArtworkGrid from '../components/artwork/ArtworkGrid.jsx';
import LoaderSkeleton from '../components/common/LoaderSkeleton.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

// Page Explorer : affiche une grille d'œuvres depuis l'API AIC (M3)
// Filtre par defaut : arts decoratifs & patrimoine + contenu propre (H9)
function HomePage() {
  const [artworks, setArtworks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  // Chargement des œuvres au montage (et quand on clique sur "Réessayer")
  useEffect(() => {
    let isCancelled = false;

    async function loadArtworks() {
      setIsLoading(true);
      setError('');

      try {
        // Appel API : domaine public + liste blanche "arts decoratifs & patrimoine"
        // (la liste blanche est appliquee dans searchArtworks)
        const response = await searchArtworks({
          page: 1,
          limit: PAGE_LIMIT,
          isPublicDomain: true,
        });

        if (isCancelled) return;

        // Filtre de securite cote client (metadonnees texte) : exclut les contenus sensibles
        const safeArtworks = filterSafeArtworks(response?.data || []);
        setArtworks(safeArtworks);
        setTotal(response?.pagination?.total || 0);
      } catch (err) {
        if (isCancelled) return;
        // Log technique pour diagnostic (console uniquement)
        console.error('[Explorer] Erreur lors du chargement des œuvres:', err);

        // Distinction reseau / traitement pour aider au diagnostic
        const isNetworkError =
          !err?.response &&
          (err?.name === 'AxiosError' ||
            err?.name === 'TypeError' ||
            err?.message === 'Network Error' ||
            err?.code === 'ERR_NETWORK');

        if (isNetworkError) {
          setError("Impossible de charger les œuvres. Vérifiez votre connexion puis réessayez.");
        } else if (err?.response) {
          const status = err.response.status;
          setError(
            `Impossible de charger les œuvres (erreur serveur ${status}). Réessayez dans un instant.`
          );
        } else {
          setError(
            "Les œuvres ont été reçues, mais un problème est survenu lors de leur affichage. Réessayez."
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadArtworks();

    // Nettoyage si le composant est démonté pendant la requête
    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setReloadKey((current) => current + 1);
  }

  return (
    <section>
      <h1 className="page-title">Explorer la collection</h1>
      <p className="page-subtitle">
        Arts décoratifs &amp; patrimoine — découvrez une sélection d&apos;objets, textiles,
        céramiques et pièces historiques de l&apos;Art Institute of Chicago.
      </p>

      {/* État de chargement */}
      {isLoading && <LoaderSkeleton count={PAGE_LIMIT} />}

      {/* État d'erreur */}
      {!isLoading && error && (
        <ErrorMessage message={error} onRetry={handleRetry} />
      )}

      {/* État vide */}
      {!isLoading && !error && artworks.length === 0 && (
        <EmptyState message="Aucune œuvre à afficher pour le moment." />
      )}

      {/* Grille d'œuvres */}
      {!isLoading && !error && artworks.length > 0 && (
        <>
          <p className="meta-info">
            {total.toLocaleString('fr-FR')} œuvres dans la sélection (domaine public, contenu filtré).
          </p>
          <ArtworkGrid artworks={artworks} />
        </>
      )}
    </section>
  );
}

export default HomePage;
