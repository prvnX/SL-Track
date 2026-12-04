import { Package, Search, Settings, Moon, Sun } from 'lucide-react';

export default function Header({
  view,
  onViewChange,
  savedCount,
  theme,
  onToggleTheme,
  onOpenSettings,
}) {
  return (
    <>
      <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-red-800 via-red-600 to-amber-500" />
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-4 sm:h-[72px] lg:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onViewChange('track')}
              className="group flex shrink-0 cursor-pointer items-center gap-2.5 focus:outline-none sm:gap-3.5"
            >
              <img
                src="/post_logo.png"
                alt="Sri Lanka Post"
                className="h-10 w-auto max-w-[120px] object-contain select-none sm:h-12 sm:max-w-[160px]"
              />
              <div className="hidden h-7 w-px bg-slate-200 dark:bg-slate-700 sm:block" />
              <div className="flex min-w-0 flex-col text-left">
                <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                  Lanka<span className="text-red-700 dark:text-red-500">Track</span>
                </span>

              </div>
            </button>

            <nav
              aria-label="Main Navigation"
              className="ml-4 hidden items-center gap-1 border-l border-slate-200 pl-4 lg:flex dark:border-slate-800"
            >
              <NavButton
                active={view === 'track'}
                onClick={() => onViewChange('track')}
                icon={Search}
                label="Track Parcel"
              />
              <NavButton
                active={view === 'parcels'}
                onClick={() => onViewChange('parcels')}
                icon={Package}
                label="My Parcels"
                badge={savedCount}
              />
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open settings"
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-slate-200 px-4 py-2 lg:hidden dark:border-slate-800">
          <button
            type="button"
            onClick={() => onViewChange('track')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              view === 'track'
                ? 'bg-red-600 text-white'
                : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            Track
          </button>
          <button
            type="button"
            onClick={() => onViewChange('parcels')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              view === 'parcels'
                ? 'bg-red-600 text-white'
                : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            My Parcels
            <span className="rounded-full bg-slate-200 px-1.5 text-[10px] font-bold text-slate-800 dark:bg-slate-700 dark:text-slate-200">
              {savedCount}
            </span>
          </button>
        </div>
      </header>
    </>
  );
}

function NavButton({ active, onClick, icon: Icon, label, badge }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
        active
          ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
      {typeof badge === 'number' ? (
        <span className="rounded-full bg-slate-200 px-1.5 text-[11px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
          {badge}
        </span>
      ) : null}
    </button>
  );
}
