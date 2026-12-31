import { useId } from 'react';

const LEAF = 'M30 62C24 28 50 8 90 8 94 42 68 64 30 62Z';
/** Puts the leaf on the logo's 96-unit grid, its left edge flush with the stem. */
const LEAF_PLACEMENT = 'translate(1.9 -3.1) scale(0.87)';
const CHECK = 'm41.8 38.9 9.8 6.2 25.8-24.3';
/** One bar of the barcode grows into the stem that carries the leaf. */
const STEM = 'M27.2 42.3h5v48.9a.8.8 0 0 1-.8.8h-3.4a.8.8 0 0 1-.8-.8z';
/** [x, width] of the other barcode bars. */
const BARS = [
  [15.2, 4.4],
  [21.8, 2.2],
  [35, 6.4],
  [44, 2.2],
  [49.3, 4.4],
  [56.5, 2.6],
  [61.7, 2.8],
  [67.2, 5],
  [75, 2.4],
] as const;

interface LogoProps {
  size: number;
  className?: string;
}

/** The app's mark: a leaf with a check mark growing from a barcode. Decorative; drawn in the current text colour. */
export function Logo({ size, className }: LogoProps) {
  const maskId = `logo-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 96 96" fill="currentColor" aria-hidden="true">
      {/* The check mark is a hole in the leaf, so the logo works on any background. */}
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="96" height="96">
        <rect width="96" height="96" fill="#fff" />
        <path
          d={CHECK}
          transform={LEAF_PLACEMENT}
          fill="none"
          stroke="#000"
          strokeWidth="6.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path d={LEAF} transform={LEAF_PLACEMENT} />
      </g>
      <path d={STEM} />
      {BARS.map(([x, width]) => (
        <rect key={x} x={x} y="62" width={width} height="30" rx="0.8" />
      ))}
    </svg>
  );
}

/** The plain leaf shape, used as background decoration. */
export function Leaf({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="20 4 76 62" fill="currentColor" aria-hidden="true">
      <path d={LEAF} />
    </svg>
  );
}
