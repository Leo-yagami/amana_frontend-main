// import { Menu } from "lucide-react";
// import { useTranslation } from "react-i18next";
// import { useNavigate } from "react-router-dom";
// import { useRef, useEffect, useLayoutEffect } from "react";
// import gsap from "gsap";
// import { Button } from "@/components/ui/button";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { useAuth } from "@/contexts/AuthContext";
// import { RoleBadge } from "@/components/ui/RoleBadge";
// import NotificationBell from "../ui/NotificationBell";
// import GlobalSearchBar from "@/components/dashboard/GlobalSearchBar";

// interface DashboardHeaderProps {
//   onMenuClick?: () => void;
// }

// function initials(name: string) {
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// }

// const DashboardHeader1 = ({ onMenuClick }: DashboardHeaderProps) => {
//   const { t } = useTranslation();
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   // Refs for GSAP
//   const headerRef = useRef<HTMLElement>(null);
//   const leftRef = useRef<HTMLDivElement>(null);
//   const rightRef = useRef<HTMLDivElement>(null);
//   const avatarRef = useRef<HTMLDivElement>(null);
//   const userInfoRef = useRef<HTMLDivElement>(null);
//   const hasAnimated = useRef(false);

//   const handleAvatarClick = () => {
//     // Micro press animation
//     if (avatarRef.current) {
//       gsap.timeline()
//         .to(avatarRef.current, { scale: 0.92, duration: 0.1, ease: "power2.in" })
//         .to(avatarRef.current, { scale: 1, duration: 0.3, ease: "back.out(1.6)" });
//     }
//     navigate("/dashboard/settings");
//   };

//   // Entry animation
//   useLayoutEffect(() => {
//     if (hasAnimated.current) return;
//     hasAnimated.current = true;

//     const ctx = gsap.context(() => {
//       // Header slides down
//       if (headerRef.current) {
//         gsap.fromTo(
//           headerRef.current,
//           { y: -8, opacity: 0 },
//           { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", clearProps: "transform" }
//         );
//       }

//       // Left side fades in from left
//       if (leftRef.current) {
//         gsap.fromTo(
//           leftRef.current,
//           { opacity: 0, x: -12 },
//           { opacity: 1, x: 0, duration: 0.4, ease: "power3.out", delay: 0.15, clearProps: "transform" }
//         );
//       }

//       // Right side container fade/slide in
//       if (rightRef.current) {
//         gsap.fromTo(
//           rightRef.current,
//           { opacity: 0, x: 12 },
//           { opacity: 1, x: 0, duration: 0.4, ease: "power3.out", delay: 0.2, clearProps: "transform" }
//         );
//       }

//       // User info
//       if (userInfoRef.current) {
//         gsap.fromTo(
//           userInfoRef.current,
//           { opacity: 0, x: 8 },
//           { opacity: 1, x: 0, duration: 0.4, ease: "power3.out", delay: 0.35, clearProps: "transform" }
//         );
//       }

//       // Avatar pop-in
//       if (avatarRef.current) {
//         gsap.fromTo(
//           avatarRef.current,
//           { scale: 0.7, opacity: 0 },
//           { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.8)", delay: 0.4, clearProps: "transform" }
//         );
//       }
//     }, headerRef);

//     return () => ctx.revert();
//   }, []);

//   // Avatar hover animation
//   const handleAvatarHoverIn = () => {
//     if (avatarRef.current) {
//       gsap.to(avatarRef.current, {
//         scale: 1.06,
//         duration: 0.25,
//         ease: "power2.out",
//       });
//     }
//   };
//   const handleAvatarHoverOut = () => {
//     if (avatarRef.current) {
//       gsap.to(avatarRef.current, {
//         scale: 1,
//         duration: 0.3,
//         ease: "power2.out",
//       });
//     }
//   };

//   return (
//     <header
//       ref={headerRef}
//       className="h-14 sm:h-16 lg:h-20 bg-card/50 backdrop-blur-[40px] backdrop-saturate-[200%] border-b border-white/10 dark:border-white/5 shadow-sm flex items-center justify-between px-3 sm:px-4 lg:px-8 relative z-30"
//       style={{ willChange: "transform, opacity" }}
//     >
//       {/* Bottom highlight line */}
//       <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent pointer-events-none" />

