/**
 * DashKit — shared visual primitives for the Amana operations console.
 * ---------------------------------------------------------------------
 * A small, opinionated design system so every surface on the dashboard
 * shares one rhythm instead of re-inventing spacing / radii / weights.
 *
 * The rules encoded here (do not fight them per-panel):
 *   RADII      exactly three — 22px (panels) · 12px (controls) · full (pills)
 *   ELEVATION  hairline borders do the work; shadow only appears on hover
 *   WEIGHTS    800 hero · 600 titles+values · 500 body · 400 secondary
 *   NUMBERS    every figure is tabular + slashed-zero so values never jitter
 *   SEMANTICS  deltas always carry an arrow glyph, never colour alone (WCAG 1.4.1)
 *   TYPE SCALE 10 · 11 · 13 · 15 · 18 · 22 · 26 · 38 — nothing in between
 */

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────
   FORMATTERS — single source of truth for every figure on the page.
   Currency is ETB (the previous build leaked "$" into campaigns + axes).
   ──────────────────────────────────────────────────────────────────────── */

export const formatBr = (n: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n || 0));

export const formatEtb = (n: number) => `ETB ${formatBr(n)}`;

/** Compact axis / chip form: 1.2k, 34k, 1.4M — keeps chart gutters narrow. */
export const formatCompact = (n: number) => {
  const v = Math.abs(n || 0);
  if (v >= 1_000_000) return `${(n / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)}M`;
  if (v >= 1_000) return `${(n / 1_000).toFixed(v >= 10_000 ? 0 : 1)}k`;
  return formatBr(n);
};

export const formatEtbCompact = (n: number) => `ETB ${formatCompact(n)}`;

export const signedPercent = (n: number | undefined | null) => {
  if (n === undefined || n === null || Number.isNaN(n)) return "0%";
  return `${n > 0 ? "+" : ""}${n}%`;
};

/** Relative time ("2h ago", "Yesterday") from an ISO timestamp or null. */
export const timeAgo = (value?: string | null) => {
  if (!value) return "Recent";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return String(value);
  const mins = Math.round((Date.now() - time) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString();
};

/* ────────────────────────────────────────────────────────────────────────
   TONE SYSTEM — five semantic channels, one meaning each.
   primary = money/health · amber = patronage · rose = urgency
   emerald = live/verified · sky = reach
   ──────────────────────────────────────────────────────────────────────── */

export type Tone = "primary" | "amber" | "rose" | "emerald" | "sky";

interface ToneSpec {
  /** foreground text, contrast-checked in both themes */
  text: string;
  /** icon chip surface */
  chip: string;
  /** low-emphasis chip/pill surface */
  soft: string;
  /** hairline used for the panel accent + hover border */
  line: string;
  hoverBorder: string;
  /** focus ring, kept identical in shape across tones */
  ring: string;
  /** raw colour for canvas/SVG (recharts can't read Tailwind classes) */
  stroke: string;
}

export const TONE: Record<Tone, ToneSpec> = {
  primary: {
    text: "text-primary",
    chip: "bg-primary/12 text-primary",
    soft: "bg-primary/10 text-primary",
    line: "from-primary/70",
    hoverBorder: "hover:border-primary/40",
    ring: "focus-visible:ring-primary/45",
    stroke: "hsl(var(--primary))",
  },
  amber: {
    text: "text-amber-600 dark:text-amber-400",
    chip: "bg-amber-500/14 text-amber-600 dark:text-amber-400",
    soft: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    line: "from-amber-500/70",
    hoverBorder: "hover:border-amber-500/40",
    ring: "focus-visible:ring-amber-500/45",
    stroke: "#d97706",
  },
  rose: {
    text: "text-rose-600 dark:text-rose-400",
    chip: "bg-rose-500/14 text-rose-600 dark:text-rose-400",
    soft: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    line: "from-rose-500/70",
    hoverBorder: "hover:border-rose-500/40",
    ring: "focus-visible:ring-rose-500/45",
    stroke: "#e11d48",
  },
  emerald: {
    text: "text-emerald-600 dark:text-emerald-400",
    chip: "bg-emerald-500/14 text-emerald-600 dark:text-emerald-400",
    soft: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    line: "from-emerald-500/70",
    hoverBorder: "hover:border-emerald-500/40",
    ring: "focus-visible:ring-emerald-500/45",
    stroke: "#059669",
  },
  sky: {
    text: "text-sky-600 dark:text-sky-400",
    chip: "bg-sky-500/14 text-sky-600 dark:text-sky-400",
    soft: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    line: "from-sky-500/70",
    hoverBorder: "hover:border-sky-500/40",
    ring: "focus-visible:ring-sky-500/45",
    stroke: "#0284c7",
  },
};

/** One focus treatment for the entire page — never per-component guesswork. */
export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ────────────────────────────────────────────────────────────────────────
   MOTION — read the preference live, not once at module scope.
   The previous build captured it at import time, so a user toggling
   "reduce motion" mid-session kept getting animation.
   ──────────────────────────────────────────────────────────────────────── */

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

/**
 * Counts a figure up to its target by writing straight to the DOM node, so a
 * 900ms animation costs zero React re-renders. Paired with `.num`
 * (tabular-nums) the box never reflows mid-count.
 */
export function useCountUp(
  value: number,
  format: (n: number) => string,
  enabled = true
) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = previous.current;
    const to = Number.isFinite(value) ? value : 0;
    previous.current = to;

    if (!enabled || prefersReducedMotion() || from === to) {
      el.textContent = format(to);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // power3.out
      el.textContent = format(from + (to - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, enabled, format]);

  return ref;
}

/* ────────────────────────────────────────────────────────────────────────
   TYPOGRAPHY ATOMS
   ──────────────────────────────────────────────────────────────────────── */

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground",
        className
      )}
    >
      {children}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   DELTA — sign + arrow + value. Colour is decoration, never the message.
   ──────────────────────────────────────────────────────────────────────── */

