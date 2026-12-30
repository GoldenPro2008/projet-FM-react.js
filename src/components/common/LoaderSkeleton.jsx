// Skeleton de chargement pour la grille d'œuvres
function LoaderSkeleton({ count = 8 }) {
  const items = Array.from({ length: count });

  return (
    <div className="artwork-grid" aria-label="Chargement des œuvres">
      {items.map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton-block skeleton-image" />
          <div className="p-3">
            <div className="skeleton-block skeleton-line title" />
            <div className="skeleton-block skeleton-line" />
            <div className="skeleton-block skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default LoaderSkeleton;
