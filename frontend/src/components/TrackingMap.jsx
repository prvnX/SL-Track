import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { AlertTriangle, Loader2, Map as MapIcon, Maximize2, Navigation, Satellite } from 'lucide-react';
import { resolveSriLankaLocation } from '../lib/geocode';
import { sortEventsAscending } from '../lib/tracking';

const BASE_LAYERS = {
  satellite: {
    id: 'satellite',
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
  },
  street: {
    id: 'street',
    label: 'Street',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    maxZoom: 19,
  },
  terrain: {
    id: 'terrain',
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    maxZoom: 17,
  },
};

function labeledPinIcon(color, label, pulse = false) {
  const safeLabel = escapeHtml(label);
  return L.divIcon({
    className: 'map-location-marker',
    html: `
      <div class="map-pin-wrap">
        <div class="map-pin-dot ${pulse ? 'marker-pin-latest' : ''}" style="background:${color};box-shadow:0 0 0 2px ${color}55;"></div>
        <div class="map-pin-label">${safeLabel}</div>
      </div>
    `,
    iconSize: [140, 42],
    iconAnchor: [8, 8],
  });
}

export default function TrackingMap({ events, focusCurrentToken = 0 }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layerGroup = useRef(null);
  const baseLayer = useRef(null);
  const latestMarker = useRef(null);
  const [mapStyle, setMapStyle] = useState('satellite');
  const [geocoding, setGeocoding] = useState(false);
  const [unresolved, setUnresolved] = useState([]);
  const [currentReady, setCurrentReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      center: [7.8731, 80.7718],
      zoom: 7,
      scrollWheelZoom: false,
      attributionControl: false,
    });

    const initial = BASE_LAYERS.satellite;
    baseLayer.current = L.tileLayer(initial.url, { maxZoom: initial.maxZoom }).addTo(map);
    layerGroup.current = L.layerGroup().addTo(map);
    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
      layerGroup.current = null;
      baseLayer.current = null;
      latestMarker.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    const next = BASE_LAYERS[mapStyle] || BASE_LAYERS.satellite;
    if (baseLayer.current) {
      map.removeLayer(baseLayer.current);
    }
    baseLayer.current = L.tileLayer(next.url, { maxZoom: next.maxZoom }).addTo(map);
  }, [mapStyle]);

  useEffect(() => {
    let cancelled = false;

    async function draw() {
      const map = mapInstance.current;
      const layers = layerGroup.current;
      if (!map || !layers) return;

      layers.clearLayers();
      latestMarker.current = null;
      setCurrentReady(false);
      setUnresolved([]);

      const sorted = sortEventsAscending(events);
      const uniqueLocations = [];
      for (const event of sorted) {
        const location = String(event.location || '').trim();
        if (location && !uniqueLocations.includes(location)) {
          uniqueLocations.push(location);
        }
      }

      if (!uniqueLocations.length) return;

      setGeocoding(true);
      const resolved = [];
      const missing = [];

      for (const location of uniqueLocations) {
        if (cancelled) return;
        const coords = await resolveSriLankaLocation(location);
        if (coords) {
          resolved.push({ location, ...coords });
        } else {
          missing.push(location);
        }
        await new Promise((resolve) => setTimeout(resolve, 350));
      }

      if (cancelled) return;
      setGeocoding(false);
      setUnresolved(missing);

      const groups = resolved.map((point, index) => {
        const related = sorted.filter(
          (event) => String(event.location || '').trim() === point.location
        );
        return { ...point, events: related, index };
      });

      const latLngs = [];
      groups.forEach((group, index) => {
        const isFirst = index === 0;
        const isLatest = index === groups.length - 1;
        const color = isLatest ? '#dc2626' : isFirst ? '#059669' : '#2563eb';
        const marker = L.marker([group.lat, group.lon], {
          icon: labeledPinIcon(color, group.location, isLatest),
          zIndexOffset: isLatest ? 500 : index * 10,
        });

        const eventHtml = group.events
          .map(
            (event) =>
              `<div style="padding:6px 0;border-top:1px solid rgba(148,163,184,.35);">
                <div style="font-weight:700;font-size:12px;">${escapeHtml(event.event)}</div>
                <div style="font-size:11px;opacity:.8;margin-top:2px;">${escapeHtml(event.dateTime || '')}</div>
              </div>`
          )
          .join('');

        marker.bindPopup(
          `<div style="padding:12px 14px;">
            <div style="font-weight:800;font-size:13px;margin-bottom:4px;">${escapeHtml(group.location)}</div>
            <div style="font-size:11px;font-weight:600;color:#b91c1c;margin-bottom:6px;">${
              isLatest ? 'Current parcel location' : isFirst ? 'First recorded location' : 'Transit office'
            }</div>
            ${eventHtml}
          </div>`
        );
        marker.addTo(layers);
        latLngs.push([group.lat, group.lon]);
        if (isLatest) latestMarker.current = marker;
      });

      if (latLngs.length > 1) {
        L.polyline(latLngs, {
          color: '#ef4444',
          weight: 3,
          opacity: 0.9,
          dashArray: '6 8',
        }).addTo(layers);
      }

      if (latLngs.length === 1) {
        map.setView(latLngs[0], 12);
      } else if (latLngs.length > 1) {
        map.fitBounds(L.latLngBounds(latLngs).pad(0.2));
      }

      setCurrentReady(Boolean(latestMarker.current));
      setTimeout(() => map.invalidateSize(), 50);
    }

    draw();
    return () => {
      cancelled = true;
    };
  }, [events]);

  useEffect(() => {
    if (!focusCurrentToken || !currentReady || geocoding) return;
    focusCurrentParcel();
  }, [focusCurrentToken, currentReady, geocoding]);

  function fitMarkers() {
    const map = mapInstance.current;
    const layers = layerGroup.current;
    if (!map || !layers) return;
    const points = [];
    layers.eachLayer((layer) => {
      if (layer.getLatLng) points.push(layer.getLatLng());
    });
    if (points.length === 1) map.setView(points[0], 12);
    if (points.length > 1) map.fitBounds(L.latLngBounds(points).pad(0.2));
  }

  function focusCurrentParcel() {
    const map = mapInstance.current;
    const marker = latestMarker.current;
    if (!map || !marker) return;
    const point = marker.getLatLng();
    map.setView(point, 14, { animate: true });
    marker.openPopup();
  }

  return (
    <div>
      {geocoding ? (
        <div className="flex items-center gap-2 border-b border-blue-200 bg-blue-50 px-5 py-2.5 text-xs text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-200">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          Resolving post office coordinates via OpenStreetMap Nominatim…
        </div>
      ) : null}

      {unresolved.length ? (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-amber-200 bg-amber-50 px-5 py-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span className="font-bold">Some locations could not be placed on the map:</span>
          <span className="font-mono font-semibold">{unresolved.join(', ')}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap items-center gap-4">
          <Legend color="bg-emerald-600" label="First recorded location" />
          <Legend color="bg-blue-600" label="Intermediate office" />
          <Legend color="bg-red-600" label="Current parcel location" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <StyleButton
              active={mapStyle === 'satellite'}
              onClick={() => setMapStyle('satellite')}
              icon={Satellite}
              label="Satellite"
            />
            <StyleButton
              active={mapStyle === 'street'}
              onClick={() => setMapStyle('street')}
              icon={MapIcon}
              label="Street"
            />
            <StyleButton
              active={mapStyle === 'terrain'}
              onClick={() => setMapStyle('terrain')}
              icon={MapIcon}
              label="Terrain"
            />
          </div>
          <button
            type="button"
            onClick={focusCurrentParcel}
            disabled={!currentReady || geocoding}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950"
          >
            <Navigation className="h-3.5 w-3.5" />
            Current Parcel Location
          </button>
          <button
            type="button"
            onClick={fitMarkers}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit All Markers
          </button>
        </div>
      </div>

      <div id="tracking-map" ref={mapRef} />

      <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-[11px] text-slate-500 sm:text-xs dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
        Markers show resolved Sri Lanka Post offices with labels. Connecting lines are chronological
        only, not the exact road path. Click a marker to see scans at that office.
      </div>
    </div>
  );
}

function StyleButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold transition ${
        active
          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function Legend({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
      <span className={`h-3 w-3 rounded-full ring-2 ring-white/40 ${color}`} />
      {label}
    </span>
  );
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
