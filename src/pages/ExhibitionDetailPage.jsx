import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  EXHIBITIONS_STORAGE_KEY,
  STORAGE_QUOTA_MESSAGE,
  removeArtworkFromExhibition,
  saveExhibitions,
} from '../utils/exhibitions.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { buildIiifUrl, getProxiedIiifUrl } from '../utils/image.js';
import { displayValue } from '../utils/format.js';
import { isSafeArtwork } from '../utils/safety.js';
import ImageWithFallback from '../components/common/ImageWithFallback.jsx';

// Détail d'une exposition (M7 simplifié) : œuvres ajoutées, retrait, suppression.
// Pas de réordonnancement ni de mode Visite dans cette version simplifiée.
function ExhibitionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exhibitions, setExhibitions] = useLocalStorage(EXHIBITIONS_STORAGE_KEY, []);
  const [storageError, setStorageError] = useState('');

  const list = Array.isArray(exhibitions) ? exhibitions : [];
  const exhibition = list.find((item) => item.id === id);

  function handleDeleteExhibition() {
    if (!window.confirm(`Supprimer l'exposition « ${exhibition.title} » ?`)) return;
    const updated = list.filter((item) => item.id !== id);
    if (!saveExhibitions(updated)) {
      setStorageError(STORAGE_QUOTA_MESSAGE);
      return;
    }
    setStorageError('');
    setExhibitions(updated);
    navigate('/exhibitions');
  }

  function handleRemoveArtwork(artworkId) {
    const updated = list.map((item) =>
      item.id === id ? removeArtworkFromExhibition(item, artworkId) : item
    );
    if (!saveExhibitions(updated)) {
      setStorageError(STORAGE_QUOTA_MESSAGE);
      return;
    }
    setStorageError('');
    setExhibitions(updated);
  }

  if (!exhibition) {
    return (
      <section>
        <p><Link to="/exhibitions">&larr; Retour aux expositions</Link></p>
        <div className="state-message">
          <p>Cette exposition n&apos;existe pas ou a été supprimée.</p>
          <Link className="btn-accent" to="/exhibitions">Voir mes expositions</Link>
        </div>
      </section>
    );
  }

  const snapshots = Array.isArray(exhibition.artworksSnapshot) ? exhibition.artworksSnapshot : [];

  return (
    <section>
      <p>
        <Link to="/exhibitions">&larr; Retour aux expositions</Link>
      </p>

      <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
        <div>
          <h1 className="page-title">{exhibition.title}</h1>
          <p className="page-subtitle">{exhibition.intro}</p>
        </div>
        <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleDeleteExhibition}>
          Supprimer l&apos;exposition
        </button>
      </div>

      {exhibition.coverImage && (
        <img
          key={exhibition.coverImage}
          src={exhibition.coverImage}
          alt={`Couverture de ${exhibition.title}`}
          className="exhibition-detail-cover"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      )}

      {storageError && <p className="form-error" role="alert">{storageError}</p>}

      {snapshots.length === 0 ? (
        <div className="state-message">
          <p>Cette exposition ne contient encore aucune œuvre.</p>
          <Link className="btn-accent" to="/">Explorer la collection</Link>
        </div>
      ) : (
        <>
          <p className="meta-info">
            {snapshots.length} œuvre{snapshots.length > 1 ? 's' : ''} dans cette exposition.
          </p>
          <div className="exhibition-artwork-list">
            {snapshots.map((item) => {
              const safe = isSafeArtwork(item);
              const src = safe ? getProxiedIiifUrl(buildIiifUrl(item.image_id, 843)) : '';
              return (
                <article className="artwork-card" key={item.id}>
                  <div className="artwork-card-image-wrap">
                    {safe ? (
                      <ImageWithFallback src={src} alt={item.title || 'Œuvre'} className="artwork-card-image" />
                    ) : (
                      <div className="image-fallback" aria-label="Œuvre non disponible">
                        <div><span>Œuvre non disponible</span></div>
                      </div>
                    )}
                  </div>
                  <div className="artwork-card-body">
                    <h3 className="artwork-card-title">{displayValue(item.title)}</h3>
                    <p className="artwork-card-artist">{displayValue(item.artist_display)}</p>
                    <div className="d-flex gap-2 mt-2 flex-wrap">
                      <Link className="btn btn-outline-secondary btn-sm" to={`/artworks/${item.id}`}>
                        Voir la fiche
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleRemoveArtwork(item.id)}
                      >
                        Retirer
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export default ExhibitionDetailPage;
