import { describe, it, expect } from "vitest";
import {
  buildWaymarkerProps,
  WAYMARKER_GLASS_CLASSES,
  buildWaymarkerContainerClasses,
} from "../StreamPageWaymarker";

describe("StreamPageWaymarker", () => {
  it("builds consistent waymarker properties and data attributes", () => {
    const props = buildWaymarkerProps({
      page: 2,
      limit: 20,
      total: 95,
      resourceName: "Donors",
    });

    expect(props.pageIndex).toBe(2);
    expect(props.testId).toBe("stream-waymarker-2");
    expect(props.label).toBe("Page 2 · Showing 21–40 of 95 Donors");
    expect(props.ariaLabel).toBe("Waymarker for Page 2, showing 21 to 40 of 95 Donors");
  });

  it("handles edge case when page is 1 or total is zero", () => {
    const props = buildWaymarkerProps({
      page: 1,
      limit: 20,
      total: 0,
      resourceName: "Families",
    });

    expect(props.pageIndex).toBe(1);
    expect(props.label).toBe("Page 1 · Showing 0–0 of 0 Families");
  });

  it("exports true glassmorphic styling with 20px blur, frosted glass surface, and NO border at the top", () => {
    expect(WAYMARKER_GLASS_CLASSES).toBeDefined();
    // 20px optical blur with WebKit filter support
    expect(WAYMARKER_GLASS_CLASSES).toContain("backdrop-blur-[20px]");
    expect(WAYMARKER_GLASS_CLASSES).toContain("[-webkit-backdrop-filter:blur(20px)]");
    // Frosted glass background that actually diffuses background elements
    expect(WAYMARKER_GLASS_CLASSES).toMatch(/dark:bg-/);
    // Soft diffuse glass shadow
    expect(WAYMARKER_GLASS_CLASSES).toContain("0_4px_30px_rgba(0,0,0,0.15)");
    // Must NOT have a border at the top: only border-b, no border-y, no border-t
    expect(WAYMARKER_GLASS_CLASSES).not.toContain("border-y");
    expect(WAYMARKER_GLASS_CLASSES).not.toContain("border-t");
    expect(WAYMARKER_GLASS_CLASSES).toContain("border-b");
  });

  it("builds container classes flush to adjacent rows with NO top border or -mt-px offset", () => {
    const defaultClasses = buildWaymarkerContainerClasses();
    expect(defaultClasses).toContain("backdrop-blur-[20px]");
    expect(defaultClasses).toContain("stream-page-sentinel");
    // No top/bottom margin gap
    expect(defaultClasses).toContain("my-0");
    // NO top border
    expect(defaultClasses).not.toContain("border-y");
    expect(defaultClasses).not.toContain("border-t");
    expect(defaultClasses).not.toContain("-mt-px");
    expect(defaultClasses).toContain("border-b");

    // Card view can still override with full border
    const cardClasses = buildWaymarkerContainerClasses("col-span-full rounded-[16px] border border-white/10");
    expect(cardClasses).toContain("col-span-full");
    expect(cardClasses).toContain("rounded-[16px]");
    expect(cardClasses).toContain("border");
  });
});
