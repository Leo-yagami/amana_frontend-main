/**
 * MobileHero: the first screen below lg.
 * One figure, one trend you can scrub, three ledger rows, one action.
 *
 * Self-contained on purpose: its own mh-* CSS, a CSS entrance that runs once per mount
 * (Sync and refetches never replay it), and no GSAP. The root keeps the `ops-mh` class so
 * the `.ops-first` breakpoint rules in OPS_CSS still hide the desktop hero below lg.
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as RKeyboardEvent,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus, RefreshCw } from "lucide-react";
import { formatBr, formatEtb, formatEtbCompact } from "@/components/dashboard/DashKit";
import { cn } from "@/lib/utils";

export type Timeframe = "week" | "month";
export type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

export type MobileHeroProps = {
  firstName: string;
  timeframe: Timeframe;
  onTimeframe: (t: Timeframe) => void;
  amount: number;
  donors: number;
  families: number;
  urgent: number;
  retention?: number;
  series: TrendRow[];
  donateUrl: string;
  lastSynced: Date;
  syncing: boolean;
  onSync: () => void;
  onScrubTick?: () => void;
};

type LedgerRow = {
  key: string;
  to: string;
  value: string;
  tone: "donor" | "family" | "urgent" | "calm";
  title: string;
  sub: ReactNode;
};

const SPARK_H = 52;
const PAD_X = 6;
const PAD_TOP = 8;
const PAD_BOTTOM = 6;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const FIG_RE = /^(\D*?)(\d[\d.,]*[kKmMbB]?)(.*)$/;
const INTRO_WINDOW_MS = 5 * 60 * 1000;
let lastIntroAt = 0; // module scope: survives route changes, resets on full reload
const TF_OPTIONS: { value: Timeframe; label: string }[] = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
];

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
const stepStyle = (i: number) => ({ "--i": i }) as CSSProperties;

/** One odometer column. The transform is driven by `armed`, so the digits roll from 0 on arrival
 *  and retarget with a CSS transition when the value changes while scrubbing. */
function Roll({ d, order, armed }: { d: number; order: number; armed: boolean }) {
  return (
    <span className="mh-roll">
      <span
        className="mh-strip"
        style={{ transform: `translate3d(0, ${armed ? -d : 0}em, 0)`, "--o": order } as CSSProperties}
      >
        {DIGITS.map((n) => (
          <i key={n}>{n}</i>
        ))}
      </span>
    </span>
  );
}

/** "ETB 12.4K": small unit, rolling digits, static glyphs. Never re-formats the text. */
function RollingNumber({ text, armed, className }: { text: string; armed: boolean; className?: string }) {
  const m = FIG_RE.exec(text);
  if (!m) return <span className={className}>{text}</span>;
  const lead = m[1].trim();
  const tail = m[3].trim();
  const body = Array.from(m[2]);
  return (
    <span className={cn("mh-n", className)} style={{ "--n": body.length } as CSSProperties}>
      <span className="sr-only">{text}</span>
      <span className="mh-n-vis" aria-hidden="true">
        {lead && <span className="mh-cur">{lead}</span>}
        {body.map((c, i) =>
          /\d/.test(c) ? (
            <Roll key={i} d={Number(c)} order={i} armed={armed} />
          ) : (
            <span key={i} className="mh-glyph">
              {c}
            </span>
          )
        )}
        {tail && <span className="mh-cur mh-cur-tail">{tail}</span>}
      </span>
    </span>
  );
}

