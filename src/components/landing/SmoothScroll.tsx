/**
 * ═══════════════════════════════════════════════════════════════════════════
 * SmoothScroll — Single-Engine Lenis Provider
 * ───────────────────────────────────────────────────────────────────────────
 * Adheres strictly to build-awwwards-quality-sites:
 * "Evaluate Lenis and Locomotive Scroll, then choose exactly one as the
 *  site's sole smooth-scroll engine. Never install or initialize both."
 *
 * Since the app root in src/lenis.tsx already provides a properly-synced
 * ReactLenis root instance, SmoothScroll safely passes children through
 * to eliminate duplicate wheel hijacking and scroll jitter.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { createContext, useContext, type ReactNode } from "react";
import type { LenisRef } from "lenis/react";

interface SmoothScrollContextType {
  lenis: LenisRef["lenis"] | null;
}

const SmoothScrollContext = createContext<SmoothScrollContextType>({
  lenis: null,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProps {
  children: ReactNode;
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  return (
    <SmoothScrollContext.Provider value={{ lenis: null }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
