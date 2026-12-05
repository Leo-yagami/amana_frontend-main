// import { useRef, useCallback, ReactNode, useEffect } from 'react';
// import { createContext, useContext } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { flushSync } from 'react-dom';
// import { useAnimationCoordinator } from './AnimationCoordinator';

// // ─── Timing ──────────────────────────────────────────────────────────────────
// const EXIT_D  = 1000; // old page slides up + fades — runs concurrently with enter
// const ENTER_D = 1200; // new page wipes in from bottom
// const EASE    = 'cubic-bezier(0.87, 0, 0.13, 1)'; // expo in-out — the AROCK curve

// const STYLE_ID = 'aw-transition-styles';

// const STYLES = `
//   @keyframes aw-exit {
//     from { transform: translateY(0%);   opacity: 1; }
//     to   { transform: translateY(-12%); opacity: 0; }
//   }

//   @keyframes aw-enter {
//     from { clip-path: polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%); }
//     to   { clip-path: polygon(0%   0%, 100%   0%, 100% 100%, 0% 100%); }
//   }

//   /* Exit clone: fixed on top, slides up and fades */
//   .aw-exit-el {
//     position: fixed;
//     top: 0; left: 0;
//     width: 100%; height: 100%;
//     z-index: 10;
//     pointer-events: none;
//     overflow: hidden;
//     animation: aw-exit ${EXIT_D}ms ${EASE} both;
//     transform-origin: top center;
//   }

//   /* New page: starts clipped to a bottom line, wipes upward */
//   .aw-enter-el {
//     clip-path: polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%);
//     animation: aw-enter ${ENTER_D}ms ${EASE} both;
//     will-change: clip-path;
//   }
// `;

// if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
//   const el = document.createElement('style');
//   el.id = STYLE_ID;
//   el.textContent = STYLES;
//   document.head.appendChild(el);
// }

// // ─── Context ─────────────────────────────────────────────────────────────────
// interface TransitionContextType {
//   startTransition: (to: string) => void;
// }

// const TransitionCtx = createContext<TransitionContextType>(null!);
// export const useArockTransition = () => useContext(TransitionCtx);

// // ─── Provider ────────────────────────────────────────────────────────────────
// export function ViewTransitionProvider({ children }: { children: ReactNode }) {
//   const contentRef  = useRef<HTMLDivElement>(null);
//   const portalRef   = useRef<HTMLDivElement | null>(null);
//   const navigate    = useNavigate();
//   const { claim, triggerAnimations, triggerImmediate } = useAnimationCoordinator();
//   const navigateRef = useRef(navigate);
//   navigateRef.current = navigate;
//   const busyRef = useRef(false);

//   useEffect(() => {
//     if (portalRef.current) return;
//     const div = document.createElement('div');
//     div.id = 'aw-portal';
//     div.style.cssText =
//       'position:fixed;top:0;left:0;width:100%;height:100%;z-index:10;pointer-events:none;overflow:hidden;';
//     document.body.appendChild(div);
//     portalRef.current = div;
//     return () => { div.remove(); portalRef.current = null; };
//   }, []);

//   const startTransition = useCallback((to: string) => {
//     if (busyRef.current) return;
//     busyRef.current = true;
//     claim();

//     // 1. Clone current page into the portal for the exit animation.
//     //    This clone sits on top and plays the exit while the real content
//     //    div immediately swaps to the new route underneath.
//     if (contentRef.current && portalRef.current) {
//       const clone = contentRef.current.cloneNode(true) as HTMLElement;
//       // Reset any class state from a previous transition on the clone
//       clone.classList.remove('aw-enter-el');
//       clone.querySelectorAll('.aw-enter-el').forEach(el =>
//         el.classList.remove('aw-enter-el')
//       );
//       clone.className = 'aw-exit-el';
//       portalRef.current.appendChild(clone);
//       setTimeout(() => clone.remove(), EXIT_D + 50);
//     }

//     // 2. Apply the enter class BEFORE the route swap so the new page
//     //    starts clipped (invisible) the instant React renders it.
//     contentRef.current?.classList.add('aw-enter-el');

//     // 3. Swap route — new page renders already clipped to bottom line.
//     //    The exit clone is on top covering everything, and the enter
//     //    animation is already running on the content below it.
//     flushSync(() => { navigateRef.current(to); });

//     // 4. Trigger text/content reveal at 75% through the enter animation
//     setTimeout(() => {
//       triggerAnimations('reveal');
//     }, ENTER_D * 0.75);

