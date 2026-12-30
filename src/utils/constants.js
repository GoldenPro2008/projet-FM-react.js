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
  'artwork_type_id',
  'is_public_domain',
  'description',
  'place_of_origin',
  'dimensions',
  'medium_display',
  // Champs utilises pour le filtre de securite (contenu propre)
  'subject_titles',
  'classification_titles',
  'style_titles',
  'term_titles',
].join(',');

// Nombre d'œuvres par page dans l'explorateur
export const PAGE_LIMIT = 12;

/**
 * Liste blanche des types d'oeuvres autorises (contenu "arts decoratifs & patrimoine").
 * Choisie apres verification reelle via GET /artwork-types et /artworks/search.
 * On n'expose JAMAIS toute la collection : cette liste est appliquee par defaut et sur la recherche.
 * Total domaine public (verifie) : 20274 oeuvres.
 */
export const SAFE_ARTWORK_TYPE_IDS = [
  5,   // Textile (5897)
  36,  // Ceramics (2902)
  37,  // Glass (1791)
  35,  // Metalwork (1311)
  6,   // Furniture (379)
  42,  // Furnishings (72)
  34,  // Architectural Drawing (222)
  19,  // Architectural fragment (253)
  29,  // Armor (342)
  28,  // Arms (502)
  26,  // Coin (1243)
  11,  // Book (537)
  23,  // Vessel (1773)
  22,  // Basketry (22)
  38,  // Coverings and Hangings (50)
  12,  // Costume and Accessories (1761)
  21,  // Miniature room (61)
  44,  // Medals (428)
  24,  // Religious/Ritual Object (635)
  27,  // Funerary Object (79)
  7,   // Mask (9)
  46,  // Equipment (4)
  47,  // Materials (1)
];

// Libelles FR pour l'interface (uniquement les types de la liste blanche)
export const SAFE_ARTWORK_TYPES = [
  { id: 5,  label: 'Textile' },
  { id: 36, label: 'Céramique' },
  { id: 37, label: 'Verre' },
  { id: 35, label: 'Métal / orfèvrerie' },
  { id: 6,  label: 'Mobilier' },
  { id: 42, label: 'Ameublement' },
  { id: 34, label: "Dessin d'architecture" },
  { id: 19, label: 'Fragment architectural' },
  { id: 29, label: 'Armure' },
  { id: 28, label: 'Armes' },
  { id: 26, label: 'Monnaie' },
  { id: 11, label: 'Livre' },
  { id: 23, label: 'Vase / récipient' },
  { id: 22, label: 'Vannerie' },
  { id: 38, label: 'Tentures & tapisseries' },
  { id: 12, label: 'Costume & accessoires' },
  { id: 21, label: 'Chambre miniature' },
  { id: 44, label: 'Médailles' },
  { id: 24, label: 'Objet rituel / religieux' },
  { id: 27, label: 'Objet funéraire' },
  { id: 7,  label: 'Masque' },
  { id: 46, label: 'Équipement' },
  { id: 47, label: 'Matériaux' },
];

