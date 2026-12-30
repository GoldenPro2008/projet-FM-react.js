import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ALLOWED_COVER_TYPES,
  EXHIBITIONS_STORAGE_KEY,
  MAX_COVER_FILE_SIZE,
  STORAGE_QUOTA_MESSAGE,
  createExhibition,
  saveExhibitions,
  validateExhibitionForm,
} from '../utils/exhibitions.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// Lit le fichier avec FileReader, le réduit à 800 px de large max via <canvas>
// et renvoie une data URL JPEG (qualité 0.7) pour l'enregistrer dans coverImage.
function compressCoverImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('file-read-error'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('image-load-error'));
      image.onload = () => {
        if (!image.width || !image.height) {
          reject(new Error('empty-image'));
          return;
        }

        // Largeur maximale 800 px sans agrandir une image déjà plus petite
        const width = Math.min(image.width, 800);
        const height = Math.round((image.height * width) / image.width);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('canvas-context-error'));
          return;
        }

        // Fond blanc pour éviter le noir sur les PNG/WebP transparents en JPEG
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

// Formulaire de création d'une exposition (M7 simplifié : pas d'édition)
function ExhibitionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exhibitions, setExhibitions] = useLocalStorage(EXHIBITIONS_STORAGE_KEY, []);

  const [title, setTitle] = useState('');
  const [intro, setIntro] = useState('');
  const [errors, setErrors] = useState({});

  // Couverture optionnelle : un lien (coverUrl) OU un fichier (coverFile compressé en coverDataUrl)
  const [coverUrl, setCoverUrl] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [coverDataUrl, setCoverDataUrl] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);
  const [isPreparingCover, setIsPreparingCover] = useState(false);
  const [storageError, setStorageError] = useState('');

  // Si la route /exhibitions/:id/edit est ouverte, on redirige vers le détail (pas d'édition)
  useEffect(() => {
    if (id) navigate(`/exhibitions/${id}`, { replace: true });
  }, [id, navigate]);

  // Option A : saisie d'un lien -> on efface le fichier éventuellement choisi (un seul choix)
  function handleCoverUrlChange(event) {
    const value = event.target.value;
    setCoverUrl(value);
    if (coverFile || value) {
      setCoverFile(null);
      setCoverDataUrl('');
      setFileInputKey((key) => key + 1);
    }
    setStorageError('');
  }

  // Option B : choix d'un fichier -> on efface le lien et on compresse l'image en data URL
  async function handleCoverFileChange(event) {
    const file = event.target.files[0];
    if (!file) return;

    setStorageError('');
    setCoverUrl('');

    // Contrôle immédiat du format et du poids avant compression (3 Mo max)
    if (!ALLOWED_COVER_TYPES.includes(file.type) || file.size > MAX_COVER_FILE_SIZE) {
      setCoverFile(null);
      setCoverDataUrl('');
      setFileInputKey((key) => key + 1);
      setErrors((current) => ({
        ...current,
        coverFile: !ALLOWED_COVER_TYPES.includes(file.type)
          ? 'Le fichier doit être une image aux formats JPEG, PNG ou WebP.'
          : "L'image ne doit pas dépasser 3 Mo (3 MB) avant compression.",
      }));
      return;
    }

    setCoverFile(file);
    setIsPreparingCover(true);
    try {
      const dataUrl = await compressCoverImage(file);
      setCoverDataUrl(dataUrl);
      setErrors((current) => ({ ...current, coverFile: undefined }));
    } catch {
      setCoverFile(null);
      setCoverDataUrl('');
      setFileInputKey((key) => key + 1);
      setErrors((current) => ({
        ...current,
        coverFile: 'Impossible de lire ou de compresser cette image. Essayez un autre fichier.',
      }));
    } finally {
      setIsPreparingCover(false);
    }
  }

  // Bouton pour revenir à « sans couverture »
  function handleRemoveCover() {
    setCoverUrl('');
    setCoverFile(null);
    setCoverDataUrl('');
    setFileInputKey((key) => key + 1);
    setErrors((current) => ({ ...current, coverUrl: undefined, coverFile: undefined }));
    setStorageError('');
  }

  // Soumission contrôlée + validation avant enregistrement dans localStorage
  function handleSubmit(event) {
    event.preventDefault();
    setStorageError('');
    if (isPreparingCover) return;

    const result = validateExhibitionForm({ title, intro, coverUrl, coverFile });
    setErrors(result.errors);
    if (!result.isValid) return;

    const finalCoverImage = coverFile ? coverDataUrl : coverUrl.trim();
    if (coverFile && !finalCoverImage) {
      setErrors((current) => ({
        ...current,
        coverFile: "L'image est encore en cours de préparation, veuillez réessayer.",
      }));
      return;
    }

    const newExhibition = createExhibition(title, intro, finalCoverImage);
    const updatedExhibitions = [...(Array.isArray(exhibitions) ? exhibitions : []), newExhibition];

    // Écriture localStorage protégée (try/catch dans saveExhibitions) : message clair si quota plein
    if (!saveExhibitions(updatedExhibitions)) {
      setStorageError(STORAGE_QUOTA_MESSAGE);
      return;
    }

    setExhibitions(updatedExhibitions);
    navigate(`/exhibitions/${newExhibition.id}`);
  }

  const cleanCoverUrl = coverUrl.trim();
  const isHttpCoverUrl =
    cleanCoverUrl.startsWith('https://') || cleanCoverUrl.startsWith('http://');
  const previewSrc = coverFile ? coverDataUrl : isHttpCoverUrl ? cleanCoverUrl : '';

  return (
    <section>
      <p>
        <Link to="/exhibitions">&larr; Retour aux expositions</Link>
      </p>
      <h1 className="page-title">Créer une exposition</h1>
      <p className="page-subtitle">
        Donnez un titre et un texte de présentation à votre exposition.
      </p>

      <form className="content-card exhibition-form" onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="expo-title" className="form-label">Titre de l&apos;exposition</label>
          <input
            id="expo-title"
            type="text"
            className={`form-control ${errors.title ? 'is-invalid' : ''}`}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={100}
            placeholder="Ex. Trésors textiles d'Orient"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expo-title-error' : undefined}
          />
          {errors.title && <p id="expo-title-error" className="form-error">{errors.title}</p>}
        </div>

        <div className="mb-3">
          <label htmlFor="expo-intro" className="form-label">Texte de présentation</label>
          <textarea
            id="expo-intro"
            rows={5}
            className={`form-control ${errors.intro ? 'is-invalid' : ''}`}
            value={intro}
            onChange={(event) => setIntro(event.target.value)}
            maxLength={550}
            placeholder="Présentez le thème et les œuvres de votre exposition..."
            aria-invalid={Boolean(errors.intro)}
            aria-describedby={errors.intro ? 'expo-intro-error' : undefined}
          />
          {errors.intro && <p id="expo-intro-error" className="form-error">{errors.intro}</p>}
        </div>

        <div className="mb-3">
          <p className="form-label mb-1">Image de couverture (optionnelle)</p>
          <p className="filter-note">
            Une seule option au choix : un lien ou un fichier (JPEG, PNG ou WebP, 3 Mo maximum).
            Laissez vide pour créer l&apos;exposition sans couverture.
          </p>

          <label htmlFor="expo-cover-url" className="form-label">Lien de l&apos;image</label>
          <input
            id="expo-cover-url"
            type="url"
            className={`form-control ${errors.coverUrl ? 'is-invalid' : ''}`}
            value={coverUrl}
            onChange={handleCoverUrlChange}
            placeholder="https://exemple.com/image.jpg"
            aria-invalid={Boolean(errors.coverUrl)}
            aria-describedby={errors.coverUrl ? 'expo-cover-url-error' : undefined}
          />
          {errors.coverUrl && (
            <p id="expo-cover-url-error" className="form-error">{errors.coverUrl}</p>
          )}

          <label htmlFor="expo-cover-file" className="form-label mt-3">Ou importer un fichier image</label>
          <input
            key={fileInputKey}
            id="expo-cover-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={`form-control ${errors.coverFile ? 'is-invalid' : ''}`}
            onChange={handleCoverFileChange}
            aria-invalid={Boolean(errors.coverFile)}
            aria-describedby={errors.coverFile ? 'expo-cover-file-error' : undefined}
          />
          {errors.coverFile && (
            <p id="expo-cover-file-error" className="form-error">{errors.coverFile}</p>
          )}

          {isPreparingCover && (
            <p className="filter-note mt-2 mb-0">Préparation de l&apos;image en cours...</p>
          )}

          {previewSrc && !isPreparingCover && (
            <div className="mt-2">
              <p className="filter-note mb-1">Aperçu de la couverture :</p>
              <img
                key={previewSrc}
                src={previewSrc}
                alt="Aperçu de la couverture de l'exposition"
                className="exhibition-cover-preview"
                referrerPolicy="no-referrer"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}

          {(coverUrl || coverFile) && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm mt-2"
              onClick={handleRemoveCover}
            >
              Retirer l&apos;image de couverture
            </button>
          )}
        </div>

        {storageError && <p className="form-error" role="alert">{storageError}</p>}

        <button type="submit" className="btn-accent" disabled={isPreparingCover}>
          Créer l&apos;exposition
        </button>
      </form>
    </section>
  );
}

export default ExhibitionFormPage;