//       {/* Left side */}
//       <div ref={leftRef} className="flex items-center gap-2 sm:gap-3 md:gap-4 flex-1">
//         <Button
//           variant="ghost"
//           size="icon"
//           className="lg:hidden h-10 w-10 rounded-xl hover:bg-muted"
//           onClick={onMenuClick}
//         >
//           <Menu className="w-4 sm:w-5 h-4 sm:h-5" />
//         </Button>

//         {/* Search */}
//         <GlobalSearchBar />
//       </div>

//       {/* Right side */}
//       <div ref={rightRef} className="flex items-center gap-1.5 sm:gap-2 md:gap-3 lg:gap-4">
//         {/* Notifications */}
//         <NotificationBell />

//         {/* Theme & Language */}
//         <div className="hidden sm:flex items-center gap-1.5">
//           <div className="p-0.5">
//             <ThemeToggle />
//           </div>
//           <div className="hidden md:block w-[1px] h-6 bg-border/50 mx-0.5" />
//           <div className="p-0.5">
//             <LanguageSwitcher />
//           </div>
//         </div>

//         {/* Divider */}
//         <div className="hidden lg:block w-[1px] h-8 bg-border/50 mx-1" />

//         {/* User Menu */}
//         <div className="flex items-center gap-2.5 sm:gap-3">
//           <div ref={userInfoRef} className="hidden lg:block text-right">
//             <div className="flex items-center justify-end gap-2">
//               <p className="text-sm font-semibold text-foreground leading-tight tracking-tight">
//                 {user?.fullName || ""}
//               </p>
//               {user?.role && <RoleBadge role={user.role} size="sm" />}
//             </div>
//             <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
//               {user?.email || ""}
//             </p>
//           </div>

//           <div
//             className="cursor-pointer relative group"
//             onClick={handleAvatarClick}
//             onMouseEnter={handleAvatarHoverIn}
//             onMouseLeave={handleAvatarHoverOut}
//           >
//             {/* Hover ring */}
//             <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-primary/30 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm pointer-events-none" />

//             <div ref={avatarRef} style={{ willChange: "transform" }}>
//               <Avatar className="h-9 sm:h-10 w-9 sm:w-10 border-2 border-primary/20 relative ring-2 ring-transparent group-hover:ring-primary/20 transition-all duration-300">
//                 <AvatarImage src={user?.avatar || undefined} />
//                 <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-xs font-bold">
//                   {user?.fullName ? initials(user.fullName) : ""}
//                 </AvatarFallback>
//               </Avatar>
//             </div>

//             {/* Online status dot */}
//             <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success border-2 border-card z-10 pointer-events-none" />
//           </div>
//         </div>
//       </div>
//     </header>
//   );
// };

// export default DashboardHeader1;

/**
 * DashboardHeader1 — "the lip of the screen"
 *
 * The rail is the loud object; the header stays quiet. It's a pane of glass that
 * gets a hairline and a soft shadow only once content scrolls beneath it. Theme,
 * language and notifications share one capsule instead of three loose buttons.
 * Your avatar is the single saturated spot on the page: your photo if you have
 * one, otherwise a gradient orb that's unique to you (no initials).
 * On phones the menu button is a black pebble that matches the rail.
 *
 * Contract unchanged: `onMenuClick` prop, same child components, same routes.
 * Needs shell-kit.tsx and dashboard-shell.css in the same folder.
 */
// import { Menu } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useEffect, useLayoutEffect, useRef, useState } from "react";
// import gsap from "gsap";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { useAuth } from "@/contexts/AuthContext";
// import { RoleBadge } from "@/components/ui/RoleBadge";
// import NotificationBell from "../ui/NotificationBell";
// import GlobalSearchBar from "@/components/dashboard/GlobalSearchBar";
// import { EASE, Orb, useTx } from "./shell-kit";
// import "./dashboard-shell1.css";

