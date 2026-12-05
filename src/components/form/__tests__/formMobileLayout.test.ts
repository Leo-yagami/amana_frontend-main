import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Form Mobile Layout & Alignment (DonationForm parity)", () => {
  const donorFormPath = path.resolve(__dirname, "../../../pages/dashboard/DonorForm.tsx");
  const donationFormPath = path.resolve(__dirname, "../../../pages/dashboard/DonationForm.tsx");
  const familyFormPath = path.resolve(__dirname, "../../../pages/dashboard/FamilyForm.tsx");
  const familyCreatePath = path.resolve(__dirname, "../../../pages/dashboard/components/ComprehensiveFamilyForm.tsx");
  const familyEditPath = path.resolve(__dirname, "../../../pages/dashboard/components/ComprehensiveFamilyEditForm.tsx");
  const formActionsBarPath = path.resolve(__dirname, "../FormActionsBar.tsx");
  const formSectionPath = path.resolve(__dirname, "../FormSection.tsx");

  const donorFormCode = fs.readFileSync(donorFormPath, "utf-8");
  const donationFormCode = fs.readFileSync(donationFormPath, "utf-8");
  const familyFormCode = fs.readFileSync(familyFormPath, "utf-8");
  const familyCreateCode = fs.readFileSync(familyCreatePath, "utf-8");
  const familyEditCode = fs.readFileSync(familyEditPath, "utf-8");
  const formActionsBarCode = fs.readFileSync(formActionsBarPath, "utf-8");
  const formSectionCode = fs.readFileSync(formSectionPath, "utf-8");

  describe("DonorForm.tsx Mobile Container & Docking", () => {
    it("uses responsive padding (px-4 sm:px-6) on the container to match DonationForm", () => {
      // Must not use bare container without px-4 override, which suffers from 2rem (32px) gutter
      expect(donorFormCode).toMatch(/container\s+px-4\s+sm:px-6/);
    });

    it("removes mobile bottom padding on the container and form to eliminate dead bottom gap under sticky actions", () => {
      expect(donorFormCode).toMatch(/pt-4\s+pb-0\s+sm:py-6/);
      expect(donationFormCode).toMatch(/pt-4\s+pb-0\s+sm:py-6/);
      expect(donorFormCode).toMatch(/className="[^"]*pb-0\s+sm:pb-8[^"]*"/);
      expect(donationFormCode).toMatch(/className="[^"]*pb-0\s+sm:pb-8[^"]*"/);
    });

    it("delegates autosave draft status solely to FormActionsBar without duplicating it in the header", () => {
      expect(donorFormCode).not.toContain("Draft autosaved");
      expect(donorFormCode).toContain("draftStatus={{");
      expect(donorFormCode).toContain("form-btn-ghost");
      expect(donorFormCode).toContain("form-btn-primary");
    });
  });

  describe("DonationForm.tsx Combobox Width & Trigger Polish", () => {
    it("sizes combobox popovers to trigger width instead of hardcoded overflowing pixel widths", () => {
      expect(donationFormCode).not.toContain("w-[400px]");
      expect(donationFormCode).not.toContain("w-[300px]");
      expect(donationFormCode).toContain("w-[var(--radix-popover-trigger-width)]");
    });

    it("uses input-style combobox trigger rather than primary-fill outline button variant", () => {
      expect(donationFormCode).toContain("form-combobox-trigger");
    });
  });

  describe("FormActionsBar.tsx Mobile Polish", () => {
    it("uses a mini bento utility row where Cancel takes all remaining width alongside a morphing status tile", () => {
      expect(formActionsBarCode).toContain("flex-row items-stretch sm:items-center sm:justify-start gap-2 sm:gap-3 w-full sm:w-auto");
      expect(formActionsBarCode).toContain("flex-1 sm:flex-initial min-w-0 sm:w-auto");
      expect(formActionsBarCode).toContain("shrink-0 max-w-[55%] sm:max-w-none");
      expect(formActionsBarCode).toContain("h-9 px-3.5 rounded-xl");
      expect(formActionsBarCode).toContain("form-draft-label");
      expect(formActionsBarCode).toContain("hasRequiredFields");
      expect(formActionsBarCode).toContain("hasAutoExpandedOnceRef");
      expect(formActionsBarCode).toContain("1000");
    });

    it("renders draft status text without hiding it on mobile (no hidden md:inline)", () => {
      // Must not hide draft text on mobile/tablet leaving a naked dot
      expect(formActionsBarCode).not.toContain("hidden md:inline");
    });

    it("uses a compact dock height while preserving mobile safe-area clearance", () => {
      expect(formActionsBarCode).toContain("px-5 pt-3.5 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.625rem))]");
    });

    it("uses Emil-polished button classes without transition-transform overriding color transitions", () => {
      expect(formActionsBarCode).toContain("form-btn-primary");
      expect(formActionsBarCode).toContain("form-btn-cancel");
      expect(formActionsBarCode).toContain("form-btn-secondary");
      expect(formActionsBarCode).not.toContain("transition-all");
      expect(formActionsBarCode).not.toContain("transition-transform");
    });
  });

  describe("FamilyForm & ComprehensiveFamily Forms Mobile Polish", () => {
    it("aligns FamilyForm container padding with -mx-4 sticky bar and removes mobile bottom gap", () => {
      expect(familyFormCode).toMatch(/pt-4\s+pb-0\s+sm:py-6\s+px-4\s+sm:px-6/);
      expect(familyCreateCode).toMatch(/className="[^"]*pb-0\s+sm:pb-8[^"]*"/);
      expect(familyEditCode).toMatch(/className="[^"]*pb-0\s+sm:pb-8[^"]*"/);
    });

    it("prevents Living Conditions collapsible heading from squeezing into vertical single words on mobile", () => {
      expect(familyCreateCode).toContain("flex-wrap items-baseline");
      expect(familyEditCode).toContain("flex-wrap items-baseline");
      expect(familyCreateCode).toContain("form-collapsible-trigger");
      expect(familyEditCode).toContain("form-collapsible-trigger");
    });

    it("avoids transition-all in Family forms and FormSection", () => {
      expect(familyCreateCode).not.toContain("transition-all");
      expect(familyEditCode).not.toContain("transition-all");
      expect(formSectionCode).not.toContain("transition-all");
    });
  });

  describe("QuickFamilyRegistrationModal.tsx Desktop Width & Mobile UX", () => {
    const quickModalPath = path.resolve(__dirname, "../../../pages/dashboard/components/QuickFamilyRegistrationModal.tsx");
    const quickModalCode = fs.readFileSync(quickModalPath, "utf-8");

    it("uses a spacious max-w-xl desktop dialog with 2-column grid instead of cramped max-w-md", () => {
      expect(quickModalCode).toContain('maxWidthClass="max-w-xl"');
      expect(quickModalCode).toContain("grid-cols-1 sm:grid-cols-2");
    });

    it("strips duplicate (Optional) suffix and applies Emil button polish without transition-all", () => {
      expect(quickModalCode).toContain("replace(/\\s*\\(Optional\\)\\s*$/i");
      expect(quickModalCode).toContain("form-btn-cancel");
      expect(quickModalCode).toContain("form-btn-primary");
      expect(quickModalCode).not.toContain("transition-all");
      expect(quickModalCode).not.toContain("text-amber-300");
    });
  });

  describe("FormSection.tsx Mobile Robustness", () => {
    it("has min-w-0 and truncate on title to prevent overflow on compact screens", () => {
      expect(formSectionCode).toMatch(/CardTitle[^>]*min-w-0/);
    });

    it("has responsive padding p-4 sm:p-5 for card header and content", () => {
      expect(formSectionCode).toContain("p-4 sm:p-5");
    });
  });
});
