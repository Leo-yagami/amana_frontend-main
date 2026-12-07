// // import React, {
// //   useCallback,
// //   useEffect,
// //   useRef,
// //   useState,
// // } from "react";
// // import { ChevronDown, Loader2, CheckCircle2 } from "lucide-react";

// // export interface HoldToLoadSentinelProps {
// //   activePage: number;
// //   totalPages: number;
// //   totalCount: number;
// //   resourceName?: string;
// //   isLoadingMore: boolean;
// //   onLoadMore: () => void;
// //   scrollContainerRef?: React.RefObject<HTMLElement | null>;
// //   holdDurationMs?: number;
// //   className?: string;
// // }

// // /**
// //  * Pure helper: Computes circumference and stroke-dashoffset for circular ring progress.
// //  */
// // export function computeHoldStrokeDashoffset(progress: number, radius = 14) {
// //   const circumference = 2 * Math.PI * radius;
// //   const clampedProgress = Math.max(0, Math.min(1, progress));
// //   const strokeDashoffset = circumference * (1 - clampedProgress);
// //   return { circumference, strokeDashoffset, clampedProgress };
// // }

// // /**
// //  * Pure helper: Resolves current visual state of the hold sentinel.
// //  */
// // export function getHoldSentinelStatus(
// //   activePage: number,
// //   totalPages: number,
// //   isLoadingMore: boolean,
// //   progress: number
// // ): "idle" | "holding" | "loading" | "complete" {
// //   if (totalPages > 0 && activePage >= totalPages) return "complete";
// //   if (isLoadingMore) return "loading";
// //   if (progress > 0) return "holding";
// //   return "idle";
// // }

// // export const HoldToLoadSentinel: React.FC<HoldToLoadSentinelProps> = ({
// //   activePage,
// //   totalPages,
// //   totalCount,
// //   resourceName = "records",
// //   isLoadingMore,
// //   onLoadMore,
// //   scrollContainerRef,
// //   holdDurationMs = 800,
// //   className = "",
// // }) => {
// //   const sentinelRef = useRef<HTMLDivElement>(null);
// //   const [progress, setProgress] = useState(0);
// //   const [isPressing, setIsPressing] = useState(false);
// //   const holdStartTimeRef = useRef<number | null>(null);
// //   const lastWheelTimeRef = useRef<number>(0);
// //   const rafRef = useRef<number | null>(null);
// //   const decayRafRef = useRef<number | null>(null);

// //   const radius = 14;
// //   const { circumference, strokeDashoffset } = computeHoldStrokeDashoffset(progress, radius);
// //   const status = getHoldSentinelStatus(activePage, totalPages, isLoadingMore, progress);

// //   const triggerLoad = useCallback(() => {
// //     if (isLoadingMore || activePage >= totalPages) return;
// //     setProgress(1);
// //     holdStartTimeRef.current = null;
// //     if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
// //       try {
// //         navigator.vibrate(20);
// //       } catch {
// //         // Ignore haptic failures
// //       }
// //     }
// //     onLoadMore();
// //   }, [isLoadingMore, activePage, totalPages, onLoadMore]);

// //   // Handle press-and-hold (pointer/touch)
// //   useEffect(() => {
// //     if (!isPressing || status === "loading" || status === "complete") {
// //       return;
// //     }

// //     const startTime = Date.now();
// //     holdStartTimeRef.current = startTime;

// //     const tick = () => {
// //       const elapsed = Date.now() - startTime;
// //       const nextProgress = Math.min(1, elapsed / holdDurationMs);
// //       setProgress(nextProgress);

// //       if (nextProgress >= 1) {
// //         triggerLoad();
// //       } else {
// //         rafRef.current = requestAnimationFrame(tick);
// //       }
// //     };

// //     rafRef.current = requestAnimationFrame(tick);

// //     return () => {
// //       if (rafRef.current) cancelAnimationFrame(rafRef.current);
// //     };
// //   }, [isPressing, holdDurationMs, triggerLoad, status]);

// //   // Smooth decay when press releases before 100%
// //   useEffect(() => {
// //     if (!isPressing && progress > 0 && progress < 1 && !isLoadingMore) {
// //       const startDecay = () => {
// //         setProgress((prev) => {
// //           const next = Math.max(0, prev - 0.08);
// //           if (next > 0) {
// //             decayRafRef.current = requestAnimationFrame(startDecay);
// //           }
// //           return next;
// //         });
// //       };
// //       decayRafRef.current = requestAnimationFrame(startDecay);
// //       return () => {
// //         if (decayRafRef.current) cancelAnimationFrame(decayRafRef.current);
// //       };
// //     }
// //   }, [isPressing, progress, isLoadingMore]);

// //   // Reset progress when loading completes
// //   useEffect(() => {
// //     if (!isLoadingMore) {
// //       setProgress(0);
// //       holdStartTimeRef.current = null;
// //     }
// //   }, [isLoadingMore]);

// //   // Wheel listener for holding down at the bottom of the scroll container
// //   useEffect(() => {
// //     if (status === "loading" || status === "complete") return;

// //     const getContainer = (): HTMLElement | Window | null => {
// //       if (scrollContainerRef?.current) return scrollContainerRef.current;
// //       if (sentinelRef.current) {
// //         const overflowParent = sentinelRef.current.closest(".overflow-y-auto") as HTMLElement | null;
// //         if (overflowParent) return overflowParent;
// //       }
// //       return typeof window !== "undefined" ? window : null;
// //     };

// //     const target = getContainer();
// //     if (!target) return;

// //     let wheelHoldTimer: number | null = null;

// //     const onWheel = (e: Event) => {
// //       const wheelEvent = e as WheelEvent;
// //       if (wheelEvent.deltaY <= 0) {
// //         // Scrolling up resets
// //         holdStartTimeRef.current = null;
// //         setProgress(0);
// //         return;
// //       }

// //       // Check if at the bottom
// //       let isAtBottom = false;
// //       if (target === window) {
// //         const doc = document.documentElement;
// //         isAtBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 24;
// //       } else {
// //         const el = target as HTMLElement;
// //         isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
// //       }

// //       if (!isAtBottom) return;

// //       lastWheelTimeRef.current = Date.now();

// //       if (holdStartTimeRef.current === null) {
// //         holdStartTimeRef.current = Date.now();
// //       }

// //       const elapsed = Date.now() - holdStartTimeRef.current;
// //       const nextProgress = Math.min(1, elapsed / holdDurationMs);
// //       setProgress(nextProgress);

// //       if (nextProgress >= 1) {
// //         triggerLoad();
// //       } else {
// //         // If user stops scrolling for 300ms, start decay
// //         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
// //         wheelHoldTimer = window.setTimeout(() => {
// //           holdStartTimeRef.current = null;
// //           // Trigger decay
// //           setIsPressing(false);
// //         }, 320);
// //       }
// //     };

// //     target.addEventListener("wheel", onWheel, { passive: true });

// //     return () => {
// //       target.removeEventListener("wheel", onWheel);
// //       if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
// //     };
// //   }, [scrollContainerRef, status, holdDurationMs, triggerLoad]);

// //   if (status === "complete") {
// //     return (
// //       <div
// //         ref={sentinelRef}
// //         className={`py-8 flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60 text-xs font-mono select-none ${className}`}
// //       >
// //         <div className="flex items-center gap-1.5 text-emerald-500/80">
// //           <CheckCircle2 className="w-4 h-4" />
// //           <span className="font-sans font-medium text-xs text-foreground/80">All {resourceName} loaded</span>
// //         </div>
// //         <span className="text-[11px] text-muted-foreground/50">
// //           {totalCount} total entries rendered
// //         </span>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div
// //       ref={sentinelRef}
// //       className={`py-6 flex flex-col items-center justify-center gap-2.5 select-none ${className}`}
// //     >
// //       <button
// //         type="button"
// //         onPointerDown={() => setIsPressing(true)}
// //         onPointerUp={() => setIsPressing(false)}
// //         onPointerLeave={() => setIsPressing(false)}
// //         onPointerCancel={() => setIsPressing(false)}
// //         onClick={() => {
// //           // Fallback direct click allows instant loading
// //           triggerLoad();
// //         }}
// //         disabled={isLoadingMore}
// //         aria-label={`Hold to load page ${activePage + 1} of ${totalPages}`}
// //         className="group relative flex items-center justify-center w-11 h-11 rounded-full outline-none transition-transform duration-200 active:scale-95 focus-visible:ring-2 focus-visible:ring-emerald-500/50"
// //       >
// //         {/* Background pill glow */}
// //         <div className="absolute inset-0 rounded-full bg-card/80 border border-border/60 shadow-sm backdrop-blur-md transition-all duration-200 group-hover:border-emerald-500/30 group-hover:shadow-[0_0_12px_rgba(16,185,129,0.15)]" />

// //         {/* Circular progress SVG */}
// //         <svg
// //           className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
// //           viewBox="0 0 36 36"
// //           aria-hidden="true"
// //         >
// //           {/* Subtle track */}
// //           <circle
// //             cx="18"
// //             cy="18"
// //             r={radius}
// //             fill="none"
// //             stroke="currentColor"
// //             strokeWidth="2.5"
// //             className="text-border/40"
// //           />
// //           {/* Progress fill */}
// //           <circle
// //             cx="18"
// //             cy="18"
// //             r={radius}
// //             fill="none"
// //             stroke="url(#hold-sentinel-gradient)"
// //             strokeWidth="2.75"
// //             strokeLinecap="round"
// //             strokeDasharray={circumference}
// //             strokeDashoffset={strokeDashoffset}
// //             className="transition-[stroke-dashoffset] duration-75 ease-out"
// //           />
// //           <defs>
// //             <linearGradient id="hold-sentinel-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
// //               <stop offset="0%" stopColor="#34d399" />
// //               <stop offset="100%" stopColor="#059669" />
// //             </linearGradient>
// //           </defs>
// //         </svg>

// //         {/* Center icon / spinner */}
// //         <div className="relative z-10 flex items-center justify-center text-muted-foreground transition-colors duration-200 group-hover:text-emerald-500">
// //           {isLoadingMore ? (
// //             <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
// //           ) : (
// //             <ChevronDown
// //               className={`w-4 h-4 transition-transform duration-200 ${
// //                 progress > 0 ? "text-emerald-500 scale-110 translate-y-0.5" : "text-muted-foreground"
// //               }`}
// //             />
// //           )}
// //         </div>
// //       </button>

// //       {/* Instructional caption */}
// //       <div className="flex flex-col items-center gap-0.5 text-center pointer-events-none">
// //         <span className="text-xs font-mono font-medium tracking-wide text-muted-foreground">
// //           {isLoadingMore ? (
// //             <span className="text-emerald-500 animate-pulse">Loading {resourceName}...</span>
// //           ) : progress > 0 ? (
// //             <span className="text-emerald-500 font-semibold">
// //               Keep holding ({Math.round(progress * 100)}%)
// //             </span>
// //           ) : (
// //             <span>Hold on scroll down to load more</span>
// //           )}
// //         </span>
// //         <span className="text-[10px] text-muted-foreground/50 font-mono">
// //           Page {activePage} of {totalPages}
// //         </span>
// //       </div>
// //     </div>
// //   );
// // };

// import React, {
//   useCallback,
//   useEffect,
//   useId,
//   useRef,
//   useState,
// } from "react";
// import { ChevronDown, Loader2, CheckCircle2 } from "lucide-react";

// export interface HoldToLoadSentinelProps {
//   activePage: number;
//   totalPages: number;
//   totalCount: number;
//   resourceName?: string;
//   isLoadingMore: boolean;
//   onLoadMore: () => void;
//   scrollContainerRef?: React.RefObject<HTMLElement | null>;
//   holdDurationMs?: number;
//   className?: string;
// }

// /**
//  * Pure helper: Computes circumference and stroke-dashoffset for circular ring progress.
//  */
// export function computeHoldStrokeDashoffset(progress: number, radius = 14) {
//   const circumference = 2 * Math.PI * radius;
//   const clampedProgress = Math.max(0, Math.min(1, progress));
//   const strokeDashoffset = circumference * (1 - clampedProgress);
//   return { circumference, strokeDashoffset, clampedProgress };
// }

// /**
//  * Pure helper: Resolves current visual state of the hold sentinel.
//  */
// export function getHoldSentinelStatus(
//   activePage: number,
//   totalPages: number,
//   isLoadingMore: boolean,
//   progress: number
// ): "idle" | "holding" | "loading" | "complete" {
//   if (totalPages > 0 && activePage >= totalPages) return "complete";
//   if (isLoadingMore) return "loading";
//   if (progress > 0) return "holding";
//   return "idle";
// }

// /* ────────────────────────────────────────────────────────────────────────────
//  * Styles — Machined Tension Gate & Architectural EOF Seal
//  * ──────────────────────────────────────────────────────────────────────────── */

// const HLS_CSS = `
// .hls-root {
//   --hls-ease: cubic-bezier(0.22, 1, 0.36, 1);
//   --hls-surface: rgba(255, 255, 255, 0.88);
//   --hls-border: rgba(15, 23, 42, 0.12);
//   --hls-border-active: rgba(16, 185, 129, 0.45);
//   --hls-inner-hi: rgba(255, 255, 255, 0.92);
//   --hls-well: rgba(15, 23, 42, 0.05);
//   --hls-keycap: rgba(15, 23, 42, 0.06);
//   --hls-shadow: rgba(15, 23, 42, 0.07);
// }

// .dark .hls-root {
//   --hls-surface: rgba(11, 15, 23, 0.86);
//   --hls-border: rgba(255, 255, 255, 0.12);
//   --hls-border-active: rgba(16, 185, 129, 0.5);
//   --hls-inner-hi: rgba(255, 255, 255, 0.08);
//   --hls-well: rgba(0, 0, 0, 0.42);
//   --hls-keycap: rgba(255, 255, 255, 0.07);
//   --hls-shadow: rgba(0, 0, 0, 0.45);
// }

// .hls-capsule {
//   position: relative;
//   display: inline-flex;
//   align-items: center;
//   gap: 12px;
//   height: 48px;
//   padding: 0 12px 0 8px;
//   border-radius: 14px;
//   background: var(--hls-surface);
//   backdrop-filter: blur(16px) saturate(160%);
//   -webkit-backdrop-filter: blur(16px) saturate(160%);
//   box-shadow:
//     0 0 0 1px var(--hls-border),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 10px 26px -6px var(--hls-shadow);
//   transition:
//     transform 160ms var(--hls-ease),
//     box-shadow 200ms ease,
//     background-color 200ms ease;
//   overflow: hidden;
// }

// .hls-capsule:hover:not(:disabled) {
//   box-shadow:
//     0 0 0 1px color-mix(in srgb, var(--hls-border) 60%, currentColor),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 32px -6px var(--hls-shadow);
// }

// .hls-capsule[data-status="holding"],
// .hls-capsule[data-status="loading"] {
//   box-shadow:
//     0 0 0 1px var(--hls-border-active),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 34px -6px rgba(16, 185, 129, 0.16);
// }

// .hls-capsule:active:not(:disabled) {
//   transform: scale(0.985);
// }

// /* Recessed rotary tension well */
// .hls-dial-well {
//   position: relative;
//   width: 34px;
//   height: 34px;
//   border-radius: 10px;
//   background: var(--hls-well);
//   box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
//   display: grid;
//   place-items: center;
//   flex: none;
// }

// /* Bottom laser tension bar inside capsule */
// .hls-laser-track {
//   position: absolute;
//   left: 0;
//   right: 0;
//   bottom: 0;
//   height: 2px;
//   background: transparent;
//   overflow: hidden;
//   pointer-events: none;
// }

// .hls-laser-fill {
//   width: 100%;
//   height: 100%;
//   background: rgb(16 185 129);
//   transform-origin: left center;
//   transition: transform 60ms linear;
// }

// /* Right-side keycap badge */
// .hls-badge {
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
//   height: 24px;
//   min-width: 54px;
//   padding: 0 7px;
//   border-radius: 7px;
//   background: var(--hls-keycap);
//   border: 1px solid var(--hls-border);
//   box-shadow: inset 0 1px 0 var(--hls-inner-hi);
//   font-size: 10px;
//   font-weight: 700;
//   letter-spacing: 0.04em;
//   transition: color 150ms ease, border-color 150ms ease, background-color 150ms ease;
// }

// .hls-capsule[data-status="holding"] .hls-badge,
// .hls-capsule[data-status="loading"] .hls-badge {
//   color: rgb(16 185 129);
//   border-color: rgba(16, 185, 129, 0.35);
//   background: rgba(16, 185, 129, 0.08);
// }

// @media (prefers-reduced-motion: reduce) {
//   .hls-capsule,
//   .hls-laser-fill {
//     transition: none;
//   }
// }
// `;

// export const HoldToLoadSentinel: React.FC<HoldToLoadSentinelProps> = ({
//   activePage,
//   totalPages,
//   totalCount,
//   resourceName = "records",
//   isLoadingMore,
//   onLoadMore,
//   scrollContainerRef,
//   holdDurationMs = 800,
//   className = "",
// }) => {
//   const uid = useId().replace(/:/g, "");
//   const gradId = `hold-sentinel-gradient-${uid}`;

//   const sentinelRef = useRef<HTMLDivElement>(null);
//   const [progress, setProgress] = useState(0);
//   const [isPressing, setIsPressing] = useState(false);
//   const [isWheelHolding, setIsWheelHolding] = useState(false);

//   const holdStartTimeRef = useRef<number | null>(null);
//   const triggeredByHoldRef = useRef(false);
//   const rafRef = useRef<number | null>(null);
//   const decayRafRef = useRef<number | null>(null);

//   const radius = 14;
//   const { circumference, strokeDashoffset } = computeHoldStrokeDashoffset(isLoadingMore ? 1 : progress, radius);
//   const status = getHoldSentinelStatus(activePage, totalPages, isLoadingMore, progress);
//   const isEngaged = isPressing || isWheelHolding;

//   const triggerLoad = useCallback(() => {
//     if (isLoadingMore || activePage >= totalPages) return;
//     setProgress(1);
//     setIsPressing(false);
//     setIsWheelHolding(false);
//     holdStartTimeRef.current = null;
//     if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
//       try {
//         navigator.vibrate(16);
//       } catch {
//         // Ignore haptic failures
//       }
//     }
//     onLoadMore();
//   }, [isLoadingMore, activePage, totalPages, onLoadMore]);

//   // Handle pointer/touch press-and-hold
//   useEffect(() => {
//     if (!isPressing || status === "loading" || status === "complete") {
//       return;
//     }

//     if (decayRafRef.current) {
//       cancelAnimationFrame(decayRafRef.current);
//       decayRafRef.current = null;
//     }

//     const startOffset = progress * holdDurationMs;
//     const startTime = Date.now() - startOffset;
//     holdStartTimeRef.current = startTime;

//     const tick = () => {
//       const elapsed = Date.now() - startTime;
//       const nextProgress = Math.min(1, elapsed / holdDurationMs);
//       setProgress(nextProgress);

//       if (nextProgress >= 1) {
//         triggeredByHoldRef.current = true;
//         triggerLoad();
//       } else {
//         rafRef.current = requestAnimationFrame(tick);
//       }
//     };

//     rafRef.current = requestAnimationFrame(tick);

//     return () => {
//       if (rafRef.current) cancelAnimationFrame(rafRef.current);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isPressing, holdDurationMs, triggerLoad, status]);

