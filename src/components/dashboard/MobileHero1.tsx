// /**
//  * MobileHero1: the first screen below lg (< 1024px).
//  * Swiss-editorial ledger & precision scrub instrument harmonised with Dashboard5's
//  * Newsreader typography, hairline architecture, and semantic rubric/teal restraint.
//  *
//  * Self-contained drop-in replacement for MobileHero: identical props & exports
//  * (`MobileHero`, `MobileHeroSkeleton`, `MOBILE_HERO_CSS`), zero GSAP dependency,
//  * and strict Emil / animate / build-awwwards-quality-sites discipline.
//  */
// import {
//   useEffect,
//   useLayoutEffect,
//   useRef,
//   useState,
//   type CSSProperties,
//   type KeyboardEvent as RKeyboardEvent,
//   type PointerEvent as RPointerEvent,
//   type ReactNode,
// } from "react";
// import { Link } from "react-router-dom";
// import { ArrowDownRight, ArrowUpRight, Minus, Plus, RefreshCw } from "lucide-react";
// import { formatBr, formatEtb, formatEtbCompact } from "@/components/dashboard/DashKit";
// import {
//   buildSparkPoints,
//   computePeriodStats,
//   formatShortTick,
//   smoothPath,
//   type Timeframe,
//   type TrendRow,
// } from "@/components/dashboard/mobileHeroUtils";
// import { cn } from "@/lib/utils";

// export type { Timeframe, TrendRow };

// export type MobileHeroProps = {
//   firstName: string;
//   timeframe: Timeframe;
//   onTimeframe: (t: Timeframe) => void;
//   amount: number;
//   donors: number;
//   families: number;
//   urgent: number;
//   retention?: number;
//   series: TrendRow[];
//   donateUrl: string;
//   lastSynced: Date;
//   syncing: boolean;
//   onSync: () => void;
//   onScrubTick?: () => void;
// };

// const SPARK_H = 68;
// const SPARK_PAD = { x: 14, top: 8, bottom: 8 };
// const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
// const INTRO_WINDOW_MS = 5 * 60 * 1000;
// let lastIntroAt = 0; // module scope: skips replay on route switches, resets on hard reload

// const TF_OPTIONS: { value: Timeframe; label: string }[] = [
//   { value: "week", label: "This week" },
//   { value: "month", label: "This month" },
// ];

// const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

// const greeting = () => {
//   const h = new Date().getHours();
//   return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
// };

// const stepStyle = (tier: number) => ({ "--i": tier }) as CSSProperties;

// /** Splits "ETB 12.4k" into proportional currency label + unbroken Newsreader numeral. */
// function EditorialFigure({ text, swapping }: { text: string; swapping: boolean }) {
//   const match = /^(ETB)\s+(.+)$/i.exec(text.trim());
//   const currency = match ? match[1].toUpperCase() : "";
//   const numeral = match ? match[2] : text;

//   return (
//     <span className="mh1-fig" data-swap={swapping ? "true" : undefined}>
//       {currency && <span className="mh1-cur">{currency}</span>}
//       <span className="mh1-fig-val">{numeral}</span>
//     </span>
//   );
// }

// /** Inline open circular retention arc tucked on the telemetry baseline. */
// function RetentionInlineArc({ value }: { value: number }) {
//   const pct = Math.max(0, Math.min(100, Math.round(value)));
//   const r = 9;
//   const circ = 2 * Math.PI * r;
//   const len = circ * (pct / 100);
//   const gap = 360 - 360 * (pct / 100);
//   const rotate = -48 + gap / 2;

//   return (
//     <span className="mh1-ret-inline" role="img" aria-label={`Donor retention: ${pct}%`}>
//       <svg viewBox="0 0 24 24" className="mh1-ret-svg" aria-hidden="true" focusable="false">
//         <defs>
//           <linearGradient id="retentionGradMobile" x1="0%" y1="0%" x2="100%" y2="100%">
//             <stop offset="0%" stopColor="#8b5cf6" />
//             <stop offset="100%" stopColor="#10b981" />
//           </linearGradient>
//         </defs>
//         <circle
//           cx="12"
//           cy="12"
//           r={r}
//           fill="none"
//           stroke="hsl(var(--foreground) / 0.12)"
//           strokeWidth="2.25"
//         />
//         {len > 0 && (
//           <g transform={`rotate(${rotate} 12 12)`}>
//             <circle
//               cx="12"
//               cy="12"
//               r={r}
//               fill="none"
//               stroke="url(#retentionGradMobile)"
//               strokeWidth="2.25"
//               strokeLinecap="round"
//               strokeDasharray={`${len} ${circ}`}
//             />
//           </g>
//         )}
//       </svg>
//       <span className="mh1-mnum">{pct}%</span>
//     </span>
//   );
// }

// /** Minimalist precision trend chart with solid hairline floor and 1:1 scrubbing. */
// function GivingSpark({
//   rows,
//   active,
//   onActive,
//   onTick,
//   timeframe,
// }: {
//   rows: TrendRow[];
//   active: number | null;
//   onActive: (i: number | null) => void;
//   onTick?: () => void;
//   timeframe: Timeframe;
// }) {
//   const boxRef = useRef<HTMLDivElement>(null);
//   const dragState = useRef({ pressed: false, startX: 0, startIdx: 0, moved: false });
//   const [width, setWidth] = useState(340);

//   useIsomorphicLayoutEffect(() => {
//     const el = boxRef.current;
//     if (!el) return;
//     const measure = () => {
//       const w = Math.round(el.getBoundingClientRect().width);
//       if (w >= 160) setWidth(w);
//     };
//     measure();
//     if (typeof ResizeObserver === "undefined") return;
//     const ro = new ResizeObserver(([entry]) => {
//       const w = Math.round(entry.contentRect.width);
//       if (w >= 160) setWidth(w);
//     });
//     ro.observe(el);
//     return () => ro.disconnect();
//   }, []);

//   useEffect(() => {
//     const reset = () => {
//       dragState.current.pressed = false;
//       onActive(null);
//     };
//     window.addEventListener("blur", reset);
//     document.addEventListener("visibilitychange", reset);
//     return () => {
//       window.removeEventListener("blur", reset);
//       document.removeEventListener("visibilitychange", reset);
//     };
//   }, [onActive]);

//   const n = rows.length;
//   const pts = buildSparkPoints(rows, width, SPARK_H, SPARK_PAD);
//   const lineD = smoothPath(pts);
//   const baseY = SPARK_H - SPARK_PAD.bottom;
//   const areaD =
//     pts.length >= 2 && lineD
//       ? `${lineD}L${pts[pts.length - 1][0]},${baseY}L${pts[0][0]},${baseY}Z`
//       : "";

//   const idx = active ?? n - 1;
//   const [cx, cy] = pts[idx] ?? [width - SPARK_PAD.x, baseY];

//   const indexAt = (e: RPointerEvent<HTMLDivElement>) => {
//     const rect = e.currentTarget.getBoundingClientRect();
//     const span = Math.max(1, rect.width - SPARK_PAD.x * 2);
//     const ratio = (e.clientX - rect.left - SPARK_PAD.x) / span;
//     return Math.max(0, Math.min(n - 1, Math.round(ratio * (n - 1))));
//   };

//   const scrubTo = (nextIdx: number) => {
//     if (nextIdx === active) return;
//     onTick?.();
//     onActive(nextIdx);
//   };

//   const onKeyDown = (e: RKeyboardEvent<HTMLDivElement>) => {
//     const cur = active ?? n - 1;
//     const keyMap: Record<string, number | null> = {
//       ArrowLeft: cur - 1,
//       ArrowRight: cur + 1,
//       Home: 0,
//       End: n - 1,
//       Escape: null,
//     };
//     if (!(e.key in keyMap)) return;
//     e.preventDefault();
//     const next = keyMap[e.key];
//     onActive(next === null ? null : Math.max(0, Math.min(n - 1, next)));
//   };

//   return (
//     <div className="mh1-spark-wrap">
//       <div
//         ref={boxRef}
//         className="mh1-spark"
//         data-active={active !== null ? "true" : undefined}
//         role="slider"
//         tabIndex={0}
//         aria-label={timeframe === "week" ? "Giving by day" : "Giving by week"}
//         aria-valuemin={0}
//         aria-valuemax={n - 1}
//         aria-valuenow={idx}
//         aria-valuetext={`${rows[idx].name}: ${formatEtb(rows[idx].amount)}`}
//         onKeyDown={onKeyDown}
//         onBlur={() => onActive(null)}
//         onPointerDown={(e) => {
//           if (e.pointerType === "mouse" && e.button !== 0) return;
//           const hit = indexAt(e);
//           dragState.current = {
//             pressed: true,
//             startX: e.clientX,
//             startIdx: hit,
//             moved: false,
//           };
//           e.currentTarget.setPointerCapture?.(e.pointerId);
//           if (e.pointerType === "mouse") {
//             scrubTo(hit);
//           }
//         }}
//         onPointerMove={(e) => {
//           if (e.pointerType === "mouse") {
//             scrubTo(indexAt(e));
//             return;
//           }
//           if (!dragState.current.pressed) return;
//           if (Math.abs(e.clientX - dragState.current.startX) > 6) {
//             dragState.current.moved = true;
//           }
//           if (dragState.current.moved) {
//             scrubTo(indexAt(e));
//           }
//         }}
//         onPointerUp={(e) => {
//           const wasMoved = dragState.current.moved;
//           const hit = indexAt(e);
//           dragState.current.pressed = false;
//           if (e.pointerType !== "mouse" && !wasMoved) {
//             const next = active === hit ? null : hit;
//             if (next !== active) onTick?.();
//             onActive(next);
//           }
//         }}
//         onPointerCancel={() => {
//           dragState.current.pressed = false;
//           onActive(null);
//         }}
//         onPointerLeave={(e) => {
//           if (e.pointerType === "mouse" && !dragState.current.pressed) {
//             onActive(null);
//           }
//         }}
//       >
//         <svg
//           width={width}
//           height={SPARK_H}
//           viewBox={`0 0 ${width} ${SPARK_H}`}
//           aria-hidden="true"
//           focusable="false"
//         >
//           <defs>
//             <linearGradient id="mh1AreaGrad" x1="0" y1="0" x2="0" y2="1">
//               <stop offset="0%" stopColor="var(--mh1-money)" stopOpacity="0.08" />
//               <stop offset="100%" stopColor="var(--mh1-money)" stopOpacity="0" />
//             </linearGradient>
//           </defs>

//           <line
//             className="mh1-spark-base"
//             x1={SPARK_PAD.x}
//             x2={width - SPARK_PAD.x}
//             y1={baseY}
//             y2={baseY}
//           />
//           {areaD && <path d={areaD} fill="url(#mh1AreaGrad)" />}
//           {lineD && <path className="mh1-spark-line" d={lineD} />}

//           <line className="mh1-spark-hair" x1={cx} x2={cx} y1={4} y2={baseY} />
//           <circle className="mh1-spark-dot" cx={cx} cy={cy} r={active !== null ? 4.25 : 3.25} />
//         </svg>
//       </div>

//       <div className="mh1-ticks" aria-hidden="true">
//         {rows.map((r, i) => {
//           const show = n <= 8 || i === 0 || i === n - 1 || i % Math.ceil(n / 6) === 0;
//           if (!show) return null;
//           const leftPct = n === 1 ? 50 : (i / (n - 1)) * 100;
//           return (
//             <span
//               key={r.name + i}
//               className="mh1-tick"
//               data-on={active === i ? "true" : undefined}
//               style={{ left: `${leftPct}%` }}
//             >
//               {formatShortTick(r.name, timeframe)}
//             </span>
//           );
//         })}
//       </div>
//     </div>
//   );
// }

// /** Neutral glass-pebble two-way toggle harmonised with DashboardHeader2. */
// function Segmented({ value, onChange }: { value: Timeframe; onChange: (v: Timeframe) => void }) {
//   const n = TF_OPTIONS.length;
//   const idx = Math.max(0, TF_OPTIONS.findIndex((o) => o.value === value));
//   const clip = `inset(0 ${((n - 1 - idx) / n) * 100}% 0 ${(idx / n) * 100}% round 999px)`;

//   return (
//     <div role="group" aria-label="Dashboard timeframe" className="mh1-seg">
//       {TF_OPTIONS.map((o) => (
//         <button
//           key={o.value}
//           type="button"
//           className="mh1-seg-btn"
//           aria-pressed={o.value === value}
//           onClick={() => {
//             if (o.value !== value) onChange(o.value);
//           }}
//         >
//           {o.label}
//         </button>
//       ))}
//       <span className="mh1-seg-on" aria-hidden="true" style={{ clipPath: clip }}>
//         {TF_OPTIONS.map((o) => (
//           <span key={o.value} className="mh1-seg-btn">
//             {o.label}
//           </span>
//         ))}
//       </span>
//     </div>
//   );
// }

// export function MobileHero({
//   firstName,
//   timeframe,
//   onTimeframe,
//   amount,
//   donors,
//   families,
//   urgent,
//   retention,
//   series,
//   donateUrl,
//   lastSynced,
//   syncing,
//   onSync,
//   onScrubTick,
// }: MobileHeroProps) {
//   const [active, setActive] = useState<number | null>(null);
//   const [swapping, setSwapping] = useState(false);
//   const prevTfRef = useRef<Timeframe>(timeframe);
//   const [still] = useState(() => Date.now() - lastIntroAt < INTRO_WINDOW_MS);

//   useEffect(() => {
//     if (!still) lastIntroAt = Date.now();
//   }, [still]);

//   useEffect(() => {
//     setActive(null);
//     if (prevTfRef.current === timeframe) return;
//     prevTfRef.current = timeframe;
//     setSwapping(true);
//     const id = window.setTimeout(() => setSwapping(false), 150);
//     return () => window.clearTimeout(id);
//   }, [timeframe]);

//   const isWeek = timeframe === "week";
//   const whenLower = isWeek ? "this week" : "this month";
//   const timeText = lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

//   const stats = computePeriodStats(series);
//   const hasSeries = series.length > 1 && stats.total > 0;
//   const activeRow = active !== null ? series[active] : undefined;

//   const displayAmount = activeRow ? activeRow.amount : amount;
//   const displayFigure = formatEtbCompact(displayAmount);

//   const rowSplitTotal = activeRow ? (activeRow.monetary || 0) + (activeRow.inKind || 0) : 0;
//   const displayMoneyPct = activeRow
//     ? rowSplitTotal > 0
//       ? Math.round(((activeRow.monetary || 0) / rowSplitTotal) * 100)
//       : 100
//     : stats.moneyPct;
//   const displayInKindPct = 100 - displayMoneyPct;
//   const isMixedSplit = hasSeries && displayMoneyPct > 0 && displayMoneyPct < 100;

//   const summary =
//     `Your ${formatBr(donors)} active ${plural(donors, "donor", "donors")} ${donors === 1 ? "is" : "are"} supporting ` +
//     `${formatBr(families)} ${plural(families, "family", "families")} ${whenLower}. ${formatEtbCompact(amount)} came in. ` +
//     (urgent > 0
//       ? `${formatBr(urgent)} ${plural(urgent, "family", "families")} ${urgent === 1 ? "needs" : "need"} someone today.`
//       : "No family is waiting for dispatch.");

//   const TrendIcon =
//     stats.trend === "up" ? ArrowUpRight : stats.trend === "down" ? ArrowDownRight : Minus;

//   const monoTag =
//     hasSeries && !isMixedSplit
//       ? displayMoneyPct === 100
//         ? "All monetary"
//         : "All in-kind"
//       : null;

//   let caption: ReactNode;
//   if (activeRow) {
//     caption = (
//       <>
//         <span className="mh1-tag">{activeRow.name}</span>
//         <span>
//           {formatEtbCompact(activeRow.monetary)} money · {formatEtbCompact(activeRow.inKind)} in-kind
//         </span>
//         <button type="button" className="mh1-reset" onClick={() => setActive(null)}>
//           Reset
//         </button>
//       </>
//     );
//   } else if (stats.trend && stats.change !== null) {
//     caption = (
//       <>
//         <span className="mh1-delta" data-dir={stats.trend}>
//           <TrendIcon aria-hidden="true" />
//           {stats.change === 0 ? "Flat" : `${Math.abs(stats.change)}% vs ${formatShortTick(series[0].name, timeframe)}`}
//         </span>
//         {monoTag && <span className="mh1-mono-note">· {monoTag}</span>}
//       </>
//     );
//   } else {
//     caption = (
//       <span>
//         {hasSeries ? (isWeek ? "Last 7 days" : "Last 4 weeks") : "No donations in this period yet."}
//         {monoTag ? ` · ${monoTag}` : ""}
//       </span>
//     );
//   }

//   const hasRetention = typeof retention === "number";

//   return (
//     <section aria-labelledby="mh1-h" className={cn("ops-mh", still && "mh1-still")}>
//       <h1 id="mh1-h" className="sr-only">
//         {summary}
//       </h1>

//       <header className="mh1-mast mh1-in" style={stepStyle(0)}>
//         <p className="mh1-greet">
//           {greeting()}, {firstName}
//         </p>
//         <p className="mh1-date">
//           {new Date().toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}
//         </p>
//       </header>

//       <div className="mh1-ctl mh1-in" style={stepStyle(1)}>
//         <Segmented
//           value={timeframe}
//           onChange={(t) => {
//             if (t !== timeframe) onTimeframe(t);
//           }}
//         />
//         <button
//           type="button"
//           className="mh1-sync"
//           data-busy={syncing ? "true" : undefined}
//           onClick={onSync}
//           disabled={syncing}
//           aria-label={syncing ? "Syncing dashboard data" : `Sync dashboard data. Last synced ${timeText}`}
//         >
//           <time dateTime={lastSynced.toISOString()}>{timeText}</time>
//           <RefreshCw aria-hidden="true" />
//         </button>
//       </div>

//       <div className="mh1-lead mh1-in" style={stepStyle(2)}>
//         <p className="mh1-eyebrow">Came in {whenLower}</p>
//         <Link
//           to="/dashboard/donations"
//           className="mh1-fig-link"
//           aria-label={`${displayFigure} ${activeRow ? `on ${activeRow.name}` : `came in ${whenLower}`}. Open donations`}
//         >
//           <EditorialFigure text={displayFigure} swapping={swapping} />
//         </Link>

//         <p className="mh1-caption">{caption}</p>

//         {hasSeries ? (
//           <GivingSpark
//             rows={series}
//             active={active}
//             onActive={setActive}
//             onTick={onScrubTick}
//             timeframe={timeframe}
//           />
//         ) : (
//           <div className="mh1-spark-empty" aria-hidden="true" />
//         )}

//         {isMixedSplit && (
//           <div className="mh1-split-wrap">
//             <div className="mh1-split" aria-hidden="true">
//               <i className="mh1-split-money" style={{ flexGrow: displayMoneyPct }} />
//               <i className="mh1-split-kind" style={{ flexGrow: displayInKindPct }} />
//             </div>
//             <p className="mh1-split-cap">
//               <span className="mh1-dot mh1-dot-money" aria-hidden="true" />
//               {displayMoneyPct}% money
//               <span className="mh1-dot mh1-dot-kind ml-3" aria-hidden="true" />
//               {displayInKindPct}% in-kind
//             </p>
//           </div>
//         )}
//       </div>

//       <div className="mh1-telemetry mh1-in" style={stepStyle(3)}>
//         <div className={cn("mh1-matrix", hasRetention ? "mh1-matrix-3" : "mh1-matrix-2")}>
//           <Link
//             to="/dashboard/donors"
//             className="mh1-cell"
//             aria-label={`${formatBr(donors)} ${plural(donors, "active donor", "active donors")}`}
//           >
//             <span className="mh1-mnum">{formatBr(donors)}</span>
//             <span className="mh1-mlabel">{plural(donors, "Donor", "Donors")}</span>
//           </Link>

//           <Link
//             to="/dashboard/families"
//             className="mh1-cell"
//             aria-label={`${formatBr(families)} ${plural(families, "family supported", "families supported")}`}
//           >
//             <span className="mh1-mnum">{formatBr(families)}</span>
//             <span className="mh1-mlabel">{plural(families, "Family", "Families")}</span>
//           </Link>

//           {hasRetention && (
//             <div className="mh1-cell mh1-cell-static">
//               <RetentionInlineArc value={retention} />
//               <span className="mh1-mlabel">Retention</span>
//             </div>
//           )}
//         </div>

//         {urgent > 0 ? (
//           <Link to="/dashboard/families?urgency=critical" className="mh1-urgent">
//             <span className="mh1-flag" aria-hidden="true" />
//             <span className="mh1-urgent-num">{formatBr(urgent)}</span>
//             <span className="mh1-urgent-label">
//               {urgent === 1 ? "Needs someone today" : "Need someone today"}
//             </span>
//             <span className="mh1-urgent-go">
//               Review
//               <ArrowUpRight aria-hidden="true" />
//             </span>
//           </Link>
//         ) : (
//           <Link to="/dashboard/families" className="mh1-calm">
//             <span>No family waiting · All critical cases assigned</span>
//             <ArrowUpRight aria-hidden="true" />
//           </Link>
//         )}
//       </div>

//       <div className="mh1-act mh1-in" style={stepStyle(3)}>
//         <Link to={donateUrl} className="mh1-cta">
//           <Plus className="h-4 w-4" aria-hidden="true" />
//           <span>Record donation</span>
//         </Link>
//       </div>
//     </section>
//   );
// }

// /** Structural mirror of MobileHero1 so loading-to-data swap lands without layout jump. */
// export function MobileHeroSkeleton() {
//   return (
//     <section className="ops-mh" aria-hidden="true">
//       <div className="mh1-mast">
//         <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
//         <div className="h-3 w-16 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh1-ctl">
//         <div className="h-[32px] w-[10.75rem] rounded-full bg-foreground/[0.06]" />
//         <div className="h-3.5 w-16 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh1-lead">
//         <div className="h-3 w-28 rounded-full bg-foreground/[0.06]" />
//         <div className="mt-2 h-12 w-36 rounded-lg bg-foreground/[0.08]" />
//         <div className="mt-3 h-3.5 w-44 rounded-full bg-foreground/[0.05]" />
//         <div className="mt-4 h-[68px] w-full rounded-lg bg-foreground/[0.04]" />
//         <div className="mt-2 flex justify-between px-3">
//           {[0, 1, 2, 3, 4, 5, 6].map((i) => (
//             <div key={i} className="h-2.5 w-5 rounded-full bg-foreground/[0.045]" />
//           ))}
//         </div>
//       </div>
//       <div className="mh1-telemetry">
//         <div className="mh1-matrix mh1-matrix-3">
//           {[0, 1, 2].map((i) => (
//             <div key={i} className="mh1-cell space-y-2">
//               <div className="h-7 w-10 rounded bg-foreground/[0.08]" />
//               <div className="h-3 w-16 rounded-full bg-foreground/[0.05]" />
//             </div>
//           ))}
//         </div>
//         <div className="flex items-center justify-between py-3">
//           <div className="h-4 w-44 rounded-full bg-foreground/[0.07]" />
//           <div className="h-3.5 w-14 rounded-full bg-foreground/[0.05]" />
//         </div>
//       </div>
//       <div className="mh1-act">
//         <div className="h-[44px] w-44 rounded-[14px] bg-foreground/[0.08]" />
//       </div>
//     </section>
//   );
// }

