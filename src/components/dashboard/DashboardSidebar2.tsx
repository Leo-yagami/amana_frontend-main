/**
 * DashboardSidebar2 — "Seamless Boundary Precision Rail"
 *
 * Designed according to Emil Kowalski's principles:
 * · Slim 56px icon rail by default, expandable to 208px with text labels
 * · Gliding lantern marks the active route on the compositor (60fps). Its duration follows the
 *   distance travelled, the pebble stretches behind its leading edge, and a stretch that is
 *   interrupted carries on from where it was instead of snapping back
 * · AmanaMark diamond-and-dot emblem in the brand row
 * · Smooth expand/collapse toggle at the footer: one chevron that turns, labels that follow the
 *   rail open one after another
 * · Settings sits in the footer next to the expand/collapse toggle and sign-out
 * · Tooltip flyouts on the slim rail: the first one waits, the next ones ride between rows,
 *   keyboard focus is instant
 * · Full drawer below 768px
 */

import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  ChevronsRight,
  FileText,
  Gift,
  HandHeart,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { sidebarCollapsedStore } from "@/lib/sidebarStore";
import { playSignOut } from "@/lib/authTransition";
import { playFadeTransition } from "@/components/ViewTransition";
import {
  shouldPlayNoveltyOnLogout,
  markLogoutTransitionSeen,
} from "@/lib/noveltyTransitions";
import { EASE, Orb, useMedia, useTx } from "./shell-kit";
import { AmanaMark } from "./AmanaMark";
import { SignOutDialog, pauseForSignOutFeedback } from "./SignOutDialog";
import "./dashboard-seamless.css";
import "./dashboard-seamless.light.css";

/* ── Nav data ─────────────────────────────────────────────────────────────── */

type NavItem = {
  icon: LucideIcon;
  labelKey: string;
  href: string;
  requiredPermission: string | null;
};

const NAV: NavItem[] = [
  { icon: LayoutDashboard, labelKey: "dashboard.sidebar.dashboard",  href: "/dashboard",           requiredPermission: null },
  { icon: UsersRound,      labelKey: "dashboard.sidebar.families",   href: "/dashboard/families",  requiredPermission: "families:read" },
  { icon: HandHeart,       labelKey: "dashboard.sidebar.donors",     href: "/dashboard/donors",    requiredPermission: "donors:read" },
  { icon: Gift,            labelKey: "dashboard.sidebar.donations",  href: "/dashboard/donations", requiredPermission: "donations:read" },
  { icon: Calendar,        labelKey: "dashboard.sidebar.events",     href: "/dashboard/events",    requiredPermission: "events:read" },
  { icon: FileText,        labelKey: "dashboard.sidebar.reports",    href: "/dashboard/reports",   requiredPermission: "reports:view" },
  { icon: Users,           labelKey: "dashboard.sidebar.users",      href: "/dashboard/users",     requiredPermission: "users:manage" },
];

const SETTINGS_HREF = "/dashboard/settings";

