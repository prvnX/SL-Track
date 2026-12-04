const CACHE_KEY = 'lankatrack_geocode_v1';

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCache(cache) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}

function normalizeOfficeName(rawLocation) {
  return String(rawLocation || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function resolveSriLankaLocation(rawLocation) {
  const original = String(rawLocation || '').trim();
  if (!original) return null;

  const cache = loadCache();
  if (cache[original]) return cache[original];

  const office = normalizeOfficeName(original);
  const query = `${office}, Sri Lanka`;

  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', query);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '1');
    url.searchParams.set('countrycodes', 'lk');

    const response = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) return null;
    const results = await response.json();
    if (!Array.isArray(results) || results.length === 0) return null;

    const hit = {
      lat: Number(results[0].lat),
      lon: Number(results[0].lon),
      displayName: results[0].display_name,
    };

    if (!Number.isFinite(hit.lat) || !Number.isFinite(hit.lon)) return null;

    cache[original] = hit;
    saveCache(cache);
    return hit;
  } catch {
    return null;
  }
}
