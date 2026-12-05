import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Dashboard5 Mobile Donor Retention Polish (TDD & Emil Design Engineering)", () => {
  const dashboardPath = path.resolve(__dirname, "../../Dashboard5.tsx");
  const dashboardContent = fs.readFileSync(dashboardPath, "utf-8");

  it("defines RetentionBadge for compact mobile telemetry", () => {
    expect(dashboardContent).toContain("function RetentionBadge(");
  });

  it("RetentionBadge renders an accessible micro-gauge with percentage and label", () => {
    const badgeMatch = dashboardContent.match(/function RetentionBadge\([\s\S]*?\n\}/);
    expect(badgeMatch, "RetentionBadge function not found").not.toBeNull();
    const badgeCode = badgeMatch ? badgeMatch[0] : "";

    expect(badgeCode).toContain("aria-label");
    expect(badgeCode).toContain("svg");
    expect(badgeCode).toContain("Donor retention");
    expect(badgeCode).toContain("rounded-full");
  });

  it("pairs RetentionBadge with primary CTA button in hero action row on mobile", () => {
    // The hero action area should contain both the Link ops-btn and RetentionBadge in a flex row
    expect(dashboardContent).toMatch(/<div className="mt-8\s+sm:mt-12\s+flex\s+flex-wrap\s+items-center/);
    expect(dashboardContent).toContain("<RetentionBadge");
  });

  it("hides the massive circular ring on mobile viewports to prevent dead space", () => {
    // The desktop Retention ring container should be hidden on mobile (< lg)
    expect(dashboardContent).toMatch(/className="hidden\s+lg:block\s+lg:col-span-4/);
  });

  it("updates OpsSkeleton hero action area to match mobile retention badge footprint", () => {
    const skeletonMatch = dashboardContent.match(/function OpsSkeleton\(\)[\s\S]*?\n\}/);
    expect(skeletonMatch, "OpsSkeleton function not found").not.toBeNull();
    const skeletonCode = skeletonMatch ? skeletonMatch[0] : "";

    // Skeleton should have mobile badge placeholder paired with the button
    expect(skeletonCode).toMatch(/lg:hidden\s+h-11/);
    // Desktop ring placeholder should be hidden on mobile
    expect(skeletonCode).toMatch(/hidden\s+lg:flex/);
  });
});
