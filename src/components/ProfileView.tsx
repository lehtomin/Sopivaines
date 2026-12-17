import { ALLERGENS, DIETS, type Profile } from '../domain/catalog';
import { THEMES, type Theme } from '../theme';
import { AllergenEmblem, DietEmblem } from './Emblem';

function toggled<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((existing) => existing !== item) : [...items, item];
}

interface Props {
  profile: Profile;
  onChange: (profile: Profile) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export function ProfileView({ profile, onChange, theme, onThemeChange }: Props) {
  return (
    <div className="profile">
      <h2>Oma profiili</h2>
      <p className="muted">
        Valitse allergiasi ja ruokavaliosi. Skannattu tuote arvioidaan niiden perusteella. Valinnat tallentuvat vain
        tähän laitteeseen.
      </p>

      <fieldset>
        <legend>Vältettävät allergeenit</legend>
        {ALLERGENS.map((allergen) => (
          <label key={allergen.id} className="option">
            <input
              type="checkbox"
              checked={profile.allergens.includes(allergen.id)}
              onChange={() => onChange({ ...profile, allergens: toggled(profile.allergens, allergen.id) })}
            />
            <AllergenEmblem id={allergen.id} size={36} />
            <span>
              {allergen.name}
              {allergen.detail && <small>{allergen.detail}</small>}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Ruokavaliot</legend>
        {DIETS.map((diet) => (
          <label key={diet.id} className="option">
            <input
              type="checkbox"
              checked={profile.diets.includes(diet.id)}
              onChange={() => onChange({ ...profile, diets: toggled(profile.diets, diet.id) })}
            />
            <DietEmblem id={diet.id} size={36} />
            <span>{diet.name}</span>
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Teema</legend>
        {THEMES.map((option) => (
          <label key={option.id} className="option">
            <input type="radio" name="theme" checked={theme === option.id} onChange={() => onThemeChange(option.id)} />
            <span>{option.name}</span>
          </label>
        ))}
      </fieldset>

      <section className="about">
        <h3>Tietoja sovelluksesta</h3>
        <p>
          Tuotetiedot tulevat avoimesta{' '}
          <a href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer">
            Open Food Facts
          </a>{' '}
          ‑tietokannasta (
          <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">
            ODbL
          </a>
          ). Tiedot ovat käyttäjien ylläpitämiä ja voivat olla puutteellisia tai vanhentuneita.
        </p>
        <p>
          <strong>Sovellus ei korvaa pakkausmerkintöjä.</strong> Tarkista allergeenit aina pakkauksesta, etenkin jos
          allergiasi on vakava.
        </p>
        <p>Sovellus ei kerää tietoja sinusta. Profiili ja skannaushistoria ovat vain tässä laitteessa.</p>
      </section>
    </div>
  );
}
