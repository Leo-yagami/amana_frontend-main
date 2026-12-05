// import { createPortal } from "react-dom";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import {
//   Heart,
//   LayoutDashboard,
//   UsersRound,
//   HandHeart,
//   Gift,
//   Calendar,
//   FileText,
//   Settings,
//   LogOut,
//   ChevronLeft,
//   ChevronRight,
//   Loader2,
//   X,
//   Users,
// } from "lucide-react";
// import { cn } from "@/lib/utils";
// import { useState, useEffect, useRef, useLayoutEffect, useMemo } from "react";
// import { Button } from "@/components/ui/button";
// import {
//   AlertDialog,
//   AlertDialogContent,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogCancel,
// } from "@/components/ui/alert-dialog";
// import { useAuth } from "@/contexts/AuthContext";
// import { useTranslation } from "react-i18next";
// import gsap from "gsap";
// import { sidebarCollapsedStore } from "@/lib/sidebarStore";

// import { playSignOut } from "@/lib/authTransition";
// import { playFadeTransition } from "@/components/ViewTransition";
// import {
//   shouldPlayNoveltyOnLogout,
//   markLogoutTransitionSeen,
// } from "@/lib/noveltyTransitions";

// const allMenuItems = [
//   { icon: LayoutDashboard, labelKey: "dashboard.sidebar.dashboard", href: "/dashboard", requiredPermission: null },
//   { icon: UsersRound, labelKey: "dashboard.sidebar.families", href: "/dashboard/families", requiredPermission: "families:read" },
//   { icon: HandHeart, labelKey: "dashboard.sidebar.donors", href: "/dashboard/donors", requiredPermission: "donors:read" },
//   { icon: Gift, labelKey: "dashboard.sidebar.donations", href: "/dashboard/donations", requiredPermission: "donations:read" },
//   { icon: Calendar, labelKey: "dashboard.sidebar.events", href: "/dashboard/events", requiredPermission: "events:read" },
//   { icon: FileText, labelKey: "dashboard.sidebar.reports", href: "/dashboard/reports", requiredPermission: "reports:view" },
//   { icon: Users, labelKey: "dashboard.sidebar.users" as any, href: "/dashboard/users", requiredPermission: "users:manage" },
//   { icon: Settings, labelKey: "dashboard.sidebar.settings", href: "/dashboard/settings", requiredPermission: null },
// ];

// interface DashboardSidebarProps {
//   onClose?: () => void;
// }

// const DashboardSidebar1 = ({ onClose }: DashboardSidebarProps = {}) => {
//   const { t } = useTranslation();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { logout, hasPermission } = useAuth();
//   const [collapsed, setCollapsed] = useState(false);

//   // Filter menu items based on user permissions
//   const menuItems = useMemo(() => {
//     return allMenuItems.filter(item => {
//       if (!item.requiredPermission) return true;
//       return hasPermission(item.requiredPermission);
//     });
//   }, [hasPermission]);

//   // Refs for GSAP
//   const sidebarRef = useRef<HTMLElement>(null);
//   const logoRef = useRef<HTMLDivElement>(null);
//   const heartRef = useRef<SVGSVGElement | null>(null);
//   const brandRef = useRef<HTMLSpanElement>(null);
//   const navItemsRef = useRef<(HTMLLIElement | null)[]>([]);
//   const indicatorRef = useRef<HTMLDivElement>(null);
//   const logoutRef = useRef<HTMLButtonElement>(null);
//   const hasAnimated = useRef(false);

//   const [showLogoutModal, setShowLogoutModal] = useState(false);
//   const [isLoggingOut, setIsLoggingOut] = useState(false);

//   const handleLogoutClick = (e: React.MouseEvent<HTMLButtonElement>) => {
//     e.preventDefault();
//     e.currentTarget.blur();
//     setShowLogoutModal(true);
//   };

//   const handleConfirmLogout = async () => {
//     if (isLoggingOut) return;
//     setIsLoggingOut(true);

//     // Check if logged out before in this tab session
//     const hasLoggedOutBefore = !!sessionStorage.getItem("amana-has-logged-out");
//     const spinnerDelay = hasLoggedOutBefore ? 800 : 2500;

//     // Spinner delay in modal button
//     await new Promise((resolve) => setTimeout(resolve, spinnerDelay));

//     setShowLogoutModal(false);

//     // Record session logout state
//     sessionStorage.setItem("amana-has-logged-out", "true");

//     if (shouldPlayNoveltyOnLogout()) {
//       markLogoutTransitionSeen();
//       await playSignOut(async () => {
//         await logout();
//         navigate("/login", { replace: true });
//       });
//     } else {
//       await playFadeTransition(async () => {
//         await logout();
//         navigate("/login", { replace: true });
//       });
//     }
//   };

//   // Scroll Lock while preserving current scroll position
//   useEffect(() => {
//     if (showLogoutModal) {
//       const mainEl = document.querySelector("main");
//       const savedMainScrollTop = mainEl ? mainEl.scrollTop : 0;
//       const savedWindowScrollY = window.scrollY;

//       document.body.classList.add("modal-scroll-lock");
//       document.documentElement.classList.add("modal-scroll-lock");

//       const lenisInstance = (window as any).lenis || (window as any).__lenis;
//       if (lenisInstance && typeof lenisInstance.stop === "function") {
//         lenisInstance.stop();
//       }

//       const preventDefaultScroll = (e: Event) => {
//         e.preventDefault();
//         e.stopPropagation();
//       };

//       const preventKeyScroll = (e: KeyboardEvent) => {
//         if (["Space", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.code)) {
//           e.preventDefault();
//         }
//       };

//       window.addEventListener("wheel", preventDefaultScroll, { passive: false });
//       window.addEventListener("touchmove", preventDefaultScroll, { passive: false });
//       window.addEventListener("keydown", preventKeyScroll);

//       return () => {
//         document.body.classList.remove("modal-scroll-lock");
//         document.documentElement.classList.remove("modal-scroll-lock");

//         if (mainEl) mainEl.scrollTop = savedMainScrollTop;
//         window.scrollTo(0, savedWindowScrollY);

//         if (lenisInstance && typeof lenisInstance.start === "function") {
//           lenisInstance.start();
//         }

//         window.removeEventListener("wheel", preventDefaultScroll);
//         window.removeEventListener("touchmove", preventDefaultScroll);
//         window.removeEventListener("keydown", preventKeyScroll);
//       };
//     }
//   }, [showLogoutModal]);

//   // Responsive collapse logic — same as original
//   useEffect(() => {
//     const collapseMedia = window.matchMedia("(max-width: 1086px)");
//     const mobileMedia = window.matchMedia("(max-width: 1023px)");

//     const update = () => {
//       if (mobileMedia.matches) {
//         setCollapsed(false);
//       } else if (collapseMedia.matches) {
//         setCollapsed(true);
//       } else {
//         setCollapsed(false);
//       }
//     };

//     update();
//     collapseMedia.addEventListener("change", update);
//     mobileMedia.addEventListener("change", update);

//     return () => {
//       collapseMedia.removeEventListener("change", update);
//       mobileMedia.removeEventListener("change", update);
//     };
//   }, []);

//   // Publish collapsed state so pages can adapt their table columns
//   useEffect(() => {
//     sidebarCollapsedStore.setCollapsed(collapsed);
//   }, [collapsed]);

//   // Entry stagger animation — runs once on mount
//   useLayoutEffect(() => {
//     if (hasAnimated.current) return;
//     hasAnimated.current = true;

//     const ctx = gsap.context(() => {
//       // Logo entrance
//       if (logoRef.current) {
//         gsap.fromTo(
//           logoRef.current,
//           { scale: 0.6, opacity: 0, rotation: -15 },
//           { scale: 1, opacity: 1, rotation: 0, duration: 0.7, ease: "back.out(1.8)", delay: 0.1 }
//         );
//       }

//       // Brand text sweep
//       if (brandRef.current) {
//         gsap.fromTo(
//           brandRef.current,
//           { opacity: 0, x: -12 },
//           { opacity: 1, x: 0, duration: 0.5, ease: "power3.out", delay: 0.3 }
//         );
//       }

//       // Nav items stagger
//       const validItems = navItemsRef.current.filter(Boolean);
//       if (validItems.length) {
//         gsap.fromTo(
//           validItems,
//           { opacity: 0, x: -16 },
//           {
//             opacity: 1,
//             x: 0,
//             duration: 0.4,
//             stagger: 0.06,
//             ease: "power3.out",
//             delay: 0.25,
//           }
//         );
//       }

//       // Logout button
//       if (logoutRef.current) {
//         gsap.fromTo(
//           logoutRef.current,
//           { opacity: 0, y: 8 },
//           { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", delay: 0.7 }
//         );
//       }
//     }, sidebarRef);

//     return () => ctx.revert();
//   }, []);

