import { useEffect, useState } from 'react';
import Footer from './components/Footer';
import Header from './components/Header';
import ParcelsView from './components/ParcelsView';
import SaveParcelModal from './components/SaveParcelModal';
import SettingsModal from './components/SettingsModal';
import Toast from './components/Toast';
import TrackView from './components/TrackView';
import { trackParcel } from './lib/api';
import {
  loadParcels,
  loadTheme,
  removeParcel,
  replaceParcels,
  saveTheme,
  upsertParcel,
} from './lib/storage';
import { buildParcelState, normalizeBarcode } from './lib/tracking';

export default function App() {
  const [view, setView] = useState('track');
  const [theme, setTheme] = useState(() => loadTheme());
  const [parcels, setParcels] = useState(() => loadParcels());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [saveModal, setSaveModal] = useState({ open: false, barcode: '', nickname: '', events: null });
  const [trackSeed, setTrackSeed] = useState('');
  const [toasts, setToasts] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  function pushToast(message, type = 'info') {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3500);
  }

  function handleThemeChange(next) {
    setTheme(next);
  }

  function openSaveModal({ barcode = '', nickname = '', events = null } = {}) {
    setSaveModal({ open: true, barcode, nickname, events });
  }

  async function handleSaveParcel({ barcode, nickname, events }) {
    const normalized = normalizeBarcode(barcode);
    setSaving(true);

    try {
      let nextEvents = Array.isArray(events) ? events : saveModal.events;
      if (!Array.isArray(nextEvents)) {
        const { body } = await trackParcel(normalized);
        if (body.success && Array.isArray(body.events)) {
          nextEvents = body.events;
        } else {
          nextEvents = [];
        }
      }

      const state = buildParcelState(nextEvents);
      const next = upsertParcel({
        barcode: normalized,
        nickname: nickname.trim() || normalized,
        savedAt: new Date().toISOString(),
        ...state,
      });
      setParcels(next);
      setSaveModal({ open: false, barcode: '', nickname: '', events: null });
      pushToast(
        state.status.label === 'No updates'
          ? `${normalized} saved. Status will update on refresh.`
          : `${normalized} saved as ${state.status.label}.`,
        'success'
      );
    } catch {
      const state = buildParcelState([]);
      const next = upsertParcel({
        barcode: normalized,
        nickname: nickname.trim() || normalized,
        savedAt: new Date().toISOString(),
        ...state,
      });
      setParcels(next);
      setSaveModal({ open: false, barcode: '', nickname: '', events: null });
      pushToast(`${normalized} saved. Could not fetch live status yet.`, 'info');
    } finally {
      setSaving(false);
    }
  }

  function handleRemoveParcel(barcode) {
    const next = removeParcel(barcode);
    setParcels(next);
    pushToast(`${barcode} removed.`, 'info');
  }

  function handleParcelsUpdated(nextParcels) {
    const next = replaceParcels(nextParcels);
    setParcels(next);
  }

  function handleTrackFromParcels(barcode) {
    setTrackSeed(barcode);
    setView('track');
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <img
        src="/post_logo.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed right-0 bottom-0 z-0 h-[min(85vw,720px)] w-auto translate-x-[26%] translate-y-[28%] select-none opacity-[0.03]"
      />

      <Header
        view={view}
        onViewChange={setView}
        savedCount={parcels.length}
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 lg:px-6">
        {view === 'track' ? (
          <TrackView
            key={trackSeed || 'track-home'}
            parcels={parcels}
            initialBarcode={trackSeed}
            onSaveParcel={openSaveModal}
            onToast={pushToast}
          />
        ) : (
          <ParcelsView
            parcels={parcels}
            onAdd={() => openSaveModal()}
            onEdit={(parcel) => openSaveModal(parcel)}
            onRemove={handleRemoveParcel}
            onTrack={handleTrackFromParcels}
            onParcelsUpdated={handleParcelsUpdated}
            onToast={pushToast}
          />
        )}
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onThemeChange={handleThemeChange}
        savedCount={parcels.length}
        onOpenParcels={() => setView('parcels')}
      />

      <SaveParcelModal
        open={saveModal.open}
        initialBarcode={saveModal.barcode}
        initialNickname={saveModal.nickname}
        saving={saving}
        onClose={() => setSaveModal({ open: false, barcode: '', nickname: '', events: null })}
        onSave={handleSaveParcel}
      />

      <Toast
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
      />
    </div>
  );
}
