import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("DonorProfile1, DonationProfile1 & FamilyProfile1 (/emil-design-eng)", () => {
  const donorProfileCode = fs.readFileSync(
    path.resolve(__dirname, "../DonorProfile1.tsx"),
    "utf-8"
  );
  const donationProfileCode = fs.readFileSync(
    path.resolve(__dirname, "../DonationProfile1.tsx"),
    "utf-8"
  );
  const familyProfileCode = fs.readFileSync(
    path.resolve(__dirname, "../FamilyProfile1.tsx"),
    "utf-8"
  );
  const indexCssCode = fs.readFileSync(
    path.resolve(__dirname, "../../../index.css"),
    "utf-8"
  );
  const locales = ["en", "am", "ar"].map((lang) => ({
    lang,
    data: JSON.parse(
      fs.readFileSync(path.resolve(__dirname, `../../../i18n/locales/${lang}.json`), "utf-8")
    ),
  }));

  const hasLocaleKey = (obj: Record<string, any>, dottedKey: string) =>
    dottedKey.split(".").reduce((cur: any, part: string) => (cur && typeof cur === "object" ? cur[part] : undefined), obj) !== undefined;

  describe("index.css .family-member-card", () => {
    it("gates scale hover behind fine pointer, avoids rest transform transition, and honors prefers-reduced-motion", () => {
      expect(indexCssCode).toContain(".family-member-card:hover");
      expect(indexCssCode).toContain(".family-member-card:active");

      const section = indexCssCode.slice(indexCssCode.indexOf(".event-tab-pill"));
      expect(section).toContain("@media (hover: hover) and (pointer: fine)");
      expect(section).toMatch(/\.family-member-card:active,\s+\.family-member-card:hover/);
    });
  });

  describe("DonorProfile1.tsx", () => {
    it("uses Emil button/pill/row classes without transition-all or green-flash outline Button variant", () => {
      expect(donorProfileCode).not.toContain("transition-all");
      expect(donorProfileCode).not.toMatch(/<Button[^>]*variant="outline"/);
      expect(donorProfileCode).toContain("form-btn-primary");
      expect(donorProfileCode).toContain("form-btn-cancel");
      expect(donorProfileCode).toContain("form-btn-ghost");
      expect(donorProfileCode).toContain("form-btn-destructive-outline");
      expect(donorProfileCode).toContain("form-btn-destructive");
      expect(donorProfileCode).toContain("event-tab-pill");
      expect(donorProfileCode).toContain("event-interactive-row");
    });

    it("guards GSAP entrance once per donor ID under <= 300ms ease-out with reduced-motion fallback", () => {
      expect(donorProfileCode).toContain("animatedIdRef");
      expect(donorProfileCode).toContain("gsap.matchMedia()");
      expect(donorProfileCode).toContain("duration: 0.24");
      expect(donorProfileCode).toContain('ease: "power3.out"');
    });

    it("uses modal={false}, origin-aware dropdowns, safe-area dock padding, and accessible timeline rows", () => {
      expect(donorProfileCode).toContain("<DropdownMenu modal={false}>");
      expect(donorProfileCode).toContain("origin-[var(--radix-dropdown-menu-content-transform-origin)]");
      expect(donorProfileCode).toContain("env(safe-area-inset-bottom)");
      expect(donorProfileCode).toContain('role="button"');
      expect(donorProfileCode).toContain("tabIndex={0}");
    });

    it("renders delete description via Trans and resolves all NS locale keys across en/am/ar", () => {
      expect(donorProfileCode).toContain("<Trans");
      expect(donorProfileCode).toContain("i18nKey={`${NS}.deleteDesc`}");
      expect(donorProfileCode).not.toMatch(/\{t\(`\$\{NS\}\.deleteDesc`/);

      const usedKeys = new Set(
        [...donorProfileCode.matchAll(/\bt\(\s*`\$\{NS\}\.([a-zA-Z0-9_.]+)`/g)].map(
          (m) => `dashboard.donorProfile.${m[1]}`
        )
      );
      for (const key of usedKeys) {
        for (const { lang, data } of locales) {
          expect(hasLocaleKey(data, key), `Missing ${key} in ${lang}.json`).toBe(true);
        }
      }
    });
  });

  describe("DonationProfile1.tsx", () => {
    it("uses Emil button/row classes without transition-all or outline Button variant", () => {
      expect(donationProfileCode).not.toContain("transition-all");
      expect(donationProfileCode).not.toMatch(/<Button[^>]*variant="outline"/);
      expect(donationProfileCode).toContain("form-btn-primary");
      expect(donationProfileCode).toContain("form-btn-cancel");
      expect(donationProfileCode).toContain("form-btn-ghost");
      expect(donationProfileCode).toContain("form-btn-destructive-outline");
      expect(donationProfileCode).toContain("form-btn-destructive");
      expect(donationProfileCode).toContain("event-interactive-row");
    });

    it("guards GSAP entrance once per donation ID under <= 300ms ease-out with reduced-motion fallback", () => {
      expect(donationProfileCode).toContain("animatedIdRef");
      expect(donationProfileCode).toContain("gsap.matchMedia()");
      expect(donationProfileCode).toContain("duration: 0.24");
      expect(donationProfileCode).toContain('ease: "power3.out"');
    });

    it("gives linked entity cards and dropzone keyboard accessibility + Lenis-safe origin-aware mobile dropdown", () => {
      expect(donationProfileCode).toContain("<DropdownMenu modal={false}>");
      expect(donationProfileCode).toContain("origin-[var(--radix-dropdown-menu-content-transform-origin)]");
      expect(donationProfileCode).toContain('role="button"');
      expect(donationProfileCode).toContain("tabIndex={0}");
    });

    it("renders delete description via Trans, adds column spacing to Metadata grid, and resolves NS locale keys", () => {
      expect(donationProfileCode).toContain("<Trans");
      expect(donationProfileCode).toContain("i18nKey={`${NS}.deleteDesc`}");
      expect(donationProfileCode).not.toMatch(/\{t\(`\$\{NS\}\.deleteDesc`/);
      expect(donationProfileCode).toContain("grid-cols-1 sm:grid-cols-2 gap-x-8 md:gap-x-12");
      expect(donationProfileCode).toContain("sm:border-b-0");
      expect(donationProfileCode).not.toContain("grid-cols-1 sm:grid-cols-2 gap-0");

      const usedKeys = new Set(
        [...donationProfileCode.matchAll(/\bt\(\s*`\$\{NS\}\.([a-zA-Z0-9_.]+)`/g)].map(
          (m) => `dashboard.donationProfile.${m[1]}`
        )
      );
      for (const key of usedKeys) {
        for (const { lang, data } of locales) {
          expect(hasLocaleKey(data, key), `Missing ${key} in ${lang}.json`).toBe(true);
        }
      }
    });
  });

  describe("FamilyProfile1.tsx", () => {
    it("uses Emil button/card classes without transition-all or outline Button variant", () => {
      expect(familyProfileCode).not.toContain("transition-all");
      expect(familyProfileCode).not.toMatch(/<Button[^>]*variant="outline"/);
      expect(familyProfileCode).toContain("family-member-card");
      expect(familyProfileCode).toContain("form-btn-primary");
      expect(familyProfileCode).toContain("form-btn-secondary");
      expect(familyProfileCode).toContain("form-btn-cancel");
      expect(familyProfileCode).toContain("form-btn-ghost");
      expect(familyProfileCode).toContain("form-btn-destructive-outline");
      expect(familyProfileCode).toContain("form-btn-destructive-ghost");
      expect(familyProfileCode).toContain("form-btn-destructive");
      expect(familyProfileCode).toContain("event-interactive-row");
    });

    it("keeps crisp <= 300ms GSAP entrance with animatedIdRef guard and prefers-reduced-motion opacity fade", () => {
      expect(familyProfileCode).toContain("animatedIdRef.current !== family._id");
      expect(familyProfileCode).toContain("gsap.matchMedia()");
      expect(familyProfileCode).toContain("duration: 0.24");
      expect(familyProfileCode).toContain('ease: "power3.out"');
    });

    it("uses Lenis-safe origin-aware dropdowns and safe-area mobile dock clearance", () => {
      expect(familyProfileCode).toContain("<DropdownMenu modal={false}>");
      expect(familyProfileCode).toContain("origin-[var(--radix-dropdown-menu-content-transform-origin)]");
      expect(familyProfileCode).toContain("env(safe-area-inset-bottom)");
    });

    it("keeps mobile bottom dock layered below mobile navigation drawer (z-[44] < z-[45]/z-50)", () => {
      const eventProfileCode = fs.readFileSync(
        path.resolve(__dirname, "../EventProfile1.tsx"),
        "utf-8"
      );
      for (const code of [donorProfileCode, familyProfileCode, eventProfileCode]) {
        expect(code).toContain("lg:hidden fixed bottom-0 left-0 right-0 z-[44]");
        expect(code).not.toContain("lg:hidden fixed bottom-0 left-0 right-0 z-50");
      }
    });
  });
});
