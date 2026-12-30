import axios from 'axios';
import { API_BASE, ARTWORK_FIELDS, SAFE_ARTWORK_TYPE_IDS } from '../utils/constants.js';

// Instance Axios pour l'API Art Institute of Chicago.
// On force l'adaptateur "fetch" avec referrerPolicy "no-referrer" :
// le pare-feu Cloudflare de l'API renvoie 403 quand le navigateur envoie
// un header Referer (localhost en dev, *.vercel.app en production).
const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  adapter: 'fetch',
  fetchOptions: {
    referrerPolicy: 'no-referrer',
    referrer: '',
  },
});

// Cache memoire simple + deduplication des appels en cours :
// evite de relancer deux fois le meme appel en dev (React StrictMode
// monte/demonte puis remonte les composants une seconde fois).
const searchCache = new Map();
const searchPending = new Map();

// Recherche / liste d'oeuvres avec filtres et pagination
export async function searchArtworks({
  q = '',
  page = 1,
  limit = 12,
  isPublicDomain = true,
  artworkTypeId = '',
  dateStart = '',
  dateEnd = '',
} = {}) {
  // Endpoint /artworks/search : applique correctement les filtres bool/terms.
  // NOTE (verifie 30/12/2026) :
  // - /artworks + bool/terms peut ignorer le filtre ou renvoyer 403 (URL longue) -> non fiable ici.
  // - /artworks/search + q= renvoie un total trompeur (constat projet) -> on envoie q pour la pertinence,
  //   mais l'UI n'affiche pas le total quand une recherche texte est active.
  // - la forme indexee terms[field][0]=... peut donner 403 (URL longue/WAF) ; la forme
  //   terms[field][]=... est verifiee OK avec la whitelist complete.
  const endpoint = '/artworks/search';

  // Construction des parametres de requete
  const params = {
    fields: ARTWORK_FIELDS,
    limit,
    page,
  };

  // Filtres construits avec la syntaxe bool/must de l'API.
  // On construit les cles a plat pour etre sur du format envoye a l'API.
  const mustFilters = [];
  if (isPublicDomain) {
    mustFilters.push({ term: { is_public_domain: true } });
  }

  // Securite contenu (H9) : on limite toujours aux types "arts decoratifs & patrimoine".
  // - si aucun type choisi : on applique toute la liste blanche
  // - si un type choisi : on ne l'accepte que s'il appartient a la liste blanche
  const selectedType = Number(artworkTypeId);
  if (selectedType && SAFE_ARTWORK_TYPE_IDS.includes(selectedType)) {
    mustFilters.push({ term: { artwork_type_id: selectedType } });
  } else {
    mustFilters.push({ terms: { artwork_type_id: SAFE_ARTWORK_TYPE_IDS } });
  }

  if (dateStart !== '' && dateEnd !== '') {
    mustFilters.push({ range: { date_start: { gte: Number(dateStart) } } });
    mustFilters.push({ range: { date_end: { lte: Number(dateEnd) } } });
  }

  mustFilters.forEach((filter, index) => {
    const [filterType, filterValue] = Object.entries(filter)[0]; // "term" / "terms" / "range"
    const [field, value] = Object.entries(filterValue)[0];
    if (filterType === 'term') {
      params[`query[bool][must][${index}][term][${field}]`] = value;
    } else if (filterType === 'terms') {
      // terms : plusieurs valeurs autorisees (liste blanche).
      // Forme [] (sans index numerique) verifiee en GET reel -> 200.
      value.forEach((item) => {
        const key = `query[bool][must][${index}][terms][${field}][]`;
        if (!params[key]) params[key] = [];
        params[key].push(item);
      });
    } else if (filterType === 'range') {
      const [operator, operatorValue] = Object.entries(value)[0]; // ex: gte / lte
      params[`query[bool][must][${index}][range][${field}][${operator}]`] = operatorValue;
    }
  });

  // Recherche texte (M4) : on envoie q a /artworks/search pour la pertinence.
  // Le total renvoye avec q peut etre trompeur, donc l'UI le masque quand q est actif.
  const trimmedQ = q.trim();
  if (trimmedQ) {
    params.q = trimmedQ;
  }

  // Cle de cache deterministe (un seul appel reseau pour une meme requete)
  const cacheKey = `${endpoint}?${JSON.stringify(params)}`;
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }
  if (searchPending.has(cacheKey)) {
    return searchPending.get(cacheKey);
  }

  const pending = api
    .get(endpoint, { params })
    .then((response) => {
      searchCache.set(cacheKey, response.data);
      return response.data;
    })
    .finally(() => {
      searchPending.delete(cacheKey);
    });

  searchPending.set(cacheKey, pending);
  return pending;
}

// Recupere le detail d'une oeuvre par son id
export async function getArtwork(id) {
  const response = await api.get(`/artworks/${id}`, {
    params: { fields: ARTWORK_FIELDS },
  });
  return response.data;
}

// Recupere plusieurs oeuvres par leurs ids (pour les favoris)
// L'API ne garantit pas l'ordre : on realigne cote client
export async function getArtworksByIds(ids) {
  if (!ids || ids.length === 0) return { data: [] };
  const response = await api.get('/artworks', {
    params: {
      ids: ids.join(','),
      fields: ARTWORK_FIELDS,
    },
  });
  const data = response.data?.data || [];
  // Realigner l'ordre pour correspondre a la liste d'ids demandee
  const byId = new Map(data.map((item) => [item.id, item]));
  const ordered = ids.map((id) => byId.get(Number(id))).filter(Boolean);
  return { ...response.data, data: ordered };
}

// Recupere la liste des types d'oeuvres (pour le filtre)
export async function getArtworkTypes() {
  const response = await api.get('/artwork-types', {
    params: { limit: 100, fields: 'id,title' },
  });
  return response.data;
}
