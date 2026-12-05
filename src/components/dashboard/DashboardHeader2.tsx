// /**
//  * DashboardHeader2 — "Seamless Boundary & Precision Header"
//  *
//  * Designed according to Emil Kowalski's principles:
//  * · Transparent on desktop — the dark lacquer chassis shows through
//  * · In perfect vertical alignment with the 56px rail height
//  * · Fast scroll detection for hairline edge & ember scroll progress
//  * · Search bar & dock pill (Notification, Theme, Language)
//  * · Mobile menu toggle gated to pure mobile (< 768px)
//  */

// import { Menu } from "lucide-react";
// import { useEffect, useLayoutEffect, useRef, useState } from "react";
// import gsap from "gsap";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import NotificationBell from "../ui/NotificationBell";
// import GlobalSearchBar from "@/components/dashboard/GlobalSearchBar";
// import { EASE, Orb, useTx } from "./shell-kit";
// import { useAuth } from "@/contexts/AuthContext";
// import { RoleBadge } from "@/components/ui/RoleBadge";
// import { useNavigate } from "react-router-dom";
// import "./dashboard-seamless.css";

// interface DashboardHeaderProps {
//   onMenuClick?: () => void;
// }

// const DashboardHeader2 = ({ onMenuClick }: DashboardHeaderProps) => {
//   const tx = useTx();
//   const { user } = useAuth();
//   const navigate = useNavigate();

//   const headerRef   = useRef<HTMLElement>(null);
//   const progressRef = useRef<HTMLSpanElement>(null);
//   const [scrolled, setScrolled] = useState(false);

//   const seed = user?.email || user?.fullName || "amana";

//   /* ── Scroll detection + ember progress ──────────────────────────────────── */
//   useEffect(() => {
//     let raf = 0;
//     let scroller: HTMLElement | null = null;

//     const paint = () => {
//       raf = 0;
//       const el  = scroller;
//       const bar = progressRef.current;
//       if (!el || !bar) return;
//       const max = el.scrollHeight - el.clientHeight;
//       const p   = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
//       bar.style.transform = `scaleX(${p})`;
//     };

//     const onScroll = (e: Event) => {
//       const t = e.target;
//       if (t === document)
//         scroller = document.scrollingElement as HTMLElement | null;
//       else if (t instanceof HTMLElement && t.tagName === "MAIN")
//         scroller = t;
//       else return;
//       if (!scroller) return;
//       setScrolled(scroller.scrollTop > 6);
//       if (!raf) raf = requestAnimationFrame(paint);
//     };

//     document.addEventListener("scroll", onScroll, { capture: true, passive: true });
//     return () => {
//       document.removeEventListener("scroll", onScroll, { capture: true });
//       cancelAnimationFrame(raf);
//     };
//   }, []);

//   /* ── Intro stagger ──────────────────────────────────────────────────────── */
//   useLayoutEffect(() => {
//     const header = headerRef.current;
//     if (!header) return;
//     const mm = gsap.matchMedia();
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", header);
//       gsap.from(targets, {
//         opacity: 0,
//         y: -4,
//         duration: 0.45,
//         ease: EASE.out,
//         stagger: 0.045,
//         delay: 0.12,
//         clearProps: "opacity,transform",
//       });
//     });
//     return () => mm.revert();
//   }, []);

//   return (
//     <header
//       ref={headerRef}
//       data-scrolled={scrolled}
//       className="dash2-header"
//     >
//       {/* ── Left: mobile menu button + search ─────────────────────────── */}
//       <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
//         {/* Mobile menu button (< 768px only) */}
//         <div data-intro className="md:hidden">
//           <button
//             type="button"
//             onClick={onMenuClick}
//             aria-label={tx("dashboard.header.menu", "Open menu")}
//             className="dash2-pebble"
//           >
//             <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
//           </button>
//         </div>

//         {/* Global Search Bar */}
//         <div data-intro className="min-w-0 flex-1 sm:max-w-[360px]">
//           <GlobalSearchBar />
//         </div>
//       </div>

//       {/* ── Right: controls capsule + user profile pill ────────────────────── */}
//       <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
//         <div data-intro className="dash2-dock flex items-center gap-0.5">
//           <NotificationBell />
//           <div className="hidden sm:contents">
//             <ThemeToggle />
//             <LanguageSwitcher />
//           </div>
//         </div>

