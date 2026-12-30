import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { EXHIBITIONS_STORAGE_KEY, createExhibition, validateExhibitionForm } from '../utils/exhibitions.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// Formulaire de création d'une exposition (M7 simplifié : pas d'édition)
function ExhibitionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exhibitions, setExhibitions] = useLocalStorage(EXHIBITIONS_STORAGE_KEY, []);

  const [title, setTitle] = useState('');
  const [intro, setIntro] = useState('');
  const [errors, setErrors] = useState({});

  // Si la route /exhibitions/:id/edit est ouverte, on redirige vers le détail (pas d'édition)
  useEffect(() => {
    if (id) navigate(`/exhibitions/${id}`, { replace: true });
  }, [id, navigate]);

  // Soumission contrôlée + validation avant enregistrement dans localStorage
  function handleSubmit(event) {
    event.preventDefault();
    const result = validateExhibitionForm({ title, intro });
    setErrors(result.errors);
    if (!result.isValid) return;

    const newExhibition = createExhibition(title, intro);
    setExhibitions((current) => [...(Array.isArray(current) ? current : []), newExhibition]);
    navigate(`/exhibitions/${newExhibition.id}`);
  }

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

        <button type="submit" className="btn-accent">Créer l&apos;exposition</button>
      </form>
    </section>
  );
}

export default ExhibitionFormPage;
