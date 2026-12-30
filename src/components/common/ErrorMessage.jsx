// Message d'erreur avec action "Réessayer"
function ErrorMessage({ message, onRetry }) {
  return (
    <div className="state-message error-message" role="alert">
      <p>{message || 'Une erreur est survenue lors du chargement.'}</p>
      {onRetry && (
        <button type="button" className="btn-accent" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
