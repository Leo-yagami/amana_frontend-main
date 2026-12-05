// import {
//   useMemo,
//   useRef,
//   useLayoutEffect,
//   useState,
//   useCallback,
//   useEffect,
//   type ReactNode,
// } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import gsap from "gsap";
// import { toast } from "sonner";
// import { Plus, CheckCircle2 } from "lucide-react";
// import {  Check } from "lucide-react";
// import ExpandingViewAll from "@/components/ExpandingViewAll";
// import { dashboardApi, donorApi, eventApi } from "@/services/api.service";
// import { useAuth } from "@/contexts/AuthContext";
// import { useHaptics } from "@/hooks/use-haptics";
// import { cn } from "@/lib/utils";
// // import {
// //   deriveThankyState,
// //   normaliseDonorId,
// //   persistThankedIds,
// //   restoreThankedIds,
// //   type ThankyState,
// // } from "@/lib/donorThankState";
// import {
//   deriveThankyState,
//   normaliseDonorId,
//   persistThankedIds,
//   restoreThankedIds,
//   type ThankedMap,
//   type ThankyState,
// } from "@/lib/donorThankState";
// import type { DashboardTrendPoint, UrgentFamily, TopDonor } from "@/types/api";
// import {
//   formatBr,
//   formatEtb,
//   formatEtbCompact,
//   prefersReducedMotion,
//   timeAgo,
// } from "@/components/dashboard/DashKit";


// const staleConfig = {
//   staleTime: 5 * 60 * 1000,
//   gcTime: 30 * 60 * 1000,
//   refetchOnWindowFocus: false,
//   refetchOnMount: false,
//   refetchInterval: 5 * 60 * 1000,
// };

// const ANIM_CACHE_KEY = "dash5_anim_time";
// const ANIM_CACHE_DURATION = 5 * 60 * 1000;

// type Timeframe = "week" | "month";
// type FilterKey = "all" | "donations" | "families" | "donors";
// type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

// const FILTERS: FilterKey[] = ["all", "donations", "families", "donors"];

// /* ────────────────────────────────────────────────────────────────────────
//    Styles. Scoped under .ops so nothing leaks. Modals from ExpandingViewAll
//    are portaled, so their content is wrapped in <div className="ops"> to
//    pick up the same tokens.
//    ──────────────────────────────────────────────────────────────────────── */
// const OPS_CSS = `
// @import url("https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..600&family=Hanken+Grotesk:wght@300..700&family=Noto+Serif+Ethiopic:wght@300..600&family=Noto+Sans+Ethiopic:wght@300..700&display=swap");

// .ops{
//   --serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
//   --sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
//   --ink:hsl(var(--foreground));
//   --ink-2:hsl(var(--foreground) / .78);
//   --ink-3:hsl(var(--foreground) / .64);
//   --seam:hsl(var(--foreground) / .22);
//   --money:hsl(var(--primary));
//   --ochre:hsl(36 64% 46%);
//   --ochre-ink:hsl(34 72% 31%);
//   --rubric:hsl(4 62% 42%);
//   --ease:cubic-bezier(.16,1,.3,1);
//   position:relative;
//   isolation:isolate;
//   font-family:var(--sans);
//   color:var(--ink);
// }
// .dark .ops{
//   --ochre:hsl(38 62% 58%);
//   --ochre-ink:hsl(38 66% 68%);
//   --rubric:hsl(6 72% 66%);
// }

// /* paper grain: static, behind content, never animated */
// .ops::before{
//   content:"";
//   position:absolute;
//   inset:0;
//   z-index:-1;
//   pointer-events:none;
//   opacity:.08;
//   background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
// }
// .dark .ops::before{ filter:invert(1); opacity:.05; }
// // .ops-page::before{ left:-100vw; right:-100vw; }
// .ops-page::before{ left:-100vw; right:-100vw; }

// /* first screen: below lg, the top line and the summary together fill the viewport (shell header 3.5rem
//    + page top padding 1.5rem), so the next section starts at the fold. The summary takes the leftover
//    height and centres its content in it. */
// .ops-first{ display:flex; flex-direction:column; min-height:calc(100vh - 5rem); min-height:calc(100svh - 5rem); }
// .ops-first > section{ flex:1 1 auto; }
// @media (min-width:1024px){ .ops-first{ min-height:0; } }

// .ops :focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:3px; border-radius:3px; }
// .ops a:not(.ops-fig){ color:inherit; }
// .ops a{ text-decoration:none; }

// /* type */
// .ops-greet{ font:500 15px/1.3 var(--sans); }
// .ops-dim{ color:var(--ink-2); font-size:13px; line-height:1.4; }
// .ops-sub{ font-size:12.5px; line-height:1.45; color:var(--ink-3); }
// .ops-num{ font-variant-numeric:tabular-nums lining-nums; }

// .ops-hero{
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:clamp(2.1rem,1.1rem + 4.2vw,4.75rem);
//   line-height:1.05;
//   letter-spacing:-.025em;
//   margin:0;
// }
// .ops-w{ display:inline-block; vertical-align:top; padding-bottom:.18em; margin-bottom:-.18em; }
// .ops-wi{ display:inline-block; }

// .ops-fig{
//   white-space:nowrap;
//   text-decoration:underline;
//   text-decoration-thickness:1px;
//   text-underline-offset:.14em;
//   text-decoration-color:currentColor;
//   transition:text-decoration-color .3s var(--ease), text-decoration-thickness .3s var(--ease);
// }
// .ops-fig:hover{ text-decoration-thickness:2px; }
// .ops .ops-fig-rubric{ text-decoration-color:var(--rubric); text-decoration-thickness:2px; }

// .ops-h2{
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:clamp(1.7rem,1.25rem + 1.4vw,2.5rem);
//   line-height:1.1;
//   letter-spacing:-.02em;
//   margin:0;
// }
// .ops-figure{
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:clamp(2.5rem,1.5rem + 3.2vw,4.25rem);
//   line-height:1;
//   letter-spacing:-.03em;
//   font-feature-settings:"lnum","tnum";
//   margin:0;
// }
// .ops-name{
//   display:block;
//   font-family:var(--serif);
//   font-weight:400;
//   font-size:1.1875rem;
//   line-height:1.25;
//   letter-spacing:-.01em;
//   margin:0;
//   white-space:nowrap;
//   overflow:hidden;
//   text-overflow:ellipsis;
// }
// .ops-amt{ font:500 15px/1.2 var(--sans); font-variant-numeric:tabular-nums lining-nums; margin:0; }
// .ops-note{ font-size:13px; line-height:1.5; color:var(--ink-2); margin:.25rem 0 0; }
// .ops-empty{ font-family:var(--serif); font-weight:300; font-size:1.25rem; line-height:1.4; color:var(--ink-2); max-width:44ch; margin:0; }

// /* controls */
// .ops-btn{
//   display:inline-flex; align-items:center; justify-content:center; gap:.5rem;
//   min-height:46px; padding:0 1.6rem;
//   background:#0D9488; color:#ffffff !important;
//   font:600 14px/1 var(--sans);
//   border:1px solid rgba(13,148,136,0.3); cursor:pointer;
//   border-radius:14px;
//   box-shadow:0 4px 14px 0 rgba(13,148,136,0.25);
//   transition:all .25s var(--ease);
//   text-decoration:none !important;
// }
// .ops-btn:hover{
//   background:#0f766e;
//   color:#ffffff !important;
//   transform:translateY(-1px);
//   box-shadow:0 6px 20px 0 rgba(13,148,136,0.35);
// }
// .ops-btn:active{ transform:scale(.98); }

// .ops-text{
//   display:inline-flex; align-items:center;
//   min-height:44px; padding:0 .25rem;
//   background:none; border:0; cursor:pointer;
//   font:500 13px/1 var(--sans);
//   color:var(--ink-2);
//   text-underline-offset:.45em;
//   transition:color .25s;
// }
// .ops-text:hover:not(:disabled){ color:var(--ink); }
// .ops-text:disabled{ cursor:default; opacity:.6; }
// .ops-text[aria-pressed="true"]{ color:var(--ink); text-decoration:underline; text-decoration-thickness:1px; }

// .ops-more{
//   display:inline-flex; align-items:center; min-height:44px;
//   font:500 14px/1 var(--sans);
//   text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.35em;
//   text-decoration-color:hsl(var(--foreground) / .4);
//   transition:text-decoration-color .3s;
// }
// .ops-more:hover{ text-decoration-color:var(--ink); }

// /* lists: stitched dividers instead of boxes */
// .ops-list{ list-style:none; margin:0; padding:0; }
// .ops-list > li + li{
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
// }
// .ops-row{ position:relative; isolation:isolate; display:flex; align-items:flex-start; gap:1rem; padding:1.25rem 0; }
// .ops-stretch::after{ content:""; position:absolute; inset:0; pointer-events:none; z-index:0; }
// .ops-stretch:focus-visible{ outline:none; }
// .ops-stretch:focus-visible::after{ outline:2px solid hsl(var(--primary)); outline-offset:2px; border-radius:10px; pointer-events:none; }
// .ops-row:hover .ops-name{ text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.2em; }
// .ops-above{ position:relative; z-index:2; pointer-events:all; }

// .ops-rank{
//   width:2rem; flex:none;
//   font-family:var(--serif); font-weight:300; font-size:1.75rem; line-height:1;
//   color:var(--ink-3); font-feature-settings:"lnum";
// }
// .ops-rank[data-lead]{ color:var(--ink); }
// // /* Responsive thank‑you button */
// // .ops-btn-thank{
// //   display:inline-flex; align-items:center; gap:.375rem;
// //   min-height:32px;
// //   font-size:12.5px; font-family:var(--sans); font-weight:500;
// //   line-height:1; white-space:nowrap;
// //   border-radius:999px; border:1px solid transparent;
// //   padding:.25rem .625rem;
// //   background:transparent; cursor:pointer;
// //   transition:
// //     color 180ms cubic-bezier(0.23,1,0.32,1),
// //     background 180ms cubic-bezier(0.23,1,0.32,1),
// //     border-color 180ms cubic-bezier(0.23,1,0.32,1),
// //     transform 160ms cubic-bezier(0.23,1,0.32,1),
// //     opacity 200ms cubic-bezier(0.23,1,0.32,1);
// // }
// // .ops-btn-thank[data-state="idle"]{ color:var(--ink-3); padding:.25rem 0; border-color:transparent; }
// // @media (hover:hover){
// //   .ops-btn-thank[data-state="idle"]{ opacity:0; }
// //   .ops-row:hover .ops-btn-thank[data-state="idle"],
// //   .ops-btn-thank[data-state="idle"]:focus-visible{ opacity:1; }
// // }
// // .ops-btn-thank[data-state="idle"]:hover:not(:disabled){ color:#10b981; }
// // .ops-btn-thank[data-state="idle"]:active:not(:disabled){ transform:scale(0.97); }
// // .ops-btn-thank[data-state="sending"]{ color:var(--ink-3); cursor:default; opacity:1; }
// // .ops-btn-thank[data-state="sent"]{
// //   color:#059669; background:rgba(16,185,129,.08);
// //   border-color:rgba(16,185,129,.22); cursor:default; opacity:1;
// //   animation:ops-sent-in 220ms cubic-bezier(0.23,1,0.32,1) both;
// // }
// // .dark .ops-btn-thank[data-state="sent"]{
// //   color:#34d399; background:rgba(52,211,153,.1); border-color:rgba(52,211,153,.25);
// // }
// // @keyframes ops-sent-in{
// //   from{ transform:scale(0.9); opacity:0; }
// //   to{ transform:scale(1); opacity:1; }
// // }
// // @media (prefers-reduced-motion:reduce){
// //   .ops-btn-thank[data-state="sent"]{ animation:none; }
// // }

// /* thank-you: plain text, like the rest of the page */
// .ops-btn-thank{
//   display:inline-flex; align-items:center; gap:.35rem;
//   min-height:32px; padding:0;
//   font:500 12.5px/1 var(--sans);
//   white-space:nowrap;
//   background:none; border:0; cursor:pointer;
//   color:var(--ink-3);
//   text-underline-offset:.35em;
//   transition:
//     color 180ms cubic-bezier(0.23,1,0.32,1),
//     opacity 200ms cubic-bezier(0.23,1,0.32,1);
// }
// /* idle + sent stay out of sight until the row is hovered (touch: always visible) */
// @media (hover:hover){
//   .ops-btn-thank[data-state="idle"],
//   .ops-btn-thank[data-state="sent"]{ opacity:0; }
//   .ops-row:hover .ops-btn-thank[data-state="idle"],
//   .ops-row:hover .ops-btn-thank[data-state="sent"],
//   .ops-btn-thank[data-state="idle"]:focus-visible{ opacity:1; }
// }
// .ops-btn-thank[data-state="idle"]:hover:not(:disabled){
//   color:var(--ink);
//   text-decoration:underline; text-decoration-thickness:1px;
// }
// .ops-btn-thank[data-state="sending"],
// .ops-btn-thank[data-state="sent"]{ cursor:default; }
// .ops-btn-thank[data-state="sending"]{ opacity:1; }
// .ops-btn-thank[data-state="sent"] svg{ color:#059669; }
// .dark .ops-btn-thank[data-state="sent"] svg{ color:#34d399; }
// .ops-btn-thank[data-state="sent"]{ animation:ops-sent-in 200ms cubic-bezier(0.23,1,0.32,1); }
// @keyframes ops-sent-in{
//   from{ opacity:0; }
// }

// .ops-line{ display:block; height:2px; border-radius:2px; background:var(--seam); overflow:hidden; }
// .ops-line > i{ display:block; height:100%; border-radius:2px; background:var(--ink-2); transition:width 1.2s var(--ease); }
// .ops-line[data-tone="money"] > i{ background:var(--money); }
// .ops-line[data-tone="gold"] > i{ background:var(--ochre); }
// .ops-donor .ops-line{ max-width:11rem; margin-top:.6rem; }

// .ops-flag{ flex:none; width:2px; align-self:stretch; border-radius:2px; background:var(--ochre); }
// .ops-flag[data-critical]{ background:var(--rubric); }
// .ops-level{ font-size:12px; font-weight:500; color:var(--ochre-ink); flex:none; }
// .ops-level[data-critical]{ color:var(--rubric); }

// .ops-camp{ flex-direction:column; align-items:stretch; gap:.8rem; }

// /* giving chart */
// .ops-plot{ position:relative; height:13.75rem; }
// .ops-plot::after{
//   content:""; position:absolute; left:0; right:0; bottom:0; height:1px;
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
// }
// .ops-cols{ display:flex; justify-content:space-between; gap:.5rem; }
// .ops-plot .ops-cols{ height:100%; align-items:flex-end; }
// .ops-cell{ flex:1 1 0; max-width:3.25rem; display:flex; justify-content:center; }
// .ops-plot .ops-cell{ height:100%; }
// .ops-colbtn{
//   width:100%; height:100%; display:flex; align-items:flex-end;
//   background:none; border:0; padding:0; cursor:pointer;
//   transition:opacity .4s var(--ease);
// }
// .ops-plot[data-active] .ops-colbtn{ opacity:.3 !important; }
// .ops-plot[data-active] .ops-colbtn[data-on]{ opacity:1 !important; }
// .ops-col-fill{
//   width:100%; display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden;
//   border-radius:999px 999px 3px 3px;
//   transition:height 1.1s var(--ease);
// }
// .ops-seg{ width:100%; transition:height 1.1s var(--ease); }
// .ops-labs{ margin-top:.75rem; }
// .ops-lab{ width:100%; text-align:center; font-size:11.5px; color:var(--ink-3); transition:color .3s; }
// .ops-lab[data-on]{ color:var(--ink); }
// .ops-split{ display:flex; gap:3px; height:3px; }
// .ops-split > i{ display:block; height:100%; border-radius:3px; min-width:3px; }
// .ops-dot{ display:inline-block; width:7px; height:7px; border-radius:50%; margin-right:.45rem; }
// .ops-touch{ display:none; }
// @media (hover:none){ .ops-touch{ display:block; } }

// /* retention ring */
// .ops-ring{ position:relative; margin:0 auto; width:clamp(11rem,26vw,19rem); color:var(--ink); }
// .ops-ring-svg{ display:block; width:100%; height:auto; overflow:visible; opacity:.9; }
// .ops-ring-cap{ position:absolute; inset:0; display:grid; place-content:center; text-align:center; gap:.3rem; }
// .ops-ring-num{
//   font-family:var(--serif); font-weight:300;
//   font-size:clamp(2.25rem,1.6rem + 2vw,3.5rem); line-height:1; letter-spacing:-.03em;
//   font-feature-settings:"lnum";
// }

// /* activity */
// .ops-feed{ list-style:none; margin:0; padding:0; }
// .ops-feed li{ display:grid; grid-template-columns:4.5rem 1fr; gap:1rem; padding:.9rem 0; }
// .ops-feed p{ margin:0; font-size:14px; line-height:1.5; }

// @media (prefers-reduced-motion: reduce){
//   .ops *, .ops *::after{ transition-duration:.01ms !important; animation:none !important; }
// }
// `;

// const OpsStyle = () => <style>{OPS_CSS}</style>;

// /* ────────────────────────────────────────────────────────────────────────
//    Small helpers and primitives
//    ──────────────────────────────────────────────────────────────────────── */
// const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

// const greeting = () => {
//   const h = new Date().getHours();
//   return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
// };

// const stamp = (ts?: string | number | Date) => {
//   if (!ts) return "Just now";
//   const d = new Date(ts);
//   if (Number.isNaN(d.getTime())) return "Just now";
//   return d.toDateString() === new Date().toDateString()
//     ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
//     : d.toLocaleDateString([], { month: "short", day: "numeric" });
// };

// /** Staggerable words with an unsplit accessible name. */
// function Words({ text }: { text: string }) {
//   const words = text.split(" ");
//   return (
//     <>
//       <span className="sr-only">{text}</span>
//       <span aria-hidden="true">
//         {words.map((w, i) => (
//           <span key={i}>
//             <span className="ops-w">
//               <span className="ops-wi">{w}</span>
//             </span>
//             {i < words.length - 1 ? " " : ""}
//           </span>
//         ))}
//       </span>
//     </>
//   );
// }

// /** A figure inside the hero sentence. Stays a real, unsplit link. */
// function Fig({
//   to,
//   children,
//   variant,
//   rubric,
// }: {
//   to: string;
//   children: ReactNode;
//   variant?: "violet" | "sky" | "emerald" | "rose";
//   rubric?: boolean;
// }) {
//   const variantClasses: Record<string, string> = {
//     violet:
//       "text-violet-600 dark:text-violet-400 decoration-violet-400/50 hover:text-violet-500 dark:hover:text-violet-300 hover:decoration-violet-500",
//     sky: "text-sky-600 dark:text-sky-400 decoration-sky-400/50 hover:text-sky-500 dark:hover:text-sky-300 hover:decoration-sky-500",
//     emerald:
//       "text-emerald-600 dark:text-emerald-400 decoration-emerald-400/50 hover:text-emerald-500 dark:hover:text-emerald-300 hover:decoration-emerald-500",
//     rose: "text-rose-600 dark:text-rose-400 decoration-rose-400/60 hover:text-rose-500 dark:hover:text-rose-300 hover:decoration-rose-500",
//   };

//   return (
//     <span className="ops-w">
//       <Link
//         to={to}
//         className={cn(
//           "ops-wi ops-fig",
//           variant ? variantClasses[variant] : rubric ? "ops-fig-rubric" : undefined
//         )}
//       >
//         {children}
//       </Link>
//     </span>
//   );
// }

// function Head({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
//   return (
//     <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
//       <h2 id={id} className="ops-h2">
//         <Words text={title} />
//       </h2>
//       {aside}
//     </header>
//   );
// }

// function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
//   return (
//     <div>
//       <p className="ops-empty">{children}</p>
//       {action && <div className="mt-3">{action}</div>}
//     </div>
//   );
// }

// /** Donor retention as an open ring. The gap is the share who did not return. */
// function Retention({ value }: { value: number }) {
//   const pct = Math.max(0, Math.min(100, Math.round(value)));
//   const r = 84;
//   const circ = 2 * Math.PI * r;
//   const len = circ * (pct / 100);
//   const gap = 360 - 360 * (pct / 100);
//   const rotate = -48 + gap / 2; // keeps the opening toward the upper right
//   return (
//     <figure className="ops-ring">
//       <svg viewBox="0 0 200 200" className="ops-ring-svg" aria-hidden="true">
//         <defs>
//           <linearGradient id="retentionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//             <stop offset="0%" stopColor="#8b5cf6" />
//             <stop offset="100%" stopColor="#10b981" />
//           </linearGradient>
//         </defs>
//         <circle
//           cx="100"
//           cy="100"
//           r={r}
//           fill="none"
//           stroke="hsl(var(--foreground) / 0.08)"
//           strokeWidth="6"
//         />
//         {len > 0 && (
//           <g transform={`rotate(${rotate} 100 100)`}>
//             <circle
//               className="ops-arc"
//               data-len={len}
//               cx="100"
//               cy="100"
//               r={r}
//               fill="none"
//               stroke="url(#retentionGrad)"
//               strokeWidth="6"
//               strokeLinecap="round"
//               strokeDasharray={`${len} ${circ}`}
//             />
//           </g>
//         )}
//       </svg>
//       <figcaption className="ops-ring-cap">
//         <span className="ops-ring-num text-emerald-600 dark:text-emerald-400">{pct}%</span>
//         <span className="ops-sub">Donor retention</span>
//       </figcaption>
//     </figure>
//   );
// }

// /** Compact retention badge for mobile viewports, docked beside the primary CTA */
// function RetentionBadge({ value }: { value: number }) {
//   const pct = Math.max(0, Math.min(100, Math.round(value)));
//   const r = 14;
//   const circ = 2 * Math.PI * r;
//   const len = circ * (pct / 100);

//   return (
//     <div
//       className="inline-flex items-center gap-2.5 rounded-full border border-foreground/[0.12] bg-foreground/[0.04] px-3.5 py-1.5 shadow-xs backdrop-blur-xs transition-colors hover:border-foreground/20"
//       title={`${pct}% of donors returned in this period`}
//       role="status"
//       aria-label={`Donor retention: ${pct}%`}
//     >
//       <div className="relative h-7 w-7 shrink-0 flex items-center justify-center">
//         <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90 overflow-visible" aria-hidden="true">
//           <defs>
//             <linearGradient id="retentionBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//               <stop offset="0%" stopColor="#8b5cf6" />
//               <stop offset="100%" stopColor="#10b981" />
//             </linearGradient>
//           </defs>
//           <circle
//             cx="18"
//             cy="18"
//             r={r}
//             fill="none"
//             stroke="hsl(var(--foreground) / 0.1)"
//             strokeWidth="3"
//           />
//           {len > 0 && (
//             <circle
//               cx="18"
//               cy="18"
//               r={r}
//               fill="none"
//               stroke="url(#retentionBadgeGrad)"
//               strokeWidth="3"
//               strokeLinecap="round"
//               strokeDasharray={`${len} ${circ}`}
//             />
//           )}
//         </svg>
//       </div>
//       <div className="flex items-baseline gap-1.5">
//         <span className="font-serif text-base font-normal leading-none tracking-tight text-emerald-600 dark:text-emerald-400">
//           {pct}%
//         </span>
//         <span className="text-[11.5px] font-medium leading-none text-foreground/60">
//           Donor retention
//         </span>
//       </div>
//     </div>
//   );
// }

// function OpsSkeleton() {
//   return (
//     <div
//       // className="ops mx-auto w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
//       className="ops ops-page mx-auto min-h-full w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
//       role="status"
//       aria-busy="true"
//     >
//       <span className="sr-only">Loading dashboard</span>
//       {/* <div className="motion-safe:animate-pulse" aria-hidden="true"> */}
//       <div className="motion-safe:animate-pulse" aria-hidden="true">
//         <div className="ops-first">
//         {/* ── Top line ── */}
//         {/* ── Top line ── */}
//         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-foreground/[0.08]">
//           <div className="space-y-1.5">
//             <div className="h-4 w-44 rounded-full bg-foreground/[0.08]" />
//             <div className="h-3 w-32 rounded-full bg-foreground/[0.05]" />
//           </div>
//           <div className="flex flex-wrap items-center gap-3">
//             <div className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] p-1 gap-1">
//               <div className="h-6 w-20 rounded-full bg-foreground/[0.08]" />
//               <div className="h-6 w-20 rounded-full bg-foreground/[0.04]" />
//             </div>
//             <div className="h-4 w-px bg-foreground/15 hidden sm:block" />
//             <div className="h-3 w-24 rounded-full bg-foreground/[0.05] hidden sm:block" />
//             <div className="h-4 w-10 rounded-full bg-foreground/[0.06]" />
//           </div>
//         </div>

