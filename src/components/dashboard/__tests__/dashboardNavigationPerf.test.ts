import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Dashboard Navigation Performance & Architecture", () => {
  const appPath = path.resolve(__dirname, "../../../App.tsx");
  const sidebarPath = path.resolve(__dirname, "../DashboardSidebar2.tsx");
  const authContextPath = path.resolve(__dirname, "../../../contexts/AuthContext.tsx");

  it("App.tsx does not enable v7_startTransition which causes 0.5s-2s deferred navigation stutter in dashboard", () => {
    const appContent = fs.readFileSync(appPath, "utf-8");
    expect(appContent).not.toContain("v7_startTransition: true");
  });

  it("DashboardSidebar2.tsx renders Tibeb emblem logo", () => {
    const sidebarContent = fs.readFileSync(sidebarPath, "utf-8");
    expect(sidebarContent).toContain("AmanaMark");
  });

  it("DashboardSidebar2.tsx preserves lantern glide motion", () => {
    const sidebarContent = fs.readFileSync(sidebarPath, "utf-8");
    expect(sidebarContent).toContain("glideOnClick");
  });

  it("AuthContext.tsx memoizes hasPermission and hasRole with useCallback to prevent cascading layout effect re-runs", () => {
    const authContent = fs.readFileSync(authContextPath, "utf-8");
    expect(authContent).toMatch(/const hasPermission = useCallback\(/);
    expect(authContent).toMatch(/const hasRole = useCallback\(/);
  });
});
