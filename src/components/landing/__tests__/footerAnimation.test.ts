import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Footer2 Obsidian Editorial & Awwwards Colophon", () => {
  const filePath = path.resolve(
    __dirname,
    "../../../../amana_frontend-main/src/components/landing/Footer2.tsx"
  );
  const altFilePath = path.resolve(__dirname, "../Footer2.tsx");
  const targetFile = fs.existsSync(filePath) ? filePath : altFilePath;
  const content = fs.readFileSync(targetFile, "utf-8");

  const activeCodeStart = content.lastIndexOf("export default function Footer");
  const activeCode = content.slice(activeCodeStart);

  it("1. includes accessible prefers-reduced-motion protection for GSAP entrance", () => {
    expect(activeCode).toMatch(/prefers-reduced-motion/);
  });

  it("2. implements GSAP ScrollTrigger entrance animation with staggered columns", () => {
    expect(activeCode).toMatch(/useGSAP/);
    expect(activeCode).toMatch(/ScrollTrigger/);
    expect(activeCode).toMatch(/stagger/i);
    expect(activeCode).toMatch(/\.footer-col/);
  });

  it("3. provides tactile physical press response (active:scale-[0.96] or active:scale-95) on buttons", () => {
    expect(activeCode).toMatch(/active:scale-\[0\.9[5-8]\]|active:scale-95/);
  });

  it("4. features live Addis Ababa time or coordinates telemetry", () => {
    expect(activeCode).toMatch(/ADDIS ABABA/i);
    expect(activeCode).toMatch(/EAT|09°01'N|38°44'E/);
  });

  it("5. connects to Lenis for smooth back-to-top scrolling", () => {
    expect(activeCode).toMatch(/useLenis|lenis\.scrollTo/);
  });

  it("6. features monumental AMANA wordmark signature", () => {
    expect(activeCode).toMatch(/AMANA/);
    expect(activeCode).toMatch(/font-display/);
  });

  it("7. preserves historical commented code at top for documentation integrity", () => {
    const headerLines = content.slice(0, 2000);
    expect(headerLines).toContain("Footer2 — Obsidian Editorial Footer");
    expect(headerLines).toContain("Footer2()");
  });

  it("8. maintains obsidian void styling consistent with CTABand1", () => {
    expect(activeCode).toMatch(/bg-\[#090A0C\]|bg-\[#08090B\]/);
  });
});