//   // Smooth spring-back decay ONLY when neither pointer nor wheel is actively holding
//   useEffect(() => {
//     if (!isEngaged && progress > 0 && progress < 1 && !isLoadingMore) {
//       const startDecay = () => {
//         setProgress((prev) => {
//           const next = Math.max(0, prev - 0.075);
//           if (next > 0) {
//             decayRafRef.current = requestAnimationFrame(startDecay);
//           }
//           return next;
//         });
//       };
//       decayRafRef.current = requestAnimationFrame(startDecay);
//       return () => {
//         if (decayRafRef.current) cancelAnimationFrame(decayRafRef.current);
//       };
//     }
//   }, [isEngaged, progress, isLoadingMore]);

//   // Reset progress when loading finishes
//   useEffect(() => {
//     if (!isLoadingMore) {
//       setProgress(0);
//       setIsWheelHolding(false);
//       holdStartTimeRef.current = null;
//     }
//   }, [isLoadingMore]);

//   // Wheel listener for holding down at the bottom of the scroll container
//   useEffect(() => {
//     if (status === "loading" || status === "complete") return;

//     const getContainer = (): HTMLElement | Window | null => {
//       if (scrollContainerRef?.current) return scrollContainerRef.current;
//       if (sentinelRef.current) {
//         const overflowParent = sentinelRef.current.closest(
//           ".overflow-y-auto"
//         ) as HTMLElement | null;
//         if (overflowParent) return overflowParent;
//       }
//       return typeof window !== "undefined" ? window : null;
//     };

//     const target = getContainer();
//     if (!target) return;

//     let wheelHoldTimer: number | null = null;

//     const onWheel = (e: Event) => {
//       const wheelEvent = e as WheelEvent;
//       if (wheelEvent.deltaY <= 0) {
//         holdStartTimeRef.current = null;
//         setIsWheelHolding(false);
//         setProgress(0);
//         return;
//       }

//       let isAtBottom = false;
//       if (target === window) {
//         const doc = document.documentElement;
//         isAtBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 24;
//       } else {
//         const el = target as HTMLElement;
//         isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
//       }

//       if (!isAtBottom) return;

//       if (decayRafRef.current) {
//         cancelAnimationFrame(decayRafRef.current);
//         decayRafRef.current = null;
//       }

//       setIsWheelHolding(true);

//       if (holdStartTimeRef.current === null) {
//         holdStartTimeRef.current = Date.now();
//       }

//       const elapsed = Date.now() - holdStartTimeRef.current;
//       const nextProgress = Math.min(1, elapsed / holdDurationMs);
//       setProgress(nextProgress);

//       if (nextProgress >= 1) {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         triggerLoad();
//       } else {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         wheelHoldTimer = window.setTimeout(() => {
//           holdStartTimeRef.current = null;
//           setIsWheelHolding(false);
//         }, 260);
//       }
//     };

//     target.addEventListener("wheel", onWheel, { passive: true });

//     return () => {
//       target.removeEventListener("wheel", onWheel);
//       if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//     };
//   }, [scrollContainerRef, status, holdDurationMs, triggerLoad]);

//   const nextPageFormatted = String(Math.min(totalPages, activePage + 1)).padStart(2, "0");
//   const activePageFormatted = String(activePage).padStart(2, "0");
//   const totalPagesFormatted = String(totalPages).padStart(2, "0");
//   const pct = Math.round(progress * 100);

//   /* ── Complete State: Architectural End-of-Ledger (EOF) Seal ────────────── */
//   if (status === "complete") {
//     return (
//       <>
//         <style>{HLS_CSS}</style>
//         <div
//           ref={sentinelRef}
//           className={`hls-root py-6 px-5 flex items-center justify-between gap-4 text-xs font-mono select-none ${className}`}
//         >
//           {/* Left: EOF Keycap */}
//           <div className="inline-flex items-center gap-2 shrink-0">
//             <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
//               <CheckCircle2 className="w-3 h-3" />
//               <span>EOF</span>
//             </span>
//             <span className="font-sans font-medium text-xs text-foreground/80">
//               All {resourceName} loaded
//             </span>
//           </div>

//           {/* Center: Calibrated Vernier Rule */}
//           <div className="relative flex-1 flex items-center" aria-hidden="true">
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//             <div className="w-full h-px bg-gradient-to-r from-border/80 via-border/30 to-border/80 dark:from-white/15 dark:via-white/[0.05] dark:to-white/15" />
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//           </div>

//           {/* Right: Total Count Telemetry */}
//           <span className="text-[11px] font-mono tracking-wider uppercase text-muted-foreground/70 tabular-nums shrink-0">
//             {totalCount} total entries rendered
//           </span>
//         </div>
//       </>
//     );
//   }

//   /* ── Active / Holding / Loading State: Machined Tension Coupling ───────── */
//   return (
//     <>
//       <style>{HLS_CSS}</style>
//       <div
//         ref={sentinelRef}
//         className={`hls-root py-5 px-5 flex items-center justify-between gap-4 select-none ${className}`}
//       >
//         {/* Left Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="absolute inset-y-0 right-0 w-full bg-emerald-500 origin-right transition-transform duration-75 ease-out"
//               style={{ transform: `scaleX(${isLoadingMore ? 1 : progress})` }}
//             />
//           </div>
//         </div>

//         {/* Central Machined Tension Capsule */}
//         <button
//           type="button"
//           data-status={status}
//           onPointerDown={() => {
//             triggeredByHoldRef.current = false;
//             setIsPressing(true);
//           }}
//           onPointerUp={() => setIsPressing(false)}
//           onPointerLeave={() => setIsPressing(false)}
//           onPointerCancel={() => setIsPressing(false)}
//           onClick={() => {
//             if (triggeredByHoldRef.current) {
//               triggeredByHoldRef.current = false;
//               return;
//             }
//             triggerLoad();
//           }}
//           disabled={isLoadingMore}
//           aria-label={`Hold to load page ${activePage + 1} of ${totalPages}`}
//           className="hls-capsule group outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-wait mx-auto sm:mx-0"
//         >
//           {/* Recessed Rotary Tension Gauge */}
//           <div className="hls-dial-well">
//             <svg
//               className="w-full h-full -rotate-90 pointer-events-none"
//               viewBox="0 0 36 36"
//               aria-hidden="true"
//             >
//               <defs>
//                 <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
//                   <stop offset="0%" stopColor="rgb(52 211 153)" />
//                   <stop offset="100%" stopColor="rgb(16 185 129)" />
//                 </linearGradient>
//               </defs>

//               {/* Micro vernier graduation ring */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r="11"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1"
//                 strokeDasharray="1 4.76"
//                 className="text-foreground/15"
//               />

//               {/* Outer track */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 className="text-border/50 dark:text-white/10"
//               />

//               {/* Tension progress arc */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke={`url(#${gradId})`}
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeDasharray={circumference}
//                 strokeDashoffset={strokeDashoffset}
//                 className="transition-[stroke-dashoffset] duration-75 ease-out"
//               />
//             </svg>

//             {/* Center Mechanical Core */}
//             <div className="absolute inset-0 flex items-center justify-center text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
//               {isLoadingMore ? (
//                 <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
//               ) : (
//                 <ChevronDown
//                   className={`w-3.5 h-3.5 transition-transform duration-150 ${
//                     progress > 0
//                       ? "text-emerald-500 translate-y-0.5 scale-110"
//                       : "text-muted-foreground group-hover:translate-y-0.5"
//                   }`}
//                 />
//               )}
//             </div>
//           </div>

//           {/* Telemetry Readout Column */}
//           <div className="flex flex-col items-start justify-center text-left min-w-[176px] pointer-events-none">
//             <span className="text-[11px] font-mono font-semibold tracking-tight text-foreground leading-tight">
//               {isLoadingMore ? (
//                 <span className="text-emerald-600 dark:text-emerald-400">
//                   Loading {resourceName}...
//                 </span>
//               ) : progress > 0 ? (
//                 <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
//                   Keep holding ({pct}%)
//                 </span>
//               ) : (
//                 <span>Hold on scroll down to load more</span>
//               )}
//             </span>

//             <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-mono text-muted-foreground/70 tabular-nums leading-none">
//               <span>
//                 Page {activePage} of {totalPages}
//               </span>
//               <span aria-hidden="true" className="opacity-40">
//                 •
//               </span>
//               <span aria-hidden="true" className="uppercase tracking-wider">
//                 {activePageFormatted}/{totalPagesFormatted}
//               </span>
//             </div>
//           </div>

//           {/* Right Keycap Badge: Next Batch Target or Live Tension % */}
//           <div className="hls-badge font-mono tabular-nums pointer-events-none" aria-hidden="true">
//             {isLoadingMore
//               ? "SYNC"
//               : progress > 0
//               ? `${String(pct).padStart(2, "0")}%`
//               : `→ PG ${nextPageFormatted}`}
//           </div>

//           {/* Bottom Laser Tension Bar */}
//           <div className="hls-laser-track" aria-hidden="true">
//             <div
//               className="hls-laser-fill"
//               style={{ transform: `scaleX(${isLoadingMore ? 1 : progress})` }}
//             />
//           </div>
//         </button>

//         {/* Right Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="absolute inset-y-0 left-0 w-full bg-emerald-500 origin-left transition-transform duration-75 ease-out"
//               style={{ transform: `scaleX(${isLoadingMore ? 1 : progress})` }}
//             />
//           </div>
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//         </div>
//       </div>
//     </>
//   );
// };

// export default HoldToLoadSentinel;
// import React, {
//   useCallback,
//   useEffect,
//   useId,
//   useRef,
//   useState,
// } from "react";
// import { ChevronDown, CheckCircle2, RotateCcw } from "lucide-react";

// export interface HoldToLoadSentinelProps {
//   activePage: number;
//   totalPages: number;
//   totalCount: number;
//   resourceName?: string;
//   isLoadingMore: boolean;
//   onLoadMore: () => void;
//   scrollContainerRef?: React.RefObject<HTMLElement | null>;
//   holdDurationMs?: number;
//   className?: string;
//   /** The batch never arrived: the capsule becomes a retry control. */
//   loadError?: boolean;
//   onRetry?: () => void;
//   /**
//    * Epoch ms when the in-flight load began. Lets a remounted copy (the exit ghost)
//    * show the same patience state the live capsule was in.
//    */
//   loadingSince?: number | null;
// }

// export type HoldSentinelStatus = "idle" | "holding" | "loading" | "error" | "complete";

// /** After this long in "loading" the capsule admits the network is slow. */
// const SLOW_AFTER_MS = 4000;

// /**
//  * Pure helper: Computes circumference and stroke-dashoffset for circular ring progress.
//  */
// export function computeHoldStrokeDashoffset(progress: number, radius = 14) {
//   const circumference = 2 * Math.PI * radius;
//   const clampedProgress = Math.max(0, Math.min(1, progress));
//   const strokeDashoffset = circumference * (1 - clampedProgress);
//   return { circumference, strokeDashoffset, clampedProgress };
// }

// /**
//  * Pure helper: Resolves current visual state of the hold sentinel.
//  */
// export function getHoldSentinelStatus(
//   activePage: number,
//   totalPages: number,
//   isLoadingMore: boolean,
//   progress: number,
//   hasError = false
// ): HoldSentinelStatus {
//   if (totalPages > 0 && activePage >= totalPages) return "complete";
//   if (hasError) return "error";
//   if (isLoadingMore) return "loading";
//   if (progress > 0) return "holding";
//   return "idle";
// }

// /* ────────────────────────────────────────────────────────────────────────────
//  * Styles — Machined Tension Gate & Architectural EOF Seal
//  *
//  * Waiting is indeterminate motion, all transform/opacity so it survives a busy main thread:
//  *   · .hls-scan        – an arc orbiting the dial (linear spin: constant motion = linear)
//  *   · .hls-laser-scan  – a segment shuttling along the bottom bar (ease-in-out: it moves on screen)
//  *   · .hls-chevron     – a slow 2px nudge, "pulling"
//  * Reduced motion swaps all three for one gentle opacity pulse.
//  * ──────────────────────────────────────────────────────────────────────────── */

// const HLS_CSS = `
// .hls-root {
//   --hls-ease: cubic-bezier(0.22, 1, 0.36, 1);
//   --hls-surface: rgba(255, 255, 255, 0.88);
//   --hls-border: rgba(15, 23, 42, 0.12);
//   --hls-border-active: rgba(16, 185, 129, 0.45);
//   --hls-inner-hi: rgba(255, 255, 255, 0.92);
//   --hls-well: rgba(15, 23, 42, 0.05);
//   --hls-keycap: rgba(15, 23, 42, 0.06);
//   --hls-shadow: rgba(15, 23, 42, 0.07);
// }

// .dark .hls-root {
//   --hls-surface: rgba(11, 15, 23, 0.86);
//   --hls-border: rgba(255, 255, 255, 0.12);
//   --hls-border-active: rgba(16, 185, 129, 0.5);
//   --hls-inner-hi: rgba(255, 255, 255, 0.08);
//   --hls-well: rgba(0, 0, 0, 0.42);
//   --hls-keycap: rgba(255, 255, 255, 0.07);
//   --hls-shadow: rgba(0, 0, 0, 0.45);
// }

// .hls-capsule {
//   position: relative;
//   display: inline-flex;
//   align-items: center;
//   gap: 12px;
//   height: 48px;
//   padding: 0 12px 0 8px;
//   border-radius: 14px;
//   background: var(--hls-surface);
//   backdrop-filter: blur(16px) saturate(160%);
//   -webkit-backdrop-filter: blur(16px) saturate(160%);
//   box-shadow:
//     0 0 0 1px var(--hls-border),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 10px 26px -6px var(--hls-shadow);
//   transition:
//     transform 160ms var(--hls-ease),
//     box-shadow 200ms ease,
//     background-color 200ms ease;
//   overflow: hidden;
// }

// .hls-capsule:hover:not(:disabled) {
//   box-shadow:
//     0 0 0 1px color-mix(in srgb, var(--hls-border) 60%, currentColor),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 32px -6px var(--hls-shadow);
// }

// .hls-capsule[data-status="holding"],
// .hls-capsule[data-status="loading"] {
//   box-shadow:
//     0 0 0 1px var(--hls-border-active),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 34px -6px rgba(16, 185, 129, 0.16);
// }

// /* Waiting a while: the rim warms to amber */
// .hls-capsule[data-status="loading"][data-slow="true"] {
//   box-shadow:
//     0 0 0 1px rgba(245, 158, 11, 0.5),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 34px -6px rgba(245, 158, 11, 0.16);
// }

// /* Gave up waiting: rose rim, whole capsule is the retry button */
// .hls-capsule[data-status="error"] {
//   box-shadow:
//     0 0 0 1px rgba(244, 63, 94, 0.5),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 34px -6px rgba(244, 63, 94, 0.16);
// }

// .hls-capsule:active:not(:disabled) {
//   transform: scale(0.985);
// }

// /* Recessed rotary tension well */
// .hls-dial-well {
//   position: relative;
//   width: 34px;
//   height: 34px;
//   border-radius: 10px;
//   background: var(--hls-well);
//   box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
//   display: grid;
//   place-items: center;
//   flex: none;
// }

// /* Determinate progress arc: dims while we wait, the scan arc takes over */
// .hls-arc {
//   transition: stroke-dashoffset 75ms ease-out, opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-arc {
//   opacity: 0.3;
// }

// /* Indeterminate scan arc */
// .hls-scan {
//   position: absolute;
//   inset: 0;
//   width: 100%;
//   height: 100%;
//   opacity: 0;
//   pointer-events: none;
//   transition: opacity 180ms ease-out;
// }
// .hls-scan-arc {
//   transition: stroke 300ms ease;
// }
// .hls-capsule[data-status="loading"] .hls-scan {
//   opacity: 1;
//   animation: hls-spin 900ms linear infinite;
// }
// .hls-capsule[data-slow="true"] .hls-scan-arc {
//   stroke: rgb(245 158 11);
// }

// .hls-chevron {
//   display: grid;
//   place-items: center;
// }
// .hls-capsule[data-status="loading"] .hls-chevron {
//   animation: hls-nudge 1.2s cubic-bezier(0.65, 0, 0.35, 1) infinite;
// }

// /* Bottom laser: determinate fill (dimmed while waiting) + a shuttle for the wait */
// .hls-laser-track {
//   position: absolute;
//   left: 0;
//   right: 0;
//   bottom: 0;
//   height: 2px;
//   background: transparent;
//   overflow: hidden;
//   pointer-events: none;
// }
// .hls-laser-fill {
//   width: 100%;
//   height: 100%;
//   background: rgb(16 185 129);
//   transform-origin: left center;
//   transition: transform 60ms linear, opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-laser-fill {
//   opacity: 0.2;
// }
// .hls-laser-scan {
//   position: absolute;
//   top: 0;
//   bottom: 0;
//   left: 0;
//   width: 34%;
//   opacity: 0;
//   background: linear-gradient(90deg, transparent, rgb(52 211 153), transparent);
//   transform: translateX(-100%);
//   transition: opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-laser-scan {
//   opacity: 1;
//   animation: hls-shuttle 1.3s cubic-bezier(0.65, 0, 0.35, 1) infinite;
// }
// .hls-capsule[data-slow="true"] .hls-laser-scan {
//   background: linear-gradient(90deg, transparent, rgb(245 158 11), transparent);
// }

// /* Side filaments: full but dim while waiting */
// .hls-filament-fill {
//   position: absolute;
//   inset: 0;
//   background: rgb(16 185 129);
//   transition: transform 75ms ease-out, opacity 180ms ease-out;
// }
// .hls-root[data-status="loading"] .hls-filament-fill {
//   opacity: 0.35;
// }

// /* Right-side keycap badge */
// .hls-badge {
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
//   height: 24px;
//   min-width: 54px;
//   padding: 0 7px;
//   border-radius: 7px;
//   background: var(--hls-keycap);
//   border: 1px solid var(--hls-border);
//   box-shadow: inset 0 1px 0 var(--hls-inner-hi);
//   font-size: 10px;
//   font-weight: 700;
//   letter-spacing: 0.04em;
//   transition: color 150ms ease, border-color 150ms ease, background-color 150ms ease;
// }
// .hls-capsule[data-status="holding"] .hls-badge,
// .hls-capsule[data-status="loading"] .hls-badge {
//   color: rgb(16 185 129);
//   border-color: rgba(16, 185, 129, 0.35);
//   background: rgba(16, 185, 129, 0.08);
// }
// .hls-capsule[data-status="loading"][data-slow="true"] .hls-badge {
//   color: rgb(245 158 11);
//   border-color: rgba(245, 158, 11, 0.4);
//   background: rgba(245, 158, 11, 0.08);
// }
// .hls-capsule[data-status="error"] .hls-badge {
//   color: rgb(244 63 94);
//   border-color: rgba(244, 63, 94, 0.4);
//   background: rgba(244, 63, 94, 0.08);
// }

// /* Title text swaps between states: fade + 3px settle, no exit animation */
// .hls-swap {
//   display: inline-block;
//   animation: hls-swap-in 200ms var(--hls-ease) both;
// }

// @keyframes hls-spin {
//   to { transform: rotate(360deg); }
// }
// @keyframes hls-shuttle {
//   from { transform: translateX(-100%); }
//   to { transform: translateX(300%); }
// }
// @keyframes hls-nudge {
//   0%, 100% { transform: translateY(0); }
//   50% { transform: translateY(2px); }
// }
// @keyframes hls-swap-in {
//   from { opacity: 0; transform: translateY(3px); }
// }
// @keyframes hls-pulse {
//   0%, 100% { opacity: 0.45; }
//   50% { opacity: 1; }
// }

