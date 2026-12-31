/** The 14 allergens that must be declared under EU Regulation 1169/2011, Annex II. */
export const ALLERGENS = [
  { id: 'gluten', tag: 'en:gluten', name: 'Gluteenia sisältävät viljat', detail: 'vehnä, ruis, ohra, kaura' },
  { id: 'crustaceans', tag: 'en:crustaceans', name: 'Äyriäiset', detail: 'katkarapu, rapu, hummeri' },
  { id: 'eggs', tag: 'en:eggs', name: 'Kananmuna', detail: '' },
  { id: 'fish', tag: 'en:fish', name: 'Kala', detail: '' },
  { id: 'peanuts', tag: 'en:peanuts', name: 'Maapähkinä', detail: '' },
  { id: 'soy', tag: 'en:soybeans', name: 'Soija', detail: '' },
  { id: 'milk', tag: 'en:milk', name: 'Maito', detail: 'myös laktoosi' },
  { id: 'nuts', tag: 'en:nuts', name: 'Pähkinät', detail: 'manteli, hasselpähkinä, saksanpähkinä, cashew, pistaasi' },
  { id: 'celery', tag: 'en:celery', name: 'Selleri', detail: '' },
  { id: 'mustard', tag: 'en:mustard', name: 'Sinappi', detail: '' },
  { id: 'sesame', tag: 'en:sesame-seeds', name: 'Seesami', detail: '' },
  { id: 'sulphites', tag: 'en:sulphur-dioxide-and-sulphites', name: 'Rikkidioksidi ja sulfiitit', detail: '' },
  { id: 'lupin', tag: 'en:lupin', name: 'Lupiini', detail: '' },
  { id: 'molluscs', tag: 'en:molluscs', name: 'Nilviäiset', detail: 'simpukka, etana, mustekala' },
] as const;

export type AllergenId = (typeof ALLERGENS)[number]['id'];

export const DIETS = [
  { id: 'vegan', name: 'Vegaaninen' },
  { id: 'vegetarian', name: 'Kasvis' },
  { id: 'glutenFree', name: 'Gluteeniton' },
  { id: 'lactoseFree', name: 'Laktoositon' },
  { id: 'milkFree', name: 'Maidoton' },
  { id: 'nutFree', name: 'Pähkinätön' },
  { id: 'eggFree', name: 'Kananmunaton' },
  { id: 'palmOilFree', name: 'Palmuöljytön' },
] as const;

export type DietId = (typeof DIETS)[number]['id'];

/** What a person avoids and which diets they follow. */
export interface Needs {
  allergens: AllergenId[];
  diets: DietId[];
}

export interface Profile extends Needs {
  id: string;
  name: string;
  /** Whether scanned products are checked for this person on the current shopping trip. */
  included: boolean;
}
