"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { MemberId } from "@/lib/proto/data";

// ------------------------------------------------------------------ icons

type IconProps = { size?: number; className?: string; stroke?: string };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

export const Icon = {
  back: ({ size = 22, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M15 6l-6 6 6 6" /></svg>),
  next: ({ size = 20, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M9 6l6 6-6 6" /></svg>),
  close: ({ size = 22, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>),
  check: ({ size = 14, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>),
  bell: ({ size = 20, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15L6 16z" /><path d="M10 20a2 2 0 004 0" /></svg>),
  lock: ({ size = 14, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 118 0v3" /></svg>),
  clock: ({ size = 16, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 2" /></svg>),
  shield: ({ size = 18, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>),
  alert: ({ size = 13, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></svg>),
  download: ({ size = 15, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>),
  swap: ({ size = 18, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M7 7h12l-3-3M17 17H5l3 3" /></svg>),
  trash: ({ size = 17, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" /></svg>),
  arrow: ({ size = 22, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M4 12h15M14 7l5 5-5 5" /></svg>),
  up: ({ size = 18, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M12 19V6M6 11l6-6 6 6" /></svg>),
  plus: ({ size = 18, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M12 5v14M5 12h14" /></svg>),
  bag: ({ size = 18, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><rect x="6" y="8" width="12" height="12" rx="2" /><path d="M9 8V5h6v3M10 12v4M14 12v4" /></svg>),
  copy: ({ size = 16, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M5 15V5h10" /></svg>),
  share: ({ size = 16, className, stroke = "currentColor" }: IconProps) => (<svg {...base(size)} stroke={stroke} className={className} aria-hidden><path d="M12 4v11M7 9l5-5 5 5M5 14v5h14v-5" /></svg>),
  /** The Planner's mark: a route between two stops. */
  planner: ({ size = 18, className, stroke = "currentColor" }: IconProps) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" className={className} aria-hidden><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18c7 0 1-12 8-12" /></svg>),
};

export function PlannerBadge({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex flex-none items-center justify-center rounded-full border border-line bg-white" style={{ width: size, height: size }}>
      <Icon.planner size={Math.round(size * 0.55)} />
    </span>
  );
}

// ---------------------------------------------------------------- avatars

const SHAPES: Record<MemberId, { radius: string; bg: string; border: string; fg: string; inset?: number; rotate?: boolean; name: string }> = {
  A: { radius: "50%", bg: "#15191A", border: "#15191A", fg: "#FFFFFF", name: "Circle" },
  B: { radius: "30%", bg: "#FFFFFF", border: "#15191A", fg: "#15191A", name: "Squircle" },
  C: { radius: "50% 50% 15% 15%", bg: "#D7EBE6", border: "#0F4F47", fg: "#0F4F47", name: "Arch" },
  D: { radius: "50% 12.5%", bg: "#15191A", border: "#15191A", fg: "#FFFFFF", name: "Leaf" },
  E: { radius: "12.5%", bg: "#FFFFFF", border: "#15191A", fg: "#15191A", inset: 0.15, rotate: true, name: "Diamond" },
};

/** Identity by shape and letter, never by colour. */
export function Avatar({ id, size = 36, editing, dashed, title }: { id: MemberId; size?: number; editing?: boolean; dashed?: boolean; title?: string }) {
  const sh = SHAPES[id];
  const inset = sh.inset ? Math.round(size * sh.inset) : 0;
  return (
    <span className="relative inline-block flex-none" style={{ width: size, height: size }} title={title} aria-label={title ?? `Member ${id}`} role="img">
      <span
        className="absolute box-border"
        style={{
          inset,
          borderRadius: sh.radius,
          background: dashed ? "transparent" : sh.bg,
          border: `1.5px ${dashed ? "dashed" : "solid"} ${dashed ? "#7C8482" : sh.border}`,
          transform: sh.rotate ? "rotate(45deg)" : undefined,
        }}
      />
      <span
        className="absolute inset-0 flex items-center justify-center font-semibold leading-none"
        style={{ color: dashed ? "#5B6462" : sh.fg, fontSize: Math.round(size * (sh.rotate ? 0.36 : 0.42)) }}
        aria-hidden
      >
        {id}
      </span>
      {editing && <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-2 border-paper bg-patina" />}
    </span>
  );
}

// -------------------------------------------------------------- typography

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-[11px] font-semibold uppercase tracking-[0.1em] text-muted ${className}`}>{children}</p>;
}

export function H1({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h1 className={`text-[30px] font-medium leading-[1.08] tracking-[-0.02em] text-ink lg:text-[38px] ${className}`}>{children}</h1>;
}

export function TripName({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-serif italic ${className}`}>{children}</span>;
}

export function Sub({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-[15px] leading-snug text-muted ${className}`}>{children}</p>;
}

// ------------------------------------------------------------------- shell

/** Mobile top bar: back chevron + serif trip name. Hidden on laptop (the sidebar shows it). */
export function TopBar({ title, back = "/", close, right }: { title: ReactNode; back?: string | null; close?: boolean; right?: ReactNode }) {
  const router = useRouter();
  return (
    <div className="flex h-12 items-center justify-between lg:hidden">
      {back !== null ? (
        <button type="button" onClick={() => (window.history.length > 1 ? router.back() : router.push(back))} className="-ml-2 flex h-11 w-11 items-center justify-center" aria-label={close ? "Close" : "Back"}>
          {close ? <Icon.close /> : <Icon.back />}
        </button>
      ) : (
        <span className="w-11" />
      )}
      <span className="font-serif text-[19px] italic">{title}</span>
      <span className="flex min-w-11 justify-end">{right}</span>
    </div>
  );
}

export function Screen({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className={`mx-auto flex w-full flex-col gap-4 px-4 pb-36 pt-2 lg:gap-5 lg:px-10 lg:pb-16 lg:pt-10 ${wide ? "lg:max-w-[1040px]" : "lg:max-w-[720px]"}`}>{children}</div>;
}

/** The screen's main action: pinned above the tab bar on phones, inline on laptop. */
export function BottomCTA({ children, note, tabs = false }: { children: ReactNode; note?: ReactNode; tabs?: boolean }) {
  return (
    <div className={`fixed inset-x-0 z-20 bg-gradient-to-t from-paper via-paper/95 to-paper/0 px-4 pb-4 pt-6 lg:static lg:z-auto lg:bg-none lg:px-0 lg:pb-0 lg:pt-2 ${tabs ? "bottom-[76px]" : "bottom-0 pb-[max(1rem,env(safe-area-inset-bottom))]"}`}>
      <div className="mx-auto flex max-w-[560px] flex-col gap-2 lg:mx-0 lg:max-w-none">
        {children}
        {note && <p className="text-center text-[12px] text-muted lg:text-left">{note}</p>}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- controls

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "dark"; size?: "lg" | "md" | "sm" };

export function Btn({ variant = "primary", size = "lg", className = "", ...rest }: BtnProps) {
  const v =
    variant === "primary"
      ? "bg-patina text-white hover:bg-deep"
      : variant === "dark"
        ? "bg-ink text-white hover:bg-black"
        : variant === "secondary"
          ? "border border-ink bg-white text-ink hover:bg-paper"
          : "text-ink underline-offset-4 hover:underline";
  const s = size === "lg" ? "h-[52px] px-6 text-[16px]" : size === "md" ? "h-11 px-5 text-[15px]" : "h-9 px-4 text-[13.5px]";
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${v} ${s} ${className}`}
    />
  );
}

export function LinkBtn({ href, children, variant = "primary", className = "" }: { href: string; children: ReactNode; variant?: "primary" | "secondary"; className?: string }) {
  const v = variant === "primary" ? "bg-patina text-white hover:bg-deep" : "border border-ink bg-white text-ink hover:bg-paper";
  return (
    <Link href={href} className={`inline-flex h-[52px] items-center justify-center gap-2 rounded-full px-6 text-[16px] font-semibold transition-colors ${v} ${className}`}>
      {children}
    </Link>
  );
}

export function Chip({ active, children, onClick, className = "" }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-10 items-center justify-center rounded-full px-4 text-[14.5px] transition-colors ${active ? "border-[1.5px] border-patina font-semibold text-patina" : "border border-line bg-white text-ink hover:border-ink"} ${className}`}
    >
      {children}
    </button>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[30px] w-[52px] flex-none rounded-full border transition-colors ${on ? "border-patina bg-patina" : "border-subtle bg-canvas"}`}
    >
      <span className={`absolute top-[2px] h-6 w-6 rounded-full border border-line bg-white shadow-sm transition-all ${on ? "left-[24px]" : "left-[2px]"}`} />
    </button>
  );
}

// ------------------------------------------------------------------ surfaces

export function Card({ children, className = "", tone = "white" }: { children: ReactNode; className?: string; tone?: "white" | "mist" | "paper" | "dashed" }) {
  const t =
    tone === "mist"
      ? "border border-patina bg-mist"
      : tone === "paper"
        ? "border border-line bg-paper"
        : tone === "dashed"
          ? "border border-dashed border-subtle bg-white"
          : "border border-line bg-white";
  return <div className={`rounded-[14px] ${t} ${className}`}>{children}</div>;
}

/** Status tags from the legend. */
export function Tag({ kind, children }: { kind: "agreed" | "proposed" | "decision" | "booked" | "progress" | "dark" | "mist" | "outline"; children: ReactNode }) {
  if (kind === "agreed")
    return (<span className="inline-flex items-center gap-1 text-[12px] font-semibold text-deep"><Icon.check size={13} />{children}</span>);
  if (kind === "decision" || kind === "dark")
    return (<span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11.5px] font-semibold text-white">{kind === "decision" && <Icon.alert size={12} />}{children}</span>);
  if (kind === "booked" || kind === "mist") return <span className="inline-flex items-center rounded-full bg-mist px-2.5 py-1 text-[12px] font-semibold text-deep">{children}</span>;
  if (kind === "progress" || kind === "outline") return <span className="inline-flex items-center rounded-full border border-ink px-2.5 py-0.5 text-[12px] font-semibold text-ink">{children}</span>;
  return <span className="text-[12px] font-semibold text-muted">{children}</span>;
}

/** Money pills: never red or green; words carry the meaning. */
export function MoneyPill({ kind, children }: { kind: "owe" | "back" | "settled"; children: ReactNode }) {
  const c = kind === "owe" ? "border border-ink text-ink" : kind === "back" ? "bg-mist text-deep" : "bg-canvas text-muted";
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${c}`}>{children}</span>;
}

/** Signature: ticket perforation between time and details. */
export function Ticket({ time, sub, children, tone = "white", className = "" }: { time: ReactNode; sub?: ReactNode; children: ReactNode; tone?: "white" | "mist" | "dashed"; className?: string }) {
  const t = tone === "mist" ? "border-patina bg-mist" : tone === "dashed" ? "border-dashed border-subtle bg-white" : "border-line bg-white";
  return (
    <div className={`flex items-stretch rounded-[14px] border ${t} ${className}`}>
      <div className="flex w-[68px] flex-none flex-col items-center justify-center py-3 text-center">
        <span className="text-[16px] font-semibold tabular-nums">{time}</span>
        {sub && <span className="mt-0.5 text-[12px] text-muted">{sub}</span>}
      </div>
      <div className="relative border-l-[1.5px] border-dashed border-line">
        <span className="absolute -left-[8px] -top-[8px] h-[14px] w-[14px] rounded-full border border-line bg-paper" />
        <span className="absolute -bottom-[8px] -left-[8px] h-[14px] w-[14px] rounded-full border border-line bg-paper" />
      </div>
      <div className="min-w-0 flex-1 px-4 py-3">{children}</div>
    </div>
  );
}

export function VoteBar({ f, a, total = 5 }: { f: number; a: number; total?: number }) {
  return (
    <span className="inline-flex gap-[3px]" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-[6px] w-[13px] rounded-full ${i < f ? "bg-ink" : i < f + a ? "border border-ink bg-white" : "bg-line"}`} />
      ))}
    </span>
  );
}

export function Row({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex items-center justify-between gap-3 ${className}`}>{children}</div>;
}

export function Sample({ children = "Sample" }: { children?: ReactNode }) {
  return <span className="whitespace-nowrap rounded-full border border-dashed border-subtle px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-subtle">{children}</span>;
}

/** window.location.origin after mount (empty during server render). */
export function useOrigin(): string {
  return useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
}
