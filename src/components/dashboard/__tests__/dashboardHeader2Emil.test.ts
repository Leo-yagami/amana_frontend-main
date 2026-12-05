import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("DashboardHeader2, dashboard-seamless.css & header controls (/emil-design-eng + mobile circular geometry)", () => {
  const headerCode = fs.readFileSync(
    path.resolve(__dirname, "../DashboardHeader2.tsx"),
    "utf-8"
  );
  const seamlessCss = fs.readFileSync(
    path.resolve(__dirname, "../dashboard-seamless.css"),
    "utf-8"
  );
  const bellCode = fs.readFileSync(
    path.resolve(__dirname, "../../ui/NotificationBell.tsx"),
    "utf-8"
  );
  const themeToggleCode = fs.readFileSync(
    path.resolve(__dirname, "../../ThemeToggle.tsx"),
    "utf-8"
  );
  const langSwitcherCode = fs.readFileSync(
    path.resolve(__dirname, "../../LanguageSwitcher.tsx"),
    "utf-8"
  );
  const searchBarCode = fs.readFileSync(
    path.resolve(__dirname, "../GlobalSearchBar.tsx"),
    "utf-8"
  );

  it("keeps mobile dock and user-pill boundaries 1:1 circular and scales header Orb from --sh2-ctl", () => {
    expect(seamlessCss).toContain(".dash2-user-pill .dash-orb");
    expect(seamlessCss).toContain("width: var(--sh2-ctl) !important");
    expect(seamlessCss).toContain("height: var(--sh2-ctl) !important");
    expect(seamlessCss).toMatch(/@media\s*\(max-width:\s*639px\)\s*\{\s*\.dash2-dock,\s*\.dash2-user-pill\s*\{[\s\S]*?width:\s*calc\(var\(--sh2-ctl\)\s*\+\s*6px\)[\s\S]*?height:\s*calc\(var\(--sh2-ctl\)\s*\+\s*6px\)[\s\S]*?gap:\s*0/);
  });

  it("uses <= 300ms guarded intro sweep with reduced-motion opacity fallback in DashboardHeader2.tsx", () => {
    const activeHeaderCode = headerCode.slice(headerCode.lastIndexOf("const DashboardHeader2 ="));
    expect(activeHeaderCode).toContain("hasAnimatedRef");
    expect(activeHeaderCode).toContain("duration: 0.22");
    expect(activeHeaderCode).not.toContain("duration: 0.45");
    expect(activeHeaderCode).not.toContain("delay: 0.12");
    expect(activeHeaderCode).toContain('(prefers-reduced-motion: reduce)');
    expect(activeHeaderCode).toContain("touch-manipulation select-none");
  });

  it("portals NotificationBell toasts out of .dash2-dock flex flow and gates hover behind fine pointer", () => {
    const activeBellCode = bellCode.slice(bellCode.indexOf("const NotificationBell ="));
    expect(bellCode).toContain("createPortal");
    expect(activeBellCode).toContain("inline-flex items-center justify-center");
    expect(activeBellCode).toContain("[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.08]");
    expect(activeBellCode).toContain("motion-reduce:active:scale-100");
  });

  it("uses variant='plain' + modal={false} + origin-aware dropdowns on ThemeToggle and LanguageSwitcher", () => {
    expect(themeToggleCode).not.toContain('variant="outline"');
    expect(themeToggleCode).toContain("<DropdownMenu modal={false}>");
    expect(themeToggleCode).toContain("origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150");
    expect(themeToggleCode).toContain("data-lenis-prevent");

    expect(langSwitcherCode).not.toContain('variant="outline"');
    expect(langSwitcherCode).toContain("<DropdownMenu modal={false}>");
    expect(langSwitcherCode).toContain("origin-[var(--radix-dropdown-menu-content-transform-origin)] duration-150");
    expect(langSwitcherCode).toContain("data-lenis-prevent");

    expect(searchBarCode).toContain("[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07]");
    expect(searchBarCode).toContain("touch-manipulation select-none");
  });

  it("gives NotificationBell lively click chime physics, row press feedback, and prevents modal position jump", () => {
    const dialogCode = fs.readFileSync(
      path.resolve(__dirname, "../../ui/dialog.tsx"),
      "utf-8",
    );
    const alertDialogCode = fs.readFileSync(
      path.resolve(__dirname, "../../ui/alert-dialog.tsx"),
      "utf-8",
    );
    const dropdownCode = fs.readFileSync(
      path.resolve(__dirname, "../../ui/dropdown-menu.tsx"),
      "utf-8",
    );

    const activeBellCode = bellCode.slice(bellCode.indexOf("const NotificationBell ="));
    expect(activeBellCode).toContain("tapBell");
    expect(activeBellCode).toContain('transformOrigin: "50% 15%"');
    expect(bellCode).toContain("data-notif-row");
    expect(bellCode).toContain("active:scale-[0.985]");

    expect(dialogCode).not.toContain("slide-in-from-top-[48%]");
    expect(alertDialogCode).not.toContain("slide-in-from-top-[48%]");
    const popInBlock = seamlessCss.slice(
      seamlessCss.indexOf("@keyframes dash2-pop-in"),
      seamlessCss.indexOf("@keyframes dash2-pop-out"),
    );
    expect(popInBlock).not.toContain("translateY");
    expect(popInBlock).toContain("scale(0.96)");
    expect(dropdownCode).toContain("rounded-xl border bg-popover p-1");
    expect(dropdownCode).toContain("rounded-lg px-2 py-1.5");
  });

  it("refines .dash2-user-pill hover with GPU rim sheen, inner avatar zoom, theme-aware status dot, and reduced-motion guards", () => {
    const activeHeaderCode = headerCode.slice(headerCode.lastIndexOf("const DashboardHeader2 ="));
    expect(activeHeaderCode).toContain("dash2-user-pill__dot");
    expect(activeHeaderCode).toContain("dash2-user-pill__chev");
    expect(activeHeaderCode).toContain("ring-background");
    expect(activeHeaderCode).not.toContain("ring-[#07080b]");

    expect(seamlessCss).toContain(".dash2-user-pill::before");
    expect(seamlessCss).toContain(".dash2-user-pill:hover .dash2-orb img");
    expect(seamlessCss).toContain(".dash2-user-pill:hover .dash2-user-pill__chev");
    expect(seamlessCss).toContain(".dash2-user-pill:hover .dash2-user-pill__dot");
  });
});