// export const MOBILE_HERO_CSS = `
// /* ═══ MobileHero1 (below lg only). Harmonised with Dashboard5 & DashboardHeader2. ═══ */
// .ops-mh{
//   --mh1-out:var(--ease-out, cubic-bezier(.23,1,.32,1));
//   --mh1-drawer:var(--ease-drawer, cubic-bezier(.32,.72,0,1));
//   --mh1-money:#059669;
//   --mh1-cta:#0d9488;
//   --mh1-cta-hover:#0f766e;
//   display:flex;
//   flex-direction:column;
//   width:100%;
//   padding:.125rem 0 2.5rem;
// }
// .dark .ops-mh{
//   --mh1-money:#34d399;
// }
// @media (min-width:1024px){.ops-mh{display:none;}}

// /* Mobile-wide (< 1024px) editorial harmonization across MobileHero1 and Dashboard5 sections below */
// @media (max-width:1023.98px){
//   .ops-first{min-height:0;}
//   .ops-first > :not(.ops-mh){display:none;}
//   .ops-page{padding-top:.625rem;}
//   .ops-page > .grid{row-gap:3rem;}
//   .ops-page [data-reveal] > header{
//     margin-bottom:1rem;
//     padding-bottom:.625rem;
//     border-bottom:1px solid hsl(var(--foreground) / .08);
//   }
//   .ops-h2{font-size:clamp(1.4rem, 1.1rem + 1.2vw, 1.85rem);}
//   .ops-list > li + li{background:none;border-top:1px solid hsl(var(--foreground) / .08);}
//   .ops-row{padding-block:.9rem;}
//   .ops-feed li{grid-template-columns:3.75rem 1fr;gap:.75rem;padding:.75rem 0;}
// }

// @keyframes mh1-rise{
//   from{opacity:0;transform:translate3d(0,6px,0);}
//   to{opacity:1;transform:translate3d(0,0,0);}
// }
// @keyframes mh1-spin{
//   to{transform:rotate(360deg);}
// }

// .mh1-in{
//   animation:mh1-rise 200ms var(--mh1-out) backwards;
//   animation-delay:calc(var(--i,0) * 25ms);
// }
// .mh1-still .mh1-in{
//   animation:none;
// }

// /* Masthead + neutral glass-pebble controls */
// .mh1-mast{
//   display:flex;
//   align-items:baseline;
//   justify-content:space-between;
//   gap:1rem;
// }
// .mh1-greet{
//   margin:0;
//   font:500 14.5px/1.3 var(--sans);
//   color:var(--ink);
// }
// .mh1-date{
//   margin:0;
//   font:400 12.5px/1.3 var(--sans);
//   color:var(--ink-3);
//   font-variant-numeric:tabular-nums;
// }

// .mh1-ctl{
//   display:flex;
//   align-items:center;
//   justify-content:space-between;
//   gap:.75rem;
//   margin-top:.625rem;
// }

// .mh1-seg{
//   position:relative;
//   display:inline-grid;
//   grid-auto-flow:column;
//   grid-auto-columns:1fr;
//   padding:2px;
//   border-radius:999px;
//   background:hsl(var(--foreground) / .045);
//   box-shadow:inset 0 0 0 1px hsl(var(--foreground) / .09);
// }
// .mh1-seg-btn{
//   display:inline-flex;
//   align-items:center;
//   justify-content:center;
//   min-height:28px;
//   padding:0 .8rem;
//   border:0;
//   border-radius:999px;
//   background:none;
//   color:var(--ink-3);
//   font:500 12px/1 var(--sans);
//   white-space:nowrap;
//   cursor:pointer;
//   -webkit-tap-highlight-color:transparent;
//   transition:color 180ms var(--mh1-out), transform 120ms var(--mh1-out);
// }
// .mh1-seg-btn:active{
//   transform:scale(.97);
// }
// .mh1-seg-btn:focus-visible{
//   outline:2px solid hsl(var(--primary));
//   outline-offset:-2px;
// }
// .mh1-seg-on{
//   position:absolute;
//   inset:2px;
//   display:grid;
//   grid-auto-flow:column;
//   grid-auto-columns:1fr;
//   border-radius:999px;
//   background:hsl(var(--foreground) / .1);
//   box-shadow:inset 0 1px 0 hsl(var(--foreground) / .08);
//   color:var(--ink);
//   pointer-events:none;
//   transition:clip-path 220ms var(--mh1-drawer);
// }
// :root:not(.dark) .mh1-seg-on{
//   background:#fff;
//   box-shadow:0 1px 2px hsl(var(--foreground) / .08), inset 0 0 0 1px hsl(var(--foreground) / .06);
// }
// .mh1-seg-on .mh1-seg-btn{
//   font-weight:600;
//   color:var(--ink);
// }

// .mh1-sync{
//   display:inline-flex;
//   align-items:center;
//   gap:.375rem;
//   min-height:40px;
//   margin-right:-.25rem;
//   padding:0 .25rem;
//   border:0;
//   background:none;
//   color:var(--ink-3);
//   font:400 12px/1 var(--sans);
//   white-space:nowrap;
//   font-variant-numeric:tabular-nums;
//   cursor:pointer;
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 140ms var(--mh1-out), color 180ms var(--mh1-out), opacity 180ms var(--mh1-out);
// }
// .mh1-sync:active:not(:disabled){
//   transform:scale(.97);
// }
// .mh1-sync:disabled{
//   cursor:default;
//   opacity:.65;
// }
// .mh1-sync svg{
//   width:13.5px;
//   height:13.5px;
//   flex:none;
// }
// .mh1-sync[data-busy="true"] svg{
//   animation:mh1-spin .75s linear infinite;
// }

// /* Lead figure */
// .mh1-lead{
//   display:flex;
//   flex-direction:column;
//   padding:1.35rem 0 1rem;
// }
// .mh1-eyebrow{
//   margin:0 0 .3rem;
//   font:500 10.5px/1.2 var(--sans);
//   letter-spacing:.15em;
//   text-transform:uppercase;
//   color:var(--ink-3);
// }
// .mh1-fig-link{
//   display:inline-block;
//   width:fit-content;
//   max-width:100%;
//   border-radius:10px;
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 140ms var(--mh1-out);
// }
// .mh1-fig-link:active{
//   transform:scale(.98);
// }
// .mh1-fig{
//   display:inline-flex;
//   align-items:baseline;
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:clamp(2.85rem, 2rem + 3.4vw, 4.35rem);
//   line-height:1.02;
//   letter-spacing:-.035em;
//   color:var(--ink);
//   font-feature-settings:"lnum" 1, "tnum" 1;
//   font-variant-numeric:lining-nums tabular-nums;
//   white-space:nowrap;
//   transition:filter 150ms ease, opacity 150ms ease;
// }
// .mh1-fig[data-swap="true"]{
//   filter:blur(1.5px);
//   opacity:.72;
// }
// .mh1-cur{
//   margin-right:.35rem;
//   font-family:var(--sans);
//   font-size:.72rem;
//   font-weight:600;
//   letter-spacing:.12em;
//   text-transform:uppercase;
//   color:var(--ink-3);
// }
// .mh1-fig-val{
//   display:inline-block;
// }

// .mh1-caption{
//   display:flex;
//   flex-wrap:wrap;
//   align-items:baseline;
//   gap:.2rem .45rem;
//   min-height:1.35em;
//   margin:.5rem 0 0;
//   font:400 12.5px/1.35 var(--sans);
//   color:var(--ink-2);
//   font-variant-numeric:tabular-nums;
// }
// .mh1-delta{
//   display:inline-flex;
//   align-items:center;
//   gap:.2rem;
//   font-weight:500;
//   color:var(--ink);
// }
// .mh1-delta svg{
//   width:13px;
//   height:13px;
// }
// .mh1-delta[data-dir="up"]{color:var(--mh1-money);}
// .mh1-delta[data-dir="down"]{color:var(--rubric);}
// .mh1-mono-note{color:var(--ink-3);}
// .mh1-tag{font-weight:600;color:var(--ink);}
// .mh1-reset{
//   margin-left:auto;
//   padding:.125rem .45rem;
//   border:0;
//   border-radius:999px;
//   background:hsl(var(--foreground) / .07);
//   color:var(--ink-2);
//   font:500 11px/1.3 var(--sans);
//   cursor:pointer;
//   transition:transform 120ms var(--mh1-out), background-color 150ms ease, color 150ms ease;
// }
// .mh1-reset:active{
//   transform:scale(.96);
// }

// /* Minimalist sparkline + solid hairline floor */
// .mh1-spark-wrap{
//   margin-top:.75rem;
// }
// .mh1-spark{
//   position:relative;
//   height:68px;
//   border-radius:8px;
//   cursor:crosshair;
//   touch-action:pan-y;
//   user-select:none;
//   -webkit-user-select:none;
//   -webkit-touch-callout:none;
//   -webkit-tap-highlight-color:transparent;
// }
// .mh1-spark:focus-visible{
//   outline:2px solid hsl(var(--primary));
//   outline-offset:3px;
// }
// .mh1-spark svg{
//   display:block;
//   width:100%;
//   height:100%;
//   overflow:visible;
// }
// .mh1-spark-empty{
//   height:1px;
//   margin-top:.875rem;
//   background:hsl(var(--foreground) / .08);
// }
// .mh1-spark-base{
//   stroke:hsl(var(--foreground) / .08);
//   stroke-width:1;
// }
// .mh1-spark-line{
//   fill:none;
//   stroke:var(--mh1-money);
//   stroke-width:1.75;
//   stroke-linecap:round;
//   stroke-linejoin:round;
// }
// .mh1-spark-hair{
//   stroke:var(--ink-3);
//   stroke-width:1;
//   opacity:0;
//   transition:opacity 140ms var(--mh1-out);
// }
// .mh1-spark[data-active="true"] .mh1-spark-hair{
//   opacity:.55;
// }
// .mh1-spark-dot{
//   fill:var(--mh1-money);
//   stroke:hsl(var(--background));
//   stroke-width:2;
// }

// .mh1-ticks{
//   position:relative;
//   height:14px;
//   margin:.375rem 14px 0;
// }
// .mh1-tick{
//   position:absolute;
//   top:0;
//   transform:translateX(-50%);
//   font:500 10.5px/1 var(--sans);
//   color:var(--ink-3);
//   font-variant-numeric:tabular-nums;
//   white-space:nowrap;
//   transition:color 140ms var(--mh1-out);
// }
// .mh1-tick[data-on="true"]{
//   color:var(--ink);
//   font-weight:600;
// }

// /* Mixed-only money vs in-kind split */
// .mh1-split-wrap{
//   margin-top:.875rem;
// }
// .mh1-split{
//   display:flex;
//   gap:3px;
//   height:2px;
//   max-width:10.5rem;
// }
// .mh1-split > i{
//   display:block;
//   height:100%;
//   min-width:3px;
//   border-radius:3px;
// }
// .mh1-split-money{background:var(--mh1-money);}
// .mh1-split-kind{background:var(--ochre);}
// .mh1-split-cap{
//   display:flex;
//   align-items:center;
//   margin:.45rem 0 0;
//   font:400 11.5px/1.2 var(--sans);
//   color:var(--ink-3);
//   font-variant-numeric:tabular-nums;
// }
// .mh1-dot{
//   display:inline-block;
//   width:5px;
//   height:5px;
//   border-radius:50%;
//   margin-right:.35rem;
// }
// .mh1-dot-money{background:var(--mh1-money);}
// .mh1-dot-kind{background:var(--ochre);}

// /* Architectural hairline telemetry matrix */
// .mh1-telemetry{
//   margin-top:.25rem;
//   border-top:1px solid hsl(var(--foreground) / .09);
//   border-bottom:1px solid hsl(var(--foreground) / .09);
// }
// .mh1-matrix{
//   display:grid;
//   grid-auto-flow:column;
// }
// .mh1-matrix-3{grid-template-columns:repeat(3, minmax(0, 1fr));}
// .mh1-matrix-2{grid-template-columns:repeat(2, minmax(0, 1fr));}
// .mh1-cell{
//   position:relative;
//   display:flex;
//   flex-direction:column;
//   justify-content:center;
//   gap:.25rem;
//   min-width:0;
//   padding:.875rem .5rem .875rem 0;
//   -webkit-tap-highlight-color:transparent;
//   transition:opacity 160ms var(--mh1-out), transform 140ms var(--mh1-out);
// }
// .mh1-cell + .mh1-cell{
//   padding-left:.65rem;
//   border-left:1px solid hsl(var(--foreground) / .08);
// }
// .mh1-cell:not(.mh1-cell-static):active{
//   transform:scale(.97);
// }
// .mh1-cell:focus-visible{
//   outline:2px solid hsl(var(--primary));
//   outline-offset:-2px;
//   border-radius:6px;
// }
// .mh1-mnum{
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:1.625rem;
//   line-height:1;
//   letter-spacing:-.03em;
//   font-variant-numeric:lining-nums tabular-nums;
//   color:var(--ink);
// }
// .mh1-mlabel{
//   font:400 12px/1.25 var(--sans);
//   color:var(--ink-3);
//   white-space:nowrap;
//   overflow:hidden;
//   text-overflow:ellipsis;
// }
// .mh1-ret-inline{
//   display:inline-flex;
//   align-items:center;
//   gap:.375rem;
// }
// .mh1-ret-svg{
//   width:20px;
//   height:20px;
//   flex:none;
//   overflow:visible;
// }

// /* Single-line urgent / calm status callout */
// .mh1-urgent,
// .mh1-calm{
//   position:relative;
//   display:flex;
//   align-items:center;
//   gap:.625rem;
//   min-height:44px;
//   padding:.625rem 0;
//   border-top:1px solid hsl(var(--foreground) / .08);
//   -webkit-tap-highlight-color:transparent;
//   transition:opacity 160ms var(--mh1-out), transform 140ms var(--mh1-out);
// }
// .mh1-urgent:active,
// .mh1-calm:active{
//   transform:scale(.985);
// }
// .mh1-urgent:focus-visible,
// .mh1-calm:focus-visible{
//   outline:2px solid hsl(var(--primary));
//   outline-offset:-2px;
//   border-radius:6px;
// }
// .mh1-flag{
//   flex:none;
//   width:2.5px;
//   height:1.15rem;
//   border-radius:2px;
//   background:var(--rubric);
// }
// .mh1-urgent-num{
//   font-family:var(--serif);
//   font-weight:400;
//   font-size:1.25rem;
//   line-height:1;
//   font-variant-numeric:lining-nums tabular-nums;
//   color:var(--rubric);
// }
// .mh1-urgent-label{
//   min-width:0;
//   flex:1;
//   font:500 13px/1.25 var(--sans);
//   color:var(--ink);
//   white-space:nowrap;
//   overflow:hidden;
//   text-overflow:ellipsis;
// }
// .mh1-urgent-go{
//   display:inline-flex;
//   align-items:center;
//   gap:.25rem;
//   flex:none;
//   font:500 12px/1 var(--sans);
//   color:var(--rubric);
// }
// .mh1-urgent-go svg,
// .mh1-calm svg{
//   width:14px;
//   height:14px;
//   flex:none;
//   transition:transform 180ms var(--mh1-out);
// }
// .mh1-calm{
//   justify-content:space-between;
//   font:400 12.5px/1.3 var(--sans);
//   color:var(--ink-3);
// }

// /* Primary action matching Dashboard5 .ops-btn */
// .mh1-act{
//   margin-top:1.25rem;
// }
// .ops-mh .mh1-cta{
//   display:inline-flex;
//   align-items:center;
//   justify-content:center;
//   gap:.5rem;
//   width:auto;
//   min-width:11.5rem;
//   min-height:44px;
//   padding:0 1.45rem;
//   border-radius:14px;
//   border:1px solid rgba(13,148,136,.3);
//   background:var(--mh1-cta);
//   font:600 14px/1 var(--sans);
//   box-shadow:0 4px 14px 0 rgba(13,148,136,.2);
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 140ms var(--mh1-out), background-color 200ms var(--mh1-out), box-shadow 200ms var(--mh1-out);
// }
// .ops-mh a.mh1-cta{
//   color:#fff;
//   text-decoration:none;
// }
// .mh1-cta:active{
//   transform:scale(.97);
// }

// /* Pointer-gated hover states (never sticky on touch) */
// @media (hover:hover) and (pointer:fine){
//   .mh1-seg-btn:hover{color:var(--ink);}
//   .mh1-sync:hover:not(:disabled){color:var(--ink);}
//   .mh1-reset:hover{background:hsl(var(--foreground) / .12); color:var(--ink);}
//   .mh1-cell:not(.mh1-cell-static):hover .mh1-mlabel{color:var(--ink);}
//   .mh1-urgent:hover .mh1-urgent-go svg,
//   .mh1-calm:hover svg{transform:translate3d(2px,-2px,0);}
//   .ops-mh a.mh1-cta:hover{
//     background:var(--mh1-cta-hover);
//     transform:translate3d(0,-1px,0);
//     box-shadow:0 6px 20px 0 rgba(13,148,136,.3);
//   }
// }

// /* Short viewports */
// @media (max-height:700px){
//   .mh1-lead{padding:1rem 0 .75rem;}
//   .mh1-cell{padding-block:.75rem;}
//   .mh1-act{margin-top:1rem;}
// }

// /* Gentle reduced motion: keep opacity/color comprehension, drop transform/filter/keyframes */
// @media (prefers-reduced-motion:reduce){
//   .ops-mh *{
//     animation:none !important;
//     transition-property:opacity,color,background-color,border-color;
//     transition-duration:160ms;
//     transition-timing-function:ease;
//   }
//   .mh1-fig[data-swap="true"]{
//     filter:none;
//   }
// }
// `;

/**
 * MobileHero v2: the first screen below lg. Drop-in for MobileHero.tsx (same exports and props).
 *
 * ART DIRECTION
 *   Visual thesis: a printed ledger page. One serif figure is the moment. Stitched rules and quiet
 *   sans UI sit around it, and nothing else fades in.
 *   Focal asset: the figure, Newsreader 300 with lining tabular numerals. No imagery.
 *   Type: Newsreader for figures and titles, Hanken Grotesk for UI and captions. Two families, clearly apart.
 *   Palette: ink (theme foreground), money #059669 (CTA #047857), ochre (in-kind),
 *            donor #7C3AED, family #0284C7, urgent #E11D48.
 *   Layout, top to bottom:
 *     Good afternoon, Kujo                 Wed, Dec 2
 *                                          Synced 12:28 PM
 *     [This week | This month]                       (sync)
 *     ─────────────────────────────────────────────────────
 *     ETB 0
 *     came in this month   Down 100% on Week 1
 *     ╱‾‾‾‾╲___________________________________
 *     ▬▬▬▬▬▬ 78% money     22% in-kind
 *     ─────────────────────────────────────────────────────
 *     0   Active donors                                  ↗
 *         24% retention
 *     ...
 *     [ + Record donation ]
 *
 * MOTION NARRATIVE
 *   One arrival: greeting words rise, rules draw, the trend draws while the digits roll up from zero.
 *   A timeframe change morphs the curve into its new shape and rolls the figure, so the change is visible.
 *   Scrubbing follows the pointer directly. Sync and refetches never replay the arrival.
 *   Motion stack: GSAP timeline for the greeting and rules, GSAP tweens for the trend draw-in and the
 *   curve morph, CSS for digit rolls, press, hover and focus.
 *
 * DECISIONS
 *   Three.js: none. Scroll engine: none added, the shell's existing one is untouched.
 *   Icons: lucide-react, the set the dashboard already ships. Iconify would add a second icon system for three glyphs.
 *   Web-design skills applied: build-awwwards-quality-sites (direction, motion stack, validation) and
 *   frontend-design (one memorable element, no eyebrow labels, no fade-up on every block, empty states as direction).
 *
 * VALIDATION
 *   Not run here: no project build or browser was available. Before shipping, check 390px and 1440px widths,
 *   keyboard and touch scrubbing, prefers-reduced-motion, a rapid Week/Month toggle, and first-screen fit on a 390×844 device.
 */
// import {
//   useEffect,
//   useLayoutEffect,
//   useRef,
//   useState,
//   type CSSProperties,
//   type KeyboardEvent as RKeyboardEvent,
//   type PointerEvent as RPointerEvent,
//   type ReactNode,
// } from "react";
// import { Link } from "react-router-dom";
// import gsap from "gsap";
// import { ArrowUpRight, Plus, RefreshCw } from "lucide-react";
// import { formatBr, formatEtb, formatEtbCompact, prefersReducedMotion } from "@/components/dashboard/DashKit";
// import { cn } from "@/lib/utils";

// export type Timeframe = "week" | "month";
// export type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

// export type MobileHeroProps = {
//   firstName: string;
//   timeframe: Timeframe;
//   onTimeframe: (t: Timeframe) => void;
//   amount: number;
//   donors: number;
//   families: number;
//   urgent: number;
//   retention?: number;
//   series: TrendRow[];
//   donateUrl: string;
//   lastSynced: Date;
//   syncing: boolean;
//   onSync: () => void;
//   onScrubTick?: () => void;
// };

// type LedgerRow = {
//   key: string;
//   to: string;
//   value: string;
//   tone: "donor" | "family" | "urgent" | "calm";
//   title: string;
//   sub: ReactNode;
// };

// const SPARK_H = 52;
// const PAD_X = 6;
// const PAD_TOP = 8;
// const PAD_BOTTOM = 6;
// const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
// const FIG_RE = /^(\D*?)(\d[\d.,]*[kKmMbB]?)(.*)$/;
// const INTRO_WINDOW_MS = 5 * 60 * 1000;
// let lastIntroAt = 0; // module scope: survives route changes, resets on full reload
// const TF_OPTIONS: { value: Timeframe; label: string }[] = [
//   { value: "week", label: "This week" },
//   { value: "month", label: "This month" },
// ];

// const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
// const greeting = () => {
//   const h = new Date().getHours();
//   return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
// };

// /* ── Curve geometry. Heights are normalised 0..1 so two series can morph into each other. ── */