//   // Subtle heartbeat on the logo icon — loops forever
//   useEffect(() => {
//     if (!heartRef.current) return;
//     const tl = gsap.timeline({ repeat: -1, repeatDelay: 4 });
//     tl.to(heartRef.current, { scale: 1.18, duration: 0.22, ease: "power2.out" })
//       .to(heartRef.current, { scale: 1, duration: 0.18, ease: "power2.in" })
//       .to(heartRef.current, { scale: 1.12, duration: 0.18, ease: "power2.out" })
//       .to(heartRef.current, { scale: 1, duration: 0.3, ease: "elastic.out(1,0.4)" });
//     return () => { tl.kill(); };
//   }, []);

//   // Hover micro-interactions on nav items
//   const handleNavHoverIn = (el: HTMLElement) => {
//     gsap.to(el, { x: 4, duration: 0.25, ease: "power2.out" });
//   };
//   const handleNavHoverOut = (el: HTMLElement) => {
//     gsap.to(el, { x: 0, duration: 0.35, ease: "power2.out" });
//   };

//   return (
//     <aside
//       ref={sidebarRef}
//       data-lenis-prevent
//       className={cn(
//         "h-full bg-sidebar/85 dark:bg-sidebar/90 backdrop-blur-2xl backdrop-saturate-200 shadow-2xl border-r border-white/15 dark:border-white/10 flex flex-col transition-all duration-300 relative overflow-x-hidden",
//         collapsed ? "w-20" : "w-64 sm:w-64 lg:w-64"
//       )}
//     >
//       {/* ── Subtle top accent gradient ── */}
//       <div
//         className="absolute top-0 left-0 right-0 h-[2px] opacity-80"
//         style={{ background: "var(--gradient-hero)" }}
//       />

//       {/* ── Header ── */}
//       <div className={cn(
//         "h-14 sm:h-16 lg:h-20 flex items-center border-b border-sidebar-border relative shrink-0",
//         collapsed ? "px-1" : "px-3 sm:px-4"
//       )}>
//         <div className={cn("flex items-center w-full justify-between gap-2")}>
//           {/* Logo */}
//           <Link
//             to="/"
//             onClick={() => onClose?.()}
//             className={cn(
//               "flex items-center gap-2.5 min-w-10 group",
//               collapsed && "justify-start"
//             )}
//           >
//             <div
//               ref={logoRef}
//               className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-md flex-shrink-0 group-hover:shadow-glow transition-shadow duration-500"
//             >
//               <Heart
//                 ref={(el) => { heartRef.current = el as unknown as SVGSVGElement; }}
//                 className="w-5 h-5 text-primary-foreground fill-current"
//                 style={{ willChange: "transform" }}
//               />
//             </div>

//             {!collapsed && (
//               <span
//                 ref={brandRef}
//                 className="text-sm sm:text-base lg:text-lg font-bold text-sidebar-foreground truncate tracking-tight"
//               >
//                 {t("brand.hope")}
//                 <span className="text-primary">{t("brand.bridge")}</span>
//               </span>
//             )}
//           </Link>

//           {/* Desktop Toggle Button */}
//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={() => setCollapsed(!collapsed)}
//             className={cn(
//               "hidden min-[1060px]:flex h-8 w-8 ml-auto flex-shrink-0 rounded-lg",
//               "hover:bg-sidebar-accent transition-colors duration-200"
//             )}
//           >
//             {collapsed ? (
//               <ChevronRight className="w-4 h-4 text-sidebar-foreground/70" />
//             ) : (
//               <ChevronLeft className="w-4 h-4 text-sidebar-foreground/70" />
//             )}
//           </Button>

//           {/* Mobile Close Button */}
//           {onClose && (
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={onClose}
//               className="lg:hidden h-9 w-9 ml-auto flex-shrink-0 rounded-xl hover:bg-sidebar-accent text-sidebar-foreground/80 active:scale-95 transition-all"
//               aria-label="Close sidebar"
//             >
//               <X className="w-5 h-5" />
//             </Button>
//           )}
//         </div>
//       </div>

//       {/* ── Navigation ── */}
//       <nav className="flex-1 py-4 sm:py-5 px-2 sm:px-3 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
//         {/* Section label */}
//         {!collapsed && (
//           <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/60 px-3 mb-3">
//             {t("dashboard.sidebar.dashboard") === "Dashboard" ? "Navigation" : "ምርቃ"}
//           </p>
//         )}

//         <ul className="space-y-0.5">
//           {menuItems.map((item, index) => {
//             const isActive = location.pathname === item.href;
//             return (
//               <li
//                 key={item.labelKey}
//                 ref={(el) => { navItemsRef.current[index] = el; }}
//               >
//                 <Link
//                   to={item.href}
//                   onClick={() => onClose?.()}
//                   onMouseEnter={(e) => !isActive && handleNavHoverIn(e.currentTarget)}
//                   onMouseLeave={(e) => !isActive && handleNavHoverOut(e.currentTarget)}
//                   className={cn(
//                     "flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 min-h-10 relative group",
//                     isActive
//                       ? "bg-primary/10 text-primary shadow-sm"
//                       : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"
//                   )}
//                   title={collapsed ? t(item.labelKey) : undefined}
//                 >
//                   {/* Active indicator pill */}
//                   {isActive && (
//                     <div
//                       ref={indicatorRef}
//                       className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-primary"
//                       style={{ willChange: "transform" }}
//                     />
//                   )}

//                   <div
//                     className={cn(
//                       "flex items-center justify-center w-8 h-8 rounded-lg transition-colors duration-200 flex-shrink-0",
//                       isActive
//                         ? "bg-primary/15"
//                         : "bg-transparent group-hover:bg-sidebar-accent"
//                     )}
//                   >
//                     <item.icon
//                       className={cn(
//                         "w-[18px] h-[18px] transition-colors duration-200",
//                         isActive ? "text-primary" : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground"
//                       )}
//                     />
//                   </div>

//                   {!collapsed && (
//                     <span className="truncate">{t(item.labelKey)}</span>
//                   )}

//                   {/* Collapsed tooltip */}
//                   {collapsed && (
//                     <div className="fixed left-[88px] px-2.5 py-1.5 bg-card text-foreground text-xs font-medium rounded-lg shadow-lg border border-border opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-[100]">
//                       {t(item.labelKey)}
//                       <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-2 h-2 bg-card border-l border-b border-border rotate-45" />
//                     </div>
//                   )}
//                 </Link>
//               </li>
//             );
//           })}
//         </ul>
//       </nav>

//       {/* ── Footer ── */}
//       <div className="p-2 sm:p-3 border-t border-sidebar-border">
//         <button
//           ref={logoutRef}
//           onClick={handleLogoutClick}
//           className={cn(
//             "flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 rounded-xl font-medium text-destructive/80",
//             "hover:bg-destructive/8 hover:text-destructive transition-all duration-200 w-full text-sm min-h-10 group relative"
//           )}
//           title={collapsed ? t("dashboard.sidebar.logout") : undefined}
//         >
//           <div className="flex items-center justify-center w-8 h-8 rounded-lg transition-colors duration-200 flex-shrink-0 group-hover:bg-destructive/10">
//             <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
//           </div>
//           {!collapsed && <span className="truncate">{t("dashboard.sidebar.logout")}</span>}

//           {/* Collapsed tooltip */}
//           {collapsed && (
//             <div className="fixed left-[88px] px-2.5 py-1.5 bg-card text-destructive text-xs font-medium rounded-lg shadow-lg border border-border opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-[100]">
//               {t("dashboard.sidebar.logout")}
//               <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-2 h-2 bg-card border-l border-b border-border rotate-45" />
//             </div>
//           )}
//         </button>
//       </div>

//       {/* ── Logout Confirmation Modal (Portaled directly to document.body) ── */}
//       {showLogoutModal &&
//         createPortal(
//           <div 
//             className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6 select-none"
//             onWheel={(e) => { e.preventDefault(); e.stopPropagation(); }}
//             onTouchMove={(e) => { e.preventDefault(); e.stopPropagation(); }}
//             style={{ touchAction: "none" }}
//           >
//             {/* Viewport-filling Glassmorphic Overlay */}
//             <div
//               className="fixed inset-0 bg-black/50 backdrop-blur-md animate-in fade-in-0 duration-200"
//               onClick={() => !isLoggingOut && setShowLogoutModal(false)}
//               onWheel={(e) => { e.preventDefault(); e.stopPropagation(); }}
//               onTouchMove={(e) => { e.preventDefault(); e.stopPropagation(); }}
//               style={{ touchAction: "none" }}
//             />

//             {/* Modal Card Centered Dead-Center in Viewport */}
//             <div className="relative z-10 w-full max-w-[420px] bg-background/80 dark:bg-card/75 backdrop-blur-2xl border border-border/60 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] ring-1 ring-white/20 dark:ring-white/10 rounded-3xl p-6 sm:p-7 overflow-hidden animate-in zoom-in-95 fade-in-0 duration-200">
//               {/* Ambient Background Glow Orbs */}
//               <div className="absolute -top-20 -left-20 w-44 h-44 bg-destructive/20 rounded-full blur-3xl pointer-events-none" />
//               <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 dark:via-white/20 to-transparent pointer-events-none" />

