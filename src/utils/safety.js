import { SAFE_ARTWORK_TYPE_IDS } from './constants.js';

/**
 * Filtre de sécurité contenu (H9 - « contenu propre »).
 * L'API AIC contient des œuvres pouvant inclure de la nudité.
 * On ne peut PAS voir les images : on se base uniquement sur les métadonnées texte.
 * Ce filtre réduit le risque mais ne peut pas le garantir à 100 %.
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

// Rassemble les champs texte d'une œuvre pour la vérification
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
 * Retourne true si l'œuvre peut être affichée (contenu jugé sûr).
 * Retourne false si un terme sensible est détecté dans les métadonnées.
 */
export function isSafeArtwork(artwork) {
  if (!artwork) return false;
  const text = collectArtworkText(artwork);
  if (!text) return true; // pas de métadonnées textuelles = pas de signal de risque
  return !UNSAFE_PATTERNS.some((pattern) => pattern.test(text));
}

// Vérifie aussi que le type de l'œuvre appartient à la whitelist (H9)
export function isAllowedArtwork(artwork) {
  if (!isSafeArtwork(artwork)) return false;
  const typeId = Number(artwork?.artwork_type_id);
  // Si le type est absent (ex. données partielles), on refuse par prudence
  if (!typeId) return false;
  return SAFE_ARTWORK_TYPE_IDS.includes(typeId);
}

// Filtre une liste d'œuvres en ne gardant que les œuvres sûres
export function filterSafeArtworks(artworks) {
  if (!Array.isArray(artworks)) return [];
  return artworks.filter(isAllowedArtwork);
}
