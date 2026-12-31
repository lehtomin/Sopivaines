import { ALLERGENS, DIETS, type AllergenId, type DietId, type Needs, type Profile } from './catalog';
import type { Product } from './product';

/**
 * `notListed` means the product has an ingredient list and the allergen is not in it.
 * Without an ingredient list the status is `unknown`, never `notListed`.
 */
export type AllergenStatus = 'contains' | 'traces' | 'notListed' | 'unknown';

export type DietStatus = 'suitable' | 'caution' | 'unsuitable' | 'unknown';

export interface DietResult {
  status: DietStatus;
  reason: string;
}

export interface VerdictIssue {
  level: 'unsuitable' | 'check';
  text: string;
}

export interface Verdict {
  level: 'suitable' | 'check' | 'unsuitable';
  issues: VerdictIssue[];
}

const TAG_OF = Object.fromEntries(ALLERGENS.map((a) => [a.id, a.tag])) as Record<AllergenId, string>;
const NAME_OF = Object.fromEntries(ALLERGENS.map((a) => [a.id, a.name.toLowerCase()])) as Record<AllergenId, string>;
const EU_TAGS: ReadonlySet<string> = new Set(ALLERGENS.map((a) => a.tag));

const MISSING: DietResult = { status: 'unknown', reason: 'Ainesosatiedot puuttuvat' };

export function hasIngredients(product: Product): boolean {
  return product.ingredientsText !== '';
}

export function allergenStatus(product: Product, id: AllergenId): AllergenStatus {
  const tag = TAG_OF[id];
  if (product.allergenTags.includes(tag)) return 'contains';
  if (product.traceTags.includes(tag)) return 'traces';
  return hasIngredients(product) ? 'notListed' : 'unknown';
}

/** Readable names of declared allergens that are not among the 14 EU allergens. */
export function otherAllergens(tags: string[]): string[] {
  return tags.filter((tag) => !EU_TAGS.has(tag)).map((tag) => tag.replace(/^[a-z]{2}:/, '').replaceAll('-', ' '));
}

function names(ids: AllergenId[]): string {
  return ids.map((id) => NAME_OF[id]).join(', ');
}

function withStatus(product: Product, ids: AllergenId[], status: AllergenStatus): AllergenId[] {
  return ids.filter((id) => allergenStatus(product, id) === status);
}

/** Diets defined by the absence of allergens. `labels` must all be present to count as a free-from claim. */
function freeFrom(product: Product, ids: AllergenId[], labels: string[], labelName: string): DietResult {
  const contained = withStatus(product, ids, 'contains');
  const traces = withStatus(product, ids, 'traces');
  const labelled = labels.every((label) => product.labelTags.includes(label));

  if (contained.length > 0) {
    return labelled
      ? { status: 'unknown', reason: `Ristiriitaiset tiedot: merkintä ”${labelName}”, mutta sisältää: ${names(contained)}` }
      : { status: 'unsuitable', reason: `Sisältää: ${names(contained)}` };
  }
  if (traces.length > 0) return { status: 'caution', reason: `Saattaa sisältää: ${names(traces)}` };
  if (labelled) return { status: 'suitable', reason: `Merkintä: ${labelName}` };
  if (hasIngredients(product)) return { status: 'suitable', reason: 'Ei mainittu ainesosissa' };
  return MISSING;
}

function plantBased(product: Product, kind: 'vegan' | 'vegetarian'): DietResult {
  const seafood: AllergenId[] = ['fish', 'crustaceans', 'molluscs'];
  const forbidden: AllergenId[] = kind === 'vegan' ? ['milk', 'eggs', ...seafood] : seafood;
  const contained = withStatus(product, forbidden, 'contains');
  if (contained.length > 0) return { status: 'unsuitable', reason: `Sisältää: ${names(contained)}` };

  if (product.analysisTags.includes(`en:non-${kind}`)) {
    const reason = kind === 'vegan' ? 'Sisältää eläinperäisiä ainesosia' : 'Sisältää lihaa tai muita eläinperäisiä ainesosia';
    return { status: 'unsuitable', reason };
  }

  // Anything vegan is also vegetarian.
  const accepted = kind === 'vegan' ? ['en:vegan'] : ['en:vegetarian', 'en:vegan'];
  if (accepted.some((tag) => product.labelTags.includes(tag))) {
    return { status: 'suitable', reason: `Merkintä: ${kind === 'vegan' ? 'vegaaninen' : 'kasvisruoka'}` };
  }
  if (accepted.some((tag) => product.analysisTags.includes(tag))) {
    return { status: 'suitable', reason: 'Ainesosissa ei eläinperäisiä aineita' };
  }
  if (product.analysisTags.includes(`en:maybe-${kind}`)) {
    return { status: 'unknown', reason: 'Jokin ainesosa voi olla eläinperäinen' };
  }
  return hasIngredients(product) ? { status: 'unknown', reason: 'Ainesosia ei voitu tunnistaa varmasti' } : MISSING;
}

