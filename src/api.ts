import { PRODUCT_FIELDS, parseProduct, type Product } from './domain/product';

const API = 'https://world.openfoodfacts.org/api/v2/product';

export function productPageUrl(code: string): string {
  return `https://world.openfoodfacts.org/product/${code}`;
}

/** Resolves to null when Open Food Facts does not know the barcode; rejects on network or server errors. */
export async function fetchProduct(code: string, signal: AbortSignal): Promise<Product | null> {
  const response = await fetch(`${API}/${code}.json?fields=${PRODUCT_FIELDS.join(',')}`, { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Open Food Facts responded with ${response.status}`);

  const body: unknown = await response.json();
  if (typeof body !== 'object' || body === null) throw new Error('Unexpected response from Open Food Facts');
  const { status, product } = body as { status?: unknown; product?: unknown };
  if (status !== 1 || typeof product !== 'object' || product === null) return null;
  return parseProduct(code, product as Record<string, unknown>, Date.now());
}
