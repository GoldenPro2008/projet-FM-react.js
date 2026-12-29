// Transforme une description HTML en texte brut (règle: jamais dangerouslySetInnerHTML)
export function stripHtml(html) {
  if (!html) return '';
  // On retire les balises HTML puis on décode les entités basiques
  const withoutTags = html.replace(/<[^>]*>/g, ' ');
  const decoded = withoutTags
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  // On nettoie les espaces multiples
  return decoded.replace(/\s+/g, ' ').trim();
}

// Affiche une valeur ou un tiret si elle est vide
export function displayValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  return value;
}
