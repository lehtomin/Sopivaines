import { useRegisterSW } from 'virtual:pwa-register/react';

/** Tells the user when a newer version of the app has been downloaded and lets them switch to it. */
export function UpdateNotice() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // An installed app is resumed rather than reloaded, so the browser would rarely look for a new version.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => {});
      });
    },
  });

  if (!needRefresh) return null;

  const update = () => {
    // On a first visit no service worker controls the page yet, so there is nothing to hand over:
    // the new version is already active and only a reload is needed.
    if (navigator.serviceWorker.controller) void updateServiceWorker();
    else window.location.reload();
  };

  return (
    <div className="notice update-notice" role="status">
      <span>Sovelluksesta on uusi versio.</span>
      <button type="button" className="button button-secondary button-small" onClick={update}>
        Päivitä
      </button>
    </div>
  );
}
