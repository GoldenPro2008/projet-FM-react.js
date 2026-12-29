import { useParams, Link } from 'react-router-dom';

// Page détail d'une exposition (squelette M1)
function ExhibitionDetailPage() {
  const { id } = useParams();

  return (
    <section>
      <p>
        <Link to="/exhibitions">&larr; Retour aux expositions</Link>
      </p>
      <h1 className="page-title">Détail de l'exposition</h1>
      <p className="page-subtitle">Identifiant : {id}</p>
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <Link className="btn btn-outline-secondary btn-sm" to={`/exhibitions/${id}/edit`}>
          Modifier
        </Link>
        <Link className="btn btn-dark btn-sm" to={`/exhibitions/${id}/visit`}>
          Lancer la visite
        </Link>
      </div>
      <div className="placeholder-note">
        Le contenu de l'exposition (œuvres, réordonnancement) sera ajouté au jalon M7.
      </div>
    </section>
  );
}

export default ExhibitionDetailPage;
