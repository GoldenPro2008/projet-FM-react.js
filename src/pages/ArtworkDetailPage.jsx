import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArtwork } from '../api/aic.js';
import { buildIiifUrl, getProxiedIiifUrl } from '../utils/image.js';
import { displayValue, stripHtml } from '../utils/format.js';
import { isAllowedArtwork } from '../utils/safety.js';
import { EXHIBITIONS_STORAGE_KEY, addArtworkToExhibition } from '../utils/exhibitions.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import ImageWithFallback from '../components/common/ImageWithFallback.jsx';
import LoaderSkeleton from '../components/common/LoaderSkeleton.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

// Page détail d'une œuvre (M5) : image IIIF, cartel, description en texte brut,
// favori (M6) et ajout à une exposition (M7 simplifié).
// Sécurité (H9) : l'œuvre passe par la whitelist + isSafeArtwork avant affichage.
function ArtworkDetailPage() {
  const { id } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [exhibitions, setExhibitions] = useLocalStorage(EXHIBITIONS_STORAGE_KEY, []);

  const [artwork, setArtwork] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedExhibitionId, setSelectedExhibitionId] = useState('');
  const [exhibitionMessage, setExhibitionMessage] = useState('');

  // Chargement du détail de l'œuvre (au montage et sur « Réessayer »)
  useEffect(() => {
    let isCancelled = false;

    async function loadArtwork() {
      setIsLoading(true);
      setError('');
      setExhibitionMessage('');

      try {
        const data = await getArtwork(id);
        if (isCancelled) return;
        setArtwork(data?.data || null);
      } catch (err) {
        if (isCancelled) return;
        console.error('[Détail œuvre] Erreur lors du chargement :', err);
        setError(
          err?.response
            ? `Impossible de charger l'œuvre (erreur serveur ${err.response.status}). Réessayez.`
            : "Impossible de charger l'œuvre. Vérifiez votre connexion puis réessayez."
        );
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    loadArtwork();

    return () => {
      isCancelled = true;
    };
  }, [id, reloadKey]);

  // Sécurité H9 : whitelist des types + filtre sur les métadonnées texte
  const safe = isAllowedArtwork(artwork);

  // Description HTML convertie en texte brut (jamais dangerouslySetInnerHTML)
  const plainDescription = stripHtml(artwork?.description);

  const imageUrl = safe ? buildIiifUrl(artwork.image_id, 843) : '';
  const imageSrc = imageUrl ? getProxiedIiifUrl(imageUrl) : '';
  const altText = artwork?.thumbnail?.alt_text || artwork?.title || "Œuvre d'art";
  const exhibitionList = Array.isArray(exhibitions) ? exhibitions : [];

  // Ajout de l'œuvre courante dans l'exposition choisie (localStorage)
  function handleAddToExhibition() {
    if (!safe || !selectedExhibitionId) return;
    const target = exhibitionList.find((item) => item.id === selectedExhibitionId);
    if (!target) return;

    if (target.artworkIds.includes(Number(artwork.id))) {
      setExhibitionMessage(`Cette œuvre figure déjà dans « ${target.title} ».`);
      return;
    }

    const updated = exhibitionList.map((item) =>
      item.id === selectedExhibitionId ? addArtworkToExhibition(item, artwork) : item
    );
    setExhibitions(updated);
    setExhibitionMessage(`Œuvre ajoutée à « ${target.title} ».`);
  }

  return (
    <section>
      <p>
        <Link to="/">&larr; Retour à l&apos;exploration</Link>
      </p>

      {isLoading && <LoaderSkeleton count={3} />}

      {!isLoading && error && <ErrorMessage message={error} onRetry={() => setReloadKey((k) => k + 1)} />}

      {!isLoading && !error && !safe && (
        <EmptyState message="Œuvre non disponible. Cette œuvre ne fait pas partie de la sélection autorisée." />
      )}

      {!isLoading && !error && safe && (
        <div className="row g-4">
          {/* Image IIIF (843 px) via le proxy same-origin, avec fallback */}
          <div className="col-12 col-md-6">
            <div className="detail-image-wrap content-card p-0">
              <ImageWithFallback src={imageSrc} alt={altText} className="detail-image" />
            </div>
          </div>

          {/* Cartel et actions */}
          <div className="col-12 col-md-6">
            <h1 className="page-title">{displayValue(artwork.title)}</h1>
            {artwork.is_public_domain && <span className="badge-public">Domaine public</span>}

            <dl className="artwork-meta mt-3">
              <dt>Artiste / atelier</dt>
              <dd>{displayValue(artwork.artist_display)}</dd>

              <dt>Date</dt>
              <dd>{displayValue(artwork.date_display)}</dd>

              <dt>Type d&apos;œuvre</dt>
              <dd>{displayValue(artwork.artwork_type_title)}</dd>

              <dt>Matériaux / technique</dt>
              <dd>{displayValue(artwork.medium_display)}</dd>

              <dt>Dimensions</dt>
              <dd>{displayValue(artwork.dimensions)}</dd>

              <dt>Origine</dt>
              <dd>{displayValue(artwork.place_of_origin)}</dd>
            </dl>

            {plainDescription && (
              <div className="artwork-description mt-3">
                <h2 className="detail-section-title">Description</h2>
                <p>{plainDescription}</p>
              </div>
            )}

            {/* Favori : bouton bascule (M6) */}
            <div className="d-flex flex-wrap gap-2 mt-4">
              <button
                type="button"
                className={isFavorite(artwork.id) ? 'btn-accent' : 'btn btn-outline-secondary'}
                onClick={() => toggleFavorite(artwork.id)}
              >
                {isFavorite(artwork.id) ? '★ Retirer des favoris' : '☆ Ajouter aux favoris'}
              </button>
            </div>

            {/* Ajout à une exposition (M7 simplifié) */}
            <div className="add-to-exhibition mt-4 content-card">
              <h2 className="detail-section-title">Ajouter à une exposition</h2>
              {exhibitionList.length === 0 ? (
                <p className="mb-0">
                  Vous n&apos;avez pas encore d&apos;exposition.{' '}
                  <Link to="/exhibitions/new">Créer une exposition</Link>
                </p>
              ) : (
                <div className="d-flex flex-wrap gap-2 align-items-end">
                  <div className="exhibition-select-wrap flex-grow-1">
                    <label htmlFor="exhibition-select" className="form-label filter-label">
                      Choisir une exposition
                    </label>
                    <select
                      id="exhibition-select"
                      className="form-select exhibition-select"
                      value={selectedExhibitionId}
                      onChange={(event) => {
                        setSelectedExhibitionId(event.target.value);
                        setExhibitionMessage('');
                      }}
                    >
                      <option value="">Choisir une exposition...</option>
                      {exhibitionList.map((expo) => (
                        <option key={expo.id} value={expo.id}>
                          {expo.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="btn-accent"
                    onClick={handleAddToExhibition}
                    disabled={!selectedExhibitionId}
                  >
                    Ajouter l&apos;œuvre
                  </button>
                </div>
              )}
              {exhibitionMessage && <p className="feedback-message mt-2 mb-0">{exhibitionMessage}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ArtworkDetailPage;
