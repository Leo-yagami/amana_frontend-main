import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Console Cleanliness & Warning Mitigation (TDD)", () => {
  it("AboutSection1.tsx does not pass force3D on plain JS object counter animation", () => {
    const filePath = path.resolve(__dirname, "../AboutSection1.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    // Extract the animateStat function
    const animateStatMatch = content.match(/const animateStat =[\s\S]*?gsap\.to\(counter, \{([\s\S]*?)\}\);/);
    expect(animateStatMatch, "animateStat block must exist").toBeTruthy();

    const tweenVars = animateStatMatch![1];
    // force3D should NOT be set on the plain JS object counter
    expect(tweenVars).not.toContain("force3D");
  });

  it("App.tsx opts into React Router v7 future flags on BrowserRouter", () => {
    const filePath = path.resolve(__dirname, "../../../App.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    expect(content).toMatch(/<BrowserRouter[\s\S]*?v7_startTransition:\s*true[\s\S]*?v7_relativeSplatPath:\s*true/);
  });

  it("HeroSection9.tsx does not contain leftover [hero] debug log", () => {
    const filePath = path.resolve(__dirname, "../HeroSection9.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    // The active code block in HeroSection9
    const activeSectionMatch = content.match(/\nexport default function HeroSection\(\) \{[\s\S]*$/);
    expect(activeSectionMatch).toBeTruthy();

    const activeCode = activeSectionMatch![0];
    expect(activeCode).not.toContain('console.log("[hero]"');
  });
});
