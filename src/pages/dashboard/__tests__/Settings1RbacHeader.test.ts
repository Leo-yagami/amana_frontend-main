import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Settings1.tsx RBAC Header Layout & Icon Spacing (Emil Design Eng)", () => {
  const filePath = path.resolve(__dirname, "../Settings1.tsx");
  const fileContent = fs.readFileSync(filePath, "utf-8");

  // Extract the RBAC Matrix Card Header
  const rbacHeaderSectionMatch = fileContent.match(/activeTab === "permissions"[\s\S]*?Role-Based Access Control \(RBAC\) Architecture[\s\S]*?<\/CardHeader>/);
  const rbacHeaderCode = rbacHeaderSectionMatch ? rbacHeaderSectionMatch[0] : "";

  it("extracts the RBAC CardHeader section", () => {
    expect(rbacHeaderCode).not.toBe("");
  });

  it("ensures the RBAC CardHeader is responsive (stacks on mobile, rows on sm)", () => {
    // Must not be rigid flex flex-row items-center justify-between without mobile stacking
    expect(rbacHeaderCode).toMatch(/CardHeader className="flex flex-col sm:flex-row/);
    expect(rbacHeaderCode).toMatch(/gap-(?:3|4)/);
  });

  it("ensures the Shield icon has shrink-0 to prevent flex compression", () => {
    // Shield icon must have shrink-0
    expect(rbacHeaderCode).toMatch(/<Shield[^>]*shrink-0/);
  });

  it("aligns the icon with items-start to avoid awkward vertical centering on multiline text", () => {
    // CardTitle must use items-start so icon stays at line 1 rather than dropping to line 2
    expect(rbacHeaderCode).toMatch(/CardTitle[^>]*items-start/);
  });

  it("provides generous horizontal gap (at least gap-2.5 or gap-3) between icon and text", () => {
    expect(rbacHeaderCode).toMatch(/CardTitle[^>]*gap-(?:2\.5|3)/);
  });

  it("wraps title text in explicit span to prevent flex text collapse", () => {
    expect(rbacHeaderCode).toMatch(/<span[^>]*>Role-Based Access Control \(RBAC\) Architecture<\/span>/);
  });

  it("ensures CardTitle icons across Settings1 cards have shrink-0 protection", () => {
    const cardTitles = fileContent.match(/<CardTitle[\s\S]*?<\/CardTitle>/g) || [];
    expect(cardTitles.length).toBeGreaterThan(0);

    // Profile Information card
    const profileTitle = cardTitles.find((t) => t.includes("profileCardTitle") || t.includes("Profile Information"));
    if (profileTitle) {
      expect(profileTitle).toMatch(/<User[^>]*shrink-0/);
    }
  });
});

describe("Manage System Users Button Hover Contrast (WCAG & Emil Polish)", () => {
  const filePath = path.resolve(__dirname, "../Settings1.tsx");
  const fileContent = fs.readFileSync(filePath, "utf-8");

  // Extract the Manage System Users button
  const manageUsersBtnMatch = fileContent.match(/<Button[\s\S]*?Manage System Users[\s\S]*?<\/Button>/);
  const manageUsersBtnCode = manageUsersBtnMatch ? manageUsersBtnMatch[0] : "";

  it("extracts the Manage System Users button", () => {
    expect(manageUsersBtnCode).not.toBe("");
  });

  it("ensures the button has group class for synchronized child hover transitions", () => {
    expect(manageUsersBtnCode).toContain("group");
  });

  it("ensures the Users icon transitions to text-primary-foreground on hover to maintain contrast against bg-primary", () => {
    expect(manageUsersBtnCode).toMatch(/<Users[^>]*group-hover:text-primary-foreground/);
  });

  it("ensures the Users icon has shrink-0 and transition-colors", () => {
    expect(manageUsersBtnCode).toMatch(/<Users[^>]*shrink-0/);
    expect(manageUsersBtnCode).toMatch(/<Users[^>]*transition-colors/);
  });
});