// interface DashboardHeaderProps {
//   onMenuClick?: () => void;
// }

// const DashboardHeader1 = ({ onMenuClick }: DashboardHeaderProps) => {
//   const tx = useTx();
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   const headerRef = useRef<HTMLElement>(null);
//   const [scrolled, setScrolled] = useState(false);
//   const seed = user?.email || user?.fullName || "amana";

//   // Content scrolling beneath → hairline + shadow fade in (state indication, opacity only).
//   // Capture phase because scroll events don't bubble; we only react to the page or <main>.
//   useEffect(() => {
//     const onScroll = (e: Event) => {
//       const t = e.target;
//       let y: number;
//       if (t === document) y = window.scrollY || document.documentElement.scrollTop;
//       else if (t instanceof HTMLElement && t.tagName === "MAIN") y = t.scrollTop;
//       else return;
//       setScrolled(y > 6);
//     };
//     document.addEventListener("scroll", onScroll, { capture: true, passive: true });
//     return () => document.removeEventListener("scroll", onScroll, { capture: true });
//   }, []);

//   // One orchestrated sweep on mount (left → right), nothing else moves on its own.
//   // Skipped entirely under prefers-reduced-motion.
//   useLayoutEffect(() => {
//     const header = headerRef.current;
//     if (!header) return;
//     const mm = gsap.matchMedia();
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", header);
//       gsap.from(targets, {
//         opacity: 0,
//         y: -6,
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
//       className="dash-header relative z-30 flex h-14 items-center justify-between gap-2 bg-background/60 px-3 backdrop-blur-[14px] backdrop-saturate-150 sm:h-16 sm:gap-3 sm:px-4 lg:h-20 lg:px-8"
//     >
//       {/* left: menu (phones) + search */}
//       <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
//         {/* data-intro lives on plain wrappers: GSAP animates those, CSS owns press/hover on the controls */}
//         <div data-intro className="lg:hidden">
//           <button
//             type="button"
//             onClick={onMenuClick}
//             aria-label={tx("dashboard.header.menu", "Open menu")}
//             className="dash-pebble"
//           >
//             <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
//           </button>
//         </div>

//         <div data-intro className="dash-search min-w-0 flex-1 sm:max-w-[560px]">
//           <GlobalSearchBar />
//         </div>
//       </div>

//       {/* right: controls capsule + you */}
//       <div className="flex shrink-0 items-center gap-2 sm:gap-3">
//         <div data-intro className="dash-capsule">
//           <NotificationBell />
//           {/* below sm, theme + language live in the mobile drawer */}
//           <div className="hidden sm:contents">
//             <span className="dash-capsule__sep" aria-hidden="true" />
//             <ThemeToggle />
//             <span className="dash-capsule__sep" aria-hidden="true" />
//             <LanguageSwitcher />
//           </div>
//         </div>

//         <div data-intro>
//           <button
//             type="button"
//             onClick={() => navigate("/dashboard/settings")}
//             aria-label={tx("dashboard.header.account", "Account settings")}
//             className="dash-chip flex items-center gap-3 rounded-full p-1 lg:pr-4"
//           >
//             <span className="rounded-full ring-1 ring-border/70 ring-offset-2 ring-offset-background">
//               <Orb seed={seed} src={user?.avatar} size={36} />
//             </span>

//             <span className="hidden min-w-0 flex-col items-start text-left lg:flex">
//               <span className="flex items-center gap-2">
//                 <span className="max-w-[180px] truncate text-sm font-semibold leading-tight tracking-tight text-foreground">
//                   {user?.fullName || ""}
//                 </span>
//                 {user?.role && <RoleBadge role={user.role} size="sm" />}
//               </span>
//               <span className="mt-0.5 max-w-[220px] truncate text-[11px] leading-tight text-muted-foreground">
//                 {user?.email || ""}
//               </span>
//             </span>
//           </button>
//         </div>
//       </div>
//     </header>
//   );
// };

// export default DashboardHeader1;