// /** Quadratic midpoints: smooth through the data, no overshoot below the baseline. */
// function smoothPath(p: [number, number][]) {
//   let d = `M${p[0][0]},${p[0][1]}`;
//   for (let i = 1; i < p.length - 1; i++) {
//     d += `Q${p[i][0]},${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`;
//   }
//   const last = p[p.length - 1];
//   return `${d}L${last[0]},${last[1]}`;
// }

// const buildPath = (vals: number[], W: number) =>
//   smoothPath(
//     vals.map(
//       (h, i) =>
//         [
//           PAD_X + (i / (vals.length - 1)) * (W - PAD_X * 2),
//           PAD_TOP + (1 - h) * (SPARK_H - PAD_TOP - PAD_BOTTOM),
//         ] as [number, number]
//     )
//   );

// /** Linear resample to N points, so series of different lengths can morph. */
// const resample = (v: number[], N: number) =>
//   Array.from({ length: N }, (_, i) => {
//     if (v.length === 1) return v[0];
//     const p = (i / (N - 1)) * (v.length - 1);
//     const j = Math.min(v.length - 2, Math.floor(p));
//     const f = p - j;
//     return v[j] * (1 - f) + v[j + 1] * f;
//   });

// const sameValues = (a: number[], b: number[]) =>
//   a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6);

// /* ── Type: words that rise once inside a mask. The unsplit text stays the accessible name. ── */
// function Words({ text }: { text: string }) {
//   const words = text.split(" ");
//   return (
//     <>
//       <span className="sr-only">{text}</span>
//       <span aria-hidden="true">
//         {words.map((w, i) => (
//           <span key={i} className="mh-w">
//             <span className="mh-wi">{w}</span>
//             {i < words.length - 1 ? " " : ""}
//           </span>
//         ))}
//       </span>
//     </>
//   );
// }

// /** One odometer column. `armed` drives the transform, so digits roll up from 0 and retarget mid-roll. */
// function Roll({ d, order, armed }: { d: number; order: number; armed: boolean }) {
//   return (
//     <span className="mh-roll">
//       <span
//         className="mh-strip"
//         style={{ transform: `translate3d(0, ${armed ? -d : 0}em, 0)`, "--o": order } as CSSProperties}
//       >
//         {DIGITS.map((n) => (
//           <i key={n}>{n}</i>
//         ))}
//       </span>
//     </span>
//   );
// }

// /** "ETB 12.4K": small unit, rolling digits, static glyphs. Never re-formats the text. */
// function RollingNumber({ text, armed, className }: { text: string; armed: boolean; className?: string }) {
//   const m = FIG_RE.exec(text);
//   if (!m) return <span className={className}>{text}</span>;
//   const lead = m[1].trim();
//   const tail = m[3].trim();
//   const body = Array.from(m[2]);
//   return (
//     <span className={cn("mh-n", className)} style={{ "--n": body.length } as CSSProperties}>
//       <span className="sr-only">{text}</span>
//       <span className="mh-n-vis" aria-hidden="true">
//         {lead && <span className="mh-cur">{lead}</span>}
//         {body.map((c, i) =>
//           /\d/.test(c) ? (
//             <Roll key={i} d={Number(c)} order={i} armed={armed} />
//           ) : (
//             <span key={i} className="mh-glyph">
//               {c}
//             </span>
//           )
//         )}
//         {tail && <span className="mh-cur mh-cur-tail">{tail}</span>}
//       </span>
//     </span>
//   );
// }

// function MiniRing({ pct }: { pct: number }) {
//   const r = 5;
//   return (
//     <svg viewBox="0 0 14 14" className="mh-ring" aria-hidden="true">
//       <circle cx="7" cy="7" r={r} fill="none" strokeWidth="2" className="mh-track" />
//       {pct > 0 && (
//         <circle
//           cx="7"
//           cy="7"
//           r={r}
//           fill="none"
//           strokeWidth="2"
//           strokeLinecap="round"
//           pathLength={100}
//           strokeDasharray={`${pct} 100`}
//           transform="rotate(-90 7 7)"
//           className="mh-arc"
//         />
//       )}
//     </svg>
//   );
// }

// function Segmented({ value, onChange }: { value: Timeframe; onChange: (v: Timeframe) => void }) {
//   const n = TF_OPTIONS.length;
//   const i = Math.max(0, TF_OPTIONS.findIndex((o) => o.value === value));
//   const clip = `inset(0 ${((n - 1 - i) / n) * 100}% 0 ${(i / n) * 100}% round 999px)`;
//   return (
//     <div role="group" aria-label="Dashboard timeframe" className="mh-seg">
//       {TF_OPTIONS.map((o) => (
//         <button
//           key={o.value}
//           type="button"
//           className="mh-seg-btn"
//           aria-pressed={o.value === value}
//           onClick={() => {
//             if (o.value !== value) onChange(o.value);
//           }}
//         >
//           {o.label}
//         </button>
//       ))}
//       {/* the "on" copy of the labels, clipped to the active half, so the label colour flips under the thumb */}
//       <span className="mh-seg-on" aria-hidden="true" style={{ clipPath: clip }}>
//         {TF_OPTIONS.map((o) => (
//           <span key={o.value} className="mh-seg-btn">
//             {o.label}
//           </span>
//         ))}
//       </span>
//     </div>
//   );
// }

// /**
//  * The trend as a hairline you can scrub. The curve is drawn imperatively: a GSAP draw-in on mount,
//  * then a data change morphs it. A re-render while scrubbing never snaps it back mid-morph.
//  */
// function Spark({
//   rows,
//   active,
//   onActive,
//   onTick,
//   timeframe,
// }: {
//   rows: TrendRow[];
//   active: number | null;
//   onActive: (i: number | null) => void;
//   onTick?: () => void;
//   timeframe: Timeframe;
// }) {
//   const rootRef = useRef<HTMLDivElement>(null);
//   const pathRef = useRef<SVGPathElement>(null);
//   const shown = useRef<number[] | null>(null); // heights currently on screen
//   const pressed = useRef(false);
//   const [width, setWidth] = useState(320);

//   const n = rows.length;
//   const max = Math.max(...rows.map((r) => r.amount || 0));
//   const heights = rows.map((r) => (max ? (r.amount || 0) / max : 0));
//   const sig = heights.join(","); // stable key: re-runs the curve effect only when the shape changes

//   useLayoutEffect(() => {
//     const el = rootRef.current;
//     if (!el) return;
//     const ro = new ResizeObserver(([e]) => setWidth(Math.max(160, Math.round(e.contentRect.width))));
//     ro.observe(el);
//     return () => ro.disconnect();
//   }, []);

//   // The draw-in runs once per mount, on the arrival beat. It is separate from the morph effect below,
//   // so a width change never restarts it. Skipped on a revisit (.mh-still) and under reduced motion.
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const path = pathRef.current;
//     if (!root || !path || prefersReducedMotion() || root.closest(".mh-still")) return;
//     const draw = gsap.fromTo(
//       path,
//       { strokeDasharray: 1, strokeDashoffset: 1 },
//       {
//         strokeDashoffset: 0,
//         duration: 1.1,
//         delay: 0.35,
//         ease: "power2.inOut",
//         clearProps: "strokeDasharray,strokeDashoffset",
//       }
//     );
//     return () => {
//       draw.kill();
//     };
//   }, []);

//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const path = pathRef.current;
//     if (!root || !path) return;
//     const to = sig.split(",").map(Number);
//     const draw = (vals: number[]) => path.setAttribute("d", buildPath(vals, width));
//     const from = shown.current;

//     if (!from || from.length < 2 || sameValues(from, to) || prefersReducedMotion()) {
//       draw(to);
//       shown.current = to;
//       return;
//     }

//     // Morph from what is on screen (even mid-morph) to the new shape.
//     const N = Math.max(from.length, to.length);
//     const a = resample(from, N);
//     const b = resample(to, N);
//     const s = { t: 0 };
//     root.dataset.morph = "";
//     const tween = gsap.to(s, {
//       t: 1,
//       duration: 0.55,
//       ease: "power3.out",
//       onUpdate: () => {
//         const cur = a.map((v, i) => v + (b[i] - v) * s.t);
//         shown.current = cur;
//         draw(cur);
//       },
//       onComplete: () => {
//         delete root.dataset.morph;
//         shown.current = to;
//         draw(to);
//       },
//     });
//     return () => {
//       tween.kill();
//       delete root.dataset.morph;
//     };
//   }, [sig, width, timeframe]);

//   const idx = active ?? n - 1;
//   const x = (i: number) => PAD_X + (i / (n - 1)) * (width - PAD_X * 2);
//   const y = (v: number) => PAD_TOP + (1 - v) * (SPARK_H - PAD_TOP - PAD_BOTTOM);
//   const cx = x(idx);
//   const cy = y(heights[idx]);

//   const indexAt = (e: RPointerEvent<HTMLDivElement>) => {
//     const box = e.currentTarget.getBoundingClientRect();
//     const f = (e.clientX - box.left - PAD_X) / Math.max(1, box.width - PAD_X * 2);
//     return Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
//   };
//   const scrubTo = (i: number) => {
//     if (i === active) return;
//     onTick?.();
//     onActive(i);
//   };

//   // Left and Right step, Home and End jump, Escape releases. Up and Down stay with the page.
//   const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
//     const cur = active ?? n - 1;
//     const map: Record<string, number | null> = {
//       ArrowLeft: cur - 1,
//       ArrowRight: cur + 1,
//       Home: 0,
//       End: n - 1,
//       Escape: null,
//     };
//     if (!(e.key in map)) return;
//     e.preventDefault();
//     const v = map[e.key];
//     onActive(v === null ? null : Math.max(0, Math.min(n - 1, v)));
//   };

//   // Never leave a scrub hanging when the window blurs or the tab hides.
//   useEffect(() => {
//     const reset = () => {
//       pressed.current = false;
//       onActive(null);
//     };
//     window.addEventListener("blur", reset);
//     document.addEventListener("visibilitychange", reset);
//     return () => {
//       window.removeEventListener("blur", reset);
//       document.removeEventListener("visibilitychange", reset);
//     };
//   }, [onActive]);

//   return (
//     <div
//       ref={rootRef}
//       className="mh-spark"
//       data-active={active !== null ? "" : undefined}
//       role="slider"
//       tabIndex={0}
//       aria-label={timeframe === "week" ? "Giving by day" : "Giving by week"}
//       aria-valuemin={0}
//       aria-valuemax={n - 1}
//       aria-valuenow={idx}
//       aria-valuetext={`${rows[idx].name}: ${formatEtb(rows[idx].amount)}`}
//       onKeyDown={onKey}
//       onBlur={() => onActive(null)}
//       onPointerDown={(e) => {
//         if (e.pointerType === "mouse" && e.button !== 0) return;
//         pressed.current = true;
//         e.currentTarget.setPointerCapture(e.pointerId);
//         scrubTo(indexAt(e));
//       }}
//       onPointerMove={(e) => {
//         if (pressed.current || e.pointerType === "mouse") scrubTo(indexAt(e));
//       }}
//       onPointerUp={(e) => {
//         pressed.current = false;
//         if (e.pointerType !== "mouse") onActive(null);
//       }}
//       onPointerCancel={() => {
//         pressed.current = false;
//         onActive(null);
//       }}
//       onPointerLeave={(e) => {
//         if (e.pointerType === "mouse" && !pressed.current) onActive(null);
//       }}
//     >
//       <svg width={width} height={SPARK_H} viewBox={`0 0 ${width} ${SPARK_H}`} aria-hidden="true" focusable="false">
//         <line
//           className="mh-spark-base"
//           x1={PAD_X}
//           x2={width - PAD_X}
//           y1={SPARK_H - PAD_BOTTOM}
//           y2={SPARK_H - PAD_BOTTOM}
//         />
//         <path ref={pathRef} pathLength={1} className="mh-spark-line" />
//         <line className="mh-spark-hair" x1={cx} x2={cx} y1={0} y2={SPARK_H} />
//         <circle className="mh-spark-dot" cx={cx} cy={cy} r={4} />
//       </svg>
//     </div>
//   );
// }

// export function MobileHero({
//   firstName,
//   timeframe,
//   onTimeframe,
//   amount,
//   donors,
//   families,
//   urgent,
//   retention,
//   series,
//   donateUrl,
//   lastSynced,
//   syncing,
//   onSync,
//   onScrubTick,
// }: MobileHeroProps) {
//   const rootRef = useRef<HTMLElement>(null);
//   const [active, setActive] = useState<number | null>(null);
//   // Within the window, skip the arrival (route back-and-forth). Otherwise play it once.
//   const [still] = useState(() => Date.now() - lastIntroAt < INTRO_WINDOW_MS);
//   const [armed, setArmed] = useState(still);

//   useEffect(() => {
//     if (!still) lastIntroAt = Date.now();
//   }, [still]);

//   // Digits paint at 0, then roll to their values on the second frame.
//   useEffect(() => {
//     if (armed) return;
//     let inner = 0;
//     const outer = requestAnimationFrame(() => {
//       inner = requestAnimationFrame(() => setArmed(true));
//     });
//     return () => {
//       cancelAnimationFrame(outer);
//       cancelAnimationFrame(inner);
//     };
//   }, [armed]);

//   useEffect(() => {
//     setActive(null);
//   }, [timeframe]);

//   // The one arrival. Start states are set before paint, so nothing flashes. Under reduced motion,
//   // or on a revisit, nothing is set and the resting CSS layout shows at once.
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     if (!root || still || prefersReducedMotion()) return;
//     const ctx = gsap.context(() => {
//       const words = root.querySelectorAll(".mh-wi");
//       const rules = root.querySelectorAll("[data-rule]");
//       gsap.set(words, { yPercent: 110 });
//       gsap.set(rules, { clipPath: "inset(0 100% 0 0)" });
//       gsap
//         .timeline({ defaults: { ease: "power3.out" } })
//         .to(words, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0)
//         .to(rules, { clipPath: "inset(0 0% 0 0)", duration: 0.8, stagger: 0.07 }, 0.15);
//     }, root);
//     return () => ctx.revert();
//   }, [still]);

//   const isWeek = timeframe === "week";
//   const When = isWeek ? "This week" : "This month";
//   const when = When.toLowerCase();
//   const time = lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
//   const date = new Date().toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });

//   const row = active !== null ? series[active] : undefined;
//   const first = series[0];
//   const last = series[series.length - 1];
//   const total = series.reduce((s, r) => s + (r.amount || 0), 0);
//   const hasSeries = series.length > 1 && total > 0;
//   const monetary = series.reduce((s, r) => s + (r.monetary || 0), 0);
//   const inKind = series.reduce((s, r) => s + (r.inKind || 0), 0);
//   const moneyPct = monetary + inKind > 0 ? Math.round((monetary / (monetary + inKind)) * 100) : 100;
//   const change =
//     hasSeries && first.amount > 0 ? Math.round(((last.amount - first.amount) / first.amount) * 100) : null;
//   const trend = change === null ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";

//   const figure = formatEtbCompact(row ? row.amount : amount);
//   const pct = typeof retention === "number" ? Math.max(0, Math.min(100, Math.round(retention))) : null;
//   const noMoney = amount === 0 && total === 0;

//   const summary =
//     `Your ${formatBr(donors)} active ${plural(donors, "donor", "donors")} ${donors === 1 ? "is" : "are"} supporting ` +
//     `${formatBr(families)} ${plural(families, "family", "families")} ${when}. ${formatEtbCompact(amount)} came in. ` +
//     (urgent > 0
//       ? `${formatBr(urgent)} ${plural(urgent, "family", "families")} ${urgent === 1 ? "needs" : "need"} someone today.`
//       : "No family is waiting for dispatch.");

//   // Caption: the figure's context in plain sentences. Chips are separated by gap, not by middle dots.
//   let caption: ReactNode;
//   if (row) {
//     caption = (
//       <>
//         <span className="mh-tag">{row.name}</span>
//         <span>
//           money {formatEtbCompact(row.monetary)}, in-kind {formatEtbCompact(row.inKind)}
//         </span>
//       </>
//     );
//   } else if (noMoney) {
//     caption = <span>No donations yet {when}. Record one to start the trend.</span>;
//   } else if (trend && change !== null) {
//     caption = (
//       <>
//         <span>came in {when}</span>
//         <span className="mh-delta" data-dir={trend}>
//           {change !== 0 && <ArrowUpRight aria-hidden="true" />}
//           {change === 0 ? `Flat on ${first.name}` : `${trend === "up" ? "Up" : "Down"} ${Math.abs(change)}% on ${first.name}`}
//         </span>
//       </>
//     );
//   } else {
//     caption = <span>came in {when}</span>;
//   }

//   const ledger: LedgerRow[] = [
//     {
//       key: "donors",
//       to: "/dashboard/donors",
//       value: formatBr(donors),
//       tone: "donor",
//       title: plural(donors, "Active donor", "Active donors"),
//       sub:
//         pct !== null ? (
//           <>
//             <MiniRing pct={pct} />
//             {pct}% retention
//           </>
//         ) : (
//           When
//         ),
//     },
//     {
//       key: "families",
//       to: "/dashboard/families",
//       value: formatBr(families),
//       tone: "family",
//       title: plural(families, "Family supported", "Families supported"),
//       sub: "Verified",
//     },
//     urgent > 0
//       ? {
//           key: "urgent",
//           to: "/dashboard/families?urgency=critical",
//           value: formatBr(urgent),
//           tone: "urgent",
//           title: urgent === 1 ? "Needs someone today" : "Need someone today",
//           sub: "Review critical cases",
//         }
//       : {
//           key: "urgent",
//           to: "/dashboard/families",
//           value: formatBr(0),
//           tone: "calm",
//           title: "No family waiting",
//           sub: "Every critical case has an aid worker",
//         },
//   ];

//   return (
//     <section ref={rootRef} aria-labelledby="mh-h" className={cn("ops-mh", still && "mh-still")}>
//       <h1 id="mh-h" className="sr-only">
//         {summary}
//       </h1>

//       <header className="mh-mast">
//         <p className="mh-greet">
//           <Words text={`${greeting()}, ${firstName}`} />
//         </p>
//         <div className="mh-meta">
//           <p className="mh-date">{date}</p>
//           <p className="mh-synced">
//             <time dateTime={lastSynced.toISOString()}>Synced {time}</time>
//           </p>
//         </div>
//       </header>
//       <div className="mh-rule" data-rule aria-hidden="true" />

//       <div className="mh-ctl">
//         <Segmented
//           value={timeframe}
//           onChange={(t) => {
//             if (t !== timeframe) onTimeframe(t);
//           }}
//         />
//         <button
//           type="button"
//           className="mh-sync"
//           data-busy={syncing ? "" : undefined}
//           onClick={onSync}
//           disabled={syncing}
//           aria-label="Sync dashboard data"
//           title={`Last synced ${time}`}
//         >
//           <RefreshCw aria-hidden="true" />
//         </button>
//       </div>

//       <div className="mh-lead">
//         <Link
//           to="/dashboard/donations"
//           className="mh-fig-link"
//           aria-label={`${figure} ${row ? `on ${row.name}` : `came in ${when}`}. Open donations`}
//         >
//           <RollingNumber text={figure} armed={armed} className="mh-fig" />
//         </Link>

//         <p className="mh-caption">{caption}</p>

//         {hasSeries ? (
//           <Spark rows={series} active={active} onActive={setActive} onTick={onScrubTick} timeframe={timeframe} />
//         ) : (
//           <div className="mh-spark mh-spark-empty" aria-hidden="true" />
//         )}

//         {hasSeries && (
//           <div className="mh-split">
//             <span className="mh-split-bar" aria-hidden="true">
//               <i style={{ width: `${moneyPct}%` }} />
//             </span>
//             <span>{moneyPct}% money</span>
//             <span>{100 - moneyPct}% in-kind</span>
//           </div>
//         )}
//       </div>

//       <ul className="mh-rows">
//         {ledger.map((r) => (
//           <li key={r.key}>
//             <span className="mh-sep" data-rule aria-hidden="true" />
//             <Link to={r.to} className="mh-row" data-tone={r.tone}>
//               <span className="mh-num">
//                 <RollingNumber text={r.value} armed={armed} />
//               </span>
//               <span className="min-w-0">
//                 <span className="mh-title">
//                   <span className="mh-gem" aria-hidden="true" />
//                   {r.title}
//                 </span>
//                 <span className="mh-sub">{r.sub}</span>
//               </span>
//               <ArrowUpRight className="mh-go" aria-hidden="true" />
//             </Link>
//           </li>
//         ))}
//       </ul>
//       <span className="mh-sep" data-rule aria-hidden="true" />

//       <div className="mh-act">
//         <Link to={donateUrl} className="mh-cta">
//           <Plus className="mh-plus" aria-hidden="true" />
//           <span>Record donation</span>
//         </Link>
//       </div>
//     </section>
//   );
// }

// /** Same bones as MobileHero, so the swap from skeleton to content doesn't jump. */
// export function MobileHeroSkeleton() {
//   return (
//     <section className="ops-mh" aria-hidden="true">
//       <div className="mh-mast">
//         <div className="h-4 w-40 rounded-full bg-foreground/[0.08]" />
//         <div className="h-3 w-24 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh-rule" />
//       <div className="mh-ctl">
//         <div className="h-11 w-[13.5rem] rounded-full bg-foreground/[0.06]" />
//         <div className="h-11 w-11 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh-lead">
//         <div className="h-24 w-[68%] rounded-2xl bg-foreground/[0.08]" />
//         <div className="mt-3 h-3.5 w-44 rounded-full bg-foreground/[0.05]" />
//         <div className="mt-4 h-[52px] w-full rounded-xl bg-foreground/[0.045]" />
//       </div>
//       <ul className="mh-rows">
//         {[0, 1, 2].map((i) => (
//           <li key={i} className="mh-row">
//             <div className="ml-auto h-8 w-10 rounded-lg bg-foreground/[0.08]" />
//             <div className="space-y-2">
//               <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3 w-28 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <div className="h-4 w-4 rounded bg-foreground/[0.05]" />
//           </li>
//         ))}
//       </ul>
//       <div className="mh-act">
//         <div className="h-14 w-full rounded-2xl bg-foreground/[0.08]" />
//       </div>
//     </section>
//   );
// }

