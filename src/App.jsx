import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import ArtworkDetailPage from './pages/ArtworkDetailPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import ExhibitionsPage from './pages/ExhibitionsPage.jsx';
import ExhibitionFormPage from './pages/ExhibitionFormPage.jsx';
import ExhibitionDetailPage from './pages/ExhibitionDetailPage.jsx';
import VisitModePage from './pages/VisitModePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Déclaration des routes de l'application (React Router)
function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="artworks/:id" element={<ArtworkDetailPage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="exhibitions" element={<ExhibitionsPage />} />
        <Route path="exhibitions/new" element={<ExhibitionFormPage />} />
        <Route path="exhibitions/:id" element={<ExhibitionDetailPage />} />
        <Route path="exhibitions/:id/edit" element={<ExhibitionFormPage />} />
        <Route path="exhibitions/:id/visit" element={<VisitModePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
