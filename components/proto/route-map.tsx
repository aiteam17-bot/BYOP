"use client";

import type { Stop } from "@/lib/proto/data";
import { stopStatus } from "@/lib/proto/logic";

/**
 * Schematic map: real stop positions projected into a box and joined in
 * visiting order with a dashed line. Not a road route and not to scale with
 * real map tiles (no map provider is used).
 */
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
  const W = 340;
  const H = height;
  const pad = 30;
  const lats = stops.map((s) => s.lat);
  const lngs = stops.map((s) => s.lng);
  const [minLat, maxLat] = [Math.min(...lats), Math.max(...lats)];
  const [minLng, maxLng] = [Math.min(...lngs), Math.max(...lngs)];
  const spanLat = maxLat - minLat || 0.01;
  const spanLng = maxLng - minLng || 0.01;
  // Keep aspect roughly honest, then fit.
  const pts = stops.map((s, i) => {
    const x = stops.length === 1 ? W / 2 : pad + ((s.lng - minLng) / spanLng) * (W - pad * 2);
    const y = stops.length === 1 ? (H + padTop) / 2 : pad + padTop + (1 - (s.lat - minLat) / spanLat) * (H - pad * 2 - 14 - padTop);
    // Nudge identical points apart.
    return { x: x + (i % 2 ? 6 : 0), y: y + (i % 3 === 2 ? 6 : 0), s, n: i + 1 };
  });
  const d = pts
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      const prev = pts[i - 1];
      const mx = (prev.x + p.x) / 2;
      return `C${mx},${prev.y} ${mx},${p.y} ${p.x},${p.y}`;
    })
    .join(" ");

  return (
    <div className={`hatch overflow-hidden rounded-[14px] border border-line ${/\babsolute\b/.test(className) ? "" : "relative"} ${className}`} style={{ minHeight: H }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" style={{ minHeight: H }} role="img" aria-label={`${label}: ${stops.map((s) => s.title).join(", ")}`}>
        {pts.length > 1 && <path d={d} fill="none" stroke="#15191A" strokeWidth={1.6} strokeDasharray="5 5" />}
        {pts.map((p) => {
          const st = stopStatus(p.s);
          const isSel = selected === p.s.id;
          const fill = st === "agreed" ? "#D7EBE6" : st === "contested" ? "#15191A" : "#FFFFFF";
          const stroke = st === "agreed" ? "#0F4F47" : "#15191A";
          const text = st === "contested" ? "#FFFFFF" : st === "agreed" ? "#0F4F47" : "#15191A";
          return (
            <g key={p.s.id} onClick={() => onSelect?.(p.s.id)} style={{ cursor: onSelect ? "pointer" : undefined }}>
              {isSel && <circle cx={p.x} cy={p.y} r={17} fill="none" stroke="#1B7A6E" strokeWidth={2} />}
              <circle cx={p.x} cy={p.y} r={11} fill={fill} stroke={stroke} strokeWidth={1.4} strokeDasharray={st === "proposed" ? "3 2" : undefined} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill={text}>
                {p.n}
              </text>
            </g>
          );
        })}
      </svg>
      <span className="absolute bottom-2 left-3 font-mono text-[10.5px] text-muted">schematic · {label}</span>
      {pill && <span className="absolute bottom-2 right-2 rounded-full border border-line bg-white px-2.5 py-1 text-[12px] font-semibold">{pill}</span>}
    </div>
  );
}