// export const MOBILE_HERO_CSS = `
// /* ═══ MobileHero v2 (below lg only). Reads the .ops tokens from OPS_CSS. ═══ */
// .ops-mh{
//   --mh-out:cubic-bezier(.23,1,.32,1);
//   --mh-drawer:cubic-bezier(.32,.72,0,1);
//   --mh-money:#059669;
//   --mh-cta:#047857;
//   --mh-donor:#7c3aed;
//   --mh-family:#0284c7;
//   --mh-urgent:#e11d48;
//   --mh-dash:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
//   display:flex; flex-direction:column;
//   width:100%; max-width:38rem; margin-inline:auto;
//   padding:.25rem 0 1.75rem;
// }
// .dark .ops-mh{ --mh-money:#34d399; --mh-donor:#a78bfa; --mh-family:#38bdf8; --mh-urgent:#fb7185; }
// @media (min-width:1024px){ .ops-mh{ display:none; } }
// @media (max-width:1023.98px){ .ops-first > :not(.ops-mh){ display:none; } }

// /* arrival words: GSAP sets the start state; the resting state is plain text */
// .mh-w{ display:inline-block; overflow:hidden; vertical-align:top; padding-bottom:.12em; margin-bottom:-.12em; }
// .mh-wi{ display:inline-block; }

// /* masthead */
// .mh-mast{ display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
// .mh-greet{ margin:0; font:500 15px/1.3 var(--sans); color:var(--ink); }
// .mh-meta{ display:flex; flex-direction:column; align-items:flex-end; gap:.125rem; }
// .mh-date,.mh-synced{ margin:0; font:400 12.5px/1.3 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums; white-space:nowrap; }
// .mh-rule{
//   height:6px; margin-top:.875rem; border-top:1px solid var(--ink);
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 3px/12px 1px repeat-x;
// }

// /* controls */
// .mh-ctl{ display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-top:.875rem; }
// .mh-seg{
//   position:relative; display:inline-grid; grid-auto-flow:column; grid-auto-columns:1fr;
//   padding:3px; border-radius:999px;
//   background:hsl(var(--foreground) / .05); box-shadow:inset 0 0 0 1px hsl(var(--foreground) / .12);
// }
// .mh-seg-btn{
//   min-height:38px; padding:0 1.125rem; border:0; border-radius:999px; background:none;
//   color:var(--ink-2); font:600 13px/1 var(--sans); white-space:nowrap; cursor:pointer;
//   -webkit-tap-highlight-color:transparent; transition:color 200ms var(--mh-out);
// }
// .mh-seg-btn:focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:-2px; }
// .mh-seg-on{
//   position:absolute; inset:3px; display:grid; grid-auto-flow:column; grid-auto-columns:1fr;
//   border-radius:999px; background:var(--mh-cta); color:#fff; pointer-events:none;
//   transition:clip-path 260ms var(--mh-drawer);
// }
// .mh-seg-on .mh-seg-btn{ color:#fff; }
// .mh-sync{
//   display:grid; place-items:center; width:44px; height:44px; margin-right:-.5rem;
//   border:0; border-radius:999px; background:none; color:var(--ink-2); cursor:pointer;
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out), color 200ms var(--mh-out);
// }
// .mh-sync svg{ width:16px; height:16px; }
// .mh-sync:active:not(:disabled){ transform:scale(.94); background:hsl(var(--foreground) / .06); }
// .mh-sync:disabled{ cursor:default; }
// .mh-sync[data-busy] svg{ animation:mh-spin .8s linear infinite; }

// /* lead: the one figure, its sentence, the trend, the split */
// .mh-lead{
//   flex:1 1 auto; display:flex; flex-direction:column; justify-content:center;
//   min-height:12.5rem; padding:1rem 0 .25rem; container-type:inline-size;
// }
// .mh-fig-link{
//   display:block; width:fit-content; max-width:100%; border-radius:14px;
//   -webkit-tap-highlight-color:transparent; transition:transform 160ms var(--mh-out);
// }
// .mh-fig-link:active{ transform:scale(.985); }
// .mh-fig{
//   color:var(--mh-money); font-family:var(--serif); font-weight:300; line-height:1;
//   letter-spacing:-.045em; white-space:nowrap;
//   font-size:clamp(3rem, calc(100cqi / (var(--n,5) * .52)), 6.25rem);
// }

// /* rolling digits: CSS transitions, so a scrub retargets mid-roll */
// .mh-n{ display:inline-flex; align-items:flex-start; line-height:1; font-feature-settings:"lnum","tnum"; font-variant-numeric:lining-nums tabular-nums; }
// .mh-n-vis{ display:inline-flex; align-items:flex-start; }
// .mh-roll{ display:block; height:1em; overflow:hidden; }
// .mh-strip{ display:block; transition:transform 520ms var(--mh-out) calc(var(--o,0) * 35ms); }
// .mh-strip > i{ display:block; height:1em; font-style:normal; line-height:1; }
// .mh-glyph{ display:block; height:1em; line-height:1; }
// .mh-cur{
//   align-self:flex-start; margin:.22em .3em 0 0;
//   font:500 max(12px,.14em)/1 var(--sans); color:var(--ink-2);
// }
// .mh-cur-tail{ margin:.22em 0 0 .3em; }

// .mh-caption{
//   display:flex; flex-wrap:wrap; align-items:baseline; gap:.25rem .875rem; min-height:1.4em; margin:.75rem 0 0;
//   font:400 14px/1.4 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
// }
// .mh-tag{ font-weight:600; color:var(--ink); }
// .mh-delta{ display:inline-flex; align-items:center; gap:.25rem; font-weight:600; color:var(--ink); }
// .mh-delta svg{ width:14px; height:14px; }
// .mh-delta[data-dir="up"]{ color:var(--mh-money); }
// .mh-delta[data-dir="down"]{ color:var(--rubric); }
// .mh-delta[data-dir="down"] svg{ transform:rotate(90deg); }

// .mh-spark{
//   position:relative; height:52px; margin-top:1rem; border-radius:6px; cursor:crosshair;
//   touch-action:pan-y; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none;
//   -webkit-tap-highlight-color:transparent;
// }
// .mh-spark:focus-visible{ outline-offset:4px; }
// .mh-spark svg{ display:block; width:100%; height:100%; overflow:visible; }
// .mh-spark-empty{ cursor:default; background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 calc(100% - 6px)/12px 1px repeat-x; }
// .mh-spark-base{ stroke:var(--seam); stroke-width:1; stroke-dasharray:2 6; stroke-linecap:round; }
// .mh-spark-line{ fill:none; stroke:var(--mh-money); stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round; }
// .mh-spark-hair{ stroke:var(--ink-3); stroke-width:1; opacity:0; transition:opacity 150ms var(--mh-out); }
// .mh-spark[data-active] .mh-spark-hair{ opacity:.6; }
// .mh-spark-dot{ fill:var(--mh-money); stroke:hsl(var(--background)); stroke-width:2; transition:opacity 220ms var(--mh-out); }
// .mh-spark[data-morph] .mh-spark-dot,
// .mh-spark[data-morph] .mh-spark-hair{ opacity:0; }

// .mh-split{
//   display:flex; flex-wrap:wrap; align-items:center; gap:.25rem 1rem; margin-top:1rem;
//   font:500 12.5px/1 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
// }
// .mh-split-bar{ display:block; flex:0 1 8rem; height:3px; border-radius:3px; overflow:hidden; background:var(--ochre); }
// .mh-split-bar i{ display:block; height:100%; background:var(--mh-money); transition:width 600ms var(--mh-out); }

// /* ledger */
// .mh-rows{ list-style:none; margin:0; padding:0; }
// .mh-sep{ display:block; height:1px; background:var(--mh-dash); }
// .mh-row{
//   position:relative; display:grid; grid-template-columns:minmax(4rem,auto) minmax(0,1fr) auto;
//   align-items:center; column-gap:.875rem; min-height:3.75rem; padding:.6875rem 0; border-radius:12px;
//   -webkit-tap-highlight-color:transparent;
//   transition:background-color 200ms var(--mh-out), transform 160ms var(--mh-out);
// }
// .mh-row:active{ background:hsl(var(--foreground) / .05); transform:scale(.985); }
// .mh-row:focus-visible{ outline-offset:-2px; }
// .mh-row[data-tone="urgent"]{
//   margin-inline:-.75rem; padding-inline:.75rem;
//   background:color-mix(in srgb,var(--mh-urgent) 7%,transparent);
// }
// .mh-row[data-tone="urgent"]:active{ background:color-mix(in srgb,var(--mh-urgent) 12%,transparent); }
// .mh-row[data-tone="urgent"] .mh-num{ color:var(--mh-urgent); }
// .mh-row[data-tone="donor"] .mh-gem{ background:var(--mh-donor); }
// .mh-row[data-tone="family"] .mh-gem{ background:var(--mh-family); }
// .mh-row[data-tone="calm"] .mh-gem{ background:var(--ink-3); }
// .mh-row[data-tone="urgent"] .mh-gem{ background:var(--mh-urgent); }
// .mh-row[data-tone="urgent"] .mh-gem::after{
//   content:""; position:absolute; inset:-1px; border:1px solid var(--mh-urgent);
//   animation:mh-gem 2.4s var(--mh-out) 1.2s 2 backwards;
// }
// .mh-gem{ position:relative; flex:none; width:7px; height:7px; transform:rotate(45deg); }
// .mh-num{
//   display:flex; justify-content:flex-end; font-family:var(--serif); font-weight:300;
//   font-size:2rem; line-height:1; letter-spacing:-.03em; color:var(--ink);
// }
// .mh-title{
//   display:flex; align-items:center; gap:.5rem; font-family:var(--serif); font-weight:400;
//   font-size:1.125rem; line-height:1.2; letter-spacing:-.01em; color:var(--ink);
// }
// .mh-sub{ display:flex; align-items:center; gap:.375rem; margin-top:.125rem; font:400 12.5px/1.35 var(--sans); color:var(--ink-3); }
// .mh-ring{ width:14px; height:14px; flex:none; }
// .mh-track{ stroke:hsl(var(--foreground) / .14); }
// .mh-arc{ stroke:var(--mh-donor); }
// .mh-go{ width:16px; height:16px; color:var(--ink-3); transition:transform 200ms var(--mh-out), color 200ms var(--mh-out); }
// .mh-row:active .mh-go{ transform:translate(2px,-2px); color:var(--ink); }

// /* action: thumb zone */
// .mh-act{ margin-top:1.25rem; }
// .ops-mh .mh-cta{
//   display:flex; align-items:center; justify-content:center; gap:.5rem; width:100%; min-height:3.5rem;
//   border-radius:1rem; background:var(--mh-cta); font:600 15px/1 var(--sans);
//   box-shadow:0 8px 20px -10px rgba(4,120,87,.55); -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out);
// }
// .ops-mh a.mh-cta{ color:#fff; text-decoration:none; }
// .mh-cta:active{ transform:scale(.97); }
// .mh-plus{ width:16px; height:16px; transition:transform 260ms var(--mh-out); }
// .mh-cta:active .mh-plus{ transform:rotate(90deg); }

// @keyframes mh-spin{ to{ transform:rotate(360deg); } }
// @keyframes mh-gem{ 0%{ opacity:0; transform:scale(1); } 20%{ opacity:.7; } 100%{ opacity:0; transform:scale(3); } }

// /* hover only where a precise pointer exists */
// @media (hover:hover) and (pointer:fine){
//   .mh-seg-btn:hover{ color:var(--ink); }
//   .mh-sync:hover{ color:var(--ink); background:hsl(var(--foreground) / .05); }
//   .mh-row:hover{ background:hsl(var(--foreground) / .035); }
//   .mh-row[data-tone="urgent"]:hover{ background:color-mix(in srgb,var(--mh-urgent) 10%,transparent); }
//   .mh-row:hover .mh-go{ transform:translate(2px,-2px); color:var(--ink); }
//   .ops-mh a.mh-cta:hover{ background:#065f46; }
// }

// /* short phones: keep the action near the fold */
// @media (max-height:700px){
//   .mh-lead{ min-height:0; padding:.75rem 0 0; }
//   .mh-row{ min-height:3.5rem; padding-block:.5rem; }
// }

// /* a revisit within the window: no urgent pulse replay */
// .mh-still .mh-row[data-tone="urgent"] .mh-gem::after{ animation:none; }

// @media (prefers-reduced-motion:reduce){
//   .ops-mh *, .ops-mh *::after{ animation:none !important; transition-duration:.01ms !important; }
// }
// `;

/**
 * MobileHero v2: the first screen below lg. Drop-in for MobileHero.tsx (same exports and props).
 *
 * ART DIRECTION
 *   Visual thesis: a printed ledger page. One serif figure is the moment. Stitched rules and quiet
 *   sans UI sit around it, and nothing else fades in.
 *   Focal asset: the figure, Newsreader 300 with lining tabular numerals. No imagery.
 *   Type: Newsreader for figures and titles, Hanken Grotesk for UI and captions. Two families, clearly apart.
 *   Palette: ink (theme foreground), money #059669 (CTA #047857), ochre (in-kind),
 *            donor #7C3AED, family #0284C7, urgent #E11D48.
 *   Layout, top to bottom:
 *     Good afternoon, Kujo                 Wed, Dec 2
 *                                          Synced 12:28 PM
 *     [This week | This month]                       (sync)
 *     ─────────────────────────────────────────────────────
 *     ETB 0
 *     came in this month   Down 100% on Week 1
 *     ╱‾‾‾‾╲___________________________________
 *     ▬▬▬▬▬▬ 78% money     22% in-kind
 *     ─────────────────────────────────────────────────────
 *     0   Active donors                                  ↗
 *         24% retention
 *     ...
 *     [ + Record donation ]
 *
 * MOTION NARRATIVE
 *   One arrival: greeting words rise, rules draw, the trend draws while the digits roll up from zero.
 *   A timeframe change morphs the curve into its new shape and rolls the figure, so the change is visible.
 *   Scrubbing follows the pointer directly. Sync and refetches never replay the arrival.
 *   Motion stack: GSAP timeline for the greeting and rules, GSAP tweens for the trend draw-in and the
 *   curve morph, CSS for digit rolls, press, hover and focus.
 *
 * DECISIONS
 *   Three.js: none. Scroll engine: none added, the shell's existing one is untouched.
 *   Icons: lucide-react, the set the dashboard already ships. Iconify would add a second icon system for three glyphs.
 *   Web-design skills applied: build-awwwards-quality-sites (direction, motion stack, validation) and
 *   frontend-design (one memorable element, no eyebrow labels, no fade-up on every block, empty states as direction).
 *
 * VALIDATION
 *   Not run here: no project build or browser was available. Before shipping, check 390px and 1440px widths,
 *   keyboard and touch scrubbing, prefers-reduced-motion, a rapid Week/Month toggle, and first-screen fit on a 390×844 device.
 */

// GOOD VER. ON THE VIEW ALL ANIMATIONS
// import {
//   useEffect,
//   useLayoutEffect,
//   useRef,
//   useState,
//   type CSSProperties,
//   type KeyboardEvent as RKeyboardEvent,
//   type PointerEvent as RPointerEvent,
//   type ReactNode,
// } from "react";
// import { Link } from "react-router-dom";
// import gsap from "gsap";
// import { ArrowUpRight, Plus, RefreshCw } from "lucide-react";
// import { formatBr, formatEtb, formatEtbCompact, prefersReducedMotion } from "@/components/dashboard/DashKit";
// import { cn } from "@/lib/utils";

// export type Timeframe = "week" | "month";
// export type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

// export type MobileHeroProps = {
//   firstName: string;
//   timeframe: Timeframe;
//   onTimeframe: (t: Timeframe) => void;
//   amount: number;
//   donors: number;
//   families: number;
//   urgent: number;
//   retention?: number;
//   series: TrendRow[];
//   donateUrl: string;
//   lastSynced: Date;
//   syncing: boolean;
//   onSync: () => void;
//   onScrubTick?: () => void;
// };

// type LedgerRow = {
//   key: string;
//   to: string;
//   value: string;
//   tone: "donor" | "family" | "urgent" | "calm";
//   title: string;
//   sub: ReactNode;
// };

// const SPARK_H = 52;
// const PAD_X = 6;
// const PAD_TOP = 8;
// const PAD_BOTTOM = 6;
// const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
// const FIG_RE = /^(\D*?)(\d[\d.,]*[kKmMbB]?)(.*)$/;
// const INTRO_WINDOW_MS = 5 * 60 * 1000;
// let lastIntroAt = 0; // module scope: survives route changes, resets on full reload
// const TF_OPTIONS: { value: Timeframe; label: string }[] = [
//   { value: "week", label: "This week" },
//   { value: "month", label: "This month" },
// ];

// const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
// const greeting = () => {
//   const h = new Date().getHours();
//   return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
// };

// /* ── Curve geometry. Heights are normalised 0..1 so two series can morph into each other. ── */

// /** Quadratic midpoints: smooth through the data, no overshoot below the baseline. */
// function smoothPath(p: [number, number][]) {
//   let d = `M${p[0][0]},${p[0][1]}`;
//   for (let i = 1; i < p.length - 1; i++) {
//     d += `Q${p[i][0]},${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`;
//   }
//   const last = p[p.length - 1];
//   return `${d}L${last[0]},${last[1]}`;
// }

// const buildPath = (vals: number[], W: number) =>
//   smoothPath(
//     vals.map(
//       (h, i) =>
//         [
//           PAD_X + (i / (vals.length - 1)) * (W - PAD_X * 2),
//           PAD_TOP + (1 - h) * (SPARK_H - PAD_TOP - PAD_BOTTOM),
//         ] as [number, number]
//     )
//   );

// /** Linear resample to N points, so series of different lengths can morph. */
// const resample = (v: number[], N: number) =>
//   Array.from({ length: N }, (_, i) => {
//     if (v.length === 1) return v[0];
//     const p = (i / (N - 1)) * (v.length - 1);
//     const j = Math.min(v.length - 2, Math.floor(p));
//     const f = p - j;
//     return v[j] * (1 - f) + v[j + 1] * f;
//   });

// const sameValues = (a: number[], b: number[]) =>
//   a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6);

// /* ── Type: words that rise once inside a mask. The unsplit text stays the accessible name. ── */
// function Words({ text }: { text: string }) {
//   const words = text.split(" ");
//   return (
//     <>
//       <span className="sr-only">{text}</span>
//       <span aria-hidden="true">
//         {words.map((w, i) => (
//           <span key={i} className="mh-w">
//             <span className="mh-wi">{w}</span>
//             {i < words.length - 1 ? " " : ""}
//           </span>
//         ))}
//       </span>
//     </>
//   );
// }

// /** One odometer column. `armed` drives the transform, so digits roll up from 0 and retarget mid-roll. */
// function Roll({ d, order, armed }: { d: number; order: number; armed: boolean }) {
//   return (
//     <span className="mh-roll">
//       <span
//         className="mh-strip"
//         style={{ transform: `translate3d(0, ${armed ? -d : 0}em, 0)`, "--o": order } as CSSProperties}
//       >
//         {DIGITS.map((n) => (
//           <i key={n}>{n}</i>
//         ))}
//       </span>
//     </span>
//   );
// }

// /** "ETB 12.4K": small unit, rolling digits, static glyphs. Never re-formats the text. */
// function RollingNumber({ text, armed, className }: { text: string; armed: boolean; className?: string }) {
//   const m = FIG_RE.exec(text);
//   if (!m) return <span className={className}>{text}</span>;
//   const lead = m[1].trim();
//   const tail = m[3].trim();
//   const body = Array.from(m[2]);
//   return (
//     <span className={cn("mh-n", className)} style={{ "--n": body.length } as CSSProperties}>
//       <span className="sr-only">{text}</span>
//       <span className="mh-n-vis" aria-hidden="true">
//         {lead && <span className="mh-cur">{lead}</span>}
//         {body.map((c, i) =>
//           /\d/.test(c) ? (
//             <Roll key={i} d={Number(c)} order={i} armed={armed} />
//           ) : (
//             <span key={i} className="mh-glyph">
//               {c}
//             </span>
//           )
//         )}
//         {tail && <span className="mh-cur mh-cur-tail">{tail}</span>}
//       </span>
//     </span>
//   );
// }

// function MiniRing({ pct }: { pct: number }) {
//   const r = 5;
//   return (
//     <svg viewBox="0 0 14 14" className="mh-ring" aria-hidden="true">
//       <circle cx="7" cy="7" r={r} fill="none" strokeWidth="2" className="mh-track" />
//       {pct > 0 && (
//         <circle
//           cx="7"
//           cy="7"
//           r={r}
//           fill="none"
//           strokeWidth="2"
//           strokeLinecap="round"
//           pathLength={100}
//           strokeDasharray={`${pct} 100`}
//           transform="rotate(-90 7 7)"
//           className="mh-arc"
//         />
//       )}
//     </svg>
//   );
// }

// function Segmented({ value, onChange }: { value: Timeframe; onChange: (v: Timeframe) => void }) {
//   const n = TF_OPTIONS.length;
//   const i = Math.max(0, TF_OPTIONS.findIndex((o) => o.value === value));
//   const clip = `inset(0 ${((n - 1 - i) / n) * 100}% 0 ${(i / n) * 100}% round 999px)`;
//   return (
//     <div role="group" aria-label="Dashboard timeframe" className="mh-seg">
//       {TF_OPTIONS.map((o) => (
//         <button
//           key={o.value}
//           type="button"
//           className="mh-seg-btn"
//           aria-pressed={o.value === value}
//           onClick={() => {
//             if (o.value !== value) onChange(o.value);
//           }}
//         >
//           {o.label}
//         </button>
//       ))}
//       {/* the "on" copy of the labels, clipped to the active half, so the label colour flips under the thumb */}
//       <span className="mh-seg-on" aria-hidden="true" style={{ clipPath: clip }}>
//         {TF_OPTIONS.map((o) => (
//           <span key={o.value} className="mh-seg-btn">
//             {o.label}
//           </span>
//         ))}
//       </span>
//     </div>
//   );
// }

// /**
//  * The trend as a hairline you can scrub. The curve is drawn imperatively: a GSAP draw-in on mount,
//  * then a data change morphs it. A re-render while scrubbing never snaps it back mid-morph.
//  */
// function Spark({
//   rows,
//   active,
//   onActive,
//   onTick,
//   timeframe,
// }: {
//   rows: TrendRow[];
//   active: number | null;
//   onActive: (i: number | null) => void;
//   onTick?: () => void;
//   timeframe: Timeframe;
// }) {
//   const rootRef = useRef<HTMLDivElement>(null);
//   const pathRef = useRef<SVGPathElement>(null);
//   const shown = useRef<number[] | null>(null); // heights currently on screen
//   const pressed = useRef(false);
//   const [width, setWidth] = useState(320);

//   const n = rows.length;
//   const max = Math.max(...rows.map((r) => r.amount || 0));
//   const heights = rows.map((r) => (max ? (r.amount || 0) / max : 0));
//   const sig = heights.join(","); // stable key: re-runs the curve effect only when the shape changes

