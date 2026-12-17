import { describe, expect, it } from 'vitest';
import { allergenStatus, evaluateDiet, evaluateProfile, otherAllergens } from './evaluate';
import { normalizeBarcode, parseProduct, type Product } from './product';

function product(overrides: Partial<Product> = {}): Product {
  return {
    code: '6400000000000',
    name: 'Testituote',
    brands: '',
    quantity: '',
    imageUrl: null,
    thumbUrl: null,
    ingredientsText: 'vesi, sokeri',
    allergenTags: [],
    traceTags: [],
    labelTags: [],
    analysisTags: [],
    fetchedAt: 0,
    ...overrides,
  };
}

describe('allergenStatus', () => {
  it('separates declared allergens from traces', () => {
    const p = product({ allergenTags: ['en:milk'], traceTags: ['en:nuts'] });
    expect(allergenStatus(p, 'milk')).toBe('contains');
    expect(allergenStatus(p, 'nuts')).toBe('traces');
    expect(allergenStatus(p, 'eggs')).toBe('notListed');
  });

  it('is unknown, not absent, when the ingredient list is missing', () => {
    expect(allergenStatus(product({ ingredientsText: '' }), 'milk')).toBe('unknown');
  });
});

describe('evaluateDiet', () => {
  it('never reports a diet as suitable without ingredient data or a label', () => {
    const p = product({ ingredientsText: '' });
    for (const diet of ['vegan', 'vegetarian', 'glutenFree', 'lactoseFree', 'milkFree', 'nutFree', 'eggFree', 'palmOilFree'] as const) {
      expect(evaluateDiet(p, diet).status, diet).toBe('unknown');
    }
  });

  it('treats a declared allergen as unsuitable and traces as caution', () => {
    expect(evaluateDiet(product({ allergenTags: ['en:gluten'] }), 'glutenFree').status).toBe('unsuitable');
    expect(evaluateDiet(product({ traceTags: ['en:gluten'] }), 'glutenFree').status).toBe('caution');
    expect(evaluateDiet(product(), 'glutenFree').status).toBe('suitable');
  });

  it('does not trust a free-from label that contradicts the declared allergens', () => {
    const p = product({ allergenTags: ['en:gluten'], labelTags: ['en:no-gluten'] });
    expect(evaluateDiet(p, 'glutenFree').status).toBe('unknown');
  });

  it('accepts a free-from label even when the ingredient list is missing', () => {
    const p = product({ ingredientsText: '', labelTags: ['en:no-gluten'] });
    expect(evaluateDiet(p, 'glutenFree').status).toBe('suitable');
  });

  it('counts both tree nuts and peanuts against the nut-free diet', () => {
    expect(evaluateDiet(product({ allergenTags: ['en:peanuts'] }), 'nutFree').status).toBe('unsuitable');
    expect(evaluateDiet(product({ allergenTags: ['en:nuts'] }), 'nutFree').status).toBe('unsuitable');
    const onlyNutLabel = product({ ingredientsText: '', labelTags: ['en:no-nuts'] });
    expect(evaluateDiet(onlyNutLabel, 'nutFree').status).toBe('unknown');
  });

  it('requires a lactose-free label when the product contains milk', () => {
    const milk = product({ allergenTags: ['en:milk'] });
    expect(evaluateDiet(milk, 'lactoseFree').status).toBe('unknown');
    expect(evaluateDiet(milk, 'milkFree').status).toBe('unsuitable');

    const lactoseFreeMilk = product({ allergenTags: ['en:milk'], labelTags: ['en:no-lactose'] });
    expect(evaluateDiet(lactoseFreeMilk, 'lactoseFree').status).toBe('suitable');
    expect(evaluateDiet(lactoseFreeMilk, 'milkFree').status).toBe('unsuitable');

    expect(evaluateDiet(product({ traceTags: ['en:milk'] }), 'lactoseFree').status).toBe('suitable');
  });

  it('judges vegan and vegetarian from allergens, labels and ingredient analysis', () => {
    const cheese = product({ allergenTags: ['en:milk'], analysisTags: ['en:non-vegan', 'en:vegetarian'] });
    expect(evaluateDiet(cheese, 'vegan').status).toBe('unsuitable');
    expect(evaluateDiet(cheese, 'vegetarian').status).toBe('suitable');

    const mislabelled = product({ allergenTags: ['en:eggs'], labelTags: ['en:vegan'] });
    expect(evaluateDiet(mislabelled, 'vegan').status).toBe('unsuitable');

    const veganByAnalysis = product({ analysisTags: ['en:vegan', 'en:vegetarian'] });
    expect(evaluateDiet(veganByAnalysis, 'vegan').status).toBe('suitable');
    expect(evaluateDiet(product({ labelTags: ['en:vegan'] }), 'vegetarian').status).toBe('suitable');

    const unsure = product({ analysisTags: ['en:maybe-vegan', 'en:maybe-vegetarian'] });
    expect(evaluateDiet(unsure, 'vegan').status).toBe('unknown');
    expect(evaluateDiet(product({ allergenTags: ['en:fish'] }), 'vegetarian').status).toBe('unsuitable');
  });

  it('judges palm oil from the ingredient analysis', () => {
    expect(evaluateDiet(product({ analysisTags: ['en:palm-oil'] }), 'palmOilFree').status).toBe('unsuitable');
    expect(evaluateDiet(product({ analysisTags: ['en:may-contain-palm-oil'] }), 'palmOilFree').status).toBe('caution');
    expect(evaluateDiet(product({ analysisTags: ['en:palm-oil-free'] }), 'palmOilFree').status).toBe('suitable');
    expect(evaluateDiet(product({ analysisTags: ['en:palm-oil-content-unknown'] }), 'palmOilFree').status).toBe('unknown');
  });
});

