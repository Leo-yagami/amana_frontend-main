import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  hasActiveDonorFilters,
  createDebouncedAction,
  matchDonorSearch,
} from "../donorFilters";

describe("Donor Filters & Stability Logic", () => {
  describe("hasActiveDonorFilters", () => {
    it("returns false when search is empty/whitespace and activeTypes is empty", () => {
      expect(hasActiveDonorFilters("", [])).toBe(false);
      expect(hasActiveDonorFilters("   ", [])).toBe(false);
    });

    it("returns true when search has non-whitespace characters", () => {
      expect(hasActiveDonorFilters("john", [])).toBe(true);
      expect(hasActiveDonorFilters("  a  ", [])).toBe(true);
    });

    it("returns true when activeTypes has at least one type", () => {
      expect(hasActiveDonorFilters("", ["individual"])).toBe(true);
      expect(hasActiveDonorFilters("   ", ["organization"])).toBe(true);
    });

    it("returns true when both search and activeTypes are present", () => {
      expect(hasActiveDonorFilters("john", ["individual"])).toBe(true);
    });

    it("strictly returns a boolean (never string truthy)", () => {
      const res = hasActiveDonorFilters("abc", []);
      expect(typeof res).toBe("boolean");
      expect(res).toBe(true);
    });
  });

  describe("matchDonorSearch", () => {
    const mockDonor = {
      name: "Abebe Kebede",
      email: "abebe@example.com",
      phone: "+251911223344",
      donorType: "individual",
    };

    it("matches case-insensitively on donor name", () => {
      expect(matchDonorSearch(mockDonor, "abebe")).toBe(true);
      expect(matchDonorSearch(mockDonor, "KEBEDE")).toBe(true);
      expect(matchDonorSearch(mockDonor, "xyz")).toBe(false);
    });

    it("matches on email or phone", () => {
      expect(matchDonorSearch(mockDonor, "example.com")).toBe(true);
      expect(matchDonorSearch(mockDonor, "91122")).toBe(true);
    });

    it("matches empty query for all records", () => {
      expect(matchDonorSearch(mockDonor, "")).toBe(true);
      expect(matchDonorSearch(mockDonor, "   ")).toBe(true);
    });
  });

  describe("createDebouncedAction", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("debounces rapid calls to a single invocation with the latest argument", () => {
      const mockFn = vi.fn();
      const debounced = createDebouncedAction(mockFn, 250);

      debounced("d");
      debounced("do");
      debounced("don");
      debounced("dono");
      debounced("donor");

      expect(mockFn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(200);
      expect(mockFn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(60);
      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(mockFn).toHaveBeenCalledWith("donor");
    });

    it("can be cancelled cleanly", () => {
      const mockFn = vi.fn();
      const debounced = createDebouncedAction(mockFn, 250);

      debounced("test");
      debounced.cancel();

      vi.advanceTimersByTime(300);
      expect(mockFn).not.toHaveBeenCalled();
    });

    it("executes immediately when flush is called", () => {
      const mockFn = vi.fn();
      const debounced = createDebouncedAction(mockFn, 250);

      debounced("immediate");
      expect(mockFn).not.toHaveBeenCalled();

      debounced.flush();
      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(mockFn).toHaveBeenCalledWith("immediate");
    });
  });
});