function MiniRing({ pct }: { pct: number }) {
  const r = 5;
  return (
    <svg viewBox="0 0 14 14" className="mh-ring" aria-hidden="true">
      <circle cx="7" cy="7" r={r} fill="none" strokeWidth="2" className="mh-track" />
      {pct > 0 && (
        <circle
          cx="7"
          cy="7"
          r={r}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${pct} 100`}
          transform="rotate(-90 7 7)"
          className="mh-arc"
        />
      )}
    </svg>
  );
}

/** Quadratic midpoints: smooth through the data, no overshoot below the baseline. */
function smoothPath(p: [number, number][]) {
  if (p.length < 2) return "";
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    d += `Q${p[i][0]},${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`;
  }
  const last = p[p.length - 1];
  return `${d}L${last[0]},${last[1]}`;
}

/** The trend as a hairline you can scrub. Pointer, touch and keyboard all drive `active`. */
function Spark({
  rows,
  active,
  onActive,
  onTick,
  timeframe,
}: {
  rows: TrendRow[];
  active: number | null;
  onActive: (i: number | null) => void;
  onTick?: () => void;
  timeframe: Timeframe;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);
  const [width, setWidth] = useState(320);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(160, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Never leave a scrub hanging when the window blurs or the tab hides.
  useEffect(() => {
    const reset = () => {
      pressed.current = false;
      onActive(null);
    };
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [onActive]);

  const n = rows.length;
  const max = Math.max(...rows.map((r) => r.amount || 0));
  const pts: [number, number][] = rows.map((r, i) => [
    PAD_X + (i / (n - 1)) * (width - PAD_X * 2),
    max ? PAD_TOP + (1 - (r.amount || 0) / max) * (SPARK_H - PAD_TOP - PAD_BOTTOM) : SPARK_H - PAD_BOTTOM,
  ]);
  const idx = active ?? n - 1;
  const [cx, cy] = pts[idx];

  const indexAt = (e: RPointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - box.left - PAD_X) / Math.max(1, box.width - PAD_X * 2);
    return Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
  };
  const scrubTo = (i: number) => {
    if (i === active) return;
    onTick?.();
    onActive(i);
  };

  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    const cur = active ?? n - 1;
    const map: Record<string, number | null> = {
      ArrowLeft: cur - 1,
      ArrowRight: cur + 1,
      Home: 0,
      End: n - 1,
      Escape: null,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const v = map[e.key];
    onActive(v === null ? null : Math.max(0, Math.min(n - 1, v)));
  };

  return (
    <div
      ref={ref}
      className="mh-spark"
      data-active={active !== null ? "" : undefined}
      role="slider"
      tabIndex={0}
      aria-label={timeframe === "week" ? "Giving by day" : "Giving by week"}
      aria-valuemin={0}
      aria-valuemax={n - 1}
      aria-valuenow={idx}
      aria-valuetext={`${rows[idx].name}: ${formatEtb(rows[idx].amount)}`}
      onKeyDown={onKey}
      onBlur={() => onActive(null)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        pressed.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        scrubTo(indexAt(e));
      }}
      onPointerMove={(e) => {
        if (pressed.current || e.pointerType === "mouse") scrubTo(indexAt(e));
      }}
      onPointerUp={(e) => {
        pressed.current = false;
        if (e.pointerType !== "mouse") onActive(null);
      }}
      onPointerCancel={() => {
        pressed.current = false;
        onActive(null);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse" && !pressed.current) onActive(null);
      }}
    >
      <svg width={width} height={SPARK_H} viewBox={`0 0 ${width} ${SPARK_H}`} aria-hidden="true" focusable="false">
        <line
          className="mh-spark-base"
          x1={PAD_X}
          x2={width - PAD_X}
          y1={SPARK_H - PAD_BOTTOM}
          y2={SPARK_H - PAD_BOTTOM}
        />
        {/* keyed by timeframe so the draw replays when the range changes */}
        <path key={timeframe} pathLength={1} className="mh-spark-line" d={smoothPath(pts)} />
        <line className="mh-spark-hair" x1={cx} x2={cx} y1={0} y2={SPARK_H} />
        <circle className="mh-spark-ping" cx={cx} cy={cy} r={4} />
        <circle className="mh-spark-dot" cx={cx} cy={cy} r={4} />
      </svg>
    </div>
  );
}

/** Two-way switch. The "on" copy of the labels is clipped to the active half, so the label colour flips under the thumb. */
function Segmented({ value, onChange }: { value: Timeframe; onChange: (v: Timeframe) => void }) {
  const n = TF_OPTIONS.length;
  const i = Math.max(0, TF_OPTIONS.findIndex((o) => o.value === value));
  const clip = `inset(0 ${((n - 1 - i) / n) * 100}% 0 ${(i / n) * 100}% round 999px)`;
  return (
    <div role="group" aria-label="Dashboard timeframe" className="mh-seg">
      {TF_OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          className="mh-seg-btn"
          aria-pressed={o.value === value}
          onClick={() => {
            if (o.value !== value) onChange(o.value);
          }}
        >
          {o.label}
        </button>
      ))}
      <span className="mh-seg-on" aria-hidden="true" style={{ clipPath: clip }}>
        {TF_OPTIONS.map((o) => (
          <span key={o.value} className="mh-seg-btn">
            {o.label}
          </span>
        ))}
      </span>
    </div>
  );
}

export function MobileHero({
  firstName,
  timeframe,
  onTimeframe,
  amount,
  donors,
  families,
  urgent,
  retention,
  series,
  donateUrl,
  lastSynced,
  syncing,
  onSync,
  onScrubTick,
}: MobileHeroProps) {
  const [active, setActive] = useState<number | null>(null);
  // Within the window, skip the entrance (route back-and-forth). Otherwise play it.
  const [still] = useState(() => Date.now() - lastIntroAt < INTRO_WINDOW_MS);
  const [armed, setArmed] = useState(still);

  useEffect(() => {
    if (!still) lastIntroAt = Date.now();
  }, [still]);

  // Digits paint at 0, then roll to their values on the second frame.
  useEffect(() => {
    if (armed) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setArmed(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [armed]);

  useEffect(() => {
    setActive(null);
  }, [timeframe]);

  const isWeek = timeframe === "week";
  const When = isWeek ? "This week" : "This month";
  const when = When.toLowerCase();
  const time = lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const row = active !== null ? series[active] : undefined;
  const first = series[0];
  const last = series[series.length - 1];
  const total = series.reduce((s, r) => s + (r.amount || 0), 0);
  const hasSeries = series.length > 1 && total > 0;
  const monetary = series.reduce((s, r) => s + (r.monetary || 0), 0);
  const inKind = series.reduce((s, r) => s + (r.inKind || 0), 0);
  const moneyPct = monetary + inKind > 0 ? Math.round((monetary / (monetary + inKind)) * 100) : 100;
  const change =
    hasSeries && first.amount > 0 ? Math.round(((last.amount - first.amount) / first.amount) * 100) : null;
  const trend = change === null ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";

  const figure = formatEtbCompact(row ? row.amount : amount);
  const pct = typeof retention === "number" ? Math.max(0, Math.min(100, Math.round(retention))) : null;

  const summary =
    `Your ${formatBr(donors)} active ${plural(donors, "donor", "donors")} ${donors === 1 ? "is" : "are"} supporting ` +
    `${formatBr(families)} ${plural(families, "family", "families")} ${when}. ${formatEtbCompact(amount)} came in. ` +
    (urgent > 0
      ? `${formatBr(urgent)} ${plural(urgent, "family", "families")} ${urgent === 1 ? "needs" : "need"} someone today.`
      : "No family is waiting for dispatch.");

  let caption: ReactNode;
  if (row) {
    caption = (
      <>
        <span className="mh-tag">{row.name}</span>
        <span>
          {formatEtbCompact(row.monetary)} money · {formatEtbCompact(row.inKind)} in-kind
        </span>
      </>
    );
  } else if (trend && change !== null) {
    caption = (
      <>
        <span className="mh-delta" data-dir={trend}>
          {change !== 0 && <ArrowUpRight aria-hidden="true" />}
          {change === 0 ? "Flat" : `${Math.abs(change)}% ${trend}`}
        </span>
        <span>since {first.name}</span>
      </>
    );
  } else {
    caption = (
      <span>{hasSeries ? (isWeek ? "Last 7 days" : "Last 4 weeks") : "No donations in this period yet"}</span>
    );
  }

  const ledger: LedgerRow[] = [
    {
      key: "donors",
      to: "/dashboard/donors",
      value: formatBr(donors),
      tone: "donor",
      title: plural(donors, "Active donor", "Active donors"),
      sub: pct !== null ? (
        <>
          <MiniRing pct={pct} />
          {pct}% retention
        </>
      ) : (
        When
      ),
    },
    {
      key: "families",
      to: "/dashboard/families",
      value: formatBr(families),
      tone: "family",
      title: plural(families, "Family supported", "Families supported"),
      sub: "Verified",
    },
    urgent > 0
      ? {
          key: "urgent",
          to: "/dashboard/families?urgency=critical",
          value: formatBr(urgent),
          tone: "urgent",
          title: urgent === 1 ? "Needs someone today" : "Need someone today",
          sub: "Review critical cases",
        }
      : {
          key: "urgent",
          to: "/dashboard/families",
          value: formatBr(0),
          tone: "calm",
          title: "No family waiting",
          sub: "Every critical case has an aid worker",
        },
  ];

  return (
    <section aria-labelledby="mh-h" className={cn("ops-mh", still && "mh-still")}>
      <h1 id="mh-h" className="sr-only">
        {summary}
      </h1>

      <header className="mh-mast mh-in" style={stepStyle(0)}>
        <p className="mh-greet">
          {greeting()}, {firstName}
        </p>
        <p className="mh-date">
          {new Date().toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}
        </p>
      </header>
      <div className="mh-rule mh-seam" aria-hidden="true" />

      <div className="mh-ctl mh-in" style={stepStyle(1)}>
        <Segmented
          value={timeframe}
          onChange={(t) => {
            if (t !== timeframe) onTimeframe(t);
          }}
        />
        <button
          type="button"
          className="mh-sync"
          data-busy={syncing ? "" : undefined}
          onClick={onSync}
          disabled={syncing}
          aria-label={syncing ? "Syncing dashboard data" : `Sync dashboard data. Last synced ${time}`}
        >
          <time dateTime={lastSynced.toISOString()}>{time}</time>
          <RefreshCw aria-hidden="true" />
        </button>
      </div>

      <div className="mh-lead">
        <p className="mh-eyebrow mh-in" style={stepStyle(2)}>
          <span className="mh-gem" aria-hidden="true" />
          Came in {when}
        </p>

        <Link
          to="/dashboard/donations"
          className="mh-fig-link mh-in"
          style={stepStyle(2)}
          aria-label={`${figure} ${row ? `on ${row.name}` : `came in ${when}`}. Open donations`}
        >
          <RollingNumber text={figure} armed={armed} className="mh-fig" />
        </Link>

        <p className="mh-caption mh-in" style={stepStyle(3)}>
          {caption}
        </p>

        <div className="mh-in" style={stepStyle(3)}>
          {hasSeries ? (
            <Spark
              rows={series}
              active={active}
              onActive={setActive}
              onTick={onScrubTick}
              timeframe={timeframe}
            />
          ) : (
            <div className="mh-spark mh-spark-empty" aria-hidden="true" />
          )}
        </div>

        {hasSeries && (
          <div className="mh-split mh-in" style={stepStyle(4)}>
            <span className="mh-split-bar" aria-hidden="true">
              <i style={{ width: `${moneyPct}%` }} />
            </span>
            <span>
              {moneyPct}% money · {100 - moneyPct}% in-kind
            </span>
          </div>
        )}
      </div>

      <ul className="mh-rows">
        {ledger.map((r, i) => (
          <li key={r.key} className="mh-in" style={stepStyle(5 + i)}>
            <Link to={r.to} className="mh-row" data-tone={r.tone}>
              <span className="mh-num">
                <RollingNumber text={r.value} armed={armed} />
              </span>
              <span className="min-w-0">
                <span className="mh-title">
                  <span className="mh-gem" aria-hidden="true" />
                  {r.title}
                </span>
                <span className="mh-sub">{r.sub}</span>
              </span>
              <ArrowUpRight className="mh-go" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mh-act mh-in" style={stepStyle(8)}>
        <Link to={donateUrl} className="mh-cta">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Record donation</span>
        </Link>
      </div>
    </section>
  );
}

/** Same bones as MobileHero, so the swap from skeleton to content doesn't jump. */
export function MobileHeroSkeleton() {
  return (
    <section className="ops-mh" aria-hidden="true">
      <div className="mh-mast">
        <div className="h-4 w-40 rounded-full bg-foreground/[0.08]" />
        <div className="h-3 w-16 rounded-full bg-foreground/[0.05]" />
      </div>
      <div className="mh-rule" />
      <div className="mh-ctl">
        <div className="h-11 w-[13.5rem] rounded-full bg-foreground/[0.06]" />
        <div className="h-3.5 w-20 rounded-full bg-foreground/[0.05]" />
      </div>
      <div className="mh-lead">
        <div className="mb-3 h-3 w-32 rounded-full bg-foreground/[0.06]" />
        <div className="h-24 w-[68%] rounded-2xl bg-foreground/[0.08]" />
        <div className="mt-3 h-3.5 w-44 rounded-full bg-foreground/[0.05]" />
        <div className="mt-3.5 h-[52px] w-full rounded-xl bg-foreground/[0.045]" />
      </div>
      <ul className="mh-rows">
        {[0, 1, 2].map((i) => (
          <li key={i} className="mh-row">
            <div className="ml-auto h-8 w-10 rounded-lg bg-foreground/[0.08]" />
            <div className="space-y-2">
              <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
              <div className="h-3 w-28 rounded-full bg-foreground/[0.05]" />
            </div>
            <div className="h-4 w-4 rounded bg-foreground/[0.05]" />
          </li>
        ))}
      </ul>
      <div className="mh-act">
        <div className="h-14 w-full rounded-2xl bg-foreground/[0.08]" />
      </div>
    </section>
  );
}

export const MOBILE_HERO_CSS = `
/* ═══ MobileHero (below lg only). Self-contained; reads .ops tokens from OPS_CSS. ═══ */
.ops-mh{
  --mh-out:cubic-bezier(.23,1,.32,1);
  --mh-drawer:cubic-bezier(.32,.72,0,1);
  --mh-money:#059669;
  --mh-cta:#047857;
  --mh-donor:#7c3aed;
  --mh-family:#0284c7;
  --mh-urgent:#e11d48;
  --mh-dash:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
  display:flex; flex-direction:column;
  width:100%; max-width:38rem; margin-inline:auto;
  padding:.25rem 0 1.75rem;
}
.dark .ops-mh{ --mh-money:#34d399; --mh-donor:#a78bfa; --mh-family:#38bdf8; --mh-urgent:#fb7185; }
@media (min-width:1024px){ .ops-mh{ display:none; } }
@media (max-width:1023.98px){ .ops-first > :not(.ops-mh){ display:none; } }

/* entrance: CSS, once per mount. "backwards" so the element returns to its base state afterwards,
   which keeps :active transforms working. */
@keyframes mh-rise{ from{ opacity:0; transform:translate3d(0,10px,0); } }
@keyframes mh-seam{ from{ transform:scaleX(0); } }
@keyframes mh-draw{ from{ stroke-dasharray:1; stroke-dashoffset:1; } to{ stroke-dasharray:1; stroke-dashoffset:0; } }
@keyframes mh-ring{ from{ stroke-dashoffset:100; } }
@keyframes mh-ping{ 0%{ opacity:0; transform:scale(1); } 15%{ opacity:.5; } 100%{ opacity:0; transform:scale(3.2); } }
@keyframes mh-gem{ 0%{ opacity:0; transform:scale(1); } 20%{ opacity:.7; } 100%{ opacity:0; transform:scale(3); } }
@keyframes mh-spin{ to{ transform:rotate(360deg); } }

.mh-in{ animation:mh-rise 560ms var(--mh-out) backwards; animation-delay:calc(var(--i,0) * 45ms); }
.mh-seam{ transform-origin:0 50%; animation:mh-seam 700ms var(--mh-out) 60ms backwards; }
.mh-spark-line{
  fill:none; stroke:var(--mh-money); stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round;
  animation:mh-draw 900ms var(--mh-out) 280ms backwards;
}
.mh-arc{ stroke:var(--mh-donor); animation:mh-ring 900ms var(--mh-out) 420ms backwards; }
.mh-track{ stroke:hsl(var(--foreground) / .14); }
.mh-still .mh-in, .mh-still .mh-seam, .mh-still .mh-spark-line, .mh-still .mh-arc,
.mh-still .mh-spark-ping, .mh-still .mh-row[data-tone="urgent"] .mh-gem::after{ animation:none; }

/* masthead, controls */
.mh-mast{ display:flex; align-items:baseline; justify-content:space-between; gap:1rem; }
.mh-greet{ margin:0; font:500 15px/1.3 var(--sans); color:var(--ink); }
.mh-date{ margin:0; font:400 13px/1.3 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums; }
.mh-rule{
  height:6px; margin-top:.75rem; border-top:1px solid var(--ink);
  background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 3px/12px 1px repeat-x;
}
.mh-ctl{ display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-top:.75rem; }

.mh-seg{
  position:relative; display:inline-grid; grid-auto-flow:column; grid-auto-columns:1fr;
  padding:3px; border-radius:999px;
  background:hsl(var(--foreground) / .05); box-shadow:inset 0 0 0 1px hsl(var(--foreground) / .12);
}
.mh-seg-btn{
  min-height:38px; padding:0 1.125rem; border:0; border-radius:999px; background:none;
  color:var(--ink-2); font:600 13px/1 var(--sans); white-space:nowrap; cursor:pointer;
  -webkit-tap-highlight-color:transparent; transition:color 200ms var(--mh-out);
}
.mh-seg-btn:focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:-2px; }
.mh-seg-on{
  position:absolute; inset:3px; display:grid; grid-auto-flow:column; grid-auto-columns:1fr;
  border-radius:999px; background:var(--mh-cta); color:#fff; pointer-events:none;
  transition:clip-path 260ms var(--mh-drawer);
}
.mh-seg-on .mh-seg-btn{ color:#fff; }

.mh-sync{
  display:inline-flex; align-items:center; gap:.4rem; min-height:44px; margin-right:-.25rem; padding:0 .25rem;
  border:0; background:none; color:var(--ink-2); font:500 12.5px/1 var(--sans); white-space:nowrap;
  font-variant-numeric:tabular-nums; cursor:pointer; -webkit-tap-highlight-color:transparent;
  transition:transform 160ms var(--mh-out), color 200ms var(--mh-out);
}
.mh-sync:active:not(:disabled){ transform:scale(.96); }
.mh-sync:disabled{ cursor:default; }
.mh-sync svg{ width:15px; height:15px; flex:none; }
.mh-sync[data-busy] svg{ animation:mh-spin .8s linear infinite; }

/* lead: the one number the screen is about */
.mh-lead{
  flex:1 1 auto; display:flex; flex-direction:column; justify-content:center;
  min-height:13rem; padding:1.25rem 0 .5rem; container-type:inline-size;
}
.mh-eyebrow{
  display:flex; align-items:center; gap:.5rem; margin:0 0 .625rem;
  font:500 11.5px/1 var(--sans); letter-spacing:.14em; text-transform:uppercase; color:var(--ink-2);
}
.mh-gem{ position:relative; flex:none; width:7px; height:7px; background:var(--mh-money); transform:rotate(45deg); }
.mh-fig-link{
  display:block; width:fit-content; max-width:100%; border-radius:14px;
  -webkit-tap-highlight-color:transparent; transition:transform 160ms var(--mh-out);
}
.mh-fig-link:active{ transform:scale(.985); }
.mh-fig{
  color:var(--mh-money); font-family:var(--serif); font-weight:300; letter-spacing:-.045em; white-space:nowrap;
  font-size:clamp(3rem, calc(100cqi / (var(--n,5) * .52)), 6.25rem);
}

/* rolling digits */
.mh-n{ display:inline-flex; align-items:flex-start; line-height:1; font-feature-settings:"lnum","tnum"; font-variant-numeric:lining-nums tabular-nums; }
.mh-n-vis{ display:inline-flex; align-items:flex-start; }
.mh-roll{ display:block; height:1em; overflow:hidden; }
.mh-strip{ display:block; transition:transform 520ms var(--mh-out) calc(var(--o,0) * 35ms); }
.mh-strip > i{ display:block; height:1em; font-style:normal; line-height:1; }
.mh-glyph{ display:block; height:1em; line-height:1; }
.mh-cur{
  align-self:flex-start; margin:.2em .14em 0 0;
  font:500 max(11px,.15em)/1 var(--sans); letter-spacing:.16em; text-transform:uppercase; color:var(--ink-2);
}
.mh-cur-tail{ margin:.2em 0 0 .14em; }

.mh-caption{
  display:flex; flex-wrap:wrap; align-items:baseline; gap:.125rem .5rem; min-height:1.35em; margin:.75rem 0 0;
  font:500 13px/1.35 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
}
.mh-delta{ display:inline-flex; align-items:center; gap:.2rem; font-weight:600; color:var(--ink); }
.mh-delta svg{ width:13px; height:13px; }
.mh-delta[data-dir="up"]{ color:var(--mh-money); }
.mh-delta[data-dir="down"]{ color:var(--rubric); }
.mh-delta[data-dir="down"] svg{ transform:rotate(90deg); }
.mh-tag{ font-weight:600; color:var(--ink); }

/* trend */
.mh-spark{
  position:relative; height:52px; margin-top:.875rem; border-radius:6px; cursor:crosshair;
  touch-action:pan-y; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none;
  -webkit-tap-highlight-color:transparent;
}
.mh-spark:focus-visible{ outline-offset:4px; }
.mh-spark svg{ display:block; width:100%; height:100%; overflow:visible; }
.mh-spark-empty{ cursor:default; background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 calc(100% - 6px)/12px 1px repeat-x; }
.mh-spark-base{ stroke:var(--seam); stroke-width:1; stroke-dasharray:2 6; stroke-linecap:round; }
.mh-spark-hair{ stroke:var(--ink-3); stroke-width:1; opacity:0; transition:opacity 150ms var(--mh-out); }
.mh-spark[data-active] .mh-spark-hair{ opacity:.6; }
.mh-spark-dot{ fill:var(--mh-money); stroke:hsl(var(--background)); stroke-width:2; }
.mh-spark-ping{
  fill:var(--mh-money); opacity:0; transform-box:fill-box; transform-origin:center;
  animation:mh-ping 2.2s var(--mh-out) 1.1s 2 backwards;
}

.mh-split{
  display:flex; align-items:center; gap:.625rem; margin-top:.875rem;
  font:500 12px/1 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
}
.mh-split-bar{ display:block; flex:0 1 9rem; height:3px; border-radius:3px; overflow:hidden; background:var(--ochre); }
.mh-split-bar i{ display:block; height:100%; background:var(--mh-money); transition:width 600ms var(--mh-out); }

/* ledger */
.mh-rows{ list-style:none; margin:.5rem 0 0; padding:0; }
.mh-rows::before,.mh-rows::after{ content:""; display:block; height:1px; background:var(--mh-dash); }
.mh-rows > li + li{ background:var(--mh-dash); }
.mh-row{
  position:relative; display:grid; grid-template-columns:minmax(4rem,auto) minmax(0,1fr) auto;
  align-items:center; column-gap:.875rem; min-height:3.75rem; padding:.6875rem 0; border-radius:12px;
  -webkit-tap-highlight-color:transparent;
  transition:background-color 200ms var(--mh-out), transform 160ms var(--mh-out);
}
.mh-row:active{ background:hsl(var(--foreground) / .05); transform:scale(.985); }
.mh-row:focus-visible{ outline-offset:-2px; }
.mh-row[data-tone="urgent"]{
  margin-inline:-.75rem; padding-inline:.75rem;
  background:color-mix(in srgb,var(--mh-urgent) 7%,transparent);
}
.mh-row[data-tone="urgent"]:active{ background:color-mix(in srgb,var(--mh-urgent) 12%,transparent); }
.mh-row[data-tone="urgent"] .mh-num{ color:var(--mh-urgent); }
.mh-row[data-tone="donor"] .mh-gem{ background:var(--mh-donor); }
.mh-row[data-tone="family"] .mh-gem{ background:var(--mh-family); }
.mh-row[data-tone="calm"] .mh-gem{ background:var(--ink-3); }
.mh-row[data-tone="urgent"] .mh-gem{ background:var(--mh-urgent); }
.mh-row[data-tone="urgent"] .mh-gem::after{
  content:""; position:absolute; inset:-1px; border:1px solid var(--mh-urgent);
  animation:mh-gem 2.4s var(--mh-out) 1.6s 2 backwards;
}
.mh-num{
  display:flex; justify-content:flex-end; font-family:var(--serif); font-weight:300;
  font-size:2rem; line-height:1; letter-spacing:-.03em; color:var(--ink);
}
.mh-title{
  display:flex; align-items:center; gap:.5rem; font-family:var(--serif); font-weight:400;
  font-size:1.125rem; line-height:1.2; letter-spacing:-.01em; color:var(--ink);
}
.mh-sub{ display:flex; align-items:center; gap:.375rem; margin-top:.125rem; font:400 12.5px/1.35 var(--sans); color:var(--ink-3); }
.mh-ring{ width:14px; height:14px; flex:none; }
.mh-go{ width:16px; height:16px; color:var(--ink-3); transition:transform 200ms var(--mh-out), color 200ms var(--mh-out); }
.mh-row:active .mh-go{ transform:translate(2px,-2px); color:var(--ink); }

/* action: thumb zone */
.mh-act{ margin-top:1.25rem; }
.ops-mh .mh-cta{
  display:flex; align-items:center; justify-content:center; gap:.5rem; width:100%; min-height:3.5rem;
  border-radius:1rem; background:var(--mh-cta); font:600 15px/1 var(--sans);
  box-shadow:0 8px 20px -10px rgba(4,120,87,.55); -webkit-tap-highlight-color:transparent;
  transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out);
}
.ops-mh a.mh-cta{ color:#fff; text-decoration:none; }
.mh-cta:active{ transform:scale(.97); }

/* hover only where hover exists */
@media (hover:hover) and (pointer:fine){
  .mh-seg-btn:hover{ color:var(--ink); }
  .mh-row:hover{ background:hsl(var(--foreground) / .035); }
  .mh-row[data-tone="urgent"]:hover{ background:color-mix(in srgb,var(--mh-urgent) 10%,transparent); }
  .mh-row:hover .mh-go{ transform:translate(2px,-2px); color:var(--ink); }
  .ops-mh a.mh-cta:hover{ background:#065f46; }
}

/* short phones: keep the action near the fold */
@media (max-height:700px){
  .mh-lead{ min-height:0; padding:.75rem 0 .25rem; }
  .mh-row{ min-height:3.5rem; padding-block:.5rem; }
}

@media (prefers-reduced-motion:reduce){
  .ops-mh *, .ops-mh *::after{ animation:none !important; transition-duration:.01ms !important; }
}
`;