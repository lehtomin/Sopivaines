import type { Profile } from '../domain/catalog';
import { evaluateProfile, type Verdict } from '../domain/evaluate';
import type { Product } from '../domain/product';

const VERDICT_LABEL: Record<Verdict['level'], { label: string; icon: string; tone: string }> = {
  suitable: { label: 'Sopii', icon: '✓', tone: 'ok' },
  check: { label: 'Tarkista', icon: '!', tone: 'warn' },
  unsuitable: { label: 'Ei sovi', icon: '✕', tone: 'bad' },
};

interface Props {
  history: Product[];
  profile: Profile;
  onOpen: (product: Product) => void;
  onClear: () => void;
}

export function HistoryView({ history, profile, onOpen, onClear }: Props) {
  if (history.length === 0) {
    return (
      <div className="history">
        <h2>Historia</h2>
        <p className="muted">Skannaamasi tuotteet tallentuvat tähän, ja voit katsoa niitä myös ilman verkkoyhteyttä.</p>
      </div>
    );
  }

  return (
    <div className="history">
      <h2>Historia</h2>
      <ul className="history-list">
        {history.map((product) => {
          const verdict = evaluateProfile(product, profile);
          const meta = verdict && VERDICT_LABEL[verdict.level];
          return (
            <li key={product.code}>
              <button type="button" onClick={() => onOpen(product)}>
                {product.thumbUrl ? <img src={product.thumbUrl} alt="" loading="lazy" /> : <span className="thumb-empty" />}
                <span className="history-text">
                  <span>{product.name || 'Nimetön tuote'}</span>
                  <small>
                    {[product.brands, new Date(product.fetchedAt).toLocaleDateString('fi-FI')].filter(Boolean).join(' · ')}
                  </small>
                </span>
                {meta && (
                  <span className={`badge tone-${meta.tone}`}>
                    <span aria-hidden="true">{meta.icon}</span> {meta.label}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className="button button-secondary"
        onClick={() => {
          if (window.confirm('Tyhjennetäänkö koko skannaushistoria?')) onClear();
        }}
      >
        Tyhjennä historia
      </button>
    </div>
  );
}
