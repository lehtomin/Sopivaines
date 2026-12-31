import type { Profile } from './domain/catalog';
import { parseProfiles } from './domain/profiles';
import { isProduct, type Product } from './domain/product';
import { THEMES, type Theme } from './theme';

/** The single unnamed profile of earlier versions; read once to carry it over. */
const LEGACY_PROFILE_KEY = 'sopivaines.profile';
const PROFILES_KEY = 'sopivaines.profiles';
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

export function loadProfiles(): Profile[] {
  return parseProfiles(read(PROFILES_KEY), read(LEGACY_PROFILE_KEY));
}

export function saveProfiles(profiles: Profile[]): void {
  write(PROFILES_KEY, profiles);
  try {
    localStorage.removeItem(LEGACY_PROFILE_KEY);
  } catch {
    // Same as in write(): storage may be unavailable.
  }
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