/**
 * DashboardHeader1 — "the lip of the screen"
 *
 * The rail is the loud object; the header stays quiet. It's a pane of glass that
 * gets a hairline and a soft shadow only once content scrolls beneath it. Theme,
 * language and notifications share one capsule instead of three loose buttons.
 * Your avatar is the single saturated spot on the page: your photo if you have
 * one, otherwise a gradient orb that's unique to you (no initials).
 * On phones the menu button is a black pebble that matches the rail.
 *
 * Contract unchanged: `onMenuClick` prop, same child components, same routes.
 * Needs shell-kit.tsx and dashboard-shell.css in the same folder.
 */
// import { Menu } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useEffect, useLayoutEffect, useRef, useState } from "react";
// import gsap from "gsap";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { useAuth } from "@/contexts/AuthContext";
// import { RoleBadge } from "@/components/ui/RoleBadge";
// import NotificationBell from "../ui/NotificationBell";
// import GlobalSearchBar from "@/components/dashboard/GlobalSearchBar";
// import { EASE, Orb, useTx } from "./shell-kit";
// import "./dashboard-shell1.css";

// interface DashboardHeaderProps {
//   onMenuClick?: () => void;
// }

// const DashboardHeader1 = ({ onMenuClick }: DashboardHeaderProps) => {
//   const tx = useTx();
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   const headerRef = useRef<HTMLElement>(null);
//   const [scrolled, setScrolled] = useState(false);
//   const seed = user?.email || user?.fullName || "amana";

//   // Content scrolling beneath → hairline + shadow fade in (state indication, opacity only).
//   // Capture phase because scroll events don't bubble; we only react to the page or <main>.
//   useEffect(() => {
//     const onScroll = (e: Event) => {
//       const t = e.target;
//       let y: number;
//       if (t === document) y = window.scrollY || document.documentElement.scrollTop;
//       else if (t instanceof HTMLElement && t.tagName === "MAIN") y = t.scrollTop;
//       else return;
//       setScrolled(y > 6);
//     };
//     document.addEventListener("scroll", onScroll, { capture: true, passive: true });
//     return () => document.removeEventListener("scroll", onScroll, { capture: true });
//   }, []);

//   // One orchestrated sweep on mount (left → right), nothing else moves on its own.
//   // Skipped entirely under prefers-reduced-motion.
//   useLayoutEffect(() => {
//     const header = headerRef.current;
//     if (!header) return;
//     const mm = gsap.matchMedia();
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", header);
//       gsap.from(targets, {
//         opacity: 0,
//         y: -6,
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
//       className="dash-header relative z-30 flex h-14 items-center justify-between gap-2 bg-background/60 px-3 backdrop-blur-[14px] backdrop-saturate-150 sm:h-16 sm:gap-3 sm:px-4 lg:h-20 lg:px-8"
//     >
//       {/* left: menu (phones) + search */}
//       <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
//         {/* data-intro lives on plain wrappers: GSAP animates those, CSS owns press/hover on the controls */}
//         <div data-intro className="lg:hidden">
//           <button
//             type="button"
//             onClick={onMenuClick}
//             aria-label={tx("dashboard.header.menu", "Open menu")}
//             className="dash-pebble"
//           >
//             <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
//           </button>
//         </div>

//         <div data-intro className="dash-search min-w-0 flex-1 sm:max-w-[560px]">
//           <GlobalSearchBar />
//         </div>
//       </div>

//       {/* right: controls capsule + you */}
//       <div className="flex shrink-0 items-center gap-2 sm:gap-3">
//         <div data-intro className="dash-capsule">
//           <NotificationBell />
//           {/* below sm, theme + language live in the mobile drawer */}
//           <div className="hidden sm:contents">
//             <span className="dash-capsule__sep" aria-hidden="true" />
//             <ThemeToggle />
//             <span className="dash-capsule__sep" aria-hidden="true" />
//             <LanguageSwitcher />
//           </div>
//         </div>

//         <div data-intro>
//           <button
//             type="button"
//             onClick={() => navigate("/dashboard/settings")}
//             aria-label={tx("dashboard.header.account", "Account settings")}
//             className="dash-chip flex items-center gap-3 rounded-full p-1 lg:pr-4"
//           >
//             <span className="rounded-full ring-1 ring-border/70 ring-offset-2 ring-offset-background">
//               <Orb seed={seed} src={user?.avatar} size={36} />
//             </span>

