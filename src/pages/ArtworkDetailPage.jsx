import { useParams, Link } from 'react-router-dom';

// Page détail d'une œuvre (squelette M1)
function ArtworkDetailPage() {
  const { id } = useParams();

  return (
    <section>
      <p>
        <Link to="/">&larr; Retour à l'exploration</Link>
      </p>
      <h1 className="page-title">Détail de l'œuvre</h1>
      <p className="page-subtitle">Identifiant de l'œuvre : {id}</p>
      <div className="placeholder-note">
        La fiche détaillée (image, cartel, description) sera ajoutée au jalon M5.
      </div>
    </section>
  );
}

export default ArtworkDetailPage;
