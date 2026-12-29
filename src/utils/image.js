// Construit l'URL IIIF d'une image à partir de son image_id
// L'API AIC ne stocke pas les images : il faut construire l'URL avec config.iiif_url
const IIIF_BASE = 'https://www.artic.edu/iiif/2';

export function buildIiifUrl(imageId, width = 843) {
  if (!imageId) return '';
  return `${IIIF_BASE}/${imageId}/full/${width},/0/default.jpg`;
}
