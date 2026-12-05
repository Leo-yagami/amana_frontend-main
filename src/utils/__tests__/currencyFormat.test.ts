import { describe, it, expect } from "vitest";
import { formatCompactCurrency } from "../currencyFormat";

describe("formatCompactCurrency", () => {
  it("formats standard amounts under 1,000 without suffix", () => {
    expect(formatCompactCurrency(0)).toBe("ETB 0");
    expect(formatCompactCurrency(45)).toBe("ETB 45");
    expect(formatCompactCurrency(850)).toBe("ETB 850");
    expect(formatCompactCurrency(999)).toBe("ETB 999");
  });

  it("formats thousands with K suffix and clean sig figs", () => {
    expect(formatCompactCurrency(1000)).toBe("ETB 1K");
    expect(formatCompactCurrency(25000)).toBe("ETB 25K");
    expect(formatCompactCurrency(25400)).toBe("ETB 25.4K");
    expect(formatCompactCurrency(450000)).toBe("ETB 450K");
    expect(formatCompactCurrency(999000)).toBe("ETB 999K");
  });

  it("formats millions with M suffix and reasonable sig figs", () => {
    expect(formatCompactCurrency(1000000)).toBe("ETB 1M");
    expect(formatCompactCurrency(1200000)).toBe("ETB 1.2M");
    expect(formatCompactCurrency(1250000)).toBe("ETB 1.25M");
    expect(formatCompactCurrency(12000000)).toBe("ETB 12M");
    expect(formatCompactCurrency(12340000)).toBe("ETB 12.34M");
  });

  it("formats billions with B suffix", () => {
    expect(formatCompactCurrency(1000000000)).toBe("ETB 1B");
    expect(formatCompactCurrency(2500000000)).toBe("ETB 2.5B");
  });

  it("respects custom currency codes and symbols", () => {
    expect(formatCompactCurrency(1250000, "USD")).toBe("USD 1.25M");
    expect(formatCompactCurrency(450000, "EUR")).toBe("EUR 450K");
  });

  it("handles null, undefined, NaN, and negative numbers safely", () => {
    expect(formatCompactCurrency(null as unknown as number)).toBe("ETB 0");
    expect(formatCompactCurrency(undefined as unknown as number)).toBe("ETB 0");
    expect(formatCompactCurrency(NaN)).toBe("ETB 0");
    expect(formatCompactCurrency(-1250000)).toBe("-ETB 1.25M");
  });
});
