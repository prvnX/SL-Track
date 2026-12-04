import {
  BookmarkPlus,
  Building2,
  CheckCircle2,
  Copy,
  Download,
  HelpCircle,
  ListOrdered,
  Map as MapIcon,
  MapPin,
  Navigation,
  Package,
  PackageCheck,
  Send,
  Share2,
  Truck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DELIVERY_STAGES,
  detectTrackingStatus,
  formatDisplayDateTime,
  highestReachedStage,
  sortEventsAscending,
  stageIconName,
  stageThemeKey,
} from '../lib/tracking';
import TrackingMap from './TrackingMap';

const ICON_MAP = {
  CheckCircle2,
  Truck,
  Building2,
  Send,
  PackageCheck,
  Package,
  HelpCircle,
  MapPin,
};

const THEME = {
  green: {
    box: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
    badge:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
    line: 'bg-emerald-500',
  },
  blue: {
    box: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
    badge:
      'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
    line: 'bg-blue-500',
  },
  purple: {
    box: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800',
    badge:
      'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800',
    line: 'bg-violet-500',
  },
  orange: {
    box: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800',
    badge:
      'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800',
    line: 'bg-orange-500',
  },
  neutral: {
    box: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    badge:
      'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    line: 'bg-slate-400',
  },
};

export default function TrackingResults({
  barcode,
  events,
  nickname,
  isSaved,
  onSave,
  onToast,
}) {
  const [tab, setTab] = useState('timeline');
  const [focusCurrentToken, setFocusCurrentToken] = useState(0);
  const sortedAsc = useMemo(() => sortEventsAscending(events), [events]);
  const status = useMemo(() => detectTrackingStatus(events), [events]);
  const reached = highestReachedStage(events);
  const StatusIcon = ICON_MAP[status.icon] || Package;
  const theme = THEME[status.theme] || THEME.neutral;
  const first = sortedAsc[0];
  const latest = sortedAsc[sortedAsc.length - 1];

  async function copyBarcode() {
    try {
      await navigator.clipboard.writeText(barcode);
      onToast('Tracking number copied.', 'success');
    } catch {
      onToast('Could not copy the tracking number.', 'error');
    }
  }

  async function shareSummary() {
    const text = `${barcode} — ${status.label} at ${status.location}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'LankaTrack', text });
      } else {
        await navigator.clipboard.writeText(text);
        onToast('Summary copied.', 'success');
      }
    } catch {
      // user cancelled share
    }
  }

  async function downloadReport() {
    try {
      const { downloadTrackingReport } = await import('../lib/reportPdf');
      downloadTrackingReport({ barcode, events, nickname });
      onToast('Tracking report downloaded.', 'success');
    } catch {
      onToast('Could not create the PDF report.', 'error');
    }
  }

  function findCurrentParcel() {
    setTab('map');
    setFocusCurrentToken((value) => value + 1);
    onToast(`Showing current location: ${status.location}`, 'info');
  }

  return (
    <div className="space-y-6">
      {!isSaved ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-amber-800/70 dark:bg-amber-950/40">
          <div>
            <p className="text-sm font-bold text-amber-950 dark:text-amber-100">
              Save this parcel to My Parcels?
            </p>
            <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-200/90">
              Keep {barcode} in this browser so you can check its status later without searching again.
            </p>
          </div>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-amber-700"
          >
            <BookmarkPlus className="h-4 w-4" />
            Save to My Parcels
          </button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-4 sm:px-6 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Tracking Number
            </span>
            <span className="font-mono text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
              {barcode}
            </span>
            {nickname ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {nickname}
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ActionButton icon={Copy} label="Copy" onClick={copyBarcode} />
            <ActionButton icon={Share2} label="Share" onClick={shareSummary} />
            <ActionButton icon={Download} label="Download PDF" onClick={downloadReport} />
            <button
              type="button"
              onClick={findCurrentParcel}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Navigation className="h-3.5 w-3.5" />
              Find Current Parcel
            </button>
            <button
              type="button"
              onClick={onSave}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-red-800"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              {isSaved ? 'Update Saved Parcel' : 'Save to My Parcels'}
            </button>
          </div>
        </div>

        <div className="border-b border-slate-100 bg-slate-50/90 p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border shadow-xs sm:h-14 sm:w-14 ${theme.box}`}
              >
                <StatusIcon className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Current Status
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-extrabold tracking-wide uppercase sm:text-sm ${theme.badge}`}
                  >
                    {status.label}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  {status.subtitle}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Latest scan:</span>{' '}
                  <span className="font-medium">{status.eventDescription}</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{status.explanation}</p>
              </div>
            </div>

            <div className="shrink-0 space-y-1 rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3 text-xs sm:text-sm md:text-right dark:border-slate-700/80 dark:bg-slate-900/70">
              <div>
                <span className="font-medium text-slate-500 dark:text-slate-400">Latest update:</span>
                <span className="ml-1 font-bold text-slate-900 dark:text-white">
                  {status.formattedDateTime}
                </span>
              </div>
              <div>
                <span className="font-medium text-slate-500 dark:text-slate-400">Location:</span>
                <span className="ml-1 font-bold text-red-700 dark:text-red-400">{status.location}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 border-b border-slate-100 p-5 sm:p-6 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-wider text-slate-600 uppercase sm:text-sm dark:text-slate-300">
              Delivery Progress
            </h2>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Stage {Math.max(reached + 1, 1)} of 5
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
            {DELIVERY_STAGES.map((stage, index) => {
              const done = index <= reached;
              const current = index === reached;
              const StageIcon = ICON_MAP[stage.icon] || Package;
              return (
                <div
                  key={stage.key}
                  className={`rounded-xl border px-3 py-3 text-center ${
                    current
                      ? 'delivery-stage-current border-amber-400 bg-amber-50 dark:border-amber-500 dark:bg-amber-950/50'
                      : done
                        ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <div
                    className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl border ${
                      current
                        ? 'border-amber-300 bg-white text-amber-700 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : done
                          ? 'border-emerald-200 bg-white text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500'
                    }`}
                  >
                    <StageIcon className="h-4 w-4" />
                  </div>
                  <p
                    className={`text-[11px] font-bold ${
                      current
                        ? 'text-amber-800 dark:text-amber-300'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {stage.label}
                  </p>
                  {current ? (
                    <p className="mt-1 text-[10px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-400">
                      Current
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 text-xs sm:grid-cols-2 sm:p-6 sm:text-sm lg:grid-cols-4">
          <Meta label="Origin / First Scan" value={first?.location || '—'} />
          <Meta label="Latest Known Office" value={latest?.location || '—'} />
          <Meta label="Last Updated Timestamp" value={formatDisplayDateTime(latest?.dateTime)} />
          <Meta label="Recorded Tracking Scans" value={String(events.length)} />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-4 sm:flex-row sm:items-center sm:px-6 dark:border-slate-800 dark:bg-slate-800/50">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
              Shipment Journey
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {tab === 'timeline'
                ? 'Roadmap of tracking updates from Sri Lanka Post (oldest first)'
                : 'Satellite map of resolved Sri Lanka Post offices'}
            </p>
          </div>
          <div className="inline-flex self-start rounded-xl border border-slate-300/70 bg-slate-200/80 p-1 sm:self-center dark:border-slate-700 dark:bg-slate-800">
            <TabButton active={tab === 'timeline'} onClick={() => setTab('timeline')} icon={ListOrdered}>
              Roadmap
            </TabButton>
            <TabButton active={tab === 'map'} onClick={() => setTab('map')} icon={MapIcon}>
              Interactive Map
            </TabButton>
          </div>
        </div>

        {tab === 'timeline' ? (
          <div className="p-5 sm:p-6">
            <ol className="relative ml-2 space-y-0 border-l-2 border-dashed border-slate-300/40 sm:ml-3 dark:border-slate-600/35">
              {sortedAsc.map((event, index) => {
                const isLatest = index === sortedAsc.length - 1;
                const isFirst = index === 0;
                const eventTheme = THEME[stageThemeKey(event.event)] || THEME.neutral;
                const EventIcon = ICON_MAP[stageIconName(event.event)] || Package;
                const { datePart, timePart } = splitDisplayDateTime(event.dateTime);

                return (
                  <li
                    key={`${event.id}-${event.dateTime}-${index}`}
                    className="relative pb-8 pl-14 last:pb-0 sm:pl-16"
                  >
                    <div className="absolute top-0 -left-[21px] flex w-[42px] flex-col items-center sm:-left-[25px] sm:w-[50px]">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-sm dark:border-slate-900 sm:h-10 sm:w-10 ${eventTheme.box}`}
                      >
                        <EventIcon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                      </span>
                      <div className="mt-1.5 text-center leading-tight">
                        <p className="text-[10px] font-bold text-slate-700 sm:text-[11px] dark:text-slate-200">
                          {datePart}
                        </p>
                        <p className="text-[10px] font-semibold text-slate-500 sm:text-[11px] dark:text-slate-400">
                          {timePart}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 ${
                        isLatest
                          ? 'border-amber-300 bg-amber-50/80 dark:border-amber-700 dark:bg-amber-950/30'
                          : 'border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {isFirst ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-800 uppercase dark:bg-emerald-950 dark:text-emerald-300">
                            Start
                          </span>
                        ) : null}
                        {isLatest ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-800 uppercase dark:bg-amber-950 dark:text-amber-300">
                            Current
                          </span>
                        ) : null}
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Stop {index + 1}
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                        {event.event}
                      </p>

                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                        {event.location || 'Unknown location'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : (
          <TrackingMap events={events} focusCurrentToken={focusCurrentToken} />
        )}
      </section>
    </div>
  );
}

function splitDisplayDateTime(dateTimeStr) {
  const full = formatDisplayDateTime(dateTimeStr);
  if (!full || full === '—') {
    return { datePart: '—', timePart: '' };
  }
  const [datePart, timePart = ''] = full.split(' · ');
  return { datePart, timePart };
}

function Meta({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
      <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 truncate font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function TabButton({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
        active
          ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
      }`}
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}
