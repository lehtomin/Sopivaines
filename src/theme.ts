export const THEMES = [
  { id: 'system', name: 'Puhelimen asetuksen mukaan' },
  { id: 'light', name: 'Vaalea' },
  { id: 'dark', name: 'Tumma' },
] as const;

export type Theme = (typeof THEMES)[number]['id'];

/**
 * Sets the page to the light or dark palette. With `system` it keeps following the device setting
 * until the returned cleanup function is called.
 */
export function applyTheme(theme: Theme): () => void {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const update = () => {
    const dark = theme === 'dark' || (theme === 'system' && systemDark.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  };

  update();
  if (theme !== 'system') return () => {};
  systemDark.addEventListener('change', update);
  return () => systemDark.removeEventListener('change', update);
}
