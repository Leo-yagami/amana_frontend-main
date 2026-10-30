import {
  useMemo,
  useRef,
  useLayoutEffect,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { toast } from "sonner";
import { Plus, CheckCircle2 } from "lucide-react";
import ExpandingViewAll from "@/components/ExpandingViewAll";
import { dashboardApi, donorApi, eventApi } from "@/services/api.service";
import { useAuth } from "@/contexts/AuthContext";
import { useHaptics } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";
import type { DashboardTrendPoint, UrgentFamily, TopDonor } from "@/types/api";
import {
  formatBr,
  formatEtb,
  formatEtbCompact,
  prefersReducedMotion,
  timeAgo,
} from "@/components/dashboard/DashKit";

const staleConfig = {
  staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchInterval: 5 * 60 * 1000,
};

const ANIM_CACHE_KEY = "dash5_anim_time";
const ANIM_CACHE_DURATION = 5 * 60 * 1000;

type Timeframe = "week" | "month";
type FilterKey = "all" | "donations" | "families" | "donors";
type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

const FILTERS: FilterKey[] = ["all", "donations", "families", "donors"];

/* ────────────────────────────────────────────────────────────────────────
   Styles. Scoped under .ops so nothing leaks. Modals from ExpandingViewAll
   are portaled, so their content is wrapped in <div className="ops"> to
   pick up the same tokens.
   ──────────────────────────────────────────────────────────────────────── */
const OPS_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..600&family=Hanken+Grotesk:wght@300..700&family=Noto+Serif+Ethiopic:wght@300..600&family=Noto+Sans+Ethiopic:wght@300..700&display=swap");

.ops{
  --serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
  --sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
  --ink:hsl(var(--foreground));
  --ink-2:hsl(var(--foreground) / .78);
  --ink-3:hsl(var(--foreground) / .64);
  --seam:hsl(var(--foreground) / .22);
  --money:hsl(var(--primary));
  --ochre:hsl(36 64% 46%);
  --ochre-ink:hsl(34 72% 31%);
  --rubric:hsl(4 62% 42%);
  --ease:cubic-bezier(.16,1,.3,1);
  position:relative;
  isolation:isolate;
  font-family:var(--sans);
  color:var(--ink);
}
.dark .ops{
  --ochre:hsl(38 62% 58%);
  --ochre-ink:hsl(38 66% 68%);
  --rubric:hsl(6 72% 66%);
}

/* paper grain: static, behind content, never animated */
.ops::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:-1;
  pointer-events:none;
  opacity:.08;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
.dark .ops::before{ filter:invert(1); opacity:.05; }

.ops :focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:3px; border-radius:3px; }
.ops a:not(.ops-fig){ color:inherit; }
.ops a{ text-decoration:none; }

/* type */
.ops-greet{ font:500 15px/1.3 var(--sans); }
.ops-dim{ color:var(--ink-2); font-size:13px; line-height:1.4; }
.ops-sub{ font-size:12.5px; line-height:1.45; color:var(--ink-3); }
.ops-num{ font-variant-numeric:tabular-nums lining-nums; }

.ops-hero{
  font-family:var(--serif);
  font-weight:300;
  font-size:clamp(2.1rem,1.1rem + 4.2vw,4.75rem);
  line-height:1.05;
  letter-spacing:-.025em;
  margin:0;
}
.ops-w{ display:inline-block; vertical-align:top; padding-bottom:.18em; margin-bottom:-.18em; }
.ops-wi{ display:inline-block; }

.ops-fig{
  white-space:nowrap;
  text-decoration:underline;
  text-decoration-thickness:1px;
  text-underline-offset:.14em;
  text-decoration-color:currentColor;
  transition:text-decoration-color .3s var(--ease), text-decoration-thickness .3s var(--ease);
}
.ops-fig:hover{ text-decoration-thickness:2px; }
.ops .ops-fig-rubric{ text-decoration-color:var(--rubric); text-decoration-thickness:2px; }

