import { useParams, Link } from 'react-router-dom';

// Page création / édition d'une exposition (squelette M1)
function ExhibitionFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  return (
    <section>
      <p>
        <Link to="/exhibitions">&larr; Retour aux expositions</Link>
      </p>
      <h1 className="page-title">
        {isEdit ? "Modifier l'exposition" : 'Créer une exposition'}
      </h1>
      <p className="page-subtitle">
        Donnez un titre et un texte de présentation à votre exposition.
      </p>
      <div className="placeholder-note">
        Le formulaire (titre + présentation) sera ajouté au jalon M7.
      </div>
    </section>
  );
}

export default ExhibitionFormPage;
