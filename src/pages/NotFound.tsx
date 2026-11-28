export function NotFoundPage() {
  return (
    <div className="page">
      <div className="empty">
        <h1>Page introuvable</h1>
        <p className="muted">Cette page n’existe pas ou plus.</p>
        <a className="btn btn-primary" href="#/">
          Retour à l’accueil
        </a>
      </div>
    </div>
  );
}
