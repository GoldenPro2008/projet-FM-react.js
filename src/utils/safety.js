/**
 * Filtre de securite contenu (H9 - "contenu propre").
 * L'API AIC contient des oeuvres pouvant inclure de la nudite.
 * On ne peut PAS voir les images : on se base uniquement sur les metadonnees texte.
 * Ce filtre reduit le risque mais ne peut pas le garantir a 100%.
 */

const UNSAFE_PATTERNS = [
  /\bnudes?\b/i,
  /\bnaked\b/i,
  /\bnude figure\b/i,
  /\bbather(s)?\b/i,
  /\bbathing\b/i,
  /\bodalisque\b/i,
  /\bvenus\b/i,
  /\bcupid\b/i,
  /\beros\b/i,
  /\btorso\b/i,
  /\baphrodite\b/i,
  /\btopless\b/i,
  /\bundress(ed|ing)?\b/i,
  /\bundraped\b/i,
  /\bnegligee\b/i,
  /\blingerie\b/i,
  /\berotic\b/i,
  /\bprostitut(e|ion)\b/i,
  /\bcourtesan\b/i,
  /\bconcubine\b/i,
  /\bharem\b/i,
  /\bsexy\b/i,
  /\bseduct(ive|ress)?\b/i,
  /\bstripper\b/i,
  /\bpin[\s-]?up\b/i,
  /\bbraless\b/i,
  /\bbreast(s)?\b/i,
  /\bgenital(s|ia)?\b/i,
  /\bphallic\b/i,
  /\bphallus\b/i,
  /\bfertility figure\b/i,
];

// Rassemble les champs texte d'une oeuvre pour la verification
function collectArtworkText(artwork) {
  if (!artwork || typeof artwork !== 'object') return '';

  const parts = [];
  const pushValue = (value) => {
    if (typeof value === 'string' && value.trim()) parts.push(value);
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (typeof item === 'string' && item.trim()) parts.push(item);
      });
    }
  };

  pushValue(artwork.title);
  pushValue(artwork.subject_titles);
  pushValue(artwork.classification_titles);
  pushValue(artwork.style_titles);
  pushValue(artwork.term_titles);

  return parts.join(' ');
}

/**
 * Retourne true si l'oeuvre peut etre affichee (contenu juge sur).
 * Retourne false si un terme sensible est detecte dans les metadonnees.
 */
export function isSafeArtwork(artwork) {
  if (!artwork) return false;
  const text = collectArtworkText(artwork);
  if (!text) return true; // pas de metadonnees textuelles = pas de signal de risque
  return !UNSAFE_PATTERNS.some((pattern) => pattern.test(text));
}

// Filtre une liste d'oeuvres en ne gardant que les oeuvres sures
export function filterSafeArtworks(artworks) {
  if (!Array.isArray(artworks)) return [];
  return artworks.filter(isSafeArtwork);
}