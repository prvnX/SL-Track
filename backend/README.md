# LankaTrack proxy

Small Node.js API that looks up a parcel barcode on the Sri Lanka Post tracking page and returns JSON.

The upstream site is a PHP form, not a documented API:

`https://slpmail.slpost.gov.lk/track/index.php`

This service submits that form and reads the HTML it gets back. It does not invent tracking events. Use it only with Sri Lanka Post's permission and under their usage conditions. It does not store session cookies or validation codes, and it does not try to bypass a validation code, WAF, or other access restriction.

## Requirements

- Node.js 18 or newer

## Setup

```bash
cd backend
npm install
cp .env.example .env
npm start
```

The API listens on port `3000` unless `PORT` is changed.

For local development with auto-restart:

```bash
npm run dev
```

Run the parser tests:

```bash
npm test
```

## Environment

| Variable | Purpose |
| --- | --- |
| `PORT` | Port for this API |
| `UPSTREAM_TRACK_URL` | Sri Lanka Post tracking page. Any other host or path is rejected |
| `UPSTREAM_TIMEOUT_MS` | Upstream timeout, default 15000 |
| `ALLOWED_ORIGINS` | Comma-separated frontend origins allowed by CORS |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window for `POST /api/track` |
| `RATE_LIMIT_MAX` | Maximum tracking requests per window per IP |
| `TRUST_PROXY` | Set to `1` behind a reverse proxy |

Requests from Postman or curl do not send an `Origin` header, so CORS does not block them. Browser calls must come from an origin listed in `ALLOWED_ORIGINS`.

## Endpoints

### `GET /api/health`

```json
{
  "success": true,
  "status": "ok"
}
```

### `POST /api/track`

```json
{
  "barcode": "BG024866201LK"
}
```

The barcode must be 1 to 13 letters or digits.

A lookup that finds events:

```json
{
  "success": true,
  "barcode": "BG024866201LK",
  "events": [
    {
      "id": 1,
      "event": "Receive item from customer",
      "dateTime": "2026-11-30 15:16:38",
      "location": "Neboda(KT)"
    }
  ]
}
```

No tracking record:

```json
{
  "success": false,
  "message": "No tracking information found."
}
```

## Postman

Base URL: `http://localhost:3000`

**Health**

- Method: `GET`
- URL: `http://localhost:3000/api/health`

**Track a barcode**

- Method: `POST`
- URL: `http://localhost:3000/api/track`
- Header: `Content-Type: application/json`
- Body (raw JSON):

```json
{
  "barcode": "BG024866201LK"
}
```

**Invalid barcode**

```json
{
  "barcode": "THIS-IS-TOO-LONG"
}
```

Expected status: `400`

**Unknown barcode**

```json
{
  "barcode": "ZZ000000000ZZ"
}
```

Expected status: `404` when Sri Lanka Post reports that no tracking information is available.

## What the parser looks for

The tracking table on the upstream page uses these columns:

`ID`, `Identification No:`, `Event`, `Data/Time`, `Location`

Column names are matched loosely, so `Date/Time` is also accepted. The search form on the same page is ignored when a tracking table or a "no tracking information" message is present.

If the upstream page asks for a validation code and does not include tracking results, or if it returns HTTP 403, the API responds with `403` and a short explanation. The raw HTML, PHP warnings, cookies, and stack traces are not returned to the client.

## Status codes

| Status | When |
| --- | --- |
| `200` | Tracking events were found |
| `400` | Missing, too long, or invalid barcode, or invalid JSON |
| `403` | Upstream refused the request or returned an access restriction |
| `404` | No tracking information for that barcode |
| `429` | Rate limit exceeded |
| `502` | Upstream network error, non-200 response, or unreadable HTML |
| `504` | Upstream request timed out |
