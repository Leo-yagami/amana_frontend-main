import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Donors1 Search UX — No Jump-to-Top & No Typing Gate While Loading", () => {
  const donors1Path = path.resolve(__dirname, "../Donors1.tsx");
  const source = fs.readFileSync(donors1Path, "utf-8");

  it("disables automatic scroll-to-top on scopeKey changes so typing keywords does not jump the viewport", () => {
    expect(source).toMatch(/useStreamPagination<Donor>\(\{[\s\S]*?scrollOnScopeChange:\s*false[\s\S]*?\}\)/);
  });

  it("guards [searchParams] sync with lastSyncedUrlRef so own debounced URL updates never clobber ongoing typing", () => {
    expect(source).toContain("lastSyncedUrlRef");
    // The [searchParams] effect must check lastSyncedUrlRef before calling setSearchQuery
    const syncEffectStart = source.indexOf("Keep state in sync if browser back/forward");
    expect(syncEffectStart).toBeGreaterThan(-1);
    const syncEffectBlock = source.slice(syncEffectStart, syncEffectStart + 900);
    expect(syncEffectBlock).toContain("lastSyncedUrlRef.current");
  });

  it("does not call setPage(1) synchronously on every keystroke in handleSearchChange", () => {
    const start = source.indexOf("const handleSearchChange =");
    const end = source.indexOf("const hasFilters =", start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);

    const fnBody = source.slice(start, end);
    // setSearchQuery(value) runs first, and setPage(1) must NOT appear before the branch check
    const beforeBranch = fnBody.slice(0, fnBody.indexOf("if (debounceTimerRef.current)"));
    expect(beforeBranch).toContain("setSearchQuery(value)");
    expect(beforeBranch).not.toContain("setPage(1)");
  });

  it("keeps the search input unblocked while loading and uses explicit transitions instead of transition-all", () => {
    const inputStart = source.indexOf('aria-label="Search donors"');
    expect(inputStart).toBeGreaterThan(-1);
    const inputTag = source.slice(Math.max(0, inputStart - 250), inputStart + 100);
    expect(inputTag).not.toMatch(/\bdisabled\b/);
    expect(inputTag).not.toMatch(/\breadOnly\b/);

    // Non-blocking search loading indicator (Loader2) in search bar
    const searchBarBlock = source.slice(
      source.indexOf("{/* Search */}"),
      source.indexOf("{/* Type filter pills")
    );
    expect(searchBarBlock).toContain("Loader2");
    expect(searchBarBlock).not.toContain("transition-all");
  });
});
