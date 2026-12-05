import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("DashboardLayout App Shell Architecture (Option A - TDD)", () => {
  const layoutPath = path.resolve(__dirname, "../DashboardLayout.tsx");
  const sidebarPath = path.resolve(__dirname, "../../components/dashboard/DashboardSidebar1.tsx");
  const layoutContent = fs.readFileSync(layoutPath, "utf-8");
  const sidebarContent = fs.readFileSync(sidebarPath, "utf-8");

  it("locks the outer layout shell to the viewport with h-svh and overflow-hidden", () => {
    const outerMatch = layoutContent.match(/<div className="([^"]*)"/);
    expect(outerMatch, "Outer layout container not found").not.toBeNull();
    const outerClasses = outerMatch ? outerMatch[1] : "";
    expect(outerClasses).toContain("h-svh");
    expect(outerClasses).toContain("overflow-hidden");
  });

  it("docks the desktop sidebar statically at full height with shrink-0", () => {
    expect(layoutContent).toContain("lg:static");
    expect(layoutContent).toContain("lg:h-full");
    expect(layoutContent).toContain("shrink-0");
  });

  it("locks the main content column to full height with overflow-hidden to pin header", () => {
    const contentColumnMatch = layoutContent.match(/{\/\* Main Content \*\/}\s*<div className="([^"]*)"/);
    expect(contentColumnMatch, "Main Content column container not found").not.toBeNull();
    const columnClasses = contentColumnMatch ? contentColumnMatch[1] : "";
    expect(columnClasses).toContain("h-full");
    expect(columnClasses).toContain("overflow-hidden");
  });

  it("configures <main> with data-lenis-prevent, overflow-y-auto, and [scrollbar-gutter:stable]", () => {
    const mainMatch = layoutContent.match(/<main[\s\S]*?>/);
    expect(mainMatch, "Main element not found").not.toBeNull();
    const mainHtml = mainMatch ? mainMatch[0] : "";
    expect(mainHtml).toContain("data-lenis-prevent");
    expect(mainHtml).toContain("overflow-y-auto");
    expect(mainHtml).toContain("[scrollbar-gutter:stable]");
  });

  it("prevents Lenis event hijacking on sidebar with data-lenis-prevent", () => {
    const asideMatch = sidebarContent.match(/<aside[\s\S]*?>/);
    expect(asideMatch, "Sidebar aside element not found").not.toBeNull();
    const asideHtml = asideMatch ? asideMatch[0] : "";
    expect(asideHtml).toContain("data-lenis-prevent");
  });
});
