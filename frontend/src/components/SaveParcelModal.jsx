import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { isValidBarcode, normalizeBarcode } from '../lib/tracking';

export default function SaveParcelModal({
  open,
  onClose,
  onSave,
  initialBarcode = '',
  initialNickname = '',
  saving = false,
}) {
  const [barcode, setBarcode] = useState(initialBarcode);
  const [nickname, setNickname] = useState(initialNickname);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setBarcode(initialBarcode);
      setNickname(initialNickname);
      setError('');
    }
  }, [open, initialBarcode, initialNickname]);

  if (!open) return null;

  function handleSubmit(event) {
    event.preventDefault();
    const normalized = normalizeBarcode(barcode);
    if (!isValidBarcode(normalized)) {
      setError('Enter a valid barcode with 1 to 13 letters or digits.');
      return;
    }
    onSave({
      barcode: normalized,
      nickname: nickname.trim() || normalized,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={saving ? undefined : onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Save Parcel</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="cursor-pointer p-1 text-slate-400 hover:text-slate-700 disabled:opacity-50 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
              Tracking Number
            </label>
            <input
              value={barcode}
              onChange={(event) => setBarcode(event.target.value.toUpperCase())}
              maxLength={13}
              disabled={saving}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 focus:border-red-600 focus:ring-2 focus:ring-red-600/30 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              placeholder="BG024866201LK"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
              Nickname
            </label>
            <input
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              disabled={saving}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-600 focus:ring-2 focus:ring-red-600/30 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              placeholder="My parcel"
            />
          </div>

          {error ? <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p> : null}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
