import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Donors1 Donor Card Reveal (Emil Design Engineering)", () => {
  const donors1Path = path.resolve(__dirname, "../Donors1.tsx");
  const source = fs.readFileSync(donors1Path, "utf-8");

  it("avoids transition-all on .donor-card so CSS transitions do not fight GSAP reveal transforms", () => {
    const cardMatch = source.match(/className="donor-card[\s\S]*?"/);
    expect(cardMatch).not.toBeNull();
    expect(cardMatch![0]).not.toContain("transition-all");
    expect(cardMatch![0]).toMatch(/transition-colors/);
  });

  it("uses a crisp ease-out curve under 300ms without overshoot bounce on donor card reveal", () => {
    const revealStart = source.indexOf("const { fresh, delay } = stream.claimFresh");
    expect(revealStart).toBeGreaterThan(-1);
    const revealBlock = source.slice(revealStart, revealStart + 900);

    // No springy overshoot bounce on a dashboard card grid
    expect(revealBlock).not.toContain("back.out");
    expect(revealBlock).toMatch(/ease:\s*"power[23]\.out"/);

    // Keep reveal duration under 300ms and initial travel/scale minimal
    const durMatch = revealBlock.match(/duration:\s*(0\.\d+)/);
    expect(durMatch).not.toBeNull();
    expect(Number(durMatch![1])).toBeLessThanOrEqual(0.3);

    expect(revealBlock).not.toMatch(/scale:\s*0\.92/);
    expect(revealBlock).not.toMatch(/y:\s*16\b/);
  });

  it("handles prefers-reduced-motion with an opacity-only fade instead of dropping comprehension cues", () => {
    const revealStart = source.indexOf("const { fresh, delay } = stream.claimFresh");
    expect(revealStart).toBeGreaterThan(-1);
    const revealBlock = source.slice(revealStart, revealStart + 900);

    expect(revealBlock).toContain("if (fresh.length === 0) return;");
    expect(revealBlock).toMatch(/if\s*\(\s*reducedMotion\s*\)/);
  });
});