/** Desktop starts as the slim rail. Flip to false to start expanded. */
const DEFAULT_COLLAPSED = true;
const PREF_KEY = "amana-sidebar-collapsed";
/** Stored as "1" / "0" (the original format); "true" / "false" are accepted too. */
const readPref = (): boolean | null => {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (raw === "1" || raw === "true") return true;
    if (raw === "0" || raw === "false") return false;
    return null;
  } catch {
    return null;
  }
};
const writePref = (v: boolean) => {
  try {
    localStorage.setItem(PREF_KEY, v ? "1" : "0");
  } catch {
    /* storage unavailable — the preference just won't persist */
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

/* ── Motion constants ─────────────────────────────────────────────────────── */

/** Rail width travel. Keep in sync with --sh2-rail-ms in dashboard-seamless.css. */
const RAIL_MS = 240;
const RAIL_COLLAPSED_W = 56;

/** The lantern's glide follows how far it travels: a hop to the next row stays quick, a long one
 *  gets a little longer to decelerate. Always under 300ms. */
const GLIDE_MIN_MS = 220;
const GLIDE_MAX_MS = 300;
const EASE_OUT_CSS = "cubic-bezier(0.23, 1, 0.32, 1)";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A row's position, read by the label cascade (.dash2-label in the stylesheet). */
const cascade = (i: number) => ({ "--i": i }) as CSSProperties;

type Tip = { label: string; x: number; y: number; glide: boolean };

/* ── Props ────────────────────────────────────────────────────────────────── */

interface DashboardSidebarProps {
  onClose?: () => void;
}

const DashboardSidebar2 = ({ onClose }: DashboardSidebarProps = {}) => {
  const tx       = useTx();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, hasPermission, logout } = useAuth();

  /* ── Responsive & persisted collapse ─────────────────────────────────────── */
  const isMobile = useMedia("(max-width: 767px)");
  const isTight  = useMedia("(min-width: 768px) and (max-width: 1023px)"); // no room to expand
  const [pref, setPref] = useState<boolean | null>(readPref);
  const collapsed = !isMobile && (isTight || (pref ?? DEFAULT_COLLAPSED));

  /* Pages rebuild their table columns from this store, and that render is the heaviest thing the
     toggle sets off. The rail shrinking hands the canvas more room, so that announcement can wait
     until the rail has landed and the render stays off the glide. The rail growing takes room away,
     so that one goes out at once and nothing overflows mid-glide. */
  const announcedRef = useRef<boolean | null>(null);
  useEffect(() => {
    const announce = () => {
      announcedRef.current = collapsed;
      sidebarCollapsedStore.setCollapsed(collapsed);
    };
    const growsCanvas = announcedRef.current === false && collapsed;
    if (!growsCanvas || reducedMotion()) {
      announce();
      return;
    }
    const id = window.setTimeout(announce, RAIL_MS + 40);
    return () => window.clearTimeout(id);
  }, [collapsed]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setPref(next);
    writePref(next);
    hideTip(0);
  };

  /* ── Permissions + active item ────────────────────────────────────────────── */
  const menuItems = useMemo(
    () => NAV.filter((i) => !i.requiredPermission || hasPermission(i.requiredPermission)),
    [hasPermission],
  );
  const activeIndex = useMemo(
    () => menuItems.findIndex((i) => isActivePath(location.pathname, i.href)),
    [menuItems, location.pathname],
  );
  const isSettingsActive = isActivePath(location.pathname, SETTINGS_HREF);
  const settingsLabel    = tx("dashboard.sidebar.settings", "Settings");

  /* ── Refs ─────────────────────────────────────────────────────────────────── */
  const sidebarRef = useRef<HTMLElement>(null);
  const listRef    = useRef<HTMLUListElement>(null);
  const itemRefs   = useRef<(HTMLLIElement | null)[]>([]);
  const lanternRef = useRef<HTMLDivElement>(null);
  const pebbleRef  = useRef<HTMLDivElement>(null);
  const lightRef   = useRef<HTMLDivElement>(null);
  const hasPlaced  = useRef(false);
  const placedRef  = useRef(-1); // item index the lantern points at (-1 = nowhere)
  const prevY      = useRef(0);
  const stretchRef = useRef<Animation | null>(null);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const [lanternOn, setLanternOn] = useState(false);
  const [ready, setReady]         = useState(false);

  /* ── The lantern: glide to the active item ────────────────────────────────────
     The glide is a CSS transition on `transform` (.dash2-lantern in the stylesheet).
     A transform transition runs on the compositor and holds its frame rate however busy React is.
     Transitions also retarget from wherever the lantern is, so rapid clicks never restart from zero.
     Only the duration varies per glide, written as --glide on the lantern itself (nothing inherits it
     but the two decorative children, which never read it). */
  const placeLantern = useCallback((index: number, glide: boolean) => {
    const lantern = lanternRef.current;
    const target  = index >= 0 ? itemRefs.current[index] : null;
    if (!lantern || !target) {
      placedRef.current = -1;
      setLanternOn(false);
      return;
    }

    // measure first, write after: one style flush instead of several
    const y      = target.offsetTop;
    const h      = target.offsetHeight;
    const from   = prevY.current;
    const dist   = Math.abs(y - from);
    // a hidden lantern has nothing to travel from: snap into place, then fade in
    const travels   = glide && placedRef.current >= 0;
    const pebble    = pebbleRef.current;
    const stretches = travels && dist > 4 && !reducedMotion();
    // a stretch that is still running is continued, not restarted: read where it is before replacing it
    const live = stretches && pebble ? getComputedStyle(pebble).transform : "none";
    const ms   = Math.round(Math.min(GLIDE_MAX_MS, GLIDE_MIN_MS + dist * 0.3));

    lantern.dataset.glide   = travels ? "true" : "false";
    lantern.style.setProperty("--glide", `${ms}ms`);
    lantern.style.height    = `${h}px`;
    lantern.style.transform = `translate3d(0, ${y}px, 0)`; // written directly, not via a CSS variable
    placedRef.current = index;
    prevY.current     = y;
    setLanternOn(true);

    if (!stretches || !pebble) return;

    // Stretch along the line of travel, then settle (no bounce). The leading edge is the
    // transform-origin, so the front arrives on time and only the tail trails and catches up.
    // The peak is early because the glide front-loads its speed; WAAPI keeps it off the main thread.
    const peak   = 1 + Math.min(dist / 600, 0.18);
    const squash = 1 - (peak - 1) * 0.45;
    pebble.style.transformOrigin = y > from ? "50% 100%" : "50% 0%";
    stretchRef.current?.cancel();
    stretchRef.current = pebble.animate(
      [
        { transform: live && live !== "none" ? live : "scale(1, 1)", easing: EASE_OUT_CSS },
        { transform: `scale(${squash}, ${peak})`, offset: 0.16, easing: EASE_OUT_CSS },
        { transform: "scale(1, 1)" },
      ],
      { duration: ms + 60 },
    );
  }, []);

  /* Press = intent. With a mouse the lantern leaves on pointer-down, before the click, so a frame
     is already on screen and running on the compositor when the next page starts mounting.
     Touch and keyboard have no head start, so they go on click. Modified clicks (new tab) and
     non-primary buttons don't navigate here, so they don't move it. */
  const isPlainPrimary = (e: ReactMouseEvent) =>
    e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

  const glideTo = (index: number) => {
    if (placedRef.current !== index) placeLantern(index, true);
  };

  const glideOnPointerDown = (index: number, e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !isPlainPrimary(e)) return;
    const link = e.currentTarget;
    glideTo(index);
    // Released somewhere else, or the press turned into a drag (pointercancel, and no pointerup ever
    // comes): no click is coming, so the lantern goes home. Both listeners leave together.
    const settle = (ev: Event) => {
      window.removeEventListener("pointerup", settle);
      window.removeEventListener("pointercancel", settle);
      if (ev.type === "pointercancel" || !link.contains(ev.target as Node)) {
        placeLantern(activeIndexRef.current, true);
      }
    };
    window.addEventListener("pointerup", settle);
    window.addEventListener("pointercancel", settle);
  };

  const glideOnClick = (index: number, e: ReactMouseEvent) => {
    if (isPlainPrimary(e)) glideTo(index);
  };

  // row geometry changed (drawer <-> rail, permissions): re-measure and snap, never travel
  useLayoutEffect(() => {
    if (placedRef.current >= 0) placeLantern(placedRef.current, false);
  }, [isMobile, menuItems, placeLantern]);

  // route change: the press already moved the lantern, so this only fixes what nothing pressed
  // (first paint, back/forward, redirects), and measures nothing when it is already in place
  useLayoutEffect(() => {
    if (placedRef.current !== activeIndex) placeLantern(activeIndex, hasPlaced.current);
    hasPlaced.current = true;
  }, [activeIndex, placeLantern]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    let lastHeight = list.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (list.offsetHeight === lastHeight) return; // width changes (expand/collapse) never move rows
      lastHeight = list.offsetHeight;
      if (placedRef.current >= 0) placeLantern(placedRef.current, false);
    });
    ro.observe(list);
    return () => ro.disconnect();
  }, [placeLantern]);

  // the lantern fades in once the intro sweep has settled
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), reducedMotion() ? 0 : 420);
    return () => window.clearTimeout(id);
  }, []);

  /* ── Intro: one orchestrated sweep on mount ────────────────────────────────── */
  useLayoutEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-intro]", sidebar);
      if (!targets.length) return;
      gsap.from(targets, {
        opacity: 0,
        y: -4,
        duration: 0.45,
        ease: EASE.out,
        stagger: 0.035,
        clearProps: "opacity,transform",
      });
    });
    return () => mm.revert();
  }, []);

  /* ── Pointer light: mouse only, decorative, transform + opacity ───────────── */
  useEffect(() => {
    const rail  = sidebarRef.current;
    const light = lightRef.current;
    if (!rail || !light) return;
    const mm = gsap.matchMedia();
    mm.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.set(light, { y: -90, opacity: 0 });
        const moveY = gsap.quickTo(light, "y", { duration: 0.55, ease: EASE.out });
        const fade  = gsap.quickTo(light, "opacity", { duration: 0.3, ease: EASE.out });

        let top = rail.getBoundingClientRect().top;
        const onEnter = () => { top = rail.getBoundingClientRect().top; fade(1); };
        const onMove  = (e: PointerEvent) => moveY(e.clientY - top - 90);
        const onLeave = () => fade(0);

        rail.addEventListener("pointerenter", onEnter);
        rail.addEventListener("pointermove",  onMove, { passive: true });
        rail.addEventListener("pointerleave", onLeave);

        return () => {
          rail.removeEventListener("pointerenter", onEnter);
          rail.removeEventListener("pointermove",  onMove);
          rail.removeEventListener("pointerleave", onLeave);
          gsap.set(light, { clearProps: "all" });
        };
      },
    );
    return () => mm.revert();
  }, []);

  /* ── Tooltips (slim rail only) ──────────────────────────────────────────────── */
  const [tip, setTip] = useState<Tip | null>(null);
  const [tipOpen, setTipOpen] = useState(false);
  const tipOpenRef = useRef(false);
  const tipTimer = useRef<number | undefined>(undefined);
  const tipHideTimer = useRef<number | undefined>(undefined);

  const showTip = useCallback((el: HTMLElement, label: string, instant: boolean) => {
    const rail = sidebarRef.current;
    if (!rail) return;
    const rect = el.getBoundingClientRect();
    // the slim rail's edge, not the live one: the rail can still be mid-collapse when this runs.
    // Whole pixels, so the text stays crisp on its own layer.
    const x = Math.round(rail.getBoundingClientRect().left + RAIL_COLLAPSED_W + 10);
    const y = Math.round(rect.top + rect.height / 2);
    const warm = tipOpenRef.current;
    window.clearTimeout(tipHideTimer.current);

    if (instant || warm) {
      window.clearTimeout(tipTimer.current);
      // a warm mouse hover rides to the next row; keyboard focus and a cold start snap into place
      setTip({ label, x, y, glide: warm && !instant });
      setTipOpen(true);
      tipOpenRef.current = true;
      return;
    }

    setTip({ label, x, y, glide: false });
    window.clearTimeout(tipTimer.current);
    tipTimer.current = window.setTimeout(() => {
      setTipOpen(true);
      tipOpenRef.current = true;
    }, 180);
  }, []);

  const hideTip = useCallback((grace = 70) => {
    window.clearTimeout(tipTimer.current);
    window.clearTimeout(tipHideTimer.current);
    if (!grace) {
      setTipOpen(false);
      tipOpenRef.current = false;
      return;
    }
    tipHideTimer.current = window.setTimeout(() => {
      setTipOpen(false);
      tipOpenRef.current = false;
    }, grace);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(tipTimer.current);
      window.clearTimeout(tipHideTimer.current);
    },
    [],
  );

  const tipProps = (label: string) => {
    if (!collapsed || isMobile) return {};
    return {
      onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse") showTip(e.currentTarget, label, false);
      },
      onPointerLeave: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse") hideTip();
      },
      onFocus: (e: ReactFocusEvent<HTMLElement>) => {
        if (isKeyboardFocus(e.currentTarget)) showTip(e.currentTarget, label, true);
      },
      onBlur: () => hideTip(0),
    };
  };

  /* ── Sign-out ─────────────────────────────────────────────────────────────── */
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut]       = useState(false);

  const openLogout = () => { hideTip(0); setShowLogoutModal(true); };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await pauseForSignOutFeedback();
      setShowLogoutModal(false);
      await new Promise((resolve) => window.setTimeout(resolve, 140));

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

  /* ── Render ───────────────────────────────────────────────────────────────── */
  // const brand = `${tx("brand.hope", "Hope")}${tx("brand.bridge", "Bridge")}`;
  const brand = `${tx("brand.amana", "Amana")}`;
  const logoutLabel = tx("dashboard.sidebar.logout", "Log out");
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
      className={cn("dash2-rail shrink-0", isMobile ? "w-[min(86vw,20rem)]" : collapsed ? "w-[56px]" : "w-[208px]")}
    >
      {/* Specular touch-light follows the pointer */}
      <div className="dash2-rail__surface" aria-hidden="true">
        <div ref={lightRef} className="dash2-touchlight" />
      </div>

      {/* ── Brand ─────────────────────────────────────────────────────────── */}
      <div className="dash2-brand-row">
        <div data-intro className="flex min-w-0 flex-1 items-center px-[var(--rail-pad)]">
          <Link
            to="/"
            draggable={false}
            onClick={() => { hideTip(0); onClose?.(); }}
            aria-label={brand}
            className="dash2-brand dash2-focus"
            {...(!isMobile ? tipProps(brand) : {})}
          >
            <span className="dash2-mark">
              <AmanaMark />
            </span>
            <span className="dash2-label dash2-wordmark font-display ml-2.5">{brand}</span>
          </Link>
        </div>

        {isMobile && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={tx("dashboard.sidebar.close", "Close menu")}
            className="dash2-pebble dash2-pebble--ghost dash2-focus ml-2"
          >
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* ── Navigation ────────────────────────────────────────────────────── */}
      <nav
        aria-label={tx("dashboard.sidebar.navigation", "Main navigation")}
        className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ul
          ref={listRef}
          className="relative flex flex-1 flex-col gap-[var(--gap)] px-[var(--rail-pad)] py-2"
        >
          {/* Active lantern */}
          <div
            ref={lanternRef}
            aria-hidden="true"
            data-show={lanternOn && ready && !isSettingsActive}
            className="dash2-lantern"
            style={{ height: "var(--item)" }}
          >
            <div className="dash2-lantern__ember" />
            <div ref={pebbleRef} className="dash2-lantern__pebble" />
          </div>

          {menuItems.map((item, index) => {
            const label  = tx(item.labelKey);
            const Icon   = item.icon;
            const active = index === activeIndex;
            return (
              <li
                key={item.href}
                ref={(el) => { itemRefs.current[index] = el; }}
                data-intro
                className="relative z-10"
              >
                <Link
                  to={item.href}
                  draggable={false}
                  aria-current={active ? "page" : undefined}
                  onPointerDown={(e) => glideOnPointerDown(index, e)}
                  onClick={(e) => { hideTip(0); onClose?.(); glideOnClick(index, e); }}
                  className="dash2-link dash2-focus"
                  style={cascade(index + 1)}
                  {...tipProps(label)}
                >
                  <span className="dash2-link__icon">
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="dash2-label">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      {!isMobile ? (
        /* Desktop rail: expand/collapse toggle, settings, sign-out */
        <div className="relative z-10 shrink-0 px-[var(--rail-pad)] pb-3 pt-1">
          <div className="dash2-hair" aria-hidden="true" />
          <div data-intro className="flex flex-col gap-1">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-expanded={!collapsed}
              className="dash2-link dash2-focus"
              style={cascade(menuItems.length + 1)}
              {...tipProps(toggleLabel)}
            >
              <span className="dash2-link__icon">
                {/* one chevron that turns (see .dash2-chevron), instead of two that swap */}
                <ChevronsRight className="dash2-chevron" size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="dash2-label">{toggleLabel}</span>
            </button>

            <Link
              to={SETTINGS_HREF}
              draggable={false}
              onClick={() => hideTip(0)}
              aria-current={isSettingsActive ? "page" : undefined}
              className="dash2-link dash2-link--pebble dash2-focus"
              style={cascade(menuItems.length + 2)}
              {...tipProps(settingsLabel)}
            >
              <span className="dash2-link__icon">
                <Settings size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="dash2-label">{settingsLabel}</span>
            </Link>

            <button
              type="button"
              onClick={openLogout}
              aria-label={logoutLabel}
              className="dash2-link dash2-link--danger dash2-focus"
              style={cascade(menuItems.length + 3)}
              {...tipProps(logoutLabel)}
            >
              <span className="dash2-link__icon">
                <LogOut size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="dash2-label">{logoutLabel}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Drawer footer (mobile) */
        <div className="relative z-10 shrink-0 px-[var(--rail-pad)] pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
          {/* <div
            data-intro
            className="dark mb-3 rounded-2xl bg-white/[0.045] p-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]"
          > */}
          <div data-intro className="dash2-drawer-card mb-3 rounded-2xl p-3">
            <div className="flex items-center gap-3">
              <Orb seed={seed} src={user?.avatar} size={40} />
              <div className="min-w-0 flex-1">
                {/* <p className="truncate text-sm font-semibold text-white">{user?.fullName || ""}</p>
                <p className="truncate text-xs text-white/50">{user?.email || ""}</p> */}
                <p className="dash2-drawer-name truncate text-sm font-semibold">{user?.fullName || ""}</p>
                <p className="dash2-drawer-email truncate text-xs">{user?.email || ""}</p>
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

          <div className="flex flex-col gap-1">
            <Link
              to={SETTINGS_HREF}
              draggable={false}
              onClick={() => onClose?.()}
              aria-current={isSettingsActive ? "page" : undefined}
              className="dash2-link dash2-link--pebble dash2-focus"
            >
              <span className="dash2-link__icon">
                <Settings size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="dash2-label">{settingsLabel}</span>
            </Link>

            <button
              type="button"
              onClick={openLogout}
              className="dash2-link dash2-link--danger dash2-focus"
            >
              <span className="dash2-link__icon">
                <LogOut size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="dash2-label">{logoutLabel}</span>
            </button>
          </div>
        </div>
      )}

      {/* Tooltip portal. The outer box only travels (transform); the bubble inside does the
          appear/disappear, so a warm tooltip glides between rows without re-animating. */}
      {collapsed &&
        tip &&
        createPortal(
          <div
            className="dash2-tip"
            data-open={tipOpen}
            data-glide={tip.glide}
            aria-hidden="true"
            style={{ transform: `translate3d(${tip.x}px, ${tip.y}px, 0)` }}
          >
            <div className="dash2-tip__bubble">{tip.label}</div>
          </div>,
          document.body,
        )}

      <SignOutDialog
        open={showLogoutModal}
        busy={isLoggingOut}
        title={tx("dashboard.sidebar.logoutTitle", "Confirm Sign Out")}
        description={tx(
          "dashboard.sidebar.logoutBody",
          "Are you sure you want to log out of your account? Any unsaved changes in your active session will be saved automatically.",
        )}
        cancelLabel={tx("dashboard.sidebar.cancel", "Cancel")}
        confirmLabel={tx("dashboard.sidebar.logoutConfirm", "Log Out")}
        onCancel={() => !isLoggingOut && setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </aside>
  );
};

export default DashboardSidebar2;