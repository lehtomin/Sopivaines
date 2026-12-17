import { ALLERGENS, DIETS, type AllergenId, type DietId, type Profile } from './domain/catalog';
import { isProduct, type Product } from './domain/product';
import { THEMES, type Theme } from './theme';

const PROFILE_KEY = 'sopivaines.profile';
const HISTORY_KEY = 'sopivaines.history';
const THEME_KEY = 'sopivaines.theme';
const HISTORY_LIMIT = 50;

function read(key: string): unknown {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? null : JSON.parse(stored);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled (e.g. private browsing); the app still works for this session.
  }
}

export function loadProfile(): Profile {
  const stored = read(PROFILE_KEY) as { allergens?: unknown; diets?: unknown } | null;
  const chosen = (value: unknown) => (Array.isArray(value) ? value : []);
  return {
    allergens: ALLERGENS.map((a): AllergenId => a.id).filter((id) => chosen(stored?.allergens).includes(id)),
    diets: DIETS.map((d): DietId => d.id).filter((id) => chosen(stored?.diets).includes(id)),
  };
}

export function saveProfile(profile: Profile): void {
  write(PROFILE_KEY, profile);
}

export function loadHistory(): Product[] {
  const stored = read(HISTORY_KEY);
  return Array.isArray(stored) ? stored.filter(isProduct) : [];
}

/** Puts the product first in the history, replacing any earlier scan of the same barcode. */
export function withProduct(history: Product[], product: Product): Product[] {
  return [product, ...history.filter((item) => item.code !== product.code)].slice(0, HISTORY_LIMIT);
}

export function saveHistory(history: Product[]): void {
  write(HISTORY_KEY, history);
}

export function loadTheme(): Theme {
  const stored = read(THEME_KEY);
  return THEMES.find((theme) => theme.id === stored)?.id ?? 'system';
}

export function saveTheme(theme: Theme): void {
  write(THEME_KEY, theme);
}
