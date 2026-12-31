import type { AllergenStatus, DietStatus, Verdict } from '../domain/evaluate';

type Tone = 'ok' | 'warn' | 'bad' | 'unknown';

interface Meta {
  label: string;
  icon: string;
  tone: Tone;
}

const DIET_META: Record<DietStatus, Meta> = {
  suitable: { label: 'Sopii', icon: '✓', tone: 'ok' },
  caution: { label: 'Varauksin', icon: '!', tone: 'warn' },
  unsuitable: { label: 'Ei sovi', icon: '✕', tone: 'bad' },
  unknown: { label: 'Ei tietoa', icon: '?', tone: 'unknown' },
};

const ALLERGEN_META: Record<AllergenStatus, Meta> = {
  contains: { label: 'Sisältää', icon: '✕', tone: 'bad' },
  traces: { label: 'Saattaa sisältää', icon: '!', tone: 'warn' },
  notListed: { label: 'Ei mainittu', icon: '✓', tone: 'ok' },
  unknown: { label: 'Ei tietoa', icon: '?', tone: 'unknown' },
};

const VERDICT_META: Record<Verdict['level'], Meta> = {
  suitable: { label: 'Sopii', icon: '✓', tone: 'ok' },
  check: { label: 'Tarkista', icon: '!', tone: 'warn' },
  unsuitable: { label: 'Ei sovi', icon: '✕', tone: 'bad' },
};

function Badge({ label, icon, tone }: Meta) {
  return (
    <span className={`badge tone-${tone}`}>
      <span aria-hidden="true">{icon}</span> {label}
    </span>
  );
}

export function DietBadge({ status }: { status: DietStatus }) {
  return <Badge {...DIET_META[status]} />;
}

export function AllergenBadge({ status }: { status: AllergenStatus }) {
  return <Badge {...ALLERGEN_META[status]} />;
}

export function VerdictBadge({ level }: { level: Verdict['level'] }) {
  return <Badge {...VERDICT_META[level]} />;
}
