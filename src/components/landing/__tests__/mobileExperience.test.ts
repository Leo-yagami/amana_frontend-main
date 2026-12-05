import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Mobile Experience & Emil Kowalski Touch Polish (TDD)", () => {
  const navbarPath = path.resolve(__dirname, "../Navbar.tsx");
  const heroPath = path.resolve(__dirname, "../HeroSection9.tsx");

  const navbarContent = fs.readFileSync(navbarPath, "utf8");
  const heroContent = fs.readFileSync(heroPath, "utf8");

  // Extract active code for Navbar
  const navbarLines = navbarContent.split("\n");
  const navLiveStart = navbarLines.findIndex(
    (l) => !l.trimStart().startsWith("//") && l.includes("const Navbar = () => {")
  );
  const navActive = navbarLines
    .slice(
      navLiveStart,
      navbarLines.findIndex((l, i) => i > navLiveStart && l.includes("export default Navbar;"))
    )
    .join("\n");

  // Extract active code for HeroSection9
  const heroLines = heroContent.split("\n");
  const heroLiveStart = heroLines.findIndex(
    (l) => !l.trimStart().startsWith("//") && l.includes("function EditorialCounterCell")
  );
  const heroActive = heroLines.slice(heroLiveStart).join("\n");

  describe("1. Navbar Mobile Polish & Lenis Scroll Lock", () => {
    it("hides wordmark sub-label on narrow mobile screens (hidden sm:block) to prevent header crowding", () => {
      expect(navActive).toMatch(/hidden\s+sm:block[^>]*>[\s\S]*?Addis Ababa/);
    });

    it("includes safe-area inset bottom on mobile curtain sheet for notch/bar support", () => {
      expect(navActive).toContain("env(safe-area-inset-bottom)");
    });

    it("provides tactile active press feedback on mobile chapter items", () => {
      expect(navActive).toMatch(/chapter-(?:col|mobile-row)[\s\S]*?active:scale-\[0\.9[6-8]\]/);
    });

    it("displays active route indicator on mobile chapter items for touch orientation", () => {
      expect(navActive).toMatch(/isActive[\s\S]*?(Current|Active|አሁን)/);
    });

    it("gates hover transformations behind hover media query for touch devices", () => {
      expect(navActive).toContain("@media(hover:hover)");
    });

    it("stops Lenis smooth scroll while mobile navigation menu is open", () => {
      expect(navActive).toContain("lenis?.stop()");
      expect(navActive).toContain("lenis?.start()");
    });

    it("prevents Lenis event interception via data-lenis-prevent attribute on the sheet container", () => {
      expect(navActive).toContain('data-lenis-prevent="true"');
    });

    it("locks documentElement and body overflow when menu is open", () => {
      expect(navActive).toContain('document.documentElement.style.overflow = "hidden"');
      expect(navActive).toContain('document.body.style.overflow = "hidden"');
    });

    it("separates Donate pill and circular tactile Menu button on mobile into independent controls", () => {
      expect(navActive).toMatch(/TransitionLink[\s\S]*?to="\/payment"[\s\S]*?rounded-full bg-primary/);
      expect(navActive).toMatch(/button[\s\S]*?onClick=\{toggleMenu\}[\s\S]*?w-9 h-9/);
    });

    it("provides dedicated mobile-optimized chapter navigation rows (chapter-mobile-row)", () => {
      expect(navActive).toContain("chapter-mobile-row");
    });
  });

  describe("2. HeroSection9 Mobile Polish & Clean View", () => {
    it("uses mobile-tailored fluid headline clamp (min font size < 3rem) to prevent overflow on 360px screens", () => {
      expect(heroActive).toMatch(/text-\[clamp\((?:2\.[2-9]\d*rem|2rem)/);
    });

    it("gates stat cell and button hover animations behind hover:hover pointer:fine", () => {
      expect(heroActive).toContain("@media(hover:hover)");
    });

    it("uses full viewport height constraints on mobile so hero section commands 100svh (h-svh min-h-svh lg:h-svh)", () => {
      expect(heroActive).toMatch(/h-svh\s+min-h-svh\s+lg:h-svh/);
    });

    it("expands narrative column vertical distribution to dynamically fill mobile viewport without empty void", () => {
      expect(heroActive).toMatch(/lg:col-span-7\s+flex\s+flex-col\s+justify-between/);
    });

    it("scales archival counter numbers to text-2xl on mobile for high legibility", () => {
      expect(heroActive).toMatch(/font-black\s+text-2xl\s+sm:text-2xl\s+xl:text-3xl/);
    });

    it("hides arch, seal, polaroid, and voucher diptych on mobile viewports (hidden lg:flex)", () => {
      expect(heroActive).toMatch(/hidden\s+lg:flex\s+lg:col-span-5/);
    });
  });
});
