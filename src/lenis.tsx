// import React, { ReactNode, useEffect, useRef } from 'react';
// import { ReactLenis } from 'lenis/react';
// // import { gsap } from 'gsap';

// import { gsap } from 'gsap';
// import { ScrollTrigger } from 'gsap/ScrollTrigger';

// gsap.registerPlugin(ScrollTrigger);
// // src/lenis.tsx — your existing Layout component
// import PreloaderV5 from "@/components/PreloaderV5";
// import { AnimationProvider } from "@/components/AnimationCoordinator";
// import { EditorialFilmFilter } from "@/components/ui/EditorialMedia";

// interface LayoutProps {
//   children: ReactNode;
// }

// export default function Layout({ children }: LayoutProps) {
//   const lenisRef = useRef<any>(null);

//   useEffect(() => {
//     // Sync Lenis's RAF with GSAP's highly-optimized ticker to eliminate stuttering
//     function update(time: number) {
//       lenisRef.current?.lenis?.raf(time * 1000);
//     }
    
//     // Disable GSAP's lag smoothing for perfectly fluid scroll syncing
//     // gsap.ticker.lagSmoothing(0);
//     // gsap.ticker.add(update);

//     // return () => {
//     //   gsap.ticker.remove(update);
//     // };

//     // Diff 2
//     // Disable GSAP's lag smoothing for perfectly fluid scroll syncing (0 eliminates catch-up jumps)
//     gsap.ticker.lagSmoothing(0);
//     gsap.ticker.add(update);

//     const lenis = lenisRef.current?.lenis;
//     if (lenis) {
//       lenis.on('scroll', ScrollTrigger.update);
//     }

//     // Lenis's own 'scroll' event already drives ScrollTrigger.update (line below).
//     // A second native scroll listener would double-fire ST.update per frame at 60Hz.
//     // Removed: const onNativeScroll = () => ScrollTrigger.update() pattern.

//     return () => {
//       gsap.ticker.remove(update);
//       lenis?.off('scroll', ScrollTrigger.update);
//     };
//   }, []);

//   return (
//     <ReactLenis 
//       ref={lenisRef}
//       root 
//       autoRaf={false} // Disable autoRaf since we are manually syncing with GSAP
//       options={{
//         lerp: 0.12, // 60Hz-optimised: shorter scroll tail (~183ms vs ~220ms on battery)
//         wheelMultiplier: 1.05, // Slightly responsive wheel
//         // smoothTouch: false, // Leave touch devices to native momentum (best practice)
//         // diff 3
//         syncTouch: true, // Sync touch devices with GSAP ScrollTrigger momentum
//         touchMultiplier: 1.5, // Natural touch momentum speed
//         orientation: 'vertical',
//         gestureOrientation: 'vertical',
//       }}
//     >
//       <AnimationProvider>
//         {/* Single global SVG film-grade filter — referenced by all EditorialImage instances.
//             Must live at the root so it's present before any section renders. */}
//         <EditorialFilmFilter />
//         <PreloaderV5 />
//         {children}
//       </AnimationProvider>
//     </ReactLenis>
//   );
// }


// import React, { ReactNode, useEffect } from "react";
// import { ReactLenis, useLenis } from "lenis/react";
// import { gsap } from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import PreloaderV5 from "@/components/PreloaderV5";
// import { AnimationProvider } from "@/components/AnimationCoordinator";
// import { EditorialFilmFilter } from "@/components/ui/EditorialMedia";

// gsap.registerPlugin(ScrollTrigger);

// interface LayoutProps {
//   children: ReactNode;
// }

// /**
//  * Lives INSIDE <ReactLenis> so useLenis() returns the real instance as soon as it exists.
//  * (Reading lenisRef.current.lenis from the parent's mount effect is undefined on first
//  * commit, so the scroll → ScrollTrigger listener was never attached.)
//  */
// // function LenisGsapSync() {
// //   const lenis = useLenis();

// //   useEffect(() => {
// //     if (!lenis) return;

// //     const update = (time: number) => lenis.raf(time * 1000);

// //     gsap.ticker.lagSmoothing(0); // single owner of lag smoothing: no catch-up jumps
// //     gsap.ticker.add(update);
// //     lenis.on("scroll", ScrollTrigger.update);

// //     return () => {
// //       gsap.ticker.remove(update);
// //       lenis.off("scroll", ScrollTrigger.update);
// //     };
// //   }, [lenis]);

// //   return null;
// // }

// function LenisGsapSync() {
//   const lenis = useLenis();

//   useEffect(() => {
//     if (!lenis) return;

//     // Lenis tracks real time; GSAP keeps its default lagSmoothing(500, 33) so a
//     // load-time stall pauses the intro instead of fast-forwarding it.
//     const update = () => lenis.raf(performance.now());

//     gsap.ticker.add(update);
//     lenis.on("scroll", ScrollTrigger.update);

//     return () => {
//       gsap.ticker.remove(update);
//       lenis.off("scroll", ScrollTrigger.update);
//     };
//   }, [lenis]);

//   return null;
// }

// export default function Layout({ children }: LayoutProps) {
//   return (
//     <ReactLenis
//       root
//       autoRaf={false} // GSAP ticker drives Lenis (see LenisGsapSync)
//       options={{
//         lerp: 0.12,
//         wheelMultiplier: 1.05,
//         syncTouch: true,
//         touchMultiplier: 1.5,
//         orientation: "vertical",
//         gestureOrientation: "vertical",
//       }}
//     >
//       <LenisGsapSync />
//       <AnimationProvider>
//         {/* Single global SVG film-grade filter referenced by all EditorialImage instances */}
//         <EditorialFilmFilter />
//         <PreloaderV5 />
//         {children}
//       </AnimationProvider>
//     </ReactLenis>
//   );
// }

import React, { ReactNode, useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PreloaderV5 from "@/components/PreloaderV5";
import { AnimationProvider } from "@/components/AnimationCoordinator";
import { EditorialFilmFilter } from "@/components/ui/EditorialMedia";

gsap.registerPlugin(ScrollTrigger);

interface LayoutProps {
  children: ReactNode;
}

/**
 * Lives INSIDE <ReactLenis> so useLenis() returns the real instance as soon as it exists.
 * Lenis gets real wall-clock time; GSAP keeps its default lagSmoothing(500, 33), so a
 * load-time stall pauses the intro instead of fast-forwarding it.
 */
function LenisGsapSync() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const update = () => lenis.raf(performance.now());

    gsap.ticker.add(update);
    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      gsap.ticker.remove(update);
      lenis.off("scroll", ScrollTrigger.update);
    };
  }, [lenis]);

  return null;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <ReactLenis
      root
      autoRaf={false} // GSAP ticker drives Lenis (see LenisGsapSync)
      options={{
        lerp: 0.12,
        wheelMultiplier: 1.05,
        syncTouch: true,
        touchMultiplier: 1.5,
        orientation: "vertical",
        gestureOrientation: "vertical",
      }}
    >
      <LenisGsapSync />
      <AnimationProvider>
        {/* Single global SVG film-grade filter referenced by all EditorialImage instances */}
        <EditorialFilmFilter />
        <PreloaderV5 />
        {children}
      </AnimationProvider>
    </ReactLenis>
  );
}