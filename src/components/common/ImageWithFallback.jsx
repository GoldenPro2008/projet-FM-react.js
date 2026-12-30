import { useState } from 'react';

// Affiche une image avec un fallback si l'URL est manquante ou si le chargement échoue
function ImageWithFallback({ src, alt, className = '' }) {
  const [hasError, setHasError] = useState(false);

  // Si pas d'URL ou erreur de chargement, on affiche un bloc de remplacement
  if (!src || hasError) {
    return (
      <div className="image-fallback" aria-label={alt || 'Image indisponible'}>
        <div>
          <span className="image-fallback-icon" aria-hidden="true">🖼️</span>
          <span>Image indisponible</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}

export default ImageWithFallback;
