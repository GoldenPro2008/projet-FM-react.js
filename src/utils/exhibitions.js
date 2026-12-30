// Helpers pour les expositions personnelles (stockées dans localStorage, M7).
// Modèle : { id, title, intro, artworkIds: [], artworksSnapshot: [], createdAt }

export const EXHIBITIONS_STORAGE_KEY = 'curator_exhibitions';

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

// Crée une nouvelle exposition vide
export function createExhibition(title, intro) {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim(),
    intro: intro.trim(),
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

// Validation du formulaire de création (titre + texte de présentation)
export function validateExhibitionForm({ title, intro }) {
  const errors = {};
  const cleanTitle = title.trim();
  const cleanIntro = intro.trim();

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

  return { errors, isValid: Object.keys(errors).length === 0 };
}
