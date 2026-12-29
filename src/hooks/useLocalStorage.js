import { useState, useEffect } from 'react';

// Hook personnalisé : synchronise un état React avec localStorage
// (permet de garder les données utilisateur après un refresh)
export function useLocalStorage(key, initialValue) {
  // Au premier rendu, on lit la valeur déjà stockée (si elle existe)
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) {
        return JSON.parse(stored);
      }
      return initialValue;
    } catch {
      // Si la lecture échoue (JSON invalide), on revient à la valeur par défaut
      return initialValue;
    }
  });

  // À chaque changement, on sauvegarde la nouvelle valeur dans localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignorer les erreurs de quota / stockage indisponible
    }
  }, [key, value]);

  return [value, setValue];
}