//         {/* ── Hero: the state of things, as one sentence ── */}
//         <section
//           aria-label="Summary skeleton"
//           className="grid items-center gap-14 pb-24 pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-36 lg:pt-24"
//         >
//           <div className="lg:col-span-8 space-y-4">
//             <div className="h-10 sm:h-12 w-[86%] rounded-full bg-foreground/[0.08]" />
//             <div className="h-10 sm:h-12 w-[72%] rounded-full bg-foreground/[0.08]" />
//             <div className="h-10 sm:h-12 w-[54%] rounded-full bg-foreground/[0.08]" />
//             <div className="pt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
//               <div className="h-11 w-44 rounded-[14px] bg-foreground/[0.08]" />
//               <div className="lg:hidden h-11 w-36 rounded-full bg-foreground/[0.05] border border-foreground/[0.08]" />
//             </div>
//           </div>
//           <div className="hidden lg:flex lg:col-span-4 lg:translate-y-6 lg:justify-self-end justify-center">
//             <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-[10px] border-foreground/[0.06] flex items-center justify-center">
//               <div className="space-y-2 text-center flex flex-col items-center">
//                 <div className="h-8 w-16 rounded-full bg-foreground/[0.08]" />
//                 <div className="h-3 w-24 rounded-full bg-foreground/[0.05]" />
//               </div>
//             </div>
//           </div>
//         {/* </section> */}

//         {/* ── Body: unboxed, deliberately off-grid ── */}
//         {/* <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36"> */}
//           {/* Giving chart section: lg:col-span-7 */}
//         </section>
//         </div>

//         {/* ── Body: unboxed, deliberately off-grid ── */}
//         <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
//           {/* Giving chart section: lg:col-span-7 */}
//           <section className="lg:col-span-7">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-44 rounded-full bg-foreground/[0.08]" />
//               <div className="flex gap-3">
//                 <div className="h-3.5 w-12 rounded-full bg-foreground/[0.06]" />
//                 <div className="h-3.5 w-12 rounded-full bg-foreground/[0.04]" />
//               </div>
//             </div>
//             <div className="mb-10 min-h-[5.5rem] pt-6 space-y-3">
//               <div className="h-10 sm:h-12 w-52 rounded-full bg-foreground/[0.09]" />
//               <div className="h-3.5 w-36 rounded-full bg-foreground/[0.05]" />
//             </div>

//             <div className="ops-plot">
//               <div className="ops-cols h-full items-end">
//                 {[45, 72, 35, 90, 58, 82, 50].map((pct, i) => (
//                   <div key={i} className="ops-cell h-full flex items-end">
//                     <div
//                       className="w-full rounded-t-full bg-foreground/[0.07]"
//                       style={{ height: `${pct}%`, minHeight: "1rem" }}
//                     />
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="ops-cols ops-labs mt-3">
//               {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((_, i) => (
//                 <div key={i} className="ops-cell justify-center">
//                   <div className="h-2.5 w-6 rounded-full bg-foreground/[0.05]" />
//                 </div>
//               ))}
//             </div>
//           </section>

//           {/* Urgent families: lg:col-span-4 lg:col-start-9 lg:mt-28 */}
//           <section className="lg:col-span-4 lg:col-start-9 lg:mt-28">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-48 rounded-full bg-foreground/[0.08]" />
//             </div>
//             <ul className="ops-list divide-y divide-foreground/[0.08]">
//               {[1, 2, 3, 4].map((i) => (
//                 <li key={i} className="flex items-start gap-4 py-5">
//                   <div className="w-0.5 h-12 rounded-full bg-foreground/[0.12] shrink-0" />
//                   <div className="flex-1 min-w-0 space-y-2">
//                     <div className="h-4 w-3/4 rounded-full bg-foreground/[0.08]" />
//                     <div className="h-3 w-1/2 rounded-full bg-foreground/[0.05]" />
//                   </div>
//                   <div className="h-5 w-16 rounded-full bg-foreground/[0.06] shrink-0" />
//                 </li>
//               ))}
//             </ul>
//             <div className="mt-6">
//               <div className="h-4 w-36 rounded-full bg-foreground/[0.07]" />
//             </div>
//           </section>

//           {/* Donors: lg:col-span-6 */}
//           <section className="lg:col-span-6">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-44 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3.5 w-24 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <ol className="ops-list">
//               {[1, 2, 3, 4, 5].map((rank) => (
//                 <li key={rank} className="flex items-center gap-4 py-4">
//                   <div className="h-6 w-5 rounded bg-foreground/[0.08] shrink-0" />
//                   <div className="flex-1 min-w-0 space-y-2">
//                     <div className="flex items-center justify-between">
//                       <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
//                       <div className="h-3.5 w-20 rounded-full bg-foreground/[0.08]" />
//                     </div>
//                     <div className="h-1.5 w-full rounded-full bg-foreground/[0.05] overflow-hidden">
//                       <div
//                         className="h-full rounded-full bg-foreground/[0.09]"
//                         style={{ width: `${100 - rank * 15}%` }}
//                       />
//                     </div>
//                   </div>
//                 </li>
//               ))}
//             </ol>
//             <div className="mt-6">
//               <div className="h-4 w-28 rounded-full bg-foreground/[0.07]" />
//             </div>
//           </section>

//           {/* Campaigns: lg:col-span-5 lg:col-start-8 lg:mt-20 */}
//           <section className="lg:col-span-5 lg:col-start-8 lg:mt-20">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-40 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3.5 w-20 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <ul className="ops-list">
//               {[1, 2, 3].map((i) => (
//                 <li key={i} className="py-5 space-y-3">
//                   <div className="flex items-baseline justify-between">
//                     <div className="h-4 w-44 rounded-full bg-foreground/[0.08]" />
//                     <div className="h-3.5 w-16 rounded-full bg-foreground/[0.06]" />
//                   </div>
//                   <div className="h-2 w-full rounded-full bg-foreground/[0.05] overflow-hidden">
//                     <div
//                       className="h-full rounded-full bg-foreground/[0.09]"
//                       style={{ width: `${40 + i * 20}%` }}
//                     />
//                   </div>
//                   <div className="h-3 w-28 rounded-full bg-foreground/[0.04]" />
//                 </li>
//               ))}
//             </ul>
//             <div className="mt-6">
//               <div className="h-4 w-32 rounded-full bg-foreground/[0.07]" />
//             </div>
//           </section>

//           {/* Activity: lg:col-span-8 lg:col-start-3 */}
//           <section className="lg:col-span-8 lg:col-start-3">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-36 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3.5 w-20 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <div className="-mt-2 mb-4 flex gap-3 pt-4">
//               {[1, 2, 3, 4].map((f) => (
//                 <div key={f} className="h-3.5 w-14 rounded-full bg-foreground/[0.06]" />
//               ))}
//             </div>
//             <ul className="ops-feed space-y-4 pt-2">
//               {[1, 2, 3, 4].map((i) => (
//                 <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3">
//                   <div className="h-3.5 w-12 rounded-full bg-foreground/[0.05]" />
//                   <div className="space-y-1.5">
//                     <div className="h-4 w-4/5 rounded-full bg-foreground/[0.08]" />
//                     <div className="h-3 w-1/3 rounded-full bg-foreground/[0.04]" />
//                   </div>
//                 </li>
//               ))}
//             </ul>
//           </section>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ────────────────────────────────────────────────────────────────────────
//    Giving — columns instead of an area chart. Hover, focus or tap a column
//    and the figure above becomes that day.
//    ──────────────────────────────────────────────────────────────────────── */
// function GivingSection({
//   rows,
//   timeframe,
//   onTimeframe,
// }: {
//   rows: TrendRow[];
//   timeframe: Timeframe;
//   onTimeframe: (t: Timeframe) => void;
// }) {
//   const [active, setActive] = useState<number | null>(null);

//   useEffect(() => {
//     setActive(null);
//   }, [timeframe]);

//   const meta = useMemo(() => {
//     const first = rows[0];
//     const last = rows[rows.length - 1];
//     const monetary = rows.reduce((s, p) => s + (p.monetary || 0), 0);
//     const inKind = rows.reduce((s, p) => s + (p.inKind || 0), 0);
//     const total = monetary + inKind;
//     const max = rows.reduce((m, p) => Math.max(m, p.amount || 0), 0);
//     const change =
//       first && last && rows.length > 1 && first.amount > 0
//         ? Math.round(((last.amount - first.amount) / first.amount) * 100)
//         : null;
//     const monetaryPct = total ? Math.round((monetary / total) * 100) : 0;
//     return { first, last, total, max, change, monetaryPct, inKindPct: total ? 100 - monetaryPct : 0 };
//   }, [rows]);

//   const row = active !== null ? rows[active] : undefined;
//   const n = rows.length;

//   const caption = row
//     ? `${row.name}: ${formatEtbCompact(row.monetary)} money, ${formatEtbCompact(row.inKind)} in-kind`
//     : meta.change !== null && meta.first && meta.last
//       ? `${meta.change > 0 ? "Up" : meta.change < 0 ? "Down" : "Flat"}${
//           meta.change === 0 ? "" : ` ${Math.abs(meta.change)}%`
//         } from ${meta.first.name} to ${meta.last.name}`
//       : timeframe === "week"
//         ? "Last 7 days"
//         : "Last 4 weeks";

//   return (
//     <section data-reveal aria-labelledby="ops-giving-h" className="lg:col-span-7">
//       <Head
//         id="ops-giving-h"
//         title="How giving is moving"
//         aside={
//           <div role="group" aria-label="Time range" className="flex gap-3">
//             <button type="button" className="ops-text" aria-pressed={timeframe === "week"} onClick={() => onTimeframe("week")}>
//               Week
//             </button>
//             <button type="button" className="ops-text" aria-pressed={timeframe === "month"} onClick={() => onTimeframe("month")}>
//               Month
//             </button>
//           </div>
//         }
//       />

//       {n === 0 || meta.total === 0 ? (
//         <Empty
//           action={
//             <Link to="/dashboard/donations" className="ops-more">
//               Open donations
//             </Link>
//           }
//         >
//           No donations in this period yet. Record one and it will show here.
//         </Empty>
//       ) : (
//         <>
//           <div className="mb-10 min-h-[5.5rem]">
//             <p className="ops-figure text-emerald-600 dark:text-emerald-400">{formatEtb(row ? row.amount : meta.total)}</p>
//             <p className="ops-dim mt-3">{caption}</p>
//           </div>

//           <div className="ops-plot" data-active={active !== null ? "" : undefined}>
//             <div className="ops-cols">
//               {rows.map((r, i) => {
//                 const m = r.monetary || 0;
//                 const k = r.inKind || 0;
//                 const sum = m + k;
//                 const moneyShare = sum ? (m / sum) * 100 : 100;
//                 const height = meta.max ? ((r.amount || 0) / meta.max) * 100 : 0;
//                 return (
//                   <div key={i} className="ops-cell">
//                     <button
//                       type="button"
//                       className="ops-colbtn"
//                       data-on={active === i ? "" : undefined}
//                       style={{ opacity: 0.5 + 0.5 * (n > 1 ? i / (n - 1) : 1) }}
//                       aria-label={`${r.name}: ${formatEtb(r.amount)}, ${formatEtbCompact(m)} money and ${formatEtbCompact(k)} in-kind`}
//                       onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
//                       onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
//                       onPointerUp={(e) => e.pointerType !== "mouse" && setActive((a) => (a === i ? null : i))}
//                       onFocus={() => setActive(i)}
//                       onBlur={() => setActive(null)}
//                     >
//                       <span
//                         className="ops-col-fill"
//                         style={{ height: `${height}%`, minHeight: r.amount > 0 ? 6 : 2 }}
//                       >
//                         <span className="ops-seg" style={{ height: `${100 - moneyShare}%`, background: "var(--ochre)" }} />
//                         <span className="ops-seg" style={{ height: `${moneyShare}%`, background: "var(--money)" }} />
//                       </span>
//                     </button>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           <div className="ops-cols ops-labs" aria-hidden="true">
//             {rows.map((r, i) => (
//               <div key={i} className="ops-cell">
//                 <span className="ops-lab" data-on={active === i ? "" : undefined}>
//                   {r.name}
//                 </span>
//               </div>
//             ))}
//           </div>
//           <p className="ops-sub ops-touch mt-3">Tap a column to read that {timeframe === "week" ? "day" : "week"}.</p>

//           <div className="mt-10 max-w-md">
//             <div className="ops-split" aria-hidden="true">
//               <i style={{ flexGrow: meta.monetaryPct, background: "var(--money)" }} />
//               <i style={{ flexGrow: meta.inKindPct, background: "var(--ochre)" }} />
//             </div>
//             <p className="ops-sub ops-num mt-3">
//               <span className="ops-dot" style={{ background: "var(--money)" }} />
//               {meta.monetaryPct}% money
//               <span className="ops-dot ml-5" style={{ background: "var(--ochre)" }} />
//               {meta.inKindPct}% in-kind
//             </p>
//           </div>

//           <div className="mt-6">
//             <Link to="/dashboard/reports" className="ops-more">
//               Open reports
//             </Link>
//           </div>
//         </>
//       )}
//     </section>
//   );
// }

// /* ────────────────────────────────────────────────────────────────────────
//    Rows
//    ──────────────────────────────────────────────────────────────────────── */
// function DonorRow({
//   donor,
//   index,
//   leaderTotal,
//   thankyState = "idle",
//   onThank,
// }: {
//   donor: TopDonor;
//   index: number;
//   leaderTotal: number;
//   thankyState?: ThankyState;
//   onThank?: (donor: TopDonor) => void;
// }) {
//   const id = donor._id || donor.id;
//   const total = donor.totalDonated ?? donor.totalAmount ?? 0;
//   const gifts = donor.count ?? donor.donationCount ?? 0;
//   const tier = donor.tier ? String(donor.tier).replace(/_/g, " ") : null;
//   const last = donor.lastDonation ? timeAgo(donor.lastDonation) : null;
//   const share = leaderTotal ? Math.round((total / leaderTotal) * 100) : 0;
//   const name = donor.name || `Contributor ${index + 1}`;

//   const rankClasses = [
//     "text-amber-500 dark:text-amber-400 font-semibold", // 1st Gold
//     "text-slate-400 dark:text-slate-300 font-medium",   // 2nd Silver
//     "text-amber-700 dark:text-amber-600 font-medium",   // 3rd Bronze
//   ];

//   return (
//     <li className="ops-row ops-donor">
//       <span
//         className={cn("ops-rank", rankClasses[index] || "text-foreground/40")}
//         data-lead={index === 0 ? "" : undefined}
//         aria-hidden="true"
//       >
//         {index + 1}
//       </span>
//       <div className="min-w-0 flex-1">
//         <Link to={`/dashboard/donors/${id}`} className="ops-name ops-stretch hover:text-emerald-500 transition-colors">
//           {name}
//         </Link>
//         {tier && <p className="ops-sub capitalize">{tier}</p>}
//         <span className="ops-line" aria-hidden="true">
//           <i style={{ width: `${share}%`, background: "linear-gradient(90deg, #10b981, #059669)" }} />
//         </span>
//       </div>
//       <div className="shrink-0 text-right">
//         <p className="ops-amt text-emerald-600 dark:text-emerald-400 font-semibold">{formatEtbCompact(total)}</p>
//         <p className="ops-sub ops-num">
//           {gifts} {plural(gifts, "gift", "gifts")}
//         </p>
//         {last && <p className="ops-sub">{last}</p>}
//         <div className="min-h-[32px] flex items-center justify-end">
//           <button
//             type="button"
//             className="ops-btn-thank ops-above"
//             data-state={thankyState}
//             disabled={thankyState === "sent" || thankyState === "sending"}
//             onClick={(e) => {
//               e.stopPropagation();
//               if (thankyState === "idle") onThank?.(donor);
//             }}
//             aria-label={
//               thankyState === "sent"
//                 ? `Thank-you email sent to ${name}`
//                 : thankyState === "sending"
//                 ? `Sending thank-you email to ${name}…`
//                 : `Send official thank-you email to ${name}`
//             }
//             aria-live={thankyState !== "idle" ? "polite" : undefined}
//           >
//             {/* {thankyState === "sent" ? (
//               <>
//                 <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
//                 <span>Thanked ✓</span>
//               </>
//             ) : thankyState === "sending" ? (
//               <>
//                 <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
//                 <span>Sending…</span>
//               </>
//             ) : (
//               <span>Send thanks</span>
//             )} */}
//             {thankyState === "sent" ? (
//               <>
//                 <Check className=" w-3 h-3 shrink-0" strokeWidth={2.25} aria-hidden="true" />
//                 <span>Thanked</span>
//               </>
//             ) : thankyState === "sending" ? (
//               <span>Sending…</span>
//             ) : (
//               <span>Send thanks</span>
//             )}
//           </button>
//         </div>
//       </div>
//     </li>
//   );
// }

// function CampaignRow({ event, index }: { event: any; index: number }) {
//   const id = event._id || event.id;
//   const target: number = event.targetAmount || 0;
//   const collected: number = event.collectedAmount || 0;
//   const percent = target ? Math.min(Math.round((collected / target) * 100), 100) : null;
//   const complete = percent !== null && percent >= 100;
//   const kind = event.eventType ? String(event.eventType).replace(/_/g, " ") : "Community aid";
//   const title = event.title || `Campaign ${index + 1}`;

//   return (
//     <li>
//       <Link to={`/dashboard/events/${id}`} className="ops-row ops-camp">
//         <div className="flex w-full items-start justify-between gap-4">
//           <div className="min-w-0">
//             <p className="ops-name">{title}</p>
//             <p className="ops-sub capitalize">{kind}</p>
//           </div>
//           <div className="shrink-0 text-right">
//             <p className="ops-amt text-emerald-600 dark:text-emerald-400 font-semibold">{formatEtbCompact(collected)}</p>
//             {target > 0 && <p className="ops-sub">of {formatEtbCompact(target)}</p>}
//           </div>
//         </div>
//         {percent !== null && (
//           <div className="flex w-full items-center gap-3">
//             <span
//               className="ops-line flex-1"
//               data-tone={complete ? "gold" : "money"}
//               role="progressbar"
//               aria-valuenow={percent}
//               aria-valuemin={0}
//               aria-valuemax={100}
//               aria-label={`${title} progress`}
//             >
//               <i
//                 style={{
//                   width: `${percent}%`,
//                   background: complete
//                     ? "linear-gradient(90deg, #f59e0b, #d97706)"
//                     : "linear-gradient(90deg, #10b981, #06b6d4)",
//                 }}
//               />
//             </span>
//             <span className={cn("ops-sub ops-num w-9 text-right font-medium", complete ? "text-amber-500" : "text-emerald-500")}>
//               {percent}%
//             </span>
//           </div>
//         )}
//       </Link>
//     </li>
//   );
// }

// /* ────────────────────────────────────────────────────────────────────────
//    Page
//    ──────────────────────────────────────────────────────────────────────── */
// const Dashboard3 = () => {
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const haptics = useHaptics();
//   const containerRef = useRef<HTMLDivElement>(null);

//   // Donate always locks to the signed-in account's donor.
//   const donateUrl = user?.donorId
//     ? `/dashboard/donations/new?donor=${user.donorId}`
//     : "/dashboard/donations/new";

//   const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>("week");
//   const [activityFilter, setActivityFilter] = useState<FilterKey>("all");
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [lastSynced, setLastSynced] = useState<Date>(() => new Date());
//   // const [thankedDonorIds, setThankedDonorIds] = useState<Set<string>>(() => restoreThankedIds());
//   const [thankedDonorIds, setThankedDonorIds] = useState<ThankedMap>(() => restoreThankedIds());
//   const [thankingDonorIds, setThankingDonorIds] = useState<Set<string>>(() => new Set());

//   // const handleThankDonor = useCallback(
//   //   async (donor: TopDonor) => {
//   //     const donorId = normaliseDonorId(donor._id, donor.id);
//   //     if (!donorId || thankedDonorIds.has(donorId) || thankingDonorIds.has(donorId)) return;

//   //     haptics.selection();
//   //     setThankingDonorIds((prev) => new Set(prev).add(donorId));

//   //     try {
//   //       const res = await donorApi.sendThankYou(donorId);
//   //       setThankedDonorIds((prev) => {
//   //         const next = new Set(prev).add(donorId);
//   //         persistThankedIds(next);
//   //         return next;
//   //       });
//   //       haptics.success();
//   //       toast.success(`Thank-you sent to ${donor.name}!`, {
//   //         description: `Delivered to ${res.data.recipient}`,
//   //       });
//   //     } catch (err: any) {
//   //       haptics.error();
//   //       const status = err?.response?.status;
//   //       const data = err?.response?.data;

//   //       if (status === 400 && data?.hasEmail === false) {
//   //         toast.error(`No email on file for ${donor.name}`, {
//   //           description: "Update their donor profile to send official appreciation notes.",
//   //           action: {
//   //             label: "Edit profile",
//   //             onClick: () => {
//   //               navigate(`/dashboard/donors/${donorId}`);
//   //             },
//   //           },
//   //         });
//   //       } else if (status === 401) {
//   //         toast.error("Session expired — please log in again.");
//   //       } else {
//   //         const errorMsg =
//   //           data?.error || data?.message || err?.message || "Failed to send thank-you. Check your network.";
//   //         toast.error(errorMsg);
//   //       }
//   //     } finally {
//   //       setThankingDonorIds((prev) => {
//   //         const next = new Set(prev);
//   //         next.delete(donorId);
//   //         return next;
//   //       });
//   //     }
//   //   },
//   //   [thankedDonorIds, thankingDonorIds, haptics, navigate]
//   // );

//   const handleThankDonor = useCallback(
//   async (donor: TopDonor) => {
//     const donorId = normaliseDonorId(donor._id, donor.id);
//     if (!donorId || thankingDonorIds.has(donorId)) return;

//     // haptics.selection();
//     haptics.light();
//     setThankingDonorIds((prev) => new Set(prev).add(donorId));

//     try {
//       const res: any = await donorApi.sendThankYou(donorId);

//       // Mark as thanked first so the UI never depends on the response shape.
//       setThankedDonorIds((prev) => {
//         const next = new Map(prev);
//         next.set(donorId, Date.now());
//         persistThankedIds(next);
//         return next;
//       });
//       haptics.success();

//       const recipient = res?.data?.recipient ?? res?.data?.data?.recipient;
//       toast.success(`Thank-you sent to ${donor.name}!`, {
//         description: recipient ? `Delivered to ${recipient}` : "Email delivered",
//       });
//     } catch (err: any) {
//       haptics.error();
//       const status = err?.response?.status;
//       const data = err?.response?.data;

//       if (status === 400 && data?.hasEmail === false) {
//         toast.error(`No email on file for ${donor.name}`, {
//           description: "Update their donor profile to send official appreciation notes.",
//           action: {
//             label: "Edit profile",
//             onClick: () => navigate(`/dashboard/donors/${donorId}`),
//           },
//         });
//       } else if (status === 401) {
//         toast.error("Session expired — please log in again.");
//       } else {
//         toast.error(
//           data?.error || data?.message || err?.message || "Failed to send thank-you. Check your network."
//         );
//       }
//     } finally {
//       setThankingDonorIds((prev) => {
//         const next = new Set(prev);
//         next.delete(donorId);
//         return next;
//       });
//     }
//   },
//   [thankingDonorIds, haptics, navigate]
// );

//   /* ── Queries ── */
//   const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useQuery({
//     queryKey: ["dashboard", "overview"],
//     queryFn: async () => {
//       const res = await dashboardApi.getOverview();
//       return res.data;
//     },
//     ...staleConfig,
//   });

//   const { data: topDonors = [], isLoading: donorsLoading, refetch: refetchDonors } = useQuery({
//     queryKey: ["dashboard", "top-donors", { limit: 5, range: selectedTimeframe }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTopDonors({ limit: 5, range: selectedTimeframe });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     placeholderData: (prev) => prev,
//     ...staleConfig,
//   });

