import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("UserManagement.tsx (/emil-design-eng)", () => {
  const code = fs.readFileSync(
    path.resolve(__dirname, "../UserManagement.tsx"),
    "utf-8"
  );

  it("removes transition-all and button variant='outline' flash across toolbar, table, mobile cards, and dialog", () => {
    expect(code).not.toContain("transition-all");
    expect(code).not.toMatch(/<Button[^>]*variant="outline"/);
    expect(code).not.toContain("py-0.2");

    expect(code).toContain("form-btn-cancel");
    expect(code).toContain("form-btn-secondary");
    expect(code).toContain("form-btn-destructive");
    expect(code).toContain("form-btn-destructive-ghost");
    expect(code).toContain("form-btn-ghost");
    expect(code).toContain("event-tab-pill");
  });

  it("uses <= 300ms GSAP entrance on top layout sections without hiding async rows", () => {
    expect(code).toContain("hasAnimatedRef");
    expect(code).toContain("gsap.matchMedia()");
    expect(code).toContain("duration: 0.24");
    expect(code).toContain('ease: "power3.out"');
    expect(code).toContain('clearProps: "opacity,transform"');
    expect(code).not.toContain("ScrollTrigger");
  });

  it("uses origin-aware Select/Popover surfaces, Lenis scroll guards, fine-pointer hovers, tabular-nums, and safe-area padding", () => {
    expect(code).toContain("origin-[var(--radix-select-content-transform-origin)]");
    expect(code).toContain("origin-[var(--radix-popover-content-transform-origin)]");
    expect(code).toContain("data-lenis-prevent");
    expect(code).toContain("[@media(hover:hover)_and_(pointer:fine)]");
    expect(code).toContain("tabular-nums");
    expect(code).toContain("env(safe-area-inset-bottom)");
    expect(code).toContain('style={{ transformOrigin: "center" }}');
  });

  it("uses concentric h-auto p-1 TabsList sizing so active tab sits cleanly without vertical gap clipping", () => {
    expect(code).toMatch(/<TabsList\s+className="h-auto[\s\S]*?p-1 rounded-2xl/);
    expect(code).not.toMatch(/<TabsList[^>]*p-1\.5/);
  });

  it("requires confirmation dialogs for disabling and soft-deleting users and renders pending/leaving/settling transitions", () => {
    expect(code).toContain("setDisableTargetUser");
    expect(code).toContain("Disable User Account");
    expect(code).toContain("setSoftDeleteTargetUser");
    expect(code).toContain("Soft-Delete User");
    expect(code).toContain("recordTransitions");
    expect(code).toContain("renderTransitionPill");
    expect(code).toContain("getRowTransitionClasses");
    expect(code).toContain("um-badge-settle");
  });
});
