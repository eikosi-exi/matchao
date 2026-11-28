import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Application de bureau : laisse la place aux boutons de fenêtre macOS.
if (location.protocol === 'app:') document.documentElement.classList.add('is-desktop');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service worker : uniquement pour la version web installable (PWA), pas dans les apps natives.
const isNativeShell = 'Capacitor' in window || location.protocol === 'app:';
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:' && !isNativeShell) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      /* hors ligne non disponible, l'app fonctionne quand même */
    });
  });
}
