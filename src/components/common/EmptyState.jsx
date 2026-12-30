// Message affiché quand il n'y a aucun résultat
function EmptyState({ message }) {
  return (
    <div className="state-message">
      <p>{message || 'Aucun résultat à afficher.'}</p>
    </div>
  );
}

export default EmptyState;