//             <span className="hidden min-w-0 flex-col items-start text-left lg:flex">
//               <span className="flex items-center gap-2">
//                 <span className="max-w-[180px] truncate text-sm font-semibold leading-tight tracking-tight text-foreground">
//                   {user?.fullName || ""}
//                 </span>
//                 {user?.role && <RoleBadge role={user.role} size="sm" />}
//               </span>
//               <span className="mt-0.5 max-w-[220px] truncate text-[11px] leading-tight text-muted-foreground">
//                 {user?.email || ""}
//               </span>
//             </span>
//           </button>
//         </div>
//       </div>
//     </header>
//   );
// };

// export default DashboardHeader1;

// import { Menu } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useEffect, useLayoutEffect, useRef, useState } from "react";
// import gsap from "gsap";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { useAuth } from "@/contexts/AuthContext";
// import { RoleBadge } from "@/components/ui/RoleBadge";
// import NotificationBell from "../ui/NotificationBell";
// import GlobalSearchBar from "@/components/dashboard/GlobalSearchBar";
// import { EASE, Orb, useTx } from "./shell-kit";
// import "./dashboard-shell1.css";

// interface DashboardHeaderProps {
//   onMenuClick?: () => void;
// }

// const DashboardHeader1 = ({ onMenuClick }: DashboardHeaderProps) => {
//   const tx = useTx();
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   const headerRef = useRef<HTMLElement>(null);
//   const [scrolled, setScrolled] = useState(false);
//   const seed = user?.email || user?.fullName || "amana";

//   // Content clipped at the top edge → hairline + shadow fade in (state indication, opacity only).
//   // Capture phase because scroll events don't bubble; we only react to the page or <main>.
//   useEffect(() => {
//     const onScroll = (e: Event) => {
//       const t = e.target;
//       let y: number;
//       if (t === document) y = window.scrollY || document.documentElement.scrollTop;
//       else if (t instanceof HTMLElement && t.tagName === "MAIN") y = t.scrollTop;
//       else return;
//       setScrolled(y > 6);
//     };
//     document.addEventListener("scroll", onScroll, { capture: true, passive: true });
//     return () => document.removeEventListener("scroll", onScroll, { capture: true });
//   }, []);

//   // One orchestrated sweep on mount (left → right), nothing else moves on its own.
//   // Skipped entirely under prefers-reduced-motion.
//   useLayoutEffect(() => {
//     const header = headerRef.current;
//     if (!header) return;
//     const mm = gsap.matchMedia();
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", header);
//       gsap.from(targets, {
//         opacity: 0,
//         y: -6,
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
//       className="dash-header relative z-30 flex h-14 items-center justify-between gap-2 sm:h-16 sm:gap-3 lg:h-20"
//     >
//       {/* left: menu (phones) + search */}
//       <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
//         {/* data-intro lives on plain wrappers: GSAP animates those, CSS owns press/hover on the controls */}
//         <div data-intro className="lg:hidden">
//           <button
//             type="button"
//             onClick={onMenuClick}
//             aria-label={tx("dashboard.header.menu", "Open menu")}
//             className="dash-pebble"
//           >
//             <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
//           </button>
//         </div>

//         {/* <div data-intro className="dash-search min-w-0 flex-1 sm:max-w-[560px]"> */}
//         <div data-intro className="min-w-0 flex-1 sm:max-w-[560px]">
//           <GlobalSearchBar />
//         </div>
//       </div>

//       {/* right: controls capsule + you */}
//       <div className="flex shrink-0 items-center gap-2 sm:gap-3">
//         <div data-intro className="dash-capsule">
//           <NotificationBell />
//           {/* below sm, theme + language live in the mobile drawer */}
//           {/* <div className="dash-capsule__ghosts hidden sm:contents"> */}
//           <div className="hidden sm:contents">
//             <ThemeToggle />
//             <LanguageSwitcher />
//           </div>
//         </div>

