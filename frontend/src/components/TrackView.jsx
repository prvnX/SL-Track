import { useEffect, useState } from 'react';
import { MapPinned, PackageSearch, Search, X } from 'lucide-react';
import { trackParcel } from '../lib/api';
import { addRecentSearch, loadRecentSearches } from '../lib/storage';
import { isValidBarcode, normalizeBarcode } from '../lib/tracking';
import TrackingResults from './TrackingResults';

export default function TrackView({
  parcels,
  onSaveParcel,
  onToast,
  initialBarcode = '',
}) {
  const [barcode, setBarcode] = useState(initialBarcode);
  const [recent, setRecent] = useState(() => loadRecentSearches());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const savedMatch = result
    ? parcels.find((item) => item.barcode.toUpperCase() === result.barcode.toUpperCase())
    : null;

  async function runTrack(rawValue) {
    const normalized = normalizeBarcode(rawValue);
    if (!isValidBarcode(normalized)) {
      setError({
        title: 'Invalid barcode',
        message: 'Enter a tracking number with 1 to 13 letters or digits.',
      });
      setResult(null);
      return;
    }

    setBarcode(normalized);
    setLoading(true);
    setError(null);

    try {
      const { status, body } = await trackParcel(normalized);
      if (body.success && Array.isArray(body.events)) {
        setResult({ barcode: body.barcode || normalized, events: body.events });
        setRecent(addRecentSearch(normalized));
      } else {
        setResult(null);
        setError({
          title: status === 404 ? 'No tracking information' : 'Tracking failed',
          message: body.message || 'Could not load tracking details.',
        });
      }
    } catch {
      setResult(null);
      setError({
        title: 'Network error',
        message: 'Could not reach the tracking API. Check that the backend is running.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialBarcode) {
      runTrack(initialBarcode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBarcode]);

  function handleSubmit(event) {
    event.preventDefault();
    runTrack(barcode);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            Track Your Sri Lanka Post Parcel
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-slate-600 sm:text-sm dark:text-slate-400">
            Enter your registered mail, Speed Post, or parcel barcode to view live delivery status,
            timeline history, and view the current location of your parcel.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <PackageSearch className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={barcode}
              onChange={(event) => setBarcode(event.target.value.toUpperCase())}
              maxLength={13}
              placeholder="e.g. BG024866201LK"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pr-10 pl-11 font-mono text-sm text-slate-900 uppercase placeholder:text-slate-400 focus:border-red-600 focus:ring-2 focus:ring-red-600/25 focus:outline-none sm:text-base dark:border-slate-700 dark:bg-slate-800/90 dark:text-white"
            />
            {barcode ? (
              <button
                type="button"
                onClick={() => setBarcode('')}
                aria-label="Clear barcode"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={loading || !barcode.trim()}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-700 px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? 'Tracking…' : 'Track Parcel'}
          </button>
        </form>

        {recent.length ? (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="mr-1 font-semibold text-slate-500 dark:text-slate-400">Recent:</span>
            {recent.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => runTrack(item)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-100"
        >
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold">{error.title}</h3>
            <p className="mt-0.5 text-xs opacity-90 sm:text-sm">{error.message}</p>
          </div>
          <button type="button" onClick={() => setError(null)} className="cursor-pointer rounded-lg p-1 opacity-70 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="animate-pulse space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="h-6 w-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-24 w-full rounded-xl bg-slate-100 dark:bg-slate-800/70" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
            ))}
          </div>
        </div>
      ) : null}

      {!loading && !result && !error ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-12 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400">
            <MapPinned className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            Ready to Locate Your Shipment
          </h2>
          <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Enter your registered mail, Speed Post, or parcel barcode to view live delivery status,
            timeline history, and view the current location of your parcel.
          </p>
        </div>
      ) : null}

      {!loading && result ? (
        <TrackingResults
          barcode={result.barcode}
          events={result.events}
          nickname={savedMatch?.nickname || ''}
          isSaved={Boolean(savedMatch)}
          onSave={() =>
            onSaveParcel({
              barcode: result.barcode,
              nickname: savedMatch?.nickname || '',
              events: result.events,
            })
          }
          onToast={onToast}
        />
      ) : null}
    </div>
  );
}
