import { NavLink, Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext.jsx';

// Barre de navigation principale
function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <nav className="navbar navbar-expand-md">
      <div className="container">
        <Link className="navbar-brand brand-link" to="/">
          Curator
          <span className="brand-subtitle">Arts décoratifs &amp; patrimoine</span>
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
          <ul className="navbar-nav ms-auto gap-md-2 align-items-md-center">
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
            <li className="nav-item ms-md-2">
              {/* Bouton pour basculer le mode clair/sombre */}
              <button
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
                title={isDark ? 'Mode clair' : 'Mode sombre'}
              >
                {isDark ? '☀️ Clair' : '🌙 Sombre'}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
