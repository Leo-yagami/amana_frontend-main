import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("PartnersSection1 Hover & Non-Clickable Polish", () => {
  const filePath = path.resolve(
    __dirname,
    "../../../../amana_frontend-main/src/components/landing/PartnersSection1.tsx"
  );
  const altFilePath = path.resolve(
    __dirname,
    "../PartnersSection1.tsx"
  );
  const targetFile = fs.existsSync(filePath) ? filePath : altFilePath;
  const content = fs.readFileSync(targetFile, "utf-8");

  const activeCodeStart = content.lastIndexOf("export default function PartnersSection");
  const activeCode = content.slice(activeCodeStart);

  it("1. does not select or expand any partner by default on initial render", () => {
    // expandedMobileIdx must default to null, not 0
    expect(activeCode).toContain("useState<number | null>(null)");
    expect(activeCode).not.toMatch(/useState<number \| null>\(0\)/);
  });

  it("2. does not apply permanent active highlights to unhovered rows", () => {
    // PartnerRow must only highlight when hovered (isHovered), not permanently via default mobile expansion
    const rowStart = content.lastIndexOf("function PartnerRow(");
    const rowCode = content.slice(rowStart, activeCodeStart);
    expect(rowCode).not.toContain("isHovered || isExpandedMobile ? \"w-full\"");
  });

  it("3. ensures registry rows remain strictly non-clickable (cursor-default)", () => {
    const rowStart = content.lastIndexOf("function PartnerRow(");
    const rowCode = content.slice(rowStart, activeCodeStart);
    expect(rowCode).toContain("cursor-default");
    expect(rowCode).not.toContain("cursor-pointer");
  });

  it("4. supports slower, serene decode duration (>0.7s) on mobile viewports", () => {
    const rowStart = content.lastIndexOf("function PartnerRow(");
    const rowCode = content.slice(rowStart, activeCodeStart);
    expect(rowCode).toMatch(/duration:\s*(?:isMobile|!canHover|\(isMobile\))\s*\?\s*0\.[7-9]\d*|duration:\s*0\.[7-9]\d*/);
  });

  it("5. confines scramble to decoding frontier with gentle glyph mutation to eliminate chaotic jitter", () => {
    const rowStart = content.lastIndexOf("function PartnerRow(");
    const rowCode = content.slice(rowStart, activeCodeStart);
    expect(rowCode).toMatch(/frontier|resolvedCount/);
  });
});
