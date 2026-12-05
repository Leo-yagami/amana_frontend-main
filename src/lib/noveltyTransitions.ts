/**
 * ══════════════════════════════════════════════════════════════════════════
 * noveltyTransitions.ts — Emil Kowalski Animation Polish & Novelty Gates
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Preserves the novelty and delight of high-production transitions:
 * 1. The custom Payment transition (plate press) plays on first discovery.
 * 2. The Dashboard transition (arock veil / curtain) plays on first discovery.
 * 3. Logout transition plays on sign out.
 * 4. Once experienced (or on subsequent logins within the same tab),
 *    the heavy cinematic sequences yield to a swift, high-performance
 *    fade transition (~220-280ms) so returning users are never slowed down.
 * 5. Tab Isolation & Auth Lifecycle:
 *    - Flags are tab-isolated in sessionStorage so an unauthenticated tab starts fresh.
 *    - If a tab is opened while ALREADY authenticated (token exists in localStorage
 *      at tab load), novelty transitions are bypassed in favor of clean fast crossfades.
 *    - If a user logs out and opens a fresh tab while unauthenticated, transitions
 *      will show again upon sign in.
 */

const NOVELTY_PAYMENT_KEY = "amana_seen_payment_transition";
const NOVELTY_DASHBOARD_KEY = "amana_seen_dashboard_transition";
const NOVELTY_LOGOUT_KEY = "amana_seen_logout_transition";
const HAS_LOGGED_IN_KEY = "amana_has_logged_in_before";

// In-memory fallback if sessionStorage is unavailable (SSR, private browsing, Node test runner)
const memoryStorage = new Map<string, string>();

const safeGetItem = (key: string): string | null => {
  try {
    if (typeof sessionStorage !== "undefined") {
      return sessionStorage.getItem(key);
    }
  } catch {}
  return memoryStorage.get(key) ?? null;
};

const safeSetItem = (key: string, value: string): void => {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(key, value);
    }
  } catch {}
  memoryStorage.set(key, value);
};

const safeRemoveItem = (key: string): void => {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(key);
    }
  } catch {}
  memoryStorage.delete(key);
};

/**
 * Capture whether this tab was opened while the user was already authenticated.
 * Evaluated once on tab initialization.
 */
const initialOpenedWhileAuthenticated = (() => {
  try {
    if (typeof localStorage !== "undefined") {
      return Boolean(localStorage.getItem("token"));
    }
  } catch {}
  return false;
})();

let testOverrideOpenedWhileAuthenticated: boolean | null = null;

export const setOpenedWhileAuthenticatedForTest = (value: boolean | null): void => {
  testOverrideOpenedWhileAuthenticated = value;
};

export const isOpenedWhileAuthenticated = (): boolean => {
  if (testOverrideOpenedWhileAuthenticated !== null) {
    return testOverrideOpenedWhileAuthenticated;
  }
  return initialOpenedWhileAuthenticated;
};

export const hasSeenPaymentTransition = (): boolean => {
  return safeGetItem(NOVELTY_PAYMENT_KEY) === "true";
};

export const markPaymentTransitionSeen = (): void => {
  safeSetItem(NOVELTY_PAYMENT_KEY, "true");
};

export const hasSeenDashboardTransition = (): boolean => {
  return safeGetItem(NOVELTY_DASHBOARD_KEY) === "true";
};

export const markDashboardTransitionSeen = (): void => {
  safeSetItem(NOVELTY_DASHBOARD_KEY, "true");
};

export const hasLoggedInBefore = (): boolean => {
  return safeGetItem(HAS_LOGGED_IN_KEY) === "true";
};

export const markLoggedIn = (): void => {
  safeSetItem(HAS_LOGGED_IN_KEY, "true");
};

export const hasSeenLogoutTransition = (): boolean => {
  return safeGetItem(NOVELTY_LOGOUT_KEY) === "true";
};

export const markLogoutTransitionSeen = (): void => {
  safeSetItem(NOVELTY_LOGOUT_KEY, "true");
};

export const shouldPlayNoveltyOnLogout = (): boolean => {
  if (isOpenedWhileAuthenticated()) {
    return false;
  }
  return !hasSeenLogoutTransition();
};

/**
 * Checks if a novelty transition should play during the login/auth flow.
 * Once a user has logged in before in this tab (or tab was opened authenticated),
 * returning logins always use the fast fade transition.
 */
export const shouldPlayNoveltyOnLogin = (targetType: "payment" | "dashboard"): boolean => {
  if (isOpenedWhileAuthenticated()) {
    return false;
  }

  if (hasLoggedInBefore()) {
    return false;
  }

  if (targetType === "payment") {
    return !hasSeenPaymentTransition();
  }

  return !hasSeenDashboardTransition();
};

/**
 * Checks if a novelty transition should play when navigating while already authenticated
 * (e.g. going back to the landing page and clicking dashboard or donate).
 */
export const shouldPlayNoveltyOnNav = (targetType: "payment" | "dashboard"): boolean => {
  if (isOpenedWhileAuthenticated()) {
    return false;
  }

  if (targetType === "payment") {
    return !hasSeenPaymentTransition();
  }

  return !hasSeenDashboardTransition();
};

/**
 * Helper to reset novelty states (useful for testing & development).
 */
export const resetNoveltyTransitions = (): void => {
  safeRemoveItem(NOVELTY_PAYMENT_KEY);
  safeRemoveItem(NOVELTY_DASHBOARD_KEY);
  safeRemoveItem(NOVELTY_LOGOUT_KEY);
  safeRemoveItem(HAS_LOGGED_IN_KEY);
  memoryStorage.clear();
  testOverrideOpenedWhileAuthenticated = null;
};