//   useLayoutEffect(() => {
//     const el = rootRef.current;
//     if (!el) return;
//     const ro = new ResizeObserver(([e]) => setWidth(Math.max(160, Math.round(e.contentRect.width))));
//     ro.observe(el);
//     return () => ro.disconnect();
//   }, []);

//   // The draw-in runs once per mount, on the arrival beat. It is separate from the morph effect below,
//   // so a width change never restarts it. Skipped on a revisit (.mh-still) and under reduced motion.
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const path = pathRef.current;
//     if (!root || !path || prefersReducedMotion() || root.closest(".mh-still")) return;
//     const draw = gsap.fromTo(
//       path,
//       { strokeDasharray: 1, strokeDashoffset: 1 },
//       {
//         strokeDashoffset: 0,
//         duration: 1.1,
//         delay: 0.35,
//         ease: "power2.inOut",
//         clearProps: "strokeDasharray,strokeDashoffset",
//       }
//     );
//     return () => {
//       draw.kill();
//     };
//   }, []);

//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const path = pathRef.current;
//     if (!root || !path) return;
//     const to = sig.split(",").map(Number);
//     const draw = (vals: number[]) => path.setAttribute("d", buildPath(vals, width));
//     const from = shown.current;

//     if (!from || from.length < 2 || sameValues(from, to) || prefersReducedMotion()) {
//       draw(to);
//       shown.current = to;
//       return;
//     }

//     // Morph from what is on screen (even mid-morph) to the new shape.
//     const N = Math.max(from.length, to.length);
//     const a = resample(from, N);
//     const b = resample(to, N);
//     const s = { t: 0 };
//     root.dataset.morph = "";
//     const tween = gsap.to(s, {
//       t: 1,
//       duration: 0.55,
//       ease: "power3.out",
//       onUpdate: () => {
//         const cur = a.map((v, i) => v + (b[i] - v) * s.t);
//         shown.current = cur;
//         draw(cur);
//       },
//       onComplete: () => {
//         delete root.dataset.morph;
//         shown.current = to;
//         draw(to);
//       },
//     });
//     return () => {
//       tween.kill();
//       delete root.dataset.morph;
//     };
//   }, [sig, width, timeframe]);

//   const idx = active ?? n - 1;
//   const x = (i: number) => PAD_X + (i / (n - 1)) * (width - PAD_X * 2);
//   const y = (v: number) => PAD_TOP + (1 - v) * (SPARK_H - PAD_TOP - PAD_BOTTOM);
//   const cx = x(idx);
//   const cy = y(heights[idx]);

//   const indexAt = (e: RPointerEvent<HTMLDivElement>) => {
//     const box = e.currentTarget.getBoundingClientRect();
//     const f = (e.clientX - box.left - PAD_X) / Math.max(1, box.width - PAD_X * 2);
//     return Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
//   };
//   const scrubTo = (i: number) => {
//     if (i === active) return;
//     onTick?.();
//     onActive(i);
//   };

//   // Left and Right step, Home and End jump, Escape releases. Up and Down stay with the page.
//   const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
//     const cur = active ?? n - 1;
//     const map: Record<string, number | null> = {
//       ArrowLeft: cur - 1,
//       ArrowRight: cur + 1,
//       Home: 0,
//       End: n - 1,
//       Escape: null,
//     };
//     if (!(e.key in map)) return;
//     e.preventDefault();
//     const v = map[e.key];
//     onActive(v === null ? null : Math.max(0, Math.min(n - 1, v)));
//   };

//   // Never leave a scrub hanging when the window blurs or the tab hides.
//   useEffect(() => {
//     const reset = () => {
//       pressed.current = false;
//       onActive(null);
//     };
//     window.addEventListener("blur", reset);
//     document.addEventListener("visibilitychange", reset);
//     return () => {
//       window.removeEventListener("blur", reset);
//       document.removeEventListener("visibilitychange", reset);
//     };
//   }, [onActive]);

//   return (
//     <div
//       ref={rootRef}
//       className="mh-spark"
//       data-active={active !== null ? "" : undefined}
//       role="slider"
//       tabIndex={0}
//       aria-label={timeframe === "week" ? "Giving by day" : "Giving by week"}
//       aria-valuemin={0}
//       aria-valuemax={n - 1}
//       aria-valuenow={idx}
//       aria-valuetext={`${rows[idx].name}: ${formatEtb(rows[idx].amount)}`}
//       onKeyDown={onKey}
//       onBlur={() => onActive(null)}
//       onPointerDown={(e) => {
//         if (e.pointerType === "mouse" && e.button !== 0) return;
//         pressed.current = true;
//         e.currentTarget.setPointerCapture(e.pointerId);
//         scrubTo(indexAt(e));
//       }}
//       onPointerMove={(e) => {
//         if (pressed.current || e.pointerType === "mouse") scrubTo(indexAt(e));
//       }}
//       onPointerUp={(e) => {
//         pressed.current = false;
//         if (e.pointerType !== "mouse") onActive(null);
//       }}
//       onPointerCancel={() => {
//         pressed.current = false;
//         onActive(null);
//       }}
//       onPointerLeave={(e) => {
//         if (e.pointerType === "mouse" && !pressed.current) onActive(null);
//       }}
//     >
//       <svg width={width} height={SPARK_H} viewBox={`0 0 ${width} ${SPARK_H}`} aria-hidden="true" focusable="false">
//         <line
//           className="mh-spark-base"
//           x1={PAD_X}
//           x2={width - PAD_X}
//           y1={SPARK_H - PAD_BOTTOM}
//           y2={SPARK_H - PAD_BOTTOM}
//         />
//         <path ref={pathRef} pathLength={1} className="mh-spark-line" />
//         <line className="mh-spark-hair" x1={cx} x2={cx} y1={0} y2={SPARK_H} />
//         <circle className="mh-spark-dot" cx={cx} cy={cy} r={4} />
//       </svg>
//     </div>
//   );
// }

// export function MobileHero({
//   firstName,
//   timeframe,
//   onTimeframe,
//   amount,
//   donors,
//   families,
//   urgent,
//   retention,
//   series,
//   donateUrl,
//   lastSynced,
//   syncing,
//   onSync,
//   onScrubTick,
// }: MobileHeroProps) {
//   const rootRef = useRef<HTMLElement>(null);
//   const [active, setActive] = useState<number | null>(null);
//   // Within the window, skip the arrival (route back-and-forth). Otherwise play it once.
//   const [still] = useState(() => Date.now() - lastIntroAt < INTRO_WINDOW_MS);
//   const [armed, setArmed] = useState(still);

//   useEffect(() => {
//     if (!still) lastIntroAt = Date.now();
//   }, [still]);

//   // Digits paint at 0, then roll to their values on the second frame.
//   useEffect(() => {
//     if (armed) return;
//     let inner = 0;
//     const outer = requestAnimationFrame(() => {
//       inner = requestAnimationFrame(() => setArmed(true));
//     });
//     return () => {
//       cancelAnimationFrame(outer);
//       cancelAnimationFrame(inner);
//     };
//   }, [armed]);

//   useEffect(() => {
//     setActive(null);
//   }, [timeframe]);

//   // The one arrival. Start states are set before paint, so nothing flashes. Under reduced motion,
//   // or on a revisit, nothing is set and the resting CSS layout shows at once.
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     if (!root || still || prefersReducedMotion()) return;
//     const ctx = gsap.context(() => {
//       const words = root.querySelectorAll(".mh-wi");
//       const rules = root.querySelectorAll("[data-rule]");
//       gsap.set(words, { yPercent: 110 });
//       gsap.set(rules, { clipPath: "inset(0 100% 0 0)" });
//       gsap
//         .timeline({ defaults: { ease: "power3.out" } })
//         .to(words, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0)
//         .to(rules, { clipPath: "inset(0 0% 0 0)", duration: 0.8, stagger: 0.07 }, 0.15);
//     }, root);
//     return () => ctx.revert();
//   }, [still]);

//   const isWeek = timeframe === "week";
//   const When = isWeek ? "This week" : "This month";
//   const when = When.toLowerCase();
//   const time = lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
//   const date = new Date().toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });

//   const row = active !== null ? series[active] : undefined;
//   const first = series[0];
//   const last = series[series.length - 1];
//   const total = series.reduce((s, r) => s + (r.amount || 0), 0);
//   const hasSeries = series.length > 1 && total > 0;
//   const monetary = series.reduce((s, r) => s + (r.monetary || 0), 0);
//   const inKind = series.reduce((s, r) => s + (r.inKind || 0), 0);
//   const moneyPct = monetary + inKind > 0 ? Math.round((monetary / (monetary + inKind)) * 100) : 100;
//   const change =
//     hasSeries && first.amount > 0 ? Math.round(((last.amount - first.amount) / first.amount) * 100) : null;
//   const trend = change === null ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";

//   const figure = formatEtbCompact(row ? row.amount : amount);
//   const pct = typeof retention === "number" ? Math.max(0, Math.min(100, Math.round(retention))) : null;
//   const noMoney = amount === 0 && total === 0;

//   const summary =
//     `Your ${formatBr(donors)} active ${plural(donors, "donor", "donors")} ${donors === 1 ? "is" : "are"} supporting ` +
//     `${formatBr(families)} ${plural(families, "family", "families")} ${when}. ${formatEtbCompact(amount)} came in. ` +
//     (urgent > 0
//       ? `${formatBr(urgent)} ${plural(urgent, "family", "families")} ${urgent === 1 ? "needs" : "need"} someone today.`
//       : "No family is waiting for dispatch.");

//   // Caption: the figure's context in plain sentences. Chips are separated by gap, not by middle dots.
//   let caption: ReactNode;
//   if (row) {
//     caption = (
//       <>
//         <span className="mh-tag">{row.name}</span>
//         <span>
//           money {formatEtbCompact(row.monetary)}, in-kind {formatEtbCompact(row.inKind)}
//         </span>
//       </>
//     );
//   } else if (noMoney) {
//     caption = <span>No donations yet {when}. Record one to start the trend.</span>;
//   } else if (trend && change !== null) {
//     caption = (
//       <>
//         <span>came in {when}</span>
//         <span className="mh-delta" data-dir={trend}>
//           {change !== 0 && <ArrowUpRight aria-hidden="true" />}
//           {change === 0 ? `Flat on ${first.name}` : `${trend === "up" ? "Up" : "Down"} ${Math.abs(change)}% on ${first.name}`}
//         </span>
//       </>
//     );
//   } else {
//     caption = <span>came in {when}</span>;
//   }

//   const ledger: LedgerRow[] = [
//     {
//       key: "donors",
//       to: "/dashboard/donors",
//       value: formatBr(donors),
//       tone: "donor",
//       title: plural(donors, "Active donor", "Active donors"),
//       sub:
//         pct !== null ? (
//           <>
//             <MiniRing pct={pct} />
//             {pct}% retention
//           </>
//         ) : (
//           When
//         ),
//     },
//     {
//       key: "families",
//       to: "/dashboard/families",
//       value: formatBr(families),
//       tone: "family",
//       title: plural(families, "Family supported", "Families supported"),
//       sub: "Verified",
//     },
//     urgent > 0
//       ? {
//           key: "urgent",
//           to: "/dashboard/families?urgency=critical",
//           value: formatBr(urgent),
//           tone: "urgent",
//           title: urgent === 1 ? "Needs someone today" : "Need someone today",
//           sub: "Review critical cases",
//         }
//       : {
//           key: "urgent",
//           to: "/dashboard/families",
//           value: formatBr(0),
//           tone: "calm",
//           title: "No family waiting",
//           sub: "Every critical case has an aid worker",
//         },
//   ];

//   return (
//     <section ref={rootRef} aria-labelledby="mh-h" className={cn("ops-mh", still && "mh-still")}>
//       <h1 id="mh-h" className="sr-only">
//         {summary}
//       </h1>

//       <header className="mh-mast">
//         <p className="mh-greet">
//           <Words text={`${greeting()}, ${firstName}`} />
//         </p>
//         <div className="mh-meta">
//           <p className="mh-date">{date}</p>
//           <p className="mh-synced">
//             <time dateTime={lastSynced.toISOString()}>Synced {time}</time>
//           </p>
//         </div>
//       </header>
//       <div className="mh-rule" data-rule aria-hidden="true" />

//       <div className="mh-ctl">
//         <Segmented
//           value={timeframe}
//           onChange={(t) => {
//             if (t !== timeframe) onTimeframe(t);
//           }}
//         />
//         <button
//           type="button"
//           className="mh-sync"
//           data-busy={syncing ? "" : undefined}
//           onClick={onSync}
//           disabled={syncing}
//           aria-label="Sync dashboard data"
//           title={`Last synced ${time}`}
//         >
//           <RefreshCw aria-hidden="true" />
//         </button>
//       </div>

//       <div className="mh-lead">
//         <Link
//           to="/dashboard/donations"
//           className="mh-fig-link"
//           aria-label={`${figure} ${row ? `on ${row.name}` : `came in ${when}`}. Open donations`}
//         >
//           <RollingNumber text={figure} armed={armed} className="mh-fig" />
//         </Link>

//         <p className="mh-caption">{caption}</p>

//         {hasSeries ? (
//           <Spark rows={series} active={active} onActive={setActive} onTick={onScrubTick} timeframe={timeframe} />
//         ) : (
//           <div className="mh-spark mh-spark-empty" aria-hidden="true" />
//         )}

//         {hasSeries && (
//           <div className="mh-split">
//             <span className="mh-split-bar" aria-hidden="true">
//               <i style={{ width: `${moneyPct}%` }} />
//             </span>
//             <span>{moneyPct}% money</span>
//             <span>{100 - moneyPct}% in-kind</span>
//           </div>
//         )}
//       </div>

//       <ul className="mh-rows">
//         {ledger.map((r) => (
//           <li key={r.key}>
//             <span className="mh-sep" data-rule aria-hidden="true" />
//             <Link to={r.to} className="mh-row" data-tone={r.tone}>
//               <span className="mh-num">
//                 <RollingNumber text={r.value} armed={armed} />
//               </span>
//               <span className="min-w-0">
//                 <span className="mh-title">
//                   <span className="mh-gem" aria-hidden="true" />
//                   {r.title}
//                 </span>
//                 <span className="mh-sub">{r.sub}</span>
//               </span>
//               <ArrowUpRight className="mh-go" aria-hidden="true" />
//             </Link>
//           </li>
//         ))}
//       </ul>
//       <span className="mh-sep" data-rule aria-hidden="true" />

//       <div className="mh-act">
//         <Link to={donateUrl} className="mh-cta">
//           <Plus className="mh-plus" aria-hidden="true" />
//           <span>Record donation</span>
//         </Link>
//       </div>
//     </section>
//   );
// }

// /** Same bones as MobileHero, so the swap from skeleton to content doesn't jump. */
// export function MobileHeroSkeleton() {
//   return (
//     <section className="ops-mh" aria-hidden="true">
//       <div className="mh-mast">
//         <div className="h-4 w-40 rounded-full bg-foreground/[0.08]" />
//         <div className="h-3 w-24 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh-rule" />
//       <div className="mh-ctl">
//         <div className="h-11 w-[13.5rem] rounded-full bg-foreground/[0.06]" />
//         <div className="h-11 w-11 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh-lead">
//         <div className="h-24 w-[68%] rounded-2xl bg-foreground/[0.08]" />
//         <div className="mt-3 h-3.5 w-44 rounded-full bg-foreground/[0.05]" />
//         <div className="mt-4 h-[52px] w-full rounded-xl bg-foreground/[0.045]" />
//       </div>
//       <ul className="mh-rows">
//         {[0, 1, 2].map((i) => (
//           <li key={i} className="mh-row">
//             <div className="ml-auto h-8 w-10 rounded-lg bg-foreground/[0.08]" />
//             <div className="space-y-2">
//               <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3 w-28 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <div className="h-4 w-4 rounded bg-foreground/[0.05]" />
//           </li>
//         ))}
//       </ul>
//       <div className="mh-act">
//         <div className="h-14 w-full rounded-2xl bg-foreground/[0.08]" />
//       </div>
//     </section>
//   );
// }

// export const MOBILE_HERO_CSS = `
// /* ═══ MobileHero v2 (below lg only). Reads the .ops tokens from OPS_CSS. ═══ */
// .ops-mh{
//   --mh-out:cubic-bezier(.23,1,.32,1);
//   --mh-drawer:cubic-bezier(.32,.72,0,1);
//   --mh-money:#059669;
//   --mh-cta:#047857;
//   --mh-donor:#7c3aed;
//   --mh-family:#0284c7;
//   --mh-urgent:#e11d48;
//   --mh-dash:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
//   display:flex; flex-direction:column;
//   width:100%; max-width:38rem; margin-inline:auto;
//   padding:.25rem 0 1.75rem;
// }
// .dark .ops-mh{ --mh-money:#34d399; --mh-donor:#a78bfa; --mh-family:#38bdf8; --mh-urgent:#fb7185; }
// @media (min-width:1024px){ .ops-mh{ display:none; } }
// @media (max-width:1023.98px){ .ops-first > :not(.ops-mh){ display:none; } }

// /* arrival words: GSAP sets the start state; the resting state is plain text */
// .mh-w{ display:inline-block; overflow:hidden; vertical-align:top; padding-bottom:.12em; margin-bottom:-.12em; }
// .mh-wi{ display:inline-block; }

// /* masthead */
// .mh-mast{ display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
// .mh-greet{ margin:0; font:500 15px/1.3 var(--sans); color:var(--ink); }
// .mh-meta{ display:flex; flex-direction:column; align-items:flex-end; gap:.125rem; }
// .mh-date,.mh-synced{ margin:0; font:400 12.5px/1.3 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums; white-space:nowrap; }
// .mh-rule{
//   height:6px; margin-top:.875rem; border-top:1px solid var(--ink);
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 3px/12px 1px repeat-x;
// }

// /* controls */
// .mh-ctl{ display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-top:.875rem; }
// .mh-seg{
//   position:relative; display:inline-grid; grid-auto-flow:column; grid-auto-columns:1fr;
//   padding:3px; border-radius:999px;
//   background:hsl(var(--foreground) / .05); box-shadow:inset 0 0 0 1px hsl(var(--foreground) / .12);
// }
// .mh-seg-btn{
//   min-height:38px; padding:0 1.125rem; border:0; border-radius:999px; background:none;
//   color:var(--ink-2); font:600 13px/1 var(--sans); white-space:nowrap; cursor:pointer;
//   -webkit-tap-highlight-color:transparent; transition:color 200ms var(--mh-out);
// }
// .mh-seg-btn:focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:-2px; }
// .mh-seg-on{
//   position:absolute; inset:3px; display:grid; grid-auto-flow:column; grid-auto-columns:1fr;
//   border-radius:999px; background:var(--mh-cta); color:#fff; pointer-events:none;
//   transition:clip-path 260ms var(--mh-drawer);
// }
// .mh-seg-on .mh-seg-btn{ color:#fff; }
// .mh-sync{
//   display:grid; place-items:center; width:44px; height:44px; margin-right:-.5rem;
//   border:0; border-radius:999px; background:none; color:var(--ink-2); cursor:pointer;
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out), color 200ms var(--mh-out);
// }
// .mh-sync svg{ width:16px; height:16px; }
// .mh-sync:active:not(:disabled){ transform:scale(.94); background:hsl(var(--foreground) / .06); }
// .mh-sync:disabled{ cursor:default; }
// .mh-sync[data-busy] svg{ animation:mh-spin .8s linear infinite; }

// /* lead: the one figure, its sentence, the trend, the split */
// .mh-lead{
//   flex:1 1 auto; display:flex; flex-direction:column; justify-content:center;
//   min-height:12.5rem; padding:1rem 0 .25rem; container-type:inline-size;
// }
// .mh-fig-link{
//   display:block; width:fit-content; max-width:100%; border-radius:14px;
//   -webkit-tap-highlight-color:transparent; transition:transform 160ms var(--mh-out);
// }
// .mh-fig-link:active{ transform:scale(.985); }
// .mh-fig{
//   color:var(--mh-money); font-family:var(--serif); font-weight:300; line-height:1;
//   letter-spacing:-.045em; white-space:nowrap;
//   font-size:clamp(3rem, calc(100cqi / (var(--n,5) * .52)), 6.25rem);
// }

// /* rolling digits: CSS transitions, so a scrub retargets mid-roll */
// .mh-n{ display:inline-flex; align-items:flex-start; line-height:1; font-feature-settings:"lnum","tnum"; font-variant-numeric:lining-nums tabular-nums; }
// .mh-n-vis{ display:inline-flex; align-items:flex-start; }
// .mh-roll{ display:block; height:1em; overflow:hidden; }
// .mh-strip{ display:block; transition:transform 520ms var(--mh-out) calc(var(--o,0) * 35ms); }
// .mh-strip > i{ display:block; height:1em; font-style:normal; line-height:1; }
// .mh-glyph{ display:block; height:1em; line-height:1; }
// .mh-cur{
//   align-self:flex-start; margin:.22em .3em 0 0;
//   font:500 max(12px,.14em)/1 var(--sans); color:var(--ink-2);
// }
// .mh-cur-tail{ margin:.22em 0 0 .3em; }

// .mh-caption{
//   display:flex; flex-wrap:wrap; align-items:baseline; gap:.25rem .875rem; min-height:1.4em; margin:.75rem 0 0;
//   font:400 14px/1.4 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
// }
// .mh-tag{ font-weight:600; color:var(--ink); }
// .mh-delta{ display:inline-flex; align-items:center; gap:.25rem; font-weight:600; color:var(--ink); }
// .mh-delta svg{ width:14px; height:14px; }
// .mh-delta[data-dir="up"]{ color:var(--mh-money); }
// .mh-delta[data-dir="down"]{ color:var(--rubric); }
// .mh-delta[data-dir="down"] svg{ transform:rotate(90deg); }

// .mh-spark{
//   position:relative; height:52px; margin-top:1rem; border-radius:6px; cursor:crosshair;
//   touch-action:pan-y; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none;
//   -webkit-tap-highlight-color:transparent;
// }
// .mh-spark:focus-visible{ outline-offset:4px; }
// .mh-spark svg{ display:block; width:100%; height:100%; overflow:visible; }
// .mh-spark-empty{ cursor:default; background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 calc(100% - 6px)/12px 1px repeat-x; }
// .mh-spark-base{ stroke:var(--seam); stroke-width:1; stroke-dasharray:2 6; stroke-linecap:round; }
// .mh-spark-line{ fill:none; stroke:var(--mh-money); stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round; }
// .mh-spark-hair{ stroke:var(--ink-3); stroke-width:1; opacity:0; transition:opacity 150ms var(--mh-out); }
// .mh-spark[data-active] .mh-spark-hair{ opacity:.6; }
// .mh-spark-dot{ fill:var(--mh-money); stroke:hsl(var(--background)); stroke-width:2; transition:opacity 220ms var(--mh-out); }
// .mh-spark[data-morph] .mh-spark-dot,
// .mh-spark[data-morph] .mh-spark-hair{ opacity:0; }

