export type PaginationMode = "stream" | "paged";

export interface PaginationParams {
  page: number;
  mode: PaginationMode;
}

export interface PageRange {
  start: number;
  end: number;
  total: number;
}

export interface ScrubberTick {
  page: number;
  isActive: boolean;
}
