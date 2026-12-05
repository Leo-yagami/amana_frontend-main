import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("CTABand1 Light Mode & Emil Design Engineering", () => {
  const targetPath = path.resolve(
    __dirname,
    "../../../../../landing-page-components/src/components/landing/CTABand1.tsx"
  );
  const content = fs.readFileSync(targetPath, "utf-8");

  it("1. includes warm ivory/neutral light mode background with dark mode support", () => {
    // Should have warm light surface like #FAFAF8 or neutral-50/stone-50 and dark: counterpart
    expect(content).toMatch(/#FAFAF8|bg-stone-50|bg-neutral-50/);
    expect(content).toMatch(/dark:bg-/);
  });

  it("2. provides high contrast editorial slate typography in light mode", () => {
    expect(content).toMatch(/text-neutral-900|text-slate-900/);
    expect(content).toMatch(/text-neutral-600|text-neutral-700|text-slate-600/);
    expect(content).toMatch(/text-balance/);
  });

  it("3. implements Emil Kowalski's tactile button press response (active:scale-[0.97] or [0.98])", () => {
    expect(content).toMatch(/active:scale-\[0\.9[78]\]/);
  });

  it("4. specifies explicit CSS transition timing instead of naked uncontrolled transitions", () => {
    expect(content).toMatch(/transition-transform|transition-colors|transition-all/);
    expect(content).toMatch(/duration-(?:150|160|200|300)/);
    expect(content).toMatch(/ease-out/);
  });

  it("5. features an editorial kicker with fine border and tracking", () => {
    expect(content).toMatch(/tracking-\[0\.2[0-5]?em\]/);
    expect(content).toMatch(/font-mono/);
    expect(content).toMatch(/rounded-full/);
  });

  it("6. features dual-tone ambient radial bloom for atmospheric warmth in light mode", () => {
    expect(content).toMatch(/radial-gradient/);
    expect(content).toMatch(/emerald/);
  });

  it("7. includes a trust verification dock with direct delivery and 0% admin fee proof points", () => {
    expect(content).toMatch(/0%/);
    expect(content).toMatch(/Verified|Direct/i);
    expect(content).toMatch(/ShieldCheck/);
  });

  it("8. implements crisp hairline borders without muddy gray fills", () => {
    expect(content).toMatch(/border-neutral-200|border-stone-200|border-black\/\[0\.0[5-8]\]/);
    expect(content).toMatch(/dark:border-white\/\[0\.0[8-9]\]|dark:border-white\/10/);
  });
});
