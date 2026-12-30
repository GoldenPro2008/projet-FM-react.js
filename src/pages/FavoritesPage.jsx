import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getArtworksByIds } from '../api/aic.js';
import { filterSafeArtworks } from '../utils/safety.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import ArtworkGrid from '../components/artwork/ArtworkGrid.jsx';
import LoaderSkeleton from '../components/common/LoaderSkeleton.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

// Page des favoris (M6) : les identifiants sont persistés dans localStorage,
// puis les œuvres sont hydratées via l'API (endpoint /artworks?ids=...).
function FavoritesPage() {
  const { favoriteIds } = useFavorites();
  const [artworks, setArtworks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Liste stable pour ne pas relancer l'appel à chaque rendu
  const idsKey = favoriteIds.join(',');

  useEffect(() => {
    let isCancelled = false;

    async function loadFavorites() {
      if (!idsKey) {
        setArtworks([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const response = await getArtworksByIds(idsKey.split(','));
        if (isCancelled) return;
        // Sécurité H9 : whitelist + isSafeArtwork sur les œuvres hydratées
        setArtworks(filterSafeArtworks(response?.data || []));
      } catch (err) {
        if (isCancelled) return;
        console.error('[Favoris] Erreur lors du chargement :', err);
        setError(
          err?.response
            ? `Impossible de charger les favoris (erreur serveur ${err.response.status}). Réessayez.`
            : 'Impossible de charger les favoris. Vérifiez votre connexion puis réessayez.'
        );
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    loadFavorites();

    return () => {
      isCancelled = true;
    };
  }, [idsKey, reloadKey]);

  return (
    <section>
      <h1 className="page-title">Mes favoris</h1>
      <p className="page-subtitle">
        Retrouvez ici les œuvres que vous avez sauvegardées. Cliquez sur l&apos;étoile d&apos;une carte pour la retirer.
      </p>

      {isLoading && <LoaderSkeleton count={Math.min(favoriteIds.length || 4, 12)} />}

      {!isLoading && error && (
        <ErrorMessage message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      )}

      {!isLoading && !error && artworks.length === 0 && (
        <EmptyState message="Vous n'avez pas encore de favori. Explorez la collection pour en ajouter." />
      )}

      {!isLoading && !error && artworks.length > 0 && (
        <>
          <p className="meta-info">{artworks.length} œuvre{artworks.length > 1 ? 's' : ''} sauvegardée{artworks.length > 1 ? 's' : ''}.</p>
          <ArtworkGrid artworks={artworks} />
        </>
      )}

      {!isLoading && !error && (
        <p className="mt-4">
          <Link to="/">← Explorer la collection</Link>
        </p>
      )}
    </section>
  );
}

export default FavoritesPage;
