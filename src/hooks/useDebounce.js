import { useState, useEffect } from 'react';

// Hook utilitaire : retarde la mise à jour d'une valeur
// Utile pour éviter d'appeler l'API à chaque frappe (règle: 60 req/min)
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // On attend "delay" ms avant de mettre à jour la valeur
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Si la valeur change avant la fin, on annule le timer précédent
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
