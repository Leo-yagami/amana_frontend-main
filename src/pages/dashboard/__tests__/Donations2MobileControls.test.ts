import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Donations2.tsx Mobile Controls & Hover Contrast (TDD & Emil Polish)", () => {
  const filePath = path.resolve(__dirname, "../Donations2.tsx");
  const fileContent = fs.readFileSync(filePath, "utf-8");

  // Extract the active mobile toolbar area (not commented out with //)
  const activeCode = fileContent.slice(fileContent.lastIndexOf("return ("));
  const toolbarMatch = activeCode.match(/{\/\* ── TOOLBAR ── \*\/}[\s\S]*?{\/\* ── RECORD LIST ── \*\/}/);
  const toolbarCode = toolbarMatch ? toolbarMatch[0] : "";

  // Extract the 3-dots top-right DropdownMenu in active code
  const headerMatch = activeCode.match(/{\/\* ── HEADER ── \*\/}[\s\S]*?{\/\* ── IMPACT RIBBON ── \*\/}/);
  const headerCode = headerMatch ? headerMatch[0] : "";

  // Extract the Mobile Filter Sheet in active code
  const sheetMatch = activeCode.match(/{\/\* ── MOBILE FILTER SHEET ── \*\/}[\s\S]*?<\/Sheet>/);
  const sheetCode = sheetMatch ? sheetMatch[0] : "";

  it("extracts toolbar, header, and filter sheet sections", () => {
    expect(toolbarCode).not.toBe("");
    expect(headerCode).not.toBe("");
    expect(sheetCode).not.toBe("");
  });

  it("ensures the mobile Filters button has high hover contrast with explicit hover:text-foreground", () => {
    const filtersBtnMatch = toolbarCode.match(/<Button[\s\S]*?setShowFilterSheet\(true\)[\s\S]*?<\/Button>/);
    const filtersBtnCode = filtersBtnMatch ? filtersBtnMatch[0] : "";

    expect(filtersBtnCode).not.toBe("");
    expect(filtersBtnCode).toContain("hover:text-foreground");
    expect(filtersBtnCode).toContain("group");
  });

  it("ensures the mobile Select All button has high hover contrast with explicit hover:text-foreground", () => {
    const selectAllBtnMatch = toolbarCode.match(/<Button[\s\S]*?setSelectionMode[\s\S]*?ListChecks[\s\S]*?<\/Button>/);
    const selectAllBtnCode = selectAllBtnMatch ? selectAllBtnMatch[0] : "";

    expect(selectAllBtnCode).not.toBe("");
    expect(selectAllBtnCode).toContain("hover:text-foreground");
    expect(selectAllBtnCode).toContain("group");
  });

  it("ensures the 3-dots header button eliminates double-click visual wobble with modal={false}, active:scale-100, touch-manipulation, and prominent icon", () => {
    const moreMenuMatch = headerCode.match(/<DropdownMenu[\s\S]*?modal=\{false\}[\s\S]*?MoreHorizontal[\s\S]*?<\/DropdownMenu>/);
    const moreMenuCode = moreMenuMatch ? moreMenuMatch[0] : "";

    expect(moreMenuCode).not.toBe("");
    // modal={false} prevents Radix scroll lock collision with Lenis
    expect(moreMenuCode).toContain("modal={false}");
    // Must prevent scale bounce glitch
    expect(moreMenuCode).toContain("active:scale-100");
    expect(moreMenuCode).toContain("transition-colors");
    // Eliminates focus ring flash
    expect(moreMenuCode).toContain("focus:ring-0");
    expect(moreMenuCode).toContain("focus-visible:ring-0");
    // Mobile double-tap delay elimination
    expect(moreMenuCode).toContain("touch-manipulation");
    expect(moreMenuCode).toContain("select-none");
    // Must have high hover contrast
    expect(moreMenuCode).toContain("hover:text-foreground");
    expect(moreMenuCode).toContain("hover:bg-muted");
    // Icon prominence: w-5 h-5 and visible base contrast
    expect(moreMenuCode).toMatch(/MoreHorizontal[^>]*w-5 h-5/);
    expect(moreMenuCode).toContain("text-foreground/85");
    // Content has data-lenis-prevent
    expect(moreMenuCode).toContain("data-lenis-prevent");
  });

  it("ensures the mobile filter sheet and its scrollable container have data-lenis-prevent", () => {
    expect(sheetCode).toMatch(/SheetContent[^>]*data-lenis-prevent/);
    expect(sheetCode).toMatch(/overflow-y-auto[^>]*data-lenis-prevent/);
  });
});
