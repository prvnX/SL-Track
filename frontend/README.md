# LankaTrack frontend

React + Vite UI for the LankaTrack Sri Lanka Post tracking proxy.

## Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Start the backend in another terminal:

```bash
cd ../backend
npm start
```

Then start the frontend:

```bash
cd ../frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Local Vite proxies `/api` to `http://localhost:3000`. For a deployed API, set:

```bash
VITE_API_BASE_URL=https://your-api.vercel.app
```

## Features

- Live tracking through `POST /api/track`
- My Parcels saved in browser `localStorage`
- Light / dark theme in Settings and the header toggle
- Satellite map of resolved post offices
- No sign-in flow
- Delivery notifications and browser push marked as coming soon

## Build

```bash
npm run build
npm run preview
```