//   const { data: events = [], isLoading: eventsLoading, refetch: refetchEvents } = useQuery({
//     queryKey: ["events", { status: "Active", limit: 4 }],
//     queryFn: async () => {
//       const res = await eventApi.getAll({ status: "Active", limit: 4 });
//       return res?.data[0]?.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: eventsExp = [] } = useQuery({
//     queryKey: ["events", { status: "Active", limit: 10 }],
//     queryFn: async () => {
//       const res = await eventApi.getAll({ status: "Active", limit: 10 });
//       return res?.data[0]?.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: topDonorsExp = [] } = useQuery({
//     queryKey: ["dashboard", "top-donors", { limit: 10, range: selectedTimeframe }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTopDonors({ limit: 10, range: selectedTimeframe });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     placeholderData: (prev) => prev,
//     ...staleConfig,
//   });

//   // useEffect(() => {
//   //   const all = [...topDonors, ...topDonorsExp];
//   //   if (!all.length) return;
//   //   setThankedDonorIds((prev) => {
//   //     let changed = false;
//   //     const next = new Set(prev);
//   //     const monthMs = 30 * 24 * 60 * 60 * 1000;
//   //     const now = Date.now();

//   //     all.forEach((d: TopDonor) => {
//   //       if (!d.lastThankedAt) return;
//   //       const lastTime = new Date(d.lastThankedAt).getTime();
//   //       const id = normaliseDonorId(d._id, d.id);
//   //       if (!id) return;

//   //       const hasFreshBadge = d.badges?.some(
//   //         (b) => new Date(b.earnedAt).getTime() > lastTime
//   //       );

//   //       if (now - lastTime < monthMs && !hasFreshBadge) {
//   //         if (!next.has(id)) {
//   //           next.add(id);
//   //           changed = true;
//   //         }
//   //       }
//   //     });

//   //     if (changed) {
//   //       persistThankedIds(next);
//   //       return next;
//   //     }
//   //     return prev;
//   //   });
//   // }, [topDonors, topDonorsExp]);

  

//   const { data: recentActivitiesExp = [] } = useQuery({
//     queryKey: ["dashboard", "recent-activities", { limit: 30 }],
//     queryFn: async () => {
//       const res = await dashboardApi.getRecentActivities({ limit: 30 });
//       return res.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: urgentFamilies = [], isLoading: familiesLoading, refetch: refetchFamilies } = useQuery({
//     queryKey: ["dashboard", "urgent-families", { limit: 4 }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getUrgentFamilies({ limit: 4 });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     ...staleConfig,
//   });

//   const { data: trends = [], refetch: refetchTrends } = useQuery({
//     queryKey: ["dashboard", "trends", { range: selectedTimeframe }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTrends({ range: selectedTimeframe });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     placeholderData: (prev) => prev,
//     ...staleConfig,
//   });

//   const { data: recentActivities = [], isLoading: activitiesLoading, refetch: refetchActivities } = useQuery({
//     queryKey: ["dashboard", "recent-activities", { limit: 6 }],
//     queryFn: async () => {
//       const res = await dashboardApi.getRecentActivities({ limit: 6 });
//       return res.data || [];
//     },
//     ...staleConfig,
//   });

//   const isLoading =
//     overviewLoading || eventsLoading || familiesLoading || activitiesLoading || donorsLoading;

//   const handleRefresh = useCallback(async () => {
//     setIsRefreshing(true);
//     sessionStorage.removeItem(ANIM_CACHE_KEY);
//     try {
//       await Promise.all([
//         refetchOverview(),
//         refetchDonors(),
//         refetchEvents(),
//         refetchFamilies(),
//         refetchTrends(),
//         refetchActivities(),
//       ]);
//       setLastSynced(new Date());
//       toast.success("Synced", { description: "Everything is up to date." });
//     } catch (e) {
//       toast.error("Sync failed", { description: "Check your connection and try again." });
//     } finally {
//       setIsRefreshing(false);
//     }
//   }, [refetchOverview, refetchDonors, refetchEvents, refetchFamilies, refetchTrends, refetchActivities]);

//   /* ── Entrance. Runs on fresh load or after cache expiry. Tab & route switches
//         within the 5-minute cache period immediately reveal the final content without
//         replaying animations. ── */
//   useLayoutEffect(() => {
//     const root = containerRef.current;
//     if (!root || isLoading) return;

//     // Check if within cache window and not an explicit refresh
//     const lastAnim = Number(sessionStorage.getItem(ANIM_CACHE_KEY) || 0);
//     const isCached = !isRefreshing && Date.now() - lastAnim < ANIM_CACHE_DURATION;

//     if (isCached || prefersReducedMotion() || document.documentElement.classList.contains("vt-fade")) {
//       // Instantly position everything in final resting state
//       gsap.set(root.querySelectorAll(".ops-w"), { overflow: "visible" });
//       gsap.set(root.querySelectorAll(".ops-wi"), { yPercent: 0, opacity: 1 });
//       gsap.set(root.querySelectorAll(".ops-col-fill"), { scaleY: 1 });
//       gsap.set(root.querySelectorAll(".ops-ring-cap"), { opacity: 1 });
//       const arcs = Array.from(root.querySelectorAll<SVGCircleElement>(".ops-arc"));
//       arcs.forEach((arc) => gsap.set(arc, { opacity: 1, strokeDashoffset: 0 }));
//       return;
//     }

//     let cancelled = false;
//     const release = (nodes: ArrayLike<Element>) => gsap.set(nodes, { overflow: "visible" });

//     const arcs = Array.from(root.querySelectorAll<SVGCircleElement>(".ops-arc"));
//     const io = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (!entry.isIntersecting) return;
//           io.unobserve(entry.target);
//           const el = entry.target as HTMLElement;
//           ctx.add(() => {
//             const masks = el.querySelectorAll(".ops-w");
//             gsap.to(el.querySelectorAll(".ops-wi"), {
//               yPercent: 0,
//               duration: 1.3,
//               stagger: 0.07,
//               ease: "expo.out",
//               onComplete: () => release(masks),
//             });
//             const cols = el.querySelectorAll(".ops-col-fill");
//             if (cols.length) {
//               gsap.to(cols, { scaleY: 1, duration: 1.6, stagger: 0.06, ease: "expo.out", delay: 0.25 });
//             }
//           });
//         });
//       },
//       { rootMargin: "0px 0px -10% 0px" }
//     );

//     const ctx = gsap.context(() => {
//       gsap.set(root.querySelectorAll(".ops-w"), { overflow: "hidden" });
//       gsap.set(root.querySelectorAll(".ops-wi"), { yPercent: 112 });
//       gsap.set(root.querySelectorAll(".ops-col-fill"), { scaleY: 0, transformOrigin: "50% 100%" });
//       gsap.set(root.querySelectorAll(".ops-ring-cap"), { opacity: 0 });
//       arcs.forEach((arc) => gsap.set(arc, { opacity: 0, strokeDashoffset: Number(arc.dataset.len) || 0 }));
//     }, root);

//     const play = () => {
//       if (cancelled) return;
//       sessionStorage.setItem(ANIM_CACHE_KEY, String(Date.now()));
//       ctx.add(() => {
//         const hero = root.querySelector("[data-hero]");
//         const heroMasks = hero ? hero.querySelectorAll(".ops-w") : [];
//         const heroWords = hero ? hero.querySelectorAll(".ops-wi") : [];
//         const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
//         tl.to(heroWords, { yPercent: 0, duration: 1.5, stagger: 0.06, onComplete: () => release(heroMasks) }, 0);
//         arcs.forEach((arc) => tl.to(arc, { opacity: 1, strokeDashoffset: 0, duration: 2.2 }, 0.25));
//         tl.to(root.querySelectorAll(".ops-ring-cap"), { opacity: 1, duration: 1.4, ease: "power2.out" }, 0.9);
//       });
//       root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
//     };

//     const fonts = document.fonts;
//     const fontsReady = fonts
//       ? Promise.all([fonts.load('300 1em "Newsreader"'), fonts.load('400 1em "Hanken Grotesk"')]).catch(() => undefined)
//       : Promise.resolve();
//     Promise.race([fontsReady, new Promise((r) => setTimeout(r, 900))]).then(play);

//     return () => {
//       cancelled = true;
//       io.disconnect();
//       ctx.revert();
//     };
//   }, [isLoading, isRefreshing]);

//   const filteredActivities = useMemo(() => {
//     if (!recentActivities) return [];
//     if (activityFilter === "all") return recentActivities;
//     return recentActivities.filter((act: any) => act.category === activityFilter);
//   }, [recentActivities, activityFilter]);

//   /* Backend trend buckets → chart rows (week: daily, month: weekly aggregates) */
//   // const trendRows = useMemo<TrendRow[]>(() => {
//   //   const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
//   //   if (!points.length) return [];
//   //   if (selectedTimeframe === "week") {
//   //     const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
//   //     return points.map((p) => {
//   //       const d = new Date(p.label);
//   //       const name = Number.isNaN(d.getTime()) ? p.date?.slice(5) || "—" : dayNames[d.getDay()];
//   //       return { name, amount: p.amount, monetary: p.monetary, inKind: p.inKind };
//   //     });
//   //   }
//   //   const weekSize = 7;
//   //   const buckets: TrendRow[] = [];
//   //   for (let i = 0; i < points.length; i += weekSize) {
//   //     const slice = points.slice(i, i + weekSize);
//   //     buckets.push({
//   //       name: `Week ${buckets.length + 1}`,
//   //       amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
//   //       monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
//   //       inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
//   //     });
//   //   }
//   //   return buckets;
//   // }, [trends, selectedTimeframe]);

//   /* Backend trend buckets → chart rows (week: daily, month: 4 weekly aggregates) */
// // const trendRows = useMemo<TrendRow[]>(() => {
// //   const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
// //   if (!points.length) return [];

// //   const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// //   const dayName = (p: DashboardTrendPoint): string => {
// //     const label = String(p.label ?? "").trim();
// //     const hit = DAY_NAMES.find((d) => label.toLowerCase().startsWith(d.toLowerCase()));
// //     if (hit) return hit;
// //     for (const raw of [p.date, p.label]) {
// //       if (!raw) continue;
// //       const s = String(raw);
// //       const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
// //       const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
// //       if (!Number.isNaN(d.getTime())) return DAY_NAMES[d.getDay()];
// //     }
// //     return label || "—";
// //   };

// //   if (selectedTimeframe === "week") {
// //     return points.slice(-7).map((p) => ({
// //       name: dayName(p),
// //       amount: p.amount,
// //       monetary: p.monetary,
// //       inKind: p.inKind,
// //     }));
// //   }

// //   // Month: if the backend already sends weekly buckets, use them as-is.
// //   if (points.length <= 6) {
// //     return points.map((p, i) => ({
// //       name: `Week ${i + 1}`,
// //       amount: p.amount,
// //       monetary: p.monetary,
// //       inKind: p.inKind,
// //     }));
// //   }

// //   const recent = points.slice(-28);
// //   const buckets: TrendRow[] = [];
// //   for (let i = 0; i < recent.length; i += 7) {
// //     const slice = recent.slice(i, i + 7);
// //     buckets.push({
// //       name: `Week ${buckets.length + 1}`,
// //       amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
// //       monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
// //       inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
// //     });
// //   }
// //   return buckets;
// // }, [trends, selectedTimeframe]);

// /* Backend trend buckets → chart rows (week: daily, month: backend weekly buckets) */
// const trendRows = useMemo<TrendRow[]>(() => {
//   const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
//   if (!points.length) return [];

//   const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

//   const parseDate = (v: unknown): Date | null => {
//     if (!v) return null;
//     const s = String(v);
//     // Date-only strings parse as local time to avoid the UTC off-by-one.
//     const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
//     const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
//     return Number.isNaN(d.getTime()) ? null : d;
//   };

//   const dayName = (p: DashboardTrendPoint): string => {
//     const raw = String(p.name ?? p.label ?? "").trim();
//     const hit = DAY_NAMES.find((d) => raw.toLowerCase().startsWith(d.toLowerCase()));
//     if (hit) return hit;
//     for (const src of [p.startDate, p.date, p.name, p.label]) {
//       const d = parseDate(src);
//       if (d) return DAY_NAMES[d.getDay()];
//     }
//     return raw || "—";
//   };

//   const toRow = (name: string, p: DashboardTrendPoint): TrendRow => ({
//     name,
//     amount: p.amount || 0,
//     monetary: p.monetary || 0,
//     inKind: p.inKind || 0,
//   });

//   if (selectedTimeframe === "week") {
//     return points.slice(-7).map((p) => toRow(dayName(p), p));
//   }

//   // Month: backend already sends weekly buckets.
//   if (points.length <= 6) {
//     return points.map((p, i) =>
//       toRow(p.name && /week/i.test(p.name) ? p.name : `Week ${i + 1}`, p)
//     );
//   }

//   // Fallback: daily points, group into 7s.
//   const buckets: TrendRow[] = [];
//   for (let i = 0; i < points.length; i += 7) {
//     const slice = points.slice(i, i + 7);
//     buckets.push({
//       name: `Week ${buckets.length + 1}`,
//       amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
//       monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
//       inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
//     });
//   }
//   return buckets;
// }, [trends, selectedTimeframe]);

//   if (isLoading) {
//     return (
//       <>
//         <OpsStyle />
//         <OpsSkeleton />
//       </>
//     );
//   }

//   const isWeek = selectedTimeframe === "week";
//   const activeDonors = isWeek
//     ? (overview?.donors?.activeThisWeek ?? overview?.donors?.active ?? 0)
//     : (overview?.donors?.activeThisMonth ?? overview?.donors?.active ?? 0);
//   const periodAmount = isWeek
//     ? (overview?.donations?.weeklyAmount ?? 0)
//     : (overview?.donations?.monthlyAmount ?? 0);
//   const periodLabel = isWeek ? "this week." : "this month.";
//   const families = overview?.families?.verified ?? 0;
//   const urgentCount: number = overview?.families?.urgent ?? urgentFamilies.length;
//   const retention = overview?.donors?.retention;
//   const hasRetention = typeof retention === "number";

//   const firstName = user?.fullName?.split(" ")[0] || "Director";
//   const leader = topDonors[0];
//   const leaderTotal: number = leader?.totalDonated ?? leader?.totalAmount ?? 0;

//   const donorRows = (list: TopDonor[], lead: number) =>
//     list.map((donor: TopDonor, i: number) => {
//       const donorId = normaliseDonorId(donor._id, donor.id, i);
//       const thankyState = deriveThankyState(donor, thankedDonorIds, thankingDonorIds);
//       return (
//         <DonorRow
//           key={donorId}
//           donor={donor}
//           index={i}
//           leaderTotal={lead}
//           thankyState={thankyState}
//           onThank={handleThankDonor}
//         />
//       );
//     });

//   const expLeader = topDonorsExp[0];
//   const expLeaderTotal: number = expLeader?.totalDonated ?? expLeader?.totalAmount ?? 0;

//   return (
//     <div
//       ref={containerRef}
//       // className="ops mx-auto w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
//       className="ops ops-page mx-auto min-h-full w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
//     >
//       <OpsStyle />

//       {/* ── Top line ── */}
//       {/* <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-foreground/[0.08]">
//         <div>
//           <p className="ops-greet"> */}
//     <div className="ops-first">
//       {/* ── Top line ── */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-foreground/[0.08]">
//         <div>
//           <p className="ops-greet">
//             {greeting()}, {firstName}
//           </p>
//           <p className="ops-dim">
//             {new Date().toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}
//           </p>
//         </div>
//         <div className="flex flex-wrap items-center gap-3">
//           {/* Global Timeframe Switcher */}
//           <div
//             role="group"
//             aria-label="Dashboard timeframe"
//             className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] p-1"
//           >
//             <button
//               type="button"
//               onClick={() => setSelectedTimeframe("week")}
//               className={cn(
//                 "rounded-full px-3.5 py-1 text-xs font-medium transition-all duration-200",
//                 selectedTimeframe === "week"
//                   ? "bg-emerald-600 text-white shadow-sm font-semibold"
//                   : "text-foreground/70 hover:text-foreground"
//               )}
//               aria-pressed={selectedTimeframe === "week"}
//             >
//               This Week
//             </button>
//             <button
//               type="button"
//               onClick={() => setSelectedTimeframe("month")}
//               className={cn(
//                 "rounded-full px-3.5 py-1 text-xs font-medium transition-all duration-200",
//                 selectedTimeframe === "month"
//                   ? "bg-emerald-600 text-white shadow-sm font-semibold"
//                   : "text-foreground/70 hover:text-foreground"
//               )}
//               aria-pressed={selectedTimeframe === "month"}
//             >
//               This Month
//             </button>
//           </div>

//           <div className="h-4 w-px bg-foreground/15 hidden sm:block" />

//           <span className="ops-dim hidden sm:inline">
//             Updated{" "}
//             <time dateTime={lastSynced.toISOString()} className="ops-num">
//               {lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//             </time>
//           </span>
//           <button
//             type="button"
//             className="ops-text"
//             onClick={handleRefresh}
//             disabled={isRefreshing}
//             aria-label={isRefreshing ? "Syncing dashboard data" : "Sync dashboard data"}
//           >
//             {isRefreshing ? "Syncing…" : "Sync"}
//           </button>
//         </div>
//       </div>

//       {/* ── Hero: the state of things, as one sentence ── */}
//       <section
//         aria-label="Summary"
//         className="grid items-center gap-14 pb-24 pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-36 lg:pt-24"
//       >
//         <div className={hasRetention ? "lg:col-span-8" : "lg:col-span-12"}>
//           <h1 className="ops-hero" data-hero>
//             <Words text="Your" />{" "}
//             <Fig to="/dashboard/donors" variant="violet">
//               {formatBr(activeDonors)} active {plural(activeDonors, "donor", "donors")}
//             </Fig>{" "}
//             <Words text={activeDonors === 1 ? "is supporting" : "are supporting"} />{" "}
//             <Fig to="/dashboard/families" variant="sky">
//               {formatBr(families)} {plural(families, "family", "families")}
//             </Fig>{" "}
//             <Words text={periodLabel} />{" "}
//             <Fig to="/dashboard/donations" variant="emerald">
//               {periodAmount !== undefined ? formatEtbCompact(periodAmount) : "—"}
//             </Fig>{" "}
//             <Words text="came in." />{" "}
//             {urgentCount > 0 ? (
//               <>
//                 <Fig to="/dashboard/families?urgency=critical" variant="rose">
//                   {formatBr(urgentCount)} {plural(urgentCount, "family", "families")}
//                 </Fig>{" "}
//                 <Words text={urgentCount === 1 ? "needs someone today." : "need someone today."} />
//               </>
//             ) : (
//               <Words text="No family is waiting for dispatch." />
//             )}
//           </h1>
//           <div className="mt-8 sm:mt-12 flex flex-wrap items-center gap-3.5 sm:gap-4">
//             <Link to={donateUrl} className="ops-btn">
//               <Plus className="w-4 h-4" />
//               <span>Record donation</span>
//             </Link>

//             {typeof retention === "number" && (
//               <div className="lg:hidden">
//                 <RetentionBadge value={retention} />
//               </div>
//             )}
//           </div>
//         </div>

//         {typeof retention === "number" && (
//           <div className="hidden lg:block lg:col-span-4 lg:translate-y-6 lg:justify-self-end">
//             <Retention value={retention} />
//           </div>
//       //   )}
//       // </section>

//       // {/* ── Body: unboxed, deliberately off-grid ── */}
//       // <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
//       //   <GivingSection rows={trendRows} timeframe={selectedTimeframe} onTimeframe={setSelectedTimeframe} />
//               )}
//       </section>
//       </div>

//       {/* ── Body: unboxed, deliberately off-grid ── */}
//       <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
//         <GivingSection rows={trendRows} timeframe={selectedTimeframe} onTimeframe={setSelectedTimeframe} />

//         {/* Urgent */}
//         <section data-reveal aria-labelledby="ops-urgent-h" className="lg:col-span-4 lg:col-start-9 lg:mt-28">
//           <Head id="ops-urgent-h" title="Families who need us now" />
//           {urgentFamilies.length > 0 ? (
//             <>
//               <ul className="ops-list">
//                 {urgentFamilies.map((fam: UrgentFamily, i: number) => {
//                   const critical = fam.urgencyLevel === "critical";
//                   const detail =
//                     fam.notes || (fam.membersCount ? `${fam.membersCount} members` : null);
//                   return (
//                     <li key={fam._id || fam.id || i}>
//                       <Link
//                         to={`/dashboard/families/${fam._id || fam.id}`}
//                         className="ops-row group"
//                       >
//                         <span
//                           className="ops-flag"
//                           data-critical={critical ? "" : undefined}
//                           style={{ background: critical ? "#f43f5e" : "#f59e0b" }}
//                           aria-hidden="true"
//                         />
//                         <span className="min-w-0 flex-1">
//                           <span className="ops-name group-hover:text-rose-500 transition-colors">{fam.familyName || `Urgent case ${i + 1}`}</span>
//                           {fam.familyHead && <span className="ops-sub block">{fam.familyHead}</span>}
//                           {detail && <span className="ops-note line-clamp-2 block">{detail}</span>}
//                         </span>
//                         <span
//                           className={cn(
//                             "ops-level px-2.5 py-0.5 rounded-full text-[11px] font-medium border self-start",
//                             critical
//                               ? "text-rose-500 bg-rose-500/10 border-rose-500/20"
//                               : "text-amber-500 bg-amber-500/10 border-amber-500/20"
//                           )}
//                         >
//                           {critical ? "Immediate" : "High"}
//                         </span>
//                       </Link>
//                     </li>
//                   );
//                 })}
//               </ul>
//               {urgentCount > urgentFamilies.length && (
//                 <p className="ops-sub ops-num mt-4">
//                   Showing {urgentFamilies.length} of {urgentCount}
//                 </p>
//               )}
//               <div className="mt-6">
//                 <Link to="/dashboard/families?urgency=critical" className="ops-more">
//                   Review critical families
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <Empty>No family is waiting for dispatch. Every critical case has an aid worker.</Empty>
//           )}
//         </section>

//         {/* Donors */}
//         <section data-reveal aria-labelledby="ops-donors-h" className="lg:col-span-6">
//           <Head
//             id="ops-donors-h"
//             title={selectedTimeframe === "week" ? "Top donors this week" : "Top donors this month"}
//             aside={
//               <ExpandingViewAll
//                 variant="editorial"
//                 title={selectedTimeframe === "week" ? "All top donors this week" : "All top donors this month"}
//                 description={`Contributors ranked by their active giving ${selectedTimeframe === "week" ? "this week" : "this month"}`}
//                 className="rounded-lg text-[12px]"
//               >
//                 <div className="ops rounded-md">
//                   {topDonorsExp.length > 0 ? (
//                     <ol className="ops-list">{donorRows(topDonorsExp, expLeaderTotal)}</ol>
//                   ) : (
//                     <Empty>No donors yet {selectedTimeframe === "week" ? "this week" : "this month"}. Recorded donations rank here automatically.</Empty>
//                   )}
//                 </div>
//               </ExpandingViewAll>
//             }
//           />
//           {topDonors.length > 0 ? (
//             <>
//               <ol className="ops-list">{donorRows(topDonors, leaderTotal)}</ol>
//               <div className="mt-6">
//                 <Link to="/dashboard/donors" className="ops-more">
//                   Open donors
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <Empty
//               action={
//                 <Link to={donateUrl} className="ops-more">
//                   Record a donation
//                 </Link>
//               }
//             >
//               No donations recorded {selectedTimeframe === "week" ? "this week" : "this month"}. The first one starts the list.
//             </Empty>
//           )}
//         </section>

//         {/* Campaigns */}
//         <section data-reveal aria-labelledby="ops-camps-h" className="lg:col-span-5 lg:col-start-8 lg:mt-20">
//           <Head
//             id="ops-camps-h"
//             title="Campaigns under way"
//             aside={
//               <ExpandingViewAll
//                 variant="editorial"
//                 title="All campaigns"
//                 description="Every active fundraising drive"
//                 className="rounded-lg text-[12px]"
//               >
//                 <div className="ops rounded-md">
//                   {eventsExp.length > 0 ? (
//                     <ul className="ops-list">
//                       {eventsExp.map((event: any, i: number) => (
//                         <CampaignRow key={event._id || event.id || i} event={event} index={i} />
//                       ))}
//                     </ul>
//                   ) : (
//                     <Empty>No campaigns are running. Start one to collect toward a goal.</Empty>
//                   )}
//                 </div>
//               </ExpandingViewAll>
//             }
//           />
//           {events.length > 0 ? (
//             <>
//               <ul className="ops-list">
//                 {events.slice(0, 3).map((event: any, i: number) => (
//                   <CampaignRow key={event._id || event.id || i} event={event} index={i} />
//                 ))}
//               </ul>
//               <div className="mt-6">
//                 <Link to="/dashboard/campaigns" className="ops-more">
//                   Start a campaign
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <Empty
//               action={
//                 <Link to="/dashboard/campaigns" className="ops-more">
//                   Start a campaign
//                 </Link>
//               }
//             >
//               No campaigns are running. Start one to collect toward a goal.
//             </Empty>
//           )}
//         </section>