//               <div className="space-y-3 text-left relative z-10">
//                 <div className="w-12 h-12 rounded-2xl bg-destructive/15 border border-destructive/25 flex items-center justify-center text-destructive mb-1 shadow-inner backdrop-blur-md">
//                   <LogOut className="w-6 h-6" />
//                 </div>
//                 <h3 className="text-xl font-bold tracking-tight text-foreground">
//                   Confirm Sign Out
//                 </h3>
//                 <p className="text-sm text-muted-foreground leading-relaxed">
//                   Are you sure you want to log out of your account? Any unsaved changes in your active session will be saved automatically.
//                 </p>
//               </div>

//               <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 relative z-10">
//                 <Button
//                   type="button"
//                   variant="outline"
//                   disabled={isLoggingOut}
//                   onClick={() => setShowLogoutModal(false)}
//                   className="rounded-xl border-border/60 bg-muted/30 hover:bg-muted/60 backdrop-blur-md font-medium transition-all duration-200"
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   type="button"
//                   variant="destructive"
//                   disabled={isLoggingOut}
//                   onClick={handleConfirmLogout}
//                   className="rounded-xl font-semibold shadow-lg hover:shadow-destructive/20 transition-all duration-200 min-w-[125px] justify-center overflow-hidden"
//                 >
//                   <div className="flex items-center justify-center">
//                     <div
//                       className={cn(
//                         "flex items-center justify-center transition-all duration-300 ease-out overflow-hidden shrink-0",
//                         isLoggingOut ? "w-5 opacity-100 mr-2" : "w-0 opacity-0 mr-0"
//                       )}
//                     >
//                       <Loader2
//                         className="w-4 h-4 animate-spin text-destructive-foreground"
//                         style={{
//                           animationDuration: (typeof window !== "undefined" && sessionStorage.getItem("amana-has-logged-out")) ? "0.8s" : "2.5s",
//                         }}
//                       />
//                     </div>
//                     <span>Log Out</span>
//                   </div>
//                 </Button>
//               </div>
//             </div>
//           </div>,
//           document.body
//         )}
//     </aside>
//   );
// };

// export default DashboardSidebar1;
/**
 * DashboardSidebar1 — "Lantern rail"
 *
 * Desktop: a slim lacquer-black rail. One light source moves with you: the active
 * item is a pebble that glides (and stretches slightly) to wherever you navigate,
 * with a notch on the seam where the rail meets the screen. A soft light follows
 * the pointer. Tooltips replace labels when collapsed. Expand with the chevron.
 * Mobile: the same object as a drawer — big rows, your profile, theme + language.
 *
 * Contract unchanged: `onClose` prop, permission filtering, i18n keys,
 * sidebarCollapsedStore, sign-out transitions, scroll-lock + Lenis handling.
 *
 * Files that go together (same folder): this, DashboardHeader1.tsx,
 * shell-kit.tsx, dashboard-shell.css
 */
// import { createPortal } from "react-dom";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import {
//   Calendar,
//   ChevronsLeft,
//   ChevronsRight,
//   FileText,
//   Gift,
//   HandHeart,
//   Heart,
//   LayoutDashboard,
//   Loader2,
//   LogOut,
//   Settings,
//   Users,
//   UsersRound,
//   X,
//   type LucideIcon,
// } from "lucide-react";
// import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
// import type { FocusEvent as ReactFocusEvent, PointerEvent as ReactPointerEvent } from "react";
// import gsap from "gsap";
// import { cn } from "@/lib/utils";
// import { useAuth } from "@/contexts/AuthContext";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { RoleBadge } from "@/components/ui/RoleBadge";
// import { sidebarCollapsedStore } from "@/lib/sidebarStore";
// import { playSignOut } from "@/lib/authTransition";
// import { playFadeTransition } from "@/components/ViewTransition";
// import { shouldPlayNoveltyOnLogout, markLogoutTransitionSeen } from "@/lib/noveltyTransitions";
// import { EASE, Orb, useMedia, useTx } from "./shell-kit";
// import "./dashboard-shell1.css";

// /* ── data ─────────────────────────────────────────────────────────────────── */

// type NavItem = {
//   icon: LucideIcon;
//   labelKey: string;
//   href: string;
//   requiredPermission: string | null;
// };

// const NAV: NavItem[] = [
//   { icon: LayoutDashboard, labelKey: "dashboard.sidebar.dashboard", href: "/dashboard", requiredPermission: null },
//   { icon: UsersRound, labelKey: "dashboard.sidebar.families", href: "/dashboard/families", requiredPermission: "families:read" },
//   { icon: HandHeart, labelKey: "dashboard.sidebar.donors", href: "/dashboard/donors", requiredPermission: "donors:read" },
//   { icon: Gift, labelKey: "dashboard.sidebar.donations", href: "/dashboard/donations", requiredPermission: "donations:read" },
//   { icon: Calendar, labelKey: "dashboard.sidebar.events", href: "/dashboard/events", requiredPermission: "events:read" },
//   { icon: FileText, labelKey: "dashboard.sidebar.reports", href: "/dashboard/reports", requiredPermission: "reports:view" },
//   { icon: Users, labelKey: "dashboard.sidebar.users", href: "/dashboard/users", requiredPermission: "users:manage" },
//   { icon: Settings, labelKey: "dashboard.sidebar.settings", href: "/dashboard/settings", requiredPermission: null },
// ];

// /** Desktop starts as the slim rail. Flip to false to start expanded. */
// const DEFAULT_COLLAPSED = true;
// const COLLAPSED_KEY = "amana-sidebar-collapsed";
// const LOGGED_OUT_KEY = "amana-has-logged-out";

// const readPref = (): boolean | null => {
//   try {
//     const v = localStorage.getItem(COLLAPSED_KEY);
//     return v === null ? null : v === "1";
//   } catch {
//     return null;
//   }
// };
// const writePref = (v: boolean) => {
//   try {
//     localStorage.setItem(COLLAPSED_KEY, v ? "1" : "0");
//   } catch {
//     /* storage unavailable — preference just won't persist */
//   }
// };
// const hasLoggedOutBefore = () => {
//   try {
//     return !!sessionStorage.getItem(LOGGED_OUT_KEY);
//   } catch {
//     return false;
//   }
// };
// const markLoggedOut = () => {
//   try {
//     sessionStorage.setItem(LOGGED_OUT_KEY, "true");
//   } catch {
//     /* ignore */
//   }
// };

// /** `/dashboard` only matches exactly; every other item also owns its sub-routes. */
// const isActivePath = (pathname: string, href: string) => {
//   const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
//   return href === "/dashboard" ? path === href : path === href || path.startsWith(`${href}/`);
// };

// interface DashboardSidebarProps {
//   onClose?: () => void;
// }

// /* ════════════════════════════════════════════════════════════════════════════ */

// const DashboardSidebar1 = ({ onClose }: DashboardSidebarProps = {}) => {
//   const tx = useTx();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { user, logout, hasPermission } = useAuth();

//   /* responsive + persisted collapse ------------------------------------------ */
//   const isMobile = useMedia("(max-width: 1023px)"); // drawer
//   const isTight = useMedia("(max-width: 1059px)"); // no room to expand
//   const [pref, setPref] = useState<boolean | null>(readPref);
//   const collapsed = !isMobile && (isTight || (pref ?? DEFAULT_COLLAPSED));

//   useEffect(() => {
//     sidebarCollapsedStore.setCollapsed(collapsed); // pages adapt their table columns
//   }, [collapsed]);

//   const toggleCollapsed = () => {
//     const next = !collapsed;
//     setPref(next);
//     writePref(next);
//     hideTip(0);
//   };

//   /* permissions + active item ------------------------------------------------- */
//   const menuItems = useMemo(
//     () => NAV.filter((item) => !item.requiredPermission || hasPermission(item.requiredPermission)),
//     [hasPermission],
//   );
//   const activeIndex = useMemo(
//     () => menuItems.findIndex((item) => isActivePath(location.pathname, item.href)),
//     [menuItems, location.pathname],
//   );

//   /* refs ---------------------------------------------------------------------- */
//   const sidebarRef = useRef<HTMLElement>(null);
//   const heartRef = useRef<SVGSVGElement>(null);
//   const listRef = useRef<HTMLUListElement>(null);
//   const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
//   const lanternRef = useRef<HTMLDivElement>(null);
//   const pebbleRef = useRef<HTMLDivElement>(null);
//   const lightRef = useRef<HTMLDivElement>(null);
//   const hasPlaced = useRef(false);

//   const [lanternOn, setLanternOn] = useState(false);
//   const [ready, setReady] = useState(false);

//   /* the lantern: glide to the active item ------------------------------------- */
//   const placeLantern = useCallback(
//     (animate: boolean) => {
//       const lantern = lanternRef.current;
//       const pebble = pebbleRef.current;
//       if (!lantern || !pebble) return;

