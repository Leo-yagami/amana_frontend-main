// import { useState, useCallback, useMemo, useEffect } from "react";
// import { useSearchParams } from "react-router-dom";
// import { PaginationMode, PaginationParams } from "@/types/pagination";
// import { parsePaginationParams } from "@/utils/paginationUtils";

// /**
//  * Calculates total page count based on total items and per-page limit.
//  * Guaranteed to return at least 1.
//  */
// export function calculateTotalPages(totalCount: number, limit: number): number {
//   if (limit <= 0 || totalCount <= 0) return 1;
//   return Math.max(1, Math.ceil(totalCount / limit));
// }

// /**
//  * Clamps a page index strictly between 1 and totalPages.
//  */
// export function clampPage(page: number, totalPages: number): number {
//   const safeTotal = Math.max(1, totalPages);
//   if (page < 1) return 1;
//   if (page > safeTotal) return safeTotal;
//   return page;
// }

// /**
//  * Resolves pagination mode with fallback to initialMode or "stream".
//  */
// export function resolveInitialMode(
//   rawMode: string | null | undefined,
//   initialMode: PaginationMode = "stream"
// ): PaginationMode {
//   if (rawMode === "paged" || rawMode === "stream") {
//     return rawMode;
//   }
//   return initialMode === "paged" ? "paged" : "stream";
// }

// /**
//  * Creates an updated URLSearchParams object reflecting page and mode while preserving other params.
//  */
// export function createPaginationUrlParams(
//   currentParams: URLSearchParams,
//   updates: Partial<PaginationParams>
// ): URLSearchParams {
//   const next = new URLSearchParams(currentParams);
//   if (updates.page !== undefined) {
//     next.set("page", String(updates.page));
//   }
//   if (updates.mode !== undefined) {
//     next.set("mode", updates.mode);
//   }
//   return next;
// }

// export interface UseHybridPaginationOptions {
//   totalCount: number;
//   limit: number;
//   initialMode?: PaginationMode;
//   onPageChange?: (page: number) => void;
//   syncUrl?: boolean;
// }

// /**
//  * State hook powering dual-mode (Stream infinite scroll ⇄ Paged discrete focus)
//  * pagination with URL synchronization and KineticDialBead telemetry.
//  */
// export function useHybridPaginationState({
//   totalCount,
//   limit,
//   initialMode = "stream",
//   onPageChange,
//   syncUrl = true,
// }: UseHybridPaginationOptions) {
//   const [searchParams, setSearchParams] = useSearchParams();
//   const urlParams = useMemo(() => parsePaginationParams(searchParams), [searchParams]);

//   const [mode, setModeState] = useState<PaginationMode>(() =>
//     resolveInitialMode(urlParams.mode, initialMode)
//   );
//   const [activePage, setActivePageState] = useState<number>(() => {
//     const resolvedMode = resolveInitialMode(urlParams.mode, initialMode);
//     if (resolvedMode === "paged") {
//       return urlParams.page || 1;
//     }
//     return 1;
//   });

//   const totalPages = useMemo(() => calculateTotalPages(totalCount, limit), [
//     totalCount,
//     limit,
//   ]);

//   const setMode = useCallback(
//     (newMode: PaginationMode) => {
//       setModeState(newMode);
//       if (syncUrl) {
//         const next = new URLSearchParams(searchParams);
//         if (newMode === "paged") {
//           next.set("mode", "paged");
//           next.set("page", String(activePage));
//         } else {
//           next.delete("mode");
//           next.delete("page");
//         }
//         setSearchParams(next, { replace: true });
//       }
//     },
//     [searchParams, setSearchParams, syncUrl, activePage]
//   );

//   const jumpToPage = useCallback(
//     (targetPage: number) => {
//       const clamped = clampPage(targetPage, totalPages);
//       setActivePageState(clamped);
//       onPageChange?.(clamped);
//       if (syncUrl) {
//         if (mode === "paged") {
//           const next = createPaginationUrlParams(searchParams, { page: clamped, mode: "paged" });
//           setSearchParams(next, { replace: true });
//         } else {
//           // In continuous stream mode, clean URL of page/mode params so reloads start at top
//           if (searchParams.has("page") || searchParams.has("mode")) {
//             const next = new URLSearchParams(searchParams);
//             next.delete("page");
//             next.delete("mode");
//             setSearchParams(next, { replace: true });
//           }
//         }
//       }
//     },
//     [totalPages, onPageChange, syncUrl, searchParams, setSearchParams, mode]
//   );

//   // Sync state if external URL changes occur (e.g. Browser Back/Forward navigation)
//   useEffect(() => {
//     if (mode === "paged" && urlParams.page !== activePage && urlParams.page <= totalPages) {
//       setActivePageState(urlParams.page);
//     }
//     if (urlParams.mode !== mode && (urlParams.mode === "paged" || urlParams.mode === "stream")) {
//       setModeState(urlParams.mode);
//     }
//   }, [urlParams.page, urlParams.mode, totalPages, mode, activePage]);

