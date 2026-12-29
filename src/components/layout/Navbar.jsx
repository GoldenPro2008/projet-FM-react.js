import { NavLink, Link } from 'react-router-dom';

// Barre de navigation principale
function Navbar() {
  return (
    <nav className="navbar navbar-expand-md">
      <div className="container">
        <Link className="navbar-brand brand-link" to="/">
          Curator
        </Link>

        {/* Bouton menu mobile (Bootstrap) */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Ouvrir le menu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto gap-md-2">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>
                Explorer
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/favorites">
                Favoris
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/exhibitions">
                Mes expositions
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
