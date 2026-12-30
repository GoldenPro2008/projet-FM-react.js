// Proxy serveur des images IIIF de l'Art Institute of Chicago (Vercel).
// Cloudflare renvoie 403 quand le Referer est localhost / *.vercel.app :
// on refait la requête côté serveur avec un Referer accepté.

export default async function handler(req, res) {
  const rawPath = req.query?.path;
  const path = Array.isArray(rawPath) ? rawPath.join('/') : rawPath;

  // Validation simple : on n'autorise que le format d'image IIIF attendu
  if (!path || !/^2\/[a-zA-Z0-9-]+\/full\/[0-9!,]+\/0\/default\.jpg$/.test(path)) {
    res.status(400).json({ error: 'Chemin IIIF invalide' });
    return;
  }

  try {
    const upstream = await fetch(`https://www.artic.edu/iiif/${path}`, {
      headers: { Referer: 'https://www.artic.edu/' },
    });

    if (!upstream.ok) {
      res.status(upstream.status).json({ error: 'Image indisponible' });
      return;
    }

    const imageBuffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.status(200).send(imageBuffer);
  } catch {
    res.status(502).json({ error: "Erreur lors du chargement de l'image" });
  }
}