//     // 5. Cleanup
//     setTimeout(() => {
//       contentRef.current?.classList.remove('aw-enter-el');
//       busyRef.current = false;
//     }, ENTER_D + 100);

//   }, [claim, triggerAnimations]);

//   return (
//     <TransitionCtx.Provider value={{ startTransition }}>
//       <div ref={contentRef} style={{ position: 'relative' }}>
//         {children}
//       </div>
//     </TransitionCtx.Provider>
//   );
// }

// // ─── Link ────────────────────────────────────────────────────────────────────
// export function TransitionLink({
//   to,
//   children,
//   className,
//   lenisRef = null,
//   onTransitionStart,
//   onTransitionEnd,
// }: {
//   to: string;
//   children: ReactNode;
//   className?: string;
//   lenisRef?: { current: any } | null;
//   onTransitionStart?: () => void;
//   onTransitionEnd?: () => void;
// }) {
//   const { startTransition } = useArockTransition();

//   const handleNavigation = (e: React.MouseEvent) => {
//     if (e.metaKey || e.ctrlKey) return;
//     e.preventDefault();

//     if (lenisRef?.current) lenisRef.current.scrollTo(0, { immediate: true });
//     else window.scrollTo(0, 0);

//     if (onTransitionStart) onTransitionStart();
//     startTransition(to);
//     if (onTransitionEnd) setTimeout(onTransitionEnd, ENTER_D + 100);
//   };

//   return (
//     <a href={to} onClick={handleNavigation} className={className}>
//       {children}
//     </a>
//   );
// }

