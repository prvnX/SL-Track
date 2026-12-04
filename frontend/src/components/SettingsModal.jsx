import { Moon, SlidersHorizontal, Sun, X } from 'lucide-react';

export default function SettingsModal({
  open,
  onClose,
  theme,
  onThemeChange,
  savedCount,
  onOpenParcels,
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6 dark:border-slate-700 dark:bg-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <h2
              id="settings-modal-title"
              className="text-base font-bold text-slate-900 sm:text-lg dark:text-white"
            >
              Preferences
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-5 text-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Appearance</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Switch between light and dark mode.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onThemeChange('light')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => onThemeChange('dark')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  theme === 'dark'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Delivery Notifications</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Will be released soon.
              </p>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              Coming soon
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Browser Push Notifications</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Will be released soon.
              </p>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              Coming soon
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Saved Parcels</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {savedCount} parcel{savedCount === 1 ? '' : 's'} saved in this browser
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onOpenParcels();
                onClose();
              }}
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-300"
            >
              Manage My Parcels
            </button>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-red-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