describe('evaluateProfile', () => {
  it('returns null for an empty profile', () => {
    expect(evaluateProfile(product(), { allergens: [], diets: [] })).toBeNull();
  });

  it('is unsuitable when the product contains one of the user allergens', () => {
    const verdict = evaluateProfile(product({ allergenTags: ['en:milk'], traceTags: ['en:nuts'] }), {
      allergens: ['milk', 'nuts'],
      diets: [],
    });
    expect(verdict?.level).toBe('unsuitable');
    expect(verdict?.issues.map((issue) => issue.text)).toEqual(['Sisältää: maito', 'Saattaa sisältää: pähkinät']);
  });

  it('asks to check the package for traces and for missing data', () => {
    const profile = { allergens: ['nuts' as const], diets: ['glutenFree' as const] };
    expect(evaluateProfile(product({ traceTags: ['en:nuts'] }), profile)?.level).toBe('check');
    expect(evaluateProfile(product({ ingredientsText: '' }), profile)?.level).toBe('check');
    expect(evaluateProfile(product(), profile)).toEqual({ level: 'suitable', issues: [] });
  });
});

describe('Open Food Facts data', () => {
  it('prefers Finnish texts and tolerates missing fields', () => {
    const parsed = parseProduct(
      '123',
      { product_name: 'Oat drink', product_name_fi: ' Kaurajuoma ', ingredients_text: 'water, oats', allergens_tags: ['en:gluten', 7] },
      42,
    );
    expect(parsed).toMatchObject({ name: 'Kaurajuoma', ingredientsText: 'water, oats', allergenTags: ['en:gluten'], imageUrl: null, traceTags: [] });
  });

  it('lists declared allergens outside the EU list by name', () => {
    expect(otherAllergens(['en:milk', 'en:kiwi', 'fi:punainen-kaviaari'])).toEqual(['kiwi', 'punainen kaviaari']);
  });

  it('accepts only EAN/UPC barcodes', () => {
    expect(normalizeBarcode(' 6408 4300 00135 ')).toBe('6408430000135');
    expect(normalizeBarcode('12345')).toBeNull();
    expect(normalizeBarcode('64084300abc35')).toBeNull();
  });
});
