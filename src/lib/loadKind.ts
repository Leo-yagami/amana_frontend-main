// Captured ONCE, on first import. Must be the first import in main.tsx so it evaluates
// before the preloader (or anything else) writes its sessionStorage flags.
export type LoadKind = "cold" | "return" | "reload";

function detect(): LoadKind {
  try {
    if (import.meta.env.DEV && new URLSearchParams(window.location.search).has("cold")) return "cold"; // dev: ?cold forces the cinematic tier
    const navType = (
      performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
    )?.type;
    if (navType === "reload" || navType === "back_forward") return "reload";
    const seen =
      sessionStorage.getItem("amana_hero_stats_seen") === "1" ||
      sessionStorage.getItem("amana-preloader-v5-shown") === "1";
    return seen ? "return" : "cold";
  } catch {
    return "cold";
  }
}

export const LOAD_KIND: LoadKind = detect();