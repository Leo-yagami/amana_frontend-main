import { PageRange, PaginationMode, PaginationParams, ScrubberTick } from "@/types/pagination";

export function calculatePageRange(page: number, limit: number, total: number): PageRange {
  if (total <= 0) return { start: 0, end: 0, total: 0 };
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * limit + 1;
  const end = Math.min(safePage * limit, total);
  return { start: Math.min(start, total), end, total };
}

export function parsePaginationParams(searchParams: URLSearchParams): PaginationParams {
  const rawPage = parseInt(searchParams.get("page") || "1", 10);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const rawMode = searchParams.get("mode");
  const mode: PaginationMode = rawMode === "paged" ? "paged" : "stream";
  return { page, mode };
}

export function formatPageWaymarkerLabel(
  page: number,
  limit: number,
  total: number,
  resourceName = "items"
): string {
  const { start, end } = calculatePageRange(page, limit, total);
  return `Page ${page} · Showing ${start}–${end} of ${total} ${resourceName}`;
}

export function generateScrubberTicks(totalPages: number, activePage: number): ScrubberTick[] {
  const safeTotal = Math.max(1, totalPages);
  const ticks: ScrubberTick[] = [];
  for (let i = 1; i <= safeTotal; i++) {
    ticks.push({ page: i, isActive: i === activePage });
  }
  return ticks;
}
