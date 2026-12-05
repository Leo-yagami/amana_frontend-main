import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Page Reload Scroll Restoration and ScrollToTop", () => {
  const indexHtmlPath = path.resolve(__dirname, "../../../../index.html");
  const scrollToTopPath = path.resolve(__dirname, "../../../components/ScrollToTop.tsx");
  const landingScrollToTopPath = path.resolve(__dirname, "../ScrollToTop.tsx");
  const indexPagePath = path.resolve(__dirname, "../../../pages/Index1.tsx");

  const indexHtmlContent = fs.readFileSync(indexHtmlPath, "utf-8");
  const scrollToTopContent = fs.readFileSync(scrollToTopPath, "utf-8");
  const landingScrollToTopContent = fs.readFileSync(landingScrollToTopPath, "utf-8");
  const indexPageContent = fs.readFileSync(indexPagePath, "utf-8");

  it("index.html sets history.scrollRestoration to 'manual' early in head to prevent browser scroll restore flash on reload", () => {
    expect(indexHtmlContent).toContain("scrollRestoration");
    expect(indexHtmlContent).toMatch(/history\.scrollRestoration\s*=\s*['"]manual['"]/);
  });

  it("index.html executes early window.scrollTo(0, 0) before DOM paints", () => {
    expect(indexHtmlContent).toMatch(/window\.scrollTo\(\s*0\s*,\s*0\s*\)/);
  });

  it("src/components/ScrollToTop.tsx sets history.scrollRestoration to 'manual' and calls window.scrollTo(0, 0)", () => {
    expect(scrollToTopContent).toContain("scrollRestoration");
    expect(scrollToTopContent).toMatch(/history\.scrollRestoration\s*=\s*['"]manual['"]/);
    expect(scrollToTopContent).toMatch(/window\.scrollTo\(\s*0\s*,\s*0\s*\)/);
  });

  it("src/components/ScrollToTop.tsx uses force: true with lenis.scrollTo so it is not blocked when lenis is stopped or locked", () => {
    expect(scrollToTopContent).toMatch(/lenis[\s\S]*?scrollTo\(\s*0\s*,[\s\S]*?force\s*:\s*true/);
  });

  it("src/components/landing/ScrollToTop.tsx also enforces manual scroll restoration and force: true on lenis.scrollTo", () => {
    expect(landingScrollToTopContent).toMatch(/history\.scrollRestoration\s*=\s*['"]manual['"]/);
    expect(landingScrollToTopContent).toMatch(/window\.scrollTo\(\s*0\s*,\s*0\s*\)/);
    expect(landingScrollToTopContent).toMatch(/lenis[\s\S]*?scrollTo\(\s*0\s*,[\s\S]*?force\s*:\s*true/);
  });

  it("src/pages/Index1.tsx ensures scrollRestoration is manual and scroll is at top on mount", () => {
    expect(indexPageContent).toContain("scrollRestoration");
    expect(indexPageContent).toMatch(/window\.scrollTo\(\s*0\s*,\s*0\s*\)/);
  });
});
