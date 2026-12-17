import { Bean, Egg, Fish, Flower2, Milk, Nut, Shell, Shrimp, Wheat, Wine, createLucideIcon, type LucideIcon } from 'lucide-react';
import type { AllergenId } from '../domain/catalog';

// Lucide has no icon for these four, so they are drawn here on the same 24 px grid and stroke style.

const PEANUT_TILT = 'rotate(40 12 12)';
const Peanut = createLucideIcon('Peanut', [
  [
    'path',
    {
      d: 'M12 2.5c2.5 0 4.5 2 4.5 4.5 0 2-1.7 3-1.7 4.8 0 1.6 2.2 2.4 2.2 5 0 2.7-2.2 4.7-5 4.7s-5-2-5-4.7c0-2.6 2.2-3.4 2.2-5 0-1.8-1.7-2.8-1.7-4.8 0-2.5 2-4.5 4.5-4.5Z',
      transform: PEANUT_TILT,
      key: 'shell',
    },
  ],
  ['path', { d: 'M10.5 6.5h.01', transform: PEANUT_TILT, key: 'dot1' }],
  ['path', { d: 'M13.5 8.5h.01', transform: PEANUT_TILT, key: 'dot2' }],
  ['path', { d: 'M10.5 17.5h.01', transform: PEANUT_TILT, key: 'dot3' }],
  ['path', { d: 'M13.5 15.5h.01', transform: PEANUT_TILT, key: 'dot4' }],
]);

const Celery = createLucideIcon('Celery', [
  ['path', { d: 'M12 21.5V10', key: 'stalk-centre' }],
  ['path', { d: 'M10 21.5c0-5.5-1.5-8-3-10', key: 'stalk-left' }],
  ['path', { d: 'M14 21.5c0-5.5 1.5-8 3-10', key: 'stalk-right' }],
  ['path', { d: 'M9 21.5h6', key: 'base' }],
  ['path', { d: 'M12 10c-2.2-1.6-2.2-5 0-7.5 2.2 2.5 2.2 5.9 0 7.5Z', key: 'leaf-centre' }],
  ['path', { d: 'M7 11.5c-2.6-.2-4.3-2.6-4-5.5 2.8.3 4.6 2.8 4 5.5Z', key: 'leaf-left' }],
  ['path', { d: 'M17 11.5c2.6-.2 4.3-2.6 4-5.5-2.8.3-4.6 2.8-4 5.5Z', key: 'leaf-right' }],
]);

const Mustard = createLucideIcon('Mustard', [
  ['path', { d: 'm11 6 1-4 1 4', key: 'nozzle' }],
  ['path', { d: 'M9 6h6v3H9z', key: 'cap' }],
  ['path', { d: 'M8 9h8l1.2 3v8a2 2 0 0 1-2 2H8.8a2 2 0 0 1-2-2v-8z', key: 'bottle' }],
  ['path', { d: 'M9.5 16h5', key: 'label' }],
]);

const Sesame = createLucideIcon('Sesame', [
  ['ellipse', { cx: 7.5, cy: 8.5, rx: 2.4, ry: 3.8, transform: 'rotate(-35 7.5 8.5)', key: 'seed1' }],
  ['ellipse', { cx: 16.5, cy: 7.5, rx: 2.4, ry: 3.8, transform: 'rotate(30 16.5 7.5)', key: 'seed2' }],
  ['ellipse', { cx: 12.5, cy: 17, rx: 2.4, ry: 3.8, transform: 'rotate(-75 12.5 17)', key: 'seed3' }],
]);

const ICONS: Record<AllergenId, LucideIcon> = {
  gluten: Wheat,
  crustaceans: Shrimp,
  eggs: Egg,
  fish: Fish,
  peanuts: Peanut,
  soy: Bean,
  milk: Milk,
  nuts: Nut,
  celery: Celery,
  mustard: Mustard,
  sesame: Sesame,
  sulphites: Wine,
  lupin: Flower2,
  molluscs: Shell,
};

/** Decorative: always shown next to the allergen's name. */
export function AllergenIcon({ id, size = 18 }: { id: AllergenId; size?: number }) {
  const Icon = ICONS[id];
  return <Icon className="allergen-icon" size={size} aria-hidden="true" />;
}