// .mh-split{
//   display:flex; flex-wrap:wrap; align-items:center; gap:.25rem 1rem; margin-top:1rem;
//   font:500 12.5px/1 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
// }
// .mh-split-bar{ display:block; flex:0 1 8rem; height:3px; border-radius:3px; overflow:hidden; background:var(--ochre); }
// .mh-split-bar i{ display:block; height:100%; background:var(--mh-money); transition:width 600ms var(--mh-out); }

// /* ledger */
// .mh-rows{ list-style:none; margin:0; padding:0; }
// .mh-sep{ display:block; height:1px; background:var(--mh-dash); }
// .mh-row{
//   position:relative; display:grid; grid-template-columns:minmax(4rem,auto) minmax(0,1fr) auto;
//   align-items:center; column-gap:.875rem; min-height:3.75rem; padding:.6875rem 0; border-radius:12px;
//   -webkit-tap-highlight-color:transparent;
//   transition:background-color 200ms var(--mh-out), transform 160ms var(--mh-out);
// }
// .mh-row:active{ background:hsl(var(--foreground) / .05); transform:scale(.985); }
// .mh-row:focus-visible{ outline-offset:-2px; }
// .mh-row[data-tone="urgent"]{
//   margin-inline:-.75rem; padding-inline:.75rem;
//   background:color-mix(in srgb,var(--mh-urgent) 7%,transparent);
// }
// .mh-row[data-tone="urgent"]:active{ background:color-mix(in srgb,var(--mh-urgent) 12%,transparent); }
// .mh-row[data-tone="urgent"] .mh-num{ color:var(--mh-urgent); }
// .mh-row[data-tone="donor"] .mh-gem{ background:var(--mh-donor); }
// .mh-row[data-tone="family"] .mh-gem{ background:var(--mh-family); }
// .mh-row[data-tone="calm"] .mh-gem{ background:var(--ink-3); }
// .mh-row[data-tone="urgent"] .mh-gem{ background:var(--mh-urgent); }
// .mh-row[data-tone="urgent"] .mh-gem::after{
//   content:""; position:absolute; inset:-1px; border:1px solid var(--mh-urgent);
//   animation:mh-gem 2.4s var(--mh-out) 1.2s 2 backwards;
// }
// .mh-gem{ position:relative; flex:none; width:7px; height:7px; transform:rotate(45deg); }
// .mh-num{
//   display:flex; justify-content:flex-end; font-family:var(--serif); font-weight:300;
//   font-size:2rem; line-height:1; letter-spacing:-.03em; color:var(--ink);
// }
// .mh-title{
//   display:flex; align-items:center; gap:.5rem; font-family:var(--serif); font-weight:400;
//   font-size:1.125rem; line-height:1.2; letter-spacing:-.01em; color:var(--ink);
// }
// .mh-sub{ display:flex; align-items:center; gap:.375rem; margin-top:.125rem; font:400 12.5px/1.35 var(--sans); color:var(--ink-3); }
// .mh-ring{ width:14px; height:14px; flex:none; }
// .mh-track{ stroke:hsl(var(--foreground) / .14); }
// .mh-arc{ stroke:var(--mh-donor); }
// .mh-go{ width:16px; height:16px; color:var(--ink-3); transition:transform 200ms var(--mh-out), color 200ms var(--mh-out); }
// .mh-row:active .mh-go{ transform:translate(2px,-2px); color:var(--ink); }

// /* action: thumb zone */
// .mh-act{ margin-top:1.25rem; }
// .ops-mh .mh-cta{
//   display:flex; align-items:center; justify-content:center; gap:.5rem; width:100%; min-height:3.5rem;
//   border-radius:1rem; background:var(--mh-cta); font:600 15px/1 var(--sans);
//   box-shadow:0 8px 20px -10px rgba(4,120,87,.55); -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out);
// }
// .ops-mh a.mh-cta{ color:#fff; text-decoration:none; }
// .mh-cta:active{ transform:scale(.97); }
// .mh-plus{ width:16px; height:16px; transition:transform 260ms var(--mh-out); }
// .mh-cta:active .mh-plus{ transform:rotate(90deg); }

// @keyframes mh-spin{ to{ transform:rotate(360deg); } }
// @keyframes mh-gem{ 0%{ opacity:0; transform:scale(1); } 20%{ opacity:.7; } 100%{ opacity:0; transform:scale(3); } }

// /* hover only where a precise pointer exists */
// @media (hover:hover) and (pointer:fine){
//   .mh-seg-btn:hover{ color:var(--ink); }
//   .mh-sync:hover{ color:var(--ink); background:hsl(var(--foreground) / .05); }
//   .mh-row:hover{ background:hsl(var(--foreground) / .035); }
//   .mh-row[data-tone="urgent"]:hover{ background:color-mix(in srgb,var(--mh-urgent) 10%,transparent); }
//   .mh-row:hover .mh-go{ transform:translate(2px,-2px); color:var(--ink); }
//   .ops-mh a.mh-cta:hover{ background:#065f46; }
// }

// /* short phones: keep the action near the fold */
// @media (max-height:700px){
//   .mh-lead{ min-height:0; padding:.75rem 0 0; }
//   .mh-row{ min-height:3.5rem; padding-block:.5rem; }
// }

// /* a revisit within the window: no urgent pulse replay */
// .mh-still .mh-row[data-tone="urgent"] .mh-gem::after{ animation:none; }

// @media (prefers-reduced-motion:reduce){
//   .ops-mh *, .ops-mh *::after{ animation:none !important; transition-duration:.01ms !important; }
// }
// `;

// import {
//   useEffect,
//   useLayoutEffect,
//   useRef,
//   useState,
//   type CSSProperties,
//   type KeyboardEvent as RKeyboardEvent,
//   type PointerEvent as RPointerEvent,
//   type ReactNode,
// } from "react";
// import { Link } from "react-router-dom";
// import gsap from "gsap";
// import { ArrowUpRight, Plus, RefreshCw } from "lucide-react";
// import { formatBr, formatEtb, formatEtbCompact, prefersReducedMotion } from "@/components/dashboard/DashKit";
// import { cn } from "@/lib/utils";

// export type Timeframe = "week" | "month";
// export type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

// export type MobileHeroProps = {
//   firstName: string;
//   timeframe: Timeframe;
//   onTimeframe: (t: Timeframe) => void;
//   amount: number;
//   donors: number;
//   families: number;
//   urgent: number;
//   retention?: number;
//   series: TrendRow[];
//   donateUrl: string;
//   lastSynced: Date;
//   syncing: boolean;
//   onSync: () => void;
//   onScrubTick?: () => void;
// };

// type LedgerRow = {
//   key: string;
//   to: string;
//   value: string;
//   tone: "donor" | "family" | "urgent" | "calm";
//   title: string;
//   sub: ReactNode;
// };

// const SPARK_H = 52;
// const PAD_X = 6;
// const PAD_TOP = 8;
// const PAD_BOTTOM = 6;
// const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
// const FIG_RE = /^(\D*?)(\d[\d.,]*[kKmMbB]?)(.*)$/;
// const INTRO_WINDOW_MS = 5 * 60 * 1000;
// let lastIntroAt = 0; // module scope: survives route changes, resets on full reload
// const TF_OPTIONS: { value: Timeframe; label: string }[] = [
//   { value: "week", label: "This week" },
//   { value: "month", label: "This month" },
// ];

// const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
// const greeting = () => {
//   const h = new Date().getHours();
//   return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
// };

// /* ── Curve geometry. Heights are normalised 0..1 so two series can morph into each other. ── */

// /**
//  * Monotone cubic (Fritsch–Butland). Passes through every point and never overshoots, so the scrub dot
//  * sits on the line and the curve can't dip below the baseline. Needs evenly spaced x, which buildPath gives.
//  */
// function smoothPath(p: [number, number][]) {
//   const end = p.length - 1;
//   const slope = (i: number) => (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]);
//   const tangent = p.map((_, i) => {
//     if (i === 0) return slope(0);
//     if (i === end) return slope(end - 1);
//     const a = slope(i - 1);
//     const b = slope(i);
//     return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
//   });
//   let d = `M${p[0][0]},${p[0][1]}`;
//   for (let i = 0; i < end; i++) {
//     const h = (p[i + 1][0] - p[i][0]) / 3;
//     d += `C${p[i][0] + h},${p[i][1] + tangent[i] * h} ${p[i + 1][0] - h},${p[i + 1][1] - tangent[i + 1] * h} ${p[i + 1][0]},${p[i + 1][1]}`;
//   }
//   return d;
// }

// const buildPath = (vals: number[], W: number) =>
//   smoothPath(
//     vals.map(
//       (h, i) =>
//         [
//           PAD_X + (i / (vals.length - 1)) * (W - PAD_X * 2),
//           PAD_TOP + (1 - h) * (SPARK_H - PAD_TOP - PAD_BOTTOM),
//         ] as [number, number]
//     )
//   );

// /** Linear resample to N points, so series of different lengths can morph. */
// const resample = (v: number[], N: number) =>
//   Array.from({ length: N }, (_, i) => {
//     if (v.length === 1) return v[0];
//     const p = (i / (N - 1)) * (v.length - 1);
//     const j = Math.min(v.length - 2, Math.floor(p));
//     const f = p - j;
//     return v[j] * (1 - f) + v[j + 1] * f;
//   });

// const sameValues = (a: number[], b: number[]) =>
//   a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6);

// /* ── Type: words that rise once inside a mask. The unsplit text stays the accessible name. ── */
// function Words({ text }: { text: string }) {
//   const words = text.split(" ");
//   return (
//     <>
//       <span className="sr-only">{text}</span>
//       <span aria-hidden="true">
//         {words.map((w, i) => (
//           <span key={i}>
//             {i > 0 && " "}
//             <span className="mh-w">
//               <span className="mh-wi">{w}</span>
//             </span>
//           </span>
//         ))}
//       </span>
//     </>
//   );
// }

// /** One odometer column. `armed` drives the transform, so digits roll up from 0 and retarget mid-roll. */
// function Roll({ d, order, armed }: { d: number; order: number; armed: boolean }) {
//   return (
//     <span className="mh-roll">
//       <span
//         className="mh-strip"
//         style={{ transform: `translate3d(0, ${armed ? -d : 0}em, 0)`, "--o": order } as CSSProperties}
//       >
//         {DIGITS.map((n) => (
//           <i key={n}>{n}</i>
//         ))}
//       </span>
//     </span>
//   );
// }

// /** "ETB 12.4K": small unit, rolling digits, static glyphs. Never re-formats the text. */
// function RollingNumber({ text, armed, className }: { text: string; armed: boolean; className?: string }) {
//   const m = FIG_RE.exec(text);
//   if (!m) return <span className={className}>{text}</span>;
//   const lead = m[1].trim();
//   const tail = m[3].trim();
//   const body = Array.from(m[2]);
//   return (
//     <span className={cn("mh-n", className)} style={{ "--n": body.length } as CSSProperties}>
//       <span className="sr-only">{text}</span>
//       <span className="mh-n-vis" aria-hidden="true">
//         {lead && <span className="mh-cur">{lead}</span>}
//         {body.map((c, i) =>
//           /\d/.test(c) ? (
//             <Roll key={i} d={Number(c)} order={i} armed={armed} />
//           ) : (
//             <span key={i} className="mh-glyph">
//               {c}
//             </span>
//           )
//         )}
//         {tail && <span className="mh-cur mh-cur-tail">{tail}</span>}
//       </span>
//     </span>
//   );
// }

// function MiniRing({ pct }: { pct: number }) {
//   const r = 5;
//   return (
//     <svg viewBox="0 0 14 14" className="mh-ring" aria-hidden="true">
//       <circle cx="7" cy="7" r={r} fill="none" strokeWidth="2" className="mh-track" />
//       {pct > 0 && (
//         <circle
//           cx="7"
//           cy="7"
//           r={r}
//           fill="none"
//           strokeWidth="2"
//           strokeLinecap="round"
//           pathLength={100}
//           strokeDasharray={`${pct} 100`}
//           transform="rotate(-90 7 7)"
//           className="mh-arc"
//         />
//       )}
//     </svg>
//   );
// }

// function Segmented({ value, onChange }: { value: Timeframe; onChange: (v: Timeframe) => void }) {
//   const n = TF_OPTIONS.length;
//   const i = Math.max(0, TF_OPTIONS.findIndex((o) => o.value === value));
//   const clip = `inset(0 ${((n - 1 - i) / n) * 100}% 0 ${(i / n) * 100}% round 999px)`;
//   return (
//     <div role="group" aria-label="Dashboard timeframe" className="mh-seg">
//       {TF_OPTIONS.map((o) => (
//         <button
//           key={o.value}
//           type="button"
//           className="mh-seg-btn"
//           aria-pressed={o.value === value}
//           onClick={() => {
//             if (o.value !== value) onChange(o.value);
//           }}
//         >
//           {o.label}
//         </button>
//       ))}
//       {/* the "on" copy of the labels, clipped to the active half, so the label colour flips under the thumb */}
//       <span className="mh-seg-on" aria-hidden="true" style={{ clipPath: clip }}>
//         {TF_OPTIONS.map((o) => (
//           <span key={o.value} className="mh-seg-btn">
//             {o.label}
//           </span>
//         ))}
//       </span>
//     </div>
//   );
// }

// /**
//  * The trend as a hairline you can scrub. The curve is drawn imperatively: a GSAP draw-in on mount,
//  * then a data change morphs it. A re-render while scrubbing never snaps it back mid-morph.
//  */
// function Spark({
//   rows,
//   active,
//   onActive,
//   onTick,
//   timeframe,
// }: {
//   rows: TrendRow[];
//   active: number | null;
//   onActive: (i: number | null) => void;
//   onTick?: () => void;
//   timeframe: Timeframe;
// }) {
//   const rootRef = useRef<HTMLDivElement>(null);
//   const pathRef = useRef<SVGPathElement>(null);
//   const shown = useRef<number[] | null>(null); // heights currently on screen
//   const pressed = useRef(false);
//   const origin = useRef<number | null>(null); // touch: x where the press began, until the drag proves horizontal
//   const [width, setWidth] = useState(320);

//   const n = rows.length;
//   const max = Math.max(...rows.map((r) => r.amount || 0));
//   const heights = rows.map((r) => (max ? (r.amount || 0) / max : 0));
//   const sig = heights.join(","); // stable key: re-runs the curve effect only when the shape changes

//   useLayoutEffect(() => {
//     const el = rootRef.current;
//     if (!el) return;
//     const measure = (w: number) => setWidth(Math.max(160, Math.round(w)));
//     measure(el.clientWidth); // before first paint
//     const ro = new ResizeObserver(([e]) => measure(e.contentRect.width));
//     ro.observe(el);
//     return () => ro.disconnect();
//   }, []);

//   // The draw-in runs once per mount, on the arrival beat. It is separate from the morph effect below,
//   // so a width change never restarts it. Skipped on a revisit (.mh-still) and under reduced motion.
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const path = pathRef.current;
//     if (!root || !path || prefersReducedMotion() || root.closest(".mh-still")) return;
//     root.dataset.draw = ""; // holds the dot back until the line arrives
//     const draw = gsap.fromTo(
//       path,
//       { strokeDasharray: 1, strokeDashoffset: 1 },
//       {
//         strokeDashoffset: 0,
//         duration: 1.1,
//         delay: 0.35,
//         ease: "power2.inOut",
//         clearProps: "strokeDasharray,strokeDashoffset",
//         onComplete: () => {
//           delete root.dataset.draw;
//         },
//       }
//     );
//     return () => {
//       draw.kill();
//       delete root.dataset.draw;
//     };
//   }, []);

//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     const path = pathRef.current;
//     if (!root || !path) return;
//     const to = sig.split(",").map(Number);
//     const draw = (vals: number[]) => path.setAttribute("d", buildPath(vals, width));
//     const from = shown.current;

//     if (!from || from.length < 2 || sameValues(from, to) || prefersReducedMotion()) {
//       draw(to);
//       shown.current = to;
//       return;
//     }

//     // Morph from what is on screen (even mid-morph) to the new shape.
//     const N = Math.max(from.length, to.length);
//     const a = resample(from, N);
//     const b = resample(to, N);
//     const s = { t: 0 };
//     root.dataset.morph = "";
//     const tween = gsap.to(s, {
//       t: 1,
//       duration: 0.55,
//       ease: "power3.out",
//       onUpdate: () => {
//         const cur = a.map((v, i) => v + (b[i] - v) * s.t);
//         shown.current = cur;
//         draw(cur);
//       },
//       onComplete: () => {
//         delete root.dataset.morph;
//         shown.current = to;
//         draw(to);
//       },
//     });
//     return () => {
//       tween.kill();
//       delete root.dataset.morph;
//     };
//   }, [sig, width, timeframe]);

//   const idx = Math.max(0, Math.min(n - 1, active ?? n - 1));
//   const x = (i: number) => PAD_X + (i / (n - 1)) * (width - PAD_X * 2);
//   const y = (v: number) => PAD_TOP + (1 - v) * (SPARK_H - PAD_TOP - PAD_BOTTOM);
//   const cx = x(idx);
//   const cy = y(heights[idx]);

//   const indexAt = (e: RPointerEvent<HTMLDivElement>) => {
//     const box = e.currentTarget.getBoundingClientRect();
//     const f = (e.clientX - box.left - PAD_X) / Math.max(1, box.width - PAD_X * 2);
//     return Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
//   };
//   const scrubTo = (i: number) => {
//     if (i === active) return;
//     onTick?.();
//     onActive(i);
//   };

//   // Left and Right step, Home and End jump, Escape releases. Up and Down stay with the page.
//   const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
//     const cur = active ?? n - 1;
//     const map: Record<string, number | null> = {
//       ArrowLeft: cur - 1,
//       ArrowRight: cur + 1,
//       Home: 0,
//       End: n - 1,
//       Escape: null,
//     };
//     if (!(e.key in map)) return;
//     e.preventDefault();
//     const v = map[e.key];
//     onActive(v === null ? null : Math.max(0, Math.min(n - 1, v)));
//   };

//   // Never leave a scrub hanging when the window blurs or the tab hides.
//   useEffect(() => {
//     const reset = () => {
//       pressed.current = false;
//       onActive(null);
//     };
//     window.addEventListener("blur", reset);
//     document.addEventListener("visibilitychange", reset);
//     return () => {
//       window.removeEventListener("blur", reset);
//       document.removeEventListener("visibilitychange", reset);
//     };
//   }, [onActive]);

//   return (
//     <div
//       ref={rootRef}
//       className="mh-spark"
//       data-active={active !== null ? "" : undefined}
//       role="slider"
//       tabIndex={0}
//       aria-label={timeframe === "week" ? "Giving by day" : "Giving by week"}
//       aria-valuemin={0}
//       aria-valuemax={n - 1}
//       aria-valuenow={idx}
//       aria-valuetext={`${rows[idx].name}: ${formatEtb(rows[idx].amount)}`}
//       onKeyDown={onKey}
//       onBlur={() => onActive(null)}
//       onPointerDown={(e) => {
//         if (e.pointerType === "mouse" && e.button !== 0) return;
//         pressed.current = true;
//         e.currentTarget.setPointerCapture(e.pointerId);
//         if (e.pointerType === "mouse") scrubTo(indexAt(e));
//         else origin.current = e.clientX; // touch waits for a horizontal drag
//       }}
//       onPointerMove={(e) => {
//         if (e.pointerType !== "mouse") {
//           if (!pressed.current) return;
//           if (origin.current !== null) {
//             if (Math.abs(e.clientX - origin.current) < 6) return;
//             origin.current = null;
//           }
//         }
//         scrubTo(indexAt(e));
//       }}
//       onPointerUp={(e) => {
//         pressed.current = false;
//         origin.current = null;
//         if (e.pointerType !== "mouse") onActive(null);
//       }}
//       onPointerCancel={() => {
//         pressed.current = false;
//         origin.current = null;
//         onActive(null);
//       }}
//       onPointerLeave={(e) => {
//         if (e.pointerType === "mouse" && !pressed.current) onActive(null);
//       }}
//     >
//       <svg width={width} height={SPARK_H} viewBox={`0 0 ${width} ${SPARK_H}`} aria-hidden="true" focusable="false">
//         <line
//           className="mh-spark-base"
//           x1={PAD_X}
//           x2={width - PAD_X}
//           y1={SPARK_H - PAD_BOTTOM}
//           y2={SPARK_H - PAD_BOTTOM}
//         />
//         <path ref={pathRef} pathLength={1} className="mh-spark-line" />
//         <line className="mh-spark-hair" x1={cx} x2={cx} y1={0} y2={SPARK_H} />
//         <circle className="mh-spark-dot" cx={cx} cy={cy} r={4} />
//       </svg>
//     </div>
//   );
// }

// export function MobileHero({
//   firstName,
//   timeframe,
//   onTimeframe,
//   amount,
//   donors,
//   families,
//   urgent,
//   retention,
//   series,
//   donateUrl,
//   lastSynced,
//   syncing,
//   onSync,
//   onScrubTick,
// }: MobileHeroProps) {
//   const rootRef = useRef<HTMLElement>(null);
//   const [active, setActive] = useState<number | null>(null);
//   // Within the window, skip the arrival (route back-and-forth). Otherwise play it once.
//   const [still] = useState(() => Date.now() - lastIntroAt < INTRO_WINDOW_MS);
//   const [armed, setArmed] = useState(() => still || prefersReducedMotion());

//   useEffect(() => {
//     if (!still) lastIntroAt = Date.now();
//   }, [still]);

//   // Digits paint at 0, then roll to their values on the second frame.
//   useEffect(() => {
//     if (armed) return;
//     let inner = 0;
//     const outer = requestAnimationFrame(() => {
//       inner = requestAnimationFrame(() => setArmed(true));
//     });
//     return () => {
//       cancelAnimationFrame(outer);
//       cancelAnimationFrame(inner);
//     };
//   }, [armed]);

//   useEffect(() => {
//     setActive(null);
//   }, [timeframe]);

//   // The one arrival. Start states are set before paint, so nothing flashes. Under reduced motion,
//   // or on a revisit, nothing is set and the resting CSS layout shows at once.
//   useLayoutEffect(() => {
//     const root = rootRef.current;
//     if (!root || still || prefersReducedMotion()) return;
//     const ctx = gsap.context(() => {
//       const words = root.querySelectorAll(".mh-wi");
//       const rules = root.querySelectorAll("[data-rule]");
//       gsap.set(words, { yPercent: 110 });
//       gsap.set(rules, { clipPath: "inset(0 100% 0 0)" });
//       gsap
//         .timeline({ defaults: { ease: "power3.out" } })
//         .to(words, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0)
//         .to(rules, { clipPath: "inset(0 0% 0 0)", duration: 0.8, stagger: 0.07 }, 0.15);
//     }, root);
//     return () => ctx.revert();
//   }, [still]);