//       itemRefs.current.length = menuItems.length;
//       const target = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
//       if (!target) {
//         setLanternOn(false);
//         return;
//       }

//       const y = target.offsetTop;
//       const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//       const from = Number(gsap.getProperty(lantern, "y")) || 0;
//       gsap.set(lantern, { height: target.offsetHeight });
//       setLanternOn(true);

//       if (!animate || reduce) {
//         gsap.set(lantern, { y });
//         return;
//       }

//       const dist = Math.abs(y - from);
//       gsap.to(lantern, { y, duration: 0.3, ease: EASE.drawer, overwrite: "auto" });

//       if (dist > 4) {
//         // slight stretch along the direction of travel, then settle
//         const stretch = 1 + Math.min(dist / 600, 0.22);
//         gsap.killTweensOf(pebble);
//         gsap
//           .timeline()
//           .to(pebble, { scaleY: stretch, scaleX: 1 - (stretch - 1) * 0.4, duration: 0.12, ease: EASE.out })
//           .to(pebble, { scaleY: 1, scaleX: 1, duration: 0.3, ease: EASE.out });
//       }
//     },
//     [activeIndex, menuItems.length],
//   );
//   const placeRef = useRef(placeLantern);
//   placeRef.current = placeLantern;

//   useLayoutEffect(() => {
//     placeLantern(hasPlaced.current);
//     hasPlaced.current = true;
//   }, [placeLantern, collapsed, isMobile]);

//   useEffect(() => {
//     const list = listRef.current;
//     if (!list || typeof ResizeObserver === "undefined") return;
//     let lastHeight = list.offsetHeight;
//     const ro = new ResizeObserver(() => {
//       if (list.offsetHeight === lastHeight) return; // width changes (collapse) never move rows
//       lastHeight = list.offsetHeight;
//       placeRef.current(false);
//     });
//     ro.observe(list);
//     return () => ro.disconnect();
//   }, []);

//   useEffect(() => {
//     const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//     const id = window.setTimeout(() => setReady(true), reduce ? 0 : 420);
//     return () => window.clearTimeout(id);
//   }, []);

//   /* intro: one orchestrated sweep, once per mount ------------------------------ */
//   useLayoutEffect(() => {
//     const rail = sidebarRef.current;
//     if (!rail) return;
//     const mm = gsap.matchMedia();
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", rail);
//       gsap.from(targets, {
//         opacity: 0,
//         y: 10,
//         duration: 0.5,
//         ease: EASE.out,
//         stagger: 0.035,
//         clearProps: "opacity,transform",
//       });
//     });
//     return () => mm.revert();
//   }, []);

//   /* heartbeat (kept from the original, calmer and reduced-motion aware) -------- */
//   useEffect(() => {
//     const heart = heartRef.current;
//     if (!heart) return;
//     const mm = gsap.matchMedia();
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const tl = gsap.timeline({ repeat: -1, repeatDelay: 4.2, delay: 1.8 });
//       tl.to(heart, { scale: 1.18, duration: 0.22, ease: EASE.out })
//         .to(heart, { scale: 1, duration: 0.18, ease: EASE.out })
//         .to(heart, { scale: 1.12, duration: 0.18, ease: EASE.out })
//         .to(heart, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.4)" });
//       return () => {
//         tl.kill();
//         gsap.set(heart, { clearProps: "transform" });
//       };
//     });
//     return () => mm.revert();
//   }, []);

//   /* pointer light: mouse only, decorative, one element, transform + opacity ----- */
//   useEffect(() => {
//     const rail = sidebarRef.current;
//     const light = lightRef.current;
//     if (!rail || !light) return;
//     const mm = gsap.matchMedia();
//     mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
//       gsap.set(light, { y: -90, opacity: 0 });
//       const moveY = gsap.quickTo(light, "y", { duration: 0.55, ease: EASE.out });
//       const fade = gsap.quickTo(light, "opacity", { duration: 0.3, ease: "none" });
//       let top = rail.getBoundingClientRect().top;
//       const onEnter = () => {
//         top = rail.getBoundingClientRect().top;
//         fade(1);
//       };
//       const onMove = (e: PointerEvent) => moveY(e.clientY - top - 90);
//       const onLeave = () => fade(0);
//       rail.addEventListener("pointerenter", onEnter);
//       rail.addEventListener("pointermove", onMove, { passive: true });
//       rail.addEventListener("pointerleave", onLeave);
//       return () => {
//         rail.removeEventListener("pointerenter", onEnter);
//         rail.removeEventListener("pointermove", onMove);
//         rail.removeEventListener("pointerleave", onLeave);
//         gsap.set(light, { clearProps: "all" });
//       };
//     });
//     return () => mm.revert();
//   }, []);

//   /* tooltips for the collapsed rail --------------------------------------------
//      First one waits; once one is open, neighbours appear instantly (no animation). */
//   const [tip, setTip] = useState<{ label: string; x: number; y: number } | null>(null);
//   const [tipOpen, setTipOpen] = useState(false);
//   const tipOpenRef = useRef(false);
//   const tipTimer = useRef<number | undefined>(undefined);
//   const tipHideTimer = useRef<number | undefined>(undefined);

//   const showTip = useCallback((el: HTMLElement, label: string, instant: boolean) => {
//     const rail = sidebarRef.current;
//     if (!rail) return;
//     window.clearTimeout(tipTimer.current);
//     window.clearTimeout(tipHideTimer.current);
//     const r = el.getBoundingClientRect();
//     const next = { label, x: rail.getBoundingClientRect().right + 14, y: r.top + r.height / 2 };
//     const reveal = () => {
//       setTip(next);
//       setTipOpen(true);
//       tipOpenRef.current = true;
//     };
//     if (instant || tipOpenRef.current) reveal();
//     else tipTimer.current = window.setTimeout(reveal, 380);
//   }, []);

//   const hideTip = useCallback((grace = 90) => {
//     window.clearTimeout(tipTimer.current);
//     window.clearTimeout(tipHideTimer.current);
//     tipHideTimer.current = window.setTimeout(() => {
//       tipOpenRef.current = false;
//       setTipOpen(false);
//     }, grace);
//   }, []);

//   useEffect(
//     () => () => {
//       window.clearTimeout(tipTimer.current);
//       window.clearTimeout(tipHideTimer.current);
//     },
//     [],
//   );

//   const tipProps = (label: string) =>
//     collapsed
//       ? {
//           onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
//             if (e.pointerType === "mouse") showTip(e.currentTarget, label, false);
//           },
//           onPointerLeave: () => hideTip(),
//           onFocus: (e: ReactFocusEvent<HTMLElement>) => {
//             if (e.currentTarget.matches(":focus-visible")) showTip(e.currentTarget, label, true);
//           },
//           onBlur: () => hideTip(),
//         }
//       : {};

//   /* sign-out -------------------------------------------------------------------- */
//   const [showLogoutModal, setShowLogoutModal] = useState(false);
//   const [isLoggingOut, setIsLoggingOut] = useState(false);

//   const openLogout = () => {
//     hideTip(0);
//     setShowLogoutModal(true);
//   };

//   const handleConfirmLogout = async () => {
//     if (isLoggingOut) return;
//     setIsLoggingOut(true);
//     try {
//       // first sign-out in a tab gets a longer beat before the transition
//       await new Promise((resolve) => setTimeout(resolve, hasLoggedOutBefore() ? 800 : 2500));
//       setShowLogoutModal(false);
//       markLoggedOut();

//       const leave = async () => {
//         await logout();
//         navigate("/login", { replace: true });
//       };
//       if (shouldPlayNoveltyOnLogout()) {
//         markLogoutTransitionSeen();
//         await playSignOut(leave);
//       } else {
//         await playFadeTransition(leave);
//       }
//     } catch {
//       setIsLoggingOut(false);
//     }
//   };

//   /* render ---------------------------------------------------------------------- */
//   const brand = `${tx("brand.hope")}${tx("brand.bridge")}`;
//   const logoutLabel = tx("dashboard.sidebar.logout");
//   const toggleLabel = collapsed
//     ? tx("dashboard.sidebar.expand", "Expand sidebar")
//     : tx("dashboard.sidebar.collapse", "Collapse sidebar");
//   const seed = user?.email || user?.fullName || "amana";

//   return (
//     <aside
//       ref={sidebarRef}
//       data-lenis-prevent
//       data-collapsed={collapsed}
//       aria-label={tx("dashboard.sidebar.label", "Dashboard")}
//       className={cn("dash-rail shrink-0", isMobile ? "w-[min(86vw,20rem)]" : collapsed ? "w-[72px]" : "w-64")}
//     >
//       <div className="dash-rail__surface" aria-hidden="true">
//         <div ref={lightRef} className="dash-touchlight" />
//         <div className="dash-afterglow" />
//       </div>

