/**
 * shell-kit — small pieces shared by DashboardSidebar1 and DashboardHeader1.
 * Keep this file next to them (same folder) together with dashboard-shell.css.
 */
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { cn } from "@/lib/utils";

/* ── Motion tokens ────────────────────────────────────────────────────────────
   Same two curves the CSS uses (--shell-ease-out / --shell-ease-drawer), registered
   once for GSAP so JS and CSS motion feel like one system.                      */
gsap.registerPlugin(CustomEase);
CustomEase.create("shellOut", "0.23, 1, 0.32, 1"); // strong ease-out: entrances, feedback
CustomEase.create("shellDrawer", "0.32, 0.72, 0, 1"); // iOS-style: things that travel
export const EASE = { out: "shellOut", drawer: "shellDrawer" } as const;

/* ── i18n with a fallback string ──────────────────────────────────────────────
   Works whether or not your resources are strictly typed. New keys render their
   English fallback until you add them to your locale files.                      */
export function useTx() {
  const { t } = useTranslation();
  const raw = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return useCallback(
    (key: string, fallback?: string) => raw(key, fallback ? { defaultValue: fallback } : undefined),
    [raw],
  );
}

/* ── matchMedia as state (initialised synchronously, so no first-paint flash) ── */
export function useMedia(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setMatches(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [query]);
  return matches;
}

/* ── Orb ──────────────────────────────────────────────────────────────────────
   Real photo when the user has one; otherwise a unique gradient orb derived from
   their email/name. No initials, no stock silhouettes — it never pretends to be
   a photograph.                                                                  */
function hash(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hues(seed: string) {
  const h = hash(seed || "amana");
  const a = h % 360;
  const b = (a + 70 + ((h >> 8) % 70)) % 360;
  const c = (b + 110 + ((h >> 16) % 60)) % 360;
  return { a, b, c, spin: h % 360 };
}

export function Orb({
  seed,
  src,
  size = 36,
  className,
}: {
  seed: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);

  const photo = !!src && !broken;
  const { a, b, c, spin } = hues(seed);

  return (
    <span
      aria-hidden="true"
      data-photo={photo}
      className={cn("dash-orb", className)}
      style={{
        width: size,
        height: size,
        background: photo
          ? undefined
          : `radial-gradient(120% 120% at 28% 22%, hsl(${a} 100% 84%) 0%, transparent 46%), radial-gradient(90% 90% at 78% 74%, hsl(${c} 95% 58%) 0%, transparent 62%), conic-gradient(from ${spin}deg at 50% 50%, hsl(${a} 92% 60%), hsl(${b} 92% 56%), hsl(${c} 92% 62%), hsl(${a} 92% 60%))`,
        boxShadow: `0 8px 22px -8px hsl(${b} 90% 55% / 0.65)`,
      }}
    >
      {photo && (
        <img
          src={src!}
          alt=""
          draggable={false}
          onError={() => setBroken(true)}
          className="h-full w-full object-cover"
        />
      )}
    </span>
  );
}