//         {/* Activity */}
//         <section data-reveal aria-labelledby="ops-feed-h" className="lg:col-span-8 lg:col-start-3">
//           <Head
//             id="ops-feed-h"
//             title="Recent activity"
//             aside={
//               <ExpandingViewAll
//                 variant="editorial"
//                 title="All activity"
//                 description="Complete system activity stream"
//                 className="rounded-lg text-[12px]"
//               >
//                 <div className="ops rounded-md">
//                   {recentActivitiesExp.length > 0 ? (
//                     <ul className="ops-feed">
//                       {recentActivitiesExp.map((act: any, i: number) => (
//                         <li key={act.id || i}>
//                           <p className="ops-sub ops-num">{stamp(act.timestamp)}</p>
//                           <p>{act.description}</p>
//                         </li>
//                       ))}
//                     </ul>
//                   ) : (
//                     <Empty>Nothing logged yet. Donations, families and donor changes appear here.</Empty>
//                   )}
//                 </div>
//               </ExpandingViewAll>
//             }
//           />

//           <div role="group" aria-label="Filter activity" className="-mt-2 mb-4 flex flex-wrap gap-x-3">
//             {FILTERS.map((f) => (
//               <button
//                 key={f}
//                 type="button"
//                 className="ops-text"
//                 aria-pressed={activityFilter === f}
//                 onClick={() => setActivityFilter(f)}
//               >
//                 {f[0].toUpperCase() + f.slice(1)}
//               </button>
//             ))}
//           </div>

//           <div
//             role="region"
//             aria-label="Activity list"
//             tabIndex={0}
//             data-lenis-prevent
//             className="scrollbar-thin max-h-[26rem] overflow-y-auto pr-2"
//           >
//             {filteredActivities.length > 0 ? (
//               <ul className="ops-feed ops-list">
//                 {filteredActivities.map((act: any, i: number) => (
//                   <li key={act.id || i}>
//                     <p className="ops-sub ops-num pt-0.5">{stamp(act.timestamp)}</p>
//                     <p>{act.description || "System update recorded"}</p>
//                   </li>
//                 ))}
//               </ul>
//             ) : (
//               <Empty>Nothing here for this filter yet. Try another one.</Empty>
//             )}
//           </div>
//         </section>
//       </div>
//     </div>
//   );
// };

// export default Dashboard3;

// import {
//   useMemo,
//   useRef,
//   useLayoutEffect,
//   useState,
//   useCallback,
//   useEffect,
//   type CSSProperties,
//   type KeyboardEvent as ReactKeyboardEvent,
//   type PointerEvent as ReactPointerEvent,
//   type ReactNode,
// } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import gsap from "gsap";
// import { toast } from "sonner";
// import { Plus, ArrowUpRight, RefreshCw } from "lucide-react";
// import { Check } from "lucide-react";
// import ExpandingViewAll from "@/components/ExpandingViewAll";
// import { dashboardApi, donorApi, eventApi } from "@/services/api.service";
// import { useAuth } from "@/contexts/AuthContext";
// import { useHaptics } from "@/hooks/use-haptics";
// import { cn } from "@/lib/utils";
// import {
//   deriveThankyState,
//   normaliseDonorId,
//   persistThankedIds,
//   restoreThankedIds,
//   type ThankedMap,
//   type ThankyState,
// } from "@/lib/donorThankState";
// import type { DashboardTrendPoint, UrgentFamily, TopDonor } from "@/types/api";
// import {
//   formatBr,
//   formatEtb,
//   formatEtbCompact,
//   prefersReducedMotion,
//   timeAgo,
// } from "@/components/dashboard/DashKit";

// const staleConfig = {
//   staleTime: 5 * 60 * 1000,
//   gcTime: 30 * 60 * 1000,
//   refetchOnWindowFocus: false,
//   refetchOnMount: false,
//   refetchInterval: 5 * 60 * 1000,
// };

// const ANIM_CACHE_KEY = "dash5_anim_time";
// const ANIM_CACHE_DURATION = 5 * 60 * 1000;

// type Timeframe = "week" | "month";
// type FilterKey = "all" | "donations" | "families" | "donors";
// type TrendRow = { name: string; amount: number; monetary: number; inKind: number };

// const FILTERS: FilterKey[] = ["all", "donations", "families", "donors"];

// /* ────────────────────────────────────────────────────────────────────────
//    Styles. Scoped under .ops so nothing leaks. Modals from ExpandingViewAll
//    are portaled, so their content is wrapped in <div className="ops"> to
//    pick up the same tokens.
//    ──────────────────────────────────────────────────────────────────────── */
// const OPS_CSS = `
// @import url("https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,200..600&family=Hanken+Grotesk:wght@300..700&family=Noto+Serif+Ethiopic:wght@300..600&family=Noto+Sans+Ethiopic:wght@300..700&display=swap");

// .ops{
//   --serif:"Newsreader","Noto Serif Ethiopic",ui-serif,Georgia,serif;
//   --sans:"Hanken Grotesk","Noto Sans Ethiopic",ui-sans-serif,system-ui,sans-serif;
//   --ink:hsl(var(--foreground));
//   --ink-2:hsl(var(--foreground) / .78);
//   --ink-3:hsl(var(--foreground) / .64);
//   --seam:hsl(var(--foreground) / .22);
//   --money:hsl(var(--primary));
//   --ochre:hsl(36 64% 46%);
//   --ochre-ink:hsl(34 72% 31%);
//   --rubric:hsl(4 62% 42%);
//   --ease:cubic-bezier(.16,1,.3,1);
//   position:relative;
//   isolation:isolate;
//   font-family:var(--sans);
//   color:var(--ink);
// }
// .dark .ops{
//   --ochre:hsl(38 62% 58%);
//   --ochre-ink:hsl(38 66% 68%);
//   --rubric:hsl(6 72% 66%);
// }

// /* paper grain: static, behind content, never animated */
// .ops::before{
//   content:"";
//   position:absolute;
//   inset:0;
//   z-index:-1;
//   pointer-events:none;
//   opacity:.08;
//   background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
// }
// .dark .ops::before{ filter:invert(1); opacity:.05; }
// .ops-page::before{ left:-100vw; right:-100vw; }

// /* first screen: below lg, the top line and the summary together fill the viewport (shell header 3.5rem
//    + page top padding 1.5rem), so the next section starts at the fold. The summary takes the leftover
//    height and centres its content in it. */
// .ops-first{ display:flex; flex-direction:column; min-height:calc(100vh - 5rem); min-height:calc(100svh - 5rem); }
// .ops-first > section{ flex:1 1 auto; }
// @media (min-width:1024px){ .ops-first{ min-height:0; } }

// .ops :focus-visible{ outline:2px solid hsl(var(--primary)); outline-offset:3px; border-radius:3px; }
// .ops a:not(.ops-fig){ color:inherit; }
// .ops a{ text-decoration:none; }

// /* type */
// .ops-greet{ font:500 15px/1.3 var(--sans); }
// .ops-dim{ color:var(--ink-2); font-size:13px; line-height:1.4; }
// .ops-sub{ font-size:12.5px; line-height:1.45; color:var(--ink-3); }
// .ops-num{ font-variant-numeric:tabular-nums lining-nums; }

// .ops-hero{
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:clamp(2.1rem,1.1rem + 4.2vw,4.75rem);
//   line-height:1.05;
//   letter-spacing:-.025em;
//   margin:0;
// }
// .ops-w{ display:inline-block; vertical-align:top; padding-bottom:.18em; margin-bottom:-.18em; }
// .ops-wi{ display:inline-block; }

// .ops-fig{
//   white-space:nowrap;
//   text-decoration:underline;
//   text-decoration-thickness:1px;
//   text-underline-offset:.14em;
//   text-decoration-color:currentColor;
//   transition:text-decoration-color .3s var(--ease), text-decoration-thickness .3s var(--ease);
// }
// .ops-fig:hover{ text-decoration-thickness:2px; }
// .ops .ops-fig-rubric{ text-decoration-color:var(--rubric); text-decoration-thickness:2px; }

// .ops-h2{
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:clamp(1.7rem,1.25rem + 1.4vw,2.5rem);
//   line-height:1.1;
//   letter-spacing:-.02em;
//   margin:0;
// }
// .ops-figure{
//   font-family:var(--serif);
//   font-weight:300;
//   font-size:clamp(2.5rem,1.5rem + 3.2vw,4.25rem);
//   line-height:1;
//   letter-spacing:-.03em;
//   font-feature-settings:"lnum","tnum";
//   margin:0;
// }
// .ops-name{
//   display:block;
//   font-family:var(--serif);
//   font-weight:400;
//   font-size:1.1875rem;
//   line-height:1.25;
//   letter-spacing:-.01em;
//   margin:0;
//   white-space:nowrap;
//   overflow:hidden;
//   text-overflow:ellipsis;
// }
// .ops-amt{ font:500 15px/1.2 var(--sans); font-variant-numeric:tabular-nums lining-nums; margin:0; }
// .ops-note{ font-size:13px; line-height:1.5; color:var(--ink-2); margin:.25rem 0 0; }
// .ops-empty{ font-family:var(--serif); font-weight:300; font-size:1.25rem; line-height:1.4; color:var(--ink-2); max-width:44ch; margin:0; }

// /* controls */
// .ops-btn{
//   display:inline-flex; align-items:center; justify-content:center; gap:.5rem;
//   min-height:46px; padding:0 1.6rem;
//   background:#0D9488; color:#ffffff !important;
//   font:600 14px/1 var(--sans);
//   border:1px solid rgba(13,148,136,0.3); cursor:pointer;
//   border-radius:14px;
//   box-shadow:0 4px 14px 0 rgba(13,148,136,0.25);
//   transition:all .25s var(--ease);
//   text-decoration:none !important;
// }
// .ops-btn:hover{
//   background:#0f766e;
//   color:#ffffff !important;
//   transform:translateY(-1px);
//   box-shadow:0 6px 20px 0 rgba(13,148,136,0.35);
// }
// .ops-btn:active{ transform:scale(.98); }

// .ops-text{
//   display:inline-flex; align-items:center;
//   min-height:44px; padding:0 .25rem;
//   background:none; border:0; cursor:pointer;
//   font:500 13px/1 var(--sans);
//   color:var(--ink-2);
//   text-underline-offset:.45em;
//   transition:color .25s;
// }
// .ops-text:hover:not(:disabled){ color:var(--ink); }
// .ops-text:disabled{ cursor:default; opacity:.6; }
// .ops-text[aria-pressed="true"]{ color:var(--ink); text-decoration:underline; text-decoration-thickness:1px; }

// .ops-more{
//   display:inline-flex; align-items:center; min-height:44px;
//   font:500 14px/1 var(--sans);
//   text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.35em;
//   text-decoration-color:hsl(var(--foreground) / .4);
//   transition:text-decoration-color .3s;
// }
// .ops-more:hover{ text-decoration-color:var(--ink); }

// /* lists: stitched dividers instead of boxes */
// .ops-list{ list-style:none; margin:0; padding:0; }
// .ops-list > li + li{
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
// }
// .ops-row{ position:relative; isolation:isolate; display:flex; align-items:flex-start; gap:1rem; padding:1.25rem 0; }
// .ops-stretch::after{ content:""; position:absolute; inset:0; pointer-events:none; z-index:0; }
// .ops-stretch:focus-visible{ outline:none; }
// .ops-stretch:focus-visible::after{ outline:2px solid hsl(var(--primary)); outline-offset:2px; border-radius:10px; pointer-events:none; }
// .ops-row:hover .ops-name{ text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.2em; }
// .ops-above{ position:relative; z-index:2; pointer-events:all; }

// .ops-rank{
//   width:2rem; flex:none;
//   font-family:var(--serif); font-weight:300; font-size:1.75rem; line-height:1;
//   color:var(--ink-3); font-feature-settings:"lnum";
// }
// .ops-rank[data-lead]{ color:var(--ink); }

// /* thank-you: plain text, like the rest of the page */
// .ops-btn-thank{
//   display:inline-flex; align-items:center; gap:.35rem;
//   min-height:32px; padding:0;
//   font:500 12.5px/1 var(--sans);
//   white-space:nowrap;
//   background:none; border:0; cursor:pointer;
//   color:var(--ink-3);
//   text-underline-offset:.35em;
//   transition:
//     color 180ms cubic-bezier(0.23,1,0.32,1),
//     opacity 200ms cubic-bezier(0.23,1,0.32,1);
// }
// /* idle + sent stay out of sight until the row is hovered (touch: always visible) */
// @media (hover:hover){
//   .ops-btn-thank[data-state="idle"],
//   .ops-btn-thank[data-state="sent"]{ opacity:0; }
//   .ops-row:hover .ops-btn-thank[data-state="idle"],
//   .ops-row:hover .ops-btn-thank[data-state="sent"],
//   .ops-btn-thank[data-state="idle"]:focus-visible{ opacity:1; }
// }
// .ops-btn-thank[data-state="idle"]:hover:not(:disabled){
//   color:var(--ink);
//   text-decoration:underline; text-decoration-thickness:1px;
// }
// .ops-btn-thank[data-state="sending"],
// .ops-btn-thank[data-state="sent"]{ cursor:default; }
// .ops-btn-thank[data-state="sending"]{ opacity:1; }
// .ops-btn-thank[data-state="sent"] svg{ color:#059669; }
// .dark .ops-btn-thank[data-state="sent"] svg{ color:#34d399; }
// .ops-btn-thank[data-state="sent"]{ animation:ops-sent-in 200ms cubic-bezier(0.23,1,0.32,1); }
// @keyframes ops-sent-in{
//   from{ opacity:0; }
// }

// .ops-line{ display:block; height:2px; border-radius:2px; background:var(--seam); overflow:hidden; }
// .ops-line > i{ display:block; height:100%; border-radius:2px; background:var(--ink-2); transition:width 1.2s var(--ease); }
// .ops-line[data-tone="money"] > i{ background:var(--money); }
// .ops-line[data-tone="gold"] > i{ background:var(--ochre); }
// .ops-donor .ops-line{ max-width:11rem; margin-top:.6rem; }

// .ops-flag{ flex:none; width:2px; align-self:stretch; border-radius:2px; background:var(--ochre); }
// .ops-flag[data-critical]{ background:var(--rubric); }
// .ops-level{ font-size:12px; font-weight:500; color:var(--ochre-ink); flex:none; }
// .ops-level[data-critical]{ color:var(--rubric); }

// .ops-camp{ flex-direction:column; align-items:stretch; gap:.8rem; }

// /* giving chart */
// .ops-plot{ position:relative; height:13.75rem; }
// .ops-plot::after{
//   content:""; position:absolute; left:0; right:0; bottom:0; height:1px;
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
// }
// .ops-cols{ display:flex; justify-content:space-between; gap:.5rem; }
// .ops-plot .ops-cols{ height:100%; align-items:flex-end; }
// .ops-cell{ flex:1 1 0; max-width:3.25rem; display:flex; justify-content:center; }
// .ops-plot .ops-cell{ height:100%; }
// .ops-colbtn{
//   width:100%; height:100%; display:flex; align-items:flex-end;
//   background:none; border:0; padding:0; cursor:pointer;
//   transition:opacity .4s var(--ease);
// }
// .ops-plot[data-active] .ops-colbtn{ opacity:.3 !important; }
// .ops-plot[data-active] .ops-colbtn[data-on]{ opacity:1 !important; }
// .ops-col-fill{
//   width:100%; display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden;
//   border-radius:999px 999px 3px 3px;
//   transition:height 1.1s var(--ease);
// }
// .ops-seg{ width:100%; transition:height 1.1s var(--ease); }
// .ops-labs{ margin-top:.75rem; }
// .ops-lab{ width:100%; text-align:center; font-size:11.5px; color:var(--ink-3); transition:color .3s; }
// .ops-lab[data-on]{ color:var(--ink); }
// .ops-split{ display:flex; gap:3px; height:3px; }
// .ops-split > i{ display:block; height:100%; border-radius:3px; min-width:3px; }
// .ops-dot{ display:inline-block; width:7px; height:7px; border-radius:50%; margin-right:.45rem; }
// .ops-touch{ display:none; }
// @media (hover:none){ .ops-touch{ display:block; } }

// /* retention ring */
// .ops-ring{ position:relative; margin:0 auto; width:clamp(11rem,26vw,19rem); color:var(--ink); }
// .ops-ring-svg{ display:block; width:100%; height:auto; overflow:visible; opacity:.9; }
// .ops-ring-cap{ position:absolute; inset:0; display:grid; place-content:center; text-align:center; gap:.3rem; }
// .ops-ring-num{
//   font-family:var(--serif); font-weight:300;
//   font-size:clamp(2.25rem,1.6rem + 2vw,3.5rem); line-height:1; letter-spacing:-.03em;
//   font-feature-settings:"lnum";
// }

// /* activity */
// .ops-feed{ list-style:none; margin:0; padding:0; }
// .ops-feed li{ display:grid; grid-template-columns:4.5rem 1fr; gap:1rem; padding:.9rem 0; }
// .ops-feed p{ margin:0; font-size:14px; line-height:1.5; }

// @media (prefers-reduced-motion: reduce){
//   .ops *, .ops *::after{ transition-duration:.01ms !important; animation:none !important; }
// }
// `;

// const OPS_MH_CSS = `
// /* ═══ HeroMobile1 ═══════════════════════════════════════════════════════ */
// .ops-mh{
//   --mh-out:cubic-bezier(.23,1,.32,1);
//   --mh-drawer:cubic-bezier(.32,.72,0,1);
//   --c-money:#059669; --c-donor:#7c3aed; --c-family:#0284c7; --c-urgent:#e11d48;
//   display:flex; flex-direction:column;
//   width:100%; max-width:38rem; margin-inline:auto;
//   padding:.25rem 0 1.75rem;
// }
// .dark .ops-mh{ --c-money:#34d399; --c-donor:#a78bfa; --c-family:#38bdf8; --c-urgent:#fb7185; }
// /* One hero per breakpoint. Both stay mounted, so >=lg is exactly what it was. */
// @media (min-width:1024px){ .ops-mh{ display:none; } }
// @media (max-width:1023.98px){ .ops-first > :not(.ops-mh){ display:none; } }

// /* masthead: ink rule over a stitched hem */
// .ops-mh-mast{ display:flex; align-items:baseline; justify-content:space-between; gap:1rem; }
// .ops-mh-rule{
//   height:6px; margin-top:.75rem;
//   border-top:1px solid var(--ink);
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 3px/12px 1px repeat-x;
// }
// .ops-mh-ctl{ display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-top:.75rem; }

// /* timeframe: the "on" copy of the labels is clipped to the active half */
// .ops-seg2{
//   position:relative; display:inline-block; padding:3px; border-radius:999px;
//   background:hsl(var(--foreground) / .05);
//   box-shadow:inset 0 0 0 1px hsl(var(--foreground) / .12);
// }
// .ops-seg2-layer{ display:grid; grid-auto-flow:column; grid-auto-columns:1fr; }
// .ops-seg2-on{
//   position:absolute; inset:3px; border-radius:999px;
//   background:#059669; color:#fff; pointer-events:none;
//   transition:clip-path 260ms var(--mh-drawer);
// }
// .ops-seg2-btn{
//   display:inline-flex; align-items:center; justify-content:center;
//   min-height:38px; padding:0 1.125rem; border:0; border-radius:999px;
//   background:none; color:var(--ink-2); cursor:pointer; white-space:nowrap;
//   font:600 13px/1 var(--sans);
//   -webkit-tap-highlight-color:transparent;
// }
// .ops-seg2-on .ops-seg2-btn{ color:#fff; cursor:default; }
// .ops-seg2-btn:focus-visible{ outline:none; }
// .ops-seg2:has(.ops-seg2-btn:focus-visible){ outline:2px solid hsl(var(--primary)); outline-offset:3px; }

// .ops-mh-sync{
//   display:inline-flex; align-items:center; gap:.5rem;
//   min-height:44px; margin-right:-.25rem; padding:0 .25rem;
//   background:none; border:0; cursor:pointer; color:var(--ink-2);
//   font:500 12.5px/1 var(--sans);
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), color 200ms var(--mh-out);
// }
// .ops-mh-sync:active:not(:disabled){ transform:scale(.97); }
// .ops-mh-sync:disabled{ cursor:default; }
// .ops-mh-sync svg{ width:15px; height:15px; flex:none; }
// .ops-mh-sync[data-busy] svg{ animation:ops-mh-spin .7s linear infinite; }
// @keyframes ops-mh-spin{ to{ transform:rotate(360deg); } }

// /* lead: the one number the screen is about */
// .ops-mh-lead{
//   flex:1 1 auto; display:flex; flex-direction:column; justify-content:center;
//   min-height:14rem; padding:1.25rem 0 1rem;
//   container-type:inline-size;
// }
// .ops-mh-eyebrow{
//   display:flex; align-items:center; gap:.5rem; margin:0 0 .625rem;
//   font:500 11.5px/1 var(--sans); letter-spacing:.14em; text-transform:uppercase; color:var(--ink-2);
// }
// .ops-mh-gem{ position:relative; flex:none; width:7px; height:7px; background:var(--c-money); transform:rotate(45deg); }

// .ops-mh-figlink{
//   display:block; width:fit-content; max-width:100%; border-radius:14px;
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out);
// }
// .ops-mh-figlink:active{ transform:scale(.985); }
// .ops-mh-fig{
//   color:var(--c-money);
//   font-family:var(--serif); font-weight:300; line-height:1; letter-spacing:-.045em; white-space:nowrap;
//   font-size:clamp(3.25rem,2.2rem + 10vw,6.25rem);
//   font-size:clamp(3rem,calc(100cqi / (var(--n,5) * .52)),6.25rem);
// }

// /* rolling numerals */
// .ops-rn{ display:inline-block; font-feature-settings:"lnum","tnum"; font-variant-numeric:lining-nums tabular-nums; }
// .ops-rn-vis{ display:flex; align-items:flex-start; }
// .ops-rn .ops-w, .ops-rn .ops-cell{ display:block; flex:none; padding:0; margin:0; }
// .ops-rn .ops-wi{ display:block; }
// .ops-roll{ display:block; height:1em; overflow:hidden; }
// .ops-roll-strip{ display:block; transition:transform 320ms var(--mh-out) calc(var(--o,0) * 24ms); }
// .ops-roll-strip > i{ display:block; height:1em; font-style:normal; line-height:1; }
// .ops-glyph{ display:block; height:1em; line-height:1; }
// .ops-curbox{ display:block; padding-top:.2em; margin-right:.14em; }
// .ops-curbox-tail{ margin:0 0 0 .14em; }
// .ops-cur{
//   display:block; font:500 max(11px,.15em)/1 var(--sans);
//   letter-spacing:.16em; text-transform:uppercase; color:var(--ink-2);
// }

// .ops-mh-caption{
//   display:flex; flex-wrap:wrap; align-items:baseline; gap:.125rem .5rem;
//   min-height:1.35em; margin:.75rem 0 0;
//   font:500 13px/1.35 var(--sans); font-variant-numeric:tabular-nums; color:var(--ink-2);
// }
// .ops-mh-delta{ display:inline-flex; align-items:center; gap:.2rem; font-weight:600; color:var(--ink); }
// .ops-mh-delta svg{ width:13px; height:13px; }
// .ops-mh-delta[data-dir="up"]{ color:var(--c-money); }
// .ops-mh-delta[data-dir="down"]{ color:var(--c-urgent); }
// .ops-mh-delta[data-dir="down"] svg{ transform:rotate(90deg); }
// .ops-mh-tag{ font-weight:600; color:var(--ink); }