export function Delta({
  value,
  suffix = "%",
  label,
  className,
}: {
  value?: number | null;
  suffix?: string;
  /** overrides the numeric rendering, e.g. "12 new" */
  label?: string;
  className?: string;
}) {
  const n = value ?? 0;
  const dir = n > 0 ? "up" : n < 0 ? "down" : "flat";
  const Icon = dir === "up" ? ArrowUpRight : dir === "down" ? ArrowDownRight : Minus;
  const skin =
    dir === "up"
      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
      : dir === "down"
      ? "bg-rose-500/12 text-rose-700 dark:text-rose-400"
      : "bg-muted text-muted-foreground";

  return (
    <span
      className={cn(
        "num inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none",
        skin,
        className
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label ?? `${Math.abs(n)}${suffix}`}
      <span className="sr-only">
        {dir === "up" ? " increase" : dir === "down" ? " decrease" : " no change"}
      </span>
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   SPARKLINE — 28px of context under every KPI. Purely decorative,
   so it is hidden from assistive tech (the figure above already says it).
   ──────────────────────────────────────────────────────────────────────── */

export function Sparkline({
  data,
  tone = "primary",
  height = 30,
  id,
}: {
  data: number[];
  tone?: Tone;
  height?: number;
  id: string;
}) {
  if (!data || data.length < 2) return null;
  const rows = data.map((v, i) => ({ i, v }));
  const stroke = TONE[tone].stroke;

  return (
    <div style={{ height }} aria-hidden="true" className="pointer-events-none w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={1.75}
            fill={`url(#spark-${id})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   STAT TILE — the KPI unit. Left tone rail, eyebrow, counted figure,
   delta chip, and a sparkline bleeding into the bottom corners.
   ──────────────────────────────────────────────────────────────────────── */

export function StatTile({
  label,
  value,
  format,
  icon: Icon,
  tone = "primary",
  delta,
  deltaLabel,
  spark,
  footnote,
  animate = true,
  onClick,
  id,
}: {
  label: string;
  value: number;
  format: (n: number) => string;
  icon: LucideIcon;
  tone?: Tone;
  delta?: number;
  deltaLabel?: string;
  spark?: number[];
  footnote?: string;
  animate?: boolean;
  onClick?: () => void;
  id: string;
}) {
  const t = TONE[tone];
  const numRef = useCountUp(value, format, animate);
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "stat-tile group/tile relative isolate flex min-w-[172px] snap-start flex-col overflow-hidden",
        "rounded-[18px] border border-border/60 bg-card text-left",
        "shadow-[0_1px_2px_hsl(200_25%_15%/0.04)] transition-[box-shadow,border-color,transform] duration-300",
        "hover:-translate-y-[2px] hover:shadow-[0_14px_32px_-18px_hsl(200_25%_15%/0.35)]",
        t.hoverBorder,
        onClick && cn("cursor-pointer active:translate-y-0", focusRing, t.ring)
      )}
    >
      {/* tone rail — the only place a metric declares its channel */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-gradient-to-b to-transparent opacity-80",
          t.line
        )}
      />

      <div className="flex items-start justify-between gap-2 px-4 pt-3.5">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "grid h-7 w-7 shrink-0 place-items-center rounded-[9px]",
              t.chip
            )}
          >
            <Icon className="h-[15px] w-[15px]" aria-hidden="true" />
          </span>
          <Eyebrow className="pt-px">{label}</Eyebrow>
        </div>
        {(delta !== undefined || deltaLabel) && (
          <Delta value={delta} label={deltaLabel} />
        )}
      </div>

      <div className="px-4 pb-1 pt-2">
        <p className="num text-[22px] font-semibold leading-none tracking-[-0.02em] text-foreground sm:text-[25px]">
          <span ref={numRef}>{format(value)}</span>
        </p>
        {footnote && (
          <p className="mt-1.5 text-[11px] font-normal leading-tight text-muted-foreground">
            {footnote}
          </p>
        )}
      </div>

      {spark && spark.length > 1 && (
        <div className="mt-auto -mb-px opacity-70 transition-opacity duration-300 group-hover/tile:opacity-100">
          <Sparkline data={spark} tone={tone} id={id} />
        </div>
      )}
    </Tag>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   PANEL — every bento cell. One shell, one radius, one hover behaviour.
   ──────────────────────────────────────────────────────────────────────── */

export function Panel({
  children,
  className,
  tone,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  /** paints the 1px top accent + faint corner bloom */
  tone?: Tone;
  interactive?: boolean;
}) {
  const t = tone ? TONE[tone] : null;
  return (
    <section
      className={cn(
        "dash-panel group/panel relative isolate flex flex-col overflow-hidden rounded-[22px]",
        "border border-border/60 bg-card",
        "shadow-[0_1px_2px_hsl(200_25%_15%/0.04)]",
        "transition-[box-shadow,border-color] duration-300",
        interactive && "hover:shadow-[0_18px_44px_-26px_hsl(200_25%_15%/0.4)]",
        t?.hoverBorder,
        className
      )}
    >
      {t && (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-x-0 top-0 h-px bg-gradient-to-r via-transparent to-transparent",
              t.line
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-[0.07] blur-2xl",
              t.chip
            )}
          />
        </>
      )}
      {children}
    </section>
  );
}

export function PanelHeader({
  icon: Icon,
  title,
  subtitle,
  tone = "primary",
  badge,
  actions,
  className,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  tone?: Tone;
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  const t = TONE[tone];
  return (
    <header
      className={cn(
        "relative z-10 flex flex-wrap items-start justify-between gap-x-3 gap-y-2 px-5 pt-5 sm:px-6 sm:pt-5",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", t.chip)}
        >
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              {title}
            </h2>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-0.5 truncate text-[11px] font-normal text-muted-foreground">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

export function PanelFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <footer
      className={cn(
        "relative z-10 mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-5 py-3 sm:px-6",
        className
      )}
    >
      {children}
    </footer>
  );
}

/** Low-emphasis pill used for counts, tiers, statuses. */
export function Chip({
  children,
  tone = "primary",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]",
        TONE[tone].soft,
        className
      )}
    >
      {children}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   PROGRESS METER — a real progressbar, announced properly.
   ──────────────────────────────────────────────────────────────────────── */

export function ProgressMeter({
  value,
  label,
  tone = "primary",
  className,
}: {
  /** 0-100 */
  value: number;
  label: string;
  tone?: Tone;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-muted",
        className
      )}
    >
      <span
        className={cn(
          "absolute inset-y-0 left-0 rounded-full bg-gradient-to-r to-transparent",
          TONE[tone].line
        )}
        style={{
          width: `${pct}%`,
          backgroundImage: `linear-gradient(90deg, ${TONE[tone].stroke}, ${TONE[tone].stroke}CC)`,
          transition: "width 900ms cubic-bezier(0.16,1,0.3,1)",
        }}
      />
    </div>
  );
}

/** Two-segment share bar (e.g. monetary vs in-kind) with a legend. */
export function SplitBar({
  segments,
  className,
}: {
  segments: { label: string; pct: number; tone: Tone }[];
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
        {segments.map((s) => (
          <span
            key={s.label}
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{
              width: `${s.pct}%`,
              backgroundColor: TONE[s.tone].stroke,
              transition: "width 900ms cubic-bezier(0.16,1,0.3,1)",
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {segments.map((s) => (
          <span
            key={s.label}
            className="inline-flex items-center gap-1.5 text-[11px] font-normal text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: TONE[s.tone].stroke }}
            />
            {s.label}
            <strong className="num font-semibold text-foreground">{s.pct}%</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   AVATAR — initials with a tone ring. Never a raster asset.
   ──────────────────────────────────────────────────────────────────────── */

export function Initials({
  name,
  fallback,
  tone = "amber",
  size = 38,
}: {
  name?: string;
  fallback?: string;
  tone?: Tone;
  size?: number;
}) {
  const initials =
    fallback ||
    (name || "")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() ||
    "D";

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn(
        "grid shrink-0 place-items-center rounded-full text-[12px] font-semibold tracking-[0.02em]",
        "ring-1 ring-inset",
        TONE[tone].chip,
        tone === "amber" ? "ring-amber-500/30" : "ring-border/60"
      )}
    >
      {initials}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   SEGMENTED CONTROL — one sliding indicator instead of five colour swaps.
   Keyboard: roving tabindex + arrow keys, per WAI-ARIA tabs pattern.
   ──────────────────────────────────────────────────────────────────────── */

export interface SegmentItem<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  count?: number;
  tone?: Tone;
}

export function SegmentedControl<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  size = "md",
  idPrefix,
  className,
}: {
  items: SegmentItem<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  /** links tab → tabpanel for assistive tech */
  idPrefix?: string;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const list = listRef.current;
      if (!list) return;
      const active = list.querySelector<HTMLElement>('[data-active="true"]');
      if (!active) return;
      setRect({ left: active.offsetLeft, width: active.offsetWidth });
    };
    measure();
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [value, items.length]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const i = items.findIndex((it) => it.value === value);
    const next = items[(i + dir + items.length) % items.length];
    onChange(next.value);
    requestAnimationFrame(() => {
      listRef.current
        ?.querySelector<HTMLElement>(`[data-value="${next.value}"]`)
        ?.focus();
    });
  };

  const pad = size === "sm" ? "px-2.5 py-1.5" : "px-3 py-2";
  const text = size === "sm" ? "text-[11px]" : "text-[12px]";

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={cn(
        "scrollbar-none relative flex items-center gap-0.5 overflow-x-auto rounded-xl border border-border/60 bg-muted/50 p-1",
        className
      )}
    >
      {/* sliding indicator — spring-ish ease, transform only (no layout thrash) */}
      {rect && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1 z-0 rounded-[9px] bg-card shadow-[0_1px_3px_hsl(200_25%_15%/0.12)] ring-1 ring-border/50 motion-reduce:transition-none"
          style={{
            left: rect.left,
            width: rect.width,
            transition: "left 380ms cubic-bezier(0.32,0.72,0,1), width 380ms cubic-bezier(0.32,0.72,0,1)",
          }}
        />
      )}

      {items.map((item) => {
        const active = item.value === value;
        const Icon = item.icon;
        const t = TONE[item.tone ?? "primary"];
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            data-value={item.value}
            data-active={active}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            {...(idPrefix
              ? { id: `${idPrefix}-tab-${item.value}`, "aria-controls": `${idPrefix}-panel-${item.value}` }
              : {})}
            onClick={() => onChange(item.value)}
            className={cn(
              "relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[9px] font-semibold transition-colors duration-200",
              pad,
              text,
              focusRing,
              t.ring,
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {Icon && (
              <Icon
                className={cn("h-3.5 w-3.5 transition-colors", active && t.text)}
                aria-hidden="true"
              />
            )}
            {item.label}
            {item.count !== undefined && item.count > 0 && (
              <span
                className={cn(
                  "num ml-0.5 rounded-full px-1.5 py-px text-[10px] font-semibold leading-tight",
                  active ? t.soft : "bg-border/60 text-muted-foreground"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   EMPTY STATE — never a bare sentence in the middle of a card.
   ──────────────────────────────────────────────────────────────────────── */

export function EmptyState({
  icon: Icon,
  title,
  hint,
  tone = "emerald",
  className,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/70 px-4 py-8 text-center",
        className
      )}
    >
      <span
        className={cn("grid h-9 w-9 place-items-center rounded-full", TONE[tone].chip)}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="text-[13px] font-semibold text-foreground">{title}</p>
      {hint && (
        <p className="max-w-[26ch] text-[11px] font-normal leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   SKELETON — mirrors the real layout 1:1 so nothing shifts on hydrate
   (the old skeleton was a different shape → visible CLS on every load).
   ──────────────────────────────────────────────────────────────────────── */

const Bone = ({ className }: { className?: string }) => (
  <div className={cn("skeleton-shimmer rounded-xl bg-muted/70", className)} />
);

export function DashboardSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-[1400px] space-y-5 px-3 pb-28 pt-4 sm:px-6 sm:pb-12 lg:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading dashboard metrics</span>

      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Bone className="h-5 w-48" />
          <Bone className="h-3 w-64" />
        </div>
        <Bone className="h-9 w-28 rounded-full" />
      </div>

      <Bone className="h-[248px] w-full rounded-[26px] sm:h-[220px]" />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="h-[132px] rounded-[18px]" />
        ))}
      </div>

      <Bone className="h-11 w-full max-w-xl rounded-xl" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Bone className="h-[420px] rounded-[22px] lg:col-span-7" />
        <Bone className="h-[420px] rounded-[22px] lg:col-span-5" />
        <Bone className="h-[300px] rounded-[22px] lg:col-span-4" />
        <Bone className="h-[300px] rounded-[22px] lg:col-span-4" />
        <Bone className="h-[300px] rounded-[22px] lg:col-span-4" />
      </div>
    </div>
  );
}
