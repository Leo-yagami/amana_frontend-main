import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Dashboard5 Loading Skeleton (TDD & Emil Design Engineering)", () => {
  const dashboardPath = path.resolve(__dirname, "../../Dashboard5.tsx");
  const dashboardContent = fs.readFileSync(dashboardPath, "utf-8");

  // Extract OpsSkeleton function
  const skeletonMatch = dashboardContent.match(/function OpsSkeleton\(\)[\s\S]*?\n\}/);
  const skeletonCode = skeletonMatch ? skeletonMatch[0] : "";

  it("OpsSkeleton is defined in Dashboard5", () => {
    expect(skeletonCode).not.toBe("");
  });

  it("provides accessible status announcements with role=status and aria-busy=true", () => {
    expect(skeletonCode).toContain('role="status"');
    expect(skeletonCode).toContain('aria-busy="true"');
    expect(skeletonCode).toContain("Loading dashboard");
  });

  it("matches outer container padding and constraints to prevent layout shift", () => {
    expect(skeletonCode).toContain("max-w-[1400px]");
    expect(skeletonCode).toContain("pb-[calc(4rem+env(safe-area-inset-bottom))]");
    expect(skeletonCode).toContain("px-4");
    expect(skeletonCode).toContain("sm:px-8");
    expect(skeletonCode).toContain("lg:px-12");
  });

  it("mirrors top line with greeting stub and timeframe switcher placeholder", () => {
    // Header should have greeting stub and timeframe toggle placeholder
    expect(skeletonCode).toMatch(/border-b\s+border-foreground\/\[?0?\.?08\]?/);
    expect(skeletonCode).toContain("h-4 w-44");
  });

  it("mirrors hero narrative statement and retention ring structure", () => {
    // Hero with multi-line text stubs, action button stub, and retention ring placeholder
    expect(skeletonCode).toContain("lg:grid-cols-12");
    expect(skeletonCode).toContain("rounded-[14px]"); // button placeholder matching .ops-btn
    expect(skeletonCode).toMatch(/rounded-full\s+border/); // retention ring placeholder
  });

  it("mirrors the body grid and GivingSection column chart stubs", () => {
    // Must contain 12-column body grid matching Dashboard5
    expect(skeletonCode).toContain("lg:gap-x-8 lg:gap-y-36");
    expect(skeletonCode).toContain("ops-plot");
    expect(skeletonCode).toContain("ops-cols");
    expect(skeletonCode).toContain("ops-cell");
  });

  it("mirrors urgent cases, top donors, campaigns, and activity sections to eliminate vertical void", () => {
    // Urgent cases list placeholder
    expect(skeletonCode).toContain("lg:col-start-9");
    // Donors section placeholder
    expect(skeletonCode).toContain("lg:col-span-6");
    // Campaigns section placeholder
    expect(skeletonCode).toContain("lg:col-start-8");
    // Activity feed section placeholder
    expect(skeletonCode).toContain("lg:col-start-3");
  });
});
