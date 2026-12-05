import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Logout / SignOutDialog (/emil-design-eng + A11y + DRY)", () => {
  const dialogCode = fs.readFileSync(
    path.resolve(__dirname, "../SignOutDialog.tsx"),
    "utf-8",
  );
  const seamlessCss = fs.readFileSync(
    path.resolve(__dirname, "../dashboard-seamless.css"),
    "utf-8",
  );
  const sidebarCode = fs.readFileSync(
    path.resolve(__dirname, "../DashboardSidebar2.tsx"),
    "utf-8",
  );
  const settingsCode = fs.readFileSync(
    path.resolve(__dirname, "../../../pages/dashboard/Settings1.tsx"),
    "utf-8",
  );

  it("extracts a shared accessible SignOutDialog with alertdialog ARIA, Escape/Tab focus trap, and native non-passive scroll lock", () => {
    expect(dialogCode).toContain('role="alertdialog"');
    expect(dialogCode).toContain('aria-modal="true"');
    expect(dialogCode).toContain("aria-labelledby={titleId}");
    expect(dialogCode).toContain("aria-describedby={descId}");
    expect(dialogCode).toContain('if (e.key === "Escape")');
    expect(dialogCode).toContain('if (e.key === "Tab")');
    expect(dialogCode).toContain('{ passive: false }');
    expect(dialogCode).not.toContain("onWheel=");
    expect(dialogCode).not.toContain("onTouchMove=");
  });

  it("removes transition-all, variant='outline' green flash, layout-reflow width animation, and slow 2.5s spinner", () => {
    expect(dialogCode).not.toContain("transition-all");
    expect(dialogCode).not.toContain('variant="outline"');
    expect(dialogCode).not.toContain("2500");
    expect(dialogCode).not.toContain('"2.5s"');
    expect(dialogCode).toContain('variant="plain"');
    expect(dialogCode).toContain("form-btn-cancel");
    expect(dialogCode).toContain("form-btn-destructive");
    expect(dialogCode).toContain("dash2-btn-label");
    expect(dialogCode).toContain("dash2-btn-spin");
    expect(dialogCode).toContain('animationDuration: "0.65s"');
    expect(dialogCode).toContain("touch-manipulation select-none");
    // Tailwind v3 default opacity scale lacks /92 and /12 — guard against dropped backdrop/card utilities
    expect(dialogCode).not.toMatch(/\/(?:92|12)(?=[\s"'])/);
    expect(dialogCode).toContain("bg-card/95");
  });

  it("enforces asymmetric GPU enter/exit modal physics, centered origin, RTL busy slide, and reduced-motion fallbacks in dashboard-seamless.css", () => {
    expect(seamlessCss).toMatch(/\.dash2-modal\s*\{[\s\S]*?transform-origin:\s*center;/);
    expect(seamlessCss).toMatch(/\.dash2-modal\s*\{[\s\S]*?animation:\s*dash2-pop-in 260ms var\(--sh2-ease-drawer\)/);
    expect(seamlessCss).toMatch(/\.dash2-modal-glow\s*\{[\s\S]*?animation:\s*dash2-fade-in 260ms var\(--sh2-ease-out\)/);
    expect(seamlessCss).toMatch(/\.dash2-modal-root\[data-state="closing"\] \.dash2-modal\s*\{[\s\S]*?animation:\s*dash2-pop-out 140ms var\(--sh2-ease-out\)/);
    expect(seamlessCss).toMatch(/\.dash2-modal-root\[data-state="closing"\] \.dash2-modal-glow\s*\{[\s\S]*?animation:\s*dash2-fade-out 140ms var\(--sh2-ease-out\)/);
    expect(seamlessCss).toContain("scale(0.96)");
    expect(seamlessCss).not.toContain("scale(0)");
    expect(seamlessCss).toContain('[dir="rtl"] .dash2-btn-spin');
    expect(seamlessCss).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.dash2-modal-root\[data-state="closing"\] \.dash2-modal-glow/);
  });

  it("wires shared SignOutDialog into both DashboardSidebar2.tsx and Settings1.tsx with no duplicate inline modal or 2.5s lock", () => {
    for (const code of [sidebarCode, settingsCode]) {
      expect(code).toContain("<SignOutDialog");
      expect(code).toContain("pauseForSignOutFeedback()");
      expect(code).toContain("shouldPlayNoveltyOnLogout");
      expect(code).toContain("playFadeTransition");
      expect(code).not.toContain("spinnerDelay");
      expect(code).not.toContain("animationDuration");
    }
  });
});
