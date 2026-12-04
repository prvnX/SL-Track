const axios = require('axios');
const { parseTrackingHtml } = require('../utils/tracking.parser');

const ALLOWED_ORIGIN = 'https://slpmail.slpost.gov.lk';
const ALLOWED_PATH = '/track/index.php';

function failure(status, message) {
  return {
    status,
    body: {
      success: false,
      message,
    },
  };
}

/**
 * Logs an upstream failure without cookies, session ids, or request headers.
 */
function logUpstreamFailure(kind, details = {}) {
  console.error(
    JSON.stringify({
      level: 'error',
      kind,
      status: details.status || null,
      code: details.code || null,
    })
  );
}

function getUpstreamUrl() {
  const configured =
    process.env.UPSTREAM_TRACK_URL || `${ALLOWED_ORIGIN}${ALLOWED_PATH}`;

  let url;
  try {
    url = new URL(configured);
  } catch {
    throw new Error('UPSTREAM_TRACK_URL is not a valid URL');
  }

  if (url.protocol !== 'https:' || url.origin !== ALLOWED_ORIGIN || url.pathname !== ALLOWED_PATH) {
    throw new Error('UPSTREAM_TRACK_URL must be the Sri Lanka Post tracking page');
  }

  if (url.username || url.password || url.search || url.hash) {
    throw new Error('UPSTREAM_TRACK_URL must not include credentials or a query string');
  }

  return `${url.origin}${url.pathname}`;
}

function getTimeoutMs() {
  const configured = Number(process.env.UPSTREAM_TIMEOUT_MS);
  if (!Number.isFinite(configured) || configured < 1000 || configured > 60000) {
    return 15000;
  }
  return configured;
}

function isTimeout(error) {
  return error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
}

/**
 * Submits the barcode to the fixed Sri Lanka Post tracking URL.
 * Does not send cookies, session ids, or a validation-code value.
 */
async function trackBarcode(barcode) {
  const upstreamUrl = getUpstreamUrl();
  const body = new URLSearchParams();
  body.set('barcode', barcode);
  body.set('Submit', 'Search');

  let response;
  try {
    response = await axios.post(upstreamUrl, body.toString(), {
      timeout: getTimeoutMs(),
      maxRedirects: 0,
      responseType: 'text',
      validateStatus: () => true,
      transformResponse: [(data) => data],
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': 'LankaTrackProxy/1.0',
      },
    });
  } catch (error) {
    if (isTimeout(error)) {
      logUpstreamFailure('timeout', { code: error.code });
      return failure(504, 'The tracking request timed out. Please try again.');
    }

    logUpstreamFailure('network', { code: error.code });
    return failure(502, 'Could not reach Sri Lanka Post. Please try again later.');
  }

  if (response.status === 403) {
    logUpstreamFailure('forbidden', { status: response.status });
    return failure(
      403,
      'Sri Lanka Post refused the request. A validation code or another access restriction may be required. This service does not bypass those checks.'
    );
  }

  if (response.status !== 200) {
    logUpstreamFailure('upstream_status', { status: response.status });
    return failure(
      502,
      'Sri Lanka Post returned an unexpected response. Please try again later.'
    );
  }

  const html = typeof response.data === 'string' ? response.data : '';
  const parsed = parseTrackingHtml(html);

  if (parsed.outcome === 'events') {
    return {
      status: 200,
      body: {
        success: true,
        barcode,
        events: parsed.events,
      },
    };
  }

  if (parsed.outcome === 'not_found') {
    return failure(404, 'No tracking information found.');
  }

  if (parsed.outcome === 'restricted') {
    logUpstreamFailure('restricted', { status: response.status });
    return failure(
      403,
      'Sri Lanka Post did not return tracking details. The response indicates a validation code or another access restriction. This service does not bypass those checks.'
    );
  }

  logUpstreamFailure('unexpected_html', { status: response.status });
  return failure(
    502,
    'The tracking page could not be read. The upstream site may have changed.'
  );
}

module.exports = {
  getUpstreamUrl,
  trackBarcode,
};
