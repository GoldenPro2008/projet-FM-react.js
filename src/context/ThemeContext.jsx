import { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// Contexte pour partager le thème (clair/sombre) dans toute l'application
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // On persiste le choix de l'utilisateur dans localStorage
  const [theme, setTheme] = useLocalStorage('curator_theme', 'light');

  // Applique le thème sur <html> pour que les variables CSS changent
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }

  const value = { theme, toggleTheme };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Hook pratique pour lire le contexte du thème
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé dans un ThemeProvider');
  }
  return context;
}
