// Constantes de l'application (API + réglages par défaut)
export const API_BASE = 'https://api.artic.edu/api/v1';

// Champs demandés à l'API (règle: toujours utiliser le paramètre fields)
export const ARTWORK_FIELDS = [
  'id',
  'title',
  'artist_display',
  'date_display',
  'image_id',
  'thumbnail',
  'artwork_type_title',
  'is_public_domain',
  'description',
  'place_of_origin',
  'dimensions',
  'medium_display',
].join(',');

// Nombre d'œuvres par page dans l'explorateur
export const PAGE_LIMIT = 12;