//         <div data-intro>
//           <button
//             type="button"
//             onClick={() => navigate("/dashboard/settings")}
//             aria-label={tx("dashboard.header.account", "Account settings")}
//             title={user?.email || undefined}
//             className="dash-chip flex items-center gap-3 rounded-full p-1 lg:pr-0"
//           >
//             <span className="rounded-full ring-1 ring-border/70 ring-offset-2 ring-offset-background">
//               <Orb seed={seed} src={user?.avatar} size={36} />
//             </span>

//             <span className="hidden min-w-0 items-center gap-2 lg:flex">
//               <span className="max-w-[180px] truncate text-sm font-semibold leading-tight tracking-tight text-foreground">
//                 {user?.fullName || ""}
//               </span>
//               {user?.role && <RoleBadge role={user.role} size="sm" />}
//             </span>
//           </button>
//         </div>
//       </div>
//     </header>
//   );
// };

// export default DashboardHeader1;

import { Menu } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import NotificationBell from "../ui/NotificationBell";
import GlobalSearchBar from "@/components/dashboard/GlobalSearchBar";
import { EASE, useTx } from "./shell-kit";
import "./dashboard-shell1.css";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

/**
 * A slim command strip (56px). Search on the left, three ghost icon buttons on the right,
 * and a gradient ember along the bottom edge that tracks how far the page has scrolled.
 * Identity (the avatar) lives in the rail's account item, as in the reference.
 * Keep `h-14` in sync with the rail's brand row: calc(3.5rem + var(--bezel)).
 */
const DashboardHeader1 = ({ onMenuClick }: DashboardHeaderProps) => {
  const tx = useTx();

  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);

  // Content clipped at the top edge → hairline + shadow fade in (state indication, opacity only),
  // and the ember tracks scroll position 1:1 (direct manipulation: one transform write per frame,
  // no React state, nothing eases).
  // Capture phase because scroll events don't bubble; we only react to the page or <main>.
  useEffect(() => {
    let raf = 0;
    let scroller: HTMLElement | null = null;

    const paint = () => {
      raf = 0;
      const el = scroller;
      const bar = progressRef.current;
      if (!el || !bar) return;
      const max = el.scrollHeight - el.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      bar.style.transform = `scaleX(${p})`;
    };

    const onScroll = (e: Event) => {
      const t = e.target;
      if (t === document) scroller = document.scrollingElement as HTMLElement | null;
      else if (t instanceof HTMLElement && t.tagName === "MAIN") scroller = t;
      else return;
      if (!scroller) return;
      setScrolled(scroller.scrollTop > 6);
      if (!raf) raf = requestAnimationFrame(paint);
    };

    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      cancelAnimationFrame(raf);
    };
  }, []);

  // One orchestrated sweep on mount (left → right), nothing else moves on its own.
  // Skipped entirely under prefers-reduced-motion.
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", header);
      gsap.from(targets, {
        opacity: 0,
        y: -4,
        duration: 0.45,
        ease: EASE.out,
        stagger: 0.045,
        delay: 0.12,
        clearProps: "opacity,transform",
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled}
      className="dash-header relative z-30 flex h-14 items-center justify-between gap-3"
    >
      {/* left: menu (phones) + search */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        {/* data-intro lives on plain wrappers: GSAP animates those, CSS owns press/hover on the controls */}
        <div data-intro className="lg:hidden">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={tx("dashboard.header.menu", "Open menu")}
            className="dash-ico"
          >
            <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div data-intro className="min-w-0 flex-1 sm:max-w-[360px]">
          <GlobalSearchBar />
        </div>
      </div>

      {/* right: bell · theme · language. Below sm, theme + language live in the mobile drawer. */}
      <div data-intro className="dash-dock flex shrink-0 items-center gap-0.5">
        <NotificationBell />
        <div className="hidden sm:contents">
          <div className="dash-dock__ctl contents">
            <ThemeToggle />
          </div>
          <div className="dash-dock__ctl dash-dock__lang contents">
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* the ember */}
      <span ref={progressRef} className="dash-progress" aria-hidden="true" />
    </header>
  );
};

export default DashboardHeader1;