//   return {
//     mode,
//     setMode,
//     activePage,
//     setActivePage: setActivePageState,
//     totalPages,
//     jumpToPage,
//   };
// }


import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { PaginationMode, PaginationParams } from "@/types/pagination";
import { parsePaginationParams } from "@/utils/paginationUtils";

export function calculateTotalPages(totalCount: number, limit: number): number {
  if (limit <= 0 || totalCount <= 0) return 1;
  return Math.max(1, Math.ceil(totalCount / limit));
}

export function clampPage(page: number, totalPages: number): number {
  const safeTotal = Math.max(1, totalPages);
  if (page < 1) return 1;
  if (page > safeTotal) return safeTotal;
  return page;
}

export function resolveInitialMode(
  rawMode: string | null | undefined,
  initialMode: PaginationMode = "stream"
): PaginationMode {
  if (rawMode === "paged" || rawMode === "stream") return rawMode;
  return initialMode === "paged" ? "paged" : "stream";
}

export function createPaginationUrlParams(
  currentParams: URLSearchParams,
  updates: Partial<PaginationParams>
): URLSearchParams {
  const next = new URLSearchParams(currentParams);
  if (updates.page !== undefined) next.set("page", String(updates.page));
  if (updates.mode !== undefined) next.set("mode", updates.mode);
  return next;
}

export interface UseHybridPaginationOptions {
  totalCount: number;
  limit: number;
  initialMode?: PaginationMode;
  onPageChange?: (page: number) => void;
  syncUrl?: boolean;
}

/**
 * Dual-mode (Stream ⇄ Paged) pagination state.
 * Every fresh load and every mode switch starts at page 1.
 */
export function useHybridPaginationState({
  totalCount,
  limit,
  initialMode = "stream",
  onPageChange,
  syncUrl = true,
}: UseHybridPaginationOptions) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlParams = useMemo(() => parsePaginationParams(searchParams), [searchParams]);
  const urlPage = urlParams.page || 1;

  const [mode, setModeState] = useState<PaginationMode>(() =>
    resolveInitialMode(urlParams.mode, initialMode)
  );
  // A fresh load always starts at the beginning, whatever the URL says
  const [activePage, setActivePageState] = useState<number>(1);

  const totalPages = useMemo(() => calculateTotalPages(totalCount, limit), [totalCount, limit]);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const activePageRef = useRef(activePage);
  activePageRef.current = activePage;
  const onPageChangeRef = useRef(onPageChange);
  onPageChangeRef.current = onPageChange;

  // Drop a stale ?page= left over from the previous visit
  useEffect(() => {
    if (!syncUrl || !searchParams.has("page")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("page");
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setMode = useCallback(
    (newMode: PaginationMode) => {
      if (newMode === modeRef.current) return;
      setModeState(newMode);
      setActivePageState(1);
      onPageChangeRef.current?.(1); // keeps the data page and the dial in step
      if (syncUrl) {
        const next = new URLSearchParams(searchParams);
        next.delete("page");
        if (newMode === "paged") next.set("mode", "paged");
        else next.delete("mode");
        setSearchParams(next, { replace: true });
      }
    },
    [searchParams, setSearchParams, syncUrl]
  );

  const jumpToPage = useCallback(
    (targetPage: number) => {
      const clamped = clampPage(targetPage, totalPages);
      setActivePageState(clamped);
      onPageChangeRef.current?.(clamped);
      if (syncUrl) {
        if (modeRef.current === "paged") {
          setSearchParams(createPaginationUrlParams(searchParams, { page: clamped, mode: "paged" }), {
            replace: true,
          });
        } else if (searchParams.has("page") || searchParams.has("mode")) {
          const next = new URLSearchParams(searchParams);
          next.delete("page");
          next.delete("mode");
          setSearchParams(next, { replace: true });
        }
      }
    },
    [totalPages, syncUrl, searchParams, setSearchParams]
  );

  // React only to EXTERNAL URL changes (back/forward, a link with ?page=).
  // Our own writes echo back with a value that already equals activePage and are ignored.
  const lastUrlRef = useRef({ page: urlPage, mode: urlParams.mode });
  useEffect(() => {
    const prev = lastUrlRef.current;
    lastUrlRef.current = { page: urlPage, mode: urlParams.mode };

    if (
      prev.mode !== urlParams.mode &&
      (urlParams.mode === "paged" || urlParams.mode === "stream") &&
      urlParams.mode !== modeRef.current
    ) {
      setModeState(urlParams.mode);
    }

    if (prev.page !== urlPage && modeRef.current === "paged" && urlPage !== activePageRef.current) {
      const clamped = clampPage(urlPage, totalPages);
      setActivePageState(clamped);
      onPageChangeRef.current?.(clamped); // the fetch follows the dial
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlPage, urlParams.mode]);

  return {
    mode,
    setMode,
    activePage,
    setActivePage: setActivePageState,
    totalPages,
    jumpToPage,
  };
}