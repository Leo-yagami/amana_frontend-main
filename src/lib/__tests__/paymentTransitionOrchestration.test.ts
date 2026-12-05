import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("paymentTransition.ts — SVG Draw Smoothness & Work Orchestration (TDD)", () => {
  const paymentTransitionPath = path.resolve(__dirname, "../paymentTransition.ts");
  const content = fs.readFileSync(paymentTransitionPath, "utf8");

  describe("1. Main-Thread Choreography & Contention Elimination", () => {
    it("ensures work() is executed AFTER the visual drawing beat (marked) completes", () => {
      // Searching for playToPayment implementation body
      const playToPaymentMatch = content.match(/export async function playToPayment[\s\S]*?\n\}/);
      expect(playToPaymentMatch).not.toBeNull();
      const fnBody = playToPaymentMatch![0];

      // Must await marked before running work() or completing work()
      // so React unmounting/mounting never starves SVG stroke-dashoffset of CPU frames
      const awaitCoveredIdx = fnBody.indexOf("await covered;");
      const awaitMarkedIdx = fnBody.indexOf("await marked;");
      const runWorkIdx = fnBody.indexOf("runWork()");

      expect(awaitCoveredIdx).toBeGreaterThan(-1);
      expect(awaitMarkedIdx).toBeGreaterThan(-1);
      expect(runWorkIdx).toBeGreaterThan(-1);

      // runWork must NOT precede await marked
      expect(runWorkIdx).toBeGreaterThan(awaitMarkedIdx);
    });
  });

  describe("2. SVG Shapes & Bracket Corner Initial Offset (Zero Flash)", () => {
    it("explicitly sets initial strokeDashoffset on all SVG geometry shapes before animating", () => {
      // Shapes loop must set strokeDashoffset = len immediately in DOM
      expect(content).toMatch(/s\.style\.strokeDashoffset\s*=\s*`\${len}`/);
    });

    it("explicitly sets initial strokeDashoffset on bracket corners before animating", () => {
      expect(content).toMatch(/p\.style\.strokeDashoffset\s*=\s*["']40["']/);
    });

    it("sets default resting opacity: 0 for seam, marks, and label in CSS", () => {
      expect(content).toMatch(/\.pv-seam\s*\{[^}]*opacity:\s*0/);
      expect(content).toMatch(/\.pv-mark\s*\{[^}]*opacity:\s*0/);
      expect(content).toMatch(/\.pv-label\s*\{[^}]*opacity:\s*0/);
    });
  });

  describe("3. Scroll Locking & Navigation Coordination", () => {
    it("locks documentElement overflow during the transition and restores it in finally", () => {
      expect(content).toContain("document.documentElement.style.overflow = \"hidden\"");
      expect(content).toContain("document.documentElement.style.overflow = prevOverflow");
    });

    it("dispatches force-hide-nav to keep navigation tucked during the transition", () => {
      expect(content).toMatch(/force-hide-nav/);
    });
  });

  describe("4. Snappy & Perceivable Novelty Pacing (~1.9s duration, no sluggish hang)", () => {
    it("uses crisp plate close duration (>= 450ms)", () => {
      const match = content.match(/close:\s*(\d+)/);
      expect(match).not.toBeNull();
      expect(parseInt(match![1], 10)).toBeGreaterThanOrEqual(450);
    });

    it("uses deliberate stroke draw duration (>= 500ms) so card outline and stripe are clearly perceivable", () => {
      const match = content.match(/draw:\s*(\d+)/);
      expect(match).not.toBeNull();
      expect(parseInt(match![1], 10)).toBeGreaterThanOrEqual(500);
    });

    it("uses a crisp resting hold (180ms-300ms) that registers without hanging", () => {
      const match = content.match(/hold:\s*(\d+)/);
      expect(match).not.toBeNull();
      const holdMs = parseInt(match![1], 10);
      expect(holdMs).toBeGreaterThanOrEqual(180);
      expect(holdMs).toBeLessThanOrEqual(300);
    });

    it("uses crisp plate departure duration (>= 450ms)", () => {
      const match = content.match(/leave:\s*(\d+)/);
      expect(match).not.toBeNull();
      expect(parseInt(match![1], 10)).toBeGreaterThanOrEqual(450);
    });
  });
});
