import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { getAmountTier } from "../Payment1";

describe("Payment Mobile Bar Amount Scaling & Protection", () => {
  it("categorizes small amounts (< 1,000) into 'sm' tier", () => {
    expect(getAmountTier(10)).toBe("sm");
    expect(getAmountTier(25.75)).toBe("sm");
    expect(getAmountTier(999.99)).toBe("sm");
  });

  it("categorizes mid-range amounts (1,000 to 99,999.99) into 'md' tier", () => {
    expect(getAmountTier(1000)).toBe("md");
    expect(getAmountTier(25000)).toBe("md");
    expect(getAmountTier(99999.99)).toBe("md");
  });

  it("categorizes large amounts (>= 100,000) into 'lg' tier", () => {
    expect(getAmountTier(100000)).toBe("lg");
    expect(getAmountTier(1000000)).toBe("lg");
  });

  it("handles 0 or negative inputs gracefully as 'sm'", () => {
    expect(getAmountTier(0)).toBe("sm");
    expect(getAmountTier(-10)).toBe("sm");
  });
});

describe("Payment Page Desktop Summary Rail & Layout Hierarchy", () => {
  const paymentPath = path.resolve(__dirname, "../Payment1.tsx");
  const paymentContent = fs.readFileSync(paymentPath, "utf-8");

  it("houses the hero header inside the left column of the form grid so the summary rail sits level with it", () => {
    // The form grid must wrap both the header and form controls in the primary column
    expect(paymentContent).toMatch(/<form[^>]*class(?:Name)?="[^"]*lg:grid-cols-12[^"]*"[^>]*>[\s\S]*?<header/);
    expect(paymentContent).toMatch(/<div[^>]*class(?:Name)?="[^"]*lg:col-span-7[^"]*"[^>]*>[\s\S]*?<header/);
  });

  it("elevates the summary receipt to the top of the grid with sticky behavior", () => {
    // The aside summary rail must be a direct child of the grid with sticky receipt
    expect(paymentContent).toMatch(/<aside[^>]*class(?:Name)?="[^"]*lg:col-span-5[^"]*lg:self-stretch[^"]*"[^>]*>/);
    expect(paymentContent).toMatch(/\.pay-receipt\s*\{[\s\S]*?position:\s*sticky;\s*top:\s*(?:1\.5|2)rem;/);
  });
});
