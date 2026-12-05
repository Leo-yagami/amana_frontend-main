import { describe, it, expect } from "vitest";
import {
  buildStreamList,
  canCommitStreamPage,
  resolveStreamBusy,
  shouldScrollOnStreamReset,
} from "../useStreamPagination";

describe("useStreamPagination pure state helpers", () => {
  it("refuses to commit placeholder data into streamPages while next page is fetching", () => {
    const page1PlaceholderRows = [{ _id: "d1" }, { _id: "d2" }];

    // Reproduces the Donors1 bug: keepPreviousData leaves page 1 rows defined while fetchPage=2
    expect(canCommitStreamPage("stream", page1PlaceholderRows, true)).toBe(false);

    // Real page 2 rows arriving in stream mode commit normally
    expect(canCommitStreamPage("stream", page1PlaceholderRows, false)).toBe(true);

    // Never commits when pageRows is undefined or when in paged mode
    expect(canCommitStreamPage("stream", undefined, false)).toBe(false);
    expect(canCommitStreamPage("paged", page1PlaceholderRows, false)).toBe(false);
  });

  it("keeps sentinel busy only while loading more or fetching beyond maxLoadedPage", () => {
    // Loading page 2 after page 1 loaded: busy
    expect(
      resolveStreamBusy({
        isLoadingMore: true,
        isFetching: true,
        hasRows: true,
        fetchPage: 2,
        maxLoadedPage: 1,
      })
    ).toBe(true);

    // Fetching page 2 (even before isLoadingMore flag or on retry) while maxLoadedPage is 1: busy
    expect(
      resolveStreamBusy({
        isLoadingMore: false,
        isFetching: true,
        hasRows: true,
        fetchPage: 2,
        maxLoadedPage: 1,
      })
    ).toBe(true);

    // Background refetch of page 1 (e.g., query invalidation after deleting a donor): NOT busy loading page 2
    expect(
      resolveStreamBusy({
        isLoadingMore: false,
        isFetching: true,
        hasRows: true,
        fetchPage: 1,
        maxLoadedPage: 1,
      })
    ).toBe(false);

    // Initial load with no rows yet: NOT busy on sentinel (skeletons handle initial load)
    expect(
      resolveStreamBusy({
        isLoadingMore: false,
        isFetching: true,
        hasRows: false,
        fetchPage: 1,
        maxLoadedPage: 1,
      })
    ).toBe(false);
  });

  it("deduplicates across batches and marks real page boundary waymarkers", () => {
    const result = buildStreamList([
      { page: 1, rows: [{ _id: "a" }, { _id: "b" }] },
      { page: 2, rows: [{ _id: "b" }, { _id: "c" }] },
    ]);

    expect(result.items).toEqual([{ _id: "a" }, { _id: "b" }, { _id: "c" }]);
    expect(result.pageStartAt.get(2)).toBe(2);
  });

  it("never jumps to top on scope change when disabled or while typing in a text input", () => {
    expect(
      shouldScrollOnStreamReset({
        scrollOnScopeChange: false,
        modeChanged: false,
        isTextInputFocused: false,
      })
    ).toBe(false);

    expect(
      shouldScrollOnStreamReset({
        scrollOnScopeChange: true,
        modeChanged: false,
        isTextInputFocused: true,
      })
    ).toBe(false);

    expect(
      shouldScrollOnStreamReset({
        scrollOnScopeChange: false,
        modeChanged: true,
        isTextInputFocused: false,
      })
    ).toBe(true);
  });
});