//       {/* brand */}
//       <div className="relative z-10 flex h-16 shrink-0 items-center px-[14px] lg:h-20">
//         <Link
//           to="/"
//           data-intro
//           onClick={() => onClose?.()}
//           aria-label={brand}
//           className="dash-brand dash-focus"
//         >
//           <span className="dash-mark">
//             <Heart ref={heartRef} className="h-5 w-5 fill-current text-primary-foreground" />
//           </span>
//           <span className="dash-label dash-wordmark font-display">{brand}</span>
//         </Link>

//         {isMobile && onClose && (
//           <button
//             type="button"
//             onClick={onClose}
//             aria-label={tx("dashboard.sidebar.close", "Close menu")}
//             className="dash-pebble dash-pebble--ghost dash-focus ml-2"
//           >
//             <X size={20} strokeWidth={1.75} aria-hidden="true" />
//           </button>
//         )}
//       </div>

//       {/* navigation */}
//       <nav
//         aria-label={tx("dashboard.sidebar.navigation", "Main navigation")}
//         className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//       >
//         <ul ref={listRef} className="relative flex flex-1 flex-col gap-1 px-[14px] py-2">
//           <div
//             ref={lanternRef}
//             aria-hidden="true"
//             data-show={lanternOn && ready}
//             className="dash-lantern"
//             style={{ height: 44 }}
//           >
//             <div className="dash-lantern__ember" />
//             <div ref={pebbleRef} className="dash-lantern__pebble" />
//             <div className="dash-lantern__notch" />
//           </div>

//           {menuItems.map((item, index) => {
//             const label = tx(item.labelKey);
//             const Icon = item.icon;
//             const active = index === activeIndex;
//             return (
//               <li
//                 key={item.href}
//                 ref={(el) => {
//                   itemRefs.current[index] = el;
//                 }}
//                 data-intro
//                 className={cn("relative z-10", item.href === "/dashboard/settings" && "mt-auto")}
//               >
//                 <Link
//                   to={item.href}
//                   aria-current={active ? "page" : undefined}
//                   onClick={() => {
//                     hideTip(0);
//                     onClose?.();
//                   }}
//                   className="dash-link dash-focus"
//                   {...tipProps(label)}
//                 >
//                   <span className="dash-link__icon">
//                     <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
//                   </span>
//                   <span className="dash-label">{label}</span>
//                 </Link>
//               </li>
//             );
//           })}
//         </ul>
//       </nav>

//       {/* footer */}
//       <div className="relative z-10 shrink-0 px-[14px] pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1">
//         {isMobile && (
//           <div
//             data-intro
//             className="mb-3 rounded-2xl bg-white/[0.045] p-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]"
//           >
//             <div className="flex items-center gap-3">
//               <Orb seed={seed} src={user?.avatar} size={40} />
//               <div className="min-w-0 flex-1">
//                 <p className="truncate text-sm font-semibold text-white">{user?.fullName || ""}</p>
//                 <p className="truncate text-xs text-white/50">{user?.email || ""}</p>
//               </div>
//             </div>
//             <div className="mt-3 flex items-center justify-between gap-2">
//               {user?.role ? <RoleBadge role={user.role} size="sm" /> : <span />}
//               {/* `dark` scopes your theme tokens so these read correctly on the black drawer */}
//               <div className="dark flex items-center gap-1">
//                 <ThemeToggle />
//                 <LanguageSwitcher />
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="dash-hair" aria-hidden="true" />

//         <div className="flex flex-col gap-1">
//           {!isMobile && (
//             <button
//               type="button"
//               data-intro
//               onClick={toggleCollapsed}
//               aria-expanded={!collapsed}
//               className="dash-link dash-focus"
//               {...tipProps(toggleLabel)}
//             >
//               <span className="dash-link__icon">
//                 {collapsed ? (
//                   <ChevronsRight size={20} strokeWidth={1.75} aria-hidden="true" />
//                 ) : (
//                   <ChevronsLeft size={20} strokeWidth={1.75} aria-hidden="true" />
//                 )}
//               </span>
//               <span className="dash-label">{toggleLabel}</span>
//             </button>
//           )}

//           <button
//             type="button"
//             data-intro
//             onClick={openLogout}
//             className="dash-link dash-link--danger dash-focus"
//             {...tipProps(logoutLabel)}
//           >
//             <span className="dash-link__icon">
//               <LogOut size={20} strokeWidth={1.75} aria-hidden="true" />
//             </span>
//             <span className="dash-label">{logoutLabel}</span>
//           </button>
//         </div>
//       </div>

//       {collapsed &&
//         tip &&
//         createPortal(
//           <div className="dash-tip" data-open={tipOpen} aria-hidden="true" style={{ left: tip.x, top: tip.y }}>
//             {tip.label}
//           </div>,
//           document.body,
//         )}

//       <SignOutDialog
//         open={showLogoutModal}
//         busy={isLoggingOut}
//         onCancel={() => setShowLogoutModal(false)}
//         onConfirm={handleConfirmLogout}
//       />
//     </aside>
//   );
// };

// /* ════════════════════════════════════════════════════════════════════════════
//    Sign-out dialog — portaled to <body>, real alertdialog semantics:
//    focus moves in (on Cancel), Tab is trapped, Escape cancels, focus is returned.
//    Leaves faster than it arrives. A bottom sheet on phones.
//    ════════════════════════════════════════════════════════════════════════════ */

// interface DialogProps {
//   open: boolean;
//   busy: boolean;
//   onCancel: () => void;
//   onConfirm: () => void;
// }

// function SignOutDialog({ open, busy, onCancel, onConfirm }: DialogProps) {
//   const [mounted, setMounted] = useState(false);
//   const [closing, setClosing] = useState(false);
//   const wasOpen = useRef(false);

//   useEffect(() => {
//     if (open) {
//       wasOpen.current = true;
//       setMounted(true);
//       setClosing(false);
//       return;
//     }
//     if (!wasOpen.current) return;
//     setClosing(true);
//     const id = window.setTimeout(() => {
//       setMounted(false);
//       setClosing(false);
//     }, 160);
//     return () => window.clearTimeout(id);
//   }, [open]);

//   if (!mounted || typeof document === "undefined") return null;
//   return createPortal(
//     <DialogLayer closing={closing} busy={busy} onCancel={onCancel} onConfirm={onConfirm} />,
//     document.body,
//   );
// }

// type LenisLike = { stop?: () => void; start?: () => void };
// const SCROLL_KEYS = ["Space", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

// function DialogLayer({
//   closing,
//   busy,
//   onCancel,
//   onConfirm,
// }: {
//   closing: boolean;
//   busy: boolean;
//   onCancel: () => void;
//   onConfirm: () => void;
// }) {
//   const tx = useTx();
//   const titleId = useId();
//   const descId = useId();
//   const cancelRef = useRef<HTMLButtonElement>(null);
//   const confirmRef = useRef<HTMLButtonElement>(null);

//   // focus in, and give it back on the way out
//   useEffect(() => {
//     const previous = document.activeElement as HTMLElement | null;
//     cancelRef.current?.focus({ preventScroll: true });
//     return () => previous?.focus?.({ preventScroll: true });
//   }, []);

//   // scroll lock — same mechanism as before (class hooks + Lenis), position restored on close
//   useEffect(() => {
//     const mainEl = document.querySelector("main");
//     const savedMain = mainEl ? mainEl.scrollTop : 0;
//     const savedWindow = window.scrollY;
//     const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
//     const lenis = w.lenis || w.__lenis;

//     document.body.classList.add("modal-scroll-lock");
//     document.documentElement.classList.add("modal-scroll-lock");
//     lenis?.stop?.();

//     const block = (e: Event) => {
//       e.preventDefault();
//       e.stopPropagation();
//     };
//     window.addEventListener("wheel", block, { passive: false });
//     window.addEventListener("touchmove", block, { passive: false });

//     return () => {
//       document.body.classList.remove("modal-scroll-lock");
//       document.documentElement.classList.remove("modal-scroll-lock");
//       if (mainEl) mainEl.scrollTop = savedMain;
//       window.scrollTo(0, savedWindow);
//       lenis?.start?.();
//       window.removeEventListener("wheel", block);
//       window.removeEventListener("touchmove", block);
//     };
//   }, []);

