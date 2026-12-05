// import React from "react";
// import { calculatePageRange, formatPageWaymarkerLabel } from "@/utils/paginationUtils";

// export interface StreamPageWaymarkerProps {
//   page: number;
//   limit: number;
//   total: number;
//   resourceName?: string;
//   className?: string;
// }

// export function buildWaymarkerProps({
//   page,
//   limit,
//   total,
//   resourceName = "items",
// }: StreamPageWaymarkerProps) {
//   const { start, end } = calculatePageRange(page, limit, total);
//   const label = formatPageWaymarkerLabel(page, limit, total, resourceName);
//   const ariaLabel = `Waymarker for Page ${page}, showing ${start} to ${end} of ${total} ${resourceName}`;

//   return {
//     pageIndex: page,
//     testId: `stream-waymarker-${page}`,
//     label,
//     ariaLabel,
//   };
// }

// /**
//  * In-stream hairline waymarker rendered between streaming page batches.
//  * Serves as an visual anchor and IntersectionObserver sentinel for active page tracking.
//  */
// export const StreamPageWaymarker: React.FC<StreamPageWaymarkerProps> = ({
//   page,
//   limit,
//   total,
//   resourceName = "items",
//   className = "",
// }) => {
//   const { testId, label, ariaLabel } = buildWaymarkerProps({
//     page,
//     limit,
//     total,
//     resourceName,
//   });

//   return (
//     <div
//       data-testid={testId}
//       data-page-index={page}
//       role="separator"
//       aria-label={ariaLabel}
//       className={`stream-page-sentinel relative py-6 flex items-center justify-center my-4 select-none ${className}`}
//     >
//       {/* Hairline subtle gradient divider */}
//       <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-border/50 dark:via-white/10 to-transparent" />

//       {/* Pill badge */}
//       <div className="relative z-10 inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-background/90 dark:bg-[#0c101c]/90 border border-border/60 text-muted-foreground shadow-sm backdrop-blur-md">
//         <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
//         <span className="tabular-nums">{label}</span>
//       </div>
//     </div>
//   );
// };

// export default StreamPageWaymarker;

import React from "react";
import { calculatePageRange, formatPageWaymarkerLabel } from "@/utils/paginationUtils";
import { cn } from "@/lib/utils";

export interface StreamPageWaymarkerProps {
  page: number;
  limit: number;
  total: number;
  resourceName?: string;
  className?: string;
}

/**
 * True glassmorphic surface classes for in-stream delimiter waymarkers.
 * - Frosted translucent glass background that visibly diffuses background lines
 * - Deep 20px optical blur (backdrop-blur-[20px] & [-webkit-backdrop-filter:blur(20px)])
 * - Soft diffuse elevation shadow (0 4px 30px rgba(0, 0, 0, 0.15))
 * - Only border-b matching standard table rows (NO border at the top)
 */
export const WAYMARKER_GLASS_CLASSES =
  "bg-background/60 dark:bg-[#0c1417]/75 backdrop-blur-[20px] [-webkit-backdrop-filter:blur(20px)] border-b border-border/20 dark:border-white/[0.06] shadow-[0_4px_30px_rgba(0,0,0,0.15)]";

export function buildWaymarkerContainerClasses(className: string = "") {
  return cn(
    "stream-page-sentinel group/waymarker relative py-3.5 px-5 flex items-center justify-between gap-4 my-0 select-none z-[2] transition-colors duration-200",
    WAYMARKER_GLASS_CLASSES,
    className
  );
}

export function buildWaymarkerProps({
  page,
  limit,
  total,
  resourceName = "items",
}: StreamPageWaymarkerProps) {
  const { start, end } = calculatePageRange(page, limit, total);
  const label = formatPageWaymarkerLabel(page, limit, total, resourceName);
  const ariaLabel = `Waymarker for Page ${page}, showing ${start} to ${end} of ${total} ${resourceName}`;

  return {
    pageIndex: page,
    testId: `stream-waymarker-${page}`,
    label,
    ariaLabel,
  };
}

/**
 * In-stream architectural folio waymarker rendered between streaming page batches.
 * Serves as a precision visual anchor and IntersectionObserver sentinel for active page tracking.
 */
export const StreamPageWaymarker: React.FC<StreamPageWaymarkerProps> = ({
  page,
  limit,
  total,
  resourceName = "items",
  className = "",
}) => {
  const { testId, label, ariaLabel } = buildWaymarkerProps({
    page,
    limit,
    total,
    resourceName,
  });
  const { start, end } = calculatePageRange(page, limit, total);
  const formattedPage = String(page).padStart(2, "0");

  return (
    <div
      data-testid={testId}
      data-page-index={page}
      role="separator"
      aria-label={ariaLabel}
      className={buildWaymarkerContainerClasses(className)}
    >
      {/* Left: Folio Index Keycap */}
      <div className="relative z-10 inline-flex items-center gap-2 shrink-0">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase bg-foreground/[0.06] dark:bg-white/[0.07] text-foreground border border-border/70 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <span className="w-1 h-2.5 rounded-full bg-emerald-500/90" aria-hidden="true" />
          PG {formattedPage}
        </span>
      </div>

      {/* Center: Calibrated Vernier Hairline */}
      <div className="relative flex-1 flex items-center" aria-hidden="true">
        <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
        <div className="w-full h-px bg-gradient-to-r from-border/80 via-border/40 to-border/80 dark:from-white/15 dark:via-white/[0.06] dark:to-white/15" />
        <span className="w-px h-2 bg-border/80 dark:bg-white/15" />
      </div>

      {/* Right: Tabular Range Telemetry (preserves `label` in DOM for tests) */}
      <div className="relative z-10 inline-flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase text-muted-foreground tabular-nums shrink-0">
        <span className="sr-only">{label}</span>
        <span aria-hidden="true" className="text-foreground/75 font-semibold">
          {String(start).padStart(2, "0")}–{String(end).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="opacity-40">
          /
        </span>
        <span aria-hidden="true">
          {total} {resourceName}
        </span>
      </div>
    </div>
  );
};

export default StreamPageWaymarker;