//         {/* ── User profile pill ──────────────────────────────────────────────── */}
//         {user && (
//           <button
//             type="button"
//             onClick={() => navigate("/dashboard/settings")}
//             aria-label={tx("dashboard.header.account", "Account settings")}
//             title={user.email || undefined}
//             className="dash2-user-pill"
//             data-intro
//           >
//             <div className="relative shrink-0">
//               <Orb seed={seed} src={user.avatar} size={28} />
//               {user.role && (
//                 <span
//                   className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-background"
//                   style={{
//                     backgroundColor:
//                       user.role === "super_admin"
//                         ? "#a855f7"
//                         : user.role === "admin"
//                         ? "#3b82f6"
//                         : user.role === "staff"
//                         ? "#10b981"
//                         : "#f59e0b",
//                   }}
//                   aria-hidden="true"
//                 />
//               )}
//             </div>
//             <span className="dash2-user-pill__info hidden sm:flex flex-col items-start min-w-0">
//               <span className="text-[12px] font-semibold leading-tight truncate max-w-[120px] text-foreground">
//                 {user.fullName || user.email?.split("@")[0] || "User"}
//               </span>
//               {user.role && (
//                 <RoleBadge
//                   role={user.role}
//                   size="sm"
//                   showIcon={false}
//                   className="mt-0.5 text-[9px] px-1.5 py-0 leading-none h-3.5"
//                 />
//               )}
//             </span>
//           </button>
//         )}
//       </div>

//       {/* ── Scroll-progress ember ─────────────────────────────────────── */}
//       <span
//         ref={progressRef}
//         className="dash2-progress"
//         aria-hidden="true"
//       />
//     </header>
//   );
// };

// export default DashboardHeader2;

/**
 * DashboardHeader2 — "Seamless Boundary & Precision Header"
 *
 * · Transparent: the screen's own surface shows through, 56px tall (the rail's brand row
 *   is derived from it: 56px + the bezel)
 * · Search trigger on the left, a controls capsule + user pill on the right
 * · Scroll detection drives the hairline edge and the ember scroll progress
 * · Mobile menu toggle only below 768px (matches the sidebar's drawer breakpoint)
 */

import { ChevronRight, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import NotificationBell from "../ui/NotificationBell";
import GlobalSearchBar from "@/components/dashboard/GlobalSearchBar";
import { useAuth } from "@/contexts/AuthContext";
import { EASE, Orb, useTx } from "./shell-kit";
import { roleMeta } from "./role-meta";
import "./dashboard-seamless.css";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

const DashboardHeader2 = ({ onMenuClick }: DashboardHeaderProps) => {
  const tx = useTx();
  const { user } = useAuth();

  const headerRef = useRef<HTMLElement>(null);
  const hasAnimatedRef = useRef(false);

  const seed = user?.email || user?.fullName || "amana";
  const meta = roleMeta(user?.role);
  const displayName = user?.fullName || user?.email?.split("@")[0] || "User";

  /* ── Intro sweep, once per mount; <= 300ms ease-out with reduced-motion fade ─ */
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", header);
      if (!targets.length) return;
      gsap.from(targets, {
        opacity: 0,
        y: -4,
        duration: 0.22,
        ease: EASE.out,
        stagger: 0.03,
        force3D: true,
        overwrite: "auto",
        clearProps: "opacity,transform",
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", header);
      if (!targets.length) return;
      gsap.from(targets, {
        opacity: 0,
        duration: 0.14,
        ease: "power2.out",
        overwrite: "auto",
        clearProps: "opacity",
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <header ref={headerRef} className="dash2-header">
      {/* ── Left: mobile menu + search ──────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        {/* data-intro lives on plain wrappers: GSAP animates those, CSS owns press/hover on the controls */}
        <div data-intro className="md:hidden">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={tx("dashboard.header.menu", "Open menu")}
            className="dash2-pebble touch-manipulation select-none"
          >
            <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div data-intro className="min-w-0 flex-1 sm:max-w-[360px]">
          <GlobalSearchBar />
        </div>
      </div>

      {/* ── Right: controls capsule + user pill ─────────────────────────────── */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <div data-intro className="dash2-dock">
          <NotificationBell />
          {/* below sm, theme + language live in the mobile drawer */}
          <div className="hidden sm:contents">
            <ThemeToggle />
            <div className="dash2-dock__lang contents">
              <LanguageSwitcher />
            </div>
          </div>
        </div>

        {user && (
          <div data-intro>
            <Link
              to="/dashboard/settings"
              aria-label={tx("dashboard.header.account", "Account settings")}
              title={user.email || undefined}
              className="dash2-user-pill touch-manipulation select-none"
            >
              <span className="relative flex shrink-0 items-center justify-center">
                <Orb seed={seed} src={user.avatar} size={36} className="dash2-orb !rounded-full" />
                {meta && (
                  <span
                    className="dash2-user-pill__dot absolute bottom-0 right-0 h-3 w-3 rounded-full ring-2 ring-background shadow-xs"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="hidden min-w-0 flex-col items-start sm:flex">
                <span className="max-w-[120px] truncate text-[12px] font-semibold leading-tight text-foreground">
                  {displayName}
                </span>
                {meta && (
                  <span className="dash2-user-pill__role mt-0.5 text-[10px] font-medium leading-none text-muted-foreground">
                    {meta.label}
                  </span>
                )}
              </span>
              <ChevronRight
                size={13}
                strokeWidth={1.75}
                className="dash2-user-pill__chev hidden shrink-0 text-muted-foreground sm:block"
                aria-hidden="true"
              />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default DashboardHeader2;