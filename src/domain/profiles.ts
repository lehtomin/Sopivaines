import { ALLERGENS, DIETS, type AllergenId, type DietId, type Profile } from './catalog';

export const MAX_PROFILES = 10;
export const MAX_NAME_LENGTH = 30;

const ALLERGEN_IDS = ALLERGENS.map((allergen): AllergenId => allergen.id);
const DIET_IDS = DIETS.map((diet): DietId => diet.id);

export function displayName(profile: Profile): string {
  return profile.name.trim() || 'Nimetön profiili';
}

function chosen<T extends string>(all: readonly T[], value: unknown): T[] {
  return Array.isArray(value) ? all.filter((id) => value.includes(id)) : [];
}

function freeId(profiles: Profile[]): string {
  let number = profiles.length + 1;
  while (profiles.some((profile) => profile.id === String(number))) number++;
  return String(number);
}

/** With a single profile there is nobody to choose between, so it is always included. */
export function normalise(profiles: Profile[]): Profile[] {
  return profiles.length === 1 ? profiles.map((profile) => ({ ...profile, included: true })) : profiles;
}

export function createProfile(profiles: Profile[]): Profile {
  return { id: freeId(profiles), name: `Profiili ${profiles.length + 1}`, included: true, allergens: [], diets: [] };
}

/**
 * Reads the stored profiles. `legacy` is the single unnamed profile saved by earlier versions of the app;
 * it becomes the first profile. Always returns at least one profile.
 */
export function parseProfiles(stored: unknown, legacy: unknown): Profile[] {
  const source = Array.isArray(stored) && stored.length > 0 ? stored : [legacy];
  const profiles: Profile[] = [];
  for (const item of source.slice(0, MAX_PROFILES)) {
    const raw = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
    const idTaken = profiles.some((profile) => profile.id === raw.id);
    const fallbackName = profiles.length === 0 ? 'Minä' : `Profiili ${profiles.length + 1}`;
    profiles.push({
      id: typeof raw.id === 'string' && raw.id !== '' && !idTaken ? raw.id : freeId(profiles),
      name: typeof raw.name === 'string' ? raw.name.slice(0, MAX_NAME_LENGTH) : fallbackName,
      included: raw.included !== false,
      allergens: chosen(ALLERGEN_IDS, raw.allergens),
      diets: chosen(DIET_IDS, raw.diets),
    });
  }
  return normalise(profiles);
}
