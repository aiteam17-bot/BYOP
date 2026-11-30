"use client";

import { useEffect, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Stop } from "@/lib/proto/data";
import { stopStatus } from "@/lib/proto/logic";
import { MAX_FIT_ZOOM, OSM_TILE_URL, TILE_LAYER_OPTIONS } from "@/lib/map-config";

// Free map: Leaflet + OpenStreetMap tiles (no key; attribution kept visible,
// per the OSM tile policy). Stops are drawn in visiting order and joined
// with dashed straight lines, which are not routes. If no tile loads, the
// schematic drawing below is shown instead.

const TILE_TIMEOUT_MS = 8000;

function pin(n: number, status: ReturnType<typeof stopStatus>, selected: boolean): string {
  // Fixed markup only; the number is an integer we generate.
  const fill = status === "agreed" ? "#D7EBE6" : status === "contested" ? "#15191A" : "#FFFFFF";
  const stroke = status === "agreed" ? "#0F4F47" : "#15191A";
  const text = status === "contested" ? "#FFFFFF" : status === "agreed" ? "#0F4F47" : "#15191A";
  const dash = status === "proposed" ? "dashed" : "solid";
  const ring = selected ? "box-shadow:0 0 0 3px #F5F4EF,0 0 0 5px #1B7A6E;" : "box-shadow:0 1px 3px rgba(0,0,0,.35);";
  return `<span style="display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:${fill};border:1.5px ${dash} ${stroke};color:${text};font:600 12px/1 var(--font-ui),system-ui,sans-serif;${ring}">${Math.trunc(n)}</span>`;
}

export function RouteMap({
  stops,
  label,
  selected,
  onSelect,
  height = 170,
  className = "",
  pill,
  padTop = 0,
}: {
  stops: Stop[];
  label: string;
  selected?: string | null;
  onSelect?: (id: string) => void;
  height?: number;
  className?: string;
  pill?: string;
  padTop?: number;
}) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const LRef = useRef<typeof import("leaflet") | null>(null);
  const onSelectRef = useRef(onSelect);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Create the map once.
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      try {
        const mod = await import("leaflet");
        const L = (mod as unknown as { default?: typeof mod }).default ?? mod;
        if (cancelled) return;
        LRef.current = L;
        const map = L.map(node, { scrollWheelZoom: false, zoomControl: false, attributionControl: true });
        map.attributionControl.setPrefix(false);
        let loaded = 0;
        L.tileLayer(OSM_TILE_URL, { ...TILE_LAYER_OPTIONS })
          .on("tileload", () => {
            loaded += 1;
          })
          .addTo(map);
        L.control.zoom({ position: "bottomright" }).addTo(map);
        layerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;
        setReady(true);
        timer = setTimeout(() => {
          if (!cancelled && loaded === 0) setFailed(true);
        }, TILE_TIMEOUT_MS);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Draw stops whenever they (or the selection) change.
  const key = stops.map((s) => `${s.id}:${s.lat}:${s.lng}:${stopStatus(s)}`).join("|");
  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    layer.clearLayers();
    const pts: [number, number][] = stops.map((s) => [s.lat, s.lng]);
    if (pts.length > 1) L.polyline(pts, { color: "#15191A", weight: 2, dashArray: "6 6", interactive: false }).addTo(layer);
    stops.forEach((s, i) => {
      L.marker([s.lat, s.lng], {
        title: s.title,
        keyboard: true,
        icon: L.divIcon({ className: "", html: pin(i + 1, stopStatus(s), selected === s.id), iconSize: [26, 26], iconAnchor: [13, 13] }),
      })
        .on("click", () => onSelectRef.current?.(s.id))
        .addTo(layer);
    });
    if (pts.length === 1) map.setView(pts[0], 14);
    else if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [36, 36 + padTop], paddingBottomRight: [36, 48], maxZoom: MAX_FIT_ZOOM });
    // `key` captures what matters in `stops`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key, selected, padTop]);

  // Leaflet needs a nudge when its box changes size (e.g. layout switch).
  useEffect(() => {
    const node = el.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => mapRef.current?.invalidateSize());
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const positioned = /\babsolute\b/.test(className) ? "" : "relative";
  return (
    <div className={`isolate overflow-hidden rounded-[14px] border border-line bg-canvas ${positioned} ${className}`} style={{ minHeight: height }}>
      {failed ? (
        <Schematic stops={stops} height={height} padTop={padTop} selected={selected} onSelect={onSelect} />
      ) : (
        <div ref={el} role="region" aria-label={`Map, ${label}: ${stops.map((s) => s.title).join(", ")}`} className="absolute inset-0 z-0" />
      )}
      <span className="pointer-events-none absolute bottom-7 left-2.5 z-[500] rounded bg-white/85 px-1.5 py-0.5 font-mono text-[10px] text-muted">
        {failed ? "schematic · map unavailable" : "dashed = straight line, not a route"}
      </span>
      {pill && <span className="pointer-events-none absolute left-2 z-[500] rounded-full border border-line bg-white px-2.5 py-1 text-[12px] font-semibold" style={{ top: 8 + padTop }}>{pill}</span>}
    </div>
  );
}

/** Offline fallback: positions projected into the box, joined in order. */
function Schematic({ stops, height, padTop, selected, onSelect }: { stops: Stop[]; height: number; padTop: number; selected?: string | null; onSelect?: (id: string) => void }) {
  const W = 340;
  const H = height;
  const pad = 30;
  const lats = stops.map((s) => s.lat);
  const lngs = stops.map((s) => s.lng);
  const spanLat = Math.max(...lats) - Math.min(...lats) || 0.01;
  const spanLng = Math.max(...lngs) - Math.min(...lngs) || 0.01;
  const pts = stops.map((s, i) => ({
    x: stops.length === 1 ? W / 2 : pad + ((s.lng - Math.min(...lngs)) / spanLng) * (W - pad * 2),
    y: stops.length === 1 ? (H + padTop) / 2 : pad + padTop + (1 - (s.lat - Math.min(...lats)) / spanLat) * (H - pad * 2 - 14 - padTop),
    s,
    n: i + 1,
  }));
  const d = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="hatch absolute inset-0 h-full w-full" role="img" aria-label={stops.map((s) => s.title).join(", ")}>
      {pts.length > 1 && <path d={d} fill="none" stroke="#15191A" strokeWidth={1.6} strokeDasharray="5 5" />}
      {pts.map((p) => {
        const st = stopStatus(p.s);
        return (
          <g key={p.s.id} onClick={() => onSelect?.(p.s.id)} style={{ cursor: onSelect ? "pointer" : undefined }}>
            {selected === p.s.id && <circle cx={p.x} cy={p.y} r={17} fill="none" stroke="#1B7A6E" strokeWidth={2} />}
            <circle cx={p.x} cy={p.y} r={11} fill={st === "agreed" ? "#D7EBE6" : st === "contested" ? "#15191A" : "#FFFFFF"} stroke={st === "agreed" ? "#0F4F47" : "#15191A"} strokeWidth={1.4} strokeDasharray={st === "proposed" ? "3 2" : undefined} />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill={st === "contested" ? "#FFFFFF" : st === "agreed" ? "#0F4F47" : "#15191A"}>{p.n}</text>
          </g>
        );
      })}
    </svg>
  );
}
