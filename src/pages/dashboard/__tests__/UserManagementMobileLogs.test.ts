import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("UserManagement Mobile Audit Logs UX (TDD & Emil Design Engineering)", () => {
  const filePath = path.resolve(__dirname, "../UserManagement.tsx");
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const indexCssPath = path.resolve(__dirname, "../../../index.css");
  const indexCss = fs.readFileSync(indexCssPath, "utf-8");

  // Extract the Access & Activity Logs TabsContent (value="audit")
  const logsTabMatch = fileContent.match(/<TabsContent\s+value="audit"[\s\S]*?<\/TabsContent>/);
  const logsTabContent = logsTabMatch ? logsTabMatch[0] : "";

  // Extract the Reversal Confirmation Dialog
  const dialogMatch = fileContent.match(/{\/\* Reversal Confirmation Dialog \*\/}[\s\S]*?<\/Dialog>/);
  const dialogCode = dialogMatch ? dialogMatch[0] : "";

  it("extracts the audit logs tab content", () => {
    expect(logsTabContent).not.toBe("");
  });

  it("separates desktop table view with hidden md:block in the audit logs tab", () => {
    expect(logsTabContent).toMatch(/hidden\s+md:block[\s\S]*?<table[\s\S]*?Timestamp/);
  });

  it("provides a dedicated mobile card-based audit log list with md:hidden in the audit logs tab", () => {
    expect(logsTabContent).toMatch(/<div className="md:hidden space-y-3/);
  });

  it("renders key audit metadata in mobile log cards", () => {
    const mobileLogsMatch = logsTabContent.match(/{\/\* Mobile Card-Based Audit Trail \*\/}[\s\S]*?<\/CardContent>/);
    const mobileLogsCode = mobileLogsMatch ? mobileLogsMatch[0] : "";

    expect(mobileLogsCode).toContain("renderTargetEntity(log)");
    expect(mobileLogsCode).toContain("renderChanges(log)");
    expect(mobileLogsCode).toContain("getActionBadgeClass(log.action)");
  });

  it("includes accessible touch-friendly revert actions with Emil Kowalski active state", () => {
    const mobileLogsMatch = logsTabContent.match(/{\/\* Mobile Card-Based Audit Trail \*\/}[\s\S]*?<\/CardContent>/);
    const mobileLogsCode = mobileLogsMatch ? mobileLogsMatch[0] : "";

    expect(mobileLogsCode).toContain("form-btn-cancel");
    expect(indexCss).toMatch(/\.form-btn-cancel:active:not\(:disabled\)\s*\{[\s\S]*?transform:\s*scale\(0\.97\)/);
  });

  it("guarantees mobile gutters and generous padding on Reversal Dialog", () => {
    // DialogContent must have mobile width clamp and responsive padding
    expect(dialogCode).toContain("w-[calc(100%-2rem)]");
    expect(dialogCode).toContain("p-5 sm:p-6");
  });

  it("separates Reversal Dialog footer with structural padding and top divider", () => {
    // DialogFooter must have top margin, divider, and touch target height h-10
    expect(dialogCode).toMatch(/DialogFooter[\s\S]*?mt-5\s+pt-3\s+border-t/);
    expect(dialogCode).toContain("h-10");
  });

  it("ensures Cancel button in Reversal Dialog has high hover contrast (hover:text-foreground via form-btn-cancel)", () => {
    const cancelBtnMatch = dialogCode.match(/<Button[\s\S]*?Cancel[\s\S]*?<\/Button>/);
    const cancelBtnCode = cancelBtnMatch ? cancelBtnMatch[0] : "";

    expect(cancelBtnCode).not.toBe("");
    expect(cancelBtnCode).toContain("form-btn-cancel");
    expect(indexCss).toMatch(/\.form-btn-cancel:hover:not\(:disabled\)\s*\{[\s\S]*?color:\s*hsl\(var\(--foreground\)\)/);
  });

  it("ensures Refresh button has high hover contrast (hover:text-foreground)", () => {
    const refreshBtnMatch = fileContent.match(/<Button[\s\S]*?RefreshCw[\s\S]*?Refresh[\s\S]*?<\/Button>/);
    const refreshBtnCode = refreshBtnMatch ? refreshBtnMatch[0] : "";

    expect(refreshBtnCode).not.toBe("");
    expect(refreshBtnCode).toContain("hover:text-foreground");
    expect(refreshBtnCode).toContain("group");
  });

  it("ensures Filter Logs button has high hover contrast in both inactive and active states", () => {
    const filterBtnMatch = fileContent.match(/<Button[\s\S]*?Filter Logs[\s\S]*?<\/Button>/);
    const filterBtnCode = filterBtnMatch ? filterBtnMatch[0] : "";

    expect(filterBtnCode).not.toBe("");
    expect(filterBtnCode).toContain("form-btn-cancel");
    expect(filterBtnCode).toContain("form-btn-secondary");
    expect(filterBtnCode).toContain("text-primary");
    expect(filterBtnCode).toContain("hover:text-foreground");
  });
});
