export interface Product {
  code: string;
  name: string;
  brands: string;
  quantity: string;
  imageUrl: string | null;
  thumbUrl: string | null;
  /** Empty when Open Food Facts has no ingredient list for the product. */
  ingredientsText: string;
  allergenTags: string[];
  traceTags: string[];
  labelTags: string[];
  analysisTags: string[];
  fetchedAt: number;
}

/** Fields requested from the Open Food Facts product API. */
export const PRODUCT_FIELDS = [
  'product_name_fi',
  'product_name',
  'brands',
  'quantity',
  'image_front_url',
  'image_front_small_url',
  'ingredients_text_fi',
  'ingredients_text',
  'allergens_tags',
  'traces_tags',
  'labels_tags',
  'ingredients_analysis_tags',
];

/** Returns the digits of an EAN/UPC barcode, or null if the input is not one. */
export function normalizeBarcode(input: string): string | null {
  const digits = input.replace(/[\s-]/g, '');
  return /^\d{8,14}$/.test(digits) ? digits : null;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function tags(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

export function parseProduct(code: string, raw: Record<string, unknown>, fetchedAt: number): Product {
  return {
    code,
    name: text(raw.product_name_fi) || text(raw.product_name),
    brands: text(raw.brands),
    quantity: text(raw.quantity),
    imageUrl: text(raw.image_front_url) || null,
    thumbUrl: text(raw.image_front_small_url) || null,
    ingredientsText: text(raw.ingredients_text_fi) || text(raw.ingredients_text),
    allergenTags: tags(raw.allergens_tags),
    traceTags: tags(raw.traces_tags),
    labelTags: tags(raw.labels_tags),
    analysisTags: tags(raw.ingredients_analysis_tags),
    fetchedAt,
  };
}

export function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  const isTags = (v: unknown) => Array.isArray(v) && v.every((item) => typeof item === 'string');
  const isUrl = (v: unknown) => v === null || typeof v === 'string';
  return (
    typeof p.code === 'string' &&
    typeof p.name === 'string' &&
    typeof p.brands === 'string' &&
    typeof p.quantity === 'string' &&
    typeof p.ingredientsText === 'string' &&
    typeof p.fetchedAt === 'number' &&
    isUrl(p.imageUrl) &&
    isUrl(p.thumbUrl) &&
    isTags(p.allergenTags) &&
    isTags(p.traceTags) &&
    isTags(p.labelTags) &&
    isTags(p.analysisTags)
  );
}