// /* trend */
// .ops-spark{
//   position:relative; height:52px; margin-top:.875rem; border-radius:6px; cursor:crosshair;
//   touch-action:pan-y; -webkit-user-select:none; user-select:none; -webkit-touch-callout:none;
//   -webkit-tap-highlight-color:transparent;
// }
// .ops-spark svg{ display:block; width:100%; height:100%; overflow:visible; }
// .ops-spark-empty{ cursor:default; background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 calc(100% - 6px)/12px 1px repeat-x; }
// .ops-spark-base{ stroke:var(--seam); stroke-width:1; stroke-dasharray:2 6; stroke-linecap:round; }
// .ops-spark-line{ fill:none; stroke:var(--c-money); stroke-width:1.75; stroke-linecap:round; stroke-linejoin:round; }
// .ops-spark-redraw{ stroke-dasharray:1; animation:ops-spark-draw 560ms var(--mh-out) both; }
// @keyframes ops-spark-draw{ from{ stroke-dashoffset:1; } to{ stroke-dashoffset:0; } }
// .ops-spark-cur{ transition:transform 180ms var(--mh-out); }
// .ops-spark-hair{ stroke:var(--ink-3); stroke-width:1; opacity:0; transition:opacity 150ms var(--mh-out); }
// .ops-spark[data-active] .ops-spark-hair{ opacity:.6; }
// .ops-spark-dot{ fill:var(--c-money); stroke:hsl(var(--background)); stroke-width:2; }
// .ops-spark-ping{
//   fill:var(--c-money); opacity:0; transform-box:fill-box; transform-origin:center;
//   animation:ops-spark-ping 2.4s var(--mh-out) 1.8s 3 forwards;
// }
// @keyframes ops-spark-ping{ from{ transform:scale(1); opacity:.4; } to{ transform:scale(3.4); opacity:0; } }

// /* ledger rows */
// .ops-mh-rows{ margin-top:.5rem; }
// .ops-mh-rows::before, .ops-mh-rows::after{
//   content:""; display:block; height:1px;
//   background:linear-gradient(90deg,var(--seam) 50%,transparent 0) 0 0/12px 1px repeat-x;
// }
// .ops-mh-row{
//   position:relative; display:grid; grid-template-columns:minmax(4rem,auto) minmax(0,1fr) auto;
//   align-items:center; column-gap:.875rem; min-height:3.75rem; padding:.6875rem 0; border-radius:12px;
//   -webkit-tap-highlight-color:transparent;
//   transition:background-color 200ms var(--mh-out), transform 160ms var(--mh-out);
// }
// .ops-mh-row:active{ background:hsl(var(--foreground) / .05); transform:scale(.985); }
// .ops-mh-row:focus-visible{ outline-offset:-2px; border-radius:12px; }
// .ops-mh-num{
//   display:flex; justify-content:flex-end;
//   font-family:var(--serif); font-weight:300; font-size:2rem; line-height:1; letter-spacing:-.03em;
// }
// .ops-mh-num .ops-rn-vis{ justify-content:flex-end; }
// .ops-mh-title{
//   display:flex; align-items:center; gap:.5rem;
//   font-family:var(--serif); font-weight:400; font-size:1.125rem; line-height:1.2; letter-spacing:-.01em;
// }
// .ops-mh-sub{
//   display:flex; align-items:center; gap:.375rem; margin-top:.125rem;
//   font:400 12.5px/1.35 var(--sans); color:var(--ink-3);
// }
// .ops-mini-ring{ width:14px; height:14px; flex:none; }
// .ops-mh-go{ width:16px; height:16px; color:var(--ink-3); transition:transform 200ms var(--mh-out), color 200ms var(--mh-out); }
// .ops-mh-row:active .ops-mh-go{ transform:translate(2px,-2px); color:var(--ink); }
// .ops-mh-row[data-tone="donor"] .ops-mh-gem{ background:var(--c-donor); }
// .ops-mh-row[data-tone="family"] .ops-mh-gem{ background:var(--c-family); }
// .ops-mh-row[data-tone="calm"] .ops-mh-gem{ background:var(--ink-3); }
// .ops-mh-row[data-tone="urgent"]{
//   margin-inline:-.75rem; padding-inline:.75rem; border-radius:14px;
//   background:color-mix(in srgb,var(--c-urgent) 7%,transparent);
// }
// .ops-mh-row[data-tone="urgent"]:active{ background:color-mix(in srgb,var(--c-urgent) 12%,transparent); }
// .ops-mh-row[data-tone="urgent"] .ops-mh-num{ color:var(--c-urgent); }
// .ops-mh-row[data-tone="urgent"] .ops-mh-gem{ background:var(--c-urgent); }
// .ops-mh-row[data-tone="urgent"] .ops-mh-gem::after{
//   content:""; position:absolute; inset:-1px; border:1px solid var(--c-urgent); opacity:0;
//   animation:ops-gem-ping 2.2s var(--mh-out) 1.8s 3 forwards;
// }
// @keyframes ops-gem-ping{ from{ transform:scale(1); opacity:.7; } to{ transform:scale(3); opacity:0; } }

// /* action: thumb zone */
// .ops-mh-act{ margin-top:1.25rem; }
// .ops-mh .ops-btn{
//   -webkit-tap-highlight-color:transparent;
//   transition:transform 160ms var(--mh-out), background-color 200ms var(--mh-out), box-shadow 200ms var(--mh-out);
// }
// .ops-mh .ops-btn:active{ transform:scale(.97); }
// .ops-mh-cta{ width:100%; min-height:3.5rem; border-radius:1rem; font-size:15px; }

// /* hover only where hover exists; touch keeps the resting look after a tap */
// @media (hover:hover) and (pointer:fine){
//   .ops-seg2-btn:hover{ color:var(--ink); }
//   .ops-mh-row:hover{ background:hsl(var(--foreground) / .035); }
//   .ops-mh-row[data-tone="urgent"]:hover{ background:color-mix(in srgb,var(--c-urgent) 10%,transparent); }
//   .ops-mh-row:hover .ops-mh-go{ transform:translate(2px,-2px); color:var(--ink); }
// }
// @media (hover:none){
//   .ops-mh .ops-btn:hover{ background:#0D9488; transform:none; box-shadow:0 4px 14px 0 rgba(13,148,136,.25); }
//   .ops-mh .ops-btn:hover:active{ transform:scale(.97); }
// }

// /* short phones: keep the action near the fold */
// @media (max-height:700px){
//   .ops-mh-lead{ min-height:0; padding:.75rem 0 .5rem; }
//   .ops-mh-row{ min-height:3.5rem; padding-block:.5rem; }
// }
// `;

// const OpsStyle = () => <style>{OPS_CSS + OPS_MH_CSS}</style>;

// /* ────────────────────────────────────────────────────────────────────────
//    Small helpers and primitives
//    ──────────────────────────────────────────────────────────────────────── */
// const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

// const greeting = () => {
//   const h = new Date().getHours();
//   return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
// };

// const stamp = (ts?: string | number | Date) => {
//   if (!ts) return "Just now";
//   const d = new Date(ts);
//   if (Number.isNaN(d.getTime())) return "Just now";
//   return d.toDateString() === new Date().toDateString()
//     ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
//     : d.toLocaleDateString([], { month: "short", day: "numeric" });
// };

// /** Staggerable words with an unsplit accessible name. */
// function Words({ text }: { text: string }) {
//   const words = text.split(" ");
//   return (
//     <>
//       <span className="sr-only">{text}</span>
//       <span aria-hidden="true">
//         {words.map((w, i) => (
//           <span key={i}>
//             <span className="ops-w">
//               <span className="ops-wi">{w}</span>
//             </span>
//             {i < words.length - 1 ? " " : ""}
//           </span>
//         ))}
//       </span>
//     </>
//   );
// }

// /** A figure inside the hero sentence. Stays a real, unsplit link. */
// function Fig({
//   to,
//   children,
//   variant,
//   rubric,
// }: {
//   to: string;
//   children: ReactNode;
//   variant?: "violet" | "sky" | "emerald" | "rose";
//   rubric?: boolean;
// }) {
//   const variantClasses: Record<string, string> = {
//     violet:
//       "text-violet-600 dark:text-violet-400 decoration-violet-400/50 hover:text-violet-500 dark:hover:text-violet-300 hover:decoration-violet-500",
//     sky: "text-sky-600 dark:text-sky-400 decoration-sky-400/50 hover:text-sky-500 dark:hover:text-sky-300 hover:decoration-sky-500",
//     emerald:
//       "text-emerald-600 dark:text-emerald-400 decoration-emerald-400/50 hover:text-emerald-500 dark:hover:text-emerald-300 hover:decoration-emerald-500",
//     rose: "text-rose-600 dark:text-rose-400 decoration-rose-400/60 hover:text-rose-500 dark:hover:text-rose-300 hover:decoration-rose-500",
//   };

//   return (
//     <span className="ops-w">
//       <Link
//         to={to}
//         className={cn(
//           "ops-wi ops-fig",
//           variant ? variantClasses[variant] : rubric ? "ops-fig-rubric" : undefined
//         )}
//       >
//         {children}
//       </Link>
//     </span>
//   );
// }

// function Head({ id, title, aside }: { id: string; title: string; aside?: ReactNode }) {
//   return (
//     <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
//       <h2 id={id} className="ops-h2">
//         <Words text={title} />
//       </h2>
//       {aside}
//     </header>
//   );
// }

// function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
//   return (
//     <div>
//       <p className="ops-empty">{children}</p>
//       {action && <div className="mt-3">{action}</div>}
//     </div>
//   );
// }

// /** Donor retention as an open ring. The gap is the share who did not return. */
// function Retention({ value }: { value: number }) {
//   const pct = Math.max(0, Math.min(100, Math.round(value)));
//   const r = 84;
//   const circ = 2 * Math.PI * r;
//   const len = circ * (pct / 100);
//   const gap = 360 - 360 * (pct / 100);
//   const rotate = -48 + gap / 2; // keeps the opening toward the upper right
//   return (
//     <figure className="ops-ring">
//       <svg viewBox="0 0 200 200" className="ops-ring-svg" aria-hidden="true">
//         <defs>
//           <linearGradient id="retentionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//             <stop offset="0%" stopColor="#8b5cf6" />
//             <stop offset="100%" stopColor="#10b981" />
//           </linearGradient>
//         </defs>
//         <circle
//           cx="100"
//           cy="100"
//           r={r}
//           fill="none"
//           stroke="hsl(var(--foreground) / 0.08)"
//           strokeWidth="6"
//         />
//         {len > 0 && (
//           <g transform={`rotate(${rotate} 100 100)`}>
//             <circle
//               className="ops-arc"
//               data-len={len}
//               cx="100"
//               cy="100"
//               r={r}
//               fill="none"
//               stroke="url(#retentionGrad)"
//               strokeWidth="6"
//               strokeLinecap="round"
//               strokeDasharray={`${len} ${circ}`}
//             />
//           </g>
//         )}
//       </svg>
//       <figcaption className="ops-ring-cap">
//         <span className="ops-ring-num text-emerald-600 dark:text-emerald-400">{pct}%</span>
//         <span className="ops-sub">Donor retention</span>
//       </figcaption>
//     </figure>
//   );
// }

// /** Compact retention badge for mobile viewports, docked beside the primary CTA */
// function RetentionBadge({ value }: { value: number }) {
//   const pct = Math.max(0, Math.min(100, Math.round(value)));
//   const r = 14;
//   const circ = 2 * Math.PI * r;
//   const len = circ * (pct / 100);

//   return (
//     <div
//       className="inline-flex items-center gap-2.5 rounded-full border border-foreground/[0.12] bg-foreground/[0.04] px-3.5 py-1.5 shadow-xs backdrop-blur-xs transition-colors hover:border-foreground/20"
//       title={`${pct}% of donors returned in this period`}
//       role="status"
//       aria-label={`Donor retention: ${pct}%`}
//     >
//       <div className="relative h-7 w-7 shrink-0 flex items-center justify-center">
//         <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90 overflow-visible" aria-hidden="true">
//           <defs>
//             <linearGradient id="retentionBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//               <stop offset="0%" stopColor="#8b5cf6" />
//               <stop offset="100%" stopColor="#10b981" />
//             </linearGradient>
//           </defs>
//           <circle
//             cx="18"
//             cy="18"
//             r={r}
//             fill="none"
//             stroke="hsl(var(--foreground) / 0.1)"
//             strokeWidth="3"
//           />
//           {len > 0 && (
//             <circle
//               cx="18"
//               cy="18"
//               r={r}
//               fill="none"
//               stroke="url(#retentionBadgeGrad)"
//               strokeWidth="3"
//               strokeLinecap="round"
//               strokeDasharray={`${len} ${circ}`}
//             />
//           )}
//         </svg>
//       </div>
//       <div className="flex items-baseline gap-1.5">
//         <span className="font-serif text-base font-normal leading-none tracking-tight text-emerald-600 dark:text-emerald-400">
//           {pct}%
//         </span>
//         <span className="text-[11.5px] font-medium leading-none text-foreground/60">
//           Donor retention
//         </span>
//       </div>
//     </div>
//   );
// }

// function OpsSkeleton() {
//   return (
//     <div
//       className="ops ops-page mx-auto min-h-full w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
//       role="status"
//       aria-busy="true"
//     >
//       <span className="sr-only">Loading dashboard</span>
//       <div className="motion-safe:animate-pulse" aria-hidden="true">
//         <div className="ops-first">
//           {/* below lg: the mobile hero skeleton; the two blocks after it are hidden by .ops-first > :not(.ops-mh) */}
//           <HeroMobileSkeleton />

//           {/* ── Top line ── */}
//           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-foreground/[0.08]">
//             <div className="space-y-1.5">
//               <div className="h-4 w-44 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3 w-32 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <div className="flex flex-wrap items-center gap-3">
//               <div className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] p-1 gap-1">
//                 <div className="h-6 w-20 rounded-full bg-foreground/[0.08]" />
//                 <div className="h-6 w-20 rounded-full bg-foreground/[0.04]" />
//               </div>
//               <div className="h-4 w-px bg-foreground/15 hidden sm:block" />
//               <div className="h-3 w-24 rounded-full bg-foreground/[0.05] hidden sm:block" />
//               <div className="h-4 w-10 rounded-full bg-foreground/[0.06]" />
//             </div>
//           </div>

//           {/* ── Hero: the state of things, as one sentence ── */}
//           <section
//             aria-label="Summary skeleton"
//             className="grid items-center gap-14 pb-24 pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-36 lg:pt-24"
//           >
//             <div className="lg:col-span-8 space-y-4">
//               <div className="h-10 sm:h-12 w-[86%] rounded-full bg-foreground/[0.08]" />
//               <div className="h-10 sm:h-12 w-[72%] rounded-full bg-foreground/[0.08]" />
//               <div className="h-10 sm:h-12 w-[54%] rounded-full bg-foreground/[0.08]" />
//               <div className="pt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
//                 <div className="h-11 w-44 rounded-[14px] bg-foreground/[0.08]" />
//                 <div className="lg:hidden h-11 w-36 rounded-full bg-foreground/[0.05] border border-foreground/[0.08]" />
//               </div>
//             </div>
//             <div className="hidden lg:flex lg:col-span-4 lg:translate-y-6 lg:justify-self-end justify-center">
//               <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-[10px] border-foreground/[0.06] flex items-center justify-center">
//                 <div className="space-y-2 text-center flex flex-col items-center">
//                   <div className="h-8 w-16 rounded-full bg-foreground/[0.08]" />
//                   <div className="h-3 w-24 rounded-full bg-foreground/[0.05]" />
//                 </div>
//               </div>
//             </div>
//           </section>
//         </div>

//         {/* ── Body: unboxed, deliberately off-grid ── */}
//         <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
//           {/* Giving chart section: lg:col-span-7 */}
//           <section className="lg:col-span-7">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-44 rounded-full bg-foreground/[0.08]" />
//               <div className="flex gap-3">
//                 <div className="h-3.5 w-12 rounded-full bg-foreground/[0.06]" />
//                 <div className="h-3.5 w-12 rounded-full bg-foreground/[0.04]" />
//               </div>
//             </div>
//             <div className="mb-10 min-h-[5.5rem] pt-6 space-y-3">
//               <div className="h-10 sm:h-12 w-52 rounded-full bg-foreground/[0.09]" />
//               <div className="h-3.5 w-36 rounded-full bg-foreground/[0.05]" />
//             </div>

//             <div className="ops-plot">
//               <div className="ops-cols h-full items-end">
//                 {[45, 72, 35, 90, 58, 82, 50].map((pct, i) => (
//                   <div key={i} className="ops-cell h-full flex items-end">
//                     <div
//                       className="w-full rounded-t-full bg-foreground/[0.07]"
//                       style={{ height: `${pct}%`, minHeight: "1rem" }}
//                     />
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="ops-cols ops-labs mt-3">
//               {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((_, i) => (
//                 <div key={i} className="ops-cell justify-center">
//                   <div className="h-2.5 w-6 rounded-full bg-foreground/[0.05]" />
//                 </div>
//               ))}
//             </div>
//           </section>

//           {/* Urgent families: lg:col-span-4 lg:col-start-9 lg:mt-28 */}
//           <section className="lg:col-span-4 lg:col-start-9 lg:mt-28">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-48 rounded-full bg-foreground/[0.08]" />
//             </div>
//             <ul className="ops-list divide-y divide-foreground/[0.08]">
//               {[1, 2, 3, 4].map((i) => (
//                 <li key={i} className="flex items-start gap-4 py-5">
//                   <div className="w-0.5 h-12 rounded-full bg-foreground/[0.12] shrink-0" />
//                   <div className="flex-1 min-w-0 space-y-2">
//                     <div className="h-4 w-3/4 rounded-full bg-foreground/[0.08]" />
//                     <div className="h-3 w-1/2 rounded-full bg-foreground/[0.05]" />
//                   </div>
//                   <div className="h-5 w-16 rounded-full bg-foreground/[0.06] shrink-0" />
//                 </li>
//               ))}
//             </ul>
//             <div className="mt-6">
//               <div className="h-4 w-36 rounded-full bg-foreground/[0.07]" />
//             </div>
//           </section>

//           {/* Donors: lg:col-span-6 */}
//           <section className="lg:col-span-6">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-44 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3.5 w-24 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <ol className="ops-list">
//               {[1, 2, 3, 4, 5].map((rank) => (
//                 <li key={rank} className="flex items-center gap-4 py-4">
//                   <div className="h-6 w-5 rounded bg-foreground/[0.08] shrink-0" />
//                   <div className="flex-1 min-w-0 space-y-2">
//                     <div className="flex items-center justify-between">
//                       <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
//                       <div className="h-3.5 w-20 rounded-full bg-foreground/[0.08]" />
//                     </div>
//                     <div className="h-1.5 w-full rounded-full bg-foreground/[0.05] overflow-hidden">
//                       <div
//                         className="h-full rounded-full bg-foreground/[0.09]"
//                         style={{ width: `${100 - rank * 15}%` }}
//                       />
//                     </div>
//                   </div>
//                 </li>
//               ))}
//             </ol>
//             <div className="mt-6">
//               <div className="h-4 w-28 rounded-full bg-foreground/[0.07]" />
//             </div>
//           </section>

//           {/* Campaigns: lg:col-span-5 lg:col-start-8 lg:mt-20 */}
//           <section className="lg:col-span-5 lg:col-start-8 lg:mt-20">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-40 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3.5 w-20 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <ul className="ops-list">
//               {[1, 2, 3].map((i) => (
//                 <li key={i} className="py-5 space-y-3">
//                   <div className="flex items-baseline justify-between">
//                     <div className="h-4 w-44 rounded-full bg-foreground/[0.08]" />
//                     <div className="h-3.5 w-16 rounded-full bg-foreground/[0.06]" />
//                   </div>
//                   <div className="h-2 w-full rounded-full bg-foreground/[0.05] overflow-hidden">
//                     <div
//                       className="h-full rounded-full bg-foreground/[0.09]"
//                       style={{ width: `${40 + i * 20}%` }}
//                     />
//                   </div>
//                   <div className="h-3 w-28 rounded-full bg-foreground/[0.04]" />
//                 </li>
//               ))}
//             </ul>
//             <div className="mt-6">
//               <div className="h-4 w-32 rounded-full bg-foreground/[0.07]" />
//             </div>
//           </section>

//           {/* Activity: lg:col-span-8 lg:col-start-3 */}
//           <section className="lg:col-span-8 lg:col-start-3">
//             <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
//               <div className="h-5 w-36 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3.5 w-20 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <div className="-mt-2 mb-4 flex gap-3 pt-4">
//               {[1, 2, 3, 4].map((f) => (
//                 <div key={f} className="h-3.5 w-14 rounded-full bg-foreground/[0.06]" />
//               ))}
//             </div>
//             <ul className="ops-feed space-y-4 pt-2">
//               {[1, 2, 3, 4].map((i) => (
//                 <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3">
//                   <div className="h-3.5 w-12 rounded-full bg-foreground/[0.05]" />
//                   <div className="space-y-1.5">
//                     <div className="h-4 w-4/5 rounded-full bg-foreground/[0.08]" />
//                     <div className="h-3 w-1/3 rounded-full bg-foreground/[0.04]" />
//                   </div>
//                 </li>
//               ))}
//             </ul>
//           </section>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ────────────────────────────────────────────────────────────────────────
//    Giving — columns instead of an area chart. Hover, focus or tap a column
//    and the figure above becomes that day.
//    ──────────────────────────────────────────────────────────────────────── */
// function GivingSection({
//   rows,
//   timeframe,
//   onTimeframe,
// }: {
//   rows: TrendRow[];
//   timeframe: Timeframe;
//   onTimeframe: (t: Timeframe) => void;
// }) {
//   const [active, setActive] = useState<number | null>(null);

//   useEffect(() => {
//     setActive(null);
//   }, [timeframe]);

//   const meta = useMemo(() => {
//     const first = rows[0];
//     const last = rows[rows.length - 1];
//     const monetary = rows.reduce((s, p) => s + (p.monetary || 0), 0);
//     const inKind = rows.reduce((s, p) => s + (p.inKind || 0), 0);
//     const total = monetary + inKind;
//     const max = rows.reduce((m, p) => Math.max(m, p.amount || 0), 0);
//     const change =
//       first && last && rows.length > 1 && first.amount > 0
//         ? Math.round(((last.amount - first.amount) / first.amount) * 100)
//         : null;
//     const monetaryPct = total ? Math.round((monetary / total) * 100) : 0;
//     return { first, last, total, max, change, monetaryPct, inKindPct: total ? 100 - monetaryPct : 0 };
//   }, [rows]);

//   const row = active !== null ? rows[active] : undefined;
//   const n = rows.length;

//   const caption = row
//     ? `${row.name}: ${formatEtbCompact(row.monetary)} money, ${formatEtbCompact(row.inKind)} in-kind`
//     : meta.change !== null && meta.first && meta.last
//       ? `${meta.change > 0 ? "Up" : meta.change < 0 ? "Down" : "Flat"}${
//           meta.change === 0 ? "" : ` ${Math.abs(meta.change)}%`
//         } from ${meta.first.name} to ${meta.last.name}`
//       : timeframe === "week"
//         ? "Last 7 days"
//         : "Last 4 weeks";

//   return (
//     <section data-reveal aria-labelledby="ops-giving-h" className="lg:col-span-7">
//       <Head
//         id="ops-giving-h"
//         title="How giving is moving"
//         aside={
//           <div role="group" aria-label="Time range" className="flex gap-3">
//             <button type="button" className="ops-text" aria-pressed={timeframe === "week"} onClick={() => onTimeframe("week")}>
//               Week
//             </button>
//             <button type="button" className="ops-text" aria-pressed={timeframe === "month"} onClick={() => onTimeframe("month")}>
//               Month
//             </button>
//           </div>
//         }
//       />

//       {n === 0 || meta.total === 0 ? (
//         <Empty
//           action={
//             <Link to="/dashboard/donations" className="ops-more">
//               Open donations
//             </Link>
//           }
//         >
//           No donations in this period yet. Record one and it will show here.
//         </Empty>
//       ) : (
//         <>
//           <div className="mb-10 min-h-[5.5rem]">
//             <p className="ops-figure text-emerald-600 dark:text-emerald-400">{formatEtb(row ? row.amount : meta.total)}</p>
//             <p className="ops-dim mt-3">{caption}</p>
//           </div>

