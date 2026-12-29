import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

// Layout global : navbar + contenu de la page + footer
function Layout() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="container">
          {/* Outlet affiche la page active selon la route */}
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
