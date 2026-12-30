import ArtworkCard from './ArtworkCard.jsx';

// Grille d'œuvres : rend une liste de cartes
function ArtworkGrid({ artworks }) {
  return (
    <div className="artwork-grid">
      {artworks.map((artwork) => (
        <ArtworkCard key={artwork.id} artwork={artwork} />
      ))}
    </div>
  );
}

export default ArtworkGrid;
