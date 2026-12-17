import { productPageUrl } from '../api';
import { ALLERGENS, DIETS, type Profile } from '../domain/catalog';
import {
  allergenStatus,
  evaluateDiet,
  evaluateProfile,
  hasIngredients,
  otherAllergens,
  type AllergenStatus,
  type DietStatus,
  type Verdict,
} from '../domain/evaluate';
import type { Product } from '../domain/product';
import { AllergenBadge, DietBadge } from './Badge';
import { AllergenEmblem, DietEmblem } from './Emblem';

// Emblems repeat the status colour so the list can be scanned at a glance; the badge still states it in words.
const ALLERGEN_INK: Record<AllergenStatus, string> = {
  contains: 'ink-bad',
  traces: 'ink-warn',
  notListed: 'ink-muted',
  unknown: 'ink-muted',
};

const DIET_INK: Record<DietStatus, string> = {
  suitable: 'ink-ok',
  caution: 'ink-warn',
  unsuitable: 'ink-bad',
  unknown: 'ink-muted',
};

const VERDICT_TEXT: Record<Verdict['level'], { title: string; icon: string; tone: string }> = {
  suitable: { title: 'Sopii profiiliisi', icon: '✓', tone: 'ok' },
  check: { title: 'Tarkista pakkaus', icon: '!', tone: 'warn' },
  unsuitable: { title: 'Ei sovi sinulle', icon: '✕', tone: 'bad' },
};

function VerdictBanner({ verdict }: { verdict: Verdict }) {
  const { title, icon, tone } = VERDICT_TEXT[verdict.level];
  return (
    <section className={`verdict tone-${tone}`} aria-label="Sopivuus omaan profiiliin">
      <h3>
        <span aria-hidden="true">{icon}</span> {title}
      </h3>
      {verdict.issues.length > 0 ? (
        <ul>
          {verdict.issues.map((issue) => (
            <li key={issue.text}>{issue.text}</li>
          ))}
        </ul>
      ) : (
        <p>Tuotetiedoista ei löytynyt profiiliisi sopimatonta.</p>
      )}
    </section>
  );
}

/** Open Food Facts marks allergens in ingredient lists as _allergen_. */
function Ingredients({ text }: { text: string }) {
  return (
    <p className="ingredients">
      {text.split(/_([^_]+)_/).map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part))}
    </p>
  );
}

interface Props {
  product: Product;
  profile: Profile;
  /** True when the product could not be refreshed and a saved copy is shown. */
  stale: boolean;
  onRefresh: () => void;
  onEditProfile: () => void;
}

export function ProductView({ product, profile, stale, onRefresh, onEditProfile }: Props) {
  const verdict = evaluateProfile(product, profile);
  const statuses = ALLERGENS.map((allergen) => ({ ...allergen, status: allergenStatus(product, allergen.id) }));
  const contains = statuses.filter((a) => a.status === 'contains');
  const traces = statuses.filter((a) => a.status === 'traces');
  const others = [...new Set([...otherAllergens(product.allergenTags), ...otherAllergens(product.traceTags)])];
  const ingredientsKnown = hasIngredients(product);
  const fetched = new Date(product.fetchedAt).toLocaleDateString('fi-FI');

  return (
    <article className="product">
      <header className="product-header">
        {product.imageUrl && <img src={product.imageUrl} alt="" />}
        <div>
          <h2>{product.name || 'Nimetön tuote'}</h2>
          <p className="muted">{[product.brands, product.quantity].filter(Boolean).join(' · ')}</p>
          <p className="muted">Viivakoodi {product.code}</p>
        </div>
      </header>

      {stale && (
        <p className="notice notice-warn" role="status">
          Tietoja ei saatu päivitettyä. Näytetään {fetched} tallennetut tiedot.
        </p>
      )}

      {verdict ? (
        <VerdictBanner verdict={verdict} />
      ) : (
        <p className="notice">
          Lisää omat allergiasi ja ruokavaliosi, niin näet heti sopiiko tuote sinulle.{' '}
          <button type="button" className="link" onClick={onEditProfile}>
            Avaa profiili
          </button>
        </p>
      )}

      {!ingredientsKnown && (
        <p className="notice notice-warn" role="status">
          Tuotteen ainesosaluettelo puuttuu Open Food Factsista, joten allergeeneja ja ruokavalioita ei voida arvioida
          luotettavasti. Tarkista tiedot pakkauksesta.
        </p>
      )}

      <section>
        <h3>Allergeenit</h3>
        <dl className="allergen-summary">
          <dt>Sisältää</dt>
          <dd>
            {contains.length > 0 ? (
              <ul className="chips">
                {contains.map((allergen) => (
                  <li key={allergen.id} className="chip chip-emblem tone-bad">
                    <AllergenEmblem id={allergen.id} size={28} />
                    {allergen.name}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="muted">{ingredientsKnown ? 'Ei ilmoitettuja allergeeneja' : 'Ei tietoa'}</span>
            )}
          </dd>
          <dt>Saattaa sisältää</dt>
          <dd>
            {traces.length > 0 ? (
              <ul className="chips">
                {traces.map((allergen) => (
                  <li key={allergen.id} className="chip chip-emblem tone-warn">
                    <AllergenEmblem id={allergen.id} size={28} />
                    {allergen.name}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="muted">{ingredientsKnown ? 'Ei ilmoitettuja jäämiä' : 'Ei tietoa'}</span>
            )}
          </dd>
          {others.length > 0 && (
            <>
              <dt>Muut ilmoitetut</dt>
              <dd>
                <ul className="chips">
                  {others.map((name) => (
                    <li key={name} className="chip tone-unknown">
                      {name}
                    </li>
                  ))}
                </ul>
              </dd>
            </>
          )}
        </dl>
        <details>
          <summary>Kaikki 14 ilmoitettavaa allergeenia</summary>
          <ul className="rows">
            {statuses.map((allergen) => (
              <li key={allergen.id}>
                <span className="with-icon">
                  <AllergenEmblem id={allergen.id} className={ALLERGEN_INK[allergen.status]} />
                  {allergen.name}
                </span>
                <AllergenBadge status={allergen.status} />
              </li>
            ))}
          </ul>
        </details>
      </section>

      <section>
        <h3>Ruokavaliot</h3>
        <ul className="rows">
          {DIETS.map((diet) => {
            const { status, reason } = evaluateDiet(product, diet.id);
            return (
              <li key={diet.id}>
                <span className="with-icon">
                  <DietEmblem id={diet.id} className={DIET_INK[status]} />
                  <span>
                    {diet.name}
                    <small>{reason}</small>
                  </span>
                </span>
                <DietBadge status={status} />
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3>Ainesosat</h3>
        {ingredientsKnown ? <Ingredients text={product.ingredientsText} /> : <p className="muted">Ei tietoa</p>}
      </section>

      <footer className="product-footer">
        <p>
          Tiedot:{' '}
          <a href={productPageUrl(product.code)} target="_blank" rel="noreferrer">
            Open Food Facts
          </a>
          , haettu {fetched}. Tiedot ovat käyttäjien ylläpitämiä ja voivat olla puutteellisia tai vanhentuneita.
          Tarkista allergeenit aina pakkauksesta.
        </p>
        <button type="button" className="button button-secondary" onClick={onRefresh}>
          Päivitä tiedot
        </button>
      </footer>
    </article>
  );
}
