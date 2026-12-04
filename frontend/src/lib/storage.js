const PARCELS_KEY = 'lankatrack_parcels_v1';
const THEME_KEY = 'lankatrack_theme_v1';
const RECENT_KEY = 'lankatrack_recent_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadParcels() {
  const list = readJson(PARCELS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveParcels(parcels) {
  writeJson(PARCELS_KEY, parcels);
}

export function upsertParcel(parcel) {
  const list = loadParcels();
  const index = list.findIndex(
    (item) => item.barcode.toUpperCase() === parcel.barcode.toUpperCase()
  );
  if (index >= 0) {
    list[index] = { ...list[index], ...parcel };
  } else {
    list.unshift(parcel);
  }
  saveParcels(list);
  return list;
}

export function replaceParcels(parcels) {
  const list = Array.isArray(parcels) ? parcels : [];
  saveParcels(list);
  return list;
}

export function removeParcel(barcode) {
  const list = loadParcels().filter(
    (item) => item.barcode.toUpperCase() !== String(barcode).toUpperCase()
  );
  saveParcels(list);
  return list;
}

export function loadTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

export function loadRecentSearches() {
  const list = readJson(RECENT_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function addRecentSearch(barcode) {
  const normalized = String(barcode).trim().toUpperCase();
  const next = [
    normalized,
    ...loadRecentSearches().filter((item) => item !== normalized),
  ].slice(0, 8);
  writeJson(RECENT_KEY, next);
  return next;
}
