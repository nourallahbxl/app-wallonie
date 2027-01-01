declare const __VERSION__: string;
/** Date de publication de la version ouverte. Vide en développement et dans le fichier unique. */
export const VERSION = typeof __VERSION__ === 'string' && !import.meta.env.DEV ? __VERSION__ : '';
const CLE = 'djosef-version-essayee';
const recharger = (v: string) => {
  try { if (sessionStorage.getItem(CLE) === v) return; sessionStorage.setItem(CLE, v); } catch { return; }   // un seul essai par version, jamais de boucle
  const u = new URL(location.href); u.searchParams.set('v', v.replace(/\D/g, '').slice(0, 14)); location.replace(u);
};
/** Vérifie au démarrage et à chaque retour dans l'app. « libre » évite de recharger pendant une saisie. */
export function surveiller(libre: () => boolean) {
  if (!VERSION) return () => {};
  const voir = async () => { if (document.hidden) return; try { const r = await fetch('./version.json', { cache: 'no-store' }); const { version } = await r.json(); if (typeof version === 'string' && version > VERSION && libre()) recharger(version); } catch { /* hors ligne */ } };
  // Un morceau de l'ancienne version a disparu du serveur : on repart sur la nouvelle.
  const casse = () => recharger('morceau' + VERSION);
  voir(); document.addEventListener('visibilitychange', voir); addEventListener('vite:preloadError', casse);
  return () => { document.removeEventListener('visibilitychange', voir); removeEventListener('vite:preloadError', casse); };
}
