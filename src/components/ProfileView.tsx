import { useState } from 'react';
import { ALLERGENS, DIETS, type Profile } from '../domain/catalog';
import { MAX_NAME_LENGTH, MAX_PROFILES, createProfile, displayName } from '../domain/profiles';
import { THEMES, type Theme } from '../theme';
import { AllergenEmblem, DietEmblem } from './Emblem';

function toggled<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((existing) => existing !== item) : [...items, item];
}

function summary(profile: Profile): string {
  const avoided = ALLERGENS.filter((allergen) => profile.allergens.includes(allergen.id)).map((a) => a.name.toLowerCase());
  const diets = DIETS.filter((diet) => profile.diets.includes(diet.id)).map((d) => d.name.toLowerCase());
  const parts = [];
  if (avoided.length > 0) parts.push(`Välttää: ${avoided.join(', ')}`);
  if (diets.length > 0) parts.push(`Ruokavalio: ${diets.join(', ')}`);
  return parts.join(' · ') || 'Ei vielä valintoja';
}

interface EditorProps {
  profile: Profile;
  canDelete: boolean;
  onChange: (profile: Profile) => void;
  onDelete: () => void;
  onClose: () => void;
}

function ProfileEditor({ profile, canDelete, onChange, onDelete, onClose }: EditorProps) {
  return (
    <div className="profile">
      <button type="button" className="button button-secondary" onClick={onClose}>
        Takaisin profiileihin
      </button>
      <h2>{displayName(profile)}</h2>
      <p className="muted">
        Valitse, mitä tämä henkilö välttää ja mitä ruokavalioita hän noudattaa. Muutokset tallentuvat heti.
      </p>

      <div className="field">
        <label htmlFor="profile-name">Nimi</label>
        <input
          id="profile-name"
          autoComplete="off"
          maxLength={MAX_NAME_LENGTH}
          value={profile.name}
          onChange={(event) => onChange({ ...profile, name: event.target.value })}
        />
      </div>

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

      <button type="button" className="button button-primary" onClick={onClose}>
        Valmis
      </button>
      {canDelete && (
        <button
          type="button"
          className="button button-danger"
          onClick={() => {
            if (window.confirm(`Poistetaanko profiili ”${displayName(profile)}”?`)) onDelete();
          }}
        >
          Poista profiili
        </button>
      )}
    </div>
  );
}

interface Props {
  profiles: Profile[];
  onChange: (profiles: Profile[]) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export function ProfileView({ profiles, onChange, theme, onThemeChange }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = profiles.find((profile) => profile.id === editingId);
  const several = profiles.length > 1;

  const update = (changed: Profile) => onChange(profiles.map((profile) => (profile.id === changed.id ? changed : profile)));

  if (editing) {
    return (
      <ProfileEditor
        profile={editing}
        canDelete={several}
        onChange={update}
        onDelete={() => onChange(profiles.filter((profile) => profile.id !== editing.id))}
        onClose={() => setEditingId(null)}
      />
    );
  }

  const add = () => {
    const added = createProfile(profiles);
    onChange([...profiles, added]);
    setEditingId(added.id);
  };

  return (
    <div className="profile">
      <h2>Profiilit</h2>
      <p className="muted">
        Tee oma profiili jokaiselle, jonka allergiat tai ruokavalio pitää huomioida. Skannattu tuote arvioidaan
        profiilien perusteella. Tiedot tallentuvat vain tähän laitteeseen.
      </p>

      <fieldset>
        <legend>{several ? 'Kenelle tuotteet tarkistetaan?' : 'Profiili'}</legend>
        <ul className="profile-list">
          {profiles.map((profile) => (
            <li key={profile.id}>
              {several ? (
                <label className="option">
                  <input
                    type="checkbox"
                    checked={profile.included}
                    onChange={() => update({ ...profile, included: !profile.included })}
                  />
                  <span>
                    {displayName(profile)}
                    <small>{summary(profile)}</small>
                  </span>
                </label>
              ) : (
                <span className="profile-single">
                  {displayName(profile)}
                  <small>{summary(profile)}</small>
                </span>
              )}
              <button
                type="button"
                className="button button-secondary button-small"
                aria-label={`Muokkaa profiilia ${displayName(profile)}`}
                onClick={() => setEditingId(profile.id)}
              >
                Muokkaa
              </button>
            </li>
          ))}
        </ul>
        {profiles.length < MAX_PROFILES ? (
          <button type="button" className="button button-secondary" onClick={add}>
            Lisää profiili
          </button>
        ) : (
          <p className="muted">Profiileja voi olla enintään {MAX_PROFILES}.</p>
        )}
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
          allergia on vakava.
        </p>
        <p>Sovellus ei kerää tietoja sinusta. Profiilit ja skannaushistoria ovat vain tässä laitteessa.</p>
      </section>
    </div>
  );
}
