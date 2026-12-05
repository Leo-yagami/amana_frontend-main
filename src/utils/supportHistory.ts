import type { PaginatedResponse, SupportHistory } from "@/types/api";

export function normalizeSupportHistoryList(
  payload: SupportHistory[] | PaginatedResponse<SupportHistory> | null | undefined
): SupportHistory[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }
  return [];
}