//           <div className="ops-plot" data-active={active !== null ? "" : undefined}>
//             <div className="ops-cols">
//               {rows.map((r, i) => {
//                 const m = r.monetary || 0;
//                 const k = r.inKind || 0;
//                 const sum = m + k;
//                 const moneyShare = sum ? (m / sum) * 100 : 100;
//                 const height = meta.max ? ((r.amount || 0) / meta.max) * 100 : 0;
//                 return (
//                   <div key={i} className="ops-cell">
//                     <button
//                       type="button"
//                       className="ops-colbtn"
//                       data-on={active === i ? "" : undefined}
//                       style={{ opacity: 0.5 + 0.5 * (n > 1 ? i / (n - 1) : 1) }}
//                       aria-label={`${r.name}: ${formatEtb(r.amount)}, ${formatEtbCompact(m)} money and ${formatEtbCompact(k)} in-kind`}
//                       onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
//                       onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
//                       onPointerUp={(e) => e.pointerType !== "mouse" && setActive((a) => (a === i ? null : i))}
//                       onFocus={() => setActive(i)}
//                       onBlur={() => setActive(null)}
//                     >
//                       <span
//                         className="ops-col-fill"
//                         style={{ height: `${height}%`, minHeight: r.amount > 0 ? 6 : 2 }}
//                       >
//                         <span className="ops-seg" style={{ height: `${100 - moneyShare}%`, background: "var(--ochre)" }} />
//                         <span className="ops-seg" style={{ height: `${moneyShare}%`, background: "var(--money)" }} />
//                       </span>
//                     </button>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           <div className="ops-cols ops-labs" aria-hidden="true">
//             {rows.map((r, i) => (
//               <div key={i} className="ops-cell">
//                 <span className="ops-lab" data-on={active === i ? "" : undefined}>
//                   {r.name}
//                 </span>
//               </div>
//             ))}
//           </div>
//           <p className="ops-sub ops-touch mt-3">Tap a column to read that {timeframe === "week" ? "day" : "week"}.</p>

//           <div className="mt-10 max-w-md">
//             <div className="ops-split" aria-hidden="true">
//               <i style={{ flexGrow: meta.monetaryPct, background: "var(--money)" }} />
//               <i style={{ flexGrow: meta.inKindPct, background: "var(--ochre)" }} />
//             </div>
//             <p className="ops-sub ops-num mt-3">
//               <span className="ops-dot" style={{ background: "var(--money)" }} />
//               {meta.monetaryPct}% money
//               <span className="ops-dot ml-5" style={{ background: "var(--ochre)" }} />
//               {meta.inKindPct}% in-kind
//             </p>
//           </div>

//           <div className="mt-6">
//             <Link to="/dashboard/reports" className="ops-more">
//               Open reports
//             </Link>
//           </div>
//         </>
//       )}
//     </section>
//   );
// }

// /* ────────────────────────────────────────────────────────────────────────
//    Rows
//    ──────────────────────────────────────────────────────────────────────── */
// function DonorRow({
//   donor,
//   index,
//   leaderTotal,
//   thankyState = "idle",
//   onThank,
// }: {
//   donor: TopDonor;
//   index: number;
//   leaderTotal: number;
//   thankyState?: ThankyState;
//   onThank?: (donor: TopDonor) => void;
// }) {
//   const id = donor._id || donor.id;
//   const total = donor.totalDonated ?? donor.totalAmount ?? 0;
//   const gifts = donor.count ?? donor.donationCount ?? 0;
//   const tier = donor.tier ? String(donor.tier).replace(/_/g, " ") : null;
//   const last = donor.lastDonation ? timeAgo(donor.lastDonation) : null;
//   const share = leaderTotal ? Math.round((total / leaderTotal) * 100) : 0;
//   const name = donor.name || `Contributor ${index + 1}`;

//   const rankClasses = [
//     "text-amber-500 dark:text-amber-400 font-semibold", // 1st Gold
//     "text-slate-400 dark:text-slate-300 font-medium",   // 2nd Silver
//     "text-amber-700 dark:text-amber-600 font-medium",   // 3rd Bronze
//   ];

//   return (
//     <li className="ops-row ops-donor">
//       <span
//         className={cn("ops-rank", rankClasses[index] || "text-foreground/40")}
//         data-lead={index === 0 ? "" : undefined}
//         aria-hidden="true"
//       >
//         {index + 1}
//       </span>
//       <div className="min-w-0 flex-1">
//         <Link to={`/dashboard/donors/${id}`} className="ops-name ops-stretch hover:text-emerald-500 transition-colors">
//           {name}
//         </Link>
//         {tier && <p className="ops-sub capitalize">{tier}</p>}
//         <span className="ops-line" aria-hidden="true">
//           <i style={{ width: `${share}%`, background: "linear-gradient(90deg, #10b981, #059669)" }} />
//         </span>
//       </div>
//       <div className="shrink-0 text-right">
//         <p className="ops-amt text-emerald-600 dark:text-emerald-400 font-semibold">{formatEtbCompact(total)}</p>
//         <p className="ops-sub ops-num">
//           {gifts} {plural(gifts, "gift", "gifts")}
//         </p>
//         {last && <p className="ops-sub">{last}</p>}
//         <div className="min-h-[32px] flex items-center justify-end">
//           <button
//             type="button"
//             className="ops-btn-thank ops-above"
//             data-state={thankyState}
//             disabled={thankyState === "sent" || thankyState === "sending"}
//             onClick={(e) => {
//               e.stopPropagation();
//               if (thankyState === "idle") onThank?.(donor);
//             }}
//             aria-label={
//               thankyState === "sent"
//                 ? `Thank-you email sent to ${name}`
//                 : thankyState === "sending"
//                 ? `Sending thank-you email to ${name}…`
//                 : `Send official thank-you email to ${name}`
//             }
//             aria-live={thankyState !== "idle" ? "polite" : undefined}
//           >
//             {thankyState === "sent" ? (
//               <>
//                 <Check className=" w-3 h-3 shrink-0" strokeWidth={2.25} aria-hidden="true" />
//                 <span>Thanked</span>
//               </>
//             ) : thankyState === "sending" ? (
//               <span>Sending…</span>
//             ) : (
//               <span>Send thanks</span>
//             )}
//           </button>
//         </div>
//       </div>
//     </li>
//   );
// }

// function CampaignRow({ event, index }: { event: any; index: number }) {
//   const id = event._id || event.id;
//   const target: number = event.targetAmount || 0;
//   const collected: number = event.collectedAmount || 0;
//   const percent = target ? Math.min(Math.round((collected / target) * 100), 100) : null;
//   const complete = percent !== null && percent >= 100;
//   const kind = event.eventType ? String(event.eventType).replace(/_/g, " ") : "Community aid";
//   const title = event.title || `Campaign ${index + 1}`;

//   return (
//     <li>
//       <Link to={`/dashboard/events/${id}`} className="ops-row ops-camp">
//         <div className="flex w-full items-start justify-between gap-4">
//           <div className="min-w-0">
//             <p className="ops-name">{title}</p>
//             <p className="ops-sub capitalize">{kind}</p>
//           </div>
//           <div className="shrink-0 text-right">
//             <p className="ops-amt text-emerald-600 dark:text-emerald-400 font-semibold">{formatEtbCompact(collected)}</p>
//             {target > 0 && <p className="ops-sub">of {formatEtbCompact(target)}</p>}
//           </div>
//         </div>
//         {percent !== null && (
//           <div className="flex w-full items-center gap-3">
//             <span
//               className="ops-line flex-1"
//               data-tone={complete ? "gold" : "money"}
//               role="progressbar"
//               aria-valuenow={percent}
//               aria-valuemin={0}
//               aria-valuemax={100}
//               aria-label={`${title} progress`}
//             >
//               <i
//                 style={{
//                   width: `${percent}%`,
//                   background: complete
//                     ? "linear-gradient(90deg, #f59e0b, #d97706)"
//                     : "linear-gradient(90deg, #10b981, #06b6d4)",
//                 }}
//               />
//             </span>
//             <span className={cn("ops-sub ops-num w-9 text-right font-medium", complete ? "text-amber-500" : "text-emerald-500")}>
//               {percent}%
//             </span>
//           </div>
//         )}
//       </Link>
//     </li>
//   );
// }

// /* ────────────────────────────────────────────────────────────────────────
//    HeroMobile1: the first screen below lg.
//    One figure, one trend you can scrub, three ledger rows, one action.
//    ≥lg keeps the sentence hero; OPS_MH_CSS decides which of the two shows.
//    ──────────────────────────────────────────────────────────────────────── */
// const FIG_RE = /^(\D*?)(\d[\d.,]*[kKmMbB]?)(.*)$/;
// const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
// const SPARK_H = 52;
// const TF_OPTIONS: { value: Timeframe; label: string }[] = [
//   { value: "week", label: "This week" },
//   { value: "month", label: "This month" },
// ];

// /** One odometer column. Position is a CSS transition, so a retarget mid-roll continues from where it is. */
// function Roll({ d, order }: { d: number; order: number }) {
//   return (
//     <span className="ops-roll">
//       <span
//         className="ops-roll-strip"
//         style={{ transform: `translateY(${-d}em)`, "--o": order } as CSSProperties}
//       >
//         {DIGITS.map((n) => (
//           <i key={n}>{n}</i>
//         ))}
//       </span>
//     </span>
//   );
// }

// /** "ETB 12.4K" -> small unit, rolling digits, static glyphs. Format-agnostic: it never re-formats. */
// function RollingNumber({
//   text,
//   masked = false,
//   className,
// }: {
//   text: string;
//   masked?: boolean;
//   className?: string;
// }) {
//   const m = FIG_RE.exec(text);
//   if (!m) return <span className={className}>{text}</span>;
//   const lead = m[1].trim();
//   const tail = m[3].trim();
//   const body = Array.from(m[2]);
//   const n = body.length;

//   // masked cells join the page's .ops-w/.ops-wi intro; plain cells stay out of it
//   const cell = (key: string, node: ReactNode) =>
//     masked ? (
//       <span key={key} className="ops-w">
//         <span className="ops-wi">{node}</span>
//       </span>
//     ) : (
//       <span key={key} className="ops-cell">
//         {node}
//       </span>
//     );

//   return (
//     <span className={cn("ops-rn", className)} style={{ "--n": n } as CSSProperties}>
//       <span className="sr-only">{text}</span>
//       <span className="ops-rn-vis" aria-hidden="true">
//         {lead &&
//           cell(
//             "lead",
//             <span className="ops-curbox">
//               <span className="ops-cur">{lead}</span>
//             </span>
//           )}
//         {body.map((c, i) =>
//           cell(
//             `c${n - i}`,
//             /\d/.test(c) ? <Roll d={Number(c)} order={n - 1 - i} /> : <span className="ops-glyph">{c}</span>
//           )
//         )}
//         {tail &&
//           cell(
//             "tail",
//             <span className="ops-curbox ops-curbox-tail">
//               <span className="ops-cur">{tail}</span>
//             </span>
//           )}
//       </span>
//     </span>
//   );
// }

// /** Retention as a 14px ring. Reuses .ops-arc, so the page's existing intro draws it. */
// function MiniRing({ pct }: { pct: number }) {
//   const r = 5;
//   const circ = 2 * Math.PI * r;
//   const len = circ * (Math.max(0, Math.min(100, pct)) / 100);
//   return (
//     <svg viewBox="0 0 14 14" className="ops-mini-ring" aria-hidden="true">
//       <circle cx="7" cy="7" r={r} fill="none" stroke="hsl(var(--foreground) / 0.14)" strokeWidth="2" />
//       {len > 0 && (
//         <g transform="rotate(-90 7 7)">
//           <circle
//             className="ops-arc"
//             data-len={len}
//             cx="7"
//             cy="7"
//             r={r}
//             fill="none"
//             stroke="var(--c-donor)"
//             strokeWidth="2"
//             strokeLinecap="round"
//             strokeDasharray={`${len} ${circ}`}
//           />
//         </g>
//       )}
//     </svg>
//   );
// }

// /** Monotone cubic through the points: no overshoot below the baseline on quiet days. */
// function monotonePath(p: [number, number][]) {
//   const n = p.length;
//   if (n < 2) return "";
//   const dx: number[] = [];
//   const m: number[] = [];
//   for (let i = 0; i < n - 1; i++) {
//     dx.push(p[i + 1][0] - p[i][0]);
//     m.push((p[i + 1][1] - p[i][1]) / dx[i]);
//   }
//   const t: number[] = new Array(n);
//   t[0] = m[0];
//   t[n - 1] = m[n - 2];
//   for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
//   for (let i = 0; i < n - 1; i++) {
//     if (m[i] === 0) {
//       t[i] = 0;
//       t[i + 1] = 0;
//       continue;
//     }
//     const a = t[i] / m[i];
//     const b = t[i + 1] / m[i];
//     const s = a * a + b * b;
//     if (s > 9) {
//       const k = 3 / Math.sqrt(s);
//       t[i] = k * a * m[i];
//       t[i + 1] = k * b * m[i];
//     }
//   }
//   const f = (v: number) => v.toFixed(1);
//   let d = `M${f(p[0][0])},${f(p[0][1])}`;
//   for (let i = 0; i < n - 1; i++) {
//     const h = dx[i] / 3;
//     d += `C${f(p[i][0] + h)},${f(p[i][1] + t[i] * h)} ${f(p[i + 1][0] - h)},${f(p[i + 1][1] - t[i + 1] * h)} ${f(p[i + 1][0])},${f(p[i + 1][1])}`;
//   }
//   return d;
// }

// /**
//  * The trend, as a hairline you can scrub. Pointer, touch and keyboard all drive `active`;
//  * the parent turns that into the big figure. Vertical swipes still scroll the page (touch-action: pan-y).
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
//   const ref = useRef<HTMLDivElement>(null);
//   const pressed = useRef(false);
//   const [w, setW] = useState(320);

//   // a new key per timeframe change re-mounts the path, which replays the draw (CSS, interruptible)
//   const [prevTf, setPrevTf] = useState(timeframe);
//   const [drawKey, setDrawKey] = useState(0);
//   if (prevTf !== timeframe) {
//     setPrevTf(timeframe);
//     setDrawKey((k) => k + 1);
//   }

//   useLayoutEffect(() => {
//     const el = ref.current;
//     if (!el) return;
//     const read = () => setW(Math.max(160, Math.round(el.getBoundingClientRect().width)));
//     read();
//     const ro = new ResizeObserver(read);
//     ro.observe(el);
//     return () => ro.disconnect();
//   }, []);

//   // never leave a scrub hanging: window blur, tab switch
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

//   const n = rows.length;
//   const max = rows.reduce((mx, r) => Math.max(mx, r.amount || 0), 0);
//   const padX = 6;
//   const top = 8;
//   const bottom = 6;
//   const pts: [number, number][] = rows.map((r, i) => [
//     padX + (i / (n - 1)) * (w - padX * 2),
//     max ? top + (1 - (r.amount || 0) / max) * (SPARK_H - top - bottom) : SPARK_H - bottom,
//   ]);
//   const idx = active ?? n - 1;
//   const [cx, cy] = pts[idx];

//   const pick = (e: ReactPointerEvent<HTMLDivElement>) => {
//     const box = e.currentTarget.getBoundingClientRect();
//     const f = (e.clientX - box.left - padX) / Math.max(1, box.width - padX * 2);
//     const i = Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
//     if (i !== active) {
//       onTick?.();
//       onActive(i);
//     }
//   };

//   const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
//     const cur = active ?? n - 1;
//     let next: number | null | undefined;
//     if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = cur - 1;
//     else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = cur + 1;
//     else if (e.key === "Home") next = 0;
//     else if (e.key === "End") next = n - 1;
//     else if (e.key === "Escape") next = null;
//     if (next === undefined) return;
//     e.preventDefault();
//     onActive(next === null ? null : Math.max(0, Math.min(n - 1, next)));
//   };

//   return (
//     <div
//       ref={ref}
//       className="ops-spark"
//       data-active={active !== null ? "" : undefined}
//       role="slider"
//       tabIndex={0}
//       aria-label={timeframe === "week" ? "Giving by day" : "Giving by week"}
//       aria-orientation="horizontal"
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
//         pick(e);
//       }}
//       onPointerMove={(e) => {
//         if (e.pointerType === "mouse" || pressed.current) pick(e);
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
//       <svg width={w} height={SPARK_H} viewBox={`0 0 ${w} ${SPARK_H}`} aria-hidden="true" focusable="false">
//         <line className="ops-spark-base" x1={padX} x2={w - padX} y1={SPARK_H - bottom + 0.5} y2={SPARK_H - bottom + 0.5} />
//         <path
//           key={drawKey}
//           data-draw
//           pathLength={1}
//           className={cn("ops-spark-line", drawKey > 0 && "ops-spark-redraw")}
//           d={monotonePath(pts)}
//         />
//         <g className="ops-spark-cur" style={{ transform: `translate(${cx}px, 0px)` }}>
//           <line className="ops-spark-hair" y1={0} y2={SPARK_H} />
//         </g>
//         <g className="ops-spark-cur" style={{ transform: `translate(${cx}px, ${cy}px)` }}>
//           <circle className="ops-spark-ping" r={4} />
//           <circle className="ops-spark-dot" data-pop r={4} />
//         </g>
//       </svg>
//     </div>
//   );
// }

// /** Two-way switch. The "on" copy of the labels is clipped to the active half, so label colour flips exactly under the thumb. */
// function Segmented<T extends string>({
//   label,
//   value,
//   options,
//   onChange,
// }: {
//   label: string;
//   value: T;
//   options: { value: T; label: string }[];
//   onChange: (v: T) => void;
// }) {
//   const n = options.length;
//   const i = Math.max(0, options.findIndex((o) => o.value === value));
//   const clip = `inset(0 ${((n - 1 - i) / n) * 100}% 0 ${(i / n) * 100}% round 999px)`;
//   return (
//     <div role="group" aria-label={label} className="ops-seg2">
//       <div className="ops-seg2-layer">
//         {options.map((o) => (
//           <button
//             key={o.value}
//             type="button"
//             className="ops-seg2-btn"
//             aria-pressed={o.value === value}
//             onClick={() => {
//               if (o.value !== value) onChange(o.value);
//             }}
//           >
//             {o.label}
//           </button>
//         ))}
//       </div>
//       <div className="ops-seg2-layer ops-seg2-on" aria-hidden="true" style={{ clipPath: clip }}>
//         {options.map((o) => (
//           <span key={o.value} className="ops-seg2-btn">
//             {o.label}
//           </span>
//         ))}
//       </div>
//     </div>
//   );
// }

// type HeroMobileProps = {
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

// function HeroMobile1({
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
// }: HeroMobileProps) {
//   const [active, setActive] = useState<number | null>(null);
//   useEffect(() => {
//     setActive(null);
//   }, [timeframe]);

//   const isWeek = timeframe === "week";
//   const when = isWeek ? "this week" : "this month";
//   const row = active !== null ? series[active] : undefined;

//   const first = series[0];
//   const last = series[series.length - 1];
//   const total = series.reduce((s, r) => s + (r.amount || 0), 0);
//   const hasSeries = series.length > 1 && total > 0;
//   const change =
//     hasSeries && first.amount > 0 ? Math.round(((last.amount - first.amount) / first.amount) * 100) : null;

//   const figure = formatEtbCompact(row ? row.amount : amount);
//   const pct = typeof retention === "number" ? Math.max(0, Math.min(100, Math.round(retention))) : null;

//   // The sentence the desktop hero shows, kept as the accessible summary.
//   const summary =
//     `Your ${formatBr(donors)} active ${plural(donors, "donor", "donors")} ${donors === 1 ? "is" : "are"} supporting ` +
//     `${formatBr(families)} ${plural(families, "family", "families")} ${when}. ${formatEtbCompact(amount)} came in. ` +
//     (urgent > 0
//       ? `${formatBr(urgent)} ${plural(urgent, "family", "families")} ${urgent === 1 ? "needs" : "need"} someone today.`
//       : "No family is waiting for dispatch.");

//   let caption: ReactNode;
//   if (row) {
//     caption = (
//       <>
//         <strong className="ops-mh-tag">{row.name}</strong>
//         <span>
//           {formatEtbCompact(row.monetary)} money · {formatEtbCompact(row.inKind)} in-kind
//         </span>
//       </>
//     );
//   } else if (change !== null) {
//     caption = (
//       <>
//         <span className="ops-mh-delta" data-dir={change > 0 ? "up" : change < 0 ? "down" : "flat"}>
//           {change !== 0 && <ArrowUpRight aria-hidden="true" />}
//           {change === 0 ? "Flat" : `${Math.abs(change)}%`}
//         </span>
//         <span>
//           from {first.name} to {last.name}
//         </span>
//       </>
//     );
//   } else {
//     caption = <span>{hasSeries ? (isWeek ? "Last 7 days" : "Last 4 weeks") : "No donations in this period yet"}</span>;
//   }

//   const ledger: { key: string; to: string; value: string; title: string; sub: ReactNode; tone: string }[] = [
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
//         ) : isWeek ? (
//           "This week"
//         ) : (
//           "This month"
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
//     <section data-mh aria-labelledby="ops-mh-h" className="ops-mh">
//       <h1 id="ops-mh-h" className="sr-only">
//         {summary}
//       </h1>

//       <header className="ops-mh-mast" data-rise>
//         <p className="ops-greet">
//           {greeting()}, {firstName}
//         </p>
//         <p className="ops-dim ops-num">
//           {new Date().toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}
//         </p>
//       </header>
//       <div className="ops-mh-rule" data-seam aria-hidden="true" />

//       <div className="ops-mh-ctl" data-rise>
//         <Segmented label="Dashboard timeframe" value={timeframe} options={TF_OPTIONS} onChange={onTimeframe} />
//         <button
//           type="button"
//           className="ops-mh-sync"
//           data-busy={syncing ? "" : undefined}
//           onClick={onSync}
//           disabled={syncing}
//           aria-label={syncing ? "Syncing dashboard data" : "Sync dashboard data"}
//         >
//           <span>
//             Updated{" "}
//             <time dateTime={lastSynced.toISOString()} className="ops-num">
//               {lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//             </time>
//           </span>
//           <RefreshCw aria-hidden="true" />
//         </button>
//       </div>

//       <div className="ops-mh-lead">
//         <p className="ops-mh-eyebrow" data-rise>
//           <span className="ops-mh-gem" aria-hidden="true" />
//           Came in {when}
//         </p>

//         <Link
//           to="/dashboard/donations"
//           data-fig
//           className="ops-mh-figlink"
//           aria-label={`${figure} ${row ? `on ${row.name}` : `came in ${when}`}. Open donations`}
//         >
//           <RollingNumber text={figure} masked className="ops-mh-fig" />
//         </Link>

//         <p className="ops-mh-caption" data-rise>
//           {caption}
//         </p>

//         <div data-rise>
//           {hasSeries ? (
//             <Spark rows={series} active={active} onActive={setActive} onTick={onScrubTick} timeframe={timeframe} />
//           ) : (
//             <div className="ops-spark ops-spark-empty" aria-hidden="true" />
//           )}
//         </div>
//       </div>

//       <ul className="ops-list ops-mh-rows">
//         {ledger.map((r) => (
//           <li key={r.key} data-rise>
//             <Link to={r.to} className="ops-mh-row" data-tone={r.tone}>
//               <span className="ops-mh-num">
//                 <RollingNumber text={r.value} />
//               </span>
//               <span className="min-w-0">
//                 <span className="ops-mh-title">
//                   <span className="ops-mh-gem" aria-hidden="true" />
//                   {r.title}
//                 </span>
//                 <span className="ops-mh-sub">{r.sub}</span>
//               </span>
//               <ArrowUpRight className="ops-mh-go" aria-hidden="true" />
//             </Link>
//           </li>
//         ))}
//       </ul>

//       <div className="ops-mh-act" data-rise>
//         <Link to={donateUrl} className="ops-btn ops-mh-cta">
//           <Plus className="h-4 w-4" aria-hidden="true" />
//           <span>Record donation</span>
//         </Link>
//       </div>
//     </section>
//   );
// }

// /** Same bones as HeroMobile1, so the swap from skeleton to content doesn't jump. */
// function HeroMobileSkeleton() {
//   return (
//     <section className="ops-mh" aria-hidden="true">
//       <div className="ops-mh-mast">
//         <div className="h-4 w-40 rounded-full bg-foreground/[0.08]" />
//         <div className="h-3 w-16 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="ops-mh-rule" />
//       <div className="ops-mh-ctl">
//         <div className="h-11 w-[13.5rem] rounded-full bg-foreground/[0.06]" />
//         <div className="h-3.5 w-24 rounded-full bg-foreground/[0.05]" />
//       </div>
//       <div className="ops-mh-lead">
//         <div className="mb-3 h-3 w-32 rounded-full bg-foreground/[0.06]" />
//         <div className="h-24 w-[68%] rounded-2xl bg-foreground/[0.08]" />
//         <div className="mt-3 h-3.5 w-44 rounded-full bg-foreground/[0.05]" />
//         <div className="mt-3.5 h-[52px] w-full rounded-xl bg-foreground/[0.045]" />
//       </div>
//       <div className="ops-mh-rows">
//         {[0, 1, 2].map((i) => (
//           <div key={i} className="ops-mh-row">
//             <div className="ml-auto h-8 w-10 rounded-lg bg-foreground/[0.08]" />
//             <div className="space-y-2">
//               <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
//               <div className="h-3 w-28 rounded-full bg-foreground/[0.05]" />
//             </div>
//             <div className="h-4 w-4 rounded bg-foreground/[0.05]" />
//           </div>
//         ))}
//       </div>
//       <div className="mt-5 h-14 w-full rounded-2xl bg-foreground/[0.08]" />
//     </section>
//   );
// }

