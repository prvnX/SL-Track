import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  HelpCircle,
  Package,
  PackageCheck,
  PackagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Truck,
} from 'lucide-react';
import { trackParcel } from '../lib/api';
import { buildParcelState, formatDisplayDateTime } from '../lib/tracking';

const ICON_MAP = {
  CheckCircle2,
  Truck,
  Building2,
  Send,
  PackageCheck,
  Package,
  HelpCircle,
};

export default function ParcelsView({
  parcels,
  onAdd,
  onEdit,
  onRemove,
  onTrack,
  onParcelsUpdated,
  onToast,
}) {
  const [refreshing, setRefreshing] = useState(false);

  const enriched = useMemo(
    () =>
      parcels.map((parcel) => {
        const status = parcel.status || {
          label: 'Not refreshed yet',
          location: '—',
          formattedDateTime: '—',
          eventDescription: '—',
          isDelivered: false,
          theme: 'neutral',
          icon: 'HelpCircle',
        };
        return { ...parcel, status };
      }),
    [parcels]
  );

  const active = enriched.filter((item) => !item.status.isDelivered);
  const delivered = enriched.filter((item) => item.status.isDelivered);

  async function refreshAll() {
    if (!parcels.length) return;
    setRefreshing(true);
    let failed = 0;
    const next = [];

    for (const parcel of parcels) {
      try {
        const { body } = await trackParcel(parcel.barcode);
        if (body.success && Array.isArray(body.events)) {
          const state = buildParcelState(body.events);
          next.push({
            ...parcel,
            ...state,
          });
        } else {
          failed += 1;
          next.push(parcel);
        }
      } catch {
        failed += 1;
        next.push(parcel);
      }
    }

    onParcelsUpdated(next);
    setRefreshing(false);
    onToast(
      failed
        ? `Refreshed with ${failed} lookup issue${failed === 1 ? '' : 's'}.`
        : 'All saved parcels updated with current status.',
      failed ? 'error' : 'success'
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 md:flex-row md:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            My Parcels
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Track all your parcels in one place! Stay updated with real-time delivery statuses, monitor your shipment progress, and easily manage all your parcels.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={refreshAll}
            disabled={refreshing || !parcels.length}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh All
          </button>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-red-800 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Parcel
          </button>
        </div>
      </section>

      {!parcels.length ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-12 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400">
            <PackagePlus className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            No Saved Parcels Yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Add tracking numbers with nicknames to monitor deliveries from one dashboard. Everything
            stays in this browser.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
          >
            <Plus className="h-4 w-4" />
            Add Your First Parcel
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <ParcelSection
            title="Active Parcels"
            count={active.length}
            accent="blue"
            items={active}
            onEdit={onEdit}
            onRemove={onRemove}
            onTrack={onTrack}
          />
          <ParcelSection
            title="Delivered Parcels"
            count={delivered.length}
            accent="emerald"
            items={delivered}
            onEdit={onEdit}
            onRemove={onRemove}
            onTrack={onTrack}
          />
        </div>
      )}
    </div>
  );
}

function ParcelSection({ title, count, accent, items, onEdit, onRemove, onTrack }) {
  const badge =
    accent === 'emerald'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
      : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
  const dot = accent === 'emerald' ? 'bg-emerald-600' : 'bg-blue-600';

  return (
    <section className="space-y-3.5">
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">{title}</h2>
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${badge}`}>{count}</span>
      </div>

      {!items.length ? (
        <p className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No parcels in this section yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((parcel) => {
            const StatusIcon = ICON_MAP[parcel.status.icon] || Package;
            const isCurrent = !parcel.status.isDelivered && parcel.status.label !== 'Not refreshed yet';
            return (
              <article
                key={parcel.barcode}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                      {parcel.nickname || parcel.barcode}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {parcel.barcode}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      isCurrent
                        ? 'delivery-stage-current bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {parcel.status.label}
                  </span>
                </div>

                <div className="mt-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <p>
                    <span className="font-semibold">Latest scan:</span>{' '}
                    {parcel.status.eventDescription || '—'}
                  </p>
                  <p>
                    <span className="font-semibold">Location:</span> {parcel.status.location || '—'}
                  </p>
                  <p>
                    <span className="font-semibold">Updated:</span>{' '}
                    {parcel.status.formattedDateTime ||
                      formatDisplayDateTime(parcel.updatedAt || parcel.savedAt)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onTrack(parcel.barcode)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Track
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(parcel)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(parcel.barcode)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 dark:border-red-800 dark:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
