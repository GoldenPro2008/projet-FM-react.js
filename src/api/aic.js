import axios from 'axios';
import { API_BASE, ARTWORK_FIELDS } from '../utils/constants.js';

// Instance Axios pour l'API Art Institute of Chicago
const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Recherche / liste d'œuvres avec filtres et pagination
export async function searchArtworks({
  q = '',
  page = 1,
  limit = 12,
  isPublicDomain = true,
  artworkTypeId = '',
  dateStart = '',
  dateEnd = '',
} = {}) {
  // On choisit l'endpoint: /artworks/search quand il y a une recherche texte
  const hasQuery = q && q.trim().length > 0;
  const endpoint = hasQuery ? '/artworks/search' : '/artworks';

  // Construction des paramètres de requête
  const params = {
    fields: ARTWORK_FIELDS,
    limit,
    page,
  };

  if (hasQuery) {
    params.q = q.trim();
  }

  // Filtres construits avec la syntaxe bool/must de l'API
  const must = [];
  if (isPublicDomain) {
    must.push({ term: { is_public_domain: true } });
  }
  if (artworkTypeId) {
    must.push({ term: { artwork_type_id: Number(artworkTypeId) } });
  }
  if (dateStart !== '' && dateEnd !== '') {
    must.push({ range: { date_start: { gte: Number(dateStart) } } });
    must.push({ range: { date_end: { lte: Number(dateEnd) } } });
  }

  if (must.length > 0) {
    // Axios sérialise les tableaux en query[bool][must][0]...
    params['query[bool][must]'] = must;
  }

  const response = await api.get(endpoint, { params });
  return response.data;
}

// Récupère le détail d'une œuvre par son id
export async function getArtwork(id) {
  const response = await api.get(`/artworks/${id}`, {
    params: { fields: ARTWORK_FIELDS },
  });
  return response.data;
}

// Récupère plusieurs œuvres par leurs ids (pour les favoris)
// L'API ne garantit pas l'ordre : on réaligne côté client
export async function getArtworksByIds(ids) {
  if (!ids || ids.length === 0) return { data: [] };
  const response = await api.get('/artworks', {
    params: {
      ids: ids.join(','),
      fields: ARTWORK_FIELDS,
    },
  });
  const data = response.data?.data || [];
  // Réaligner l'ordre pour correspondre à la liste d'ids demandée
  const byId = new Map(data.map((item) => [item.id, item]));
  const ordered = ids.map((id) => byId.get(Number(id))).filter(Boolean);
  return { ...response.data, data: ordered };
}

// Récupère la liste des types d'œuvres (pour le filtre)
export async function getArtworkTypes() {
  const response = await api.get('/artwork-types', {
    params: { limit: 100, fields: 'id,title' },
  });
  return response.data;
}