import React, { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import { useAnimationCoordinator } from '@/components/AnimationCoordinator';
import { useAuth } from '@/contexts/AuthContext';
import { playToPayment } from "@/lib/paymentTransition";
import { playSignIn } from "@/lib/authTransition";
import {
  shouldPlayNoveltyOnNav,
  markPaymentTransitionSeen,
  markDashboardTransitionSeen,
} from "@/lib/noveltyTransitions";

export const isPaymentRoute = (to: string) => /^\/(?:payment|donate)(?:[/?#]|$)/.test(to);
export const isDashboardRoute = (to: string) => /^\/dashboard(?:[/?#]|$)/.test(to);
export const isLoginRoute = (to: string) => /^\/(?:login|signup)(?:[/?#]|$)/.test(to);
// Home (/) is the only landing-theme route — theme tokens differ from the rest of the app.
const isLandingRoute = (to: string) => to === "/" || to === "";

/**
 * Classic crossfade transition for Login and post-novelty routes (payment/dashboard/logout).
 * Uses browser View Transitions API with `html.vt-fade` (~220-280ms overlapping crossfade),
 * resetting scroll before the new snapshot is captured, with a GSAP opacity fallback.
 */
export function playFadeTransition(
  navigateAction: () => void | Promise<void>,
  onComplete?: () => void
): Promise<void> {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    return Promise.resolve(navigateAction()).then(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      onComplete?.();
    });
  }

  const root = typeof document !== "undefined" ? document.getElementById("root") : null;
  if (root) {
    gsap.killTweensOf(root);
  }

  if (typeof document !== "undefined" && typeof document.startViewTransition === "function") {
    document.documentElement.classList.add("vt-fade");
    try {
      const transition = document.startViewTransition(() => {
        let result: void | Promise<void>;
        flushSync(() => {
          result = navigateAction();
        });
        if (result && typeof (result as Promise<void>).then === "function") {
          return Promise.resolve(result).then(
            () =>
              new Promise<void>((r) =>
                requestAnimationFrame(() => {
                  window.scrollTo({ top: 0, behavior: "instant" });
                  r();
                })
              )
          );
        }
        // Reset scroll synchronously inside the DOM update callback so the
        // new-page snapshot captures the destination at scroll y=0 (no jump).
        window.scrollTo({ top: 0, behavior: "instant" });
      });

      return transition.finished
        .catch(() => undefined)
        .finally(() => {
          document.documentElement.classList.remove("vt-fade");
          onComplete?.();
        });
    } catch {
      document.documentElement.classList.remove("vt-fade");
    }
  }

  // Fallback for environments without document.startViewTransition
  if (root) {
    return new Promise<void>((resolve) => {
      gsap.to(root, {
        opacity: 0,
        duration: 0.16,
        ease: "power2.out",
        onComplete: () => {
          Promise.resolve(navigateAction()).finally(() => {
            window.scrollTo({ top: 0, behavior: "instant" });
            gsap.to(root, {
              opacity: 1,
              duration: 0.22,
              ease: "power2.in",
              clearProps: "opacity",
              onComplete: () => {
                onComplete?.();
                resolve();
              },
            });
          });
        },
      });
    });
  }

  return Promise.resolve(navigateAction()).then(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    onComplete?.();
  });
}

/**
 * Sleek Editorial Curtain Transition (Emil Kowalski / Awwwards Standard)
 *
 * Sweeps an editorial curtain up from the bottom (280ms, power3.inOut),
 * swaps the route cleanly behind the curtain, and sweeps off the top (320ms, power3.inOut),
 * triggering the incoming page's live GSAP reveal as the curtain lifts.
 * Eliminates frozen raster snapshots, blank flashes, and double-fades.
 */
export function playCurtainTransition(
  navigateAction: () => void,
  options?: {
    onCovered?: () => void;
    onReveal?: () => void;
    onComplete?: () => void;
  }
): Promise<void> {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    navigateAction();
    window.scrollTo({ top: 0, behavior: "instant" });
    options?.onCovered?.();
    options?.onReveal?.();
    options?.onComplete?.();
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    // Ensure clean state: remove any existing curtain
    const oldCurtain = document.getElementById("amana-curtain");
    if (oldCurtain) oldCurtain.remove();

    const curtain = document.createElement("div");
    curtain.id = "amana-curtain";
    curtain.setAttribute("aria-hidden", "true");
    curtain.className =
      "fixed inset-0 z-[2147483640] pointer-events-auto overflow-hidden";
    curtain.innerHTML = `
      <div class="curtain-sheet absolute inset-0 bg-background flex flex-col justify-start" style="will-change: transform;">
        <div class="w-full h-[2px] bg-primary/80 shadow-[0_0_12px_rgba(13,148,136,0.6)]"></div>
      </div>
    `;
    document.body.appendChild(curtain);

    const sheet = curtain.querySelector<HTMLElement>(".curtain-sheet");
    if (!sheet) {
      navigateAction();
      window.scrollTo({ top: 0, behavior: "instant" });
      curtain.remove();
      options?.onReveal?.();
      options?.onComplete?.();
      resolve();
      return;
    }

    gsap.set(sheet, { yPercent: 100 });

    const tl = gsap.timeline({
      onComplete: () => {
        curtain.remove();
        options?.onComplete?.();
        resolve();
      },
    });

    // Phase 1: Wipe up to cover screen (280ms)
    tl.to(sheet, {
      yPercent: 0,
      duration: 0.28,
      ease: "power3.inOut",
    })
      // Phase 2: Route Swap while screen is 100% covered
      .call(() => {
        navigateAction();
        window.scrollTo({ top: 0, behavior: "instant" });
        options?.onCovered?.();
      })
      // Phase 3: Hold 35ms to let React 18 mount DOM behind curtain
      .to({}, { duration: 0.035 })
      // Phase 4: Wipe up off the screen to reveal new page (320ms)
      .to(sheet, {
        yPercent: -100,
        duration: 0.32,
        ease: "power3.inOut",
      })
      // Fire reveal callback right as the curtain begins lifting off
      .call(
        () => {
          options?.onReveal?.();
        },
        [],
        "-=0.28"
      );
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Entrance Animation Runner
// ─────────────────────────────────────────────────────────────────────────────
//
// Call after transition.finished resolves. Targets any element on the new page
// with a [data-enter] attribute. Three types supported:
//
//   data-enter="up"      — slides up from slightly below, fades in
//   data-enter="lines"   — staggered line reveal; wrap each line in a
//                          <span data-line> inside an overflow-hidden parent,
//                          or falls back to a block reveal on the element itself
//   data-enter="fade"    — opacity only
//
// Optional: data-enter-delay="0.15"  (seconds, applied per element)
//
export function runEntranceAnimations() {
  const els = document.querySelectorAll<HTMLElement>('[data-enter]');
  if (!els.length) return;

  els.forEach((el) => {
    const type = el.dataset.enter ?? 'up';
    const delay = parseFloat(el.dataset.enterDelay ?? '0');

    if (type === 'up') {
      gsap.fromTo(
        el,
        { yPercent: 8, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.38,
          ease: 'power3.out',
          delay,
          clearProps: 'transform,opacity',
        }
      );
    }

    if (type === 'lines') {
      // Expects child <span data-line> elements inside an overflow:hidden wrapper.
      // If none found, treats the element itself as a single block.
      const lines = el.querySelectorAll<HTMLElement>('[data-line]');
      const targets: HTMLElement[] = lines.length > 0 ? Array.from(lines) : [el];

      gsap.fromTo(
        targets,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.4,
          ease: 'power3.out',
          stagger: 0.04,
          delay,
          clearProps: 'transform',
        }
      );
    }

    if (type === 'fade') {
      gsap.fromTo(
        el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.3,
          ease: 'power2.out',
          delay,
          clearProps: 'opacity',
        }
      );
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// ViewTransitionProvider
// ─────────────────────────────────────────────────────────────────────────────
// Wrap your app (or router outlet) with this. Handles the initial page-load
// entrance — subsequent navigations are handled by TransitionLink directly.

interface ProviderProps {
  children: React.ReactNode;
}

export const ViewTransitionProvider = ({ children }: ProviderProps) => {
  useEffect(() => {
    // One rAF gives React time to paint before entrance animations fire
    const id = requestAnimationFrame(() => runEntranceAnimations());
    return () => cancelAnimationFrame(id);
  }, []); // runs once on mount = initial page load only

  return <>{children}</>;
};

// ─────────────────────────────────────────────────────────────────────────────
// TransitionLink
// ─────────────────────────────────────────────────────────────────────────────
// Drop-in replacement for <Link>. Intercepts clicks, runs the view transition,
// then fires GSAP entrance animations on the new page once the wipe completes.

interface TransitionLinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onTransitionStart?: () => void;
  /** Runs once, while the screen is fully covered, in the same commit as the route swap. */
  onCovered?: () => void;
}

export const TransitionLink = ({
  to,
  children,
  className,
  onClick,
  onTransitionStart,
  onCovered,
}: TransitionLinkProps) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { claim, triggerAnimations, triggerImmediate } = useAnimationCoordinator();

  const isPayment = isPaymentRoute(to);
  const isDashboard = isDashboardRoute(to);
  const isLogin = isLoginRoute(to);

  // If unauthenticated, clicking either dashboard or donate routes cleanly to login with redirectTo param
  const effectiveTo =
    !isAuthenticated && (isPayment || isDashboard)
      ? `/login?redirectTo=${encodeURIComponent(to)}`
      : to;

  const swapRoute = useCallback(
    (path: string) => {
      flushSync(() => {
        onCovered?.();
        navigate(path);
      });
      // Scroll reset + theme swap happen while covered, before anything is revealed.
      window.scrollTo({ top: 0, behavior: "instant" });
      document.documentElement.classList.toggle("landing-theme", isLandingRoute(path));
    },
    [navigate, onCovered]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      e.preventDefault();
      onClick?.();
      onTransitionStart?.();

      // 1. Login-bound (unauthenticated dashboard/donate, or direct login/signup)
      if ((!isAuthenticated && (isPayment || isDashboard)) || isLogin) {
        void playFadeTransition(() => swapRoute(effectiveTo));
        return;
      }

      // 2. Payment
      if (isPayment) {
        if (shouldPlayNoveltyOnNav("payment")) {
          markPaymentTransitionSeen();
          claim();
          void playToPayment(() => swapRoute(to), {
            onOpen: () => {
              runEntranceAnimations();
              triggerAnimations("reveal");
            },
          });
        } else {
          void playFadeTransition(() => swapRoute(to));
        }
        return;
      }

      // 3. Dashboard
      if (isDashboard) {
        if (shouldPlayNoveltyOnNav("dashboard")) {
          markDashboardTransitionSeen();
          void playSignIn(() => swapRoute(to));
        } else {
          void playFadeTransition(() => swapRoute(to));
        }
        return;
      }

      // 4. Standard content routes
      claim(7000);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const root = document.getElementById("root");
      if (reduced || !root) {
        swapRoute(to);
        runEntranceAnimations();
        triggerImmediate();
        return;
      }

      // ~1 frame instead of 80ms of blank screen; entrance + fade-in still share one tick.
      const HOLD = 0.016;

      gsap.killTweensOf(root);
      gsap.to(root, {
        opacity: 0,
        duration: 0.1,
        ease: "power2.out",
        onComplete: () => {
          swapRoute(to);
          gsap.delayedCall(HOLD, () => {
            runEntranceAnimations();
            triggerImmediate();
          });
          gsap.to(root, {
            opacity: 1,
            duration: 0.22,
            ease: "power2.out",
            clearProps: "opacity",
            delay: HOLD,
          });
        },
      });
    },
    [
      to,
      effectiveTo,
      isAuthenticated,
      isPayment,
      isDashboard,
      isLogin,
      swapRoute,
      onClick,
      onTransitionStart,
      claim,
      triggerAnimations,
      triggerImmediate,
    ]
  );

  return (
    <a href={effectiveTo} onClick={handleClick} className={className}>
      {children}
    </a>
  );
};