// @media (prefers-reduced-motion: reduce) {
//   .hls-capsule,
//   .hls-laser-fill,
//   .hls-arc,
//   .hls-filament-fill,
//   .hls-scan,
//   .hls-laser-scan {
//     transition: none;
//   }
//   .hls-swap { animation: none; }
//   .hls-capsule[data-status="loading"] .hls-scan {
//     animation: hls-pulse 1.4s ease-in-out infinite;
//   }
//   .hls-capsule[data-status="loading"] .hls-laser-scan {
//     width: 100%;
//     transform: none;
//     animation: hls-pulse 1.4s ease-in-out infinite;
//   }
//   .hls-capsule[data-status="loading"] .hls-chevron { animation: none; }
// }
// `;

// export const HoldToLoadSentinel: React.FC<HoldToLoadSentinelProps> = ({
//   activePage,
//   totalPages,
//   totalCount,
//   resourceName = "records",
//   isLoadingMore,
//   onLoadMore,
//   scrollContainerRef,
//   holdDurationMs = 800,
//   className = "",
//   loadError = false,
//   onRetry,
//   loadingSince = null,
// }) => {
//   const uid = useId().replace(/:/g, "");
//   const gradId = `hold-sentinel-gradient-${uid}`;

//   const sentinelRef = useRef<HTMLDivElement>(null);
//   const [progress, setProgress] = useState(0);
//   const [isPressing, setIsPressing] = useState(false);
//   const [isWheelHolding, setIsWheelHolding] = useState(false);
//   const [slow, setSlow] = useState(
//     () => isLoadingMore && !!loadingSince && Date.now() - loadingSince >= SLOW_AFTER_MS
//   );

//   const holdStartTimeRef = useRef<number | null>(null);
//   const triggeredByHoldRef = useRef(false);
//   const rafRef = useRef<number | null>(null);
//   const decayRafRef = useRef<number | null>(null);

//   const radius = 14;
//   // While loading, the ring reads full, so a remounted copy (the exit ghost) doesn't snap to empty
//   const { circumference, strokeDashoffset } = computeHoldStrokeDashoffset(
//     isLoadingMore ? 1 : progress,
//     radius
//   );
//   const status = getHoldSentinelStatus(activePage, totalPages, isLoadingMore, progress, loadError);
//   const isEngaged = isPressing || isWheelHolding;

//   const nextPageFormatted = String(Math.min(totalPages, activePage + 1)).padStart(2, "0");
//   const activePageFormatted = String(activePage).padStart(2, "0");
//   const totalPagesFormatted = String(totalPages).padStart(2, "0");
//   const pct = Math.round(progress * 100);

//   const triggerLoad = useCallback(() => {
//     if (isLoadingMore || activePage >= totalPages) return;
//     setProgress(1);
//     setIsPressing(false);
//     setIsWheelHolding(false);
//     holdStartTimeRef.current = null;
//     if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
//       try {
//         navigator.vibrate(16);
//       } catch {
//         // Ignore haptic failures
//       }
//     }
//     onLoadMore();
//   }, [isLoadingMore, activePage, totalPages, onLoadMore]);

//   // Patience: after SLOW_AFTER_MS of waiting, say so. Measured from loadingSince so a
//   // remounted copy picks up exactly where the live capsule was.
//   useEffect(() => {
//     if (!isLoadingMore || loadError) {
//       setSlow(false);
//       return;
//     }
//     const elapsed = loadingSince ? Date.now() - loadingSince : 0;
//     if (elapsed >= SLOW_AFTER_MS) {
//       setSlow(true);
//       return;
//     }
//     const id = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS - elapsed);
//     return () => window.clearTimeout(id);
//   }, [isLoadingMore, loadError, loadingSince]);

//   // Handle pointer/touch press-and-hold
//   useEffect(() => {
//     if (!isPressing || status === "loading" || status === "complete" || status === "error") {
//       return;
//     }

//     if (decayRafRef.current) {
//       cancelAnimationFrame(decayRafRef.current);
//       decayRafRef.current = null;
//     }

//     const startOffset = progress * holdDurationMs;
//     const startTime = Date.now() - startOffset;
//     holdStartTimeRef.current = startTime;

//     const tick = () => {
//       const elapsed = Date.now() - startTime;
//       const nextProgress = Math.min(1, elapsed / holdDurationMs);
//       setProgress(nextProgress);

//       if (nextProgress >= 1) {
//         triggeredByHoldRef.current = true;
//         triggerLoad();
//       } else {
//         rafRef.current = requestAnimationFrame(tick);
//       }
//     };

//     rafRef.current = requestAnimationFrame(tick);

//     return () => {
//       if (rafRef.current) cancelAnimationFrame(rafRef.current);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isPressing, holdDurationMs, triggerLoad, status]);

//   // Smooth spring-back decay ONLY when neither pointer nor wheel is actively holding
//   useEffect(() => {
//     if (!isEngaged && progress > 0 && progress < 1 && !isLoadingMore) {
//       const startDecay = () => {
//         setProgress((prev) => {
//           const next = Math.max(0, prev - 0.075);
//           if (next > 0) {
//             decayRafRef.current = requestAnimationFrame(startDecay);
//           }
//           return next;
//         });
//       };
//       decayRafRef.current = requestAnimationFrame(startDecay);
//       return () => {
//         if (decayRafRef.current) cancelAnimationFrame(decayRafRef.current);
//       };
//     }
//   }, [isEngaged, progress, isLoadingMore]);

//   // Reset progress when loading finishes
//   useEffect(() => {
//     if (!isLoadingMore) {
//       setProgress(0);
//       setIsWheelHolding(false);
//       holdStartTimeRef.current = null;
//     }
//   }, [isLoadingMore]);

//   // Wheel listener for holding down at the bottom of the scroll container
//   useEffect(() => {
//     if (status === "loading" || status === "complete" || status === "error") return;

//     const getContainer = (): HTMLElement | Window | null => {
//       if (scrollContainerRef?.current) return scrollContainerRef.current;
//       if (sentinelRef.current) {
//         const overflowParent = sentinelRef.current.closest(
//           ".overflow-y-auto"
//         ) as HTMLElement | null;
//         if (overflowParent) return overflowParent;
//       }
//       return typeof window !== "undefined" ? window : null;
//     };

//     const target = getContainer();
//     if (!target) return;

//     let wheelHoldTimer: number | null = null;

//     const onWheel = (e: Event) => {
//       const wheelEvent = e as WheelEvent;
//       if (wheelEvent.deltaY <= 0) {
//         holdStartTimeRef.current = null;
//         setIsWheelHolding(false);
//         setProgress(0);
//         return;
//       }

//       let isAtBottom = false;
//       if (target === window) {
//         const doc = document.documentElement;
//         isAtBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 24;
//       } else {
//         const el = target as HTMLElement;
//         isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
//       }

//       if (!isAtBottom) return;

//       if (decayRafRef.current) {
//         cancelAnimationFrame(decayRafRef.current);
//         decayRafRef.current = null;
//       }

//       setIsWheelHolding(true);

//       if (holdStartTimeRef.current === null) {
//         holdStartTimeRef.current = Date.now();
//       }

//       const elapsed = Date.now() - holdStartTimeRef.current;
//       const nextProgress = Math.min(1, elapsed / holdDurationMs);
//       setProgress(nextProgress);

//       if (nextProgress >= 1) {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         triggerLoad();
//       } else {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         wheelHoldTimer = window.setTimeout(() => {
//           holdStartTimeRef.current = null;
//           setIsWheelHolding(false);
//         }, 260);
//       }
//     };

//     target.addEventListener("wheel", onWheel, { passive: true });

//     return () => {
//       target.removeEventListener("wheel", onWheel);
//       if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//     };
//   }, [scrollContainerRef, status, holdDurationMs, triggerLoad]);

//   /* ── Complete State: Architectural End-of-Ledger (EOF) Seal ────────────── */
//   if (status === "complete") {
//     return (
//       <>
//         <style>{HLS_CSS}</style>
//         <div
//           ref={sentinelRef}
//           data-status="complete"
//           className={`hls-root py-6 px-5 flex items-center justify-between gap-4 text-xs font-mono select-none ${className}`}
//         >
//           {/* Left: EOF Keycap */}
//           <div className="inline-flex items-center gap-2 shrink-0">
//             <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
//               <CheckCircle2 className="w-3 h-3" />
//               <span>EOF</span>
//             </span>
//             <span className="font-sans font-medium text-xs text-foreground/80">
//               All {resourceName} loaded
//             </span>
//           </div>

//           {/* Center: Calibrated Vernier Rule */}
//           <div className="relative flex-1 flex items-center" aria-hidden="true">
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//             <div className="w-full h-px bg-gradient-to-r from-border/80 via-border/30 to-border/80 dark:from-white/15 dark:via-white/[0.05] dark:to-white/15" />
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//           </div>

//           {/* Right: Total Count Telemetry */}
//           <span className="text-[11px] font-mono tracking-wider uppercase text-muted-foreground/70 tabular-nums shrink-0">
//             {totalCount} total entries rendered
//           </span>
//         </div>
//       </>
//     );
//   }

//   /* ── Active / Holding / Waiting / Failed: Machined Tension Coupling ────── */

//   // Re-key the title only on meaningful state changes, so idle <-> holding doesn't re-animate it
//   const titleKey =
//     status === "error" ? "error" : status === "loading" ? (slow ? "slow" : "loading") : "base";

//   const ariaLabel =
//     status === "error"
//       ? `Couldn't load page ${nextPageFormatted}. Retry`
//       : status === "loading"
//       ? `Loading page ${nextPageFormatted}`
//       : `Hold to load page ${activePage + 1} of ${totalPages}`;

//   const liveMessage =
//     status === "error"
//       ? "Could not load more. Retry is available."
//       : status === "loading"
//       ? slow
//         ? "Slow network, still loading more."
//         : `Loading page ${nextPageFormatted}.`
//       : "";

//   return (
//     <>
//       <style>{HLS_CSS}</style>
//       <div
//         ref={sentinelRef}
//         data-status={status}
//         className={`hls-root py-5 px-5 flex items-center justify-between gap-4 select-none ${className}`}
//       >
//         {/* Left Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="hls-filament-fill origin-right"
//               style={{ transform: `scaleX(${isLoadingMore ? 1 : progress})` }}
//             />
//           </div>
//         </div>

//         {/* Central Machined Tension Capsule */}
//         <button
//           type="button"
//           data-status={status}
//           data-slow={slow && status === "loading" ? "true" : "false"}
//           aria-busy={status === "loading"}
//           onPointerDown={() => {
//             if (status === "error" || status === "loading") return;
//             triggeredByHoldRef.current = false;
//             setIsPressing(true);
//           }}
//           onPointerUp={() => setIsPressing(false)}
//           onPointerLeave={() => setIsPressing(false)}
//           onPointerCancel={() => setIsPressing(false)}
//           onClick={() => {
//             if (status === "error") {
//               onRetry?.();
//               return;
//             }
//             if (triggeredByHoldRef.current) {
//               triggeredByHoldRef.current = false;
//               return;
//             }
//             triggerLoad();
//           }}
//           disabled={status === "loading"}
//           aria-label={ariaLabel}
//           className="hls-capsule group outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-wait mx-auto sm:mx-0"
//         >
//           {/* Recessed Rotary Tension Gauge */}
//           <div className="hls-dial-well">
//             <svg
//               className="w-full h-full -rotate-90 pointer-events-none"
//               viewBox="0 0 36 36"
//               aria-hidden="true"
//             >
//               <defs>
//                 <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
//                   <stop offset="0%" stopColor="rgb(52 211 153)" />
//                   <stop offset="100%" stopColor="rgb(16 185 129)" />
//                 </linearGradient>
//               </defs>

//               {/* Micro vernier graduation ring */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r="11"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1"
//                 strokeDasharray="1 4.76"
//                 className="text-foreground/15"
//               />

//               {/* Outer track */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 className="text-border/50 dark:text-white/10"
//               />

//               {/* Tension progress arc */}
//               <circle
//                 className="hls-arc"
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke={status === "error" ? "rgb(244 63 94)" : `url(#${gradId})`}
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeDasharray={circumference}
//                 strokeDashoffset={strokeDashoffset}
//               />
//             </svg>

//             {/* Waiting: a short arc orbits the dial. Rotating the svg box keeps it on the compositor. */}
//             <svg className="hls-scan" viewBox="0 0 36 36" aria-hidden="true">
//               <circle
//                 className="hls-scan-arc"
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke={`url(#${gradId})`}
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 pathLength={1}
//                 strokeDasharray="0.26 0.74"
//               />
//             </svg>

//             {/* Center Mechanical Core */}
//             <div className="absolute inset-0 flex items-center justify-center text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
//               {status === "error" ? (
//                 <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
//               ) : (
//                 <span className="hls-chevron">
//                   <ChevronDown
//                     className={`w-3.5 h-3.5 transition-transform duration-150 ${
//                       progress > 0
//                         ? "text-emerald-500 translate-y-0.5 scale-110"
//                         : "text-muted-foreground group-hover:translate-y-0.5"
//                     }`}
//                   />
//                 </span>
//               )}
//             </div>
//           </div>

//           {/* Telemetry Readout Column */}
//           <div className="flex flex-col items-start justify-center text-left min-w-[184px] pointer-events-none">
//             <span className="text-[11px] font-mono font-semibold tracking-tight text-foreground leading-tight whitespace-nowrap">
//               <span key={titleKey} className="hls-swap">
//                 {status === "error" ? (
//                   <span className="text-rose-600 dark:text-rose-400">
//                     {`Couldn't load page ${nextPageFormatted}`}
//                   </span>
//                 ) : status === "loading" ? (
//                   slow ? (
//                     <span className="text-amber-600 dark:text-amber-400">Slow network, still trying</span>
//                   ) : (
//                     <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
//                       Fetching page {nextPageFormatted}
//                     </span>
//                   )
//                 ) : progress > 0 ? (
//                   <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
//                     Keep holding ({pct}%)
//                   </span>
//                 ) : (
//                   <span>Hold on scroll down to load more</span>
//                 )}
//               </span>
//             </span>

//             <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-mono text-muted-foreground/70 tabular-nums leading-none">
//               {status === "error" ? (
//                 <span>Check your connection · tap to retry</span>
//               ) : (
//                 <>
//                   <span>
//                     Page {activePage} of {totalPages}
//                   </span>
//                   <span aria-hidden="true" className="opacity-40">
//                     •
//                   </span>
//                   <span aria-hidden="true" className="uppercase tracking-wider">
//                     {activePageFormatted}/{totalPagesFormatted}
//                   </span>
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Right Keycap Badge: next batch target, live tension %, or wait/failure state */}
//           <div className="hls-badge font-mono tabular-nums pointer-events-none" aria-hidden="true">
//             {status === "error"
//               ? "RETRY"
//               : status === "loading"
//               ? "SYNC"
//               : progress > 0
//               ? `${String(pct).padStart(2, "0")}%`
//               : `→ PG ${nextPageFormatted}`}
//           </div>

//           {/* Bottom laser: determinate fill, plus a shuttle while we wait */}
//           <div className="hls-laser-track" aria-hidden="true">
//             <div
//               className="hls-laser-fill"
//               style={{ transform: `scaleX(${isLoadingMore ? 1 : progress})` }}
//             />
//             <div className="hls-laser-scan" />
//           </div>
//         </button>

//         {/* Right Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="hls-filament-fill origin-left"
//               style={{ transform: `scaleX(${isLoadingMore ? 1 : progress})` }}
//             />
//           </div>
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//         </div>

//         <span className="sr-only" role="status" aria-live="polite">
//           {liveMessage}
//         </span>
//       </div>
//     </>
//   );
// };

// export default HoldToLoadSentinel;

// import React, {
//   useCallback,
//   useEffect,
//   useId,
//   useRef,
//   useState,
// } from "react";
// import { ChevronDown, CheckCircle2, RotateCcw } from "lucide-react";

// export interface HoldToLoadSentinelProps {
//   activePage: number;
//   totalPages: number;
//   totalCount: number;
//   resourceName?: string;
//   isLoadingMore: boolean;
//   onLoadMore: () => void;
//   scrollContainerRef?: React.RefObject<HTMLElement | null>;
//   holdDurationMs?: number;
//   className?: string;
//   /** The batch never arrived: the capsule becomes a retry control. */
//   loadError?: boolean;
//   onRetry?: () => void;
//   /**
//    * Epoch ms when the in-flight load began. Lets a remounted copy (the exit ghost)
//    * show the same patience state the live capsule was in.
//    */
//   loadingSince?: number | null;
//   /** Explicit offline indicator for tests or external network monitors */
//   isOffline?: boolean;
//   /** Timeout in ms before in-flight loading trips circuit breaker into Rose retry state */
//   timeoutMs?: number;
// }

// export type HoldSentinelStatus = "idle" | "holding" | "loading" | "error" | "complete";

// /** After this long in "loading" the capsule admits the network is slow. */
// const SLOW_AFTER_MS = 4000;

// /** Default circuit breaker: in-flight loading trips to Rose retry after 8s */
// const DEFAULT_TIMEOUT_MS = 8000;

// /** How far the chevron travels down under a full hold, in px. */
// const CHEVRON_PRESS_PX = 3;

// /**
//  * Pure helper: Computes circumference and stroke-dashoffset for circular ring progress.
//  */
// export function computeHoldStrokeDashoffset(progress: number, radius = 14) {
//   const circumference = 2 * Math.PI * radius;
//   const clampedProgress = Math.max(0, Math.min(1, progress));
//   const strokeDashoffset = circumference * (1 - clampedProgress);
//   return { circumference, strokeDashoffset, clampedProgress };
// }

// /**
//  * Pure helper: Evaluates whether an in-flight loading request has timed out.
//  */
// export function shouldTripSentinelTimeout(
//   isLoadingMore: boolean,
//   loadingDurationMs: number,
//   timeoutMs: number = 10000
// ): boolean {
//   return isLoadingMore && loadingDurationMs >= timeoutMs;
// }

// /**
//  * Pure helper: Resolves current visual state of the hold sentinel.
//  */
// export function getHoldSentinelStatus(
//   activePage: number,
//   totalPages: number,
//   isLoadingMore: boolean,
//   progress: number,
//   hasError = false,
//   isOffline = false
// ): HoldSentinelStatus {
//   if (totalPages > 0 && activePage >= totalPages) return "complete";
//   if (hasError || (isLoadingMore && isOffline)) return "error";
//   if (isLoadingMore) return "loading";
//   if (progress > 0) return "holding";
//   return "idle";
// }

// /**
//  * Pure helper: Resolves the effective tension progress for the sentinel gauge and laser.
//  * - When loading was triggered by scroll-hold, the gauge was full (1.0) and remains full (dimmed).
//  * - When loading was triggered by click (or when idle), progress is 0, so the gauge does not
//  *   play a split-second filling animation; instead the orbiting scan spinner takes over immediately.
//  */
// export function resolveEffectiveHoldProgress(
//   progress: number,
//   isLoadingMore: boolean,
//   triggeredByHold: boolean
// ): number {
//   if (isLoadingMore) {
//     return triggeredByHold ? 1 : 0;
//   }
//   return Math.max(0, Math.min(1, progress));
// }

// /* ────────────────────────────────────────────────────────────────────────────
//  * Styles — Machined Tension Gate & Architectural EOF Seal
//  *
//  * COLOUR: one accent drives every coloured part (rim, ring, both arcs, glyph, laser, filaments,
//  * badge). It is stored as space-separated channels so each use can set its own alpha:
//  * rgb(var(--hls-accent) / 0.3). State rules below swap the accent, never individual parts, so
//  * emerald -> amber -> rose always moves together and can't drift.
//  *
//  * MOTION while waiting is deliberately one voice: the arc orbits (linear, constant motion) and the
//  * laser shuttles. The glyph is still: the arc already says "waiting", and a second loop with a
//  * different period only reads as jitter. Reduced motion swaps both for one gentle opacity pulse.
//  * ──────────────────────────────────────────────────────────────────────────── */

