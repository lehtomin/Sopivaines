import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { fetchProduct, productPageUrl } from './api';
import { HistoryView } from './components/HistoryView';
import { Leaf, Logo } from './components/Logo';
import { ProductView } from './components/ProductView';
import { ProfilePicker } from './components/ProfilePicker';
import { ProfileView } from './components/ProfileView';
import { Scanner } from './components/Scanner';
import { UpdateNotice } from './components/UpdateNotice';
import type { Profile } from './domain/catalog';
import { normalise } from './domain/profiles';
import { normalizeBarcode, type Product } from './domain/product';
import { loadHistory, loadProfiles, loadTheme, saveHistory, saveProfiles, saveTheme, withProduct } from './storage';
import { applyTheme } from './theme';

const REQUEST_TIMEOUT_MS = 15_000;

type Tab = 'scan' | 'history' | 'profile';

type Lookup =
  | { state: 'idle' }
  | { state: 'loading'; code: string }
  | { state: 'found'; product: Product; stale: boolean }
  | { state: 'notFound'; code: string }
  | { state: 'error'; code: string };

const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: 'scan', label: 'Skannaa', icon: <path d="M4 6v12M8 6v12M11 6v12M15 6v12M18 6v12M20 6v12" /> },
  { id: 'history', label: 'Historia', icon: <path d="M12 7v5l3 2M21 12a9 9 0 1 1-3-6.7M21 4v4h-4" /> },
  { id: 'profile', label: 'Profiilit', icon: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20a8 8 0 0 1 16 0" /> },
];

function ManualEntry({ onSubmit }: { onSubmit: (code: string) => void }) {
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const code = normalizeBarcode(value);
    setInvalid(code === null);
    if (code) onSubmit(code);
  };

  return (
    <form className="manual" onSubmit={submit} noValidate>
      <label htmlFor="barcode">Tai syötä viivakoodin numerot</label>
      <div className="manual-row">
        <input
          id="barcode"
          inputMode="numeric"
          autoComplete="off"
          placeholder="esim. 6408430000135"
          value={value}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'barcode-error' : undefined}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit" className="button button-secondary">
          Hae
        </button>
      </div>
      {invalid && (
        <p id="barcode-error" className="field-error" role="alert">
          Viivakoodissa on 8–14 numeroa.
        </p>
      )}
    </form>
  );
}

export function App() {
  const [tab, setTab] = useState<Tab>('scan');
  const [profiles, setProfiles] = useState(loadProfiles);
  const [history, setHistory] = useState(loadHistory);
  const [theme, setTheme] = useState(loadTheme);
  const [lookup, setLookup] = useState<Lookup>({ state: 'idle' });
  const [scanning, setScanning] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => saveProfiles(profiles), [profiles]);
  useEffect(() => saveHistory(history), [history]);
  useEffect(() => saveTheme(theme), [theme]);
  // Before the first paint, so the app never flashes in the wrong theme.
  useLayoutEffect(() => applyTheme(theme), [theme]);

  const changeProfiles = (next: Profile[]) => setProfiles(normalise(next));

  const reset = (startScanning: boolean) => {
    request.current?.abort();
    request.current = null;
    setLookup({ state: 'idle' });
    setScanning(startScanning);
  };

  const lookUp = async (code: string) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    setScanning(false);
    setTab('scan');
    setLookup({ state: 'loading', code });
    try {
      const product = await fetchProduct(code, controller.signal);
      if (request.current !== controller) return;
      if (product) {
        setHistory((previous) => withProduct(previous, product));
        setLookup({ state: 'found', product, stale: false });
      } else {
        setLookup({ state: 'notFound', code });
      }
    } catch {
      // A newer lookup or a cancel replaced this one; a timeout or network failure did not.
      if (request.current !== controller) return;
      const saved = history.find((item) => item.code === code);
      setLookup(saved ? { state: 'found', product: saved, stale: true } : { state: 'error', code });
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const openSaved = (product: Product) => {
    reset(false);
    setLookup({ state: 'found', product, stale: false });
    setTab('scan');
  };

  const scanTab = () => {
    switch (lookup.state) {
      case 'idle':
        return (
          <div className="scan-home">
            {scanning ? (
              <Scanner onDetected={lookUp} onClose={() => setScanning(false)} />
            ) : (
              <>
                <h2>Skannaa tuote</h2>
                <p className="muted">
                  Skannaa elintarvikkeen viivakoodi, niin näet sen allergeenit ja sopivuuden eri ruokavalioihin.
                </p>
                <button type="button" className="button button-primary button-large" onClick={() => setScanning(true)}>
                  Skannaa viivakoodi
                </button>
              </>
            )}
            {profiles.length > 1 && <ProfilePicker profiles={profiles} onChange={changeProfiles} />}
            <ManualEntry onSubmit={lookUp} />
          </div>
        );
      case 'loading':
        return (
          <div className="state" role="status">
            <div className="spinner" aria-hidden="true" />
            <p>Haetaan tuotetta {lookup.code}…</p>
            <button type="button" className="button button-secondary" onClick={() => reset(false)}>
              Peruuta
            </button>
          </div>
        );
      case 'found':
        return (
          <>
            <button type="button" className="button button-primary" onClick={() => reset(true)}>
              Skannaa uusi tuote
            </button>
            <ProductView
              product={lookup.product}
              profiles={profiles}
              stale={lookup.stale}
              onRefresh={() => lookUp(lookup.product.code)}
              onEditProfile={() => setTab('profile')}
            />
          </>
        );
      case 'notFound':
        return (
          <div className="state">
            <h2>Tuotetta ei löytynyt</h2>
            <p>
              Viivakoodia {lookup.code} ei ole Open Food Facts ‑tietokannassa. Tarkista tiedot pakkauksesta. Voit myös{' '}
              <a href={productPageUrl(lookup.code)} target="_blank" rel="noreferrer">
                lisätä tuotteen tietokantaan
              </a>
              .
            </p>
            <button type="button" className="button button-primary" onClick={() => reset(true)}>
              Skannaa uusi tuote
            </button>
          </div>
        );
      case 'error':
        return (
          <div className="state">
            <h2>Haku epäonnistui</h2>
            <p>Tuotetietoja ei saatu haettua. Tarkista verkkoyhteys ja yritä uudelleen.</p>
            <button type="button" className="button button-primary" onClick={() => lookUp(lookup.code)}>
              Yritä uudelleen
            </button>
            <button type="button" className="button button-secondary" onClick={() => reset(false)}>
              Takaisin
            </button>
          </div>
        );
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <Leaf className="app-header-leaf" />
        <div className="app-header-brand">
          <Logo size={52} />
          <div>
            <h1>Sopivaines</h1>
            <p>Sopiiko tämä minulle?</p>
          </div>
        </div>
      </header>

      <main>
        <UpdateNotice />
        {tab === 'scan' && scanTab()}
        {tab === 'history' && <HistoryView history={history} profiles={profiles} onOpen={openSaved} onClear={() => setHistory([])} />}
        {tab === 'profile' && <ProfileView profiles={profiles} onChange={changeProfiles} theme={theme} onThemeChange={setTheme} />}
      </main>

      <nav className="tabs" aria-label="Päävalikko">
        {TABS.map(({ id, label, icon }) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {icon}
            </svg>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
