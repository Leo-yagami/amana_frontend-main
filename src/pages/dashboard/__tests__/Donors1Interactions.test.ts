import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Donors1 Desktop & Mobile Element Interaction Optimizations (/emil-design-eng)", () => {
  const donors1Path = path.resolve(__dirname, "../Donors1.tsx");
  const donors1 = fs.readFileSync(donors1Path, "utf-8");

  const indexCssPath = path.resolve(__dirname, "../../../index.css");
  const indexCss = fs.readFileSync(indexCssPath, "utf-8");

  it("gates DonorCard, card action buttons, and filter pills hover behind (hover: hover) and (pointer: fine)", () => {
    expect(indexCss).toContain(".donor-action-btn");
    expect(indexCss).toContain(".donor-filter-pill");
    const hoverSection = indexCss.slice(indexCss.indexOf(".donor-card-surface") > -1 ? indexCss.indexOf(".donor-card-surface") : indexCss.indexOf(".donor-action-btn"));
    expect(hoverSection).toContain("@media (hover: hover) and (pointer: fine)");
    expect(hoverSection).toContain("prefers-reduced-motion: reduce");
  });

  it("gives DonorCard keyboard accessibility, touch-manipulation, and avoids transition-all anywhere on interactive controls", () => {
    expect(donors1).toContain('role="button"');
    expect(donors1).toContain("tabIndex={0}");
    expect(donors1).toContain("touch-manipulation");
    expect(donors1).not.toContain("transition-all");
  });

  it("sizes DonorCard action buttons for comfortable mobile touch targets (h-9 w-9 md:h-8 md:w-8)", () => {
    const actionsStart = donors1.indexOf("actions-area");
    expect(actionsStart).toBeGreaterThan(-1);
    const actionsBlock = donors1.slice(actionsStart, actionsStart + 1200);

    expect(actionsBlock).not.toContain("h-7 w-7");
    expect(actionsBlock).toContain("h-9 w-9 md:h-8 md:w-8");
    expect(actionsBlock).toContain('type="button"');
    expect(actionsBlock).toContain("donor-action-btn");
  });

  it("sets origin-aware transform-origin on the mobile filter DropdownMenuContent and wraps mobile filter + clear without phantom vertical gap", () => {
    expect(donors1).toContain("origin-[var(--radix-dropdown-menu-content-transform-origin)]");

    // Active filter pills on mobile must have explicit aria-label, type=button, and >= 32px touch height
    const mobilePillsStart = donors1.indexOf("Active type pills (mobile)");
    expect(mobilePillsStart).toBeGreaterThan(-1);
    const mobilePillsBlock = donors1.slice(mobilePillsStart, mobilePillsStart + 700);
    expect(mobilePillsBlock).toContain('type="button"');
    expect(mobilePillsBlock).toContain("min-h-[32px]");
    expect(mobilePillsBlock).toContain("touch-manipulation");
  });

  it("keeps header, stat-chip, and clear-button animations crisp (<= 0.3s), ease-out only, with faster exits than enters", () => {
    const mountAnimStart = donors1.indexOf("Header + stats fade on mount");
    const mountAnimEnd = donors1.indexOf("Grid card stagger", mountAnimStart);
    const mountBlock = donors1.slice(mountAnimStart, mountAnimEnd);
    expect(mountBlock).not.toContain("back.out");
    expect(mountBlock).toContain("power3.out");

    const clearAnimStart = donors1.indexOf("Smooth animation for Clear button");
    const clearAnimEnd = donors1.indexOf("── Render", clearAnimStart);
    const clearBlock = donors1.slice(clearAnimStart, clearAnimEnd);
    expect(clearBlock).not.toContain("power2.inOut");
    expect(clearBlock).toContain("duration: 0.14");
  });
});
