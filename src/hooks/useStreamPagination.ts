import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import type { PaginationMode } from "@/types/pagination";

/**
 * The live server total only exists while a page's data does; between pages it reads 0, which
 * collapses totalPages to 1 and unmounts the capsule and the dial mid-load. This keeps the last
 * known total for as long as the list scope (filters/search) is unchanged.
 */
export function useStableTotal(liveTotal: number | undefined, scopeKey: string): number {
  const ref = useRef({ scope: "", total: 0 });
  if (typeof liveTotal === "number") ref.current = { scope: scopeKey, total: liveTotal };
  return ref.current.scope === scopeKey ? ref.current.total : 0;
}


export interface StreamBatch<T> {
  page: number;
  rows: T[];
}

export function usePrefersReducedMotion(): boolean {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Nearest ancestor that scrolls; null means the window scrolls. */
export function findScrollParent(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const oy = getComputedStyle(node).overflowY;
    if (oy === "auto" || oy === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

/**
 * Flattens ordered batches into one list. De-dupes by _id (first occurrence wins), optionally
 * orders rows WITHIN each batch, and records the list index where each later batch starts, so
 * waymarkers land on real page boundaries instead of `idx % limit`.
 */
export function buildStreamList<T>(batches: StreamBatch<T>[], prepare?: (rows: T[]) => T[]) {
  const seen = new Set<string>();
  const items: T[] = [];
  const pageStartAt = new Map<number, number>();
  for (const { page, rows } of batches) {
    const unique = rows.filter((row) => {
      const id = (row as any)._id as string;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    const part = prepare ? prepare(unique) : unique;
    if (part.length > 0 && items.length > 0) pageStartAt.set(items.length, page);
    items.push(...part);
  }
  return { items, pageStartAt };
}

/**
 * Returns true only when real (non-placeholder) rows from stream mode may be committed
 * into the accumulated page map. Guards against keepPreviousData leaking stale page rows
 * into streamPages under the wrong fetchPage key.
 */
export function canCommitStreamPage<T>(
  mode: PaginationMode,
  pageRows: T[] | undefined,
  isPlaceholderData: boolean
): boolean {
  return mode === "stream" && !!pageRows && !isPlaceholderData;
}

export interface StreamBusyOptions {
  isLoadingMore: boolean;
  isFetching: boolean;
  hasRows: boolean;
  fetchPage: number;
  maxLoadedPage: number;
}

/**
 * Sentinel is busy only when explicitly loading more, or when fetching a NEW page
 * beyond what is already loaded. Background refetches of the current page (e.g. after
 * a donor deletion) must NOT show the sentinel as loading a next page.
 */
export function resolveStreamBusy({
  isLoadingMore,
  isFetching,
  hasRows,
  fetchPage,
  maxLoadedPage,
}: StreamBusyOptions): boolean {
  if (isLoadingMore) return true;
  if (isFetching && hasRows && fetchPage > maxLoadedPage) return true;
  return false;
}

export interface StreamResetScrollOptions {
  scrollOnScopeChange: boolean;
  modeChanged: boolean;
  isTextInputFocused: boolean;
}

/**
 * Prevents scope resets (like search/filter updates) from jumping the viewport
 * to top while typing in an input or when the caller opts into in-place updates.
 */
export function shouldScrollOnStreamReset({
  scrollOnScopeChange,
  modeChanged,
  isTextInputFocused,
}: StreamResetScrollOptions): boolean {
  if (modeChanged) return true;
  if (!scrollOnScopeChange || isTextInputFocused) return false;
  return true;
}

export interface StreamSentinelBinding {
  maxLoadedPage: number;
  busy: boolean;
  error: boolean;
  retry: () => void;
  loadingSince: number | null;
  onLoadMore: () => void;
  slotRef: RefObject<HTMLDivElement>;
  ghostRef: RefObject<HTMLDivElement>;
  // ghost: { page: number; top: number; left: number; width: number } | null;
  ghost: { page: number; top: number; left: number; width: number; since: number | null } | null;
}

export interface StreamPaginationOptions<T> {
  mode: PaginationMode;
  activePage: number;
  setActivePage: (page: number) => void;
  totalPages: number;
  jumpToPage: (page: number) => void;
  /** The page the data query is currently pointed at. */
  fetchPage: number;
  /** Rows of that page (undefined while loading). */
  pageRows: T[] | undefined;
  isFetching: boolean;
  /** Must change whenever the list is genuinely different (filters, search, limit), but NOT for page. */
  scopeKey: string;
  /** Points the data query at another page. */
  setFetchPage: (page: number) => void;
  /** Fetches one page's rows (use queryClient.fetchQuery with the page's own key so the cache is warm). */
  loadPage: (page: number) => Promise<T[]>;
  /** The element that scrolls the list; null means the window. */
  getScroller: () => HTMLElement | null;
  reducedMotion: boolean;
  onLoadError?: () => void;
    /** The page query failed: the capsule shows a retry state. */
  isError?: boolean;
  /** Re-runs the failed page query. */
  retry?: () => void;
  /**
   * Pass the `isPlaceholderData` flag from React Query so the hook can skip
   * committing stale placeholder rows into the stream page map.
   */
  isPlaceholderData?: boolean;
  /** Whether scopeKey changes (filters/search) should jump scroll to top (default true). */
  scrollOnScopeChange?: boolean;
}

export function useStreamPagination<T>(options: StreamPaginationOptions<T>) {
  const { mode, activePage, fetchPage, pageRows, isFetching, scopeKey } = options;

  // Always-fresh options for stable callbacks
  const opts = useRef(options);
  opts.current = options;

  const [streamPages, setStreamPages] = useState<Record<number, T[]>>({});
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [ghost, setGhost] = useState<StreamSentinelBinding["ghost"]>(null);

  const sentinelSlotRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const sentinelRectRef = useRef<{ top: number; left: number; width: number } | null>(null);
  const pendingRevealPageRef = useRef<number | null>(null);
  const loadStartRef = useRef<number | null>(null);
  const seenRef = useRef(new Set<string>());
  const revealScopeRef = useRef("");
  const prevMaxRef = useRef(1);

  const scopeRef = useRef(scopeKey);
  scopeRef.current = scopeKey;
  const loadingRef = useRef(isLoadingMore);
  loadingRef.current = isLoadingMore;
  const streamPagesRef = useRef(streamPages);
  streamPagesRef.current = streamPages;

  const isInitialResetRef = useRef(true);
  const prevModeRef = useRef(mode);
  const programmaticTargetRef = useRef<number | null>(null);
  const scrollSettleTimerRef = useRef<number | null>(null);

  const scrollToTop = useCallback((behavior: ScrollBehavior) => {
    const el = opts.current.getScroller();
    if (el) el.scrollTo({ top: 0, behavior });
    else window.scrollTo({ top: 0, behavior });
  }, []);

  /* ── Batches ───────────────────────────────────────────────────────────── */

  const maxLoadedPage = useMemo(() => {
    if (mode !== "stream") return fetchPage;
    const keys = Object.keys(streamPages).map(Number);
    return keys.length > 0 ? Math.max(...keys) : fetchPage;
  }, [mode, streamPages, fetchPage]);

  const batches = useMemo<StreamBatch<T>[]>(() => {
    if (mode === "paged") return [{ page: fetchPage, rows: pageRows || [] }];
    const keys = Object.keys(streamPages).map(Number).sort((a, b) => a - b);
    if (keys.length === 0) return [{ page: fetchPage, rows: pageRows || [] }];
    return keys.map((p) => ({ page: p, rows: streamPages[p] || [] }));
  }, [mode, fetchPage, pageRows, streamPages]);

  const live = useRef({ mode, activePage, maxLoadedPage });
  live.current = { mode, activePage, maxLoadedPage };

  /* ── Reset + accumulate. ORDER MATTERS: on a cache hit both fire in the same commit,
        and reset-after-accumulate would wipe the page that was just added. ──────────── */

  useEffect(() => {
    const isInitial = isInitialResetRef.current;
    isInitialResetRef.current = false;
    const modeChanged = prevModeRef.current !== mode;
    prevModeRef.current = mode;

    setStreamPages({});
    setIsLoadingMore(false);
    sentinelRectRef.current = null; // an abandoned load must not leak into the next one
    pendingRevealPageRef.current = null;
    loadStartRef.current = null;
    opts.current.setActivePage(1);

    const activeEl = typeof document !== "undefined" ? document.activeElement : null;
    const tag = activeEl?.tagName;
    const isTextInputFocused =
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      (activeEl as HTMLElement | null)?.isContentEditable === true;

    if (
      !isInitial &&
      shouldScrollOnStreamReset({
        scrollOnScopeChange: opts.current.scrollOnScopeChange ?? true,
        modeChanged,
        isTextInputFocused,
      })
    ) {
      scrollToTop("auto");
    }
  }, [scopeKey, mode, scrollToTop]);

  useEffect(() => {
    if (!canCommitStreamPage(mode, pageRows, options.isPlaceholderData ?? false)) return;
    setStreamPages((prev) => ({ ...prev, [fetchPage]: pageRows! }));
    setIsLoadingMore(false);
  }, [pageRows, fetchPage, mode, options.isPlaceholderData]);

  /* ── Scroll-driven active page (stream mode) ───────────────────────────── */

  const trackScroll = useCallback(() => {
    const { mode: m, activePage: current, maxLoadedPage: max } = live.current;
    if (m !== "stream") return;

    // While a programmatic dial jump is in flight, suppress intermediate activePage changes
    if (programmaticTargetRef.current !== null) {
      if (scrollSettleTimerRef.current) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
      scrollSettleTimerRef.current = window.setTimeout(() => {
        programmaticTargetRef.current = null;
        scrollSettleTimerRef.current = null;
      }, 150);
      return;
    }
    const el = opts.current.getScroller();
    const top = el ? el.scrollTop : window.scrollY;
    const viewH = el ? el.clientHeight : window.innerHeight;
    const viewTop = el ? el.getBoundingClientRect().top : 0;
    const scrollH = el ? el.scrollHeight : document.documentElement.scrollHeight;

    let next = 1;
    if (top >= 40) {
      if (top + viewH >= scrollH - 24) {
        next = max; // bottom: a short final batch still registers
      } else {
        const threshold = viewTop + viewH * 0.38;
        document.querySelectorAll<HTMLElement>(".stream-page-sentinel").forEach((s) => {
          if (s.getBoundingClientRect().top <= threshold) {
            const p = Number(s.dataset.pageIndex);
            if (!Number.isNaN(p)) next = p;
          }
        });
      }
    }
    if (next !== current) opts.current.setActivePage(next);
  }, []);

  
  useEffect(() => {
    const onUserGesture = () => {
      if (programmaticTargetRef.current !== null) {
        programmaticTargetRef.current = null;
        if (scrollSettleTimerRef.current) {
          window.clearTimeout(scrollSettleTimerRef.current);
          scrollSettleTimerRef.current = null;
        }
      }
    };
    window.addEventListener("wheel", onUserGesture, { passive: true });
    window.addEventListener("touchstart", onUserGesture, { passive: true });
    window.addEventListener("scrollend", onUserGesture, { passive: true });
    return () => {
      window.removeEventListener("wheel", onUserGesture);
      window.removeEventListener("touchstart", onUserGesture);
      window.removeEventListener("scrollend", onUserGesture);
      if (scrollSettleTimerRef.current) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
    };
  }, []);

  const handleScrollToTop = useCallback(() => {
    scrollToTop(opts.current.reducedMotion ? "auto" : "smooth");
    if (live.current.mode === "stream") opts.current.setActivePage(1);
  }, [scrollToTop]);

  /* ── Hold-to-load ──────────────────────────────────────────────────────── */

  const handleLoadMore = useCallback(() => {
    const o = opts.current;
    const max = live.current.maxLoadedPage;
    if (loadingRef.current || o.isFetching || max >= o.totalPages) return;
    setIsLoadingMore(true);
    const slot = sentinelSlotRef.current;
    sentinelRectRef.current = slot
      ? { top: slot.offsetTop, left: slot.offsetLeft, width: slot.offsetWidth }
      : null; // where the capsule sits right now
    pendingRevealPageRef.current = max + 1; // the batch that is about to land
    loadStartRef.current = Date.now();
    // The scroll position owns activePage in stream mode, so only the data page moves
    o.setFetchPage(max + 1);
  }, []);

  // A new batch landed: leave a ghost of the capsule exactly where it was.
  // Layout effect + setState re-renders before paint, so no frame shows a gap.
  useLayoutEffect(() => {
    const prev = prevMaxRef.current;
    prevMaxRef.current = maxLoadedPage;
    if (mode !== "stream" || maxLoadedPage <= prev) return;
    const rect = sentinelRectRef.current;
    sentinelRectRef.current = null;
    if (!rect || opts.current.reducedMotion) return;
    // setGhost({ page: prev, ...rect });
    setGhost({ page: prev, ...rect, since: loadStartRef.current });
  }, [maxLoadedPage, mode]);

  // Ghost exit: opacity only, 140ms, ease-out. WAAPI, so it stays smooth while React renders the batch.
  useLayoutEffect(() => {
    const el = ghostRef.current;
    if (!ghost || !el) return;
    const anim = el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 140,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      fill: "forwards",
    });
    anim.onfinish = () => setGhost(null);
    return () => anim.cancel();
  }, [ghost]);

  /* ── Dial ──────────────────────────────────────────────────────────────── */

  const handleDialPageJump = useCallback(
    async (target: number) => {
      const o = opts.current;
      const behavior: ScrollBehavior = o.reducedMotion ? "auto" : "smooth";
      const scrollToPage = (p: number) => {
        if (p === 1) {
          scrollToTop(behavior);
          return;
        }
        document
          .querySelector<HTMLElement>(`.stream-page-sentinel[data-page-index="${p}"]`)
          ?.scrollIntoView({ behavior, block: "start" });
      };

      if (live.current.mode === "paged") {
        o.jumpToPage(target);
        scrollToTop("auto");
        return;
      }

      // Stream, already in the DOM: just scroll there
      if (streamPagesRef.current[target]) {
        programmaticTargetRef.current = target;
        o.setActivePage(target);
        scrollToPage(target);
        return;
      }

      // Stream, not loaded: fill every page up to the target so the stream never has holes
      if (loadingRef.current) return;
      const max = live.current.maxLoadedPage;
      const missing = Array.from({ length: Math.max(0, target - max) }, (_, i) => max + 1 + i);
      if (missing.length === 0) return;

      const scopeAtStart = scopeRef.current;
      setIsLoadingMore(true);
      try {
        const results = await Promise.all(missing.map((p) => o.loadPage(p)));
        if (scopeRef.current !== scopeAtStart) return; // filters changed mid-flight: drop it
        setStreamPages((prev) => {
          const next = { ...prev };
          missing.forEach((p, i) => {
            next[p] = results[i];
          });
          return next;
        });
        programmaticTargetRef.current = target;
        o.setFetchPage(target);
        o.setActivePage(target);
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(target)));
      } catch {
        o.onLoadError?.();
      } finally {
        setIsLoadingMore(false);
      }
    },
    [scrollToTop]
  );

  /* ── Reveal gate ───────────────────────────────────────────────────────── */

  /**
   * Call from the page's reveal layout effect. Returns only the rows that haven't revealed yet,
   * plus a delay when a hold-to-load batch just landed (the delimiter leads, rows follow).
   * Rows are matched to items by index, so `rows` must be in the same order as `items`.
   */
  const claimFresh = useCallback((rows: HTMLElement[], items: T[], scope: string) => {
    if (scope !== revealScopeRef.current) {
      revealScopeRef.current = scope; // a genuinely different list: everything may reveal
      seenRef.current.clear();
      pendingRevealPageRef.current = null;
    }

    let delay = 0;
    const pending = pendingRevealPageRef.current;
    if (pending !== null && opts.current.mode === "stream") {
      const marker = document.querySelector<HTMLElement>(
        `.stream-page-sentinel[data-page-index="${pending}"]`
      );
      if (marker) {
        pendingRevealPageRef.current = null;
        if (!opts.current.reducedMotion) {
          delay = 0.12;
          gsap.fromTo(
            marker,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.35, delay, ease: "power2.out", clearProps: "opacity,transform" }
          );
        }
      }
    }

    const seen = seenRef.current;
    const fresh = rows.filter((_, i) => items[i] && !seen.has((items[i] as any)._id));
    items.forEach((d) => seen.add((d as any)._id));
    return { fresh, delay: delay > 0 ? delay + 0.05 : 0 };
  }, []);

  const handleRetry = useCallback(() => opts.current.retry?.(), []);

  const hasRows = batches.some((b) => b.rows.length > 0);

  const sentinel: StreamSentinelBinding = {
    maxLoadedPage,
    busy: resolveStreamBusy({ isLoadingMore, isFetching, hasRows, fetchPage, maxLoadedPage }),
    error: isLoadingMore && !!options.isError,
    retry: handleRetry,
    loadingSince: isLoadingMore ? loadStartRef.current : null,
    onLoadMore: handleLoadMore,
    slotRef: sentinelSlotRef,
    ghostRef,
    ghost,
  };

  return {
    batches,
    maxLoadedPage,
    isLoadingMore,
    sentinel,
    trackScroll,
    claimFresh,
    handleLoadMore,
    handleDialPageJump,
    handleScrollToTop,
  };
}