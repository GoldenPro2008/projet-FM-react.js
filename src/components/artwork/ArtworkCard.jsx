import { Link } from 'react-router-dom';
import ImageWithFallback from '../common/ImageWithFallback.jsx';
import { buildIiifUrl, getProxiedIiifUrl } from '../../utils/image.js';
import { displayValue } from '../../utils/format.js';
import { isSafeArtwork } from '../../utils/safety.js';

// Carte d'une œuvre (utilisée dans la grille Explorer)
function ArtworkCard({ artwork }) {
  const safe = isSafeArtwork(artwork);
  const imageUrl = safe ? buildIiifUrl(artwork.image_id, 843) : '';
  const imageSrc = imageUrl ? getProxiedIiifUrl(imageUrl) : '';
  const altText = artwork?.thumbnail?.alt_text || artwork?.title || "Œuvre d'art";

  return (
    <article className="artwork-card">
      <Link to={`/artworks/${artwork.id}`} className="artwork-card-link">
        <div className="artwork-card-image-wrap">
          {/* Securite (H9) : on n'affiche pas l'image si l'oeuvre est signalee sensible */}
          {!safe ? (
            <div className="image-fallback" aria-label="Œuvre non disponible">
              <div>
                <span className="image-fallback-icon" aria-hidden="true">⊘</span>
                <span>Œuvre non disponible</span>
              </div>
            </div>
          ) : (
            <ImageWithFallback
              src={imageSrc}
              alt={altText}
              className="artwork-card-image"
            />
          )}
        </div>
        <div className="artwork-card-body">
          <h3 className="artwork-card-title">{displayValue(artwork.title)}</h3>
          <p className="artwork-card-artist">{displayValue(artwork.artist_display)}</p>
          <p className="artwork-card-date">{displayValue(artwork.date_display)}</p>
        </div>
      </Link>
    </article>
  );
}

export default ArtworkCard;
