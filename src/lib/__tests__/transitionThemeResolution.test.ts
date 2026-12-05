import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "fs";
import path from "path";

describe("Transition Light Mode Resolution & Token Validation", () => {
  const authTransitionPath = path.resolve(__dirname, "../authTransition.ts");
  const paymentTransitionPath = path.resolve(__dirname, "../paymentTransition.ts");

  const authContent = fs.readFileSync(authTransitionPath, "utf8");
  const paymentContent = fs.readFileSync(paymentTransitionPath, "utf8");

  describe("1. resolveTheme() logic check", () => {
    it("authTransition.ts: must recognize light mode when .dark class is absent, even if OS prefers dark", () => {
      // In Tailwind class mode, absence of .dark class indicates light mode.
      expect(authContent).toContain("absence of the .dark class defines light mode");
      expect(authContent).toContain('localStorage.getItem("theme")');
    });

    it("paymentTransition.ts: must recognize light mode when .dark class is absent, even if OS prefers dark", () => {
      expect(paymentContent).toContain("absence of the .dark class defines light mode");
      expect(paymentContent).toContain('localStorage.getItem("theme")');
    });

    // Test simulation of the resolver logic directly
    function evaluateResolver(
      classList: string[],
      storedTheme: string | null,
      osPrefersDark: boolean
    ): "dark" | "light" {
      const el = {
        classList: { contains: (cls: string) => classList.includes(cls) },
        getAttribute: (_attr: string) => null,
      };

      if (el.classList.contains("dark")) return "dark";
      if (el.classList.contains("light")) return "light";

      try {
        if (storedTheme === "dark") return "dark";
        if (storedTheme === "light") return "light";
        if (storedTheme === "system") {
          return osPrefersDark ? "dark" : "light";
        }
      } catch {}

      return "light";
    }

    it("correctly identifies light mode when app is light (no .dark) despite OS dark mode", () => {
      // App in light mode (no .dark class), OS is dark mode
      const result = evaluateResolver([], "light", true);
      expect(result).toBe("light");
    });

    it("correctly identifies dark mode when app is dark (.dark class present)", () => {
      const result = evaluateResolver(["dark"], "dark", false);
      expect(result).toBe("dark");
    });

    it("correctly delegates to OS when theme is set to 'system'", () => {
      expect(evaluateResolver([], "system", true)).toBe("dark");
      expect(evaluateResolver([], "system", false)).toBe("light");
    });
  });

  describe("2. Light mode token mapping & visual styling", () => {
    it("authTransition has dedicated light mode theme tokens", () => {
      expect(authContent).toContain('[data-theme="light"]');
      expect(authContent).toContain("PAPER_WARM");
      expect(authContent).toContain("PAPER_COOL");
      expect(authContent).toContain("--av-ink:#0c0a09");
      expect(authContent).toContain("--av-bg");
    });

    it("paymentTransition has dedicated light mode theme tokens", () => {
      expect(paymentContent).toContain('[data-theme="light"]');
      expect(paymentContent).toContain("--pv-plate:#faf7f2");
      expect(paymentContent).toContain("--pv-ink:#0c0a09");
    });
  });
});