//   const isWeek = timeframe === "week";
//   const When = isWeek ? "This week" : "This month";
//   const when = When.toLowerCase();
//   const time = lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
//   const date = new Date().toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });

//   const row = active !== null ? series[active] : undefined;
//   const first = series[0];
//   const last = series[series.length - 1];
//   const total = series.reduce((s, r) => s + (r.amount || 0), 0);
//   const hasSeries = series.length > 1 && total > 0;
//   const monetary = series.reduce((s, r) => s + (r.monetary || 0), 0);
//   const inKind = series.reduce((s, r) => s + (r.inKind || 0), 0);
//   const moneyPct = monetary + inKind > 0 ? Math.round((monetary / (monetary + inKind)) * 100) : 100;
//   const change =
//     hasSeries && first.amount > 0 ? Math.round(((last.amount - first.amount) / first.amount) * 100) : null;
//   const trend = change === null ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";

//   const figure = formatEtbCompact(row ? row.amount : amount);
//   const pct = typeof retention === "number" ? Math.max(0, Math.min(100, Math.round(retention))) : null;
//   const noMoney = amount === 0 && total === 0;

//   const summary =
//     `Your ${formatBr(donors)} active ${plural(donors, "donor", "donors")} ${donors === 1 ? "is" : "are"} supporting ` +
//     `${formatBr(families)} ${plural(families, "family", "families")} ${when}. ${formatEtbCompact(amount)} came in. ` +
//     (urgent > 0
//       ? `${formatBr(urgent)} ${plural(urgent, "family", "families")} ${urgent === 1 ? "needs" : "need"} someone today.`
//       : "No family is waiting for dispatch.");

//   // Caption: the figure's context in plain sentences. Chips are separated by gap, not by middle dots.
//   let caption: ReactNode;
//   if (row) {
//     caption = (
//       <>
//         <span className="mh-tag">{row.name}</span>
//         <span>
//           money {formatEtbCompact(row.monetary)}, in-kind {formatEtbCompact(row.inKind)}
//         </span>
//       </>
//     );
//   } else if (noMoney) {
//     caption = <span>No donations yet {when}. Record one to start the trend.</span>;
//   } else if (trend && change !== null) {
//     caption = (
//       <>
//         <span>came in {when}</span>
//         <span className="mh-delta" data-dir={trend}>
//           {change !== 0 && <ArrowUpRight aria-hidden="true" />}
//           {change === 0 ? `Flat on ${first.name}` : `${trend === "up" ? "Up" : "Down"} ${Math.abs(change)}% on ${first.name}`}
//         </span>
//       </>
//     );
//   } else {
//     caption = <span>came in {when}</span>;
//   }

//   const ledger: LedgerRow[] = [
//     {
//       key: "donors",
//       to: "/dashboard/donors",
//       value: formatBr(donors),
//       tone: "donor",
//       title: plural(donors, "Active donor", "Active donors"),
//       sub:
//         pct !== null ? (
//           <>
//             <MiniRing pct={pct} />
//             {pct}% retention
//           </>
//         ) : (
//           When
//         ),
//     },
//     {
//       key: "families",
//       to: "/dashboard/families",
//       value: formatBr(families),
//       tone: "family",
//       title: plural(families, "Family supported", "Families supported"),
//       sub: "Verified",
//     },
//     urgent > 0
//       ? {
//           key: "urgent",
//           to: "/dashboard/families?urgency=critical",
//           value: formatBr(urgent),
//           tone: "urgent",
//           title: urgent === 1 ? "Needs someone today" : "Need someone today",
//           sub: "Review critical cases",
//         }
//       : {
//           key: "urgent",
//           to: "/dashboard/families",
//           value: formatBr(0),
//           tone: "calm",
//           title: "No family waiting",
//           sub: "Every critical case has an aid worker",
//         },
//   ];

//   return (
//     <section
//       ref={rootRef}
//       aria-labelledby="mh-h"
//       data-scrub={active !== null ? "" : undefined}
//       className={cn("ops-mh", still && "mh-still")}
//     >
//       <h1 id="mh-h" className="sr-only">
//         {summary}
//       </h1>

//       <header className="mh-mast">
//         <p className="mh-greet">
//           <Words text={`${greeting()}, ${firstName}`} />
//         </p>
//         <div className="mh-meta">
//           <p className="mh-date">{date}</p>
//           <p className="mh-synced">
//             <time dateTime={lastSynced.toISOString()}>Synced {time}</time>
//           </p>
//         </div>
//       </header>
//       <div className="mh-rule" data-rule aria-hidden="true" />

//       <div className="mh-ctl">
//         <Segmented
//           value={timeframe}
//           onChange={(t) => {
//             if (t !== timeframe) onTimeframe(t);
//           }}
//         />
//         <button
//           type="button"
//           className="mh-sync"
//           data-busy={syncing ? "" : undefined}
//           onClick={onSync}
//           disabled={syncing}
//           aria-label="Sync dashboard data"
//           title={`Last synced ${time}`}
//         >
//           <RefreshCw aria-hidden="true" />
//         </button>
//       </div>

//       <div className="mh-lead">
//         <Link
//           to="/dashboard/donations"
//           className="mh-fig-link"
//           aria-label={`${figure} ${row ? `on ${row.name}` : `came in ${when}`}. Open donations`}
//         >
//           <RollingNumber text={figure} armed={armed} className="mh-fig" />
//         </Link>

//         <p className="mh-caption">{caption}</p>

//         {hasSeries ? (
//           <Spark rows={series} active={active} onActive={setActive} onTick={onScrubTick} timeframe={timeframe} />
//         ) : (
//           <div className="mh-spark mh-spark-empty" aria-hidden="true" />
//         )}

//         {hasSeries && (
//           <div className="mh-split">
//             <span className="mh-split-bar" aria-hidden="true">
//               <i style={{ width: `${moneyPct}%` }} />
//             </span>
//             <span>{moneyPct}% money</span>
//             <span>{100 - moneyPct}% in-kind</span>
//           </div>
//         )}
//       </div>

//       <ul className="mh-rows">
//         {ledger.map((r) => (
//           <li key={r.key}>
//             <span className="mh-sep" data-rule aria-hidden="true" />
//             <Link to={r.to} className="mh-row" data-tone={r.tone}>
//               <span className="mh-num">
//                 <RollingNumber text={r.value} armed={armed} />
//               </span>
//               <span className="min-w-0">
//                 <span className="mh-title">
//                   <span className="mh-gem" aria-hidden="true" />
//                   {r.title}
//                 </span>
//                 <span className="mh-sub">{r.sub}</span>
//               </span>
//               <ArrowUpRight className="mh-go" aria-hidden="true" />
//             </Link>
//           </li>
//         ))}
//       </ul>
//       <span className="mh-sep" data-rule aria-hidden="true" />

//       <div className="mh-act">
//         <Link to={donateUrl} className="mh-cta">
//           <Plus className="mh-plus" aria-hidden="true" />
//           <span>Record donation</span>
//         </Link>
//       </div>
//     </section>
//   );
// }

// /** Same bones as MobileHero, so the swap from skeleton to content doesn't jump. */
// export function MobileHeroSkeleton() {
//   return (
//     <section className="ops-mh" aria-hidden="true">
//       <div className="mh-mast">
//         <div className="h-4 w-40 rounded-full bg-foreground/[0.08]" />
//         <div className="h-3 w-24 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh-rule" />
//       <div className="mh-ctl">
//         <div className="h-11 w-[13.5rem] rounded-full bg-foreground/[0.06]" />
//         <div className="h-11 w-11 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="mh-lead">
//         <div className="h-[6.5rem] w-[68%] rounded-2xl bg-foreground/[0.08]" />
//         <div className="mt-3 flex h-5 items-center">
//           <div className="h-3.5 w-44 rounded-full bg-foreground/[0.05]" />
//         </div>
//         <div className="mt-4 h-[52px] w-full rounded-xl bg-foreground/[0.045]" />
//         <div className="mt-4 h-3 w-40 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <ul className="mh-rows">
//         {[0, 1, 2].map((i) => (
//           <li key={i}>
//             <span className="mh-sep" />
//             <div className="mh-row">
//               <div className="ml-auto h-8 w-10 rounded-lg bg-foreground/[0.08]" />
//               <div className="space-y-2">
//                 <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
//                 <div className="h-3 w-28 rounded-full bg-foreground/[0.05]" />
//               </div>
//               <div className="h-4 w-4 rounded bg-foreground/[0.05]" />
//             </div>
//           </li>
//         ))}
//       </ul>
//       <span className="mh-sep" />
//       <div className="mh-act">
//         <div className="h-14 w-full rounded-2xl bg-foreground/[0.08]" />
//       </div>
//     </section>
//   );
// }

// export const MOBILE_HERO_CSS = `
// /* ═══ MobileHero v2 (below lg only). Reads the .ops tokens from OPS_CSS. ═══ */
// .ops-mh{
//   --mh-out:cubic-bezier(.23,1,.32,1);
//   --mh-drawer:cubic-bezier(.32,.72,0,1);
//   --mh-money:#059669;
//   --mh-cta:#047857;
//   --mh-donor:#7c3aed;
//   --mh-family:#0284c7;
//   --mh-urgent:#e11d48;
//   --mh-dash:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
//   display:flex; flex-direction:column;
//   width:100%; max-width:38rem; margin-inline:auto;
//   padding:.25rem 0 1.75rem;
// }
// .dark .ops-mh{ --mh-money:#34d399; --mh-donor:#a78bfa; --mh-family:#38bdf8; --mh-urgent:#fb7185; }
// @media (min-width:1024px){ .ops-mh{ display:none; } }
// @media (max-width:1023.98px){ .ops-first > :not(.ops-mh){ display:none; } }

// /* arrival words: GSAP sets the start state; the resting state is plain text */
// .mh-w{ display:inline-block; overflow:hidden; vertical-align:top; padding-bottom:.12em; margin-bottom:-.12em; }
// .mh-wi{ display:inline-block; }

// /* masthead */
// .mh-mast{ display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
// .mh-greet{ margin:0; font:500 15px/1.3 var(--sans); color:var(--ink); }
// .mh-meta{ display:flex; flex-direction:column; align-items:flex-end; gap:.125rem; }
// .mh-date,.mh-synced{ margin:0; font:400 12.5px/1.3 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums; white-space:nowrap; }
// .mh-rule{
//   height:6px; margin-top:.875rem; border-top:1px solid var(--ink);
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 3px/12px 1px repeat-x;
// }

// /* controls */
// .mh-ctl{ display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-top:.875rem; }
// .mh-seg{
//   position:relative; display:inline-grid; grid-auto-flow:column; grid-auto-columns:1fr;
//   padding:3px; border-radius:999px;
//   background:hsl(var(--foreground) / .05); box-shadow:inset 0 0 0 1px hsl(var(--foreground) / .12);
// }
// .mh-seg-btn{
//   min-height:38px; padding:0 1.125rem; border:0; border-radius:999px; background:none;
//   color:var(--ink-2); font:600 13px/1 var(--sans); white-space:nowrap; cursor:pointer;
//   -webkit-tap-highlight-color:transparent; transition:color 200ms var(--mh-out);
// }
// .mh-seg-btn:focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:-2px; }
// .mh-seg-on{
//   position:absolute; inset:3px; display:grid; grid-auto-flow:column; grid-auto-columns:1fr;
//   border-radius:999px; background:var(--mh-cta); color:#fff; pointer-events:none;
//   transition:clip-path 260ms var(--mh-drawer);
// }
// .mh-seg-on .mh-seg-btn{ display:flex; align-items:center; justify-content:center; color:#fff; }
// .mh-sync{
//   display:grid; place-items:center; width:44px; height:44px; margin-right:-.5rem;
//   border:0; border-radius:999px; background:none; color:var(--ink-2); cursor:pointer;
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out), color 200ms var(--mh-out);
// }
// .mh-sync svg{ width:16px; height:16px; }
// .mh-sync:active:not(:disabled){ transform:scale(.94); background:hsl(var(--foreground) / .06); }
// .mh-sync:disabled{ cursor:default; }
// .mh-sync[data-busy] svg{ animation:mh-spin .8s linear infinite; }

// /* lead: the one figure, its sentence, the trend, the split */
// .mh-lead{
//   flex:1 1 auto; display:flex; flex-direction:column; justify-content:center;
//   min-height:12.5rem; padding:1rem 0 .25rem; container-type:inline-size;
// }
// .mh-fig-link{
//   display:block; width:fit-content; max-width:100%; border-radius:14px;
//   -webkit-tap-highlight-color:transparent; transition:transform 160ms var(--mh-out);
// }
// .mh-fig-link:active{ transform:scale(.985); }
// .mh-fig{
//   color:var(--mh-money); font-family:var(--serif); font-weight:300; line-height:1;
//   letter-spacing:-.045em; white-space:nowrap;
//   font-size:clamp(3rem, calc(100cqi / (var(--n,5) * .52)), 6.25rem);
// }

// /* rolling digits: CSS transitions, so a scrub retargets mid-roll */
// .mh-n{ display:inline-flex; align-items:flex-start; line-height:1; font-feature-settings:"lnum","tnum"; font-variant-numeric:lining-nums tabular-nums; }
// .mh-n-vis{ display:inline-flex; align-items:flex-start; }
// .mh-roll{ display:block; height:1em; overflow:hidden; }
// .mh-strip{ display:block; transition:transform 520ms var(--mh-out) calc(var(--o,0) * 35ms); }
// .ops-mh[data-scrub] .mh-strip{ transition-duration:240ms; transition-delay:0ms; }
// .mh-strip > i{ display:block; height:1em; font-style:normal; line-height:1; }
// .mh-glyph{ display:block; height:1em; line-height:1; }
// .mh-cur{
//   align-self:flex-start; margin:.22em .3em 0 0;
//   font:500 max(12px,.14em)/1 var(--sans); color:var(--ink-2);
// }
// .mh-cur-tail{ margin:.22em 0 0 .3em; }

// .mh-caption{
//   display:flex; flex-wrap:wrap; align-items:baseline; gap:.25rem .875rem; min-height:1.4em; margin:.75rem 0 0;
//   font:400 14px/1.4 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
// }
// .mh-tag{ font-weight:600; color:var(--ink); }
// .mh-delta{ display:inline-flex; align-items:center; gap:.25rem; font-weight:600; color:var(--ink); }
// .mh-delta svg{ width:14px; height:14px; }
// .mh-delta[data-dir="up"]{ color:var(--mh-money); }
// .mh-delta[data-dir="down"]{ color:var(--rubric); }
// .mh-delta[data-dir="down"] svg{ transform:rotate(90deg); }

// .mh-spark{
//   position:relative; height:52px; margin-top:1rem; border-radius:6px; cursor:crosshair;
//   touch-action:pan-y; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none;
//   -webkit-tap-highlight-color:transparent;
// }
// .mh-spark:focus-visible{ outline-offset:4px; }
// .mh-spark svg{ display:block; width:100%; height:100%; overflow:visible; }
// .mh-spark-empty{ cursor:default; background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 calc(100% - 6px)/12px 1px repeat-x; }
// .mh-spark-base{ stroke:var(--seam); stroke-width:1; stroke-dasharray:2 6; stroke-linecap:round; }
// .mh-spark-line{ fill:none; stroke:var(--mh-money); stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round; }
// .mh-spark-hair{ stroke:var(--ink-3); stroke-width:1; opacity:0; transition:opacity 150ms var(--mh-out); }
// .mh-spark[data-active] .mh-spark-hair{ opacity:.6; }
// .mh-spark-dot{ fill:var(--mh-money); stroke:hsl(var(--background)); stroke-width:2; transition:opacity 220ms var(--mh-out); }
// .mh-spark[data-draw] .mh-spark-dot,
// .mh-spark[data-morph] .mh-spark-dot,
// .mh-spark[data-morph] .mh-spark-hair{ opacity:0; }

// .mh-split{
//   display:flex; flex-wrap:wrap; align-items:center; gap:.25rem 1rem; margin-top:1rem;
//   font:500 12.5px/1 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
// }
// .mh-split-bar{ display:block; flex:0 1 8rem; height:3px; border-radius:3px; overflow:hidden; background:var(--ochre); }
// .mh-split-bar i{ display:block; height:100%; background:var(--mh-money); transition:width 600ms var(--mh-out); }

// /* ledger */
// .mh-rows{ list-style:none; margin:0; padding:0; }
// .mh-sep{ display:block; height:1px; background:var(--mh-dash); }
// .mh-row{
//   position:relative; display:grid; grid-template-columns:minmax(4rem,auto) minmax(0,1fr) auto;
//   align-items:center; column-gap:.875rem; min-height:3.75rem; padding:.6875rem 0; border-radius:12px;
//   -webkit-tap-highlight-color:transparent;
//   transition:background-color 200ms var(--mh-out), transform 160ms var(--mh-out);
// }
// .mh-row:active{ background:hsl(var(--foreground) / .05); transform:scale(.985); }
// .mh-row:focus-visible{ outline-offset:-2px; }
// .mh-row[data-tone="urgent"]{
//   margin-inline:-.75rem; padding-inline:.75rem;
//   background:color-mix(in srgb,var(--mh-urgent) 7%,transparent);
// }
// .mh-row[data-tone="urgent"]:active{ background:color-mix(in srgb,var(--mh-urgent) 12%,transparent); }
// .mh-row[data-tone="urgent"] .mh-num{ color:var(--mh-urgent); }
// .mh-row[data-tone="donor"] .mh-gem{ background:var(--mh-donor); }
// .mh-row[data-tone="family"] .mh-gem{ background:var(--mh-family); }
// .mh-row[data-tone="calm"] .mh-gem{ background:var(--ink-3); }
// .mh-row[data-tone="urgent"] .mh-gem{ background:var(--mh-urgent); }
// .mh-row[data-tone="urgent"] .mh-gem::after{
//   content:""; position:absolute; inset:-1px; border:1px solid var(--mh-urgent);
//   animation:mh-gem 2.4s var(--mh-out) 1.2s 2 backwards;
// }
// .mh-gem{ position:relative; flex:none; width:7px; height:7px; transform:rotate(45deg); }
// .mh-num{
//   display:flex; justify-content:flex-end; font-family:var(--serif); font-weight:300;
//   font-size:2rem; line-height:1; letter-spacing:-.03em; color:var(--ink);
// }
// .mh-title{
//   display:flex; align-items:center; gap:.5rem; font-family:var(--serif); font-weight:400;
//   font-size:1.125rem; line-height:1.2; letter-spacing:-.01em; color:var(--ink);
// }
// .mh-sub{ display:flex; align-items:center; gap:.375rem; margin-top:.125rem; font:400 12.5px/1.35 var(--sans); color:var(--ink-3); }
// .mh-ring{ width:14px; height:14px; flex:none; }
// .mh-track{ stroke:hsl(var(--foreground) / .14); }
// .mh-arc{ stroke:var(--mh-donor); }
// .mh-go{ width:16px; height:16px; color:var(--ink-3); transition:transform 200ms var(--mh-out), color 200ms var(--mh-out); }
// .mh-row:active .mh-go{ transform:translate(2px,-2px); color:var(--ink); }

// /* action: thumb zone */
// .mh-act{ margin-top:1.25rem; }
// .ops-mh .mh-cta{
//   display:flex; align-items:center; justify-content:center; gap:.5rem; width:100%; min-height:3.5rem;
//   border-radius:1rem; background:var(--mh-cta); font:600 15px/1 var(--sans);
//   box-shadow:0 8px 20px -10px rgba(4,120,87,.55); -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out);
// }
// .ops-mh a.mh-cta{ color:#fff; text-decoration:none; }
// .mh-cta:active{ transform:scale(.97); }
// .mh-plus{ width:16px; height:16px; transition:transform 260ms var(--mh-out); }
// .mh-cta:active .mh-plus{ transform:rotate(90deg); }

// @keyframes mh-spin{ to{ transform:rotate(360deg); } }
// @keyframes mh-gem{ 0%{ opacity:0; transform:scale(1); } 20%{ opacity:.7; } 100%{ opacity:0; transform:scale(3); } }

// /* hover only where a precise pointer exists */
// @media (hover:hover) and (pointer:fine){
//   .mh-seg-btn:hover{ color:var(--ink); }
//   .mh-sync:hover{ color:var(--ink); background:hsl(var(--foreground) / .05); }
//   .mh-row:hover{ background:hsl(var(--foreground) / .035); }
//   .mh-row[data-tone="urgent"]:hover{ background:color-mix(in srgb,var(--mh-urgent) 10%,transparent); }
//   .mh-row:hover .mh-go{ transform:translate(2px,-2px); color:var(--ink); }
//   .ops-mh a.mh-cta:hover{ background:#065f46; }
// }

// /* short phones: keep the action near the fold */
// @media (max-height:700px){
//   .mh-lead{ min-height:0; padding:.75rem 0 0; }
//   .mh-row{ min-height:3.5rem; padding-block:.5rem; }
// }

// /* a revisit within the window: no urgent pulse replay */
// .mh-still .mh-row[data-tone="urgent"] .mh-gem::after{ animation:none; }

// @media (prefers-reduced-motion:reduce){
//   .ops-mh *, .ops-mh *::after{ animation:none !important; transition-duration:.01ms !important; transition-delay:0ms !important; }
//   .mh-sync[data-busy]{ opacity:.45; }
// }
// `;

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
import gsap from "gsap";
import { ArrowUpRight, Plus, RefreshCw } from "lucide-react";
import { formatBr, formatEtb, formatEtbCompact, prefersReducedMotion } from "@/components/dashboard/DashKit";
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

/* ── Curve geometry. Heights are normalised 0..1 so two series can morph into each other. ── */

/**
 * Monotone cubic (Fritsch–Butland). Passes through every point and never overshoots, so the scrub dot
 * sits on the line and the curve can't dip below the baseline. Needs evenly spaced x, which buildPath gives.
 */
function smoothPath(p: [number, number][]) {
  const end = p.length - 1;
  const slope = (i: number) => (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]);
  const tangent = p.map((_, i) => {
    if (i === 0) return slope(0);
    if (i === end) return slope(end - 1);
    const a = slope(i - 1);
    const b = slope(i);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < end; i++) {
    const h = (p[i + 1][0] - p[i][0]) / 3;
    d += `C${p[i][0] + h},${p[i][1] + tangent[i] * h} ${p[i + 1][0] - h},${p[i + 1][1] - tangent[i + 1] * h} ${p[i + 1][0]},${p[i + 1][1]}`;
  }
  return d;
}