.ops-h2{
  font-family:var(--serif);
  font-weight:300;
  font-size:clamp(1.7rem,1.25rem + 1.4vw,2.5rem);
  line-height:1.1;
  letter-spacing:-.02em;
  margin:0;
}
.ops-figure{
  font-family:var(--serif);
  font-weight:300;
  font-size:clamp(2.5rem,1.5rem + 3.2vw,4.25rem);
  line-height:1;
  letter-spacing:-.03em;
  font-feature-settings:"lnum","tnum";
  margin:0;
}
.ops-name{
  display:block;
  font-family:var(--serif);
  font-weight:400;
  font-size:1.1875rem;
  line-height:1.25;
  letter-spacing:-.01em;
  margin:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.ops-amt{ font:500 15px/1.2 var(--sans); font-variant-numeric:tabular-nums lining-nums; margin:0; }
.ops-note{ font-size:13px; line-height:1.5; color:var(--ink-2); margin:.25rem 0 0; }
.ops-empty{ font-family:var(--serif); font-weight:300; font-size:1.25rem; line-height:1.4; color:var(--ink-2); max-width:26ch; margin:0; }

/* controls */
.ops-btn{
  display:inline-flex; align-items:center; justify-content:center; gap:.5rem;
  min-height:46px; padding:0 1.6rem;
  background:#0D9488; color:#ffffff !important;
  font:600 14px/1 var(--sans);
  border:1px solid rgba(13,148,136,0.3); cursor:pointer;
  border-radius:14px;
  box-shadow:0 4px 14px 0 rgba(13,148,136,0.25);
  transition:all .25s var(--ease);
  text-decoration:none !important;
}
.ops-btn:hover{
  background:#0f766e;
  color:#ffffff !important;
  transform:translateY(-1px);
  box-shadow:0 6px 20px 0 rgba(13,148,136,0.35);
}
.ops-btn:active{ transform:scale(.98); }

.ops-text{
  display:inline-flex; align-items:center;
  min-height:44px; padding:0 .25rem;
  background:none; border:0; cursor:pointer;
  font:500 13px/1 var(--sans);
  color:var(--ink-2);
  text-underline-offset:.45em;
  transition:color .25s;
}
.ops-text:hover:not(:disabled){ color:var(--ink); }
.ops-text:disabled{ cursor:default; opacity:.6; }
.ops-text[aria-pressed="true"]{ color:var(--ink); text-decoration:underline; text-decoration-thickness:1px; }

.ops-more{
  display:inline-flex; align-items:center; min-height:44px;
  font:500 14px/1 var(--sans);
  text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.35em;
  text-decoration-color:hsl(var(--foreground) / .4);
  transition:text-decoration-color .3s;
}
.ops-more:hover{ text-decoration-color:var(--ink); }

/* lists: stitched dividers instead of boxes */
.ops-list{ list-style:none; margin:0; padding:0; }
.ops-list > li + li{
  background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
}
.ops-row{ position:relative; isolation:isolate; display:flex; align-items:flex-start; gap:1rem; padding:1.25rem 0; }
.ops-stretch::after{ content:""; position:absolute; inset:0; pointer-events:none; z-index:0; }
.ops-stretch:focus-visible{ outline:none; }
.ops-stretch:focus-visible::after{ outline:2px solid hsl(var(--primary)); outline-offset:2px; border-radius:10px; pointer-events:none; }
.ops-row:hover .ops-name{ text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.2em; }
.ops-above{ position:relative; z-index:2; pointer-events:all; }

.ops-rank{
  width:2rem; flex:none;
  font-family:var(--serif); font-weight:300; font-size:1.75rem; line-height:1;
  color:var(--ink-3); font-feature-settings:"lnum";
}
.ops-rank[data-lead]{ color:var(--ink); }
.ops-thanks{ min-height:32px; padding:0; font-size:12.5px; }
@media (hover:hover){
  .ops-thanks{ opacity:0; transition:opacity .3s, color .25s; }
  .ops-row:hover .ops-thanks, .ops-thanks:focus-visible{ opacity:1; }
}

.ops-line{ display:block; height:2px; border-radius:2px; background:var(--seam); overflow:hidden; }
.ops-line > i{ display:block; height:100%; border-radius:2px; background:var(--ink-2); transition:width 1.2s var(--ease); }
.ops-line[data-tone="money"] > i{ background:var(--money); }
.ops-line[data-tone="gold"] > i{ background:var(--ochre); }
.ops-donor .ops-line{ max-width:11rem; margin-top:.6rem; }

.ops-flag{ flex:none; width:2px; align-self:stretch; border-radius:2px; background:var(--ochre); }
.ops-flag[data-critical]{ background:var(--rubric); }
.ops-level{ font-size:12px; font-weight:500; color:var(--ochre-ink); flex:none; }
.ops-level[data-critical]{ color:var(--rubric); }

.ops-camp{ flex-direction:column; align-items:stretch; gap:.8rem; }

/* giving chart */
.ops-plot{ position:relative; height:13.75rem; }
.ops-plot::after{
  content:""; position:absolute; left:0; right:0; bottom:0; height:1px;
  background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
}
.ops-cols{ display:flex; justify-content:space-between; gap:.5rem; }
.ops-plot .ops-cols{ height:100%; align-items:flex-end; }
.ops-cell{ flex:1 1 0; max-width:3.25rem; display:flex; justify-content:center; }
.ops-plot .ops-cell{ height:100%; }
.ops-colbtn{
  width:100%; height:100%; display:flex; align-items:flex-end;
  background:none; border:0; padding:0; cursor:pointer;
  transition:opacity .4s var(--ease);
}
.ops-plot[data-active] .ops-colbtn{ opacity:.3 !important; }
.ops-plot[data-active] .ops-colbtn[data-on]{ opacity:1 !important; }
.ops-col-fill{
  width:100%; display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden;
  border-radius:999px 999px 3px 3px;
  transition:height 1.1s var(--ease);
}
.ops-seg{ width:100%; transition:height 1.1s var(--ease); }
.ops-labs{ margin-top:.75rem; }
.ops-lab{ width:100%; text-align:center; font-size:11.5px; color:var(--ink-3); transition:color .3s; }
.ops-lab[data-on]{ color:var(--ink); }
.ops-split{ display:flex; gap:3px; height:3px; }
.ops-split > i{ display:block; height:100%; border-radius:3px; min-width:3px; }
.ops-dot{ display:inline-block; width:7px; height:7px; border-radius:50%; margin-right:.45rem; }
.ops-touch{ display:none; }
@media (hover:none){ .ops-touch{ display:block; } }

/* retention ring */
.ops-ring{ position:relative; margin:0; width:clamp(11rem,26vw,19rem); color:var(--ink); }
.ops-ring-svg{ display:block; width:100%; height:auto; overflow:visible; opacity:.9; }
.ops-ring-cap{ position:absolute; inset:0; display:grid; place-content:center; text-align:center; gap:.3rem; }
.ops-ring-num{
  font-family:var(--serif); font-weight:300;
  font-size:clamp(2.25rem,1.6rem + 2vw,3.5rem); line-height:1; letter-spacing:-.03em;
  font-feature-settings:"lnum";
}

/* activity */
.ops-feed{ list-style:none; margin:0; padding:0; }
.ops-feed li{ display:grid; grid-template-columns:4.5rem 1fr; gap:1rem; padding:.9rem 0; }
.ops-feed p{ margin:0; font-size:14px; line-height:1.5; }

@media (prefers-reduced-motion: reduce){
  .ops *, .ops *::after{ transition-duration:.01ms !important; animation:none !important; }
}
`;

const OpsStyle = () => <style>{OPS_CSS}</style>;

/* ────────────────────────────────────────────────────────────────────────
   Small helpers and primitives
   ──────────────────────────────────────────────────────────────────────── */
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const stamp = (ts?: string | number | Date) => {
  if (!ts) return "Just now";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "Just now";
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { month: "short", day: "numeric" });
};

/** Staggerable words with an unsplit accessible name. */
function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="ops-w">
              <span className="ops-wi">{w}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

/** A figure inside the hero sentence. Stays a real, unsplit link. */
function Fig({
  to,
  children,
  variant,
  rubric,
}: {
  to: string;
  children: ReactNode;
  variant?: "violet" | "sky" | "emerald" | "rose";
  rubric?: boolean;
}) {
  const variantClasses: Record<string, string> = {
    violet:
      "text-violet-600 dark:text-violet-400 decoration-violet-400/50 hover:text-violet-500 dark:hover:text-violet-300 hover:decoration-violet-500",
    sky: "text-sky-600 dark:text-sky-400 decoration-sky-400/50 hover:text-sky-500 dark:hover:text-sky-300 hover:decoration-sky-500",
    emerald:
      "text-emerald-600 dark:text-emerald-400 decoration-emerald-400/50 hover:text-emerald-500 dark:hover:text-emerald-300 hover:decoration-emerald-500",
    rose: "text-rose-600 dark:text-rose-400 decoration-rose-400/60 hover:text-rose-500 dark:hover:text-rose-300 hover:decoration-rose-500",
  };

  return (
    <span className="ops-w">
      <Link
        to={to}
        className={cn(
          "ops-wi ops-fig",
          variant ? variantClasses[variant] : rubric ? "ops-fig-rubric" : undefined
        )}
      >
        {children}
      </Link>
    </span>
  );
}

function Head({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2 id={id} className="ops-h2">
        <Words text={title} />
      </h2>
      {aside}
    </header>
  );
}

function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div>
      <p className="ops-empty">{children}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Donor retention as an open ring. The gap is the share who did not return. */
function Retention({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const r = 84;
  const circ = 2 * Math.PI * r;
  const len = circ * (pct / 100);
  const gap = 360 - 360 * (pct / 100);
  const rotate = -48 + gap / 2; // keeps the opening toward the upper right
  return (
    <figure className="ops-ring">
      <svg viewBox="0 0 200 200" className="ops-ring-svg" aria-hidden="true">
        <defs>
          <linearGradient id="retentionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <circle
          cx="100"
          cy="100"
          r={r}
          fill="none"
          stroke="hsl(var(--foreground) / 0.08)"
          strokeWidth="6"
        />
        {len > 0 && (
          <g transform={`rotate(${rotate} 100 100)`}>
            <circle
              className="ops-arc"
              data-len={len}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke="url(#retentionGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${len} ${circ}`}
            />
          </g>
        )}
      </svg>
      <figcaption className="ops-ring-cap">
        <span className="ops-ring-num text-emerald-600 dark:text-emerald-400">{pct}%</span>
        <span className="ops-sub">Donor retention</span>
      </figcaption>
    </figure>
  );
}

