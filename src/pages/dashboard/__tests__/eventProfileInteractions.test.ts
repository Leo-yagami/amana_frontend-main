import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("EventProfile1, EventFormModal & RecordEventSupportModal (/emil-design-eng)", () => {
  const eventProfileCode = fs.readFileSync(
    path.resolve(__dirname, "../EventProfile1.tsx"),
    "utf-8"
  );
  const eventFormCode = fs.readFileSync(
    path.resolve(__dirname, "../components/EventFormModal.tsx"),
    "utf-8"
  );
  const recordSupportCode = fs.readFileSync(
    path.resolve(__dirname, "../components/RecordEventSupportModal.tsx"),
    "utf-8"
  );
  const indexCssCode = fs.readFileSync(
    path.resolve(__dirname, "../../../index.css"),
    "utf-8"
  );

  describe("index.css event & destructive Emil classes", () => {
    it("defines destructive buttons and event tab/row interaction rules with fine-pointer hover gating and reduced-motion support", () => {
      expect(indexCssCode).toContain(".form-btn-destructive");
      expect(indexCssCode).toContain(".form-btn-destructive-outline");
      expect(indexCssCode).toContain(".form-btn-destructive-ghost");
      expect(indexCssCode).toContain(".event-tab-pill");
      expect(indexCssCode).toContain(".event-interactive-row");

      const eventSection = indexCssCode.slice(indexCssCode.indexOf(".event-tab-pill"));
      expect(eventSection).toContain("@media (hover: hover) and (pointer: fine)");
      expect(eventSection).toContain("prefers-reduced-motion: reduce");
    });
  });

  describe("EventProfile1.tsx", () => {
    it("uses Emil-polished button classes without transition-all or transition-transform overriding Button transitions", () => {
      expect(eventProfileCode).not.toContain("transition-all");
      expect(eventProfileCode).toContain("form-btn-ghost");
      expect(eventProfileCode).toContain("form-btn-secondary");
      expect(eventProfileCode).toContain("form-btn-cancel");
      expect(eventProfileCode).toContain("form-btn-destructive-outline");
      expect(eventProfileCode).toContain("form-btn-primary");
      expect(eventProfileCode).toContain("form-btn-destructive");
      expect(eventProfileCode).toContain("event-tab-pill");
      expect(eventProfileCode).toContain("event-interactive-row");
    });

    it("guards GSAP entrance once per event ID under <= 300ms ease-out with prefers-reduced-motion fallback", () => {
      expect(eventProfileCode).toContain("animatedIdRef");
      expect(eventProfileCode).toContain("gsap.matchMedia()");
      expect(eventProfileCode).toContain("prefers-reduced-motion: no-preference");
      expect(eventProfileCode).toContain("duration: 0.24");
      expect(eventProfileCode).not.toContain('filter: "blur(5px)"');
    });

    it("gives clickable donation rows keyboard accessibility and origin-aware Lenis-safe mobile dropdown + safe-area dock", () => {
      expect(eventProfileCode).toContain('role="button"');
      expect(eventProfileCode).toContain("tabIndex={0}");
      expect(eventProfileCode).toContain("<DropdownMenu modal={false}>");
      expect(eventProfileCode).toContain("origin-[var(--radix-dropdown-menu-content-transform-origin)]");
      expect(eventProfileCode).toContain("env(safe-area-inset-bottom)");
    });
  });

  describe("EventFormModal.tsx", () => {
    it("uses form-combobox-trigger (never outline green hover fill) on date pickers and Emil button polish without transition-all/transition-transform", () => {
      const formActionsBarCode = fs.readFileSync(
        path.resolve(__dirname, "../../../components/form/FormActionsBar.tsx"),
        "utf-8"
      );
      expect(eventFormCode).not.toContain("transition-all");
      expect(eventFormCode).not.toContain("transition-transform");
      expect(eventFormCode).not.toMatch(/<Button[^>]*variant="outline"/);
      expect(eventFormCode).toContain("form-combobox-trigger");
      expect(eventFormCode).toContain("<FormActionsBar");
      expect(formActionsBarCode).toContain("form-btn-cancel");
      expect(formActionsBarCode).toContain("form-btn-primary");
      expect(eventFormCode).toContain("form-btn-ghost");
      expect(eventFormCode).toContain("formatDraftTime(draftTimestamp)");
      expect(eventFormCode).toContain("origin-[var(--radix-select-content-transform-origin)]");
    });
  });

  describe("RecordEventSupportModal.tsx", () => {
    it("uses Emil button polish, accessible interactive family rows, and uniform text-current submit icon", () => {
      const formActionsBarCode = fs.readFileSync(
        path.resolve(__dirname, "../../../components/form/FormActionsBar.tsx"),
        "utf-8"
      );
      expect(recordSupportCode).not.toContain("transition-all");
      expect(recordSupportCode).not.toContain("transition-transform");
      expect(recordSupportCode).not.toMatch(/<Button[^>]*variant="outline"/);
      expect(recordSupportCode).not.toContain("text-rose-300");
      expect(recordSupportCode).toContain("<FormActionsBar");
      expect(formActionsBarCode).toContain("form-btn-cancel");
      expect(formActionsBarCode).toContain("form-btn-primary");
      expect(recordSupportCode).toContain("form-btn-secondary");
      expect(recordSupportCode).toContain("form-btn-ghost");
      expect(recordSupportCode).toContain("form-btn-destructive-ghost");
      expect(recordSupportCode).toContain("event-interactive-row");
      expect(recordSupportCode).toContain("formatDraftTime(draftTimestamp)");
      expect(recordSupportCode).toContain("origin-[var(--radix-select-content-transform-origin)]");
      expect(recordSupportCode).toContain('role="button"');
      expect(recordSupportCode).toContain("tabIndex={0}");
    });
  });
});