// const HLS_CSS = `
// .hls-root {
//   --hls-ease: cubic-bezier(0.22, 1, 0.36, 1);
//   --hls-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
//   --hls-surface: rgba(255, 255, 255, 0.88);
//   --hls-border: rgba(15, 23, 42, 0.12);
//   --hls-inner-hi: rgba(255, 255, 255, 0.92);
//   --hls-well: rgba(15, 23, 42, 0.05);
//   --hls-keycap: rgba(15, 23, 42, 0.06);
//   --hls-shadow: rgba(15, 23, 42, 0.07);
//   --hls-accent: 16 185 129;
//   --hls-accent-hi: 52 211 153;
// }

// .dark .hls-root {
//   --hls-surface: rgba(11, 15, 23, 0.86);
//   --hls-border: rgba(255, 255, 255, 0.12);
//   --hls-inner-hi: rgba(255, 255, 255, 0.08);
//   --hls-well: rgba(0, 0, 0, 0.42);
//   --hls-keycap: rgba(255, 255, 255, 0.07);
//   --hls-shadow: rgba(0, 0, 0, 0.45);
// }

// /* Waiting a while: everything warms to amber together */
// .hls-root[data-status="loading"][data-slow="true"] {
//   --hls-accent: 245 158 11;
//   --hls-accent-hi: 251 191 36;
// }

// /* Gave up waiting: rose, and the whole capsule is the retry button */
// .hls-root[data-status="error"] {
//   --hls-accent: 244 63 94;
//   --hls-accent-hi: 251 113 133;
// }

// .hls-capsule {
//   position: relative;
//   box-sizing: border-box;
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   width: 100%;
//   max-width: 580px;
//   gap: 12px;
//   height: 48px;
//   padding: 0 12px 0 8px;
//   border-radius: 14px;
//   background: var(--hls-surface);
//   backdrop-filter: blur(16px) saturate(160%);
//   -webkit-backdrop-filter: blur(16px) saturate(160%);
//   box-shadow:
//     0 0 0 1px var(--hls-border),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 10px 26px -6px var(--hls-shadow);
//   transition:
//     transform 160ms var(--hls-ease),
//     box-shadow 240ms ease,
//     background-color 200ms ease;
//   overflow: hidden;
// }

// @media (min-width: 640px) {
//   .hls-capsule {
//     width: auto;
//     min-width: 320px;
//     max-width: 580px;
//   }
// }

// /* Neutral hover rim: idle only, so it never overrides an accent rim */
// .hls-capsule[data-status="idle"]:hover {
//   box-shadow:
//     0 0 0 1px color-mix(in srgb, var(--hls-border) 60%, currentColor),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 32px -6px var(--hls-shadow);
// }

// .hls-capsule[data-status="holding"],
// .hls-capsule[data-status="loading"],
// .hls-capsule[data-status="error"] {
//   box-shadow:
//     0 0 0 1px rgb(var(--hls-accent) / 0.5),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 34px -6px rgb(var(--hls-accent) / 0.16);
// }

// .hls-capsule:active:not(:disabled) {
//   transform: scale(0.985);
// }

// /* Recessed rotary tension well */
// .hls-dial-well {
//   position: relative;
//   width: 34px;
//   height: 34px;
//   border-radius: 10px;
//   background: var(--hls-well);
//   box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
//   display: grid;
//   place-items: center;
//   flex: none;
// }

// /* Gradient stops follow the accent (and transition with it) */
// .hls-stop-hi {
//   stop-color: rgb(var(--hls-accent-hi));
//   transition: stop-color 300ms ease;
// }
// .hls-stop-lo {
//   stop-color: rgb(var(--hls-accent));
//   transition: stop-color 300ms ease;
// }

// /* Determinate progress arc: dims while we wait, the scan arc takes over */
// .hls-arc {
//   transition: stroke-dashoffset 75ms ease-out, opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-arc {
//   opacity: 0.3;
// }

// /* Indeterminate scan arc: faster spin reads as faster loading */
// .hls-scan {
//   position: absolute;
//   inset: 0;
//   width: 100%;
//   height: 100%;
//   opacity: 0;
//   pointer-events: none;
//   transition: opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-scan {
//   opacity: 1;
//   animation: hls-spin 800ms linear infinite;
// }

// /* Centre glyph: chevron <-> retry, stacked so they can swap instead of pop */
// .hls-glyph {
//   position: absolute;
//   inset: 0;
//   display: grid;
//   place-items: center;
// }
// .hls-glyph-chevron,
// .hls-glyph-retry {
//   grid-area: 1 / 1;
//   display: grid;
//   place-items: center;
//   transition:
//     transform 200ms var(--hls-ease-out),
//     opacity 180ms ease,
//     filter 180ms ease,
//     color 200ms ease;
// }
// /* Holding: the finger presses the chevron (inline translate), so no easing: it must not lag the gesture.
//    On release the base transition above settles it back in 200ms ease-out. */
// .hls-capsule[data-status="holding"] .hls-glyph-chevron {
//   color: rgb(var(--hls-accent));
//   transition: color 150ms ease, opacity 180ms ease;
// }
// /* Waiting: still, tinted to the state, quieter than the arc doing the talking */
// .hls-capsule[data-status="loading"] .hls-glyph-chevron {
//   color: rgb(var(--hls-accent));
//   opacity: 0.6;
// }
// .hls-glyph-retry {
//   color: rgb(var(--hls-accent));
//   opacity: 0;
//   transform: scale(0.5) rotate(-60deg);
//   filter: blur(2px);
// }
// .hls-capsule[data-status="error"] .hls-glyph-retry {
//   opacity: 1;
//   transform: none;
//   filter: none;
// }
// .hls-capsule[data-status="error"] .hls-glyph-chevron {
//   opacity: 0;
//   transform: scale(0.5);
//   filter: blur(2px);
// }

// /* Bottom laser: determinate fill (dimmed while waiting) + a shuttle for the wait */
// .hls-laser-track {
//   position: absolute;
//   left: 0;
//   right: 0;
//   bottom: 0;
//   height: 2px;
//   background: transparent;
//   overflow: hidden;
//   pointer-events: none;
// }
// .hls-laser-fill {
//   width: 100%;
//   height: 100%;
//   background: rgb(var(--hls-accent));
//   transform-origin: left center;
//   transition: transform 60ms linear, opacity 180ms ease-out, background-color 300ms ease;
// }
// .hls-capsule[data-status="loading"] .hls-laser-fill {
//   opacity: 0.2;
// }
// .hls-laser-scan {
//   position: absolute;
//   top: 0;
//   bottom: 0;
//   left: 0;
//   width: 34%;
//   opacity: 0;
//   background: linear-gradient(90deg, transparent, rgb(var(--hls-accent-hi)), transparent);
//   transform: translateX(-100%);
//   transition: opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-laser-scan {
//   opacity: 1;
//   animation: hls-shuttle 1.3s cubic-bezier(0.65, 0, 0.35, 1) infinite;
// }

// /* Side filaments: full but dim while waiting */
// .hls-filament-fill {
//   position: absolute;
//   inset: 0;
//   background: rgb(var(--hls-accent));
//   transition: transform 75ms ease-out, opacity 180ms ease-out, background-color 300ms ease;
// }
// .hls-root[data-status="loading"] .hls-filament-fill {
//   opacity: 0.35;
// }

// /* Right-side keycap badge */
// .hls-badge {
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
//   height: 24px;
//   min-width: 52px;
//   padding: 0 7px;
//   border-radius: 7px;
//   background: var(--hls-keycap);
//   border: 1px solid var(--hls-border);
//   box-shadow: inset 0 1px 0 var(--hls-inner-hi);
//   font-size: 10px;
//   font-weight: 700;
//   letter-spacing: 0.04em;
//   transition: color 200ms ease, border-color 200ms ease, background-color 200ms ease;
//   flex-shrink: 0;
// }

// @media (max-width: 639px) {
//   .hls-capsule {
//     width: 100%;
//     gap: 10px;
//     padding: 0 10px 0 8px;
//   }
//   .hls-badge {
//     min-width: 48px;
//     padding: 0 7px;
//   }
// }
// .hls-capsule[data-status="holding"] .hls-badge,
// .hls-capsule[data-status="loading"] .hls-badge,
// .hls-capsule[data-status="error"] .hls-badge {
//   color: rgb(var(--hls-accent));
//   border-color: rgb(var(--hls-accent) / 0.38);
//   background: rgb(var(--hls-accent) / 0.08);
// }

// /* Title text swaps between states: fade + 3px settle, no exit animation */
// .hls-swap {
//   display: inline-block;
//   animation: hls-swap-in 200ms var(--hls-ease) both;
// }

// @keyframes hls-spin {
//   to { transform: rotate(360deg); }
// }
// @keyframes hls-shuttle {
//   from { transform: translateX(-100%); }
//   to { transform: translateX(300%); }
// }
// @keyframes hls-swap-in {
//   from { opacity: 0; transform: translateY(3px); }
// }
// @keyframes hls-pulse {
//   0%, 100% { opacity: 0.45; }
//   50% { opacity: 1; }
// }

// @media (prefers-reduced-motion: reduce) {
//   .hls-capsule,
//   .hls-laser-fill,
//   .hls-arc,
//   .hls-filament-fill,
//   .hls-scan,
//   .hls-laser-scan {
//     transition: none;
//   }
//   .hls-swap { animation: none; }
//   .hls-capsule[data-status="loading"] .hls-scan {
//     animation: hls-pulse 1.4s ease-in-out infinite;
//   }
//   .hls-capsule[data-status="loading"] .hls-laser-scan {
//     width: 100%;
//     transform: none;
//     animation: hls-pulse 1.4s ease-in-out infinite;
//   }
//   /* Glyph swap keeps its fade, drops the scale/rotate/blur */
//   .hls-glyph-chevron,
//   .hls-glyph-retry {
//     transition: opacity 140ms ease, color 140ms ease;
//   }
//   .hls-glyph-retry,
//   .hls-capsule[data-status="error"] .hls-glyph-retry,
//   .hls-capsule[data-status="error"] .hls-glyph-chevron {
//     transform: none;
//     filter: none;
//   }
// }
// `;

// export const HoldToLoadSentinel: React.FC<HoldToLoadSentinelProps> = ({
//   activePage,
//   totalPages,
//   totalCount,
//   resourceName = "records",
//   isLoadingMore,
//   onLoadMore,
//   scrollContainerRef,
//   holdDurationMs = 800,
//   className = "",
//   loadError = false,
//   onRetry,
//   loadingSince = null,
//   isOffline: propIsOffline,
//   timeoutMs = DEFAULT_TIMEOUT_MS,
// }) => {
//   const uid = useId().replace(/:/g, "");
//   const gradId = `hold-sentinel-gradient-${uid}`;

//   const sentinelRef = useRef<HTMLDivElement>(null);
//   const [progress, setProgress] = useState(0);
//   const [isWheelHolding, setIsWheelHolding] = useState(false);
//   const [isPendingClickLoad, setIsPendingClickLoad] = useState(false);

//   const rawIsLoading = isLoadingMore || isPendingClickLoad;
//   const internalLoadStartRef = useRef<number | null>(null);
//   if (rawIsLoading && internalLoadStartRef.current === null) {
//     internalLoadStartRef.current = loadingSince ?? Date.now();
//   } else if (!rawIsLoading) {
//     internalLoadStartRef.current = null;
//   }
//   const effectiveLoadingSince = loadingSince ?? internalLoadStartRef.current;

//   const isInitialTimedOut =
//     rawIsLoading && !!effectiveLoadingSince && Date.now() - effectiveLoadingSince >= timeoutMs;
//   const [timedOut, setTimedOut] = useState(isInitialTimedOut);

//   const [onlineStatus, setOnlineStatus] = useState<boolean>(() => {
//     if (typeof propIsOffline === "boolean") return !propIsOffline;
//     return typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
//       ? navigator.onLine
//       : true;
//   });

//   useEffect(() => {
//     if (typeof propIsOffline === "boolean") {
//       setOnlineStatus(!propIsOffline);
//       return;
//     }
//     if (typeof window === "undefined") return;
//     const onOnline = () => setOnlineStatus(true);
//     const onOffline = () => setOnlineStatus(false);
//     window.addEventListener("online", onOnline);
//     window.addEventListener("offline", onOffline);
//     return () => {
//       window.removeEventListener("online", onOnline);
//       window.removeEventListener("offline", onOffline);
//     };
//   }, [propIsOffline]);

//   const holdStartTimeRef = useRef<number | null>(null);
//   const triggeredByHoldRef = useRef(false);
//   const decayRafRef = useRef<number | null>(null);

//   const isOffline = propIsOffline ?? !onlineStatus;
//   const effectiveHasError = loadError || timedOut || (rawIsLoading && isOffline);
//   const effectiveIsLoadingMore = rawIsLoading && !effectiveHasError;

//   const isInitialSlow =
//     effectiveIsLoadingMore &&
//     !!effectiveLoadingSince &&
//     Date.now() - effectiveLoadingSince >= SLOW_AFTER_MS;
//   const [slow, setSlow] = useState(isInitialSlow);

//   const radius = 14;
//   const status = getHoldSentinelStatus(
//     activePage,
//     totalPages,
//     effectiveIsLoadingMore,
//     progress,
//     effectiveHasError,
//     isOffline
//   );
//   const effectiveProgress = resolveEffectiveHoldProgress(
//     progress,
//     effectiveIsLoadingMore,
//     triggeredByHoldRef.current
//   );

//   const { circumference, strokeDashoffset } = computeHoldStrokeDashoffset(
//     effectiveProgress,
//     radius
//   );

//   const nextPageFormatted = String(Math.min(totalPages, activePage + 1)).padStart(2, "0");
//   const activePageFormatted = String(activePage).padStart(2, "0");
//   const totalPagesFormatted = String(totalPages).padStart(2, "0");
//   const pct = Math.round(progress * 100);

//   const triggerHoldLoad = useCallback(() => {
//     if (effectiveIsLoadingMore || activePage >= totalPages) return;
//     triggeredByHoldRef.current = true;
//     setProgress(1);
//     setIsWheelHolding(false);
//     holdStartTimeRef.current = null;
//     if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
//       try {
//         navigator.vibrate(16);
//       } catch {
//         // Ignore haptic failures
//       }
//     }
//     onLoadMore();
//   }, [effectiveIsLoadingMore, activePage, totalPages, onLoadMore]);

//   const triggerClickLoad = useCallback(() => {
//     if (effectiveIsLoadingMore || activePage >= totalPages) return;
//     triggeredByHoldRef.current = false;
//     setProgress(0);
//     setIsWheelHolding(false);
//     holdStartTimeRef.current = null;
//     setIsPendingClickLoad(true);
//     if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
//       try {
//         navigator.vibrate(16);
//       } catch {
//         // Ignore haptic failures
//       }
//     }
//     onLoadMore();
//   }, [effectiveIsLoadingMore, activePage, totalPages, onLoadMore]);

//   const handleRetry = useCallback(() => {
//     setTimedOut(false);
//     setIsPendingClickLoad(false);
//     if (onRetry) {
//       onRetry();
//     } else {
//       onLoadMore();
//     }
//   }, [onRetry, onLoadMore]);

//   // Patience: after SLOW_AFTER_MS of waiting, say so. Measured from loadingSince so a
//   // remounted copy picks up exactly where the live capsule was.
//   // Patience: after SLOW_AFTER_MS of waiting, say so. Measured from effectiveLoadingSince so a
//   // remounted copy picks up exactly where the live capsule was.
//   useEffect(() => {
//     if (!effectiveIsLoadingMore || effectiveHasError) {
//       setSlow(false);
//       return;
//     }
//     const elapsed = effectiveLoadingSince ? Date.now() - effectiveLoadingSince : 0;
//     if (elapsed >= SLOW_AFTER_MS) {
//       setSlow(true);
//       return;
//     }
//     const id = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS - elapsed);
//     return () => window.clearTimeout(id);
//   }, [effectiveIsLoadingMore, effectiveHasError, effectiveLoadingSince]);

//   // Circuit breaker: after timeoutMs of un-resolved loading, trip to Rose retry state
//   useEffect(() => {
//     if (!rawIsLoading) {
//       setTimedOut(false);
//       return;
//     }
//     if (timedOut) return;

//     const elapsed = effectiveLoadingSince ? Date.now() - effectiveLoadingSince : 0;
//     const remaining = Math.max(0, timeoutMs - elapsed);
//     if (remaining <= 0) {
//       setTimedOut(true);
//       return;
//     }
//     const id = window.setTimeout(() => setTimedOut(true), remaining);
//     return () => window.clearTimeout(id);
//   }, [rawIsLoading, timedOut, effectiveLoadingSince, timeoutMs]);

//   // Smooth spring-back decay when wheel is not actively holding
//   useEffect(() => {
//     if (!isWheelHolding && progress > 0 && progress < 1 && !effectiveIsLoadingMore) {
//       const startDecay = () => {
//         setProgress((prev) => {
//           const next = Math.max(0, prev - 0.075);
//           if (next > 0) {
//             decayRafRef.current = requestAnimationFrame(startDecay);
//           }
//           return next;
//         });
//       };
//       decayRafRef.current = requestAnimationFrame(startDecay);
//       return () => {
//         if (decayRafRef.current) cancelAnimationFrame(decayRafRef.current);
//       };
//     }
//   }, [isWheelHolding, progress, effectiveIsLoadingMore]);

//   // Reset progress and pending states when loading finishes or activePage updates
//   useEffect(() => {
//     if (!isLoadingMore) {
//       setIsPendingClickLoad(false);
//       setProgress(0);
//       setIsWheelHolding(false);
//       triggeredByHoldRef.current = false;
//       holdStartTimeRef.current = null;
//     }
//   }, [isLoadingMore, activePage]);

//   useEffect(() => {
//     if (effectiveHasError) {
//       setIsPendingClickLoad(false);
//     }
//   }, [effectiveHasError]);

//   // Wheel listener for holding down at the bottom of the scroll container
//   useEffect(() => {
//     if (status === "loading" || status === "complete" || status === "error") return;

//     const getContainer = (): HTMLElement | Window | null => {
//       if (scrollContainerRef?.current) return scrollContainerRef.current;
//       if (sentinelRef.current) {
//         const overflowParent = sentinelRef.current.closest(
//           ".overflow-y-auto"
//         ) as HTMLElement | null;
//         if (overflowParent) return overflowParent;
//       }
//       return typeof window !== "undefined" ? window : null;
//     };

//     const target = getContainer();
//     if (!target) return;

//     let wheelHoldTimer: number | null = null;

//     const onWheel = (e: Event) => {
//       const wheelEvent = e as WheelEvent;
//       if (wheelEvent.deltaY <= 0) {
//         holdStartTimeRef.current = null;
//         setIsWheelHolding(false);
//         setProgress(0);
//         return;
//       }

//       let isAtBottom = false;
//       if (target === window) {
//         const doc = document.documentElement;
//         isAtBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 24;
//       } else {
//         const el = target as HTMLElement;
//         isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
//       }

//       if (!isAtBottom) return;

//       if (decayRafRef.current) {
//         cancelAnimationFrame(decayRafRef.current);
//         decayRafRef.current = null;
//       }

//       setIsWheelHolding(true);

//       if (holdStartTimeRef.current === null) {
//         holdStartTimeRef.current = Date.now();
//       }

