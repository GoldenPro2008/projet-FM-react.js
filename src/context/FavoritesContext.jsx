import { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// Contexte pour partager les favoris dans toute l'application (M6)
const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  // On stocke uniquement les identifiants dans localStorage (les œuvres sont hydratées via l'API)
  const [favoriteIds, setFavoriteIds] = useLocalStorage('curator_favorites', []);

  // Ajoute ou retire un identifiant de la liste des favoris
  function toggleFavorite(id) {
    const numericId = Number(id);
    if (!numericId) return;
    setFavoriteIds((current) => {
      const list = Array.isArray(current) ? current : [];
      return list.includes(numericId)
        ? list.filter((item) => item !== numericId)
        : [...list, numericId];
    });
  }

  function isFavorite(id) {
    const list = Array.isArray(favoriteIds) ? favoriteIds : [];
    return list.includes(Number(id));
  }

  const value = { favoriteIds: Array.isArray(favoriteIds) ? favoriteIds : [], isFavorite, toggleFavorite };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

// Hook pratique pour lire le contexte des favoris
export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites doit être utilisé dans un FavoritesProvider');
  }
  return context;
}