function OpsSkeleton() {
  return (
    <div
      className="ops mx-auto w-full max-w-[1400px] px-4 pb-16 pt-6 sm:px-8 lg:px-12"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading dashboard</span>
      <div className="space-y-4 motion-safe:animate-pulse" aria-hidden="true">
        <div className="h-3 w-40 rounded-full bg-foreground/10" />
        <div className="h-2.5 w-28 rounded-full bg-foreground/10" />
        <div className="space-y-4 pt-14 lg:pt-24">
          <div className="h-12 w-[82%] rounded-full bg-foreground/10" />
          <div className="h-12 w-[64%] rounded-full bg-foreground/10" />
          <div className="h-12 w-[48%] rounded-full bg-foreground/10" />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Giving — columns instead of an area chart. Hover, focus or tap a column
   and the figure above becomes that day.
   ──────────────────────────────────────────────────────────────────────── */
function GivingSection({
  rows,
  timeframe,
  onTimeframe,
}: {
  rows: TrendRow[];
  timeframe: Timeframe;
  onTimeframe: (t: Timeframe) => void;
}) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    setActive(null);
  }, [timeframe]);

  const meta = useMemo(() => {
    const first = rows[0];
    const last = rows[rows.length - 1];
    const monetary = rows.reduce((s, p) => s + (p.monetary || 0), 0);
    const inKind = rows.reduce((s, p) => s + (p.inKind || 0), 0);
    const total = monetary + inKind;
    const max = rows.reduce((m, p) => Math.max(m, p.amount || 0), 0);
    const change =
      first && last && rows.length > 1 && first.amount > 0
        ? Math.round(((last.amount - first.amount) / first.amount) * 100)
        : null;
    const monetaryPct = total ? Math.round((monetary / total) * 100) : 0;
    return { first, last, total, max, change, monetaryPct, inKindPct: total ? 100 - monetaryPct : 0 };
  }, [rows]);

  const row = active !== null ? rows[active] : undefined;
  const n = rows.length;

  const caption = row
    ? `${row.name}: ${formatEtbCompact(row.monetary)} money, ${formatEtbCompact(row.inKind)} in-kind`
    : meta.change !== null && meta.first && meta.last
      ? `${meta.change > 0 ? "Up" : meta.change < 0 ? "Down" : "Flat"}${
          meta.change === 0 ? "" : ` ${Math.abs(meta.change)}%`
        } from ${meta.first.name} to ${meta.last.name}`
      : timeframe === "week"
        ? "Last 7 days"
        : "Last 4 weeks";

  return (
    <section data-reveal aria-labelledby="ops-giving-h" className="lg:col-span-7">
      <Head
        id="ops-giving-h"
        title="How giving is moving"
        aside={
          <div role="group" aria-label="Time range" className="flex gap-3">
            <button type="button" className="ops-text" aria-pressed={timeframe === "week"} onClick={() => onTimeframe("week")}>
              Week
            </button>
            <button type="button" className="ops-text" aria-pressed={timeframe === "month"} onClick={() => onTimeframe("month")}>
              Month
            </button>
          </div>
        }
      />

      {n === 0 || meta.total === 0 ? (
        <Empty
          action={
            <Link to="/dashboard/donations" className="ops-more">
              Open donations
            </Link>
          }
        >
          No donations in this period yet. Record one and it will show here.
        </Empty>
      ) : (
        <>
          <div className="mb-10 min-h-[5.5rem]">
            <p className="ops-figure text-emerald-600 dark:text-emerald-400">{formatEtb(row ? row.amount : meta.total)}</p>
            <p className="ops-dim mt-3">{caption}</p>
          </div>

          <div className="ops-plot" data-active={active !== null ? "" : undefined}>
            <div className="ops-cols">
              {rows.map((r, i) => {
                const m = r.monetary || 0;
                const k = r.inKind || 0;
                const sum = m + k;
                const moneyShare = sum ? (m / sum) * 100 : 100;
                const height = meta.max ? ((r.amount || 0) / meta.max) * 100 : 0;
                return (
                  <div key={i} className="ops-cell">
                    <button
                      type="button"
                      className="ops-colbtn"
                      data-on={active === i ? "" : undefined}
                      style={{ opacity: 0.5 + 0.5 * (n > 1 ? i / (n - 1) : 1) }}
                      aria-label={`${r.name}: ${formatEtb(r.amount)}, ${formatEtbCompact(m)} money and ${formatEtbCompact(k)} in-kind`}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                      onPointerUp={(e) => e.pointerType !== "mouse" && setActive((a) => (a === i ? null : i))}
                      onFocus={() => setActive(i)}
                      onBlur={() => setActive(null)}
                    >
                      <span
                        className="ops-col-fill"
                        style={{ height: `${height}%`, minHeight: r.amount > 0 ? 6 : 2 }}
                      >
                        <span className="ops-seg" style={{ height: `${100 - moneyShare}%`, background: "var(--ochre)" }} />
                        <span className="ops-seg" style={{ height: `${moneyShare}%`, background: "var(--money)" }} />
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ops-cols ops-labs" aria-hidden="true">
            {rows.map((r, i) => (
              <div key={i} className="ops-cell">
                <span className="ops-lab" data-on={active === i ? "" : undefined}>
                  {r.name}
                </span>
              </div>
            ))}
          </div>
          <p className="ops-sub ops-touch mt-3">Tap a column to read that {timeframe === "week" ? "day" : "week"}.</p>

          <div className="mt-10 max-w-md">
            <div className="ops-split" aria-hidden="true">
              <i style={{ flexGrow: meta.monetaryPct, background: "var(--money)" }} />
              <i style={{ flexGrow: meta.inKindPct, background: "var(--ochre)" }} />
            </div>
            <p className="ops-sub ops-num mt-3">
              <span className="ops-dot" style={{ background: "var(--money)" }} />
              {meta.monetaryPct}% money
              <span className="ops-dot ml-5" style={{ background: "var(--ochre)" }} />
              {meta.inKindPct}% in-kind
            </p>
          </div>

          <div className="mt-6">
            <Link to="/dashboard/reports" className="ops-more">
              Open reports
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Rows
   ──────────────────────────────────────────────────────────────────────── */
function DonorRow({
  donor,
  index,
  leaderTotal,
  isThanked = false,
  isSending = false,
  onThank,
}: {
  donor: TopDonor;
  index: number;
  leaderTotal: number;
  isThanked?: boolean;
  isSending?: boolean;
  onThank?: (donor: TopDonor) => void;
}) {
  const id = donor._id || donor.id;
  const total = donor.totalDonated ?? donor.totalAmount ?? 0;
  const gifts = donor.count ?? donor.donationCount ?? 0;
  const tier = donor.tier ? String(donor.tier).replace(/_/g, " ") : null;
  const last = donor.lastDonation ? timeAgo(donor.lastDonation) : null;
  const share = leaderTotal ? Math.round((total / leaderTotal) * 100) : 0;
  const name = donor.name || `Contributor ${index + 1}`;

  const rankClasses = [
    "text-amber-500 dark:text-amber-400 font-semibold", // 1st Gold
    "text-slate-400 dark:text-slate-300 font-medium",   // 2nd Silver
    "text-amber-700 dark:text-amber-600 font-medium",   // 3rd Bronze
  ];

  return (
    <li className="ops-row ops-donor">
      <span
        className={cn("ops-rank", rankClasses[index] || "text-foreground/40")}
        data-lead={index === 0 ? "" : undefined}
        aria-hidden="true"
      >
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <Link to={`/dashboard/donors/${id}`} className="ops-name ops-stretch hover:text-emerald-500 transition-colors">
          {name}
        </Link>
        {tier && <p className="ops-sub capitalize">{tier}</p>}
        <span className="ops-line" aria-hidden="true">
          <i style={{ width: `${share}%`, background: "linear-gradient(90deg, #10b981, #059669)" }} />
        </span>
      </div>
      <div className="shrink-0 text-right">
        <p className="ops-amt text-emerald-600 dark:text-emerald-400 font-semibold">{formatEtbCompact(total)}</p>
        <p className="ops-sub ops-num">
          {gifts} {plural(gifts, "gift", "gifts")}
        </p>
        {last && <p className="ops-sub">{last}</p>}
        <div className="min-h-[32px] flex items-center justify-end">
          {isThanked ? (
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold py-0.5 px-2.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-xs animate-in fade-in zoom-in-95 duration-200"
              role="status"
              aria-label={`Thank-you email sent to ${name}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
              <span className="whitespace-nowrap">Thanked ✓</span>
            </span>
          ) : isSending ? (
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground py-0.5 px-2.5 rounded-full bg-secondary/50 border border-border/60 animate-in fade-in duration-150"
              role="status"
              aria-busy="true"
            >
              <span className="w-3 h-3 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin shrink-0" />
              <span className="whitespace-nowrap">Sending...</span>
            </span>
          ) : (
            <button
              type="button"
              className="ops-text ops-above ops-thanks hover:text-emerald-500 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:outline-none"
              onClick={(e) => { e.stopPropagation(); onThank?.(donor); }}
              aria-label={`Send official thank-you email to ${name}`}
            >
              Send thanks
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

function CampaignRow({ event, index }: { event: any; index: number }) {
  const id = event._id || event.id;
  const target: number = event.targetAmount || 0;
  const collected: number = event.collectedAmount || 0;
  const percent = target ? Math.min(Math.round((collected / target) * 100), 100) : null;
  const complete = percent !== null && percent >= 100;
  const kind = event.eventType ? String(event.eventType).replace(/_/g, " ") : "Community aid";
  const title = event.title || `Campaign ${index + 1}`;

  return (
    <li>
      <Link to={`/dashboard/events/${id}`} className="ops-row ops-camp">
        <div className="flex w-full items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="ops-name">{title}</p>
            <p className="ops-sub capitalize">{kind}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="ops-amt text-emerald-600 dark:text-emerald-400 font-semibold">{formatEtbCompact(collected)}</p>
            {target > 0 && <p className="ops-sub">of {formatEtbCompact(target)}</p>}
          </div>
        </div>
        {percent !== null && (
          <div className="flex w-full items-center gap-3">
            <span
              className="ops-line flex-1"
              data-tone={complete ? "gold" : "money"}
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${title} progress`}
            >
              <i
                style={{
                  width: `${percent}%`,
                  background: complete
                    ? "linear-gradient(90deg, #f59e0b, #d97706)"
                    : "linear-gradient(90deg, #10b981, #06b6d4)",
                }}
              />
            </span>
            <span className={cn("ops-sub ops-num w-9 text-right font-medium", complete ? "text-amber-500" : "text-emerald-500")}>
              {percent}%
            </span>
          </div>
        )}
      </Link>
    </li>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Page
   ──────────────────────────────────────────────────────────────────────── */
const Dashboard3 = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const haptics = useHaptics();
  const containerRef = useRef<HTMLDivElement>(null);

  // Donate always locks to the signed-in account's donor.
  const donateUrl = user?.donorId
    ? `/dashboard/donations/new?donor=${user.donorId}`
    : "/dashboard/donations/new";

  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>("week");
  const [activityFilter, setActivityFilter] = useState<FilterKey>("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date>(() => new Date());
  const [thankedDonorIds, setThankedDonorIds] = useState<Set<string>>(() => new Set());
  const [thankingDonorIds, setThankingDonorIds] = useState<Set<string>>(() => new Set());

  const handleThankDonor = useCallback(
    async (donor: TopDonor) => {
      const donorId = String(donor._id || donor.id || "");
      if (!donorId || thankedDonorIds.has(donorId) || thankingDonorIds.has(donorId)) return;

      haptics.selection();
      setThankingDonorIds((prev) => new Set(prev).add(donorId));

      try {
        const res = await donorApi.sendThankYou(donorId);
        setThankedDonorIds((prev) => new Set(prev).add(donorId));
        haptics.success();
        toast.success(`Thank-you sent to ${donor.name}!`, {
          description: `Delivered to ${res.data.recipient}`,
        });
      } catch (err: any) {
        haptics.error();
        const status = err?.response?.status;
        const data = err?.response?.data;

        if (status === 400 && data?.hasEmail === false) {
          toast.error(`No email on file for ${donor.name}`, {
            description: "Update their donor profile to send official appreciation notes.",
            action: {
              label: "Edit profile",
              onClick: () => {
                navigate(`/dashboard/donors/${donorId}`);
              },
            },
          });
        } else if (status === 401) {
          toast.error("Session expired — please log in again.");
        } else {
          const errorMsg =
            data?.error || data?.message || err?.message || "Failed to send thank-you. Check your network.";
          toast.error(errorMsg);
        }
      } finally {
        setThankingDonorIds((prev) => {
          const next = new Set(prev);
          next.delete(donorId);
          return next;
        });
      }
    },
    [thankedDonorIds, thankingDonorIds, haptics, navigate]
  );

  /* ── Queries ── */
  const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: async () => {
      const res = await dashboardApi.getOverview();
      return res.data;
    },
    ...staleConfig,
  });

  const { data: topDonors = [], isLoading: donorsLoading, refetch: refetchDonors } = useQuery({
    queryKey: ["dashboard", "top-donors", { limit: 5, range: selectedTimeframe }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getTopDonors({ limit: 5, range: selectedTimeframe });
        return res.data || [];
      } catch (e) {
        return [];
      }
    },
    placeholderData: (prev) => prev,
    ...staleConfig,
  });

  const { data: events = [], isLoading: eventsLoading, refetch: refetchEvents } = useQuery({
    queryKey: ["events", { status: "Active", limit: 4 }],
    queryFn: async () => {
      const res = await eventApi.getAll({ status: "Active", limit: 4 });
      return res?.data[0]?.data || [];
    },
    ...staleConfig,
  });

  const { data: eventsExp = [] } = useQuery({
    queryKey: ["events", { status: "Active", limit: 10 }],
    queryFn: async () => {
      const res = await eventApi.getAll({ status: "Active", limit: 10 });
      return res?.data[0]?.data || [];
    },
    ...staleConfig,
  });

  const { data: topDonorsExp = [] } = useQuery({
    queryKey: ["dashboard", "top-donors", { limit: 10, range: selectedTimeframe }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getTopDonors({ limit: 10, range: selectedTimeframe });
        return res.data || [];
      } catch (e) {
        return [];
      }
    },
    placeholderData: (prev) => prev,
    ...staleConfig,
  });

  const { data: recentActivitiesExp = [] } = useQuery({
    queryKey: ["dashboard", "recent-activities", { limit: 30 }],
    queryFn: async () => {
      const res = await dashboardApi.getRecentActivities({ limit: 30 });
      return res.data || [];
    },
    ...staleConfig,
  });

  const { data: urgentFamilies = [], isLoading: familiesLoading, refetch: refetchFamilies } = useQuery({
    queryKey: ["dashboard", "urgent-families", { limit: 4 }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getUrgentFamilies({ limit: 4 });
        return res.data || [];
      } catch (e) {
        return [];
      }
    },
    ...staleConfig,
  });

  const { data: trends = [], refetch: refetchTrends } = useQuery({
    queryKey: ["dashboard", "trends", { range: selectedTimeframe }],
    queryFn: async () => {
      try {
        const res = await dashboardApi.getTrends({ range: selectedTimeframe });
        return res.data || [];
      } catch (e) {
        return [];
      }
    },
    placeholderData: (prev) => prev,
    ...staleConfig,
  });

  const { data: recentActivities = [], isLoading: activitiesLoading, refetch: refetchActivities } = useQuery({
    queryKey: ["dashboard", "recent-activities", { limit: 6 }],
    queryFn: async () => {
      const res = await dashboardApi.getRecentActivities({ limit: 6 });
      return res.data || [];
    },
    ...staleConfig,
  });

  const isLoading =
    overviewLoading || eventsLoading || familiesLoading || activitiesLoading || donorsLoading;

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    sessionStorage.removeItem(ANIM_CACHE_KEY);
    try {
      await Promise.all([
        refetchOverview(),
        refetchDonors(),
        refetchEvents(),
        refetchFamilies(),
        refetchTrends(),
        refetchActivities(),
      ]);
      setLastSynced(new Date());
      toast.success("Synced", { description: "Everything is up to date." });
    } catch (e) {
      toast.error("Sync failed", { description: "Check your connection and try again." });
    } finally {
      setIsRefreshing(false);
    }
  }, [refetchOverview, refetchDonors, refetchEvents, refetchFamilies, refetchTrends, refetchActivities]);

  /* ── Entrance. Runs on fresh load or after cache expiry. Tab & route switches
        within the 5-minute cache period immediately reveal the final content without
        replaying animations. ── */
  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root || isLoading) return;

    // Check if within cache window and not an explicit refresh
    const lastAnim = Number(sessionStorage.getItem(ANIM_CACHE_KEY) || 0);
    const isCached = !isRefreshing && Date.now() - lastAnim < ANIM_CACHE_DURATION;

    if (isCached || prefersReducedMotion()) {
      // Instantly position everything in final resting state
      gsap.set(root.querySelectorAll(".ops-w"), { overflow: "visible" });
      gsap.set(root.querySelectorAll(".ops-wi"), { yPercent: 0, opacity: 1 });
      gsap.set(root.querySelectorAll(".ops-col-fill"), { scaleY: 1 });
      gsap.set(root.querySelectorAll(".ops-ring-cap"), { opacity: 1 });
      const arcs = Array.from(root.querySelectorAll<SVGCircleElement>(".ops-arc"));
      arcs.forEach((arc) => gsap.set(arc, { opacity: 1, strokeDashoffset: 0 }));
      return;
    }

    let cancelled = false;
    const release = (nodes: ArrayLike<Element>) => gsap.set(nodes, { overflow: "visible" });

    const arcs = Array.from(root.querySelectorAll<SVGCircleElement>(".ops-arc"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          const el = entry.target as HTMLElement;
          ctx.add(() => {
            const masks = el.querySelectorAll(".ops-w");
            gsap.to(el.querySelectorAll(".ops-wi"), {
              yPercent: 0,
              duration: 1.3,
              stagger: 0.07,
              ease: "expo.out",
              onComplete: () => release(masks),
            });
            const cols = el.querySelectorAll(".ops-col-fill");
            if (cols.length) {
              gsap.to(cols, { scaleY: 1, duration: 1.6, stagger: 0.06, ease: "expo.out", delay: 0.25 });
            }
          });
        });
      },
      { rootMargin: "0px 0px -10% 0px" }
    );

    const ctx = gsap.context(() => {
      gsap.set(root.querySelectorAll(".ops-w"), { overflow: "hidden" });
      gsap.set(root.querySelectorAll(".ops-wi"), { yPercent: 112 });
      gsap.set(root.querySelectorAll(".ops-col-fill"), { scaleY: 0, transformOrigin: "50% 100%" });
      gsap.set(root.querySelectorAll(".ops-ring-cap"), { opacity: 0 });
      arcs.forEach((arc) => gsap.set(arc, { opacity: 0, strokeDashoffset: Number(arc.dataset.len) || 0 }));
    }, root);

    const play = () => {
      if (cancelled) return;
      sessionStorage.setItem(ANIM_CACHE_KEY, String(Date.now()));
      ctx.add(() => {
        const hero = root.querySelector("[data-hero]");
        const heroMasks = hero ? hero.querySelectorAll(".ops-w") : [];
        const heroWords = hero ? hero.querySelectorAll(".ops-wi") : [];
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(heroWords, { yPercent: 0, duration: 1.5, stagger: 0.06, onComplete: () => release(heroMasks) }, 0);
        arcs.forEach((arc) => tl.to(arc, { opacity: 1, strokeDashoffset: 0, duration: 2.2 }, 0.25));
        tl.to(root.querySelectorAll(".ops-ring-cap"), { opacity: 1, duration: 1.4, ease: "power2.out" }, 0.9);
      });
      root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    };

    const fonts = document.fonts;
    const fontsReady = fonts
      ? Promise.all([fonts.load('300 1em "Newsreader"'), fonts.load('400 1em "Hanken Grotesk"')]).catch(() => undefined)
      : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 900))]).then(play);

    return () => {
      cancelled = true;
      io.disconnect();
      ctx.revert();
    };
  }, [isLoading, isRefreshing]);

  const filteredActivities = useMemo(() => {
    if (!recentActivities) return [];
    if (activityFilter === "all") return recentActivities;
    return recentActivities.filter((act: any) => act.category === activityFilter);
  }, [recentActivities, activityFilter]);

  /* Backend trend buckets → chart rows (week: daily, month: weekly aggregates) */
  const trendRows = useMemo<TrendRow[]>(() => {
    const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
    if (!points.length) return [];
    if (selectedTimeframe === "week") {
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      return points.map((p) => {
        const d = new Date(p.label);
        const name = Number.isNaN(d.getTime()) ? p.date?.slice(5) || "—" : dayNames[d.getDay()];
        return { name, amount: p.amount, monetary: p.monetary, inKind: p.inKind };
      });
    }
    const weekSize = 7;
    const buckets: TrendRow[] = [];
    for (let i = 0; i < points.length; i += weekSize) {
      const slice = points.slice(i, i + weekSize);
      buckets.push({
        name: `Week ${buckets.length + 1}`,
        amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
        monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
        inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
      });
    }
    return buckets;
  }, [trends, selectedTimeframe]);

  if (isLoading) {
    return (
      <>
        <OpsStyle />
        <OpsSkeleton />
      </>
    );
  }

  const isWeek = selectedTimeframe === "week";
  const activeDonors = isWeek
    ? (overview?.donors?.activeThisWeek ?? overview?.donors?.active ?? 0)
    : (overview?.donors?.activeThisMonth ?? overview?.donors?.active ?? 0);
  const periodAmount = isWeek
    ? (overview?.donations?.weeklyAmount ?? 0)
    : (overview?.donations?.monthlyAmount ?? 0);
  const periodLabel = isWeek ? "this week." : "this month.";
  const families = overview?.families?.verified ?? 0;
  const urgentCount: number = overview?.families?.urgent ?? urgentFamilies.length;
  const retention = overview?.donors?.retention;
  const hasRetention = typeof retention === "number";

  const firstName = user?.fullName?.split(" ")[0] || "Director";
  const leader = topDonors[0];
  const leaderTotal: number = leader?.totalDonated ?? leader?.totalAmount ?? 0;

  const donorRows = (list: TopDonor[], lead: number) =>
    list.map((donor: TopDonor, i: number) => {
      const donorId = String(donor._id || donor.id || i);
      return (
        <DonorRow
          key={donorId}
          donor={donor}
          index={i}
          leaderTotal={lead}
          isThanked={thankedDonorIds.has(donorId)}
          isSending={thankingDonorIds.has(donorId)}
          onThank={handleThankDonor}
        />
      );
    });

  const expLeader = topDonorsExp[0];
  const expLeaderTotal: number = expLeader?.totalDonated ?? expLeader?.totalAmount ?? 0;

  return (
    <div
      ref={containerRef}
      className="ops mx-auto w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
    >
      <OpsStyle />

      {/* ── Top line ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-foreground/[0.08]">
        <div>
          <p className="ops-greet">
            {greeting()}, {firstName}
          </p>
          <p className="ops-dim">
            {new Date().toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Global Timeframe Switcher */}
          <div
            role="group"
            aria-label="Dashboard timeframe"
            className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] p-1"
          >
            <button
              type="button"
              onClick={() => setSelectedTimeframe("week")}
              className={cn(
                "rounded-full px-3.5 py-1 text-xs font-medium transition-all duration-200",
                selectedTimeframe === "week"
                  ? "bg-emerald-600 text-white shadow-sm font-semibold"
                  : "text-foreground/70 hover:text-foreground"
              )}
              aria-pressed={selectedTimeframe === "week"}
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => setSelectedTimeframe("month")}
              className={cn(
                "rounded-full px-3.5 py-1 text-xs font-medium transition-all duration-200",
                selectedTimeframe === "month"
                  ? "bg-emerald-600 text-white shadow-sm font-semibold"
                  : "text-foreground/70 hover:text-foreground"
              )}
              aria-pressed={selectedTimeframe === "month"}
            >
              This Month
            </button>
          </div>

          <div className="h-4 w-px bg-foreground/15 hidden sm:block" />

          <span className="ops-dim hidden sm:inline">
            Updated{" "}
            <time dateTime={lastSynced.toISOString()} className="ops-num">
              {lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </time>
          </span>
          <button
            type="button"
            className="ops-text"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label={isRefreshing ? "Syncing dashboard data" : "Sync dashboard data"}
          >
            {isRefreshing ? "Syncing…" : "Sync"}
          </button>
        </div>
      </div>

      {/* ── Hero: the state of things, as one sentence ── */}
      <section
        aria-label="Summary"
        className="grid items-center gap-14 pb-24 pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-36 lg:pt-24"
      >
        <div className={hasRetention ? "lg:col-span-8" : "lg:col-span-12"}>
          <h1 className="ops-hero" data-hero>
            <Words text="Your" />{" "}
            <Fig to="/dashboard/donors" variant="violet">
              {formatBr(activeDonors)} active {plural(activeDonors, "donor", "donors")}
            </Fig>{" "}
            <Words text={activeDonors === 1 ? "is supporting" : "are supporting"} />{" "}
            <Fig to="/dashboard/families" variant="sky">
              {formatBr(families)} {plural(families, "family", "families")}
            </Fig>{" "}
            <Words text={periodLabel} />{" "}
            <Fig to="/dashboard/donations" variant="emerald">
              {periodAmount !== undefined ? formatEtbCompact(periodAmount) : "—"}
            </Fig>{" "}
            <Words text="came in." />{" "}
            {urgentCount > 0 ? (
              <>
                <Fig to="/dashboard/families?urgency=critical" variant="rose">
                  {formatBr(urgentCount)} {plural(urgentCount, "family", "families")}
                </Fig>{" "}
                <Words text={urgentCount === 1 ? "needs someone today." : "need someone today."} />
              </>
            ) : (
              <Words text="No family is waiting for dispatch." />
            )}
          </h1>
          <div className="mt-12">
            <Link to={donateUrl} className="ops-btn">
              <Plus className="w-4 h-4" />
              <span>Record donation</span>
            </Link>
          </div>
        </div>

        {typeof retention === "number" && (
          <div className="lg:col-span-4 lg:translate-y-6 lg:justify-self-end">
            <Retention value={retention} />
          </div>
        )}
      </section>

      {/* ── Body: unboxed, deliberately off-grid ── */}
      <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
        <GivingSection rows={trendRows} timeframe={selectedTimeframe} onTimeframe={setSelectedTimeframe} />

        {/* Urgent */}
        <section data-reveal aria-labelledby="ops-urgent-h" className="lg:col-span-4 lg:col-start-9 lg:mt-28">
          <Head id="ops-urgent-h" title="Families who need us now" />
          {urgentFamilies.length > 0 ? (
            <>
              <ul className="ops-list">
                {urgentFamilies.map((fam: UrgentFamily, i: number) => {
                  const critical = fam.urgencyLevel === "critical";
                  const detail =
                    fam.notes || (fam.membersCount ? `${fam.membersCount} members` : null);
                  return (
                    <li key={fam._id || fam.id || i}>
                      <Link
                        to={`/dashboard/families/${fam._id || fam.id}`}
                        className="ops-row group"
                      >
                        <span
                          className="ops-flag"
                          data-critical={critical ? "" : undefined}
                          style={{ background: critical ? "#f43f5e" : "#f59e0b" }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="ops-name group-hover:text-rose-500 transition-colors">{fam.familyName || `Urgent case ${i + 1}`}</span>
                          {fam.familyHead && <span className="ops-sub block">{fam.familyHead}</span>}
                          {detail && <span className="ops-note line-clamp-2 block">{detail}</span>}
                        </span>
                        <span
                          className={cn(
                            "ops-level px-2.5 py-0.5 rounded-full text-[11px] font-medium border self-start",
                            critical
                              ? "text-rose-500 bg-rose-500/10 border-rose-500/20"
                              : "text-amber-500 bg-amber-500/10 border-amber-500/20"
                          )}
                        >
                          {critical ? "Immediate" : "High"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {urgentCount > urgentFamilies.length && (
                <p className="ops-sub ops-num mt-4">
                  Showing {urgentFamilies.length} of {urgentCount}
                </p>
              )}
              <div className="mt-6">
                <Link to="/dashboard/families?urgency=critical" className="ops-more">
                  Review critical families
                </Link>
              </div>
            </>
          ) : (
            <Empty>No family is waiting for dispatch. Every critical case has an aid worker.</Empty>
          )}
        </section>

        {/* Donors */}
        <section data-reveal aria-labelledby="ops-donors-h" className="lg:col-span-6">
          <Head
            id="ops-donors-h"
            title={selectedTimeframe === "week" ? "Top donors this week" : "Top donors this month"}
            aside={
              <ExpandingViewAll
                variant="editorial"
                title={selectedTimeframe === "week" ? "All top donors this week" : "All top donors this month"}
                description={`Contributors ranked by their active giving ${selectedTimeframe === "week" ? "this week" : "this month"}`}
                className="rounded-lg text-[12px]"
              >
                <div className="ops pl-4 pr-6 rounded-md">
                  {topDonorsExp.length > 0 ? (
                    <ol className="ops-list">{donorRows(topDonorsExp, expLeaderTotal)}</ol>
                  ) : (
                    <Empty>No donors yet {selectedTimeframe === "week" ? "this week" : "this month"}. Recorded donations rank here automatically.</Empty>
                  )}
                </div>
              </ExpandingViewAll>
            }
          />
          {topDonors.length > 0 ? (
            <>
              <ol className="ops-list">{donorRows(topDonors, leaderTotal)}</ol>
              <div className="mt-6">
                <Link to="/dashboard/donors" className="ops-more">
                  Open donors
                </Link>
              </div>
            </>
          ) : (
            <Empty
              action={
                <Link to={donateUrl} className="ops-more">
                  Record a donation
                </Link>
              }
            >
              No donations recorded {selectedTimeframe === "week" ? "this week" : "this month"}. The first one starts the list.
            </Empty>
          )}
        </section>

        {/* Campaigns */}
        <section data-reveal aria-labelledby="ops-camps-h" className="lg:col-span-5 lg:col-start-8 lg:mt-20">
          <Head
            id="ops-camps-h"
            title="Campaigns under way"
            aside={
              <ExpandingViewAll
                variant="editorial"
                title="All campaigns"
                description="Every active fundraising drive"
                className="rounded-lg text-[12px]"
              >
                <div className="ops pl-4 pr-6 rounded-md">
                  {eventsExp.length > 0 ? (
                    <ul className="ops-list">
                      {eventsExp.map((event: any, i: number) => (
                        <CampaignRow key={event._id || event.id || i} event={event} index={i} />
                      ))}
                    </ul>
                  ) : (
                    <Empty>No campaigns are running. Start one to collect toward a goal.</Empty>
                  )}
                </div>
              </ExpandingViewAll>
            }
          />
          {events.length > 0 ? (
            <>
              <ul className="ops-list">
                {events.slice(0, 3).map((event: any, i: number) => (
                  <CampaignRow key={event._id || event.id || i} event={event} index={i} />
                ))}
              </ul>
              <div className="mt-6">
                <Link to="/dashboard/campaigns" className="ops-more">
                  Start a campaign
                </Link>
              </div>
            </>
          ) : (
            <Empty
              action={
                <Link to="/dashboard/campaigns" className="ops-more">
                  Start a campaign
                </Link>
              }
            >
              No campaigns are running. Start one to collect toward a goal.
            </Empty>
          )}
        </section>

        {/* Activity */}
        <section data-reveal aria-labelledby="ops-feed-h" className="lg:col-span-8 lg:col-start-3">
          <Head
            id="ops-feed-h"
            title="Recent activity"
            aside={
              <ExpandingViewAll
                variant="editorial"
                title="All activity"
                description="Complete system activity stream"
                className="rounded-lg text-[12px]"
              >
                <div className="ops pl-4 pr-6 rounded-md">
                  {recentActivitiesExp.length > 0 ? (
                    <ul className="ops-feed">
                      {recentActivitiesExp.map((act: any, i: number) => (
                        <li key={act.id || i}>
                          <p className="ops-sub ops-num">{stamp(act.timestamp)}</p>
                          <p>{act.description}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty>Nothing logged yet. Donations, families and donor changes appear here.</Empty>
                  )}
                </div>
              </ExpandingViewAll>
            }
          />

          <div role="group" aria-label="Filter activity" className="-mt-2 mb-4 flex flex-wrap gap-x-3">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className="ops-text"
                aria-pressed={activityFilter === f}
                onClick={() => setActivityFilter(f)}
              >
                {f[0].toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div
            role="region"
            aria-label="Activity list"
            tabIndex={0}
            data-lenis-prevent
            className="scrollbar-thin max-h-[26rem] overflow-y-auto pr-2"
          >
            {filteredActivities.length > 0 ? (
              <ul className="ops-feed ops-list">
                {filteredActivities.map((act: any, i: number) => (
                  <li key={act.id || i}>
                    <p className="ops-sub ops-num pt-0.5">{stamp(act.timestamp)}</p>
                    <p>{act.description || "System update recorded"}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Nothing here for this filter yet. Try another one.</Empty>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard3;