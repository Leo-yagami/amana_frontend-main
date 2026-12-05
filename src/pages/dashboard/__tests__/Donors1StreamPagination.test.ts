import React from "react";
import ReactDOMServer from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import Donors1 from "../Donors1";
import { StreamSentinel } from "@/components/dashboard/pagination/StreamSentinel1";

describe("Donors1 Stream Pagination — Page 2 vs Page 3 Miscount Regression", () => {
  const donors1Path = path.resolve(__dirname, "../Donors1.tsx");
  const donors1Source = fs.readFileSync(donors1Path, "utf-8");

  const streamHookPath = path.resolve(__dirname, "../../../hooks/useStreamPagination.ts");
  const streamHookSource = fs.readFileSync(streamHookPath, "utf-8");

  it("does not apply keepPreviousData during stream mode in Donors1", () => {
    // Unconditional `placeholderData: keepPreviousData` keeps page 1's rows defined
    // when page changes from 1 -> 2, causing useStreamPagination to commit page 1's
    // placeholder rows under fetchPage=2 and advance maxLoadedPage to 2 mid-fetch.
    expect(donors1Source).not.toMatch(/^\s*placeholderData:\s*keepPreviousData\s*,/m);
    expect(donors1Source).toMatch(/placeholderData:\s*resolveInitialMode\(searchParams\.get\("mode"\)\)\s*===\s*"paged"\s*\?\s*keepPreviousData\s*:\s*undefined/);
  });

  it("passes React Query isPlaceholderData to useStreamPagination and skips revealing placeholder data", () => {
    expect(donors1Source).toContain("isPlaceholderData");
    expect(donors1Source).toMatch(/useStreamPagination<Donor>\(\{[\s\S]*?isPlaceholderData[\s\S]*?\}\)/);
    expect(donors1Source).toMatch(/if\s*\([^)]*isPlaceholderData[^)]*\)\s*return;/);
  });

  it("aligns Donors1 scopeKey with activeSearch (matching queryKey) rather than raw searchQuery", () => {
    const scopeKeyMatch = donors1Source.match(/const scopeKey = useMemo\([\s\S]*?\);/);
    expect(scopeKeyMatch).not.toBeNull();
    expect(scopeKeyMatch![0]).toContain("activeSearch");
    expect(scopeKeyMatch![0]).not.toContain("searchQuery");
  });

  it("guards useStreamPagination against committing placeholder data into streamPages", () => {
    expect(streamHookSource).toContain("isPlaceholderData");
    expect(streamHookSource).toContain("canCommitStreamPage");
  });

  it("only counts in-flight fetching as stream busy when advancing past maxLoadedPage or explicitly loading more", () => {
    expect(streamHookSource).toContain("resolveStreamBusy");
    expect(streamHookSource).toMatch(/fetchPage\s*>\s*maxLoadedPage/);
  });

  it("renders 'Fetching page 02' (not 'Fetching page 03') while page 2 is loading after page 1", () => {
    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(StreamSentinel, {
        mode: "stream",
        totalPages: 4,
        totalCount: 24,
        resourceName: "donors",
        binding: {
          maxLoadedPage: 1,
          busy: true,
          error: false,
          retry: () => {},
          loadingSince: Date.now(),
          onLoadMore: () => {},
          slotRef: { current: null },
          ghostRef: { current: null },
          ghost: null,
        },
      })
    );

    expect(html).toContain('data-status="loading"');
    expect(html).toContain("Fetching page 02");
    expect(html).toContain("Page 1 of 4");
    expect(html).not.toContain("Fetching page 03");
    expect(html).not.toContain("Page 2 of 4");
  });

  it("renders Donors1 without temporal dead zone (TDZ) ReferenceError in both stream and paged modes", () => {
    for (const initialEntry of ["/dashboard/donors", "/dashboard/donors?mode=paged"]) {
      const qc = new QueryClient({
        defaultOptions: { queries: { retry: false, enabled: false } },
      });
      const renderFn = () =>
        ReactDOMServer.renderToStaticMarkup(
          React.createElement(
            QueryClientProvider,
            { client: qc },
            React.createElement(
              MemoryRouter,
              { initialEntries: [initialEntry] },
              React.createElement(Donors1)
            )
          )
        );

      expect(renderFn).not.toThrow();
    }
  });
});
