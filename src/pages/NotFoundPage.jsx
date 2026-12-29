import { Link } from 'react-router-dom';

// Page 404 : route inconnue
function NotFoundPage() {
  return (
    <section className="text-center py-4">
      <h1 className="page-title">Page introuvable</h1>
      <p className="page-subtitle">
        Désolé, la page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Link className="btn btn-dark" to="/">
        Retour à l'accueil
      </Link>
    </section>
  );
}

export default NotFoundPage;