function lactoseFree(product: Product): DietResult {
  if (product.labelTags.includes('en:no-lactose')) return { status: 'suitable', reason: 'Merkintä: laktoositon' };
  if (allergenStatus(product, 'milk') === 'contains') {
    return { status: 'unknown', reason: 'Sisältää maitoa, eikä laktoosittomuudesta ole merkintää' };
  }
  return hasIngredients(product) ? { status: 'suitable', reason: 'Ei maitoa ainesosissa' } : MISSING;
}

function palmOilFree(product: Product): DietResult {
  if (product.analysisTags.includes('en:palm-oil')) return { status: 'unsuitable', reason: 'Sisältää palmuöljyä' };
  if (product.analysisTags.includes('en:may-contain-palm-oil')) {
    return { status: 'caution', reason: 'Saattaa sisältää palmuöljyä' };
  }
  if (product.labelTags.includes('en:no-palm-oil')) return { status: 'suitable', reason: 'Merkintä: palmuöljytön' };
  if (product.analysisTags.includes('en:palm-oil-free')) {
    return { status: 'suitable', reason: 'Ei palmuöljyä ainesosissa' };
  }
  return hasIngredients(product) ? { status: 'unknown', reason: 'Ainesosia ei voitu tunnistaa varmasti' } : MISSING;
}

export function evaluateDiet(product: Product, diet: DietId): DietResult {
  switch (diet) {
    case 'vegan':
      return plantBased(product, 'vegan');
    case 'vegetarian':
      return plantBased(product, 'vegetarian');
    case 'glutenFree':
      return freeFrom(product, ['gluten'], ['en:no-gluten'], 'gluteeniton');
    case 'lactoseFree':
      return lactoseFree(product);
    case 'milkFree':
      return freeFrom(product, ['milk'], ['en:no-milk'], 'maidoton');
    case 'nutFree':
      return freeFrom(product, ['nuts', 'peanuts'], ['en:no-nuts', 'en:no-peanuts'], 'pähkinätön');
    case 'eggFree':
      return freeFrom(product, ['eggs'], ['en:no-eggs'], 'kananmunaton');
    case 'palmOilFree':
      return palmOilFree(product);
  }
}

/** How the product fits a person's allergies and diets, or null if they have none selected. */
export function evaluateProfile(product: Product, profile: Needs): Verdict | null {
  if (profile.allergens.length === 0 && profile.diets.length === 0) return null;

  const issues: VerdictIssue[] = [];

  const contained = withStatus(product, profile.allergens, 'contains');
  const traces = withStatus(product, profile.allergens, 'traces');
  const unknown = withStatus(product, profile.allergens, 'unknown');
  if (contained.length > 0) issues.push({ level: 'unsuitable', text: `Sisältää: ${names(contained)}` });
  if (traces.length > 0) issues.push({ level: 'check', text: `Saattaa sisältää: ${names(traces)}` });
  if (unknown.length > 0) issues.push({ level: 'check', text: `Ei tietoa: ${names(unknown)}` });

  for (const { id, name } of DIETS) {
    if (!profile.diets.includes(id)) continue;
    const { status, reason } = evaluateDiet(product, id);
    if (status === 'suitable') continue;
    const text = `${name} – ${reason.charAt(0).toLowerCase()}${reason.slice(1)}`;
    issues.push({ level: status === 'unsuitable' ? 'unsuitable' : 'check', text });
  }

  const level = issues.some((issue) => issue.level === 'unsuitable') ? 'unsuitable' : issues.length > 0 ? 'check' : 'suitable';
  return { level, issues };
}

export interface ProfileVerdict {
  profile: Profile;
  verdict: Verdict;
}

/** Verdicts for the profiles that are included in the check and have something selected. */
export function evaluateProfiles(product: Product, profiles: Profile[]): ProfileVerdict[] {
  const verdicts: ProfileVerdict[] = [];
  for (const profile of profiles) {
    const verdict = profile.included ? evaluateProfile(product, profile) : null;
    if (verdict) verdicts.push({ profile, verdict });
  }
  return verdicts;
}

/** The most serious level among the verdicts: the product suits everyone only if it suits each person. */
export function overallLevel(verdicts: ProfileVerdict[]): Verdict['level'] | null {
  if (verdicts.length === 0) return null;
  if (verdicts.some(({ verdict }) => verdict.level === 'unsuitable')) return 'unsuitable';
  return verdicts.some(({ verdict }) => verdict.level === 'check') ? 'check' : 'suitable';
}