//       const elapsed = Date.now() - holdStartTimeRef.current;
//       const nextProgress = Math.min(1, elapsed / holdDurationMs);
//       setProgress(nextProgress);

//       if (nextProgress >= 1) {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         triggerHoldLoad();
//       } else {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         wheelHoldTimer = window.setTimeout(() => {
//           holdStartTimeRef.current = null;
//           setIsWheelHolding(false);
//         }, 260);
//       }
//     };

//     target.addEventListener("wheel", onWheel, { passive: true });

//     return () => {
//       target.removeEventListener("wheel", onWheel);
//       if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//     };
//   }, [scrollContainerRef, status, holdDurationMs, triggerHoldLoad]);

//   /* ── Complete State: Architectural End-of-Ledger (EOF) Seal ────────────── */
//   if (status === "complete") {
//     return (
//       <>
//         <style>{HLS_CSS}</style>
//         <div
//           ref={sentinelRef}
//           data-status="complete"
//           className={`hls-root py-6 px-5 flex items-center justify-between gap-4 text-xs font-mono select-none ${className}`}
//         >
//           {/* <div className="inline-flex items-center gap-2 shrink-0">
//             <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
//               <CheckCircle2 className="w-3 h-3" />
//               <span>EOF</span>
//             </span>
//             <span className="font-sans font-medium text-xs text-foreground/80">
//               All {resourceName} loaded
//             </span>
//           </div> */}

//           {/* <div className="relative flex-1 flex items-center" aria-hidden="true">
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//             <div className="w-full h-px bg-gradient-to-r from-border/80 via-border/30 to-border/80 dark:from-white/15 dark:via-white/[0.05] dark:to-white/15" />
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//           </div> */}

//           {/* Right: Total Count Telemetry */}
//           <span className="text-[11px] font-mono tracking-wider uppercase text-muted-foreground/70 tabular-nums shrink-0">
//             {totalCount}  entries rendered
//           </span>
//         </div>
//       </>
//     );
//   }

//   /* ── Active / Holding / Waiting / Failed: Machined Tension Coupling ────── */

//   const isSlow = slow && status === "loading";

//   // Re-key the title only on meaningful state changes, so idle <-> holding doesn't re-animate it
//   const titleKey =
//     status === "error" ? "error" : status === "loading" ? (slow ? "slow" : "loading") : "base";

//   const ariaLabel =
//     status === "error"
//       ? `Couldn't load page ${nextPageFormatted}. Retry`
//       : status === "loading"
//       ? `Loading page ${nextPageFormatted}`
//       : `Hold to load page ${activePage + 1} of ${totalPages}`;

//   const liveMessage =
//     status === "error"
//       ? "Could not load more. Retry is available."
//       : status === "loading"
//       ? slow
//         ? "Slow network, still loading more."
//         : `Loading page ${nextPageFormatted}.`
//       : "";

//   return (
//     <>
//       <style>{HLS_CSS}</style>
//       <div
//         ref={sentinelRef}
//         data-status={status}
//         data-slow={isSlow ? "true" : "false"}
//         className={`hls-root py-4 sm:py-5 px-3 sm:px-5 pb-16 sm:pb-5 flex items-center justify-between gap-3 sm:gap-4 select-none w-full max-w-full ${className}`}
//       >
//         {/* Left Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="hls-filament-fill origin-right"
//               style={{ transform: `scaleX(${effectiveProgress})` }}
//             />
//           </div>
//         </div>

//         {/* Central Machined Tension Capsule */}
//         <button
//           type="button"
//           data-status={status}
//           aria-busy={status === "loading"}
//           onClick={() => {
//             if (status === "error") {
//               handleRetry();
//               return;
//             }
//             triggerClickLoad();
//           }}
//           disabled={status === "loading"}
//           aria-label={ariaLabel}
//           className="hls-capsule group outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-wait w-full sm:w-auto max-w-full sm:max-w-[580px] mx-auto sm:mx-0 min-w-0"
//         >
//           {/* Recessed Rotary Tension Gauge */}
//           <div className="hls-dial-well">
//             <svg
//               className="w-full h-full -rotate-90 pointer-events-none"
//               viewBox="0 0 36 36"
//               aria-hidden="true"
//             >
//               <defs>
//                 <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
//                   <stop offset="0%" className="hls-stop-hi" />
//                   <stop offset="100%" className="hls-stop-lo" />
//                 </linearGradient>
//               </defs>

//               {/* Micro vernier graduation ring */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r="11"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1"
//                 strokeDasharray="1 4.76"
//                 className="text-foreground/15"
//               />

//               {/* Outer track */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 className="text-border/50 dark:text-white/10"
//               />

//               {/* Tension progress arc: colour comes from the accent via the gradient stops */}
//               <circle
//                 className="hls-arc"
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke={`url(#${gradId})`}
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeDasharray={circumference}
//                 strokeDashoffset={strokeDashoffset}
//               />
//             </svg>

//             {/* Waiting: a short arc orbits the dial. Rotating the svg box keeps it on the compositor. */}
//             <svg className="hls-scan" viewBox="0 0 36 36" aria-hidden="true">
//               <circle
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke={`url(#${gradId})`}
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 pathLength={1}
//                 strokeDasharray="0.26 0.74"
//               />
//             </svg>

//             {/* Centre glyph. 13px at strokeWidth 2.9 draws a ~1.6px line (the icon scales its
//                 stroke with its size), close to the ring's weight. Centred: no offsets. While holding, the
//                 finger presses it down by progress x 3px. */}
//             <div
//               className="hls-glyph text-muted-foreground transition-colors duration-150 group-hover:text-foreground"
//               aria-hidden="true"
//             >
//               <span
//                 className="hls-glyph-chevron"
//                 style={
//                   status === "holding"
//                     ? { transform: `translateY(${(progress * CHEVRON_PRESS_PX).toFixed(2)}px)` }
//                     : undefined
//                 }
//               >
//                 <ChevronDown size={13} strokeWidth={2.9} />
//               </span>
//               <span className="hls-glyph-retry">
//                 <RotateCcw size={13} strokeWidth={2.9} />
//               </span>
//             </div>
//           </div>

//           {/* Telemetry Readout Column */}
//           <div className="flex flex-col items-start justify-center text-left flex-1 min-w-0 sm:min-w-[176px] pointer-events-none overflow-hidden">
//             <span className="text-[10.5px] sm:text-[11px] font-mono font-semibold tracking-tight text-foreground leading-tight truncate max-w-full">
//               <span key={titleKey} className="hls-swap truncate max-w-full">
//                 {status === "error" ? (
//                   <span className="text-rose-600 dark:text-rose-400">
//                     {`Couldn't load page ${nextPageFormatted}`}
//                   </span>
//                 ) : status === "loading" ? (
//                   slow ? (
//                     <span className="text-amber-600 dark:text-amber-400">Slow network, still trying</span>
//                   ) : (
//                     <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
//                       Fetching page {nextPageFormatted}
//                     </span>
//                   )
//                 ) : progress > 0 ? (
//                   <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
//                     Keep holding ({pct}%)
//                   </span>
//                 ) : (
//                   <span>Hold on scroll down to load more</span>
//                 )}
//               </span>
//             </span>

//             <div className="flex items-center gap-1.5 mt-0.5 text-[9.5px] sm:text-[10px] font-mono text-muted-foreground/70 tabular-nums leading-none truncate max-w-full">
//               {status === "error" ? (
//                 <span>Check your connection · tap to retry</span>
//               ) : (
//                 <>
//                   <span>
//                     Page {activePage} of {totalPages}
//                   </span>
//                   <span aria-hidden="true" className="opacity-40">
//                     •
//                   </span>
//                   <span aria-hidden="true" className="uppercase tracking-wider">
//                     {activePageFormatted}/{totalPagesFormatted}
//                   </span>
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Right Keycap Badge: next batch target, live tension %, or wait/failure state */}
//           <div className="hls-badge font-mono tabular-nums pointer-events-none shrink-0" aria-hidden="true">
//             {status === "error"
//               ? "RETRY"
//               : status === "loading"
//               ? "SYNC"
//               : progress > 0
//               ? `${String(pct).padStart(2, "0")}%`
//               : `→ PG ${nextPageFormatted}`}
//           </div>

//           {/* Bottom laser: determinate fill, plus a shuttle while we wait */}
//           <div className="hls-laser-track" aria-hidden="true">
//             <div
//               className="hls-laser-fill"
//               style={{ transform: `scaleX(${effectiveProgress})` }}
//             />
//             <div className="hls-laser-scan" />
//           </div>
//         </button>

//         {/* Right Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="hls-filament-fill origin-left"
//               style={{ transform: `scaleX(${effectiveProgress})` }}
//             />
//           </div>
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//         </div>

//         <span className="sr-only" role="status" aria-live="polite">
//           {liveMessage}
//         </span>
//       </div>
//     </>
//   );
// };

// export default HoldToLoadSentinel;

// import React, {
//   useCallback,
//   useEffect,
//   useId,
//   useRef,
//   useState,
// } from "react";
// import { ChevronDown, CheckCircle2, RotateCcw } from "lucide-react";

// export interface HoldToLoadSentinelProps {
//   activePage: number;
//   totalPages: number;
//   totalCount: number;
//   resourceName?: string;
//   isLoadingMore: boolean;
//   onLoadMore: () => void;
//   scrollContainerRef?: React.RefObject<HTMLElement | null>;
//   holdDurationMs?: number;
//   className?: string;
//   /** The batch never arrived: the capsule becomes a retry control. */
//   loadError?: boolean;
//   onRetry?: () => void;
//   /**
//    * Epoch ms when the in-flight load began. Lets a remounted copy (the exit ghost)
//    * show the same patience state the live capsule was in.
//    */
//   loadingSince?: number | null;
//   /** Explicit offline indicator for tests or external network monitors */
//   isOffline?: boolean;
//   /** Timeout in ms before in-flight loading trips circuit breaker into Rose retry state */
//   timeoutMs?: number;
// }

// export type HoldSentinelStatus = "idle" | "holding" | "loading" | "error" | "complete";

// /** After this long in "loading" the capsule admits the network is slow. */
// const SLOW_AFTER_MS = 4000;

// /** Default circuit breaker: in-flight loading trips to Rose retry after 8s */
// const DEFAULT_TIMEOUT_MS = 8000;

// /** How far the chevron travels down under a full hold, in px. */
// const CHEVRON_PRESS_PX = 3;

// /**
//  * Touch: how far (px) the finger must drag upward at the bottom of the list to fill the gauge.
//  * Whichever is faster, this distance or the hold duration, fills the gauge first.
//  */
// const TOUCH_PULL_DISTANCE_PX = 90;

// /** Touch: ignore finger jitter smaller than this before counting a pull. */
// const TOUCH_PULL_DEADZONE_PX = 4;

// /**
//  * Pure helper: Computes circumference and stroke-dashoffset for circular ring progress.
//  */
// export function computeHoldStrokeDashoffset(progress: number, radius = 14) {
//   const circumference = 2 * Math.PI * radius;
//   const clampedProgress = Math.max(0, Math.min(1, progress));
//   const strokeDashoffset = circumference * (1 - clampedProgress);
//   return { circumference, strokeDashoffset, clampedProgress };
// }

// /**
//  * Pure helper: Evaluates whether an in-flight loading request has timed out.
//  */
// export function shouldTripSentinelTimeout(
//   isLoadingMore: boolean,
//   loadingDurationMs: number,
//   timeoutMs: number = 10000
// ): boolean {
//   return isLoadingMore && loadingDurationMs >= timeoutMs;
// }

// /**
//  * Pure helper: Resolves current visual state of the hold sentinel.
//  */
// export function getHoldSentinelStatus(
//   activePage: number,
//   totalPages: number,
//   isLoadingMore: boolean,
//   progress: number,
//   hasError = false,
//   isOffline = false
// ): HoldSentinelStatus {
//   if (totalPages > 0 && activePage >= totalPages) return "complete";
//   if (hasError || (isLoadingMore && isOffline)) return "error";
//   if (isLoadingMore) return "loading";
//   if (progress > 0) return "holding";
//   return "idle";
// }

// /**
//  * Pure helper: Resolves the effective tension progress for the sentinel gauge and laser.
//  * - When loading was triggered by scroll-hold, the gauge was full (1.0) and remains full (dimmed).
//  * - When loading was triggered by click (or when idle), progress is 0, so the gauge does not
//  *   play a split-second filling animation; instead the orbiting scan spinner takes over immediately.
//  */
// export function resolveEffectiveHoldProgress(
//   progress: number,
//   isLoadingMore: boolean,
//   triggeredByHold: boolean
// ): number {
//   if (isLoadingMore) {
//     return triggeredByHold ? 1 : 0;
//   }
//   return Math.max(0, Math.min(1, progress));
// }

// /**
//  * Pure helper: Is the scroll target (window or element) scrolled to its bottom edge?
//  */
// export function isScrollTargetAtBottom(target: HTMLElement | Window): boolean {
//   if (typeof window !== "undefined" && target === window) {
//     const doc = document.documentElement;
//     return window.innerHeight + window.scrollY >= doc.scrollHeight - 24;
//   }
//   const el = target as HTMLElement;
//   return el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
// }

// /**
//  * Pure helper: Touch progress from a pull gesture. Whichever of "held long enough" or
//  * "pulled far enough" is further along wins, so a quick firm pull and a slow steady hold both work.
//  */
// export function computeTouchHoldProgress(
//   pullPx: number,
//   elapsedMs: number,
//   holdDurationMs: number,
//   pullDistancePx: number = TOUCH_PULL_DISTANCE_PX
// ): number {
//   if (pullPx <= 0) return 0;
//   const byTime = holdDurationMs > 0 ? elapsedMs / holdDurationMs : 1;
//   const byDistance = pullDistancePx > 0 ? pullPx / pullDistancePx : 1;
//   return Math.max(0, Math.min(1, Math.max(byTime, byDistance)));
// }

// /* ────────────────────────────────────────────────────────────────────────────
//  * Styles — Machined Tension Gate & Architectural EOF Seal
//  *
//  * COLOUR: one accent drives every coloured part (rim, ring, both arcs, glyph, laser, filaments,
//  * badge). It is stored as space-separated channels so each use can set its own alpha:
//  * rgb(var(--hls-accent) / 0.3). State rules below swap the accent, never individual parts, so
//  * emerald -> amber -> rose always moves together and can't drift.
//  *
//  * MOTION while waiting is deliberately one voice: the arc orbits (linear, constant motion) and the
//  * laser shuttles. The glyph is still: the arc already says "waiting", and a second loop with a
//  * different period only reads as jitter. Reduced motion swaps both for one gentle opacity pulse.
//  * ──────────────────────────────────────────────────────────────────────────── */

// const HLS_CSS = `
// .hls-root {
//   --hls-ease: cubic-bezier(0.22, 1, 0.36, 1);
//   --hls-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
//   --hls-surface: rgba(255, 255, 255, 0.88);
//   --hls-border: rgba(15, 23, 42, 0.12);
//   --hls-inner-hi: rgba(255, 255, 255, 0.92);
//   --hls-well: rgba(15, 23, 42, 0.05);
//   --hls-keycap: rgba(15, 23, 42, 0.06);
//   --hls-shadow: rgba(15, 23, 42, 0.07);
//   --hls-accent: 16 185 129;
//   --hls-accent-hi: 52 211 153;
// }

// .dark .hls-root {
//   --hls-surface: rgba(11, 15, 23, 0.86);
//   --hls-border: rgba(255, 255, 255, 0.12);
//   --hls-inner-hi: rgba(255, 255, 255, 0.08);
//   --hls-well: rgba(0, 0, 0, 0.42);
//   --hls-keycap: rgba(255, 255, 255, 0.07);
//   --hls-shadow: rgba(0, 0, 0, 0.45);
// }

// /* Waiting a while: everything warms to amber together */
// .hls-root[data-status="loading"][data-slow="true"] {
//   --hls-accent: 245 158 11;
//   --hls-accent-hi: 251 191 36;
// }

// /* Gave up waiting: rose, and the whole capsule is the retry button */
// .hls-root[data-status="error"] {
//   --hls-accent: 244 63 94;
//   --hls-accent-hi: 251 113 133;
// }

// .hls-capsule {
//   position: relative;
//   box-sizing: border-box;
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   width: 100%;
//   max-width: 580px;
//   gap: 12px;
//   height: 48px;
//   padding: 0 12px 0 8px;
//   border-radius: 14px;
//   background: var(--hls-surface);
//   backdrop-filter: blur(16px) saturate(160%);
//   -webkit-backdrop-filter: blur(16px) saturate(160%);
//   box-shadow:
//     0 0 0 1px var(--hls-border),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 10px 26px -6px var(--hls-shadow);
//   transition:
//     transform 160ms var(--hls-ease),
//     box-shadow 240ms ease,
//     background-color 200ms ease;
//   overflow: hidden;
// }

// @media (min-width: 640px) {
//   .hls-capsule {
//     width: auto;
//     min-width: 320px;
//     max-width: 580px;
//   }
// }

// /* Neutral hover rim: idle only, so it never overrides an accent rim */
// .hls-capsule[data-status="idle"]:hover {
//   box-shadow:
//     0 0 0 1px color-mix(in srgb, var(--hls-border) 60%, currentColor),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 32px -6px var(--hls-shadow);
// }

// .hls-capsule[data-status="holding"],
// .hls-capsule[data-status="loading"],
// .hls-capsule[data-status="error"] {
//   box-shadow:
//     0 0 0 1px rgb(var(--hls-accent) / 0.5),
//     inset 0 1px 0 0 var(--hls-inner-hi),
//     0 14px 34px -6px rgb(var(--hls-accent) / 0.16);
// }

// .hls-capsule:active:not(:disabled) {
//   transform: scale(0.985);
// }

// /* Recessed rotary tension well */
// .hls-dial-well {
//   position: relative;
//   width: 34px;
//   height: 34px;
//   border-radius: 10px;
//   background: var(--hls-well);
//   box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
//   display: grid;
//   place-items: center;
//   flex: none;
// }

// /* Gradient stops follow the accent (and transition with it) */
// .hls-stop-hi {
//   stop-color: rgb(var(--hls-accent-hi));
//   transition: stop-color 300ms ease;
// }
// .hls-stop-lo {
//   stop-color: rgb(var(--hls-accent));
//   transition: stop-color 300ms ease;
// }

// /* Determinate progress arc: dims while we wait, the scan arc takes over */
// .hls-arc {
//   transition: stroke-dashoffset 75ms ease-out, opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-arc {
//   opacity: 0.3;
// }

// /* Indeterminate scan arc: faster spin reads as faster loading */
// .hls-scan {
//   position: absolute;
//   inset: 0;
//   width: 100%;
//   height: 100%;
//   opacity: 0;
//   pointer-events: none;
//   transition: opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-scan {
//   opacity: 1;
//   animation: hls-spin 800ms linear infinite;
// }