// /* ────────────────────────────────────────────────────────────────────────
//    Page
//    ──────────────────────────────────────────────────────────────────────── */
// const Dashboard3 = () => {
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const haptics = useHaptics();
//   const containerRef = useRef<HTMLDivElement>(null);

//   // Donate always locks to the signed-in account's donor.
//   const donateUrl = user?.donorId
//     ? `/dashboard/donations/new?donor=${user.donorId}`
//     : "/dashboard/donations/new";

//   const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>("week");
//   const [activityFilter, setActivityFilter] = useState<FilterKey>("all");
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [lastSynced, setLastSynced] = useState<Date>(() => new Date());
//   const [thankedDonorIds, setThankedDonorIds] = useState<ThankedMap>(() => restoreThankedIds());
//   const [thankingDonorIds, setThankingDonorIds] = useState<Set<string>>(() => new Set());

//   const handleThankDonor = useCallback(
//     async (donor: TopDonor) => {
//       const donorId = normaliseDonorId(donor._id, donor.id);
//       if (!donorId || thankingDonorIds.has(donorId)) return;

//       haptics.light();
//       setThankingDonorIds((prev) => new Set(prev).add(donorId));

//       try {
//         const res: any = await donorApi.sendThankYou(donorId);

//         // Mark as thanked first so the UI never depends on the response shape.
//         setThankedDonorIds((prev) => {
//           const next = new Map(prev);
//           next.set(donorId, Date.now());
//           persistThankedIds(next);
//           return next;
//         });
//         haptics.success();

//         const recipient = res?.data?.recipient ?? res?.data?.data?.recipient;
//         toast.success(`Thank-you sent to ${donor.name}!`, {
//           description: recipient ? `Delivered to ${recipient}` : "Email delivered",
//         });
//       } catch (err: any) {
//         haptics.error();
//         const status = err?.response?.status;
//         const data = err?.response?.data;

//         if (status === 400 && data?.hasEmail === false) {
//           toast.error(`No email on file for ${donor.name}`, {
//             description: "Update their donor profile to send official appreciation notes.",
//             action: {
//               label: "Edit profile",
//               onClick: () => navigate(`/dashboard/donors/${donorId}`),
//             },
//           });
//         } else if (status === 401) {
//           toast.error("Session expired — please log in again.");
//         } else {
//           toast.error(
//             data?.error || data?.message || err?.message || "Failed to send thank-you. Check your network."
//           );
//         }
//       } finally {
//         setThankingDonorIds((prev) => {
//           const next = new Set(prev);
//           next.delete(donorId);
//           return next;
//         });
//       }
//     },
//     [thankingDonorIds, haptics, navigate]
//   );

//   /* ── Queries ── */
//   const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useQuery({
//     queryKey: ["dashboard", "overview"],
//     queryFn: async () => {
//       const res = await dashboardApi.getOverview();
//       return res.data;
//     },
//     ...staleConfig,
//   });

//   const { data: topDonors = [], isLoading: donorsLoading, refetch: refetchDonors } = useQuery({
//     queryKey: ["dashboard", "top-donors", { limit: 5, range: selectedTimeframe }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTopDonors({ limit: 5, range: selectedTimeframe });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     placeholderData: (prev) => prev,
//     ...staleConfig,
//   });

//   const { data: events = [], isLoading: eventsLoading, refetch: refetchEvents } = useQuery({
//     queryKey: ["events", { status: "Active", limit: 4 }],
//     queryFn: async () => {
//       const res = await eventApi.getAll({ status: "Active", limit: 4 });
//       return res?.data[0]?.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: eventsExp = [] } = useQuery({
//     queryKey: ["events", { status: "Active", limit: 10 }],
//     queryFn: async () => {
//       const res = await eventApi.getAll({ status: "Active", limit: 10 });
//       return res?.data[0]?.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: topDonorsExp = [] } = useQuery({
//     queryKey: ["dashboard", "top-donors", { limit: 10, range: selectedTimeframe }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTopDonors({ limit: 10, range: selectedTimeframe });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     placeholderData: (prev) => prev,
//     ...staleConfig,
//   });

//   const { data: recentActivitiesExp = [] } = useQuery({
//     queryKey: ["dashboard", "recent-activities", { limit: 30 }],
//     queryFn: async () => {
//       const res = await dashboardApi.getRecentActivities({ limit: 30 });
//       return res.data || [];
//     },
//     ...staleConfig,
//   });

//   const { data: urgentFamilies = [], isLoading: familiesLoading, refetch: refetchFamilies } = useQuery({
//     queryKey: ["dashboard", "urgent-families", { limit: 4 }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getUrgentFamilies({ limit: 4 });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     ...staleConfig,
//   });

//   const { data: trends = [], refetch: refetchTrends } = useQuery({
//     queryKey: ["dashboard", "trends", { range: selectedTimeframe }],
//     queryFn: async () => {
//       try {
//         const res = await dashboardApi.getTrends({ range: selectedTimeframe });
//         return res.data || [];
//       } catch (e) {
//         return [];
//       }
//     },
//     placeholderData: (prev) => prev,
//     ...staleConfig,
//   });

//   const { data: recentActivities = [], isLoading: activitiesLoading, refetch: refetchActivities } = useQuery({
//     queryKey: ["dashboard", "recent-activities", { limit: 6 }],
//     queryFn: async () => {
//       const res = await dashboardApi.getRecentActivities({ limit: 6 });
//       return res.data || [];
//     },
//     ...staleConfig,
//   });

//   const isLoading =
//     overviewLoading || eventsLoading || familiesLoading || activitiesLoading || donorsLoading;

//   const handleRefresh = useCallback(async () => {
//     setIsRefreshing(true);
//     sessionStorage.removeItem(ANIM_CACHE_KEY);
//     try {
//       await Promise.all([
//         refetchOverview(),
//         refetchDonors(),
//         refetchEvents(),
//         refetchFamilies(),
//         refetchTrends(),
//         refetchActivities(),
//       ]);
//       setLastSynced(new Date());
//       toast.success("Synced", { description: "Everything is up to date." });
//     } catch (e) {
//       toast.error("Sync failed", { description: "Check your connection and try again." });
//     } finally {
//       setIsRefreshing(false);
//     }
//   }, [refetchOverview, refetchDonors, refetchEvents, refetchFamilies, refetchTrends, refetchActivities]);

//   /* ── Entrance. Runs on fresh load or after cache expiry. Tab & route switches
//         within the 5-minute cache period immediately reveal the final content without
//         replaying animations. ── */
//   useLayoutEffect(() => {
//     const root = containerRef.current;
//     if (!root || isLoading) return;

//     // Check if within cache window and not an explicit refresh
//     const lastAnim = Number(sessionStorage.getItem(ANIM_CACHE_KEY) || 0);
//     const isCached = !isRefreshing && Date.now() - lastAnim < ANIM_CACHE_DURATION;

//     if (isCached || prefersReducedMotion() || document.documentElement.classList.contains("vt-fade")) {
//       // Instantly position everything in final resting state
//       gsap.set(root.querySelectorAll(".ops-w"), { overflow: "visible" });
//       gsap.set(root.querySelectorAll(".ops-wi"), { yPercent: 0, opacity: 1 });
//       gsap.set(root.querySelectorAll(".ops-col-fill"), { scaleY: 1 });
//       gsap.set(root.querySelectorAll(".ops-ring-cap"), { opacity: 1 });
//       const arcs = Array.from(root.querySelectorAll<SVGCircleElement>(".ops-arc"));
//       arcs.forEach((arc) => gsap.set(arc, { opacity: 1, strokeDashoffset: 0 }));
//       return;
//     }

//     let cancelled = false;
//     const release = (nodes: ArrayLike<Element>) => gsap.set(nodes, { overflow: "visible" });

//     const arcs = Array.from(root.querySelectorAll<SVGCircleElement>(".ops-arc"));

//     // HeroMobile1 targets (the desktop hero keeps using [data-hero])
//     const mh = root.querySelector("[data-mh]");
//     const q = (sel: string) => (mh ? Array.from(mh.querySelectorAll<HTMLElement | SVGElement>(sel)) : []);
//     const mhRise = q("[data-rise]");
//     const mhSeam = q("[data-seam]");
//     const mhDraw = q("[data-draw]");
//     const mhPop = q("[data-pop]");
//     const mhFigW = q("[data-fig] .ops-w");
//     const mhFigWi = q("[data-fig] .ops-wi");

//     const io = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (!entry.isIntersecting) return;
//           io.unobserve(entry.target);
//           const el = entry.target as HTMLElement;
//           ctx.add(() => {
//             const masks = el.querySelectorAll(".ops-w");
//             gsap.to(el.querySelectorAll(".ops-wi"), {
//               yPercent: 0,
//               duration: 1.3,
//               stagger: 0.07,
//               ease: "expo.out",
//               onComplete: () => release(masks),
//             });
//             const cols = el.querySelectorAll(".ops-col-fill");
//             if (cols.length) {
//               gsap.to(cols, { scaleY: 1, duration: 1.6, stagger: 0.06, ease: "expo.out", delay: 0.25 });
//             }
//           });
//         });
//       },
//       { rootMargin: "0px 0px -10% 0px" }
//     );

//     const ctx = gsap.context(() => {
//       gsap.set(root.querySelectorAll(".ops-w"), { overflow: "hidden" });
//       gsap.set(root.querySelectorAll(".ops-wi"), { yPercent: 112 });
//       gsap.set(root.querySelectorAll(".ops-col-fill"), { scaleY: 0, transformOrigin: "50% 100%" });
//       gsap.set(root.querySelectorAll(".ops-ring-cap"), { opacity: 0 });
//       arcs.forEach((arc) => gsap.set(arc, { opacity: 0, strokeDashoffset: Number(arc.dataset.len) || 0 }));

//       // HeroMobile1: hidden start states. Chrome (rise/seam) is left alone when the user taps Sync.
//       if (!isRefreshing && mhRise.length) gsap.set(mhRise, { opacity: 0, y: 10 });
//       if (!isRefreshing && mhSeam.length) gsap.set(mhSeam, { scaleX: 0, transformOrigin: "0% 50%" });
//       if (mhDraw.length) gsap.set(mhDraw, { strokeDasharray: 1, strokeDashoffset: 1 });
//       if (mhPop.length) gsap.set(mhPop, { opacity: 0, scale: 0.85, transformOrigin: "50% 50%" });
//     }, root);

//     const play = () => {
//       if (cancelled) return;
//       sessionStorage.setItem(ANIM_CACHE_KEY, String(Date.now()));
//       ctx.add(() => {
//         const hero = root.querySelector("[data-hero]");
//         const heroMasks = hero ? hero.querySelectorAll(".ops-w") : [];
//         const heroWords = hero ? hero.querySelectorAll(".ops-wi") : [];
//         const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
//         tl.to(heroWords, { yPercent: 0, duration: 1.5, stagger: 0.06, onComplete: () => release(heroMasks) }, 0);
//         arcs.forEach((arc) => tl.to(arc, { opacity: 1, strokeDashoffset: 0, duration: 2.2 }, 0.25));
//         tl.to(root.querySelectorAll(".ops-ring-cap"), { opacity: 1, duration: 1.4, ease: "power2.out" }, 0.9);

//         // HeroMobile1: figure digits, chrome cascade, stitched rule, trend line, end dot
//         if (mhFigWi.length) tl.to(mhFigWi, { yPercent: 0, duration: 1.1, stagger: 0.05, onComplete: () => release(mhFigW) }, 0.15);
//         if (mhRise.length) tl.to(mhRise, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, clearProps: "opacity,transform" }, 0.05);
//         if (mhSeam.length) tl.to(mhSeam, { scaleX: 1, duration: 1.1, clearProps: "transform" }, 0.1);
//         if (mhDraw.length) tl.to(mhDraw, { strokeDashoffset: 0, duration: 1.3, clearProps: "strokeDasharray,strokeDashoffset" }, 0.5);
//         if (mhPop.length) tl.to(mhPop, { opacity: 1, scale: 1, duration: 0.5, clearProps: "opacity,transform" }, 1.3);
//       });
//       root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
//     };

//     const fonts = document.fonts;
//     const fontsReady = fonts
//       ? Promise.all([fonts.load('300 1em "Newsreader"'), fonts.load('400 1em "Hanken Grotesk"')]).catch(() => undefined)
//       : Promise.resolve();
//     Promise.race([fontsReady, new Promise((r) => setTimeout(r, 900))]).then(play);

//     return () => {
//       cancelled = true;
//       io.disconnect();
//       ctx.revert();
//     };
//   }, [isLoading, isRefreshing]);

//   const filteredActivities = useMemo(() => {
//     if (!recentActivities) return [];
//     if (activityFilter === "all") return recentActivities;
//     return recentActivities.filter((act: any) => act.category === activityFilter);
//   }, [recentActivities, activityFilter]);

//   /* Backend trend buckets → chart rows (week: daily, month: backend weekly buckets) */
//   const trendRows = useMemo<TrendRow[]>(() => {
//     const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
//     if (!points.length) return [];

//     const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

//     const parseDate = (v: unknown): Date | null => {
//       if (!v) return null;
//       const s = String(v);
//       // Date-only strings parse as local time to avoid the UTC off-by-one.
//       const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
//       const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
//       return Number.isNaN(d.getTime()) ? null : d;
//     };

//     const dayName = (p: DashboardTrendPoint): string => {
//       const raw = String(p.name ?? p.label ?? "").trim();
//       const hit = DAY_NAMES.find((d) => raw.toLowerCase().startsWith(d.toLowerCase()));
//       if (hit) return hit;
//       for (const src of [p.startDate, p.date, p.name, p.label]) {
//         const d = parseDate(src);
//         if (d) return DAY_NAMES[d.getDay()];
//       }
//       return raw || "—";
//     };

//     const toRow = (name: string, p: DashboardTrendPoint): TrendRow => ({
//       name,
//       amount: p.amount || 0,
//       monetary: p.monetary || 0,
//       inKind: p.inKind || 0,
//     });

//     if (selectedTimeframe === "week") {
//       return points.slice(-7).map((p) => toRow(dayName(p), p));
//     }

//     // Month: backend already sends weekly buckets.
//     if (points.length <= 6) {
//       return points.map((p, i) =>
//         toRow(p.name && /week/i.test(p.name) ? p.name : `Week ${i + 1}`, p)
//       );
//     }

//     // Fallback: daily points, group into 7s.
//     const buckets: TrendRow[] = [];
//     for (let i = 0; i < points.length; i += 7) {
//       const slice = points.slice(i, i + 7);
//       buckets.push({
//         name: `Week ${buckets.length + 1}`,
//         amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
//         monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
//         inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
//       });
//     }
//     return buckets;
//   }, [trends, selectedTimeframe]);

//   if (isLoading) {
//     return (
//       <>
//         <OpsStyle />
//         <OpsSkeleton />
//       </>
//     );
//   }

//   const isWeek = selectedTimeframe === "week";
//   const activeDonors = isWeek
//     ? (overview?.donors?.activeThisWeek ?? overview?.donors?.active ?? 0)
//     : (overview?.donors?.activeThisMonth ?? overview?.donors?.active ?? 0);
//   const periodAmount = isWeek
//     ? (overview?.donations?.weeklyAmount ?? 0)
//     : (overview?.donations?.monthlyAmount ?? 0);
//   const periodLabel = isWeek ? "this week." : "this month.";
//   const families = overview?.families?.verified ?? 0;
//   const urgentCount: number = overview?.families?.urgent ?? urgentFamilies.length;
//   const retention = overview?.donors?.retention;
//   const hasRetention = typeof retention === "number";

//   const firstName = user?.fullName?.split(" ")[0] || "Director";
//   const leader = topDonors[0];
//   const leaderTotal: number = leader?.totalDonated ?? leader?.totalAmount ?? 0;

//   const donorRows = (list: TopDonor[], lead: number) =>
//     list.map((donor: TopDonor, i: number) => {
//       const donorId = normaliseDonorId(donor._id, donor.id, i);
//       const thankyState = deriveThankyState(donor, thankedDonorIds, thankingDonorIds);
//       return (
//         <DonorRow
//           key={donorId}
//           donor={donor}
//           index={i}
//           leaderTotal={lead}
//           thankyState={thankyState}
//           onThank={handleThankDonor}
//         />
//       );
//     });

//   const expLeader = topDonorsExp[0];
//   const expLeaderTotal: number = expLeader?.totalDonated ?? expLeader?.totalAmount ?? 0;

//   return (
//     <div
//       ref={containerRef}
//       className="ops ops-page mx-auto min-h-full w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
//     >
//       <OpsStyle />

//       <div className="ops-first">
//         {/* Below lg: the new mobile hero. The top line and sentence hero that follow are hidden
//             below lg by `.ops-first > :not(.ops-mh)`, and untouched at lg and up. */}
//         <HeroMobile1
//           firstName={firstName}
//           timeframe={selectedTimeframe}
//           onTimeframe={(t) => {
//             haptics.light();
//             setSelectedTimeframe(t);
//           }}
//           amount={periodAmount}
//           donors={activeDonors}
//           families={families}
//           urgent={urgentCount}
//           retention={typeof retention === "number" ? retention : undefined}
//           series={trendRows}
//           donateUrl={donateUrl}
//           lastSynced={lastSynced}
//           syncing={isRefreshing}
//           onSync={() => {
//             haptics.light();
//             handleRefresh();
//           }}
//           onScrubTick={() => haptics.light()}
//         />

//         {/* ── Top line ── */}
//         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-foreground/[0.08]">
//           <div>
//             <p className="ops-greet">
//               {greeting()}, {firstName}
//             </p>
//             <p className="ops-dim">
//               {new Date().toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}
//             </p>
//           </div>
//           <div className="flex flex-wrap items-center gap-3">
//             {/* Global Timeframe Switcher */}
//             <div
//               role="group"
//               aria-label="Dashboard timeframe"
//               className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] p-1"
//             >
//               <button
//                 type="button"
//                 onClick={() => setSelectedTimeframe("week")}
//                 className={cn(
//                   "rounded-full px-3.5 py-1 text-xs font-medium transition-all duration-200",
//                   selectedTimeframe === "week"
//                     ? "bg-emerald-600 text-white shadow-sm font-semibold"
//                     : "text-foreground/70 hover:text-foreground"
//                 )}
//                 aria-pressed={selectedTimeframe === "week"}
//               >
//                 This Week
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setSelectedTimeframe("month")}
//                 className={cn(
//                   "rounded-full px-3.5 py-1 text-xs font-medium transition-all duration-200",
//                   selectedTimeframe === "month"
//                     ? "bg-emerald-600 text-white shadow-sm font-semibold"
//                     : "text-foreground/70 hover:text-foreground"
//                 )}
//                 aria-pressed={selectedTimeframe === "month"}
//               >
//                 This Month
//               </button>
//             </div>

//             <div className="h-4 w-px bg-foreground/15 hidden sm:block" />

//             <span className="ops-dim hidden sm:inline">
//               Updated{" "}
//               <time dateTime={lastSynced.toISOString()} className="ops-num">
//                 {lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//               </time>
//             </span>
//             <button
//               type="button"
//               className="ops-text"
//               onClick={handleRefresh}
//               disabled={isRefreshing}
//               aria-label={isRefreshing ? "Syncing dashboard data" : "Sync dashboard data"}
//             >
//               {isRefreshing ? "Syncing…" : "Sync"}
//             </button>
//           </div>
//         </div>

//         {/* ── Hero: the state of things, as one sentence ── */}
//         <section
//           aria-label="Summary"
//           className="grid items-center gap-14 pb-24 pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-36 lg:pt-24"
//         >
//           <div className={hasRetention ? "lg:col-span-8" : "lg:col-span-12"}>
//             <h1 className="ops-hero" data-hero>
//               <Words text="Your" />{" "}
//               <Fig to="/dashboard/donors" variant="violet">
//                 {formatBr(activeDonors)} active {plural(activeDonors, "donor", "donors")}
//               </Fig>{" "}
//               <Words text={activeDonors === 1 ? "is supporting" : "are supporting"} />{" "}
//               <Fig to="/dashboard/families" variant="sky">
//                 {formatBr(families)} {plural(families, "family", "families")}
//               </Fig>{" "}
//               <Words text={periodLabel} />{" "}
//               <Fig to="/dashboard/donations" variant="emerald">
//                 {periodAmount !== undefined ? formatEtbCompact(periodAmount) : "—"}
//               </Fig>{" "}
//               <Words text="came in." />{" "}
//               {urgentCount > 0 ? (
//                 <>
//                   <Fig to="/dashboard/families?urgency=critical" variant="rose">
//                     {formatBr(urgentCount)} {plural(urgentCount, "family", "families")}
//                   </Fig>{" "}
//                   <Words text={urgentCount === 1 ? "needs someone today." : "need someone today."} />
//                 </>
//               ) : (
//                 <Words text="No family is waiting for dispatch." />
//               )}
//             </h1>
//             <div className="mt-8 sm:mt-12 flex flex-wrap items-center gap-3.5 sm:gap-4">
//               <Link to={donateUrl} className="ops-btn">
//                 <Plus className="w-4 h-4" />
//                 <span>Record donation</span>
//               </Link>

//               {typeof retention === "number" && (
//                 <div className="lg:hidden">
//                   <RetentionBadge value={retention} />
//                 </div>
//               )}
//             </div>
//           </div>

//           {typeof retention === "number" && (
//             <div className="hidden lg:block lg:col-span-4 lg:translate-y-6 lg:justify-self-end">
//               <Retention value={retention} />
//             </div>
//           )}
//         </section>
//       </div>

//       {/* ── Body: unboxed, deliberately off-grid ── */}
//       <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
//         <GivingSection rows={trendRows} timeframe={selectedTimeframe} onTimeframe={setSelectedTimeframe} />

//         {/* Urgent */}
//         <section data-reveal aria-labelledby="ops-urgent-h" className="lg:col-span-4 lg:col-start-9 lg:mt-28">
//           <Head id="ops-urgent-h" title="Families who need us now" />
//           {urgentFamilies.length > 0 ? (
//             <>
//               <ul className="ops-list">
//                 {urgentFamilies.map((fam: UrgentFamily, i: number) => {
//                   const critical = fam.urgencyLevel === "critical";
//                   const detail =
//                     fam.notes || (fam.membersCount ? `${fam.membersCount} members` : null);
//                   return (
//                     <li key={fam._id || fam.id || i}>
//                       <Link
//                         to={`/dashboard/families/${fam._id || fam.id}`}
//                         className="ops-row group"
//                       >
//                         <span
//                           className="ops-flag"
//                           data-critical={critical ? "" : undefined}
//                           style={{ background: critical ? "#f43f5e" : "#f59e0b" }}
//                           aria-hidden="true"
//                         />
//                         <span className="min-w-0 flex-1">
//                           <span className="ops-name group-hover:text-rose-500 transition-colors">{fam.familyName || `Urgent case ${i + 1}`}</span>
//                           {fam.familyHead && <span className="ops-sub block">{fam.familyHead}</span>}
//                           {detail && <span className="ops-note line-clamp-2 block">{detail}</span>}
//                         </span>
//                         <span
//                           className={cn(
//                             "ops-level px-2.5 py-0.5 rounded-full text-[11px] font-medium border self-start",
//                             critical
//                               ? "text-rose-500 bg-rose-500/10 border-rose-500/20"
//                               : "text-amber-500 bg-amber-500/10 border-amber-500/20"
//                           )}
//                         >
//                           {critical ? "Immediate" : "High"}
//                         </span>
//                       </Link>
//                     </li>
//                   );
//                 })}
//               </ul>
//               {urgentCount > urgentFamilies.length && (
//                 <p className="ops-sub ops-num mt-4">
//                   Showing {urgentFamilies.length} of {urgentCount}
//                 </p>
//               )}
//               <div className="mt-6">
//                 <Link to="/dashboard/families?urgency=critical" className="ops-more">
//                   Review critical families
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <Empty>No family is waiting for dispatch. Every critical case has an aid worker.</Empty>
//           )}
//         </section>

