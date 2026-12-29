import { Link } from 'react-router-dom';

// Page liste des expositions (squelette M1)
function ExhibitionsPage() {
  return (
    <section>
      <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
        <div>
          <h1 className="page-title">Mes expositions</h1>
          <p className="page-subtitle">
            Créez et organisez vos propres expositions virtuelles.
          </p>
        </div>
        <Link className="btn btn-outline-secondary" to="/exhibitions/new">
          Créer une exposition
        </Link>
      </div>
      <div className="placeholder-note">
        La liste des expositions sera ajoutée au jalon M7.
      </div>
    </section>
  );
}

export default ExhibitionsPage;