// /* Centre glyph: chevron <-> retry, stacked so they can swap instead of pop */
// .hls-glyph {
//   position: absolute;
//   inset: 0;
//   display: grid;
//   place-items: center;
// }
// .hls-glyph-chevron,
// .hls-glyph-retry {
//   grid-area: 1 / 1;
//   display: grid;
//   place-items: center;
//   transition:
//     transform 200ms var(--hls-ease-out),
//     opacity 180ms ease,
//     filter 180ms ease,
//     color 200ms ease;
// }
// /* Holding: the finger presses the chevron (inline translate), so no easing: it must not lag the gesture.
//    On release the base transition above settles it back in 200ms ease-out. */
// .hls-capsule[data-status="holding"] .hls-glyph-chevron {
//   color: rgb(var(--hls-accent));
//   transition: color 150ms ease, opacity 180ms ease;
// }
// /* Waiting: still, tinted to the state, quieter than the arc doing the talking */
// .hls-capsule[data-status="loading"] .hls-glyph-chevron {
//   color: rgb(var(--hls-accent));
//   opacity: 0.6;
// }
// .hls-glyph-retry {
//   color: rgb(var(--hls-accent));
//   opacity: 0;
//   transform: scale(0.5) rotate(-60deg);
//   filter: blur(2px);
// }
// .hls-capsule[data-status="error"] .hls-glyph-retry {
//   opacity: 1;
//   transform: none;
//   filter: none;
// }
// .hls-capsule[data-status="error"] .hls-glyph-chevron {
//   opacity: 0;
//   transform: scale(0.5);
//   filter: blur(2px);
// }

// /* Bottom laser: determinate fill (dimmed while waiting) + a shuttle for the wait */
// .hls-laser-track {
//   position: absolute;
//   left: 0;
//   right: 0;
//   bottom: 0;
//   height: 2px;
//   background: transparent;
//   overflow: hidden;
//   pointer-events: none;
// }
// .hls-laser-fill {
//   width: 100%;
//   height: 100%;
//   background: rgb(var(--hls-accent));
//   transform-origin: left center;
//   transition: transform 60ms linear, opacity 180ms ease-out, background-color 300ms ease;
// }
// .hls-capsule[data-status="loading"] .hls-laser-fill {
//   opacity: 0.2;
// }
// .hls-laser-scan {
//   position: absolute;
//   top: 0;
//   bottom: 0;
//   left: 0;
//   width: 34%;
//   opacity: 0;
//   background: linear-gradient(90deg, transparent, rgb(var(--hls-accent-hi)), transparent);
//   transform: translateX(-100%);
//   transition: opacity 180ms ease-out;
// }
// .hls-capsule[data-status="loading"] .hls-laser-scan {
//   opacity: 1;
//   animation: hls-shuttle 1.3s cubic-bezier(0.65, 0, 0.35, 1) infinite;
// }

// /* Side filaments: full but dim while waiting */
// .hls-filament-fill {
//   position: absolute;
//   inset: 0;
//   background: rgb(var(--hls-accent));
//   transition: transform 75ms ease-out, opacity 180ms ease-out, background-color 300ms ease;
// }
// .hls-root[data-status="loading"] .hls-filament-fill {
//   opacity: 0.35;
// }

// /* Right-side keycap badge */
// .hls-badge {
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
//   height: 24px;
//   min-width: 52px;
//   padding: 0 7px;
//   border-radius: 7px;
//   background: var(--hls-keycap);
//   border: 1px solid var(--hls-border);
//   box-shadow: inset 0 1px 0 var(--hls-inner-hi);
//   font-size: 10px;
//   font-weight: 700;
//   letter-spacing: 0.04em;
//   transition: color 200ms ease, border-color 200ms ease, background-color 200ms ease;
//   flex-shrink: 0;
// }

// @media (max-width: 639px) {
//   .hls-capsule {
//     width: 100%;
//     gap: 10px;
//     padding: 0 10px 0 8px;
//   }
//   .hls-badge {
//     min-width: 48px;
//     padding: 0 7px;
//   }
// }
// .hls-capsule[data-status="holding"] .hls-badge,
// .hls-capsule[data-status="loading"] .hls-badge,
// .hls-capsule[data-status="error"] .hls-badge {
//   color: rgb(var(--hls-accent));
//   border-color: rgb(var(--hls-accent) / 0.38);
//   background: rgb(var(--hls-accent) / 0.08);
// }

// /* Title text swaps between states: fade + 3px settle, no exit animation */
// .hls-swap {
//   display: inline-block;
//   animation: hls-swap-in 200ms var(--hls-ease) both;
// }

// @keyframes hls-spin {
//   to { transform: rotate(360deg); }
// }
// @keyframes hls-shuttle {
//   from { transform: translateX(-100%); }
//   to { transform: translateX(300%); }
// }
// @keyframes hls-swap-in {
//   from { opacity: 0; transform: translateY(3px); }
// }
// @keyframes hls-pulse {
//   0%, 100% { opacity: 0.45; }
//   50% { opacity: 1; }
// }

// @media (prefers-reduced-motion: reduce) {
//   .hls-capsule,
//   .hls-laser-fill,
//   .hls-arc,
//   .hls-filament-fill,
//   .hls-scan,
//   .hls-laser-scan {
//     transition: none;
//   }
//   .hls-swap { animation: none; }
//   .hls-capsule[data-status="loading"] .hls-scan {
//     animation: hls-pulse 1.4s ease-in-out infinite;
//   }
//   .hls-capsule[data-status="loading"] .hls-laser-scan {
//     width: 100%;
//     transform: none;
//     animation: hls-pulse 1.4s ease-in-out infinite;
//   }
//   /* Glyph swap keeps its fade, drops the scale/rotate/blur */
//   .hls-glyph-chevron,
//   .hls-glyph-retry {
//     transition: opacity 140ms ease, color 140ms ease;
//   }
//   .hls-glyph-retry,
//   .hls-capsule[data-status="error"] .hls-glyph-retry,
//   .hls-capsule[data-status="error"] .hls-glyph-chevron {
//     transform: none;
//     filter: none;
//   }
// }
// `;

// export const HoldToLoadSentinel: React.FC<HoldToLoadSentinelProps> = ({
//   activePage,
//   totalPages,
//   totalCount,
//   resourceName = "records",
//   isLoadingMore,
//   onLoadMore,
//   scrollContainerRef,
//   holdDurationMs = 800,
//   className = "",
//   loadError = false,
//   onRetry,
//   loadingSince = null,
//   isOffline: propIsOffline,
//   timeoutMs = DEFAULT_TIMEOUT_MS,
// }) => {
//   const uid = useId().replace(/:/g, "");
//   const gradId = `hold-sentinel-gradient-${uid}`;

//   const sentinelRef = useRef<HTMLDivElement>(null);
//   const [progress, setProgress] = useState(0);
//   // True while a wheel notch or a finger is actively driving the gauge (blocks spring-back decay)
//   const [isWheelHolding, setIsWheelHolding] = useState(false);
//   const [isPendingClickLoad, setIsPendingClickLoad] = useState(false);

//   const rawIsLoading = isLoadingMore || isPendingClickLoad;
//   const internalLoadStartRef = useRef<number | null>(null);
//   if (rawIsLoading && internalLoadStartRef.current === null) {
//     internalLoadStartRef.current = loadingSince ?? Date.now();
//   } else if (!rawIsLoading) {
//     internalLoadStartRef.current = null;
//   }
//   const effectiveLoadingSince = loadingSince ?? internalLoadStartRef.current;

//   const isInitialTimedOut =
//     rawIsLoading && !!effectiveLoadingSince && Date.now() - effectiveLoadingSince >= timeoutMs;
//   const [timedOut, setTimedOut] = useState(isInitialTimedOut);

//   const [onlineStatus, setOnlineStatus] = useState<boolean>(() => {
//     if (typeof propIsOffline === "boolean") return !propIsOffline;
//     return typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
//       ? navigator.onLine
//       : true;
//   });

//   useEffect(() => {
//     if (typeof propIsOffline === "boolean") {
//       setOnlineStatus(!propIsOffline);
//       return;
//     }
//     if (typeof window === "undefined") return;
//     const onOnline = () => setOnlineStatus(true);
//     const onOffline = () => setOnlineStatus(false);
//     window.addEventListener("online", onOnline);
//     window.addEventListener("offline", onOffline);
//     return () => {
//       window.removeEventListener("online", onOnline);
//       window.removeEventListener("offline", onOffline);
//     };
//   }, [propIsOffline]);

//   const holdStartTimeRef = useRef<number | null>(null);
//   const triggeredByHoldRef = useRef(false);
//   const decayRafRef = useRef<number | null>(null);

//   const isOffline = propIsOffline ?? !onlineStatus;
//   const effectiveHasError = loadError || timedOut || (rawIsLoading && isOffline);
//   const effectiveIsLoadingMore = rawIsLoading && !effectiveHasError;

//   const isInitialSlow =
//     effectiveIsLoadingMore &&
//     !!effectiveLoadingSince &&
//     Date.now() - effectiveLoadingSince >= SLOW_AFTER_MS;
//   const [slow, setSlow] = useState(isInitialSlow);

//   const radius = 14;
//   const status = getHoldSentinelStatus(
//     activePage,
//     totalPages,
//     effectiveIsLoadingMore,
//     progress,
//     effectiveHasError,
//     isOffline
//   );
//   const effectiveProgress = resolveEffectiveHoldProgress(
//     progress,
//     effectiveIsLoadingMore,
//     triggeredByHoldRef.current
//   );

//   const { circumference, strokeDashoffset } = computeHoldStrokeDashoffset(
//     effectiveProgress,
//     radius
//   );

//   const nextPageFormatted = String(Math.min(totalPages, activePage + 1)).padStart(2, "0");
//   const activePageFormatted = String(activePage).padStart(2, "0");
//   const totalPagesFormatted = String(totalPages).padStart(2, "0");
//   const pct = Math.round(progress * 100);

//   const triggerHoldLoad = useCallback(() => {
//     if (effectiveIsLoadingMore || activePage >= totalPages) return;
//     triggeredByHoldRef.current = true;
//     setProgress(1);
//     setIsWheelHolding(false);
//     holdStartTimeRef.current = null;
//     if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
//       try {
//         navigator.vibrate(16);
//       } catch {
//         // Ignore haptic failures
//       }
//     }
//     onLoadMore();
//   }, [effectiveIsLoadingMore, activePage, totalPages, onLoadMore]);

//   const triggerClickLoad = useCallback(() => {
//     if (effectiveIsLoadingMore || activePage >= totalPages) return;
//     triggeredByHoldRef.current = false;
//     setProgress(0);
//     setIsWheelHolding(false);
//     holdStartTimeRef.current = null;
//     setIsPendingClickLoad(true);
//     if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
//       try {
//         navigator.vibrate(16);
//       } catch {
//         // Ignore haptic failures
//       }
//     }
//     onLoadMore();
//   }, [effectiveIsLoadingMore, activePage, totalPages, onLoadMore]);

//   const handleRetry = useCallback(() => {
//     setTimedOut(false);
//     setIsPendingClickLoad(false);
//     if (onRetry) {
//       onRetry();
//     } else {
//       onLoadMore();
//     }
//   }, [onRetry, onLoadMore]);

//   // Resolve what actually scrolls: explicit ref, nearest overflow-y-auto ancestor, else the window.
//   const resolveScrollTarget = useCallback((): HTMLElement | Window | null => {
//     if (scrollContainerRef?.current) return scrollContainerRef.current;
//     if (sentinelRef.current) {
//       const overflowParent = sentinelRef.current.closest(
//         ".overflow-y-auto"
//       ) as HTMLElement | null;
//       if (overflowParent) return overflowParent;
//     }
//     return typeof window !== "undefined" ? window : null;
//   }, [scrollContainerRef]);

//   // Patience: after SLOW_AFTER_MS of waiting, say so. Measured from effectiveLoadingSince so a
//   // remounted copy picks up exactly where the live capsule was.
//   useEffect(() => {
//     if (!effectiveIsLoadingMore || effectiveHasError) {
//       setSlow(false);
//       return;
//     }
//     const elapsed = effectiveLoadingSince ? Date.now() - effectiveLoadingSince : 0;
//     if (elapsed >= SLOW_AFTER_MS) {
//       setSlow(true);
//       return;
//     }
//     const id = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS - elapsed);
//     return () => window.clearTimeout(id);
//   }, [effectiveIsLoadingMore, effectiveHasError, effectiveLoadingSince]);

//   // Circuit breaker: after timeoutMs of un-resolved loading, trip to Rose retry state
//   useEffect(() => {
//     if (!rawIsLoading) {
//       setTimedOut(false);
//       return;
//     }
//     if (timedOut) return;

//     const elapsed = effectiveLoadingSince ? Date.now() - effectiveLoadingSince : 0;
//     const remaining = Math.max(0, timeoutMs - elapsed);
//     if (remaining <= 0) {
//       setTimedOut(true);
//       return;
//     }
//     const id = window.setTimeout(() => setTimedOut(true), remaining);
//     return () => window.clearTimeout(id);
//   }, [rawIsLoading, timedOut, effectiveLoadingSince, timeoutMs]);

//   // Smooth spring-back decay when neither wheel nor finger is actively holding
//   useEffect(() => {
//     if (!isWheelHolding && progress > 0 && progress < 1 && !effectiveIsLoadingMore) {
//       const startDecay = () => {
//         setProgress((prev) => {
//           const next = Math.max(0, prev - 0.075);
//           if (next > 0) {
//             decayRafRef.current = requestAnimationFrame(startDecay);
//           }
//           return next;
//         });
//       };
//       decayRafRef.current = requestAnimationFrame(startDecay);
//       return () => {
//         if (decayRafRef.current) cancelAnimationFrame(decayRafRef.current);
//       };
//     }
//   }, [isWheelHolding, progress, effectiveIsLoadingMore]);

//   // Reset progress and pending states when loading finishes or activePage updates
//   useEffect(() => {
//     if (!isLoadingMore) {
//       setIsPendingClickLoad(false);
//       setProgress(0);
//       setIsWheelHolding(false);
//       triggeredByHoldRef.current = false;
//       holdStartTimeRef.current = null;
//     }
//   }, [isLoadingMore, activePage]);

//   useEffect(() => {
//     if (effectiveHasError) {
//       setIsPendingClickLoad(false);
//     }
//   }, [effectiveHasError]);

//   // Desktop: wheel listener for holding down at the bottom of the scroll container
//   useEffect(() => {
//     if (status === "loading" || status === "complete" || status === "error") return;

//     const target = resolveScrollTarget();
//     if (!target) return;

//     let wheelHoldTimer: number | null = null;

//     const onWheel = (e: Event) => {
//       const wheelEvent = e as WheelEvent;
//       if (wheelEvent.deltaY <= 0) {
//         holdStartTimeRef.current = null;
//         setIsWheelHolding(false);
//         setProgress(0);
//         return;
//       }

//       if (!isScrollTargetAtBottom(target)) return;

//       if (decayRafRef.current) {
//         cancelAnimationFrame(decayRafRef.current);
//         decayRafRef.current = null;
//       }

//       setIsWheelHolding(true);

//       if (holdStartTimeRef.current === null) {
//         holdStartTimeRef.current = Date.now();
//       }

//       const elapsed = Date.now() - holdStartTimeRef.current;
//       const nextProgress = Math.min(1, elapsed / holdDurationMs);
//       setProgress(nextProgress);

//       if (nextProgress >= 1) {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         triggerHoldLoad();
//       } else {
//         if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//         wheelHoldTimer = window.setTimeout(() => {
//           holdStartTimeRef.current = null;
//           setIsWheelHolding(false);
//         }, 260);
//       }
//     };

//     target.addEventListener("wheel", onWheel, { passive: true });

//     return () => {
//       target.removeEventListener("wheel", onWheel);
//       if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
//     };
//   }, [resolveScrollTarget, status, holdDurationMs, triggerHoldLoad]);

//   // Mobile: touch listener. Touch devices never fire "wheel", so the gesture is a finger drag
//   // upward once the list is at its bottom edge. The anchor is set the moment the list reaches the
//   // bottom (even mid-gesture), so one continuous swipe can scroll down AND keep pulling.
//   useEffect(() => {
//     if (status === "loading" || status === "complete" || status === "error") return;

//     const target = resolveScrollTarget();
//     if (!target) return;

//     let anchorY: number | null = null;

//     const resetGesture = () => {
//       anchorY = null;
//       holdStartTimeRef.current = null;
//       setIsWheelHolding(false);
//     };

//     const onTouchStart = () => {
//       anchorY = null;
//       holdStartTimeRef.current = null;
//     };

//     const onTouchMove = (e: Event) => {
//       const touch = (e as TouchEvent).touches[0];
//       if (!touch) return;

//       // Not at the bottom yet: just a normal scroll, nothing to track
//       if (!isScrollTargetAtBottom(target)) {
//         anchorY = null;
//         holdStartTimeRef.current = null;
//         return;
//       }

//       if (decayRafRef.current) {
//         cancelAnimationFrame(decayRafRef.current);
//         decayRafRef.current = null;
//       }

//       if (anchorY === null) {
//         anchorY = touch.clientY;
//         holdStartTimeRef.current = Date.now();
//       }

//       const pull = anchorY - touch.clientY; // positive = finger moving up = scrolling down

//       // Finger reversed (scrolling back up): drop the gauge
//       if (pull < -8) {
//         resetGesture();
//         setProgress(0);
//         return;
//       }

//       if (pull < TOUCH_PULL_DEADZONE_PX) return;

//       setIsWheelHolding(true);

//       const elapsed = holdStartTimeRef.current ? Date.now() - holdStartTimeRef.current : 0;
//       const nextProgress = computeTouchHoldProgress(pull, elapsed, holdDurationMs);
//       setProgress(nextProgress);

//       if (nextProgress >= 1) {
//         anchorY = null;
//         triggerHoldLoad();
//       }
//     };

//     // Finger lifted before the gauge filled: let the spring-back decay take over
//     const onTouchEnd = () => {
//       resetGesture();
//     };

//     target.addEventListener("touchstart", onTouchStart, { passive: true });
//     target.addEventListener("touchmove", onTouchMove, { passive: true });
//     target.addEventListener("touchend", onTouchEnd, { passive: true });
//     target.addEventListener("touchcancel", onTouchEnd, { passive: true });

//     return () => {
//       target.removeEventListener("touchstart", onTouchStart);
//       target.removeEventListener("touchmove", onTouchMove);
//       target.removeEventListener("touchend", onTouchEnd);
//       target.removeEventListener("touchcancel", onTouchEnd);
//     };
//   }, [resolveScrollTarget, status, holdDurationMs, triggerHoldLoad]);

//   /* ── Complete State: Architectural End-of-Ledger (EOF) Seal ────────────── */
//   if (status === "complete") {
//     return (
//       <>
//         <style>{HLS_CSS}</style>
//         <div
//           ref={sentinelRef}
//           data-status="complete"
//           className={`hls-root py-6 px-5 flex items-center justify-between gap-4 text-xs font-mono select-none ${className}`}
//         >
//           {/* <div className="inline-flex items-center gap-2 shrink-0">
//             <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
//               <CheckCircle2 className="w-3 h-3" />
//               <span>EOF</span>
//             </span>
//             <span className="font-sans font-medium text-xs text-foreground/80">
//               All {resourceName} loaded
//             </span>
//           </div> */}

//           {/* <div className="relative flex-1 flex items-center" aria-hidden="true">
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//             <div className="w-full h-px bg-gradient-to-r from-border/80 via-border/30 to-border/80 dark:from-white/15 dark:via-white/[0.05] dark:to-white/15" />
//             <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
//           </div> */}

//           {/* Right: Total Count Telemetry */}
//           <span className="text-[11px] font-mono tracking-wider uppercase text-muted-foreground/70 tabular-nums shrink-0">
//             {totalCount}  entries rendered
//           </span>
//         </div>
//       </>
//     );
//   }

//   /* ── Active / Holding / Waiting / Failed: Machined Tension Coupling ────── */

//   const isSlow = slow && status === "loading";

//   // Re-key the title only on meaningful state changes, so idle <-> holding doesn't re-animate it
//   const titleKey =
//     status === "error" ? "error" : status === "loading" ? (slow ? "slow" : "loading") : "base";