//         {/* Donors */}
//         <section data-reveal aria-labelledby="ops-donors-h" className="lg:col-span-6">
//           <Head
//             id="ops-donors-h"
//             title={selectedTimeframe === "week" ? "Top donors this week" : "Top donors this month"}
//             aside={
//               <ExpandingViewAll
//                 variant="editorial"
//                 title={selectedTimeframe === "week" ? "All top donors this week" : "All top donors this month"}
//                 description={`Contributors ranked by their active giving ${selectedTimeframe === "week" ? "this week" : "this month"}`}
//                 className="rounded-lg text-[12px]"
//               >
//                 <div className="ops rounded-md">
//                   {topDonorsExp.length > 0 ? (
//                     <ol className="ops-list">{donorRows(topDonorsExp, expLeaderTotal)}</ol>
//                   ) : (
//                     <Empty>No donors yet {selectedTimeframe === "week" ? "this week" : "this month"}. Recorded donations rank here automatically.</Empty>
//                   )}
//                 </div>
//               </ExpandingViewAll>
//             }
//           />
//           {topDonors.length > 0 ? (
//             <>
//               <ol className="ops-list">{donorRows(topDonors, leaderTotal)}</ol>
//               <div className="mt-6">
//                 <Link to="/dashboard/donors" className="ops-more">
//                   Open donors
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <Empty
//               action={
//                 <Link to={donateUrl} className="ops-more">
//                   Record a donation
//                 </Link>
//               }
//             >
//               No donations recorded {selectedTimeframe === "week" ? "this week" : "this month"}. The first one starts the list.
//             </Empty>
//           )}
//         </section>

//         {/* Campaigns */}
//         <section data-reveal aria-labelledby="ops-camps-h" className="lg:col-span-5 lg:col-start-8 lg:mt-20">
//           <Head
//             id="ops-camps-h"
//             title="Campaigns under way"
//             aside={
//               <ExpandingViewAll
//                 variant="editorial"
//                 title="All campaigns"
//                 description="Every active fundraising drive"
//                 className="rounded-lg text-[12px]"
//               >
//                 <div className="ops rounded-md">
//                   {eventsExp.length > 0 ? (
//                     <ul className="ops-list">
//                       {eventsExp.map((event: any, i: number) => (
//                         <CampaignRow key={event._id || event.id || i} event={event} index={i} />
//                       ))}
//                     </ul>
//                   ) : (
//                     <Empty>No campaigns are running. Start one to collect toward a goal.</Empty>
//                   )}
//                 </div>
//               </ExpandingViewAll>
//             }
//           />
//           {events.length > 0 ? (
//             <>
//               <ul className="ops-list">
//                 {events.slice(0, 3).map((event: any, i: number) => (
//                   <CampaignRow key={event._id || event.id || i} event={event} index={i} />
//                 ))}
//               </ul>
//               <div className="mt-6">
//                 <Link to="/dashboard/campaigns" className="ops-more">
//                   Start a campaign
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <Empty
//               action={
//                 <Link to="/dashboard/campaigns" className="ops-more">
//                   Start a campaign
//                 </Link>
//               }
//             >
//               No campaigns are running. Start one to collect toward a goal.
//             </Empty>
//           )}
//         </section>

//         {/* Activity */}
//         <section data-reveal aria-labelledby="ops-feed-h" className="lg:col-span-8 lg:col-start-3">
//           <Head
//             id="ops-feed-h"
//             title="Recent activity"
//             aside={
//               <ExpandingViewAll
//                 variant="editorial"
//                 title="All activity"
//                 description="Complete system activity stream"
//                 className="rounded-lg text-[12px]"
//               >
//                 <div className="ops rounded-md">
//                   {recentActivitiesExp.length > 0 ? (
//                     <ul className="ops-feed">
//                       {recentActivitiesExp.map((act: any, i: number) => (
//                         <li key={act.id || i}>
//                           <p className="ops-sub ops-num">{stamp(act.timestamp)}</p>
//                           <p>{act.description}</p>
//                         </li>
//                       ))}
//                     </ul>
//                   ) : (
//                     <Empty>Nothing logged yet. Donations, families and donor changes appear here.</Empty>
//                   )}
//                 </div>
//               </ExpandingViewAll>
//             }
//           />

//           <div role="group" aria-label="Filter activity" className="-mt-2 mb-4 flex flex-wrap gap-x-3">
//             {FILTERS.map((f) => (
//               <button
//                 key={f}
//                 type="button"
//                 className="ops-text"
//                 aria-pressed={activityFilter === f}
//                 onClick={() => setActivityFilter(f)}
//               >
//                 {f[0].toUpperCase() + f.slice(1)}
//               </button>
//             ))}
//           </div>

//           <div
//             role="region"
//             aria-label="Activity list"
//             tabIndex={0}
//             data-lenis-prevent
//             className="scrollbar-thin max-h-[26rem] overflow-y-auto pr-2"
//           >
//             {filteredActivities.length > 0 ? (
//               <ul className="ops-feed ops-list">
//                 {filteredActivities.map((act: any, i: number) => (
//                   <li key={act.id || i}>
//                     <p className="ops-sub ops-num pt-0.5">{stamp(act.timestamp)}</p>
//                     <p>{act.description || "System update recorded"}</p>
//                   </li>
//                 ))}
//               </ul>
//             ) : (
//               <Empty>Nothing here for this filter yet. Try another one.</Empty>
//             )}
//           </div>
//         </section>
//       </div>
//     </div>
//   );
// };

// export default Dashboard3;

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
import { Plus } from "lucide-react";
import { Check } from "lucide-react";
import ExpandingViewAll from "@/components/ExpandingViewAll";
import { dashboardApi, donorApi, eventApi } from "@/services/api.service";
import { useAuth } from "@/contexts/AuthContext";
import { useHaptics } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";
import {
  deriveThankyState,
  normaliseDonorId,
  persistThankedIds,
  restoreThankedIds,
  type ThankedMap,
  type ThankyState,
} from "@/lib/donorThankState";
import type { DashboardTrendPoint, UrgentFamily, TopDonor } from "@/types/api";
import {
  formatBr,
  formatEtb,
  formatEtbCompact,
  prefersReducedMotion,
  timeAgo,
} from "@/components/dashboard/DashKit";
import { MobileHero, MobileHeroSkeleton, MOBILE_HERO_CSS } from "@/components/dashboard/MobileHero1";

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
.ops-page::before{ left:-100vw; right:-100vw; }

/* first screen: below lg, the top line and the summary together fill the viewport (shell header 3.5rem
   + page top padding 1.5rem), so the next section starts at the fold. The summary takes the leftover
   height and centres its content in it. */
.ops-first{ display:flex; flex-direction:column; min-height:calc(100vh - 5rem); min-height:calc(100svh - 5rem); }
.ops-first > section{ flex:1 1 auto; }
@media (min-width:1024px){ .ops-first{ min-height:0; } }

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
.ops-empty{ font-family:var(--serif); font-weight:300; font-size:1.25rem; line-height:1.4; color:var(--ink-2); max-width:44ch; margin:0; }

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

/* thank-you: plain text, like the rest of the page */
.ops-btn-thank{
  display:inline-flex; align-items:center; gap:.35rem;
  min-height:32px; padding:0;
  font:500 12.5px/1 var(--sans);
  white-space:nowrap;
  background:none; border:0; cursor:pointer;
  color:var(--ink-3);
  text-underline-offset:.35em;
  transition:
    color 180ms cubic-bezier(0.23,1,0.32,1),
    opacity 200ms cubic-bezier(0.23,1,0.32,1);
}
/* idle + sent stay out of sight until the row is hovered (touch: always visible) */
@media (hover:hover){
  .ops-btn-thank[data-state="idle"],
  .ops-btn-thank[data-state="sent"]{ opacity:0; }
  .ops-row:hover .ops-btn-thank[data-state="idle"],
  .ops-row:hover .ops-btn-thank[data-state="sent"],
  .ops-btn-thank[data-state="idle"]:focus-visible{ opacity:1; }
}
.ops-btn-thank[data-state="idle"]:hover:not(:disabled){
  color:var(--ink);
  text-decoration:underline; text-decoration-thickness:1px;
}
.ops-btn-thank[data-state="sending"],
.ops-btn-thank[data-state="sent"]{ cursor:default; }
.ops-btn-thank[data-state="sending"]{ opacity:1; }
.ops-btn-thank[data-state="sent"] svg{ color:#059669; }
.dark .ops-btn-thank[data-state="sent"] svg{ color:#34d399; }
.ops-btn-thank[data-state="sent"]{ animation:ops-sent-in 200ms cubic-bezier(0.23,1,0.32,1); }
@keyframes ops-sent-in{
  from{ opacity:0; }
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
.ops-ring{ position:relative; margin:0 auto; width:clamp(11rem,26vw,19rem); color:var(--ink); }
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

const OpsStyle = () => <style>{OPS_CSS + MOBILE_HERO_CSS}</style>;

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
      className="ops ops-page mx-auto min-h-full w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading dashboard</span>
      <div className="motion-safe:animate-pulse" aria-hidden="true">
        <div className="ops-first">
          {/* below lg: the mobile hero skeleton; the two blocks after it are hidden by .ops-first > :not(.ops-mh) */}
          <MobileHeroSkeleton />

          {/* ── Top line ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-foreground/[0.08]">
            <div className="space-y-1.5">
              <div className="h-4 w-44 rounded-full bg-foreground/[0.08]" />
              <div className="h-3 w-32 rounded-full bg-foreground/[0.05]" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/[0.04] p-1 gap-1">
                <div className="h-6 w-20 rounded-full bg-foreground/[0.08]" />
                <div className="h-6 w-20 rounded-full bg-foreground/[0.04]" />
              </div>
              <div className="h-4 w-px bg-foreground/15 hidden sm:block" />
              <div className="h-3 w-24 rounded-full bg-foreground/[0.05] hidden sm:block" />
              <div className="h-4 w-10 rounded-full bg-foreground/[0.06]" />
            </div>
          </div>

          {/* ── Hero: the state of things, as one sentence ── */}
          <section
            aria-label="Summary skeleton"
            className="grid items-center gap-14 pb-24 pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-36 lg:pt-24"
          >
            <div className="lg:col-span-8 space-y-4">
              <div className="h-10 sm:h-12 w-[86%] rounded-full bg-foreground/[0.08]" />
              <div className="h-10 sm:h-12 w-[72%] rounded-full bg-foreground/[0.08]" />
              <div className="h-10 sm:h-12 w-[54%] rounded-full bg-foreground/[0.08]" />
              <div className="pt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
                <div className="h-11 w-44 rounded-[14px] bg-foreground/[0.08]" />
              </div>
            </div>
            <div className="hidden lg:flex lg:col-span-4 lg:translate-y-6 lg:justify-self-end justify-center">
              <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-[10px] border-foreground/[0.06] flex items-center justify-center">
                <div className="space-y-2 text-center flex flex-col items-center">
                  <div className="h-8 w-16 rounded-full bg-foreground/[0.08]" />
                  <div className="h-3 w-24 rounded-full bg-foreground/[0.05]" />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ── Body: unboxed, deliberately off-grid ── */}
        <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
          {/* Giving chart section: lg:col-span-7 */}
          {/* <section className="lg:col-span-7"> */}
          <section className="hidden lg:col-span-7 lg:block">
            <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
              <div className="h-5 w-44 rounded-full bg-foreground/[0.08]" />
              <div className="flex gap-3">
                <div className="h-3.5 w-12 rounded-full bg-foreground/[0.06]" />
                <div className="h-3.5 w-12 rounded-full bg-foreground/[0.04]" />
              </div>
            </div>
            <div className="mb-10 min-h-[5.5rem] pt-6 space-y-3">
              <div className="h-10 sm:h-12 w-52 rounded-full bg-foreground/[0.09]" />
              <div className="h-3.5 w-36 rounded-full bg-foreground/[0.05]" />
            </div>

            <div className="ops-plot">
              <div className="ops-cols h-full items-end">
                {[45, 72, 35, 90, 58, 82, 50].map((pct, i) => (
                  <div key={i} className="ops-cell h-full flex items-end">
                    <div
                      className="w-full rounded-t-full bg-foreground/[0.07]"
                      style={{ height: `${pct}%`, minHeight: "1rem" }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="ops-cols ops-labs mt-3">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((_, i) => (
                <div key={i} className="ops-cell justify-center">
                  <div className="h-2.5 w-6 rounded-full bg-foreground/[0.05]" />
                </div>
              ))}
            </div>
          </section>

          {/* Urgent families: lg:col-span-4 lg:col-start-9 lg:mt-28 */}
          {/* <section className="lg:col-span-4 lg:col-start-9 lg:mt-28"> */}
          <section className="hidden lg:col-span-4 lg:col-start-9 lg:mt-28 lg:block">
            <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
              <div className="h-5 w-48 rounded-full bg-foreground/[0.08]" />
            </div>
            <ul className="ops-list divide-y divide-foreground/[0.08]">
              {[1, 2, 3, 4].map((i) => (
                <li key={i} className="flex items-start gap-4 py-5">
                  <div className="w-0.5 h-12 rounded-full bg-foreground/[0.12] shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="h-4 w-3/4 rounded-full bg-foreground/[0.08]" />
                    <div className="h-3 w-1/2 rounded-full bg-foreground/[0.05]" />
                  </div>
                  <div className="h-5 w-16 rounded-full bg-foreground/[0.06] shrink-0" />
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <div className="h-4 w-36 rounded-full bg-foreground/[0.07]" />
            </div>
          </section>

          {/* Donors: lg:col-span-6 */}
          <section className="lg:col-span-6">
            <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
              <div className="h-5 w-44 rounded-full bg-foreground/[0.08]" />
              <div className="h-3.5 w-24 rounded-full bg-foreground/[0.05]" />
            </div>
            <ol className="ops-list">
              {[1, 2, 3, 4, 5].map((rank) => (
                <li key={rank} className="flex items-center gap-4 py-4">
                  <div className="h-6 w-5 rounded bg-foreground/[0.08] shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="h-4 w-36 rounded-full bg-foreground/[0.08]" />
                      <div className="h-3.5 w-20 rounded-full bg-foreground/[0.08]" />
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-foreground/[0.05] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-foreground/[0.09]"
                        style={{ width: `${100 - rank * 15}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6">
              <div className="h-4 w-28 rounded-full bg-foreground/[0.07]" />
            </div>
          </section>

          {/* Campaigns: lg:col-span-5 lg:col-start-8 lg:mt-20 */}
          <section className="lg:col-span-5 lg:col-start-8 lg:mt-20">
            <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
              <div className="h-5 w-40 rounded-full bg-foreground/[0.08]" />
              <div className="h-3.5 w-20 rounded-full bg-foreground/[0.05]" />
            </div>
            <ul className="ops-list">
              {[1, 2, 3].map((i) => (
                <li key={i} className="py-5 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div className="h-4 w-44 rounded-full bg-foreground/[0.08]" />
                    <div className="h-3.5 w-16 rounded-full bg-foreground/[0.06]" />
                  </div>
                  <div className="h-2 w-full rounded-full bg-foreground/[0.05] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-foreground/[0.09]"
                      style={{ width: `${40 + i * 20}%` }}
                    />
                  </div>
                  <div className="h-3 w-28 rounded-full bg-foreground/[0.04]" />
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <div className="h-4 w-32 rounded-full bg-foreground/[0.07]" />
            </div>
          </section>

          {/* Activity: lg:col-span-8 lg:col-start-3 */}
          <section className="lg:col-span-8 lg:col-start-3">
            <div className="flex items-baseline justify-between border-b border-foreground/[0.08] pb-4">
              <div className="h-5 w-36 rounded-full bg-foreground/[0.08]" />
              <div className="h-3.5 w-20 rounded-full bg-foreground/[0.05]" />
            </div>
            <div className="-mt-2 mb-4 flex gap-3 pt-4">
              {[1, 2, 3, 4].map((f) => (
                <div key={f} className="h-3.5 w-14 rounded-full bg-foreground/[0.06]" />
              ))}
            </div>
            <ul className="ops-feed space-y-4 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3">
                  <div className="h-3.5 w-12 rounded-full bg-foreground/[0.05]" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-4/5 rounded-full bg-foreground/[0.08]" />
                    <div className="h-3 w-1/3 rounded-full bg-foreground/[0.04]" />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Giving — columns instead of an area chart. Hover, focus or tap a column
   and the figure above becomes that day. Desktop only: below lg the hero's
   trend already shows the same series.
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
    <section data-reveal aria-labelledby="ops-giving-h" className="hidden lg:block lg:col-span-7">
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
  thankyState = "idle",
  onThank,
}: {
  donor: TopDonor;
  index: number;
  leaderTotal: number;
  thankyState?: ThankyState;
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
          <button
            type="button"
            className="ops-btn-thank ops-above"
            data-state={thankyState}
            disabled={thankyState === "sent" || thankyState === "sending"}
            onClick={(e) => {
              e.stopPropagation();
              if (thankyState === "idle") onThank?.(donor);
            }}
            aria-label={
              thankyState === "sent"
                ? `Thank-you email sent to ${name}`
                : thankyState === "sending"
                ? `Sending thank-you email to ${name}…`
                : `Send official thank-you email to ${name}`
            }
            aria-live={thankyState !== "idle" ? "polite" : undefined}
          >
            {thankyState === "sent" ? (
              <>
                <Check className=" w-3 h-3 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                <span>Thanked</span>
              </>
            ) : thankyState === "sending" ? (
              <span>Sending…</span>
            ) : (
              <span>Send thanks</span>
            )}
          </button>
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
  const [thankedDonorIds, setThankedDonorIds] = useState<ThankedMap>(() => restoreThankedIds());
  const [thankingDonorIds, setThankingDonorIds] = useState<Set<string>>(() => new Set());

  const handleThankDonor = useCallback(
    async (donor: TopDonor) => {
      const donorId = normaliseDonorId(donor._id, donor.id);
      if (!donorId || thankingDonorIds.has(donorId)) return;

      haptics.light();
      setThankingDonorIds((prev) => new Set(prev).add(donorId));

      try {
        const res: any = await donorApi.sendThankYou(donorId);

        // Mark as thanked first so the UI never depends on the response shape.
        setThankedDonorIds((prev) => {
          const next = new Map(prev);
          next.set(donorId, Date.now());
          persistThankedIds(next);
          return next;
        });
        haptics.success();

        const recipient = res?.data?.recipient ?? res?.data?.data?.recipient;
        toast.success(`Thank-you sent to ${donor.name}!`, {
          description: recipient ? `Delivered to ${recipient}` : "Email delivered",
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
              onClick: () => navigate(`/dashboard/donors/${donorId}`),
            },
          });
        } else if (status === 401) {
          toast.error("Session expired — please log in again.");
        } else {
          toast.error(
            data?.error || data?.message || err?.message || "Failed to send thank-you. Check your network."
          );
        }
      } finally {
        setThankingDonorIds((prev) => {
          const next = new Set(prev);
          next.delete(donorId);
          return next;
        });
      }
    },
    [thankingDonorIds, haptics, navigate]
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

  // const { data: trends = [], refetch: refetchTrends } = useQuery({
  const { data: trends = [], isPlaceholderData: trendsStale, refetch: refetchTrends } = useQuery({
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

  /* ── Entrance (desktop). Runs on fresh load or after cache expiry. Tab & route switches
        within the 5-minute cache period immediately reveal the final content without
        replaying animations. The mobile hero animates itself (see MobileHero). ── */
  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root || isLoading) return;

    // Check if within cache window and not an explicit refresh
    const lastAnim = Number(sessionStorage.getItem(ANIM_CACHE_KEY) || 0);
    const isCached = !isRefreshing && Date.now() - lastAnim < ANIM_CACHE_DURATION;

    if (isCached || prefersReducedMotion() || document.documentElement.classList.contains("vt-fade")) {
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

  /* Backend trend buckets → chart rows (week: daily, month: backend weekly buckets) */
  const trendRows = useMemo<TrendRow[]>(() => {
    // While the other range loads, `trends` is still that range's data: shape it as that range.
    const range: Timeframe = trendsStale ? (selectedTimeframe === "week" ? "month" : "week") : selectedTimeframe;
    const points: DashboardTrendPoint[] = trends && trends.length > 0 ? trends : [];
    if (!points.length) return [];

    const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const parseDate = (v: unknown): Date | null => {
      if (!v) return null;
      const s = String(v);
      // Date-only strings parse as local time to avoid the UTC off-by-one.
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
      const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
      return Number.isNaN(d.getTime()) ? null : d;
    };

    const dayName = (p: DashboardTrendPoint): string => {
      const raw = String(p.name ?? p.label ?? "").trim();
      const hit = DAY_NAMES.find((d) => raw.toLowerCase().startsWith(d.toLowerCase()));
      if (hit) return hit;
      for (const src of [p.startDate, p.date, p.name, p.label]) {
        const d = parseDate(src);
        if (d) return DAY_NAMES[d.getDay()];
      }
      return raw || "—";
    };

    const toRow = (name: string, p: DashboardTrendPoint): TrendRow => ({
      name,
      amount: p.amount || 0,
      monetary: p.monetary || 0,
      inKind: p.inKind || 0,
    });

    // if (selectedTimeframe === "week") {
    if (range === "week") {
      return points.slice(-7).map((p) => toRow(dayName(p), p));
    }

    // Month: backend already sends weekly buckets.
    if (points.length <= 6) {
      return points.map((p, i) =>
        toRow(p.name && /week/i.test(p.name) ? p.name : `Week ${i + 1}`, p)
      );
    }

    // Fallback: daily points, group into 7s.
    const buckets: TrendRow[] = [];
    for (let i = 0; i < points.length; i += 7) {
      const slice = points.slice(i, i + 7);
      buckets.push({
        name: `Week ${buckets.length + 1}`,
        amount: slice.reduce((s, p) => s + (p.amount || 0), 0),
        monetary: slice.reduce((s, p) => s + (p.monetary || 0), 0),
        inKind: slice.reduce((s, p) => s + (p.inKind || 0), 0),
      });
    }
    return buckets;
  // }, [trends, selectedTimeframe]);
  }, [trends, selectedTimeframe, trendsStale]);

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
      const donorId = normaliseDonorId(donor._id, donor.id, i);
      const thankyState = deriveThankyState(donor, thankedDonorIds, thankingDonorIds);
      return (
        <DonorRow
          key={donorId}
          donor={donor}
          index={i}
          leaderTotal={lead}
          thankyState={thankyState}
          onThank={handleThankDonor}
        />
      );
    });

  const expLeader = topDonorsExp[0];
  const expLeaderTotal: number = expLeader?.totalDonated ?? expLeader?.totalAmount ?? 0;

  return (
    <div
      ref={containerRef}
      className="ops ops-page mx-auto min-h-full w-full max-w-[1400px] px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 sm:px-8 lg:px-12"
    >
      <OpsStyle />

      <div className="ops-first">
        {/* Below lg: the mobile hero. The top line and sentence hero that follow are hidden
            below lg by `.ops-first > :not(.ops-mh)`, and untouched at lg and up. */}
        <MobileHero
          firstName={firstName}
          timeframe={selectedTimeframe}
          onTimeframe={(t) => {
            haptics.light();
            setSelectedTimeframe(t);
          }}
          amount={periodAmount}
          donors={activeDonors}
          families={families}
          urgent={urgentCount}
          retention={typeof retention === "number" ? retention : undefined}
          series={trendRows}
          donateUrl={donateUrl}
          lastSynced={lastSynced}
          syncing={isRefreshing}
          onSync={() => {
            haptics.light();
            handleRefresh();
          }}
          onScrubTick={() => haptics.light()}
        />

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
            <div className="mt-8 sm:mt-12 flex flex-wrap items-center gap-3.5 sm:gap-4">
              <Link to={donateUrl} className="ops-btn">
                <Plus className="w-4 h-4" />
                <span>Record donation</span>
              </Link>
            </div>
          </div>

          {typeof retention === "number" && (
            <div className="hidden lg:block lg:col-span-4 lg:translate-y-6 lg:justify-self-end">
              <Retention value={retention} />
            </div>
          )}
        </section>
      </div>

      {/* ── Body: unboxed, deliberately off-grid ── */}
      <div className="grid grid-cols-1 gap-y-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-36">
        <GivingSection rows={trendRows} timeframe={selectedTimeframe} onTimeframe={setSelectedTimeframe} />

        {/* Urgent: hidden below lg, the mobile hero's urgent row is the entry point there */}
        <section data-reveal aria-labelledby="ops-urgent-h" className="hidden lg:block lg:col-span-4 lg:col-start-9 lg:mt-28">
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
                <div className="ops rounded-md">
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
                <div className="ops rounded-md">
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
                <div className="ops rounded-md">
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