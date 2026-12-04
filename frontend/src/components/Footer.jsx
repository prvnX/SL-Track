export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row lg:px-6 dark:text-slate-400">
        <p>© {new Date().getFullYear()} LankaTrack - Sri Lanka Post Parcel Tracking.</p>
        <p className="inline-flex items-center gap-0.5 text-[9px] tracking-wide text-slate-400 dark:text-slate-500">
          Developed by{' '}
          <a
            href="https://github.com/prvnX"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-500 underline-offset-2 hover:underline dark:text-slate-400"
          >
            prvnX
          </a>
        </p>
        <p>Geocoding powered by OpenStreetMap Nominatim.</p>
      </div>
    </footer>
  );
}
