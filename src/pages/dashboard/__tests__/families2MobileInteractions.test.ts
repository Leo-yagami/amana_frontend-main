import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Families2.tsx Mobile Interactions & Filter Drawer Polish", () => {
  const families2Path = path.resolve(__dirname, "../Families2.tsx");
  const families2Code = fs.readFileSync(families2Path, "utf-8");

  it("applies Emil-polished button classes across mobile +, 3-dots, Filters, selection toggle, and Newest/Oldest sort", () => {
    expect(families2Code).toContain("form-btn-primary h-11 lg:h-9");
    expect(families2Code).toContain("form-btn-cancel h-11 w-11 p-0 rounded-xl");
    expect(families2Code).toContain('activeFilterCount > 0 ? "form-btn-secondary" : "form-btn-cancel"');
    expect(families2Code).toContain('selectionMode ? "form-btn-primary" : "form-btn-cancel"');
    expect(families2Code).toContain("form-btn-ghost h-10 gap-1.5 rounded-xl");
  });

  it("uses rotating ChevronDown with cubic-bezier(0.23,1,0.32,1) for Newest/Oldest sort", () => {
    expect(families2Code).toContain('sortOrder === "asc" && "rotate-180"');
    expect(families2Code).toContain("ease-[cubic-bezier(0.23,1,0.32,1)]");
  });

  it("applies Emil-polished button classes across desktop Export, Import, Quick Add, and Hide Metrics", () => {
    expect(families2Code).toContain("form-btn-ghost h-9 px-3 rounded-lg text-xs font-medium");
    expect(families2Code).toContain("form-btn-cancel h-9 px-3 rounded-lg text-xs font-medium");
    expect(families2Code).toContain("form-btn-secondary h-9 px-3 rounded-lg text-xs font-medium");
  });

  it("uses a clean non-truncating search placeholder on mobile card view", () => {
    expect(families2Code).toContain('isCardView ? "Search families..." : "Filter by name, code..."');
    expect(families2Code).toContain("text-ellipsis");
  });

  it("prevents Lenis scroll interception inside the mobile filters drawer", () => {
    const filterSheetStart = families2Code.indexOf("MOBILE FILTER SHEET");
    const filterSheetEnd = families2Code.indexOf("</Sheet>", filterSheetStart);
    expect(filterSheetStart).toBeGreaterThan(-1);
    expect(filterSheetEnd).toBeGreaterThan(filterSheetStart);
    const filterSheetSection = families2Code.slice(filterSheetStart, filterSheetEnd);
    expect(filterSheetSection).toContain("data-lenis-prevent");
    expect(filterSheetSection).toContain("form-btn-cancel");
    expect(filterSheetSection).toContain("form-btn-primary");
  });

  it("matches Donors1.tsx mobile card reveal while leaving desktop row reveal intact", () => {
    expect(families2Code).toContain("if (isCardView && isPlaceholderData) return;");
    expect(families2Code).toContain("const perCardStagger = Math.min(0.035, 0.21 / Math.max(fresh.length - 1, 1));");
    expect(families2Code).toContain("{ opacity: 0, y: 8, scale: 0.985 }");
    expect(families2Code).toContain('ease: "power3.out"');
    expect(families2Code).toContain("force3D: true");
    expect(families2Code).toContain('stagger: { each: perCardStagger, from: "start", grid: "auto" }');
    // Desktop reveal remains unchanged
    expect(families2Code).toContain("{ opacity: 0, y: 12 }");
    expect(families2Code).toContain("duration: 0.35");
    expect(families2Code).toContain("stagger: 0.04");
  });
});

describe("Donors1.tsx Clear Button Smooth Slide Transition", () => {
  const donors1Path = path.resolve(__dirname, "../Donors1.tsx");
  const indexCssPath = path.resolve(__dirname, "../../../index.css");
  const donors1Code = fs.readFileSync(donors1Path, "utf-8");
  const indexCssCode = fs.readFileSync(indexCssPath, "utf-8");

  it("uses off-main-thread CSS grid-track + transform/opacity transition instead of GSAP rAF width tween", () => {
    expect(donors1Code).toContain("donor-clear-slot");
    expect(donors1Code).toContain("data-open={hasFilters}");
    expect(donors1Code).not.toContain("clearBtnRef");
    expect(indexCssCode).toContain(".donor-clear-slot");
    expect(indexCssCode).toContain("var(--ease-in-out)");
    expect(indexCssCode).toContain("var(--ease-out)");
  });

  it("uses Emil-polished button classes on Donors1 mobile Filter trigger instead of outline hover flash", () => {
    expect(donors1Code).toContain('activeTypes.length > 0 ? "form-btn-secondary" : "form-btn-cancel"');
    expect(donors1Code).toContain("form-btn-primary rounded-xl h-9");
    expect(donors1Code).toContain("data-lenis-prevent");
  });
});
