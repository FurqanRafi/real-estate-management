'use client';

import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, CircleMarker } from 'leaflet';
import { MapPin } from 'lucide-react';
import { Button } from '../primitives/Button';
import { Input } from './Input';
import { cn } from '../../utils/cn';
import 'leaflet/dist/leaflet.css';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface LocationPickerProps {
  value?: Coordinates;
  defaultValue?: Coordinates;
  onChange?: (point: Coordinates) => void;
  label?: string;
  zoom?: number;
  className?: string;
  disabled?: boolean;
}

function MapCanvas({
  lat,
  lng,
  zoom,
  select,
}: Coordinates & { zoom: number; select: (p: Coordinates) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const instance = useRef<{ map: LeafletMap; marker: CircleMarker } | null>(null);
  const [error, setError] = useState(false);
  const latest = useRef({ lat, lng, zoom, select });

  useEffect(() => {
    const previousZoom = latest.current.zoom;
    latest.current = { lat, lng, zoom, select };
    if (instance.current) {
      const { map, marker } = instance.current;
      marker.setLatLng([lat, lng]);
      if (previousZoom !== zoom) map.setZoom(zoom);
      if (!map.getBounds().contains([lat, lng])) map.panTo([lat, lng]);
    }
  }, [lat, lng, zoom, select]);

  useEffect(() => {
    let disposed = false;
    import('leaflet')
      .then((L) => {
        if (disposed || !container.current) return;
        const p = latest.current;
        const map = L.map(container.current, { scrollWheelZoom: false }).setView([p.lat, p.lng], p.zoom);
        const marker = L.circleMarker([p.lat, p.lng], {
          radius: 9,
          color: '#fff',
          weight: 3,
          fillColor: '#4268ff',
          fillOpacity: 1,
        }).addTo(map);
        instance.current = { map, marker };
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        })
          .on('tileerror', () => setError(true))
          .on('tileload', () => setError(false))
          .addTo(map);
        map.on('click', (e) => {
          const point = e.latlng.wrap();
          latest.current.select({ lat: +point.lat.toFixed(6), lng: +point.lng.toFixed(6) });
        });
      })
      .catch(() => {
        if (!disposed) setError(true);
      });
    return () => {
      disposed = true;
      instance.current?.map.remove();
      instance.current = null;
    };
  }, []);

  return (
    <>
      <div ref={container} className="isolate h-56 rounded-xl" aria-label="Select a point on the map" />
      {error && (
        <p role="status" className="text-xs text-ui-muted">
          Map unavailable. Enter coordinates above.
        </p>
      )}
    </>
  );
}

export function LocationPicker({
  label = 'Location',
  value,
  defaultValue = { lat: 31.5204, lng: 74.3587 },
  onChange,
  zoom = 13,
  disabled,
  className,
}: LocationPickerProps) {
  const [local, setLocal] = useState(defaultValue);
  const point = value ?? local;
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState<Partial<Record<keyof Coordinates, string>>>({});
  function commit(next: Coordinates) {
    if (disabled) return;
    setLocal(next);
    setDraft({});
    onChange?.(next);
  }
  return (
    <fieldset className={cn('min-w-0 space-y-3', className)} disabled={disabled}>
      <legend className="sr-only">{label}</legend>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        <Button
          size="sm"
          variant="outline"
          aria-expanded={show}
          leftIcon={<MapPin size={14} />}
          onClick={() => setShow(!show)}
        >
          {show ? 'Hide map' : 'Pick on map'}
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(['lat', 'lng'] as const).map((k) => {
          const limit = k === 'lat' ? 90 : 180;
          return (
            <Input
              key={k}
              label={k === 'lat' ? 'Latitude' : 'Longitude'}
              type="number"
              step="any"
              min={-limit}
              max={limit}
              value={draft[k] ?? point[k]}
              onChange={(e) => setDraft({ [k]: e.target.value })}
              onBlur={(e) => {
                if (e.target.validity.valid && e.target.value)
                  commit({ ...point, [k]: e.target.valueAsNumber });
                else setDraft({});
              }}
            />
          );
        })}
      </div>
      {show && !disabled && <MapCanvas {...point} zoom={zoom} select={commit} />}
    </fieldset>
  );
}
