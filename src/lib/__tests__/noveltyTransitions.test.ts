import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import {
  hasSeenPaymentTransition,
  markPaymentTransitionSeen,
  hasSeenDashboardTransition,
  markDashboardTransitionSeen,
  hasSeenLogoutTransition,
  markLogoutTransitionSeen,
  hasLoggedInBefore,
  markLoggedIn,
  isOpenedWhileAuthenticated,
  setOpenedWhileAuthenticatedForTest,
  shouldPlayNoveltyOnLogin,
  shouldPlayNoveltyOnNav,
  shouldPlayNoveltyOnLogout,
  resetNoveltyTransitions,
} from "../noveltyTransitions";

describe("Novelty Transitions Logic & Flow (TDD)", () => {
  beforeEach(() => {
    resetNoveltyTransitions();
    setOpenedWhileAuthenticatedForTest(false);
  });

  describe("1. Guest Tab Lifecycle (Opened while NOT authenticated)", () => {
    it("starts fresh with no transitions seen and not logged in before", () => {
      expect(isOpenedWhileAuthenticated()).toBe(false);
      expect(hasSeenPaymentTransition()).toBe(false);
      expect(hasSeenDashboardTransition()).toBe(false);
      expect(hasSeenLogoutTransition()).toBe(false);
      expect(hasLoggedInBefore()).toBe(false);

      expect(shouldPlayNoveltyOnLogin("payment")).toBe(true);
      expect(shouldPlayNoveltyOnLogin("dashboard")).toBe(true);
      expect(shouldPlayNoveltyOnNav("payment")).toBe(true);
      expect(shouldPlayNoveltyOnNav("dashboard")).toBe(true);
      expect(shouldPlayNoveltyOnLogout()).toBe(true);
    });

    it("handles the user workflow sequence faithfully: payment -> dashboard -> logout -> subsequent logins crossfade", () => {
      // Step 1: User first signs in targeting payment -> payment transition plays
      expect(shouldPlayNoveltyOnLogin("payment")).toBe(true);
      markPaymentTransitionSeen();
      markLoggedIn();

      expect(hasSeenPaymentTransition()).toBe(true);
      expect(hasLoggedInBefore()).toBe(true);

      // Step 2: User goes back and goes to dashboard -> dashboard transition plays
      expect(shouldPlayNoveltyOnNav("dashboard")).toBe(true);
      markDashboardTransitionSeen();
      expect(hasSeenDashboardTransition()).toBe(true);

      // Step 3: User logs out -> plays novel sign-out veil transition
      expect(shouldPlayNoveltyOnLogout()).toBe(true);
      markLogoutTransitionSeen();
      expect(hasSeenLogoutTransition()).toBe(true);

      // Step 4: Now user logs in again within the same tab
      // On returning login, neither transition should play; simple fade in instead!
      expect(shouldPlayNoveltyOnLogin("payment")).toBe(false);
      expect(shouldPlayNoveltyOnLogin("dashboard")).toBe(false);

      // Subsequent navigations from landing page also use smooth fade
      expect(shouldPlayNoveltyOnNav("payment")).toBe(false);
      expect(shouldPlayNoveltyOnNav("dashboard")).toBe(false);

      // Subsequent logout also uses smooth fade
      expect(shouldPlayNoveltyOnLogout()).toBe(false);
    });

    it("resets cleanly when resetNoveltyTransitions is called", () => {
      markPaymentTransitionSeen();
      markDashboardTransitionSeen();
      markLogoutTransitionSeen();
      markLoggedIn();

      resetNoveltyTransitions();
      expect(hasSeenPaymentTransition()).toBe(false);
      expect(hasSeenDashboardTransition()).toBe(false);
      expect(hasSeenLogoutTransition()).toBe(false);
      expect(hasLoggedInBefore()).toBe(false);
    });
  });

  describe("2. Tab Opened While ALREADY Authenticated (Cross-tab Isolation)", () => {
    it("bypasses novelty transitions immediately if tab was opened while authenticated", () => {
      // Simulate a tab opened when token was already stored in localStorage
      setOpenedWhileAuthenticatedForTest(true);
      expect(isOpenedWhileAuthenticated()).toBe(true);

      // Even if novelty flags in this tab's sessionStorage are unset,
      // navigation, login, and logout must NOT show heavy ceremonial transitions:
      expect(shouldPlayNoveltyOnNav("payment")).toBe(false);
      expect(shouldPlayNoveltyOnNav("dashboard")).toBe(false);
      expect(shouldPlayNoveltyOnLogin("payment")).toBe(false);
      expect(shouldPlayNoveltyOnLogin("dashboard")).toBe(false);
      expect(shouldPlayNoveltyOnLogout()).toBe(false);
    });

    it("allows a new tab opened after logout to see novelty transitions again", () => {
      // Tab 1: opened while authenticated -> fast crossfade
      setOpenedWhileAuthenticatedForTest(true);
      expect(shouldPlayNoveltyOnNav("dashboard")).toBe(false);

      // User logs out in Tab 1, and now opens Tab 2 while NOT authenticated:
      resetNoveltyTransitions();
      setOpenedWhileAuthenticatedForTest(false);

      // Tab 2 starts fresh as a guest session:
      expect(isOpenedWhileAuthenticated()).toBe(false);
      expect(shouldPlayNoveltyOnLogin("payment")).toBe(true);
      expect(shouldPlayNoveltyOnLogin("dashboard")).toBe(true);
      expect(shouldPlayNoveltyOnNav("payment")).toBe(true);
      expect(shouldPlayNoveltyOnNav("dashboard")).toBe(true);
      expect(shouldPlayNoveltyOnLogout()).toBe(true);
    });
  });

  describe("3. Integration & Wiring Verification", () => {
    const loginPath = path.resolve(__dirname, "../../pages/Login.tsx");
    const loginContent = fs.readFileSync(loginPath, "utf8");

    const signupPath = path.resolve(__dirname, "../../pages/Signup.tsx");
    const signupContent = fs.readFileSync(signupPath, "utf8");

    const authCallbackPath = path.resolve(__dirname, "../../pages/AuthCallback.tsx");
    const authCallbackContent = fs.readFileSync(authCallbackPath, "utf8");

    const viewTransitionPath = path.resolve(__dirname, "../../components/ViewTransition.tsx");
    const viewTransitionContent = fs.readFileSync(viewTransitionPath, "utf8");

    const sidebarPath = path.resolve(__dirname, "../../components/dashboard/DashboardSidebar1.tsx");
    const sidebarContent = fs.readFileSync(sidebarPath, "utf8");

    const settingsPath = path.resolve(__dirname, "../../pages/dashboard/Settings1.tsx");
    const settingsContent = fs.readFileSync(settingsPath, "utf8");

    it("Login.tsx routes to playFadeTransition on returning logins", () => {
      expect(loginContent).toContain("shouldPlayNoveltyOnLogin");
      expect(loginContent).toContain("playFadeTransition");
    });

    it("Signup.tsx routes to playFadeTransition on returning logins", () => {
      expect(signupContent).toContain("shouldPlayNoveltyOnLogin");
      expect(signupContent).toContain("playFadeTransition");
    });

    it("AuthCallback.tsx routes to playFadeTransition on returning logins", () => {
      expect(authCallbackContent).toContain("shouldPlayNoveltyOnLogin");
      expect(authCallbackContent).toContain("playFadeTransition");
    });

    it("ViewTransition.tsx checks novelty before triggering heavy plate press or auth transition", () => {
      expect(viewTransitionContent).toContain("shouldPlayNoveltyOnNav");
    });

    it("DashboardSidebar1.tsx gates logout with shouldPlayNoveltyOnLogout", () => {
      expect(sidebarContent).toContain("shouldPlayNoveltyOnLogout");
      expect(sidebarContent).toContain("playFadeTransition");
    });

    it("Settings1.tsx gates logout with shouldPlayNoveltyOnLogout", () => {
      expect(settingsContent).toContain("shouldPlayNoveltyOnLogout");
      expect(settingsContent).toContain("playFadeTransition");
    });
  });
});
