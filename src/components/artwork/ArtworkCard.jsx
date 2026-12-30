import { Link } from 'react-router-dom';
import ImageWithFallback from '../common/ImageWithFallback.jsx';
import { buildIiifUrl, getProxiedIiifUrl } from '../../utils/image.js';
import { displayValue } from '../../utils/format.js';
import { isAllowedArtwork } from '../../utils/safety.js';
import { useFavorites } from '../../context/FavoritesContext.jsx';

// Carte d'une œuvre (grille Explorer et page Favoris)
function ArtworkCard({ artwork }) {
  const { isFavorite, toggleFavorite } = useFavorites();

  // Sécurité (H9) : whitelist des types + isSafeArtwork avant tout affichage
  const safe = isAllowedArtwork(artwork);
  const imageUrl = safe ? buildIiifUrl(artwork.image_id, 843) : '';
  const imageSrc = imageUrl ? getProxiedIiifUrl(imageUrl) : '';
  const altText = artwork?.thumbnail?.alt_text || artwork?.title || "Œuvre d'art";
  const favorite = isFavorite(artwork.id);

  return (
    <article className="artwork-card">
      <button
        type="button"
        className={`favorite-toggle ${favorite ? 'is-active' : ''}`}
        onClick={() => toggleFavorite(artwork.id)}
        aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        title={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      >
        {favorite ? '★' : '☆'}
      </button>

      <Link to={`/artworks/${artwork.id}`} className="artwork-card-link">
        <div className="artwork-card-image-wrap">
          {!safe ? (
            <div className="image-fallback" aria-label="Œuvre non disponible">
              <div>
                <span className="image-fallback-icon" aria-hidden="true">⌛</span>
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
