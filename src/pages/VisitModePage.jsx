import { useParams, Link } from 'react-router-dom';

// Mode visite plein écran (squelette M1)
function VisitModePage() {
  const { id } = useParams();

  return (
    <section>
      <p>
        <Link to={`/exhibitions/${id}`}>&larr; Retour à l'exposition</Link>
      </p>
      <h1 className="page-title">Mode visite</h1>
      <p className="page-subtitle">Exposition : {id}</p>
      <div className="placeholder-note">
        Le mode visite (plein écran, navigation clavier, cartel) sera ajouté au jalon M8.
      </div>
    </section>
  );
}

export default VisitModePage;
