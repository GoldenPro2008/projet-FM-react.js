# PFM-react — Curator (Crée ta propre exposition)

- Projet de fin de module Front-End (ReactJS), individuel. Livraison : 30/12/2026.
- Dossier : C:\projets\PFM-react. Nom de l'application : Curator.
- Stack : React (Vite) + React Router DOM + Axios + Bootstrap + CSS personnalisé.
- API : Art Institute of Chicago (https://api.artic.edu/api/v1), sans clé.
- Avant chaque session : lire PROJECT_MAP.md (surtout [SESSION HANDOFF]) puis ENONCE.md (référence en cas de doute).
- Interface en français. Le contenu de l'API reste en anglais.
- Niveau stagiaire : code lisible, noms clairs. Ajouter de courts commentaires en français sur les parties clés (useEffect, filtres, localStorage, formulaires) pour que l'étudiant puisse les expliquer à l'oral.
- Concepts du module à rendre visibles : Components, Props & State, Hooks (useState, useEffect, useParams, useNavigate), formulaires, Routing, Axios, événements, rendu conditionnel, rendu de listes, styling.
- Hooks supplémentaires autorisés : useContext (thème, favoris) et un hook personnalisé useLocalStorage. Tout autre ajout : demander d'abord.
- Ne pas ajouter de fonctionnalité absente de PROJECT_MAP.md.

## Règles API (vérifiées dans la doc)
- 60 requêtes/minute par IP : debounce sur la recherche, cache simple, ne pas appeler l'API en boucle.
- limit max 100, et pas plus de 10 000 résultats en recherche.
- Toujours utiliser le paramètre fields.
- Les images n'existent pas dans l'API : construire l'URL IIIF depuis image_id (base : config.iiif_url, taille recommandée 843 de large).
- Filtre is_public_domain actif par défaut (site public sur Vercel).
- Une image peut disparaître : prévoir un fallback (onError).
- Le champ description contient du HTML : l'afficher en texte brut, jamais en dangerouslySetInnerHTML.
- Footer : "Données : Art Institute of Chicago (CC0, description CC-BY)".

## Workflow
- Un milestone à la fois : EXECUTE → VERIFY (npm run build + tests) → FIX → UPDATE PROJECT_MAP.md → STOP, attendre "كمل".
- Fin de session : mettre à jour [SESSION HANDOFF] (dernier milestone, prochain, décisions, pièges API).
- Ne jamais prétendre avoir testé ce qui ne l'a pas été (rendu visuel, responsive, console navigateur).

## Environnement (Windows PowerShell)
- Pas de && entre les commandes.
- Commandes autorisées : npm/npx, git (add, commit, status, diff, log), lecture de fichiers.
- Interdit : rm -rf, git push, git reset --hard, toute commande hors de C:\projets\PFM-react.
- Fichiers à la racine dès M1 : vercel.json (rewrite vers /index.html), .gitignore avec node_modules, dist, .vercel, .env*.