//   const ariaLabel =
//     status === "error"
//       ? `Couldn't load page ${nextPageFormatted}. Retry`
//       : status === "loading"
//       ? `Loading page ${nextPageFormatted}`
//       : `Hold to load page ${activePage + 1} of ${totalPages}`;

//   const liveMessage =
//     status === "error"
//       ? "Could not load more. Retry is available."
//       : status === "loading"
//       ? slow
//         ? "Slow network, still loading more."
//         : `Loading page ${nextPageFormatted}.`
//       : "";

//   return (
//     <>
//       <style>{HLS_CSS}</style>
//       <div
//         ref={sentinelRef}
//         data-status={status}
//         data-slow={isSlow ? "true" : "false"}
//         className={`hls-root py-4 sm:py-5 px-3 sm:px-5 pb-16 sm:pb-5 flex items-center justify-between gap-3 sm:gap-4 select-none w-full max-w-full ${className}`}
//       >
//         {/* Left Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="hls-filament-fill origin-right"
//               style={{ transform: `scaleX(${effectiveProgress})` }}
//             />
//           </div>
//         </div>

//         {/* Central Machined Tension Capsule */}
//         <button
//           type="button"
//           data-status={status}
//           aria-busy={status === "loading"}
//           onClick={() => {
//             if (status === "error") {
//               handleRetry();
//               return;
//             }
//             triggerClickLoad();
//           }}
//           disabled={status === "loading"}
//           aria-label={ariaLabel}
//           className="hls-capsule group outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-wait w-full sm:w-auto max-w-full sm:max-w-[580px] mx-auto sm:mx-0 min-w-0"
//         >
//           {/* Recessed Rotary Tension Gauge */}
//           <div className="hls-dial-well">
//             <svg
//               className="w-full h-full -rotate-90 pointer-events-none"
//               viewBox="0 0 36 36"
//               aria-hidden="true"
//             >
//               <defs>
//                 <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
//                   <stop offset="0%" className="hls-stop-hi" />
//                   <stop offset="100%" className="hls-stop-lo" />
//                 </linearGradient>
//               </defs>

//               {/* Micro vernier graduation ring */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r="11"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1"
//                 strokeDasharray="1 4.76"
//                 className="text-foreground/15"
//               />

//               {/* Outer track */}
//               <circle
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 className="text-border/50 dark:text-white/10"
//               />

//               {/* Tension progress arc: colour comes from the accent via the gradient stops */}
//               <circle
//                 className="hls-arc"
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke={`url(#${gradId})`}
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeDasharray={circumference}
//                 strokeDashoffset={strokeDashoffset}
//               />
//             </svg>

//             {/* Waiting: a short arc orbits the dial. Rotating the svg box keeps it on the compositor. */}
//             <svg className="hls-scan" viewBox="0 0 36 36" aria-hidden="true">
//               <circle
//                 cx="18"
//                 cy="18"
//                 r={radius}
//                 fill="none"
//                 stroke={`url(#${gradId})`}
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 pathLength={1}
//                 strokeDasharray="0.26 0.74"
//               />
//             </svg>

//             {/* Centre glyph. 13px at strokeWidth 2.9 draws a ~1.6px line (the icon scales its
//                 stroke with its size), close to the ring's weight. Centred: no offsets. While holding, the
//                 finger presses it down by progress x 3px. */}
//             <div
//               className="hls-glyph text-muted-foreground transition-colors duration-150 group-hover:text-foreground"
//               aria-hidden="true"
//             >
//               <span
//                 className="hls-glyph-chevron"
//                 style={
//                   status === "holding"
//                     ? { transform: `translateY(${(progress * CHEVRON_PRESS_PX).toFixed(2)}px)` }
//                     : undefined
//                 }
//               >
//                 <ChevronDown size={13} strokeWidth={2.9} />
//               </span>
//               <span className="hls-glyph-retry">
//                 <RotateCcw size={13} strokeWidth={2.9} />
//               </span>
//             </div>
//           </div>

//           {/* Telemetry Readout Column */}
//           <div className="flex flex-col items-start justify-center text-left flex-1 min-w-0 sm:min-w-[176px] pointer-events-none overflow-hidden">
//             <span className="text-[10.5px] sm:text-[11px] font-mono font-semibold tracking-tight text-foreground leading-tight truncate max-w-full">
//               <span key={titleKey} className="hls-swap truncate max-w-full">
//                 {status === "error" ? (
//                   <span className="text-rose-600 dark:text-rose-400">
//                     {`Couldn't load page ${nextPageFormatted}`}
//                   </span>
//                 ) : status === "loading" ? (
//                   slow ? (
//                     <span className="text-amber-600 dark:text-amber-400">Slow network, still trying</span>
//                   ) : (
//                     <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
//                       Fetching page {nextPageFormatted}
//                     </span>
//                   )
//                 ) : progress > 0 ? (
//                   <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
//                     Keep holding ({pct}%)
//                   </span>
//                 ) : (
//                   <span>Hold on scroll down to load more</span>
//                 )}
//               </span>
//             </span>

//             <div className="flex items-center gap-1.5 mt-0.5 text-[9.5px] sm:text-[10px] font-mono text-muted-foreground/70 tabular-nums leading-none truncate max-w-full">
//               {status === "error" ? (
//                 <span>Check your connection · tap to retry</span>
//               ) : (
//                 <>
//                   <span>
//                     Page {activePage} of {totalPages}
//                   </span>
//                   <span aria-hidden="true" className="opacity-40">
//                     •
//                   </span>
//                   <span aria-hidden="true" className="uppercase tracking-wider">
//                     {activePageFormatted}/{totalPagesFormatted}
//                   </span>
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Right Keycap Badge: next batch target, live tension %, or wait/failure state */}
//           <div className="hls-badge font-mono tabular-nums pointer-events-none shrink-0" aria-hidden="true">
//             {status === "error"
//               ? "RETRY"
//               : status === "loading"
//               ? "SYNC"
//               : progress > 0
//               ? `${String(pct).padStart(2, "0")}%`
//               : `→ PG ${nextPageFormatted}`}
//           </div>

//           {/* Bottom laser: determinate fill, plus a shuttle while we wait */}
//           <div className="hls-laser-track" aria-hidden="true">
//             <div
//               className="hls-laser-fill"
//               style={{ transform: `scaleX(${effectiveProgress})` }}
//             />
//             <div className="hls-laser-scan" />
//           </div>
//         </button>

//         {/* Right Horizon Rule + Inward Tension Filament */}
//         <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
//           <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
//             <div
//               className="hls-filament-fill origin-left"
//               style={{ transform: `scaleX(${effectiveProgress})` }}
//             />
//           </div>
//           <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
//         </div>

//         <span className="sr-only" role="status" aria-live="polite">
//           {liveMessage}
//         </span>
//       </div>
//     </>
//   );
// };

// export default HoldToLoadSentinel;

import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { ChevronDown, CheckCircle2, RotateCcw } from "lucide-react";

export interface HoldToLoadSentinelProps {
  activePage: number;
  totalPages: number;
  totalCount: number;
  resourceName?: string;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  holdDurationMs?: number;
  className?: string;
  /** The batch never arrived: the capsule becomes a retry control. */
  loadError?: boolean;
  onRetry?: () => void;
  /**
   * Epoch ms when the in-flight load began. Lets a remounted copy (the exit ghost)
   * show the same patience state the live capsule was in.
   */
  loadingSince?: number | null;
  /** Explicit offline indicator for tests or external network monitors */
  isOffline?: boolean;
  /** Timeout in ms before in-flight loading trips circuit breaker into Rose retry state */
  timeoutMs?: number;
  /**
   * On touch devices (no hover, coarse pointer) there is no wheel to "hold", so the next page
   * loads automatically as the capsule approaches the viewport. Desktop keeps the hold gesture.
   * Default: true.
   */
  autoLoadOnTouch?: boolean;
  /** How far below the viewport (px) the capsule may be before the auto-load fires. Default 400. */
  autoLoadMarginPx?: number;
}

export type HoldSentinelStatus = "idle" | "holding" | "loading" | "error" | "complete";

/** After this long in "loading" the capsule admits the network is slow. */
const SLOW_AFTER_MS = 4000;

/** Default circuit breaker: in-flight loading trips to Rose retry after 8s */
const DEFAULT_TIMEOUT_MS = 8000;

/** How far the chevron travels down under a full hold, in px. */
const CHEVRON_PRESS_PX = 3;

/** Default prefetch distance for touch auto-load. */
const DEFAULT_AUTO_LOAD_MARGIN_PX = 400;

/** Touch-first device: no hover capability and a coarse primary pointer. */
const COARSE_POINTER_QUERY = "(hover: none) and (pointer: coarse)";

/**
 * Pure helper: Computes circumference and stroke-dashoffset for circular ring progress.
 */
export function computeHoldStrokeDashoffset(progress: number, radius = 14) {
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const strokeDashoffset = circumference * (1 - clampedProgress);
  return { circumference, strokeDashoffset, clampedProgress };
}

/**
 * Pure helper: Evaluates whether an in-flight loading request has timed out.
 */
export function shouldTripSentinelTimeout(
  isLoadingMore: boolean,
  loadingDurationMs: number,
  timeoutMs: number = 10000
): boolean {
  return isLoadingMore && loadingDurationMs >= timeoutMs;
}

/**
 * Pure helper: Resolves current visual state of the hold sentinel.
 */
export function getHoldSentinelStatus(
  activePage: number,
  totalPages: number,
  isLoadingMore: boolean,
  progress: number,
  hasError = false,
  isOffline = false
): HoldSentinelStatus {
  if (totalPages > 0 && activePage >= totalPages) return "complete";
  if (hasError || (isLoadingMore && isOffline)) return "error";
  if (isLoadingMore) return "loading";
  if (progress > 0) return "holding";
  return "idle";
}

/**
 * Pure helper: Resolves the effective tension progress for the sentinel gauge and laser.
 * - When loading was triggered by scroll-hold, the gauge was full (1.0) and remains full (dimmed).
 * - When loading was triggered by click or auto-load (or when idle), progress is 0, so the gauge
 *   does not play a split-second filling animation; instead the orbiting scan spinner takes over
 *   immediately.
 */
export function resolveEffectiveHoldProgress(
  progress: number,
  isLoadingMore: boolean,
  triggeredByHold: boolean
): number {
  if (isLoadingMore) {
    return triggeredByHold ? 1 : 0;
  }
  return Math.max(0, Math.min(1, progress));
}

/**
 * Pure helper: Is the scroll target (window or element) scrolled to its bottom edge?
 */
export function isScrollTargetAtBottom(target: HTMLElement | Window): boolean {
  if (typeof window !== "undefined" && target === window) {
    const doc = document.documentElement;
    return window.innerHeight + window.scrollY >= doc.scrollHeight - 24;
  }
  const el = target as HTMLElement;
  return el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
}

/* ────────────────────────────────────────────────────────────────────────────
 * Styles — Machined Tension Gate & Architectural EOF Seal
 *
 * COLOUR: one accent drives every coloured part (rim, ring, both arcs, glyph, laser, filaments,
 * badge). It is stored as space-separated channels so each use can set its own alpha:
 * rgb(var(--hls-accent) / 0.3). State rules below swap the accent, never individual parts, so
 * emerald -> amber -> rose always moves together and can't drift.
 *
 * MOTION while waiting is deliberately one voice: the arc orbits (linear, constant motion) and the
 * laser shuttles. The glyph is still: the arc already says "waiting", and a second loop with a
 * different period only reads as jitter. Reduced motion swaps both for one gentle opacity pulse.
 * ──────────────────────────────────────────────────────────────────────────── */

const HLS_CSS = `
.hls-root {
  --hls-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --hls-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --hls-surface: rgba(255, 255, 255, 0.88);
  --hls-border: rgba(15, 23, 42, 0.12);
  --hls-inner-hi: rgba(255, 255, 255, 0.92);
  --hls-well: rgba(15, 23, 42, 0.05);
  --hls-keycap: rgba(15, 23, 42, 0.06);
  --hls-shadow: rgba(15, 23, 42, 0.07);
  --hls-accent: 16 185 129;
  --hls-accent-hi: 52 211 153;
}

.dark .hls-root {
  --hls-surface: rgba(11, 15, 23, 0.86);
  --hls-border: rgba(255, 255, 255, 0.12);
  --hls-inner-hi: rgba(255, 255, 255, 0.08);
  --hls-well: rgba(0, 0, 0, 0.42);
  --hls-keycap: rgba(255, 255, 255, 0.07);
  --hls-shadow: rgba(0, 0, 0, 0.45);
}

/* Waiting a while: everything warms to amber together */
.hls-root[data-status="loading"][data-slow="true"] {
  --hls-accent: 245 158 11;
  --hls-accent-hi: 251 191 36;
}

/* Gave up waiting: rose, and the whole capsule is the retry button */
.hls-root[data-status="error"] {
  --hls-accent: 244 63 94;
  --hls-accent-hi: 251 113 133;
}

.hls-capsule {
  position: relative;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 580px;
  gap: 12px;
  height: 48px;
  padding: 0 12px 0 8px;
  border-radius: 14px;
  background: var(--hls-surface);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  box-shadow:
    0 0 0 1px var(--hls-border),
    inset 0 1px 0 0 var(--hls-inner-hi),
    0 10px 26px -6px var(--hls-shadow);
  transition:
    transform 160ms var(--hls-ease),
    box-shadow 240ms ease,
    background-color 200ms ease;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

@media (min-width: 640px) {
  .hls-capsule {
    width: auto;
    min-width: 320px;
    max-width: 580px;
  }
}

/* Neutral hover rim: idle only, pointer-fine only so touch taps never stick */
@media (hover: hover) and (pointer: fine) {
  .hls-capsule[data-status="idle"]:hover {
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--hls-border) 60%, currentColor),
      inset 0 1px 0 0 var(--hls-inner-hi),
      0 14px 32px -6px var(--hls-shadow);
  }
}

.hls-capsule[data-status="holding"],
.hls-capsule[data-status="loading"],
.hls-capsule[data-status="error"] {
  box-shadow:
    0 0 0 1px rgb(var(--hls-accent) / 0.5),
    inset 0 1px 0 0 var(--hls-inner-hi),
    0 14px 34px -6px rgb(var(--hls-accent) / 0.16);
}

.hls-capsule:active:not(:disabled) {
  transform: scale(0.97);
}

/* Recessed rotary tension well */
.hls-dial-well {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--hls-well);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
  display: grid;
  place-items: center;
  flex: none;
}

/* Gradient stops follow the accent (and transition with it) */
.hls-stop-hi {
  stop-color: rgb(var(--hls-accent-hi));
  transition: stop-color 300ms ease;
}
.hls-stop-lo {
  stop-color: rgb(var(--hls-accent));
  transition: stop-color 300ms ease;
}

/* Determinate progress arc: dims while we wait, the scan arc takes over */
.hls-arc {
  transition: stroke-dashoffset 75ms ease-out, opacity 180ms ease-out;
}
.hls-capsule[data-status="loading"] .hls-arc {
  opacity: 0.3;
}

/* Indeterminate scan arc: faster spin reads as faster loading */
.hls-scan {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms ease-out;
}
.hls-capsule[data-status="loading"] .hls-scan {
  opacity: 1;
  animation: hls-spin 800ms linear infinite;
}

/* Centre glyph: chevron <-> retry, stacked so they can swap instead of pop */
.hls-glyph {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}
.hls-glyph-chevron,
.hls-glyph-retry {
  grid-area: 1 / 1;
  display: grid;
  place-items: center;
  transition:
    transform 200ms var(--hls-ease-out),
    opacity 180ms ease,
    filter 180ms ease,
    color 200ms ease;
}
/* Holding: the finger presses the chevron (inline translate), so no easing: it must not lag the gesture.
   On release the base transition above settles it back in 200ms ease-out. */
.hls-capsule[data-status="holding"] .hls-glyph-chevron {
  color: rgb(var(--hls-accent));
  transition: color 150ms ease, opacity 180ms ease;
}
/* Waiting: still, tinted to the state, quieter than the arc doing the talking */
.hls-capsule[data-status="loading"] .hls-glyph-chevron {
  color: rgb(var(--hls-accent));
  opacity: 0.6;
}
.hls-glyph-retry {
  color: rgb(var(--hls-accent));
  opacity: 0;
  transform: scale(0.5) rotate(-60deg);
  filter: blur(2px);
}
.hls-capsule[data-status="error"] .hls-glyph-retry {
  opacity: 1;
  transform: none;
  filter: none;
}
.hls-capsule[data-status="error"] .hls-glyph-chevron {
  opacity: 0;
  transform: scale(0.5);
  filter: blur(2px);
}

/* Bottom laser: determinate fill (dimmed while waiting) + a shuttle for the wait */
.hls-laser-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: transparent;
  overflow: hidden;
  pointer-events: none;
}
.hls-laser-fill {
  width: 100%;
  height: 100%;
  background: rgb(var(--hls-accent));
  transform-origin: left center;
  transition: transform 60ms linear, opacity 180ms ease-out, background-color 300ms ease;
}
.hls-capsule[data-status="loading"] .hls-laser-fill {
  opacity: 0.2;
}
.hls-laser-scan {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 34%;
  opacity: 0;
  background: linear-gradient(90deg, transparent, rgb(var(--hls-accent-hi)), transparent);
  transform: translateX(-100%);
  transition: opacity 180ms ease-out;
}
.hls-capsule[data-status="loading"] .hls-laser-scan {
  opacity: 1;
  animation: hls-shuttle 1.3s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}

/* Side filaments: full but dim while waiting */
.hls-filament-fill {
  position: absolute;
  inset: 0;
  background: rgb(var(--hls-accent));
  transition: transform 75ms ease-out, opacity 180ms ease-out, background-color 300ms ease;
}
.hls-root[data-status="loading"] .hls-filament-fill {
  opacity: 0.35;
}

/* Right-side keycap badge */
.hls-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  min-width: 52px;
  padding: 0 7px;
  border-radius: 7px;
  background: var(--hls-keycap);
  border: 1px solid var(--hls-border);
  box-shadow: inset 0 1px 0 var(--hls-inner-hi);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  transition: color 200ms ease, border-color 200ms ease, background-color 200ms ease;
  flex-shrink: 0;
}

@media (max-width: 639px) {
  .hls-capsule {
    width: 100%;
    height: 52px;
    gap: 10px;
    padding: 0 12px 0 10px;
    border-radius: 16px;
  }
  .hls-badge {
    height: 26px;
    min-width: 50px;
    padding: 0 8px;
  }
}
.hls-capsule[data-status="holding"] .hls-badge,
.hls-capsule[data-status="loading"] .hls-badge,
.hls-capsule[data-status="error"] .hls-badge {
  color: rgb(var(--hls-accent));
  border-color: rgb(var(--hls-accent) / 0.38);
  background: rgb(var(--hls-accent) / 0.08);
}

/* Title text swaps between states: fade + 3px settle, no exit animation */
.hls-swap {
  display: inline-block;
  animation: hls-swap-in 200ms var(--hls-ease) both;
}

@keyframes hls-spin {
  to { transform: rotate(360deg); }
}
@keyframes hls-shuttle {
  from { transform: translateX(-100%); }
  to { transform: translateX(300%); }
}
@keyframes hls-swap-in {
  from { opacity: 0; transform: translateY(3px); }
}
@keyframes hls-pulse {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .hls-capsule,
  .hls-laser-fill,
  .hls-arc,
  .hls-filament-fill,
  .hls-scan,
  .hls-laser-scan {
    transition: none;
  }
  .hls-swap { animation: none; }
  .hls-capsule[data-status="loading"] .hls-scan {
    animation: hls-pulse 1.4s ease-in-out infinite;
  }
  .hls-capsule[data-status="loading"] .hls-laser-scan {
    width: 100%;
    transform: none;
    animation: hls-pulse 1.4s ease-in-out infinite;
  }
  /* Glyph swap keeps its fade, drops the scale/rotate/blur */
  .hls-glyph-chevron,
  .hls-glyph-retry {
    transition: opacity 140ms ease, color 140ms ease;
  }
  .hls-glyph-retry,
  .hls-capsule[data-status="error"] .hls-glyph-retry,
  .hls-capsule[data-status="error"] .hls-glyph-chevron {
    transform: none;
    filter: none;
  }
}
`;

