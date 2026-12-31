import type { Profile } from '../domain/catalog';
import { evaluateProfiles, overallLevel } from '../domain/evaluate';
import type { Product } from '../domain/product';
import { VerdictBadge } from './Badge';

interface Props {
  history: Product[];
  profiles: Profile[];
  onOpen: (product: Product) => void;
  onClear: () => void;
}

export function HistoryView({ history, profiles, onOpen, onClear }: Props) {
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
          // With several profiles the badge shows the most serious result among them.
          const level = overallLevel(evaluateProfiles(product, profiles));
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
                {level && <VerdictBadge level={level} />}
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
