import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EXHIBITIONS_STORAGE_KEY, STORAGE_QUOTA_MESSAGE, saveExhibitions } from '../utils/exhibitions.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { buildIiifUrl, getProxiedIiifUrl } from '../utils/image.js';
import { isSafeArtwork } from '../utils/safety.js';
import ImageWithFallback from '../components/common/ImageWithFallback.jsx';

// Page liste des expositions (M7 simplifié) : liste + création + suppression.
function ExhibitionsPage() {
  const [exhibitions, setExhibitions] = useLocalStorage(EXHIBITIONS_STORAGE_KEY, []);
  const [storageError, setStorageError] = useState('');
  const list = Array.isArray(exhibitions) ? exhibitions : [];

  // Suppression d'une exposition (confirmation simple côté navigateur)
  function handleDelete(expo) {
    if (!window.confirm(`Supprimer l'exposition « ${expo.title} » ?`)) return;
    const updated = list.filter((item) => item.id !== expo.id);
    if (!saveExhibitions(updated)) {
      setStorageError(STORAGE_QUOTA_MESSAGE);
      return;
    }
    setStorageError('');
    setExhibitions(updated);
  }

  return (
    <section>
      <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
        <div>
          <h1 className="page-title">Mes expositions</h1>
          <p className="page-subtitle">
            Créez vos propres expositions et ajoutez-y des œuvres depuis leur fiche détaillée.
          </p>
        </div>
        <Link className="btn-accent" to="/exhibitions/new">
          Créer une exposition
        </Link>
      </div>

      {storageError && <p className="form-error" role="alert">{storageError}</p>}

      {list.length === 0 ? (
        <div className="state-message mt-3">
          <p>Vous n&apos;avez pas encore d&apos;exposition. Créez-en une pour commencer.</p>
          <Link className="btn-accent" to="/exhibitions/new">
            Créer une exposition
          </Link>
        </div>
      ) : (
        <div className="row g-3 mt-2">
          {list.map((expo) => {
            const snapshots = Array.isArray(expo.artworksSnapshot) ? expo.artworksSnapshot : [];
            return (
              <div className="col-12 col-md-6" key={expo.id}>
                <article className="exhibition-card">
                  {expo.coverImage && (
                    <img
                      key={expo.coverImage}
                      src={expo.coverImage}
                      alt={`Couverture de ${expo.title}`}
                      className="exhibition-cover"
                      referrerPolicy="no-referrer"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Link to={`/exhibitions/${expo.id}`} className="exhibition-card-title">
                      {expo.title}
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(expo)}
                    >
                      Supprimer
                    </button>
                  </div>
                  <p className="exhibition-card-intro">{expo.intro}</p>
                  <p className="meta-info mb-0">
                    {snapshots.length} œuvre{snapshots.length > 1 ? 's' : ''}
                  </p>
                  {snapshots.length > 0 && (
                    <div className="exhibition-thumbs">
                      {snapshots.slice(0, 5).map((item) => {
                        const safe = isSafeArtwork(item);
                        const src = safe ? getProxiedIiifUrl(buildIiifUrl(item.image_id, 843)) : '';
                        return (
                          <ImageWithFallback
                            key={item.id}
                            src={src}
                            alt={item.title || 'Œuvre'}
                            className="exhibition-thumb"
                          />
                        );
                      })}
                    </div>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ExhibitionsPage;
