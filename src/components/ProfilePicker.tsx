import type { Profile } from '../domain/catalog';
import { displayName } from '../domain/profiles';

interface Props {
  profiles: Profile[];
  onChange: (profiles: Profile[]) => void;
}

/** Chooses which profiles scanned products are checked for on this shopping trip. */
export function ProfilePicker({ profiles, onChange }: Props) {
  const toggle = (id: string) =>
    onChange(profiles.map((profile) => (profile.id === id ? { ...profile, included: !profile.included } : profile)));

  return (
    <fieldset className="picker">
      <legend>Kenelle tarkistetaan?</legend>
      <div className="picker-list">
        {profiles.map((profile) => (
          <label key={profile.id} className="picker-chip">
            <input type="checkbox" checked={profile.included} onChange={() => toggle(profile.id)} />
            {displayName(profile)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
