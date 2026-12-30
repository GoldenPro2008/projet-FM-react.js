// Construit l'URL IIIF d'une image à partir de son image_id
// L'API AIC ne stocke pas les images : il faut construire l'URL avec config.iiif_url
const IIIF_BASE = 'https://www.artic.edu/iiif/2';

export function buildIiifUrl(imageId, width = 843) {
  if (!imageId) return '';
  return `${IIIF_BASE}/${imageId}/full/${width},/0/default.jpg`;
}

// Les images passent par un proxy same-origin (/iiif/...) :
// Cloudflare de l'AIC renvoie 403 quand le Referer est localhost ou *.vercel.app.
export function getProxiedIiifUrl(iiifUrl) {
  if (!iiifUrl) return '';
  return iiifUrl.replace('https://www.artic.edu', '');
}
