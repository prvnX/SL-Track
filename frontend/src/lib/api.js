const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function checkHealth() {
  const response = await fetch(`${API_BASE}/api/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error('API health check failed');
  }
  return readJson(response);
}

export async function trackParcel(barcode) {
  const response = await fetch(`${API_BASE}/api/track`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ barcode }),
  });

  const body = await readJson(response);

  if (!body || typeof body !== 'object') {
    throw new Error('The tracking API returned an unreadable response.');
  }

  return { status: response.status, body };
}
