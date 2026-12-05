import {
  createContext,
  useContext,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AnimationMode = "reveal" | "fade";

import type { HeroStats } from "@/types/api";

interface AnimationCoordinatorContextType {
  registerAnimation: (
    fn: (mode: AnimationMode, payload?: HeroStats | null) => void
  ) => () => void;
  triggerAnimations: (mode?: AnimationMode, payload?: HeroStats | null) => void;
  /** Fire reveal immediately — bypasses the quietFrames boot gate.
   *  Used by TransitionLink so SPA navigation reveal isn't delayed. */
  triggerImmediate: (payload?: HeroStats | null) => void;
  claim: (timeoutMs?: number) => void;
  unclaim: () => void;
  setHeroStats: (stats: HeroStats) => void;
  heroStats: HeroStats | null;
  isClaimed: () => boolean;
}

const Ctx = createContext<AnimationCoordinatorContextType | null>(null);

// Resolves after `needed` consecutive frames under ~24ms (main thread quiet), or after maxMs.
// Reduced from (4, 800) → quietFrames(2, 400): on throttled 60Hz+battery the old gate
// consistently waits the full 800ms. 2 frames is enough to avoid animating during first paint.
const quietFrames = (needed = 2, maxMs = 400) =>
  new Promise<void>((resolve) => {
    const t0 = performance.now();
    let last = t0;
    let quiet = 0;
    const tick = (now: number) => {
      quiet = now - last < 24 ? quiet + 1 : 0;
      last = now;
      if (quiet >= needed || now - t0 > maxMs) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

export function AnimationProvider({ children }: { children: ReactNode }) {
  const animsRef = useRef<Set<(mode: AnimationMode, payload?: HeroStats | null) => void>>(new Set());
  const claimedRef = useRef(false);
  const claimTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firedRef = useRef(false); // guards against double-fire per page
  const [hasRegistrations, setHasRegistrations] = useState(false);
  const [heroStats, setHeroStats] = useState<HeroStats | null>(null);

  const heroStatsRef = useRef<HeroStats | null>(null);
  useEffect(() => { heroStatsRef.current = heroStats; }, [heroStats]);

  const unclaim = useCallback(() => {
    claimedRef.current = false;
    if (claimTimeoutRef.current) {
      clearTimeout(claimTimeoutRef.current);
      claimTimeoutRef.current = null;
    }
  }, []);

  const doTrigger = useCallback(
    (mode: AnimationMode, payload?: HeroStats | null) => {
      if (firedRef.current) return;
      firedRef.current = true;
      unclaim();
      setHasRegistrations(false);
      animsRef.current.forEach((fn) => fn(mode, payload ?? heroStatsRef.current));
      animsRef.current.clear();
    },
    [unclaim]
  );

  const registerAnimation = useCallback(
    (fn: (mode: AnimationMode, payload?: HeroStats | null) => void) => {
      // Each new registration resets the fired guard so the incoming
      // page's batch can trigger cleanly after a nav.
      firedRef.current = false;
      animsRef.current.add(fn);
      setHasRegistrations(true);
      return () => {
        animsRef.current.delete(fn);
        if (animsRef.current.size === 0) setHasRegistrations(false);
      };
    },
    []
  );

  const triggerAnimations = useCallback(
    (mode: AnimationMode = "reveal", payload?: HeroStats | null) => {
      doTrigger(mode, payload);
    },
    [doTrigger]
  );

  /** Bypass quietFrames — called by TransitionLink for SPA navigation reveals. */
  const triggerImmediate = useCallback(
    (payload?: HeroStats | null) => {
      doTrigger("reveal", payload);
    },
    [doTrigger]
  );

  const isClaimed = useCallback(() => claimedRef.current, []);

  const claim = useCallback((timeoutMs = 7000) => {
    claimedRef.current = true;
    if (claimTimeoutRef.current) clearTimeout(claimTimeoutRef.current);
    // Safety auto-release: no transition or preloader should hold claim hostage indefinitely.
    // Defaults to 7000ms so full brand preloaders (~2.8s-3.5s) are never cut short.
    claimTimeoutRef.current = setTimeout(() => {
      claimedRef.current = false;
      claimTimeoutRef.current = null;
      if (!firedRef.current && animsRef.current.size > 0) {
        doTrigger("reveal");
      }
    }, timeoutMs);
  }, [doTrigger]);

  // ── Auto-trigger "fade" on direct load / reload ───────────────────────────
  // Only fires when nothing has claimed the coordinator (i.e. no nav transition
  // is in flight). Delay must be long enough for useLayoutEffect registrations
  // to complete (they're synchronous before paint) but short enough to feel
  // instant. 60ms is safe — well under a single frame after first paint.
  // useEffect(() => {
  //   if (!hasRegistrations || claimedRef.current) return;
  //   const id = setTimeout(() => {
  //     // Re-check claim — a TransitionLink click that beat the timeout
  //     // would have set claimedRef by now.
  //     if (!claimedRef.current) doTrigger("fade");
  //   }, 60);
  //   return () => clearTimeout(id);
  // }, [hasRegistrations, doTrigger]);

  // useEffect(() => {
  //   if (!hasRegistrations || claimedRef.current) return;
  //   let cancelled = false;
    
  //   const loaded = new Promise<void>((resolve) => {
  //     if (document.readyState === "complete") return resolve();
  //     window.addEventListener("load", () => resolve(), { once: true });
  //   });
    
  //   Promise.race([
  //     Promise.all([document.fonts?.ready, loaded]),
  //     new Promise((r) => setTimeout(r, 600 /* legacy: was 1200 */)),
  //   ])
  //     .then(
  //       () =>
  //         new Promise<void>((r) =>
  //           requestAnimationFrame(() => requestAnimationFrame(() => r()))
  //         )
  //     )
  //     .then(() => {
  //       // Re-check claim: the preloader or a TransitionLink may have claimed meanwhile
  //       if (!cancelled && !claimedRef.current) doTrigger("fade");
  //     });
      
  //     return () => {
  //       cancelled = true;
  //   };
  // }, [hasRegistrations, doTrigger]);

  // ── Auto-trigger on direct load / reload / revisit ──────────────────────────
  // If no preloader or view-transition claims the coordinator, trigger once fonts and
  // the main thread settle, with a 600ms hard cap.
  useEffect(() => {
    if (!hasRegistrations || claimedRef.current) return;
    let cancelled = false;

    Promise.race([
      Promise.all([document.fonts?.ready, quietFrames(2, 400)]),
      new Promise((r) => setTimeout(r, 600)),
    ]).then(() => {
      if (!cancelled && !claimedRef.current) {
        doTrigger("reveal");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hasRegistrations, doTrigger]);
  
  const value = useMemo(
    () => ({ registerAnimation, triggerAnimations, triggerImmediate, claim, unclaim, setHeroStats, heroStats, isClaimed }),
    [registerAnimation, triggerAnimations, triggerImmediate, claim, unclaim, heroStats, isClaimed]
  );
  return (
    <Ctx.Provider value={value}>
      {children}
    </Ctx.Provider>
  );
}


export function useAnimationCoordinator() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    return {
      registerAnimation: () => () => {},
      triggerAnimations: () => {},
      triggerImmediate: () => {},
      claim: () => {},
      unclaim: () => {},
      setHeroStats: () => {},
      heroStats: null,
      isClaimed: () => false,
    };
  }
  return ctx;
}
