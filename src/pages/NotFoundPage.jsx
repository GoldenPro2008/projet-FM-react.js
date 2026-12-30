import { Link } from 'react-router-dom';

// Page 404 : route inconnue, message clair et retour vers l'accueil
function NotFoundPage() {
  return (
    <section className="not-found text-center py-4" aria-labelledby="not-found-title">
      <p className="not-found-code" aria-hidden="true">404</p>
      <h1 id="not-found-title" className="page-title">Page introuvable</h1>
      <p className="page-subtitle">
        Désolé, la page que vous cherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link className="btn-accent" to="/">
        Retour à l&apos;accueil
      </Link>
    </section>
  );
}

export default NotFoundPage;