//   // keyboard: Escape cancels, Tab stays inside, page-scroll keys are ignored
//   // (but never on a button — Space must still press it)
//   useEffect(() => {
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (e.key === "Escape" && !busy) {
//         e.preventDefault();
//         onCancel();
//         return;
//       }
//       if (e.key === "Tab") {
//         const nodes = [cancelRef.current, confirmRef.current].filter(
//           (n): n is HTMLButtonElement => !!n && !n.disabled,
//         );
//         if (!nodes.length) {
//           e.preventDefault();
//           return;
//         }
//         const first = nodes[0];
//         const last = nodes[nodes.length - 1];
//         const active = document.activeElement as HTMLButtonElement | null;
//         if (!active || !nodes.includes(active)) {
//           e.preventDefault();
//           first.focus();
//         } else if (e.shiftKey && active === first) {
//           e.preventDefault();
//           last.focus();
//         } else if (!e.shiftKey && active === last) {
//           e.preventDefault();
//           first.focus();
//         }
//         return;
//       }
//       if (SCROLL_KEYS.includes(e.code) && !(e.target as HTMLElement | null)?.closest("button, input, textarea")) {
//         e.preventDefault();
//       }
//     };
//     document.addEventListener("keydown", onKeyDown);
//     return () => document.removeEventListener("keydown", onKeyDown);
//   }, [busy, onCancel]);

//   return (
//     <div
//       className="dash-modal-root fixed inset-0 z-[999999] flex items-end justify-center p-3 sm:items-center sm:p-6"
//       data-state={closing ? "closing" : "open"}
//     >
//       <div className="dash-modal-scrim absolute inset-0" onClick={() => !busy && onCancel()} aria-hidden="true" />

//       <div
//         role="alertdialog"
//         aria-modal="true"
//         aria-labelledby={titleId}
//         aria-describedby={descId}
//         className="dash-modal relative w-full max-w-[400px] overflow-hidden rounded-[28px] p-6 text-left sm:p-7"
//       >
//         <div className="dash-afterglow dash-afterglow--modal" aria-hidden="true" />

//         <div className="relative z-10">
//           <span className="dash-modal__icon">
//             <LogOut size={20} strokeWidth={1.75} aria-hidden="true" />
//           </span>
//           <h2 id={titleId} className="mt-5 text-[22px] font-semibold leading-tight tracking-tight text-white">
//             {tx("dashboard.sidebar.logoutTitle", "Log out of your account?")}
//           </h2>
//           <p id={descId} className="mt-2 max-w-[36ch] text-[14px] leading-relaxed text-white/60">
//             {tx(
//               "dashboard.sidebar.logoutBody",
//               "Your session on this device will end. Unsaved changes are saved automatically.",
//             )}
//           </p>

//           <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
//             <button
//               ref={cancelRef}
//               type="button"
//               disabled={busy}
//               onClick={onCancel}
//               className="dash-btn dash-btn--ghost"
//             >
//               {tx("dashboard.sidebar.cancel", "Cancel")}
//             </button>
//             <button
//               ref={confirmRef}
//               type="button"
//               disabled={busy}
//               aria-busy={busy}
//               onClick={onConfirm}
//               className="dash-btn dash-btn--solid"
//             >
//               <span className="dash-btn__spin" data-on={busy} aria-hidden="true">
//                 <Loader2 size={16} className="animate-spin" style={{ animationDuration: "0.7s" }} />
//               </span>
//               <span>{busy ? tx("dashboard.sidebar.loggingOut", "Logging out…") : tx("dashboard.sidebar.logout")}</span>
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default DashboardSidebar1;

/**
 * DashboardSidebar1 — "Lantern rail"
 *
 * Desktop: a slim 56px lacquer-black rail. One light source moves with you: the active
 * item is a pebble that glides (and stretches slightly) to wherever you navigate,
 * with a notch on the seam where the rail meets the screen. A soft light follows
 * the pointer. Tooltips replace labels when collapsed. Expand with the chevron.
 * Mobile: the same object as a drawer — big rows, your profile, theme + language.
 *
 * Contract unchanged: `onClose` prop, permission filtering, i18n keys,
 * sidebarCollapsedStore, sign-out transitions, scroll-lock + Lenis handling.
 * The sign-out dialog is your original frosted card, refined (see the bottom of this file).
 *
 * Files that go together (same folder): this, DashboardHeader1.tsx,
 * shell-kit.tsx, dashboard-shell.css
 */
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Gift,
  HandHeart,
  Heart,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { FocusEvent as ReactFocusEvent, PointerEvent as ReactPointerEvent } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { sidebarCollapsedStore } from "@/lib/sidebarStore";
import { playSignOut } from "@/lib/authTransition";
import { playFadeTransition } from "@/components/ViewTransition";
import { shouldPlayNoveltyOnLogout, markLogoutTransitionSeen } from "@/lib/noveltyTransitions";
import { EASE, Orb, useMedia, useTx } from "./shell-kit";
import "./dashboard-shell1.css";

/* ── data ─────────────────────────────────────────────────────────────────── */

type NavItem = {
  icon: LucideIcon;
  labelKey: string;
  href: string;
  requiredPermission: string | null;
};

const NAV: NavItem[] = [
  { icon: LayoutDashboard, labelKey: "dashboard.sidebar.dashboard", href: "/dashboard", requiredPermission: null },
  { icon: UsersRound, labelKey: "dashboard.sidebar.families", href: "/dashboard/families", requiredPermission: "families:read" },
  { icon: HandHeart, labelKey: "dashboard.sidebar.donors", href: "/dashboard/donors", requiredPermission: "donors:read" },
  { icon: Gift, labelKey: "dashboard.sidebar.donations", href: "/dashboard/donations", requiredPermission: "donations:read" },
  { icon: Calendar, labelKey: "dashboard.sidebar.events", href: "/dashboard/events", requiredPermission: "events:read" },
  { icon: FileText, labelKey: "dashboard.sidebar.reports", href: "/dashboard/reports", requiredPermission: "reports:view" },
  { icon: Users, labelKey: "dashboard.sidebar.users", href: "/dashboard/users", requiredPermission: "users:manage" },
  { icon: Settings, labelKey: "dashboard.sidebar.settings", href: "/dashboard/settings", requiredPermission: null },
];

/** Desktop starts as the slim rail. Flip to false to start expanded. */
const DEFAULT_COLLAPSED = true;
const COLLAPSED_KEY = "amana-sidebar-collapsed";
const LOGGED_OUT_KEY = "amana-has-logged-out";

const readPref = (): boolean | null => {
  try {
    const v = localStorage.getItem(COLLAPSED_KEY);
    return v === null ? null : v === "1";
  } catch {
    return null;
  }
};
const writePref = (v: boolean) => {
  try {
    localStorage.setItem(COLLAPSED_KEY, v ? "1" : "0");
  } catch {
    /* storage unavailable — preference just won't persist */
  }
};
const hasLoggedOutBefore = () => {
  try {
    return !!sessionStorage.getItem(LOGGED_OUT_KEY);
  } catch {
    return false;
  }
};
const markLoggedOut = () => {
  try {
    sessionStorage.setItem(LOGGED_OUT_KEY, "true");
  } catch {
    /* ignore */
  }
};

/** Safari < 15.4 throws on `:focus-visible`; treat an unknown selector as keyboard focus. */
const isKeyboardFocus = (el: Element) => {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
};

/** `/dashboard` only matches exactly; every other item also owns its sub-routes. */
const isActivePath = (pathname: string, href: string) => {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return href === "/dashboard" ? path === href : path === href || path.startsWith(`${href}/`);
};

interface DashboardSidebarProps {
  onClose?: () => void;
}

/* ════════════════════════════════════════════════════════════════════════════ */

const DashboardSidebar1 = ({ onClose }: DashboardSidebarProps = {}) => {
  const tx = useTx();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, hasPermission } = useAuth();

  /* responsive + persisted collapse ------------------------------------------ */
  const isMobile = useMedia("(max-width: 1023px)"); // drawer
  const isTight = useMedia("(max-width: 1059px)"); // no room to expand
  const [pref, setPref] = useState<boolean | null>(readPref);
  const collapsed = !isMobile && (isTight || (pref ?? DEFAULT_COLLAPSED));

  useEffect(() => {
    sidebarCollapsedStore.setCollapsed(collapsed); // pages adapt their table columns
  }, [collapsed]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setPref(next);
    writePref(next);
    hideTip(0);
  };

  /* permissions + active item ------------------------------------------------- */
  const menuItems = useMemo(
    () => NAV.filter((item) => !item.requiredPermission || hasPermission(item.requiredPermission)),
    [hasPermission],
  );
  const activeIndex = useMemo(
    () => menuItems.findIndex((item) => isActivePath(location.pathname, item.href)),
    [menuItems, location.pathname],
  );

  /* refs ---------------------------------------------------------------------- */
  const sidebarRef = useRef<HTMLElement>(null);
  const heartRef = useRef<SVGSVGElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const lanternRef = useRef<HTMLDivElement>(null);
  const pebbleRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const hasPlaced = useRef(false);

  const [lanternOn, setLanternOn] = useState(false);
  const [ready, setReady] = useState(false);

  /* the lantern: glide to the active item ------------------------------------- */
  const placeLantern = useCallback(
    (animate: boolean) => {
      const lantern = lanternRef.current;
      const pebble = pebbleRef.current;
      if (!lantern || !pebble) return;

      itemRefs.current.length = menuItems.length;
      const target = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
      if (!target) {
        setLanternOn(false);
        return;
      }

      const y = target.offsetTop;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const from = Number(gsap.getProperty(lantern, "y")) || 0;
      gsap.set(lantern, { height: target.offsetHeight });
      setLanternOn(true);

      if (!animate || reduce) {
        gsap.set(lantern, { y });
        return;
      }

      const dist = Math.abs(y - from);
      gsap.to(lantern, { y, duration: 0.3, ease: EASE.drawer, overwrite: "auto" });

      if (dist > 4) {
        // slight stretch along the direction of travel, then settle
        const stretch = 1 + Math.min(dist / 700, 0.16);
        gsap.killTweensOf(pebble);
        gsap
          .timeline()
          .to(pebble, { scaleY: stretch, scaleX: 1 - (stretch - 1) * 0.4, duration: 0.12, ease: EASE.out })
          .to(pebble, { scaleY: 1, scaleX: 1, duration: 0.3, ease: EASE.out });
      }
    },
    [activeIndex, menuItems.length],
  );
  const placeRef = useRef(placeLantern);
  placeRef.current = placeLantern;

  useLayoutEffect(() => {
    placeLantern(hasPlaced.current);
    hasPlaced.current = true;
  }, [placeLantern, collapsed, isMobile]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    let lastHeight = list.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (list.offsetHeight === lastHeight) return; // width changes (collapse) never move rows
      lastHeight = list.offsetHeight;
      placeRef.current(false);
    });
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setReady(true), reduce ? 0 : 420);
    return () => window.clearTimeout(id);
  }, []);

  /* intro: one orchestrated sweep, once per mount ------------------------------ */
  useLayoutEffect(() => {
    const rail = sidebarRef.current;
    if (!rail) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", rail);
      gsap.from(targets, {
        opacity: 0,
        y: 10,
        duration: 0.5,
        ease: EASE.out,
        stagger: 0.035,
        clearProps: "opacity,transform",
      });
    });
    return () => mm.revert();
  }, []);

  /* heartbeat (kept from the original, calmer and reduced-motion aware) -------- */
  useEffect(() => {
    const heart = heartRef.current;
    if (!heart) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 4.2, delay: 1.8 });
      tl.to(heart, { scale: 1.18, duration: 0.22, ease: EASE.out })
        .to(heart, { scale: 1, duration: 0.18, ease: EASE.out })
        .to(heart, { scale: 1.12, duration: 0.18, ease: EASE.out })
        .to(heart, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.4)" });
      return () => {
        tl.kill();
        gsap.set(heart, { clearProps: "transform" });
      };
    });
    return () => mm.revert();
  }, []);

  /* pointer light: mouse only, decorative, one element, transform + opacity ----- */
  useEffect(() => {
    const rail = sidebarRef.current;
    const light = lightRef.current;
    if (!rail || !light) return;
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      gsap.set(light, { y: -90, opacity: 0 });
      const moveY = gsap.quickTo(light, "y", { duration: 0.55, ease: EASE.out });
      const fade = gsap.quickTo(light, "opacity", { duration: 0.3, ease: "none" });
      let top = rail.getBoundingClientRect().top;
      const onEnter = () => {
        top = rail.getBoundingClientRect().top;
        fade(1);
      };
      const onMove = (e: PointerEvent) => moveY(e.clientY - top - 90);
      const onLeave = () => fade(0);
      rail.addEventListener("pointerenter", onEnter);
      rail.addEventListener("pointermove", onMove, { passive: true });
      rail.addEventListener("pointerleave", onLeave);
      return () => {
        rail.removeEventListener("pointerenter", onEnter);
        rail.removeEventListener("pointermove", onMove);
        rail.removeEventListener("pointerleave", onLeave);
        gsap.set(light, { clearProps: "all" });
      };
    });
    return () => mm.revert();
  }, []);

  /* tooltips for the collapsed rail --------------------------------------------
     First one waits; once one is open, neighbours appear instantly (no animation). */
  const [tip, setTip] = useState<{ label: string; x: number; y: number } | null>(null);
  const [tipOpen, setTipOpen] = useState(false);
  const tipOpenRef = useRef(false);
  const tipTimer = useRef<number | undefined>(undefined);
  const tipHideTimer = useRef<number | undefined>(undefined);

  const showTip = useCallback((el: HTMLElement, label: string, instant: boolean) => {
    const rail = sidebarRef.current;
    if (!rail) return;
    window.clearTimeout(tipTimer.current);
    window.clearTimeout(tipHideTimer.current);
    const r = el.getBoundingClientRect();
    const next = { label, x: rail.getBoundingClientRect().right + 12, y: r.top + r.height / 2 };
    const reveal = () => {
      setTip(next);
      setTipOpen(true);
      tipOpenRef.current = true;
    };
    if (instant || tipOpenRef.current) reveal();
    else tipTimer.current = window.setTimeout(reveal, 380);
  }, []);

  const hideTip = useCallback((grace = 90) => {
    window.clearTimeout(tipTimer.current);
    window.clearTimeout(tipHideTimer.current);
    tipHideTimer.current = window.setTimeout(() => {
      tipOpenRef.current = false;
      setTipOpen(false);
    }, grace);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(tipTimer.current);
      window.clearTimeout(tipHideTimer.current);
    },
    [],
  );

  const tipProps = (label: string) =>
    collapsed
      ? {
          onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
            if (e.pointerType === "mouse") showTip(e.currentTarget, label, false);
          },
          onPointerLeave: () => hideTip(),
          onFocus: (e: ReactFocusEvent<HTMLElement>) => {
            if (isKeyboardFocus(e.currentTarget)) showTip(e.currentTarget, label, true);
          },
          onBlur: () => hideTip(),
        }
      : {};

  /* sign-out -------------------------------------------------------------------- */
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutDelay, setLogoutDelay] = useState(0);

  const openLogout = () => {
    hideTip(0);
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;
    // first sign-out in a tab gets a longer beat before the transition
    const delay = hasLoggedOutBefore() ? 800 : 2500;
    setLogoutDelay(delay);
    setIsLoggingOut(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, delay));
      setShowLogoutModal(false);
      markLoggedOut();

      const leave = async () => {
        await logout();
        navigate("/login", { replace: true });
      };
      if (shouldPlayNoveltyOnLogout()) {
        markLogoutTransitionSeen();
        await playSignOut(leave);
      } else {
        await playFadeTransition(leave);
      }
    } catch {
      setIsLoggingOut(false);
    }
  };

  /* render ---------------------------------------------------------------------- */
  const brand = `${tx("brand.hope")}${tx("brand.bridge")}`;
  const logoutLabel = tx("dashboard.sidebar.logout");
  const toggleLabel = collapsed
    ? tx("dashboard.sidebar.expand", "Expand sidebar")
    : tx("dashboard.sidebar.collapse", "Collapse sidebar");
  const seed = user?.email || user?.fullName || "amana";

  return (
    <aside
      ref={sidebarRef}
      data-lenis-prevent
      data-collapsed={collapsed}
      aria-label={tx("dashboard.sidebar.label", "Dashboard")}
      // className={cn("dash-rail shrink-0", isMobile ? "w-[min(86vw,20rem)]" : collapsed ? "w-[56px]" : "w-64")}
      className={cn("dash-rail shrink-0", isMobile ? "w-[min(86vw,20rem)]" : collapsed ? "w-[56px]" : "w-[208px]")}
    >
      <div className="dash-rail__surface" aria-hidden="true">
        <div ref={lightRef} className="dash-touchlight" />
        {/* <div className="dash-afterglow" /> */}
      </div>

      {/* brand */}
      {/* <div className="relative z-10 flex h-16 shrink-0 items-center px-[var(--rail-pad)] lg:h-20"> */}
      {/* <div className="relative z-10 flex h-16 shrink-0 items-center px-[var(--rail-pad)] lg:h-[calc(5rem+var(--bezel,6px))] lg:pt-[var(--bezel,6px)]"> */}
      <div className="relative z-10 flex h-16 shrink-0 items-center px-[var(--rail-pad)] lg:h-[calc(3.5rem+var(--bezel,6px))] lg:pt-[var(--bezel,6px)]">
        {/* data-intro lives on plain wrappers: GSAP animates those, CSS owns press/hover on the controls */}
        <div data-intro className="min-w-0 flex-1">
          <Link to="/" onClick={() => onClose?.()} aria-label={brand} className="dash-brand dash-focus">
            <span className="dash-mark gradient-hero">
              <Heart ref={heartRef} className="fill-current text-primary-foreground" />
            </span>
            <span className="dash-label dash-wordmark font-display">{brand}</span>
          </Link>
        </div>

        {isMobile && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={tx("dashboard.sidebar.close", "Close menu")}
            className="dash-pebble dash-pebble--ghost dash-focus ml-2"
          >
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* navigation */}
      <nav
        aria-label={tx("dashboard.sidebar.navigation", "Main navigation")}
        className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ul ref={listRef} className="relative flex flex-1 flex-col gap-[var(--gap)] px-[var(--rail-pad)] py-2">
          <div
            ref={lanternRef}
            aria-hidden="true"
            data-show={lanternOn && ready}
            className="dash-lantern"
            style={{ height: "var(--item)" }}
          >
            <div className="dash-lantern__ember" />
            <div ref={pebbleRef} className="dash-lantern__pebble" />
            <div className="dash-lantern__notch" />
          </div>

          {menuItems.map((item, index) => {
            const label = tx(item.labelKey);
            const Icon = item.icon;
            const active = index === activeIndex;
            const isAccount = item.href === "/dashboard/settings"; // the avatar lives here, like the reference
            return (
              <li
                key={item.href}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                data-intro
                className={cn("relative z-10", item.href === "/dashboard/settings" && "mt-auto")}
              >
                <Link
                  to={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    hideTip(0);
                    onClose?.();
                  }}
                  className="dash-link dash-focus"
                  {...tipProps(label)}
                >
                  <span className="dash-link__icon">
                    {/* <Icon size={20} strokeWidth={1.5} aria-hidden="true" /> */}
                    {isAccount ? (
                      <Orb seed={seed} src={user?.avatar} size={isMobile ? 30 : 26} />
                    ) : (
                      <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                    )}
                  </span>
                  <span className="dash-label">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* footer */}
      <div className="relative z-10 shrink-0 px-[var(--rail-pad)] pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1">
        {isMobile && (
          /* `dark` scopes your theme tokens, so RoleBadge / ThemeToggle / LanguageSwitcher read correctly on black */
          <div
            data-intro
            className="dark mb-3 rounded-2xl bg-white/[0.045] p-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]"
          >
            <div className="flex items-center gap-3">
              <Orb seed={seed} src={user?.avatar} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{user?.fullName || ""}</p>
                <p className="truncate text-xs text-white/50">{user?.email || ""}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              {user?.role ? <RoleBadge role={user.role} size="sm" /> : <span />}
              <div className="flex items-center gap-1">
                <ThemeToggle />
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        )}

        <div className="dash-hair" aria-hidden="true" />

        <div className="flex flex-col gap-1">
          {!isMobile && (
            <div data-intro>
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-expanded={!collapsed}
                className="dash-link dash-focus"
                {...tipProps(toggleLabel)}
              >
                <span className="dash-link__icon">
                  {collapsed ? (
                    <ChevronsRight size={20} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <ChevronsLeft size={20} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </span>
                <span className="dash-label">{toggleLabel}</span>
              </button>
            </div>
          )}

          <div data-intro>
            <button
              type="button"
              onClick={openLogout}
              className="dash-link dash-link--danger dash-focus"
              {...tipProps(logoutLabel)}
            >
              <span className="dash-link__icon">
                <LogOut size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="dash-label">{logoutLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {collapsed &&
        tip &&
        createPortal(
          <div className="dash-tip" data-open={tipOpen} aria-hidden="true" style={{ left: tip.x, top: tip.y }}>
            {tip.label}
          </div>,
          document.body,
        )}

      <SignOutDialog
        open={showLogoutModal}
        busy={isLoggingOut}
        progressMs={logoutDelay}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </aside>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   Sign-out dialog — your original frosted, theme-aware card, kept as it was.
   Refined, not redesigned:
   · enters on a strong curve (260ms) and leaves faster (140ms); the destructive
     glow blooms just after the card lands
   · buttons press (scale .97) and only transition what actually changes
   · a hairline fills along the bottom while the sign-out beat plays, so the wait
     reads as progress instead of a hang
   · real alertdialog behaviour: labelled, focus moves in (on Cancel), Tab is
     trapped, Esc cancels, focus is returned, and Space still presses buttons
   ════════════════════════════════════════════════════════════════════════════ */

interface DialogProps {
  open: boolean;
  busy: boolean;
  /** length of the sign-out beat in ms — drives the progress hairline */
  progressMs: number;
  onCancel: () => void;
  onConfirm: () => void;
}

function SignOutDialog({ open, busy, progressMs, onCancel, onConfirm }: DialogProps) {
  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!wasOpen.current) return;
    setClosing(true);
    const id = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 160);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <DialogLayer closing={closing} busy={busy} progressMs={progressMs} onCancel={onCancel} onConfirm={onConfirm} />,
    document.body,
  );
}

type LenisLike = { stop?: () => void; start?: () => void };
const SCROLL_KEYS = ["Space", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];
const focusableButtons = (root: HTMLElement | null) =>
  Array.from(root?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);

function DialogLayer({
  closing,
  busy,
  progressMs,
  onCancel,
  onConfirm,
}: {
  closing: boolean;
  busy: boolean;
  progressMs: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const tx = useTx();
  const titleId = useId();
  const descId = useId();
  const cardRef = useRef<HTMLDivElement>(null);

  // focus in (the first button is Cancel, the safe default), and give it back on the way out
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    focusableButtons(cardRef.current)[0]?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  // scroll lock — same mechanism as before (class hooks + Lenis), position restored on close
  useEffect(() => {
    const mainEl = document.querySelector("main");
    const savedMain = mainEl ? mainEl.scrollTop : 0;
    const savedWindow = window.scrollY;
    const w = window as unknown as { lenis?: LenisLike; __lenis?: LenisLike };
    const lenis = w.lenis || w.__lenis;

    document.body.classList.add("modal-scroll-lock");
    document.documentElement.classList.add("modal-scroll-lock");
    lenis?.stop?.();

    const block = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });

    return () => {
      document.body.classList.remove("modal-scroll-lock");
      document.documentElement.classList.remove("modal-scroll-lock");
      if (mainEl) mainEl.scrollTop = savedMain;
      window.scrollTo(0, savedWindow);
      lenis?.start?.();
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
    };
  }, []);

  // keyboard: Escape cancels, Tab stays inside, page-scroll keys are ignored
  // (but never on a button — Space must still press it)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        e.preventDefault();
        onCancel();
        return;
      }
      if (e.key === "Tab") {
        const nodes = focusableButtons(cardRef.current);
        if (!nodes.length) {
          e.preventDefault();
          return;
        }
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement as HTMLButtonElement | null;
        if (!active || !nodes.includes(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (SCROLL_KEYS.includes(e.code) && !(e.target as HTMLElement | null)?.closest?.("button, input, textarea")) {
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="dash-modal-root fixed inset-0 z-[999999] flex select-none items-center justify-center p-4 sm:p-6"
      data-state={closing ? "closing" : "open"}
      style={{ touchAction: "none" }}
    >
      {/* Viewport-filling glassmorphic overlay */}
      <div
        className="dash-modal-scrim fixed inset-0 bg-black/50 backdrop-blur-md"
        onClick={() => !busy && onCancel()}
        aria-hidden="true"
      />

      {/* Modal card, dead-centre in the viewport */}
      <div
        ref={cardRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="dash-modal relative z-10 w-full max-w-[420px] overflow-hidden rounded-3xl border border-border/60 bg-background/80 p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] ring-1 ring-white/20 backdrop-blur-xl backdrop-saturate-150 dark:bg-card/75 dark:ring-white/10 sm:p-7"
      >
        {/* Ambient glow + top highlight */}
        <div
          className="dash-modal-glow pointer-events-none absolute -left-20 -top-20 h-44 w-44 rounded-full bg-destructive/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/35 to-transparent dark:from-white/[0.05]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-0 right-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/20"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-3 text-left">
          <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/15 text-destructive shadow-inner backdrop-blur-md">
            <LogOut className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 id={titleId} className="text-xl font-bold tracking-tight text-foreground">
            {tx("dashboard.sidebar.logoutTitle", "Confirm Sign Out")}
          </h3>
          <p id={descId} className="text-sm leading-relaxed text-muted-foreground">
            {tx(
              "dashboard.sidebar.logoutBody",
              "Are you sure you want to log out of your account? Any unsaved changes in your active session will be saved automatically.",
            )}
          </p>
        </div>

        <div className="relative z-10 mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onCancel}
            className="rounded-xl border-border/60 bg-muted/30 font-medium backdrop-blur-md transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-muted/60 active:scale-[0.97] motion-reduce:active:scale-100"
          >
            {tx("dashboard.sidebar.cancel", "Cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            aria-busy={busy}
            onClick={onConfirm}
            className="min-w-[125px] justify-center overflow-hidden rounded-xl font-semibold shadow-lg transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:shadow-destructive/20 active:scale-[0.97] motion-reduce:active:scale-100"
          >
            <div className="flex items-center justify-center">
              <div
                className={cn(
                  "flex shrink-0 items-center justify-center overflow-hidden transition-[width,margin,opacity] duration-300 ease-out",
                  busy ? "mr-2 w-5 opacity-100" : "mr-0 w-0 opacity-0",
                )}
              >
                <Loader2
                  className="h-4 w-4 animate-spin text-destructive-foreground"
                  style={{ animationDuration: "0.7s" }}
                  aria-hidden="true"
                />
              </div>
              <span>{tx("dashboard.sidebar.logoutConfirm", "Log Out")}</span>
            </div>
          </Button>
        </div>

        {busy && (
          <div
            className="dash-modal-progress bg-destructive"
            style={{ animationDuration: `${progressMs}ms` }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}

export default DashboardSidebar1;