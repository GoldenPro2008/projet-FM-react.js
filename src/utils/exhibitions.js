// Helpers pour les expositions personnelles (stockées dans localStorage, M7).
// Modèle : { id, title, intro, coverImage, artworkIds: [], artworksSnapshot: [], createdAt }

export const EXHIBITIONS_STORAGE_KEY = 'curator_exhibitions';
export const MAX_COVER_FILE_SIZE = 3 * 1024 * 1024; // 3 Mo maximum avant compression
export const ALLOWED_COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const STORAGE_QUOTA_MESSAGE =
  "Impossible d'enregistrer les expositions : l'espace de stockage local est plein. Essayez une image plus légère ou un lien d'image.";

// Écriture localStorage protégée par try/catch (évite de casser l'application si le quota est plein)
export function saveExhibitions(exhibitions) {
  try {
    window.localStorage.setItem(EXHIBITIONS_STORAGE_KEY, JSON.stringify(exhibitions));
    return true;
  } catch {
    // Quota dépassé ou stockage indisponible : l'appelant affiche un message clair
    return false;
  }
}

// Mini-snapshot pour afficher le titre et l'image sans rappeler l'API
export function makeArtworkSnapshot(artwork) {
  return {
    id: artwork.id,
    title: artwork.title || '',
    artist_display: artwork.artist_display || '',
    date_display: artwork.date_display || '',
    image_id: artwork.image_id || null,
  };
}

// Crée une nouvelle exposition vide (coverImage optionnelle : URL http(s) ou data URL JPEG)
export function createExhibition(title, intro, coverImage = '') {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim(),
    intro: intro.trim(),
    coverImage: coverImage || null,
    artworkIds: [],
    artworksSnapshot: [],
    createdAt: new Date().toISOString(),
  };
}

// Ajoute une œuvre à une exposition (sans doublon)
export function addArtworkToExhibition(exhibition, artwork) {
  const id = Number(artwork?.id);
  if (!exhibition || !id) return exhibition;
  if (exhibition.artworkIds.includes(id)) return exhibition;

  return {
    ...exhibition,
    artworkIds: [...exhibition.artworkIds, id],
    artworksSnapshot: [...exhibition.artworksSnapshot, makeArtworkSnapshot(artwork)],
  };
}

// Retire une œuvre d'une exposition
export function removeArtworkFromExhibition(exhibition, artworkId) {
  const id = Number(artworkId);
  return {
    ...exhibition,
    artworkIds: exhibition.artworkIds.filter((item) => item !== id),
    artworksSnapshot: exhibition.artworksSnapshot.filter((item) => Number(item.id) !== id),
  };
}

// Validation du formulaire de création (titre + présentation + couverture optionnelle)
export function validateExhibitionForm({ title, intro, coverUrl = '', coverFile = null }) {
  const errors = {};
  const cleanTitle = (title || '').trim();
  const cleanIntro = (intro || '').trim();
  const cleanCoverUrl = (coverUrl || '').trim();

  if (cleanTitle.length < 3) {
    errors.title = 'Le titre doit contenir au moins 3 caractères.';
  } else if (cleanTitle.length > 80) {
    errors.title = 'Le titre ne doit pas dépasser 80 caractères.';
  }

  if (cleanIntro.length < 10) {
    errors.intro = 'La présentation doit contenir au moins 10 caractères.';
  } else if (cleanIntro.length > 500) {
    errors.intro = 'La présentation ne doit pas dépasser 500 caractères.';
  }

  // Couverture optionnelle : un seul choix possible entre lien et fichier
  if (cleanCoverUrl && coverFile) {
    errors.coverUrl = "Choisissez soit un lien d'image, soit un fichier image (une seule option).";
  }

  // Le lien doit commencer uniquement par http:// ou https:// (jamais javascript:, data:, etc.)
  if (cleanCoverUrl && !errors.coverUrl) {
    const hasHttpProtocol =
      cleanCoverUrl.startsWith('https://') || cleanCoverUrl.startsWith('http://');
    let isValidHttpUrl = false;
    if (hasHttpProtocol) {
      try {
        const parsedUrl = new URL(cleanCoverUrl);
        isValidHttpUrl = Boolean(parsedUrl.hostname);
      } catch {
        isValidHttpUrl = false;
      }
    }
    if (!isValidHttpUrl) {
      errors.coverUrl = "Le lien de l'image doit commencer par https:// ou http:// et être une adresse valide.";
    }
  }

  // Le fichier doit être JPEG, PNG ou WebP et faire au plus 3 Mo avant compression
  if (coverFile) {
    if (!ALLOWED_COVER_TYPES.includes(coverFile.type)) {
      errors.coverFile = 'Le fichier doit être une image aux formats JPEG, PNG ou WebP.';
    } else if (coverFile.size > MAX_COVER_FILE_SIZE) {
      errors.coverFile = "L'image ne doit pas dépasser 3 Mo (3 MB) avant compression.";
    }
  }

  return { errors, isValid: Object.keys(errors).length === 0 };
}