export const HoldToLoadSentinel: React.FC<HoldToLoadSentinelProps> = ({
  activePage,
  totalPages,
  totalCount,
  resourceName = "records",
  isLoadingMore,
  onLoadMore,
  scrollContainerRef,
  holdDurationMs = 800,
  className = "",
  loadError = false,
  onRetry,
  loadingSince = null,
  isOffline: propIsOffline,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  autoLoadOnTouch = true,
  autoLoadMarginPx = DEFAULT_AUTO_LOAD_MARGIN_PX,
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `hold-sentinel-gradient-${uid}`;

  const sentinelRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [isWheelHolding, setIsWheelHolding] = useState(false);
  const [isPendingClickLoad, setIsPendingClickLoad] = useState(false);

  // Touch-first device? Then the list auto-loads; there is no wheel to hold.
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(COARSE_POINTER_QUERY).matches
      : false
  );
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(COARSE_POINTER_QUERY);
    const onChange = () => setIsCoarsePointer(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  const autoLoadActive = autoLoadOnTouch && isCoarsePointer;

  const rawIsLoading = isLoadingMore || isPendingClickLoad;
  const internalLoadStartRef = useRef<number | null>(null);
  if (rawIsLoading && internalLoadStartRef.current === null) {
    internalLoadStartRef.current = loadingSince ?? Date.now();
  } else if (!rawIsLoading) {
    internalLoadStartRef.current = null;
  }
  const effectiveLoadingSince = loadingSince ?? internalLoadStartRef.current;

  const isInitialTimedOut =
    rawIsLoading && !!effectiveLoadingSince && Date.now() - effectiveLoadingSince >= timeoutMs;
  const [timedOut, setTimedOut] = useState(isInitialTimedOut);

  const [onlineStatus, setOnlineStatus] = useState<boolean>(() => {
    if (typeof propIsOffline === "boolean") return !propIsOffline;
    return typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
      ? navigator.onLine
      : true;
  });

  useEffect(() => {
    if (typeof propIsOffline === "boolean") {
      setOnlineStatus(!propIsOffline);
      return;
    }
    if (typeof window === "undefined") return;
    const onOnline = () => setOnlineStatus(true);
    const onOffline = () => setOnlineStatus(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [propIsOffline]);

  const holdStartTimeRef = useRef<number | null>(null);
  const triggeredByHoldRef = useRef(false);
  const decayRafRef = useRef<number | null>(null);
  // Last page we auto-loaded from: stops the observer re-firing for the same page
  const autoTriggeredPageRef = useRef<number | null>(null);

  const isOffline = propIsOffline ?? !onlineStatus;
  const effectiveHasError = loadError || timedOut || (rawIsLoading && isOffline);
  const effectiveIsLoadingMore = rawIsLoading && !effectiveHasError;

  const isInitialSlow =
    effectiveIsLoadingMore &&
    !!effectiveLoadingSince &&
    Date.now() - effectiveLoadingSince >= SLOW_AFTER_MS;
  const [slow, setSlow] = useState(isInitialSlow);

  const radius = 14;
  const status = getHoldSentinelStatus(
    activePage,
    totalPages,
    effectiveIsLoadingMore,
    progress,
    effectiveHasError,
    isOffline
  );
  const effectiveProgress = resolveEffectiveHoldProgress(
    progress,
    effectiveIsLoadingMore,
    triggeredByHoldRef.current
  );

  const { circumference, strokeDashoffset } = computeHoldStrokeDashoffset(
    effectiveProgress,
    radius
  );

  const nextPageFormatted = String(Math.min(totalPages, activePage + 1)).padStart(2, "0");
  const activePageFormatted = String(activePage).padStart(2, "0");
  const totalPagesFormatted = String(totalPages).padStart(2, "0");
  const pct = Math.round(progress * 100);

  const triggerHoldLoad = useCallback(() => {
    if (effectiveIsLoadingMore || activePage >= totalPages) return;
    triggeredByHoldRef.current = true;
    setProgress(1);
    setIsWheelHolding(false);
    holdStartTimeRef.current = null;
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(16);
      } catch {
        // Ignore haptic failures
      }
    }
    onLoadMore();
  }, [effectiveIsLoadingMore, activePage, totalPages, onLoadMore]);

  const triggerClickLoad = useCallback(() => {
    if (effectiveIsLoadingMore || activePage >= totalPages) return;
    triggeredByHoldRef.current = false;
    setProgress(0);
    setIsWheelHolding(false);
    holdStartTimeRef.current = null;
    setIsPendingClickLoad(true);
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(16);
      } catch {
        // Ignore haptic failures
      }
    }
    onLoadMore();
  }, [effectiveIsLoadingMore, activePage, totalPages, onLoadMore]);

  // Auto-load: same as a tap, but silent (no haptic buzz while the user is mid-scroll)
  const triggerAutoLoad = useCallback(() => {
    if (effectiveIsLoadingMore || activePage >= totalPages) return;
    triggeredByHoldRef.current = false;
    setProgress(0);
    setIsWheelHolding(false);
    holdStartTimeRef.current = null;
    setIsPendingClickLoad(true);
    onLoadMore();
  }, [effectiveIsLoadingMore, activePage, totalPages, onLoadMore]);

  const handleRetry = useCallback(() => {
    setTimedOut(false);
    setIsPendingClickLoad(false);
    if (onRetry) {
      onRetry();
    } else {
      onLoadMore();
    }
  }, [onRetry, onLoadMore]);

  // Resolve what actually scrolls: explicit ref, nearest overflow-y-auto ancestor, else the window.
  const resolveScrollTarget = useCallback((): HTMLElement | Window | null => {
    if (scrollContainerRef?.current) return scrollContainerRef.current;
    if (sentinelRef.current) {
      const overflowParent = sentinelRef.current.closest(
        ".overflow-y-auto"
      ) as HTMLElement | null;
      if (overflowParent) return overflowParent;
    }
    return typeof window !== "undefined" ? window : null;
  }, [scrollContainerRef]);

  // Patience: after SLOW_AFTER_MS of waiting, say so. Measured from effectiveLoadingSince so a
  // remounted copy picks up exactly where the live capsule was.
  useEffect(() => {
    if (!effectiveIsLoadingMore || effectiveHasError) {
      setSlow(false);
      return;
    }
    const elapsed = effectiveLoadingSince ? Date.now() - effectiveLoadingSince : 0;
    if (elapsed >= SLOW_AFTER_MS) {
      setSlow(true);
      return;
    }
    const id = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS - elapsed);
    return () => window.clearTimeout(id);
  }, [effectiveIsLoadingMore, effectiveHasError, effectiveLoadingSince]);

  // Circuit breaker: after timeoutMs of un-resolved loading, trip to Rose retry state
  useEffect(() => {
    if (!rawIsLoading) {
      setTimedOut(false);
      return;
    }
    if (timedOut) return;

    const elapsed = effectiveLoadingSince ? Date.now() - effectiveLoadingSince : 0;
    const remaining = Math.max(0, timeoutMs - elapsed);
    if (remaining <= 0) {
      setTimedOut(true);
      return;
    }
    const id = window.setTimeout(() => setTimedOut(true), remaining);
    return () => window.clearTimeout(id);
  }, [rawIsLoading, timedOut, effectiveLoadingSince, timeoutMs]);

  // Smooth spring-back decay when the wheel is not actively holding
  useEffect(() => {
    if (!isWheelHolding && progress > 0 && progress < 1 && !effectiveIsLoadingMore) {
      const startDecay = () => {
        setProgress((prev) => {
          const next = Math.max(0, prev - 0.075);
          if (next > 0) {
            decayRafRef.current = requestAnimationFrame(startDecay);
          }
          return next;
        });
      };
      decayRafRef.current = requestAnimationFrame(startDecay);
      return () => {
        if (decayRafRef.current) cancelAnimationFrame(decayRafRef.current);
      };
    }
  }, [isWheelHolding, progress, effectiveIsLoadingMore]);

  // Reset progress and pending states when loading finishes or activePage updates
  useEffect(() => {
    if (!isLoadingMore) {
      setIsPendingClickLoad(false);
      setProgress(0);
      setIsWheelHolding(false);
      triggeredByHoldRef.current = false;
      holdStartTimeRef.current = null;
    }
  }, [isLoadingMore, activePage]);

  useEffect(() => {
    if (effectiveHasError) {
      setIsPendingClickLoad(false);
      // Allow auto-load / scroll retry again after an error clears
      autoTriggeredPageRef.current = null;
    }
  }, [effectiveHasError]);

  // Desktop: wheel listener for holding down at the bottom of the scroll container
  useEffect(() => {
    if (status === "loading" || status === "complete" || status === "error") return;

    const target = resolveScrollTarget();
    if (!target) return;

    let wheelHoldTimer: number | null = null;

    const onWheel = (e: Event) => {
      const wheelEvent = e as WheelEvent;
      if (wheelEvent.deltaY <= 0) {
        holdStartTimeRef.current = null;
        setIsWheelHolding(false);
        setProgress(0);
        return;
      }

      if (!isScrollTargetAtBottom(target)) return;

      if (decayRafRef.current) {
        cancelAnimationFrame(decayRafRef.current);
        decayRafRef.current = null;
      }

      setIsWheelHolding(true);

      if (holdStartTimeRef.current === null) {
        holdStartTimeRef.current = Date.now();
      }

      const elapsed = Date.now() - holdStartTimeRef.current;
      const nextProgress = Math.min(1, elapsed / holdDurationMs);
      setProgress(nextProgress);

      if (nextProgress >= 1) {
        if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
        triggerHoldLoad();
      } else {
        if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
        wheelHoldTimer = window.setTimeout(() => {
          holdStartTimeRef.current = null;
          setIsWheelHolding(false);
        }, 260);
      }
    };

    target.addEventListener("wheel", onWheel, { passive: true });

    return () => {
      target.removeEventListener("wheel", onWheel);
      if (wheelHoldTimer) window.clearTimeout(wheelHoldTimer);
    };
  }, [resolveScrollTarget, status, holdDurationMs, triggerHoldLoad]);

  // Mobile: infinite scroll. No touch listeners at all: an IntersectionObserver watches the
  // capsule and loads the next page while it is still `autoLoadMarginPx` below the viewport, so
  // new items are usually in place before the user's thumb gets there. It works with momentum
  // scrolling, never competes with native scrolling, and re-observes after every page so a short
  // page that still leaves the capsule on screen keeps loading until the screen is filled.
  useEffect(() => {
    if (!autoLoadActive) return;
    if (status !== "idle") return; // loading / error / complete / holding: nothing to start
    if (typeof IntersectionObserver === "undefined") return;

    const node = sentinelRef.current;
    if (!node) return;

    const target = resolveScrollTarget();
    const root = target && target !== window ? (target as HTMLElement) : null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || !entry.isIntersecting) return;
        // One auto-load per page: a failed load must be retried by the user, not looped
        if (autoTriggeredPageRef.current === activePage) return;
        autoTriggeredPageRef.current = activePage;
        triggerAutoLoad();
      },
      { root, rootMargin: `0px 0px ${autoLoadMarginPx}px 0px`, threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [autoLoadActive, status, activePage, autoLoadMarginPx, resolveScrollTarget, triggerAutoLoad]);

  /* ── Complete State: Architectural End-of-Ledger (EOF) Seal ────────────── */
  if (status === "complete") {
    return (
      <>
        <style>{HLS_CSS}</style>
        <div
          ref={sentinelRef}
          data-status="complete"
          className={`hls-root py-6 px-5 flex items-center justify-between gap-4 text-xs font-mono select-none ${className}`}
        >
          {/* <div className="inline-flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
              <CheckCircle2 className="w-3 h-3" />
              <span>EOF</span>
            </span>
            <span className="font-sans font-medium text-xs text-foreground/80">
              All {resourceName} loaded
            </span>
          </div> */}

          {/* <div className="relative flex-1 flex items-center" aria-hidden="true">
            <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
            <div className="w-full h-px bg-gradient-to-r from-border/80 via-border/30 to-border/80 dark:from-white/15 dark:via-white/[0.05] dark:to-white/15" />
            <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
          </div> */}

          {/* Right: Total Count Telemetry */}
          <span className="text-[11px] font-mono tracking-wider uppercase text-muted-foreground/70 tabular-nums shrink-0">
            {totalCount}  entries rendered
          </span>
        </div>
      </>
    );
  }

  /* ── Active / Holding / Waiting / Failed: Machined Tension Coupling ────── */

  const isSlow = slow && status === "loading";

  // Re-key the title only on meaningful state changes, so idle <-> holding doesn't re-animate it
  const titleKey =
    status === "error" ? "error" : status === "loading" ? (slow ? "slow" : "loading") : "base";

  const ariaLabel =
    status === "error"
      ? `Couldn't load page ${nextPageFormatted}. Retry`
      : status === "loading"
      ? `Loading page ${nextPageFormatted}`
      : autoLoadActive
      ? `Load page ${activePage + 1} of ${totalPages}`
      : `Hold to load page ${activePage + 1} of ${totalPages}`;

  const liveMessage =
    status === "error"
      ? "Could not load more. Retry is available."
      : status === "loading"
      ? slow
        ? "Slow network, still loading more."
        : `Loading page ${nextPageFormatted}.`
      : "";

  return (
    <>
      <style>{HLS_CSS}</style>
      <div
        ref={sentinelRef}
        data-status={status}
        data-slow={isSlow ? "true" : "false"}
        className={`hls-root py-4 sm:py-5 px-3 sm:px-5 pb-6 sm:pb-5 flex items-center justify-between gap-3 sm:gap-4 select-none w-full max-w-full ${className}`}
      >
        {/* Left Horizon Rule + Inward Tension Filament */}
        <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
          <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
          <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
            <div
              className="hls-filament-fill origin-right"
              style={{ transform: `scaleX(${effectiveProgress})` }}
            />
          </div>
        </div>

        {/* Central Machined Tension Capsule */}
        <button
          type="button"
          data-status={status}
          aria-busy={status === "loading"}
          onClick={() => {
            if (status === "error") {
              handleRetry();
              return;
            }
            triggerClickLoad();
          }}
          disabled={status === "loading"}
          aria-label={ariaLabel}
          className="hls-capsule group outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:cursor-wait w-full sm:w-auto max-w-full sm:max-w-[580px] mx-auto sm:mx-0 min-w-0"
        >
          {/* Recessed Rotary Tension Gauge */}
          <div className="hls-dial-well">
            <svg
              className="w-full h-full -rotate-90 pointer-events-none"
              viewBox="0 0 36 36"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" className="hls-stop-hi" />
                  <stop offset="100%" className="hls-stop-lo" />
                </linearGradient>
              </defs>

              {/* Micro vernier graduation ring */}
              <circle
                cx="18"
                cy="18"
                r="11"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="1 4.76"
                className="text-foreground/15"
              />

              {/* Outer track */}
              <circle
                cx="18"
                cy="18"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-border/50 dark:text-white/10"
              />

              {/* Tension progress arc: colour comes from the accent via the gradient stops */}
              <circle
                className="hls-arc"
                cx="18"
                cy="18"
                r={radius}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>

            {/* Waiting: a short arc orbits the dial. Rotating the svg box keeps it on the compositor. */}
            <svg className="hls-scan" viewBox="0 0 36 36" aria-hidden="true">
              <circle
                cx="18"
                cy="18"
                r={radius}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth="2"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="0.26 0.74"
              />
            </svg>

            {/* Centre glyph. 13px at strokeWidth 2.9 draws a ~1.6px line (the icon scales its
                stroke with its size), close to the ring's weight. Centred: no offsets. While holding, the
                finger presses it down by progress x 3px. */}
            <div
              className="hls-glyph text-muted-foreground transition-colors duration-150 group-hover:text-foreground"
              aria-hidden="true"
            >
              <span
                className="hls-glyph-chevron"
                style={
                  status === "holding"
                    ? { transform: `translateY(${(progress * CHEVRON_PRESS_PX).toFixed(2)}px)` }
                    : undefined
                }
              >
                <ChevronDown size={13} strokeWidth={2.9} />
              </span>
              <span className="hls-glyph-retry">
                <RotateCcw size={13} strokeWidth={2.9} />
              </span>
            </div>
          </div>

          {/* Telemetry Readout Column */}
          <div className="flex flex-col items-start justify-center text-left flex-1 min-w-0 sm:min-w-[176px] pointer-events-none overflow-hidden">
            <span className="text-[10.5px] sm:text-[11px] font-mono font-semibold tracking-tight text-foreground leading-tight truncate max-w-full">
              <span key={titleKey} className="hls-swap truncate max-w-full">
                {status === "error" ? (
                  <span className="text-rose-600 dark:text-rose-400">
                    {`Couldn't load page ${nextPageFormatted}`}
                  </span>
                ) : status === "loading" ? (
                  slow ? (
                    <span className="text-amber-600 dark:text-amber-400">Slow network, still trying</span>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                      Fetching page {nextPageFormatted}
                    </span>
                  )
                ) : progress > 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                    Keep holding ({pct}%)
                  </span>
                ) : autoLoadActive ? (
                  <span>Tap or scroll to load more</span>
                ) : (
                  <span>Hold on scroll down to load more</span>
                )}
              </span>
            </span>

            <div className="flex items-center gap-1.5 mt-0.5 text-[9.5px] sm:text-[10px] font-mono text-muted-foreground/70 tabular-nums leading-none truncate max-w-full">
              {status === "error" ? (
                <span>Check your connection · tap to retry</span>
              ) : (
                <>
                  <span>
                    Page {activePage} of {totalPages}
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    •
                  </span>
                  <span aria-hidden="true" className="uppercase tracking-wider">
                    {activePageFormatted}/{totalPagesFormatted}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right Keycap Badge: next batch target, live tension %, or wait/failure state */}
          <div className="hls-badge font-mono tabular-nums pointer-events-none shrink-0" aria-hidden="true">
            {status === "error"
              ? "RETRY"
              : status === "loading"
              ? "SYNC"
              : progress > 0
              ? `${String(pct).padStart(2, "0")}%`
              : `→ PG ${nextPageFormatted}`}
          </div>

          {/* Bottom laser: determinate fill, plus a shuttle while we wait */}
          <div className="hls-laser-track" aria-hidden="true">
            <div
              className="hls-laser-fill"
              style={{ transform: `scaleX(${effectiveProgress})` }}
            />
            <div className="hls-laser-scan" />
          </div>
        </button>

        {/* Right Horizon Rule + Inward Tension Filament */}
        <div className="relative flex-1 hidden sm:flex items-center" aria-hidden="true">
          <div className="relative w-full h-px bg-border/60 dark:bg-white/10 overflow-hidden">
            <div
              className="hls-filament-fill origin-left"
              style={{ transform: `scaleX(${effectiveProgress})` }}
            />
          </div>
          <span className="w-px h-2.5 bg-border/80 dark:bg-white/15" />
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {liveMessage}
        </span>
      </div>
    </>
  );
};

export default HoldToLoadSentinel;