const buildPath = (vals: number[], W: number) =>
  smoothPath(
    vals.map(
      (h, i) =>
        [
          PAD_X + (i / (vals.length - 1)) * (W - PAD_X * 2),
          PAD_TOP + (1 - h) * (SPARK_H - PAD_TOP - PAD_BOTTOM),
        ] as [number, number]
    )
  );

/** Linear resample to N points, so series of different lengths can morph. */
const resample = (v: number[], N: number) =>
  Array.from({ length: N }, (_, i) => {
    if (v.length === 1) return v[0];
    const p = (i / (N - 1)) * (v.length - 1);
    const j = Math.min(v.length - 2, Math.floor(p));
    const f = p - j;
    return v[j] * (1 - f) + v[j + 1] * f;
  });

const sameValues = (a: number[], b: number[]) =>
  a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6);

/* ── Type: words that rise once inside a mask. The unsplit text stays the accessible name. ── */
function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="mh-w">
              <span className="mh-wi">{w}</span>
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/** One odometer column. `armed` drives the transform, so digits roll up from 0 and retarget mid-roll. */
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
      {/* the "on" copy of the labels, clipped to the active half, so the label colour flips under the thumb */}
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

/**
 * The trend as a hairline you can scrub. The curve is drawn imperatively: a GSAP draw-in on mount,
 * then a data change morphs it. A re-render while scrubbing never snaps it back mid-morph.
 * `muted` is the empty state: the same chart at zero, drawn quiet, so there is always a plot to look at.
 */
function Spark({
  rows,
  active,
  onActive,
  onTick,
  timeframe,
  muted,
}: {
  rows: TrendRow[];
  active: number | null;
  onActive: (i: number | null) => void;
  onTick?: () => void;
  timeframe: Timeframe;
  muted?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const shown = useRef<number[] | null>(null); // heights currently on screen
  const pressed = useRef(false);
  const origin = useRef<number | null>(null); // touch: x where the press began, until the drag proves horizontal
  const [width, setWidth] = useState(320);

  const n = rows.length;
  const max = Math.max(...rows.map((r) => r.amount || 0));
  const heights = rows.map((r) => (max ? (r.amount || 0) / max : 0));
  const sig = heights.join(","); // stable key: re-runs the curve effect only when the shape changes

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = (w: number) => setWidth(Math.max(160, Math.round(w)));
    measure(el.clientWidth); // before first paint
    const ro = new ResizeObserver(([e]) => measure(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The draw-in runs once per mount, on the arrival beat. It is separate from the morph effect below,
  // so a width change never restarts it. Skipped on a revisit (.mh-still) and under reduced motion.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const path = pathRef.current;
    if (!root || !path || prefersReducedMotion() || root.closest(".mh-still")) return;
    root.dataset.draw = ""; // holds the dot back until the line arrives
    const draw = gsap.fromTo(
      path,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        duration: 1.1,
        delay: 0.35,
        ease: "power2.inOut",
        clearProps: "strokeDasharray,strokeDashoffset",
        onComplete: () => {
          delete root.dataset.draw;
        },
      }
    );
    return () => {
      draw.kill();
      delete root.dataset.draw;
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const path = pathRef.current;
    if (!root || !path) return;
    const to = sig.split(",").map(Number);
    const draw = (vals: number[]) => path.setAttribute("d", buildPath(vals, width));
    const from = shown.current;

    if (!from || from.length < 2 || sameValues(from, to) || prefersReducedMotion()) {
      draw(to);
      shown.current = to;
      return;
    }

    // Morph from what is on screen (even mid-morph) to the new shape.
    const N = Math.max(from.length, to.length);
    const a = resample(from, N);
    const b = resample(to, N);
    const s = { t: 0 };
    root.dataset.morph = "";
    const tween = gsap.to(s, {
      t: 1,
      duration: 0.55,
      ease: "power3.out",
      onUpdate: () => {
        const cur = a.map((v, i) => v + (b[i] - v) * s.t);
        shown.current = cur;
        draw(cur);
      },
      onComplete: () => {
        delete root.dataset.morph;
        shown.current = to;
        draw(to);
      },
    });
    return () => {
      tween.kill();
      delete root.dataset.morph;
    };
  }, [sig, width, timeframe]);

  const idx = Math.max(0, Math.min(n - 1, active ?? n - 1));
  const x = (i: number) => PAD_X + (i / (n - 1)) * (width - PAD_X * 2);
  const y = (v: number) => PAD_TOP + (1 - v) * (SPARK_H - PAD_TOP - PAD_BOTTOM);
  const cx = x(idx);
  const cy = y(heights[idx]);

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

  // Left and Right step, Home and End jump, Escape releases. Up and Down stay with the page.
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

  // Never leave a scrub hanging when the window blurs or the tab hides.
  useEffect(() => {
    const reset = () => {
      pressed.current = false;
      onActive(null);
    };
    const away = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) onActive(null);
    };
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    document.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
      document.removeEventListener("pointerdown", away);
    };
  }, [onActive]);

  return (
    <div
      ref={rootRef}
      className="mh-spark"
      data-active={active !== null ? "" : undefined}
      data-muted={muted ? "" : undefined}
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
        if (e.pointerType === "mouse") scrubTo(indexAt(e));
        else origin.current = e.clientX; // touch waits for a horizontal drag
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") {
          if (!pressed.current) return;
          if (origin.current !== null) {
            if (Math.abs(e.clientX - origin.current) < 6) return;
            origin.current = null;
          }
        }
        scrubTo(indexAt(e));
      }}
      onPointerUp={(e) => {
        const tap = e.pointerType !== "mouse" && origin.current !== null; // never moved: a tap
        pressed.current = false;
        origin.current = null;
        // if (e.pointerType !== "mouse") onActive(null);
        if (e.pointerType === "mouse") return;
        if (!tap) return onActive(null); // end of a drag
        const i = indexAt(e);
        if (i === active) onActive(null);
        else scrubTo(i);
      }}
      onPointerCancel={() => {
        pressed.current = false;
        origin.current = null;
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
        <path ref={pathRef} pathLength={1} className="mh-spark-line" />
        <line className="mh-spark-hair" x1={cx} x2={cx} y1={0} y2={SPARK_H} />
        <circle className="mh-spark-dot" cx={cx} cy={cy} r={4} />
      </svg>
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
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  // Within the window, skip the arrival (route back-and-forth). Otherwise play it once.
  const [still] = useState(() => Date.now() - lastIntroAt < INTRO_WINDOW_MS);
  const [armed, setArmed] = useState(() => still || prefersReducedMotion());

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

  // The one arrival. Start states are set before paint, so nothing flashes. Under reduced motion,
  // or on a revisit, nothing is set and the resting CSS layout shows at once.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || still || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const words = root.querySelectorAll(".mh-wi");
      const rules = root.querySelectorAll("[data-rule]");
      gsap.set(words, { yPercent: 110 });
      gsap.set(rules, { clipPath: "inset(0 100% 0 0)" });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(words, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0)
        .to(rules, { clipPath: "inset(0 0% 0 0)", duration: 0.8, stagger: 0.07 }, 0.15);
    }, root);
    return () => ctx.revert();
  }, [still]);

  const isWeek = timeframe === "week";
  const When = isWeek ? "This week" : "This month";
  const when = When.toLowerCase();
  const time = lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const date = new Date().toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });

  const row = active !== null ? series[active] : undefined;
  const first = series[0];
  const last = series[series.length - 1];
  const total = series.reduce((s, r) => s + (r.amount || 0), 0);
  const plotted = series.length > 1; // there is a plot to draw, even if every point is zero
  const hasSeries = plotted && total > 0;
  const monetary = series.reduce((s, r) => s + (r.monetary || 0), 0);
  const inKind = series.reduce((s, r) => s + (r.inKind || 0), 0);
  const moneyPct = monetary + inKind > 0 ? Math.round((monetary / (monetary + inKind)) * 100) : 100;
  const change =
    hasSeries && first.amount > 0 ? Math.round(((last.amount - first.amount) / first.amount) * 100) : null;
  const trend = change === null ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";

  // The figure must agree with the line under it. `amount` comes from the overview endpoint (the current
  // week or month); the series is a trailing 7 days or 4 weeks, so a gift from before the 1st shows in the
  // plot but not in `amount`. When there is a plot with money in it, the figure is the plot's total, and the
  // caption names that window.
  const figureAmount = hasSeries ? total : amount;
  const span = hasSeries ? (isWeek ? "over the last 7 days" : "over the last 4 weeks") : when;

  const figure = formatEtbCompact(row ? row.amount : figureAmount);
  const pct = typeof retention === "number" ? Math.max(0, Math.min(100, Math.round(retention))) : null;
  const noMoney = figureAmount === 0 && total === 0;

  const summary =
    `Your ${formatBr(donors)} active ${plural(donors, "donor", "donors")} ${donors === 1 ? "is" : "are"} supporting ` +
    `${formatBr(families)} ${plural(families, "family", "families")} ${when}. ${formatEtbCompact(figureAmount)} came in ${span}. ` +
    (urgent > 0
      ? `${formatBr(urgent)} ${plural(urgent, "family", "families")} ${urgent === 1 ? "needs" : "need"} someone today.`
      : "No family is waiting for dispatch.");

  // Caption: the figure's context in plain sentences. Chips are separated by gap, not by middle dots.
  let caption: ReactNode;
  if (row) {
    caption = (
      <>
        <span className="mh-tag">{row.name}</span>
        <span>
          money {formatEtbCompact(row.monetary)}, in-kind {formatEtbCompact(row.inKind)}
        </span>
      </>
    );
  } else if (noMoney) {
    caption = <span>No donations yet {when}. Record one to start the trend.</span>;
  } else if (trend && change !== null) {
    caption = (
      <>
        <span>came in {span}</span>
        <span className="mh-delta" data-dir={trend}>
          {change !== 0 && <ArrowUpRight aria-hidden="true" />}
          {change === 0 ? `Flat on ${first.name}` : `${trend === "up" ? "Up" : "Down"} ${Math.abs(change)}% on ${first.name}`}
        </span>
      </>
    );
  } else {
    caption = <span>came in {span}</span>;
  }

  const ledger: LedgerRow[] = [
    {
      key: "donors",
      to: "/dashboard/donors",
      value: formatBr(donors),
      tone: "donor",
      title: plural(donors, "Active donor", "Active donors"),
      sub:
        pct !== null ? (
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
    <section
      ref={rootRef}
      aria-labelledby="mh-h"
      data-scrub={active !== null ? "" : undefined}
      className={cn("ops-mh", still && "mh-still")}
    >
      <h1 id="mh-h" className="sr-only">
        {summary}
      </h1>

      <header className="mh-mast">
        <p className="mh-greet">
          <Words text={`${greeting()}, ${firstName}`} />
        </p>
        <div className="mh-meta">
          <p className="mh-date">{date}</p>
          <p className="mh-synced">
            <time dateTime={lastSynced.toISOString()}>Synced {time}</time>
          </p>
        </div>
      </header>
      <div className="mh-rule" data-rule aria-hidden="true" />

      <div className="mh-ctl">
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
          aria-label="Sync dashboard data"
          title={`Last synced ${time}`}
        >
          <RefreshCw aria-hidden="true" />
        </button>
      </div>

      <div className="mh-lead">
        <Link
          to="/dashboard/donations"
          className="mh-fig-link"
          aria-label={`${figure} ${row ? `on ${row.name}` : `came in ${span}`}. Open donations`}
        >
          <RollingNumber text={figure} armed={armed} className="mh-fig" />
        </Link>

        <p className="mh-caption">{caption}</p>

        {plotted ? (
          <Spark
            rows={series}
            active={active}
            onActive={setActive}
            onTick={hasSeries ? onScrubTick : undefined}
            timeframe={timeframe}
            muted={!hasSeries}
          />
        ) : (
          <div className="mh-spark mh-spark-empty" aria-hidden="true" />
        )}

        {hasSeries && (
          <div className="mh-split">
            <span className="mh-split-bar" aria-hidden="true">
              <i style={{ width: `${moneyPct}%` }} />
            </span>
            <span>{moneyPct}% money</span>
            <span>{100 - moneyPct}% in-kind</span>
          </div>
        )}
      </div>

      <ul className="mh-rows">
        {ledger.map((r) => (
          <li key={r.key}>
            <span className="mh-sep" data-rule aria-hidden="true" />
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
      <span className="mh-sep" data-rule aria-hidden="true" />

      <div className="mh-act">
        <Link to={donateUrl} className="mh-cta">
          <Plus className="mh-plus" aria-hidden="true" />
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
        <div className="h-3 w-24 rounded-full bg-foreground/[0.05]" />
      </div>
      <div className="mh-rule" />
      <div className="mh-ctl">
        <div className="h-11 w-[13.5rem] rounded-full bg-foreground/[0.06]" />
        <div className="h-11 w-11 rounded-full bg-foreground/[0.05]" />
      </div>
      <div className="mh-lead">
        <div className="h-[6.5rem] w-[68%] rounded-2xl bg-foreground/[0.08]" />
        <div className="mt-3 flex h-5 items-center">
          <div className="h-3.5 w-44 rounded-full bg-foreground/[0.05]" />
        </div>
        <div className="mt-4 h-[52px] w-full rounded-xl bg-foreground/[0.045]" />
        <div className="mt-4 h-3 w-40 rounded-full bg-foreground/[0.05]" />
      </div>
      <ul className="mh-rows">
        {[0, 1, 2].map((i) => (
          <li key={i}>
            <span className="mh-sep" />
            <div className="mh-row">
              <div className="ml-auto h-8 w-10 rounded-lg bg-foreground/[0.08]" />
              <div className="space-y-2">
                <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
                <div className="h-3 w-28 rounded-full bg-foreground/[0.05]" />
              </div>
              <div className="h-4 w-4 rounded bg-foreground/[0.05]" />
            </div>
          </li>
        ))}
      </ul>
      <span className="mh-sep" />
      <div className="mh-act">
        <div className="h-14 w-full rounded-2xl bg-foreground/[0.08]" />
      </div>
    </section>
  );
}

export const MOBILE_HERO_CSS = `
/* ═══ MobileHero v2 (below lg only). Reads the .ops tokens from OPS_CSS. ═══ */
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

/* arrival words: GSAP sets the start state; the resting state is plain text */
.mh-w{ display:inline-block; overflow:hidden; vertical-align:top; padding-bottom:.12em; margin-bottom:-.12em; }
.mh-wi{ display:inline-block; }

/* masthead */
.mh-mast{ display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
.mh-greet{ margin:0; font:500 15px/1.3 var(--sans); color:var(--ink); }
.mh-meta{ display:flex; flex-direction:column; align-items:flex-end; gap:.125rem; }
.mh-date,.mh-synced{ margin:0; font:400 12.5px/1.3 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums; white-space:nowrap; }
.mh-rule{
  height:6px; margin-top:.875rem; border-top:1px solid var(--ink);
  background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 3px/12px 1px repeat-x;
}

/* controls */
.mh-ctl{ display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-top:.875rem; }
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
.mh-seg-on .mh-seg-btn{ display:flex; align-items:center; justify-content:center; color:#fff; }
.mh-sync{
  display:grid; place-items:center; width:44px; height:44px; margin-right:-.5rem;
  border:0; border-radius:999px; background:none; color:var(--ink-2); cursor:pointer;
  -webkit-tap-highlight-color:transparent;
  transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out), color 200ms var(--mh-out);
}
.mh-sync svg{ width:16px; height:16px; }
.mh-sync:active:not(:disabled){ transform:scale(.94); background:hsl(var(--foreground) / .06); }
.mh-sync:disabled{ cursor:default; }
.mh-sync[data-busy] svg{ animation:mh-spin .8s linear infinite; }

/* lead: the one figure, its sentence, the trend, the split */
.mh-lead{
  flex:1 1 auto; display:flex; flex-direction:column; justify-content:center;
  min-height:12.5rem; padding:1rem 0 .25rem; container-type:inline-size;
}
.mh-fig-link{
  display:block; width:fit-content; max-width:100%; border-radius:14px;
  -webkit-tap-highlight-color:transparent; transition:transform 160ms var(--mh-out);
}
.mh-fig-link:active{ transform:scale(.985); }
.mh-fig{
  color:var(--mh-money); font-family:var(--serif); font-weight:300; line-height:1;
  letter-spacing:-.045em; white-space:nowrap;
  font-size:clamp(3rem, calc(100cqi / (var(--n,5) * .52)), 6.25rem);
}

/* rolling digits: CSS transitions, so a scrub retargets mid-roll */
.mh-n{ display:inline-flex; align-items:flex-start; line-height:1; font-feature-settings:"lnum","tnum"; font-variant-numeric:lining-nums tabular-nums; }
.mh-n-vis{ display:inline-flex; align-items:flex-start; }
.mh-roll{ display:block; height:1em; overflow:hidden; }
.mh-strip{ display:block; transition:transform 520ms var(--mh-out) calc(var(--o,0) * 35ms); }
.ops-mh[data-scrub] .mh-strip{ transition-duration:240ms; transition-delay:0ms; }
.mh-strip > i{ display:block; height:1em; font-style:normal; line-height:1; }
.mh-glyph{ display:block; height:1em; line-height:1; }
/* letter-spacing computes to an absolute length on .mh-fig and is inherited as that length (about -4.5px
   at 100px), so the 12px unit has to set its own or its letters overlap */
.mh-cur{
  align-self:flex-start; margin:.22em .3em 0 0; letter-spacing:.04em;
  font:500 max(12px,.14em)/1 var(--sans); color:var(--ink-2);
}
.mh-cur-tail{ margin:.22em 0 0 .3em; }

.mh-caption{
  display:flex; flex-wrap:wrap; align-items:baseline; gap:.25rem .875rem; min-height:1.4em; margin:.75rem 0 0;
  font:400 14px/1.4 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
}
.mh-tag{ font-weight:600; color:var(--ink); }
.mh-delta{ display:inline-flex; align-items:center; gap:.25rem; font-weight:600; color:var(--ink); }
.mh-delta svg{ width:14px; height:14px; }
.mh-delta[data-dir="up"]{ color:var(--mh-money); }
.mh-delta[data-dir="down"]{ color:var(--rubric); }
.mh-delta[data-dir="down"] svg{ transform:rotate(90deg); }

.mh-spark{
  position:relative; height:52px; margin-top:1rem; border-radius:6px; cursor:crosshair;
  touch-action:pan-y; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none;
  -webkit-tap-highlight-color:transparent;
}
.mh-spark:focus-visible{ outline-offset:4px; }
.mh-spark svg{ display:block; width:100%; height:100%; overflow:visible; }
/* fallback when there are fewer than two points to plot: a quiet flat line on the baseline */
.mh-spark-empty{
  cursor:default; opacity:.5;
  background:linear-gradient(var(--ink-3),var(--ink-3)) 6px calc(100% - 6px) / calc(100% - 12px) 1.75px no-repeat;
}
.mh-spark-base{ stroke:var(--seam); stroke-width:1; stroke-dasharray:2 6; stroke-linecap:round; }
.mh-spark-line{ fill:none; stroke:var(--mh-money); stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round; }
.mh-spark-hair{ stroke:var(--ink-3); stroke-width:1; opacity:0; transition:opacity 150ms var(--mh-out); }
.mh-spark[data-active] .mh-spark-hair{ opacity:.6; }
.mh-spark-dot{ fill:var(--mh-money); stroke:hsl(var(--background)); stroke-width:2; transition:opacity 220ms var(--mh-out); }
.mh-spark[data-draw] .mh-spark-dot,
.mh-spark[data-morph] .mh-spark-dot,
.mh-spark[data-morph] .mh-spark-hair{ opacity:0; }
/* empty state: the same plot at zero, drawn quiet */
.mh-spark[data-muted] .mh-spark-line{ stroke:var(--ink-3); opacity:.5; }
.mh-spark[data-muted] .mh-spark-dot{ fill:var(--ink-3); }

.mh-split{
  display:flex; flex-wrap:wrap; align-items:center; gap:.25rem 1rem; margin-top:1rem;
  font:500 12.5px/1 var(--sans); color:var(--ink-2); font-variant-numeric:tabular-nums;
}
.mh-split-bar{ display:block; flex:0 1 8rem; height:3px; border-radius:3px; overflow:hidden; background:var(--ochre); }
.mh-split-bar i{ display:block; height:100%; background:var(--mh-money); transition:width 600ms var(--mh-out); }

/* ledger */
.mh-rows{ list-style:none; margin:0; padding:0; }
.mh-sep{ display:block; height:1px; background:var(--mh-dash); }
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
  animation:mh-gem 2.4s var(--mh-out) 1.2s 2 backwards;
}
.mh-gem{ position:relative; flex:none; width:7px; height:7px; transform:rotate(45deg); }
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
.mh-track{ stroke:hsl(var(--foreground) / .14); }
.mh-arc{ stroke:var(--mh-donor); }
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
.mh-plus{ width:16px; height:16px; transition:transform 260ms var(--mh-out); }
.mh-cta:active .mh-plus{ transform:rotate(90deg); }

@keyframes mh-spin{ to{ transform:rotate(360deg); } }
@keyframes mh-gem{ 0%{ opacity:0; transform:scale(1); } 20%{ opacity:.7; } 100%{ opacity:0; transform:scale(3); } }

/* hover only where a precise pointer exists */
@media (hover:hover) and (pointer:fine){
  .mh-seg-btn:hover{ color:var(--ink); }
  .mh-sync:hover{ color:var(--ink); background:hsl(var(--foreground) / .05); }
  .mh-row:hover{ background:hsl(var(--foreground) / .035); }
  .mh-row[data-tone="urgent"]:hover{ background:color-mix(in srgb,var(--mh-urgent) 10%,transparent); }
  .mh-row:hover .mh-go{ transform:translate(2px,-2px); color:var(--ink); }
  .ops-mh a.mh-cta:hover{ background:#065f46; }
}

/* short phones: keep the action near the fold */
@media (max-height:700px){
  .mh-lead{ min-height:0; padding:.75rem 0 0; }
  .mh-row{ min-height:3.5rem; padding-block:.5rem; }
}

/* a revisit within the window: no urgent pulse replay */
.mh-still .mh-row[data-tone="urgent"] .mh-gem::after{ animation:none; }

@media (prefers-reduced-motion:reduce){
  .ops-mh *, .ops-mh *::after{ animation:none !important; transition-duration:.01ms !important; transition-delay:0ms !important; }
  .mh-sync[data-busy]{ opacity:.45; }
}
`;